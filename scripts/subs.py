"""타이밍 단계: 섹션 음성 이어 붙이기 → 대본 ↔ whisper 매핑 → 자막 줄 → 생성물.

  npm run subs
  npm run subs -- --root <에피소드 루트>

입력: production/<sec>/narration/{script.txt, audio.wav, whisper.json, lines.txt(있으면)}
생성: public/narration/<에피소드 id>.wav, src/generated/{timeline,sections}.ts, 없는 src/sections/<sec>/ (_template에서),
      production/<sec>/narration/words.md, production/report.md (## subs)

시간: 섹션 기준 초. 섹션은 말소리가 시작하기 `section_lead`초 전에 시작한다(첫 섹션은 0초, 말소리는 lead_in초부터).
whisper를 다시 돌리지 않아서 몇 초면 끝난다. 섹션 하나를 다시 뽑으면 tts 뒤에 다시 실행하면 된다.
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
from lib import align, dictionary, lines  # noqa: E402
from lib.common import REPO, Episode, base_args, load_config, update_report  # noqa: E402
from lib.text_processor import process_txt  # noqa: E402
from lib.trim import speech_segments  # noqa: E402


def r2(x: float) -> float:
    return round(float(x), 2)


def load_section(ep: Episode, sid: str) -> dict:
    nd = ep.narration(sid)
    for f in ('script.txt', 'audio.wav', 'whisper.json'):
        if not (nd / f).exists():
            raise SystemExit(f'{sid}: {f} 없음. 먼저 npm run prep / npm run tts')
    x, sr = sf.read(nd / 'audio.wav')
    if x.ndim > 1:
        x = x.mean(1)
    wj = json.loads((nd / 'whisper.json').read_text(encoding='utf-8'))
    return {'id': sid, 'nd': nd, 'x': x, 'sr': sr, 'dur': len(x) / sr, 'words': wj['words'],
            'script': (nd / 'script.txt').read_text(encoding='utf-8').split(),
            'lines_txt': (nd / 'lines.txt').read_text(encoding='utf-8') if (nd / 'lines.txt').exists() else None}


def build_cues(s: dict, cfg: dict, to_pron) -> dict:
    """한 섹션의 어절 시각과 자막. 시각은 audio.wav 기준 초."""
    sc = cfg['subtitles']
    words, dur = s['script'], s['dur']
    starts, interp, ratio = align.map_times(words, s['words'], to_pron, dur)

    segs = speech_segments(s['x'], s['sr'], merge=0.12, min_len=0.05)
    onsets = np.array([a for a, _ in segs])
    gaps = [(segs[i][1], segs[i + 1][0]) for i in range(len(segs) - 1)]
    speech_end = segs[-1][1] if segs else dur

    # 어절 끝: 다음 어절 시작 전에 쉼이 시작하면 그 쉼의 시작, 아니면 다음 어절 시작
    ends = []
    for i in range(len(words)):
        nxt = starts[i + 1] if i + 1 < len(words) else speech_end
        g = [g0 for g0, g1 in gaps if starts[i] < g0 < nxt + 0.15 and g1 > nxt - 0.15]
        ends.append(max(starts[i] + 0.05, min(g[0] if g else nxt, nxt) if i + 1 < len(words) else speech_end))
    pause = [max(0.0, starts[i + 1] - ends[i]) for i in range(len(words) - 1)]

    note = ''
    marked = words
    parsed = lines.from_lines_txt(s['lines_txt'], words) if s['lines_txt'] else None
    if isinstance(parsed, tuple):
        ranges, marked = parsed
        ranges = [rr for r in ranges for rr in lines.split_long(marked, r, pause, sc['max_chars'], sc['min_chars'])]
        note = 'lines.txt 사용'
    else:
        ranges = lines.rule_lines(words, pause, sc['max_chars'], sc['min_chars'])
        note = f'lines.txt 검증 실패 → 규칙 분할 ({parsed})' if isinstance(parsed, str) else '규칙 분할 (lines.txt 없음)'

    cues, open_hl = [], False
    for r in ranges:
        a = starts[r[0]]
        if len(onsets):  # 줄 시작을 가까운 소리 시작점에 붙인다 (whisper 시각 오차 보정)
            j = int(np.argmin(np.abs(onsets - a)))
            if abs(onsets[j] - a) <= sc['snap']:
                a = onsets[j]
        text, open_hl = lines.render(marked, r, open_hl)
        cues.append({'a': max(0.0, a - sc['lead']), 'spoken_end': ends[r[1] - 1], 'text': text, 'r': r})
    for n, c in enumerate(cues):
        if n > 0:
            c['a'] = max(c['a'], cues[n - 1]['a'] + 0.2)
    for n, c in enumerate(cues):
        nxt = cues[n + 1]['a'] if n + 1 < len(cues) else None
        b = c['spoken_end'] + sc['hold']
        if nxt is not None and nxt - c['spoken_end'] < 0.8:  # 쉼이 짧으면 다음 줄까지 이어서 보여 준다
            b = nxt
        b = max(b, c['a'] + sc['min_display'])
        c['b'] = min(b, nxt) if nxt is not None else b

    return {'starts': starts, 'ends': ends, 'interp': interp, 'ratio': ratio, 'cues': cues, 'note': note,
            'long': [c['text'] for c in cues if lines.text_len(marked, c['r']) > sc['max_chars']]}


def ts_str(s: str) -> str:
    return json.dumps(s, ensure_ascii=False)


def write_timeline(path: Path, sections: list[dict], narration: str):
    out = [
        '/**',
        ' * 자동 생성 파일: scripts/subs.py가 덮어쓴다. 직접 수정하지 않는다.',
        ' * 시간: SECTIONS.a만 영상 전체 기준 초, 나머지는 모두 섹션 기준 초.',
        ' */',
        "import type {SectionTiming, SubCue} from '../types';",
        '',
        '/** public/ 안의 이어 붙인 내레이션 파일, 없으면 null */',
        f"export const NARRATION: string | null = '{narration}';",
        '',
        '/** 재생 순서대로 */',
        'export const SECTIONS: SectionTiming[] = [',
    ]
    out += [f"  {{id: {ts_str(s['id'])}, a: {s['a']}, dur: {s['len']}}}," for s in sections]
    out += ['];', '', '/** 섹션 id → 자막 (섹션 기준 초) */', 'export const SUBS: Record<string, SubCue[]> = {']
    for s in sections:
        out.append(f"  {s['id']}: [")
        out += [f"    {{a: {c['a']}, b: {c['b']}, text: {ts_str(c['text'])}}}," for c in s['cues']]
        out.append('  ],')
    out += ['};', '']
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text('\n'.join(out), encoding='utf-8')


def ensure_section_dirs(root: Path, ids: list[str]) -> list[str]:
    """없는 섹션 장면 폴더를 src/sections/_template에서 만든다 (__SID__ → 섹션 id). 반환: 만든 섹션."""
    tpl = REPO / 'src' / 'sections' / '_template'
    made = []
    for sid in ids:
        d = root / 'src' / 'sections' / sid
        if d.exists():
            continue
        d.mkdir(parents=True)
        for f in sorted(tpl.iterdir()):
            if f.is_file():
                (d / f.name).write_text(f.read_text(encoding='utf-8').replace('__SID__', sid), encoding='utf-8')
        made.append(sid)
    return made


def write_sections(path: Path, root: Path, ids: list[str]) -> list[str]:
    have = [sid for sid in ids if (root / 'src' / 'sections' / sid / 'index.ts').exists()]
    out = [
        '/**',
        ' * 자동 생성 파일: scripts/subs.py가 덮어쓴다. 직접 수정하지 않는다.',
        ' * 섹션 id → 그 섹션의 장면 목록 (src/sections/<id>/index.ts). 폴더가 없는 섹션은 빠진다.',
        ' */',
        "import type {SceneDef} from '../types';",
    ]
    out += [f"import {{SCENES as S_{sid}}} from '../sections/{sid}';" for sid in have]
    out += ['', 'export const SCENES: Record<string, SceneDef[]> = {' + ', '.join(f'{sid}: S_{sid}' for sid in have) + '};', '']
    path.write_text('\n'.join(out), encoding='utf-8')
    return have


def write_words_md(s: dict):
    off = s['speech_at']
    w = s['script']
    out = [
        f"# {s['id']} 자막·단어 시각 (자동 생성)",
        '',
        f"섹션 기준 초. 섹션 길이 {s['len']:.2f}초, 말소리 {off:.2f}–{off + s['dur']:.2f}초. "
        '단어 시각은 그 단어가 들리기 시작하는 때. `~`는 whisper가 못 알아들어 앞뒤에서 추정한 값.',
        '',
        '| 초 | 자막 | 단어 시각 |',
        '|---|---|---|',
    ]
    for c in s['cues']:
        i, k = c['r']
        ws = ' · '.join(f"{w[j]} {'~' if s['interp'][j] else ''}{s['starts'][j] + off:.2f}" for j in range(i, k))
        out.append(f"| {c['a']:.2f}–{c['b']:.2f} | {c['text'].replace('|', '｜')} | {ws.replace('|', '｜')} |")
    (s['nd'] / 'words.md').write_text('\n'.join(out) + '\n', encoding='utf-8')


def main():
    a = base_args(__doc__).parse_args()
    ep, cfg = Episode(a.root), load_config()
    pad = cfg['padding']
    meta = ep.sections()
    secs = [load_section(ep, m['id']) | {'gap_before': m.get('gap_before')} for m in meta]
    sr = secs[0]['sr']
    if any(s['sr'] != sr for s in secs):
        raise SystemExit('섹션 음성의 샘플레이트가 서로 다릅니다: ' + ', '.join(f"{s['id']} {s['sr']}" for s in secs))

    d = dictionary.load(ep.dictionary)
    cache: dict[str, str] = {}

    def to_pron(w: str) -> str:
        if w not in cache:
            cache[w] = process_txt(dictionary.apply(w, d))
        return cache[w]

    # 이어 붙이기: 말소리 위치(전체 기준)와 섹션 경계
    t, parts = pad['lead_in'], [np.zeros(int(round(pad['lead_in'] * sr)))]
    for n, s in enumerate(secs):
        if n > 0:
            g = s['gap_before'] if s['gap_before'] is not None else pad['gap']
            parts.append(np.zeros(int(round(g * sr))))
            t += g
        s['speech_global'] = t
        parts.append(s['x'])
        t += len(s['x']) / sr
    parts.append(np.zeros(int(round(pad['tail'] * sr))))
    total = sum(len(p) for p in parts) / sr
    for n, s in enumerate(secs):
        s['a'] = 0.0 if n == 0 else r2(max(s['speech_global'] - pad['section_lead'],
                                            secs[n - 1]['speech_global'] + secs[n - 1]['dur']))
    for n, s in enumerate(secs):
        s['len'] = r2((secs[n + 1]['a'] if n + 1 < len(secs) else total) - s['a'])
        s['speech_at'] = s['speech_global'] - s['a']  # 섹션 안에서 말소리가 시작하는 초

    # 브랜치마다 자기 파일을 가리킨다 (gitignore라 브랜치를 바꿔도 남으므로 이름으로 나눈다)
    narration = f'narration/{ep.id}.wav'
    pub = ep.root / 'public' / narration
    pub.parent.mkdir(parents=True, exist_ok=True)
    sf.write(pub, np.concatenate(parts), sr, subtype='PCM_16')

    report = [f'전체 {total:.2f}초 (시작 여백 {pad["lead_in"]}초, 끝 여백 {pad["tail"]}초) → public/{narration}', '']
    for s in secs:
        res = build_cues(s, cfg, to_pron)
        s.update(res)
        off = s['speech_at']
        for c in s['cues']:
            c['a'], c['b'] = r2(c['a'] + off), r2(min(c['b'] + off, s['len']))
        write_words_md(s)
        bad = [s['script'][j] for j, x in enumerate(s['interp']) if x]
        line = (f"- {s['id']}: 시작 {s['a']:.2f}초, 길이 {s['len']:.2f}초 (말소리 {off:.2f}초부터) | 자막 {len(s['cues'])}줄 "
                f"| 글자 일치 {s['ratio']:.0%} | {s['note']}")
        if bad:
            line += f"\n  - ⚠️ whisper가 못 알아들어 시각을 추정한 어절 {len(bad)}개: {', '.join(bad)} (이 줄만 들어 보면 됨)"
        if s['long']:
            line += f"\n  - ⚠️ 최대 글자 수를 넘는 줄: {' / '.join(s['long'])}"
        if s['ratio'] < 0.8:
            line += '\n  - ⚠️ 글자 일치율이 낮음: 음성이 대본과 다를 수 있음 (npm run tts 다시)'
        print(line)
        report.append(line)

    write_timeline(ep.root / 'src' / 'generated' / 'timeline.ts', secs, narration)
    ids = [s['id'] for s in secs]
    made = ensure_section_dirs(ep.root, ids)
    write_sections(ep.root / 'src' / 'generated' / 'sections.ts', ep.root, ids)
    if made:
        msg = f'장면 폴더를 _template에서 만듦: {", ".join(f"src/sections/{m}/" for m in made)}'
        print(msg)
        report += ['', msg]
    update_report(ep, 'subs', report)


if __name__ == '__main__':
    main()
