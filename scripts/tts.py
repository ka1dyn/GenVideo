"""오디오 단계: 섹션별 TTS → whisper → 보이스 가드 제거.

  npm run tts                      # 발음 텍스트가 바뀐 섹션만 (또는 audio.wav가 없는 섹션)
  npm run tts -- body2             # 지정한 섹션은 바뀐 게 없어도 다시 생성
  npm run tts -- --retrim [body2]  # TTS 없이 raw.wav로 whisper + 가드 제거만 다시

섹션마다 production/<sec>/narration/ 에
  raw.wav       TTS 원본, 가드 포함 (git 무시)
  audio.wav     가드를 잘라 낸 말소리만 (여백 없음)
  whisper.json  audio.wav 기준 단어 시각
TTS 서버(tts/server.py)는 필요할 때 켜고 끝나면 끈다. 이미 켜진 서버(tts.url, 노트북)가 있으면 그것을 쓰고 끄지 않는다.
섹션이 끝날 때마다 저장하므로, 중간에 멈춰도 다시 실행하면 남은 섹션부터 이어 간다.
"""
import json
import os
import shutil
import sys
import time
from pathlib import Path

import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
from lib import progress, trim, tts_server, whisper  # noqa: E402
from lib.cache import State  # noqa: E402
from lib.common import Episode, base_args, file_sha, load_config, sha, update_report  # noqa: E402


# 정상일 때 글자당 걸린 시간(초). 218~258자 섹션 8번 측정: 93~177초
SEC_PER_CHAR = (0.4, 0.7)
SLOW_HINT = ('  ⚠️ 평소보다 훨씬 오래 걸립니다 ({limit} 넘음). 서버 메모리가 부족하거나 생성이 끝나지 않는 것일 수 있습니다.\n'
             '     {how}. 끝난 섹션은 건너뜁니다.')


def restart_hint(own: bool) -> str:
    return 'Ctrl+C로 멈추고 다시 실행하세요' if own else 'Ctrl+C로 멈추고, 따로 켠 서버(노트북 커널)를 재시작한 뒤 다시 실행하세요'


class ServerWatch:
    """서버 쪽 상태를 진행 줄에 보여 주고, 생성이 너무 길어지면 한 번 경고한다."""

    def __init__(self, job, chars: int, own: bool):
        self.job, self.chars, self.own = job, chars, own
        self.started: float | None = None
        self.warned = False
        self.step = None

    def __call__(self) -> str:
        st = self.job.status()
        code = st.code.value
        if code in ('STARTING', 'JOINING_QUEUE', 'SENDING_DATA'):
            return '서버에 요청하는 중'
        if code in ('IN_QUEUE', 'QUEUE_FULL'):
            ahead = f'앞에 {st.rank + 1}개' if st.rank is not None else '순서를 기다림'
            return f'서버가 앞선 요청을 처리 중, {ahead}'
        now = time.monotonic()
        self.started = self.started or now
        spent, limit = now - self.started, max(180, self.chars * SEC_PER_CHAR[1] * 2)
        if spent > limit and not self.warned and self.step:
            self.warned = True
            self.step.note(SLOW_HINT.format(limit=progress.clock(limit), how=restart_hint(self.own)))
        lo, hi = (progress.clock(self.chars * x) for x in SEC_PER_CHAR)
        return f'서버가 생성 중, 보통 {lo}~{hi}'


def synthesize(client, text: str, cfg: dict, out: Path, label: str, own: bool):
    text = text.strip()
    if not text.endswith(('.', '!', '?')):
        text += '.'
    # 레거시와 같이 "... 본문 ..."으로 감싼다: 서버가 붙이는 "보이스 가드,"와 본문 사이에 쉼이 생긴다.
    job = client.submit(text=cfg.get('wrap', '{text}').format(text=text), lang=cfg['language'], api_name=cfg['api'])
    watch = ServerWatch(job, len(text), own)
    with progress.step(label, watch) as s:
        watch.step = s
        try:
            res = job.result()
        except Exception as e:  # noqa: BLE001
            raise SystemExit(f'TTS 서버에서 오류가 났습니다 ({str(e) or type(e).__name__}). 기록: {tts_server.LOG if own else "따로 켠 서버(노트북)의 출력"}')
        save_result(res, out)
        s.result = f'{sf.info(out).duration:.1f}초 음성 (가드 포함)'


def save_result(res, out: Path):
    path = res if isinstance(res, str) else (res[0] if isinstance(res, (list, tuple)) else res.get('name'))
    if not path or not Path(path).exists():
        raise RuntimeError(f'TTS 결과 파일을 찾지 못함: {res}')
    shutil.copyfile(path, out)


