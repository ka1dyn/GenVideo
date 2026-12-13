"""섹션 wav → 단어 시각 (whisper.cpp, 단어 단위 분할 + DTW 토큰 시각).

한 번 실행으로 두 가지 시각을 받는다.
  - 분할 시각(a, b): 단어 구간. 시작이 앞 쉼을 포함해 0.3~0.7초 이르게 나오는 경우가 있지만 끝은 비교적 정확하다.
  - DTW 시각(d): 단어 첫 토큰의 시각. 실제 소리 시작과 평균 0.05~0.08초, 최대 0.26초 차이(3섹션 측정).
가드 자르기는 분할 시각의 끝을, 자막은 DTW 시작을 쓴다.
"""
import json
import subprocess
import tempfile
from pathlib import Path
from typing import NamedTuple

from .common import REPO


class Word(NamedTuple):
    a: float  # 분할 시작
    b: float  # 분할 끝
    w: str
    d: float  # DTW 시작 (없으면 a)


def _text(s: str) -> bytes:
    # whisper.cpp는 토큰을 UTF-8 바이트 중간에서 자르기도 해서, 바이트로 되돌린 뒤 이어 붙인다.
    return s.encode('utf-8', 'surrogateescape')


def transcribe(wav: Path, cfg: dict) -> list[Word]:
    wdir = REPO / cfg['dir']
    binary, model = wdir / 'main', wdir / cfg['model']
    if not binary.exists() or not model.exists():
        raise SystemExit(f'whisper.cpp가 없습니다: {binary}, {model}')
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td) / 'in16k.wav'
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(wav), '-ar', '16000', '-ac', '1', str(tmp)], check=True)
        cmd = [str(binary), '-m', str(model), '-l', cfg.get('language', 'ko'), '-f', str(tmp),
               '-ml', '1', '-sow', '-np', '-ojf', '-of', str(Path(td) / 'out')]
        if cfg.get('dtw'):
            cmd += ['-dtw', cfg['dtw']]
        subprocess.run(cmd, capture_output=True, check=True)
        data = json.loads((Path(td) / 'out.json').read_bytes().decode('utf-8', 'surrogateescape'))

    words: list[Word] = []
    for seg in data['transcription']:
        toks = [t for t in seg.get('tokens', []) if not t['text'].startswith('[_')]
        text = b''.join(_text(t['text']) for t in toks).decode('utf-8', 'replace').strip()
        if not text:
            continue
        a, b = seg['offsets']['from'] / 1000, seg['offsets']['to'] / 1000
        dtw = next((t['t_dtw'] for t in toks if t.get('t_dtw', -1) >= 0), -1)
        d = dtw / 100 if dtw >= 0 else a
        if words and d < words[-1].d:  # 순서가 뒤집히면 앞 단어에 맞춤
            d = words[-1].d
        words.append(Word(a, b, text, d))
    return words
