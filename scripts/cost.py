#!/usr/bin/env python3
"""npm run cost: 이 에피소드에 쓴 Claude 토큰과 비용을 production/cost.md로 정리한다.

Claude Code 세션 기록(~/.claude/projects/<저장소 경로>/)에서 브랜치가 episode/<id>인 호출만 모은다.
서브 에이전트 기록(<세션>/subagents/)의 역할과 설명으로 리더, 섹션, artist를 나눈다.
비용은 정가 환산이다 (구독이면 실제 청구액이 아니다). 가격이 바뀌면 PRICE를 고친다.
Haiku(prep)는 세션 기록에 남지 않아 production/report.md의 환산 금액을 더한다.
"""
import base64
import datetime as dt
import json
import os
import re
import struct
import sys
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from lib.common import Episode, base_args  # noqa: E402

# 100만 토큰당 달러: 입력, 캐시 쓰기 5분, 캐시 쓰기 1시간, 캐시 읽기, 출력
PRICE = {
    'opus': (4, 5, 8, 0.2, 20),
    'sonnet': (2, 2.5, 4, 0.1, 10),
    'haiku': (0.1, 0.125, 0.2, 0.01, 0.5),
}
ROLE = {'leader': '리더', 'section-builder': '섹션', 'artist': 'artist'}


def family(model: str) -> str | None:
    return next((k for k in PRICE if k in (model or '')), None)


def ts(s: str) -> dt.datetime:
    return dt.datetime.fromisoformat(s.replace('Z', '+00:00')).astimezone()


class Call:
    def __init__(self, t, model, u):
        self.t, self.model = t, model
        cc = u.get('cache_creation') or {}
        self.w5 = cc.get('ephemeral_5m_input_tokens', 0) or 0
        self.w1 = cc.get('ephemeral_1h_input_tokens', 0) or 0
        if not cc:
            self.w5 = u.get('cache_creation_input_tokens', 0) or 0
        self.inp = u.get('input_tokens', 0) or 0
        self.read = u.get('cache_read_input_tokens', 0) or 0
        self.out = u.get('output_tokens', 0) or 0
        self.expired = False

    def parts(self) -> dict:
        p = PRICE.get(family(self.model), (0,) * 5)
        return {'입력': self.inp * p[0] / 1e6, '캐시 쓰기': (self.w5 * p[1] + self.w1 * p[2]) / 1e6,
                '캐시 읽기': self.read * p[3] / 1e6, '출력': self.out * p[4] / 1e6}

    @property
    def usd(self) -> float:
        return sum(self.parts().values())


# ---------------------------------------------------------------- 도구 결과 (추정)

def image_tokens(b64: str) -> int:
    w, h = 1568, 882
    try:
        raw = base64.b64decode(b64[:200000])
        if raw[:8] == b'\x89PNG\r\n\x1a\n':
            w, h = struct.unpack('>II', raw[16:24])
        else:
            i = 2
            while i < len(raw) - 9:
                if raw[i] != 0xFF:
                    i += 1
                    continue
                if raw[i + 1] in (0xC0, 0xC1, 0xC2):
                    h, w = struct.unpack('>HH', raw[i + 5:i + 9])
                    break
                i += 2 + struct.unpack('>H', raw[i + 2:i + 4])[0]
    except Exception:
        pass
    s = min(1, 1568 / max(w, h))
    w, h = w * s, h * s
    s = min(1, (1.15e6 / (w * h)) ** .5)
    return int(w * h * s * s / 750)


def tool_kind(name: str, inp: dict) -> str:
    if name == 'Bash':
        m = re.search(r'npm run (?:-s )?([a-z]+)', inp.get('command', ''))
        return f'npm run {m.group(1)}' if m else 'bash 기타'
    if name == 'Read':
        return '이미지 보기' if re.search(r'\.(jpe?g|png|webp)$', inp.get('file_path', ''), re.I) else '파일 읽기'
    if name in ('Write', 'Edit'):
        return '파일 쓰기'
    return name.split('__')[-1]


def size(x) -> int:
    return len(x) if isinstance(x, str) else len(json.dumps(x, ensure_ascii=False))


# ---------------------------------------------------------------- 기록 읽기