def process_audio(nd: Path, cfg: dict) -> dict:
    """가드를 잘라 audio.wav와 whisper.json을 만든다.
    1차: 원본 whisper로 자를 위치 → 2차: 잘라 낸 음성을 whisper로 확인, 가드가 남았으면 다시 자름 (최대 2번)."""
    raw = nd / 'raw.wav'
    x, sr = sf.read(raw)
    if x.ndim > 1:
        x = x.mean(1)
    t, guard = cfg['trim'], cfg['tts']['guard_words']
    c = trim.Cutter(x, sr, t['pre_roll'], t['post_roll'])
    with progress.step('whisper: 원본에서 보이스 가드 위치 찾기'):
        heard = whisper.transcribe(raw, cfg['whisper'])
    start, end, st = trim.find_cut(c, heard, guard)
    notes: list[str] = []
    for attempt in range(3):
        y = trim.cut(x, sr, start, end, t['fade'])
        sf.write(nd / 'audio.wav', y, sr, subtype='PCM_16')
        dur = len(y) / sr
        # 시작은 DTW 시각(자막용), 끝은 분할 시각. 모두 audio.wav 기준 초.
        with progress.step('whisper: ' + ('남은 가드를 더 자르고 다시 확인' if attempt else '자른 음성 확인, 단어 시각')) as s:
            heard = whisper.transcribe(nd / 'audio.wav', cfg['whisper'])
            s.result = f'단어 {len(heard)}개'
        rel = [[round(x.d, 3), round(min(max(x.b, x.d + 0.05), dur), 3), x.w] for x in heard]
        if attempt == 2:
            break
        start, end, changed = trim.refine(c, start, end, rel, guard, st)
        if not changed:
            break
        notes.append('확인 단계에서 남은 가드를 찾아 다시 자름')

    issues: list[str] = []
    k, m = trim.guard_span(rel, guard)
    if k or m < len(rel):
        issues.append('잘라 낸 뒤에도 가드 단어가 남아 있음')
    for side, name in (('head_pause', '앞'), ('tail_pause', '뒤')):
        if st[side] is None:
            issues.append(f'{name} 가드를 찾지 못함')
        elif st[side] == 'micro':
            notes.append(f'{name} 가드와 본문 사이 쉼이 짧아 무음 지점에서 바로 자름')
        elif st[side] == 'dip':
            issues.append(f'{name} 가드와 본문 사이에 쉼이 없어 소리 골에서 자름')
    pron = (nd / 'pronunciation.txt').read_text(encoding='utf-8').split()
    if rel and pron:
        if not trim.edge_matches(pron[0], rel[0][2]):
            issues.append(f'첫 단어 불일치: 대본 "{pron[0]}" / 음성 "{rel[0][2]}"')
        if not trim.edge_matches(pron[-1], rel[-1][2]):
            issues.append(f'끝 단어 불일치: 대본 "{pron[-1]}" / 음성 "{rel[-1][2]}"')

    head_json = json.dumps({'audio': 'audio.wav', 'duration': round(dur, 3), 'raw_cut': [round(start, 3), round(end, 3)]}, ensure_ascii=False)
    body_json = ',\n'.join('  ' + json.dumps(w, ensure_ascii=False) for w in rel)
    (nd / 'whisper.json').write_text(head_json[:-1] + ', "words": [\n' + body_json + '\n]}\n', encoding='utf-8')
    return {'raw': len(x) / sr, 'dur': dur, 'start': start, 'end': end, 'issues': issues, 'notes': notes,
            'first': rel[0][2] if rel else '', 'last': rel[-1][2] if rel else ''}


