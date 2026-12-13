"""섹션 wav → 단어 시각 [(start, end, word)] (whisper.cpp, 단어 단위 분할)."""
import re
import subprocess
import tempfile
from pathlib import Path

from .common import REPO

LINE = re.compile(r'^\[(\d\d:\d\d:\d\d\.\d+) --> (\d\d:\d\d:\d\d\.\d+)\][ \t]*(.*)$', re.M)


def _sec(s: str) -> float:
    h, m, x = s.split(':')
    return int(h) * 3600 + int(m) * 60 + float(x)


def transcribe(wav: Path, cfg: dict) -> list[tuple[float, float, str]]:
    wdir = REPO / cfg['dir']
    binary, model = wdir / 'main', wdir / cfg['model']
    if not binary.exists() or not model.exists():
        raise SystemExit(f'whisper.cpp가 없습니다: {binary}, {model}')
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td) / 'in16k.wav'
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(wav), '-ar', '16000', '-ac', '1', str(tmp)], check=True)
        out = subprocess.run(
            [str(binary), '-m', str(model), '-l', cfg.get('language', 'ko'), '-f', str(tmp), '-ml', '1', '-sow', '-np'],
            capture_output=True, text=True, check=True,
        ).stdout
    words = []
    for a, b, w in LINE.findall(out):
        w = w.strip()
        if w:
            words.append((_sec(a), _sec(b), w))
    return words
