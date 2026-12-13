"""오디오 단계: 섹션별 TTS → whisper → 보이스 가드 제거.

  npm run tts                      # 발음 텍스트가 바뀐 섹션만 (또는 audio.wav가 없는 섹션)
  npm run tts -- body2             # 지정한 섹션은 바뀐 게 없어도 다시 생성
  npm run tts -- --retrim [body2]  # TTS 없이 raw.wav로 whisper + 가드 제거만 다시

섹션마다 production/<sec>/narration/ 에
  raw.wav       TTS 원본, 가드 포함 (git 무시)
  audio.wav     가드를 잘라 낸 말소리만 (여백 없음)
  whisper.json  audio.wav 기준 단어 시각
TTS 서버(pipeline.json의 tts.url)가 켜져 있어야 한다.
"""
import json
import shutil
import sys
import time
from pathlib import Path

import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
from lib import trim, whisper  # noqa: E402
from lib.cache import State  # noqa: E402
from lib.common import Episode, base_args, file_sha, load_config, sha, update_report  # noqa: E402


def synthesize(client, text: str, cfg: dict, out: Path):
    text = text.strip()
    if not text.endswith(('.', '!', '?')):
        text += '.'
    # 레거시와 같이 "... 본문 ..."으로 감싼다: 서버가 붙이는 "보이스 가드,"와 본문 사이에 쉼이 생긴다.
    res = client.predict(text=cfg.get('wrap', '{text}').format(text=text), lang=cfg['language'], api_name=cfg['api'])
    path = res if isinstance(res, str) else (res[0] if isinstance(res, (list, tuple)) else res.get('name'))
    if not path or not Path(path).exists():
        raise RuntimeError(f'TTS 결과 파일을 찾지 못함: {res}')
    shutil.copyfile(path, out)


def process_audio(nd: Path, cfg: dict) -> dict:
    raw = nd / 'raw.wav'
    x, sr = sf.read(raw)
    if x.ndim > 1:
        x = x.mean(1)
    words = whisper.transcribe(raw, cfg['whisper'])
    t = cfg['trim']
    start, end, info = trim.find_cut(x, sr, words, cfg['tts']['guard_words'], t['pre_roll'], t['post_roll'])
    y = trim.cut(x, sr, start, end, t['fade'])
    sf.write(nd / 'audio.wav', y, sr, subtype='PCM_16')
    dur = len(y) / sr
    # 잘라 낸 audio.wav로 whisper를 다시 돌린다: 시각이 audio.wav 기준이 되고, 가드가 남았는지도 확인된다.
    rel = [[round(a, 3), round(min(b, dur), 3), w] for a, b, w in whisper.transcribe(nd / 'audio.wav', cfg['whisper'])]
    g = cfg['tts']['guard_words']
    if rel and (trim._is_guard(rel[0][2], g) or trim._is_guard(rel[-1][2], g)):
        info['warn'].append('잘라 낸 뒤에도 가드 단어가 남아 있음 (확인 필요)')
    pron = (nd / 'pronunciation.txt').read_text(encoding='utf-8').split()
    if rel and pron:
        if not trim.edge_matches(pron[0], rel[0][2]):
            info['warn'].append(f'첫 단어 불일치: 대본 "{pron[0]}" / 음성 "{rel[0][2]}" (본문이 잘렸을 수 있음)')
        if not trim.edge_matches(pron[-1], rel[-1][2]):
            info['warn'].append(f'끝 단어 불일치: 대본 "{pron[-1]}" / 음성 "{rel[-1][2]}" (본문이 잘렸을 수 있음)')
    head_json = json.dumps({'audio': 'audio.wav', 'duration': round(dur, 3), 'raw_cut': [round(start, 3), round(end, 3)]}, ensure_ascii=False)
    body_json = ',\n'.join('  ' + json.dumps(w, ensure_ascii=False) for w in rel)
    (nd / 'whisper.json').write_text(head_json[:-1] + ', "words": [\n' + body_json + '\n]}\n', encoding='utf-8')
    return {'raw': len(x) / sr, 'dur': dur, 'start': start, 'end': end, 'warn': info['warn'],
            'head': ' '.join(w[2] for w in info['head']), 'tail': ' '.join(w[2] for w in info['tail']),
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

    client = None
    report, total = [], 0.0
    for sid in ids:
        nd = ep.narration(sid)
        pron = (nd / 'pronunciation.txt').read_text(encoding='utf-8')
        src = sha(pron + cfg['tts'].get('wrap', ''))
        audio = nd / 'audio.wav'
        forced = sid in a.sections
        if a.retrim:
            if a.sections and not forced:
                continue
            if not (nd / 'raw.wav').exists():
                print(f'- {sid}: raw.wav 없음, 건너뜀')
                continue
        else:
            if not forced and audio.exists() and st.get(audio).get('src') == src:
                print(f'- {sid}: 변경 없음')
                continue
            if client is None:
                from gradio_client import Client
                try:
                    client = Client(cfg['tts']['url'], verbose=False)
                except Exception as e:  # noqa: BLE001
                    raise SystemExit(f'TTS 서버에 연결할 수 없습니다 ({cfg["tts"]["url"]}): {e}')
        retries = 0 if a.retrim else cfg['tts'].get('retries', 0)
        for attempt in range(retries + 1):
            if not a.retrim:
                t0 = time.time()
                print(f'- {sid}: TTS 생성 중…' + (f' (재시도 {attempt})' if attempt else ''), flush=True)
                synthesize(client, pron, cfg['tts'], nd / 'raw.wav')
                print(f'  TTS {time.time() - t0:.0f}s', flush=True)
            t0 = time.time()
            r = process_audio(nd, cfg)
            if not any('쉼이 없어' in w for w in r['warn']) or attempt == retries:
                break
            print(f'  가드와 본문 사이에 쉼이 없음 → TTS 다시 생성', flush=True)
        r['attempts'] = attempt + 1
        st.set(audio, src=src, gen=file_sha(audio))
        st.save()
        total += r['dur']
        line = (f'- {sid}: {r["raw"]:.2f}s → {r["dur"]:.2f}s (원본 {r["start"]:.2f}–{r["end"]:.2f}s 사용) '
                f'| 가드 앞 "{r["head"]}" 뒤 "{r["tail"]}" | 첫 단어 "{r["first"]}" 끝 단어 "{r["last"]}"'
                + (f' | TTS {r["attempts"]}회' if r['attempts'] > 1 else ''))
        for w in r['warn']:
            line += f'\n  - ⚠️ {w}'
        print(line + f'  (whisper+자르기 {time.time() - t0:.0f}s)')
        report.append(line)
    if report:
        update_report(ep, 'tts', report)


if __name__ == '__main__':
    main()