def main():
    ap = base_args(__doc__)
    ap.add_argument('sections', nargs='*', help='강제로 다시 만들 섹션 id')
    ap.add_argument('--retrim', action='store_true', help='TTS 없이 raw.wav로 whisper + 가드 제거만 다시')
    a = ap.parse_args()
    ep, cfg = Episode(a.root), load_config()
    st = State(ep)
    ids = [s['id'] for s in ep.sections()]
    for s in a.sections:
        if s not in ids:
            raise SystemExit(f'없는 섹션: {s} (있는 섹션: {", ".join(ids)})')

    def source(sid: str) -> str:
        return sha((ep.narration(sid) / 'pronunciation.txt').read_text(encoding='utf-8') + cfg['tts'].get('wrap', ''))

    # 먼저 할 일을 정해 전체 범위를 보여 준다
    todo, skipped = [], []
    for sid in ids:
        nd = ep.narration(sid)
        forced = sid in a.sections
        if a.retrim:
            if a.sections and not forced:
                continue
            if not (nd / 'raw.wav').exists():
                skipped.append(f'{sid} (raw.wav 없음)')
                continue
        elif not forced and (nd / 'audio.wav').exists() and st.get(nd / 'audio.wav').get('src') == source(sid):
            skipped.append(f'{sid} (변경 없음)')
            continue
        todo.append(sid)
    note = f'건너뜀: {", ".join(skipped)}' if skipped else ''
    if not todo:
        print(f'새로 만들 섹션이 없습니다. {note}')
        return
    print(f'섹션 {len(todo)}개 {"다시 자르기" if a.retrim else "만들기"}: {", ".join(todo)}' + (f'  |  {note}' if note else ''), flush=True)

    server = tts_server.Server(cfg['tts'])
    try:
        client = None
        if not a.retrim:
            server.start()
            from gradio_client import Client
            client = Client(cfg['tts']['url'], verbose=False)
        make(ep, cfg, st, todo, a.retrim, client, server, source)
    except KeyboardInterrupt:
        own = server.own
        print('\n멈춤. 끝난 섹션은 저장됐고, 다시 실행하면 남은 섹션부터 이어 갑니다.')
        server.stop()
        if client and not own:
            print('음성 생성 중이었다면 따로 켠 서버는 그 요청을 계속 처리합니다. 바로 다시 하려면 노트북 커널을 재시작하세요.')
        sys.stdout.flush()
        os._exit(130)  # gradio 클라이언트 스레드가 응답을 기다리며 종료를 막는다
    finally:
        server.stop()


def make(ep: Episode, cfg: dict, st: State, todo: list[str], retrim: bool, client, server, source):
    report, warned, t_all = [], [], time.monotonic()
    for i, sid in enumerate(todo, 1):
        nd = ep.narration(sid)
        audio, raw, src = nd / 'audio.wav', nd / 'raw.wav', source(sid)
        chars = len((nd / 'pronunciation.txt').read_text(encoding='utf-8').strip())
        print(f'\n[{i}/{len(todo)}] {sid}  {chars}자', flush=True)
        if not retrim and raw.exists():
            made = time.strftime('%m-%d %H:%M', time.localtime(raw.stat().st_mtime))
            print(f'  · 지금 있는 raw.wav는 {made}에 만든 예전 파일. 새 음성이 나오면 바뀐다', flush=True)
        retries = 0 if retrim else cfg['tts'].get('retries', 0)
        for attempt in range(retries + 1):
            if not retrim:
                synthesize(client, (nd / 'pronunciation.txt').read_text(encoding='utf-8'), cfg['tts'], raw,
                           'TTS: 음성 생성' + (f' (재시도 {attempt}/{retries})' if attempt else ''), server.own)
            r = process_audio(nd, cfg)
            if not r['issues'] or attempt == retries:
                break
            print(f'  ⚠️ 문제 발견: {"; ".join(r["issues"])} → 음성부터 다시 생성', flush=True)
        r['attempts'] = attempt + 1
        st.set(audio, src=src, gen=file_sha(audio))
        st.save()
        line = (f'- {sid}: {r["raw"]:.2f}s → {r["dur"]:.2f}s (원본 {r["start"]:.2f}–{r["end"]:.2f}s 사용) '
                f'| 첫 단어 "{r["first"]}" 끝 단어 "{r["last"]}"'
                + (f' | TTS {r["attempts"]}회' if r['attempts'] > 1 else ''))
        for w in r['notes']:
            line += f'\n  - {w}'
        for w in r['issues']:
            line += f'\n  - ⚠️ {w} (확인 필요)'
        print(f'  → audio.wav {r["dur"]:.1f}초, 첫 단어 "{r["first"]}" 끝 단어 "{r["last"]}"', flush=True)
        for w in r['issues']:
            print(f'  ⚠️ {w} (확인 필요)', flush=True)
        if r['issues']:
            warned.append(sid)
        report.append(line)
    update_report(ep, 'tts', report)
    print(f'\n끝: 섹션 {len(todo)}개, {progress.clock(time.monotonic() - t_all)}. '
          + (f'확인 필요: {", ".join(warned)}. ' if warned else '문제 없음. ')
          + '각 섹션의 audio.wav를 듣고 npm run subs')


if __name__ == '__main__':
    main()