class Agent:
    def __init__(self, key, role, desc, parent=None):
        self.key, self.role, self.desc, self.parent = key, role, desc, parent
        self.calls: list[Call] = []
        self.tools: list[tuple] = []  # (시각, 종류, 토큰, 이미지 수, 호출이면 1)
        self.section = None


def read_agent(path: Path, branch: str, agent: Agent):
    seen, pending = set(), {}
    for line in path.open(encoding='utf-8'):
        try:
            r = json.loads(line)
        except json.JSONDecodeError:
            continue
        if r.get('gitBranch') != branch or r.get('type') not in ('assistant', 'user'):
            continue
        m, t = r.get('message') or {}, ts(r['timestamp'])
        content = m.get('content') if isinstance(m.get('content'), list) else []
        if r['type'] == 'assistant':
            mid = m.get('id') or r.get('uuid')
            if m.get('usage') and family(m.get('model')) and mid not in seen:
                seen.add(mid)
                agent.calls.append(Call(t, m['model'], m['usage']))
            for c in content:
                if isinstance(c, dict) and c.get('type') == 'tool_use':
                    k = tool_kind(c['name'], c.get('input') or {})
                    pending[c['id']] = k
                    agent.tools.append((t, k, size(c.get('input') or {}) // 3, 0, 1))
        else:
            for c in content:
                if not (isinstance(c, dict) and c.get('type') == 'tool_result'):
                    continue
                tok = imgs = 0
                items = c.get('content') if isinstance(c.get('content'), list) else [c.get('content') or '']
                for it in items:
                    if isinstance(it, dict) and it.get('type') == 'image':
                        tok += image_tokens((it.get('source') or {}).get('data', ''))
                        imgs += 1
                    else:
                        tok += size(it) // 3
                agent.tools.append((t, pending.get(c.get('tool_use_id'), '기타'), tok, imgs, 0))
    agent.calls.sort(key=lambda c: c.t)
    for a, b in zip(agent.calls, agent.calls[1:]):
        ttl = 3600 if b.w1 else 300
        b.expired = (b.t - a.t).total_seconds() > ttl and (b.w1 + b.w5) > 0


def load(root: Path, branch: str, sections: list[str], sessions: Path) -> list[Agent]:
    agents = []
    for f in sorted(sessions.glob('*.jsonl')):
        lead = Agent(f.stem, 'leader', f'리더 세션 {f.stem[:8]}')
        read_agent(f, branch, lead)
        if lead.calls:
            lead.section = '리더'
            agents.append(lead)
        by_id = {}
        for g in sorted((sessions / f.stem / 'subagents').glob('agent-*.jsonl')):
            meta_path = g.with_suffix('.meta.json')
            meta = json.loads(meta_path.read_text(encoding='utf-8')) if meta_path.exists() else {}
            a = Agent(g.stem.removeprefix('agent-'), meta.get('agentType', '?'), meta.get('description', ''),
                      meta.get('parentAgentId'))
            read_agent(g, branch, a)
            if a.calls:
                by_id[a.key] = a
                agents.append(a)
        for a in by_id.values():
            hit = next((s for s in sections if re.search(rf'(?<![a-z0-9]){s}(?![0-9])', a.desc, re.I)), None)
            a.section = hit
        for a in by_id.values():
            if not a.section:
                p = by_id.get(a.parent)
                a.section = p.section if p and p.section else '공용 (리더 주문)'
    return agents


# ---------------------------------------------------------------- 표

def bar(v: float, vmax: float, width: int = 20) -> str:
    n = round(v / vmax * width) if vmax else 0
    return '█' * n + '░' * (width - n)


def usd(v: float) -> str:
    return f'${v:,.2f}'


def ktok(v: int) -> str:
    return f'{v / 1e6:.2f}M' if v >= 1e6 else f'{v / 1e3:.0f}k'


def busy_minutes(times: list[dt.datetime], gap: float = 300) -> float:
    times = sorted(times)
    return sum((b - a).total_seconds() for a, b in zip(times, times[1:]) if (b - a).total_seconds() <= gap) / 60


def haiku_from_report(ep: Episode) -> float:
    p = ep.prod / 'report.md'
    if not p.exists():
        return 0.0
    return sum(float(x) for x in re.findall(r'정가 환산 \$([\d.]+)', p.read_text(encoding='utf-8')))


def render(ep: Episode, branch: str, agents: list[Agent], haiku: float) -> str:
    calls = [c for a in agents for c in a.calls]
    total = sum(c.usd for c in calls) + haiku
    t0, t1 = min(c.t for c in calls), max(c.t for c in calls)
    tok = Counter()
    for c in calls:
        tok['입력'] += c.inp
        tok['캐시 쓰기'] += c.w5 + c.w1
        tok['캐시 읽기'] += c.read
        tok['출력'] += c.out
    allt = sum(tok.values())
    expired = sum(c.parts()['캐시 쓰기'] for c in calls if c.expired)

    L = [f'# 토큰과 비용 (자동 생성, `npm run cost`)', '',
         f'브랜치 `{branch}`의 Claude Code 세션 기록에서 모았다. 정가 환산이며, 출력에는 생각(thinking)이 포함된다.',
         '같은 브랜치에서 한 다른 일(문서 수정, 분석)도 섞인다.', '',
         '## 합계', '',
         '| 항목 | 값 |', '|---|---|',
         f'| 비용 | **{usd(total)}** (Haiku {usd(haiku)} 포함) |',
         f'| 기간 | {t0:%m-%d %H:%M} – {t1:%m-%d %H:%M} ({(t1 - t0).total_seconds() / 3600:.1f}시간) |',
         f'| 모델이 일한 시간 | {busy_minutes([c.t for c in calls]):.0f}분 (호출 사이 5분 이하만 더함) |',
         f'| 호출 | {len(calls)}번, 에이전트 {len(agents)}개 |',
         f'| 토큰 | {ktok(allt)} (캐시 읽기 {tok["캐시 읽기"] / allt:.0%}) |',
         f'| 캐시 만료 뒤 다시 쓰기 | {usd(expired)} ({expired / total:.0%}) |', '']

    # 역할별
    L += ['## 역할별', '', '| 역할 | 에이전트 | 호출 | 캐시 쓰기 | 캐시 읽기 | 출력 | 비용 | |', '|---|---|---|---|---|---|---|---|']
    rows = []
    for role in ROLE:
        ag = [a for a in agents if a.role == role]
        if not ag:
            continue
        cs = [c for a in ag for c in a.calls]
        p = Counter()
        for c in cs:
            p.update(c.parts())
        rows.append((ROLE[role], len(ag), len(cs), p, sum(p.values())))
    if haiku:
        rows.append(('Haiku (prep)', '-', '-', Counter(), haiku))
    vmax = max(r[4] for r in rows)
    for name, n, nc, p, v in rows:
        L.append(f'| {name} | {n} | {nc} | {usd(p["캐시 쓰기"])} | {usd(p["캐시 읽기"])} | {usd(p["출력"])} | **{usd(v)}** | `{bar(v, vmax)}` |')
    L.append('')

    # 섹션별
    order = ['리더'] + [s['id'] for s in ep.sections()] + ['공용 (리더 주문)']
    sec = defaultdict(Counter)
    for a in agents:
        sec[a.section][ROLE.get(a.role, a.role)] += sum(c.usd for c in a.calls)
        sec[a.section]['n'] += 1
    L += ['## 섹션별', '', '섹션 비용은 그 섹션의 section-builder와 그 섹션이 주문한 artist를 더한 것이다.', '',
          '| 섹션 | 에이전트 | 섹션 | artist | 합계 | |', '|---|---|---|---|---|---|']
    keys = [k for k in order if k in sec] + [k for k in sec if k not in order]
    vmax = max(sum(v for kk, v in sec[k].items() if kk != 'n') for k in keys)
    for k in keys:
        v = sum(x for kk, x in sec[k].items() if kk != 'n')
        s_, a_ = sec[k]['섹션'] or sec[k]['리더'], sec[k]['artist']
        L.append(f'| {k} | {sec[k]["n"]} | {usd(s_)} | {usd(a_)} | **{usd(v)}** | `{bar(v, vmax)}` |')
    L.append('')

    # 시간대별
    buckets = defaultdict(Counter)
    for a in agents:
        for c in a.calls:
            b = c.t.replace(minute=c.t.minute // 30 * 30, second=0, microsecond=0)
            buckets[b][ROLE.get(a.role, a.role)] += c.usd
    L += ['## 시간대별 (30분)', '', '| 시각 | 리더 | 섹션 | artist | 합계 | |', '|---|---|---|---|---|---|']
    vmax = max(sum(v.values()) for v in buckets.values())
    prev = None
    for b in sorted(buckets):
        if prev and (b - prev).total_seconds() > 1800:
            L.append(f'| ⋯ | | | | | 쉼 {(b - prev).total_seconds() / 3600 - .5:.1f}시간 |')
        v = buckets[b]
        L.append(f'| {b:%H:%M} | {usd(v["리더"])} | {usd(v["섹션"])} | {usd(v["artist"])} | {usd(sum(v.values()))} | `{bar(sum(v.values()), vmax)}` |')
        prev = b
    L.append('')

    # 도구별
    tools = defaultdict(Counter)
    for a in agents:
        fam = family(a.calls[0].model)
        p = PRICE[fam]
        times = [c.t for c in a.calls]
        for t, kind, tk, im, is_use in a.tools:
            after = sum(1 for x in times if x > t)
            d = tools[kind]
            d['n'] += is_use
            d['img'] += im
            d['tok'] += tk
            d['usd'] += tk * (p[1] + p[3] * after) / 1e6
    tool_total = sum(d['usd'] for d in tools.values())
    L += ['## 도구별 (추정)', '',
          f'도구의 입력과 결과가 대화에 남아, 처음 한 번 캐시에 쓰이고 이후 호출마다 다시 읽히는 비용이다. 합계 {usd(tool_total)} ({tool_total / total:.0%}).', '',
          '| 도구 | 횟수 | 이미지 | 토큰 | 비용 | |', '|---|---|---|---|---|---|']
    ks = sorted(tools, key=lambda k: -tools[k]['usd'])
    vmax = tools[ks[0]]['usd'] if ks else 0
    for k in ks:
        d = tools[k]
        if d['usd'] < 0.005:
            continue
        L.append(f'| {k} | {d["n"]} | {d["img"] or "-"} | {ktok(d["tok"])} | {usd(d["usd"])} | `{bar(d["usd"], vmax)}` |')
    L.append('')

    # 에이전트별
    L += ['## 에이전트별', '', '만료 뒤 다시 쓰기: 캐시가 만료된 뒤(서브 에이전트 5분, 리더 1시간) 다시 불려 대화 전체를 캐시에 다시 쓴 비용.', '',
          '| 에이전트 | 역할 | 섹션 | 시각 | 호출 | 출력 | 만료 뒤 다시 쓰기 | 비용 |', '|---|---|---|---|---|---|---|---|']
    for a in sorted(agents, key=lambda a: a.calls[0].t):
        v = sum(c.usd for c in a.calls)
        ex = sum(c.parts()['캐시 쓰기'] for c in a.calls if c.expired)
        nex = sum(c.expired for c in a.calls)
        desc = a.desc.replace('|', '/')[:40]
        L.append(f'| {desc} | {ROLE.get(a.role, a.role)} | {a.section} | {a.calls[0].t:%H:%M}–{a.calls[-1].t:%H:%M} | {len(a.calls)} '
                 f'| {ktok(sum(c.out for c in a.calls))} | {f"{usd(ex)} ({nex}번)" if nex else "-"} | {usd(v)} |')
    L.append('')
    return '\n'.join(L)


def main():
    ap = base_args('이 에피소드에 쓴 Claude 토큰과 비용을 production/cost.md로')
    ap.add_argument('--sessions', help='세션 기록 폴더 (기본: ~/.claude/projects/<저장소 경로>)')
    a = ap.parse_args()
    ep = Episode(a.root)
    branch = f'episode/{ep.id}'
    home = Path(os.environ.get('CLAUDE_CONFIG_DIR', Path.home() / '.claude'))
    sessions = Path(a.sessions) if a.sessions else home / 'projects' / re.sub(r'[^A-Za-z0-9]', '-', str(ep.root))
    if not sessions.is_dir():
        raise SystemExit(f'세션 기록 폴더가 없습니다: {sessions} (--sessions로 지정)')
    agents = load(ep.root, branch, [s['id'] for s in ep.sections()], sessions)
    if not agents:
        raise SystemExit(f'{sessions}에 {branch} 브랜치의 기록이 없습니다')
    out = ep.prod / 'cost.md'
    out.write_text(render(ep, branch, agents, haiku_from_report(ep)), encoding='utf-8')
    print(f'{ep.rel(out)}: 에이전트 {len(agents)}개')


if __name__ == '__main__':
    main()
