"""TTS 앞뒤의 보이스 가드("보이스 가드, … , 보이스가드")를 잘라 낸다.

1. whisper 단어로 가드와 본문 첫·끝 단어를 구분한다.
2. 소리 크기 구간으로 정확한 경계를 찾는다 (whisper는 단어 끝을 다음 단어까지 늘려 잡음).
3. 본문 첫 소리 구간 시작 - pre_roll ~ 끝 소리 구간 끝 + post_roll 을 잘라 짧은 페이드를 준다.
여백(섹션 사이 쉼)은 넣지 않는다. 이어 붙일 때(subs) 설정값으로 넣는다.
"""
import re
from difflib import SequenceMatcher

import numpy as np

Word = tuple[float, float, str]


def speech_segments(x: np.ndarray, sr: int, floor_db: float = 35.0, merge: float = 0.12, min_len: float = 0.05):
    hop = int(sr * 0.01)
    n = len(x) // hop
    frames = x[: n * hop].reshape(n, hop)
    db = 20 * np.log10(np.sqrt((frames ** 2).mean(1)) + 1e-9)
    sp = db > db.max() - floor_db
    segs: list[list[int]] = []
    i = 0
    while i < n:
        if sp[i]:
            j = i
            while j < n and sp[j]:
                j += 1
            if segs and i - segs[-1][1] < merge * 100:
                segs[-1][1] = j
            else:
                segs.append([i, j])
            i = j
        else:
            i += 1
    return [(a / 100, b / 100) for a, b in segs if b - a >= min_len * 100]


def _norm(w: str) -> str:
    return re.sub(r'[^가-힣A-Za-z0-9]', '', w)


def _is_guard(w: str, guard: list[str]) -> bool:
    n = _norm(w)
    return bool(n) and any(n == g or SequenceMatcher(None, n, g).ratio() >= 0.67 for g in guard)


def _db(x: np.ndarray, sr: int) -> np.ndarray:
    hop = int(sr * 0.01)
    n = len(x) // hop
    db = 20 * np.log10(np.sqrt((x[: n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9)
    return np.convolve(db, np.ones(5) / 5, mode='same')


def _split_near(segs, db, t: float, lo: float, hi: float, side: str):
    """t 근처 [t-lo, t+hi]에서 가드와 본문의 경계를 찾는다.
    쉼(소리 구간 사이 빈틈)이 있으면 가장 긴 쉼을, 없으면 소리가 가장 낮은 골을 쓴다.
    반환: (본문 경계 시각, 쉼을 찾았는지). side='head'면 본문 시작, 'tail'이면 본문 끝."""
    a, b = t - lo, t + hi
    gaps = [(segs[k][1], segs[k + 1][0]) for k in range(len(segs) - 1) if segs[k][1] < b and segs[k + 1][0] > a]
    if gaps:
        g0, g1 = max(gaps, key=lambda g: g[1] - g[0])
        return (g1 if side == 'head' else g0), True
    i0, i1 = max(0, int(a * 100)), min(len(db), int(b * 100))
    k = i0 + int(np.argmin(db[i0:i1]))
    return k / 100, False


def find_cut(x: np.ndarray, sr: int, words: list[Word], guard: list[str], pre: float, post: float):
    """반환: (start, end, info). start~end는 원본 기준 초.

    whisper.cpp 단어 시각은 단어 "시작"이 앞 쉼을 포함해 부정확하지만, 가드 단어의 "끝"은 실제와 0.1초 안쪽이다.
    그래서 앞 가드 끝 / 뒤 가드 시작 근처에서 쉼을 찾고, 쉼이 없으면(가드와 본문이 붙어 읽힘) 소리 골에서 자른다.
    """
    segs = speech_segments(x, sr, min_len=0.1)
    db = _db(x, sr)
    dur = len(x) / sr
    warn: list[str] = []
    if not segs:
        return 0.0, dur, {'warn': ['소리 구간이 없어 자르지 않음'], 'head': [], 'tail': []}
    k = 0
    while k < min(3, len(words)) and _is_guard(words[k][2], guard):
        k += 1
    m = len(words)
    while m > k and len(words) - m < 3 and _is_guard(words[m - 1][2], guard):
        m -= 1
    head, tail = words[:k], words[m:]

    if head:
        t, found = _split_near(segs, db, head[-1][1], 0.25, 0.5, 'head')
        start = max(0.0, t - pre) if found else t
        if not found:
            warn.append(f'앞 가드와 본문 사이에 쉼이 없어 소리 골({t:.2f}s)에서 자름')
    else:
        warn.append('whisper가 앞 가드를 못 찾음 (자르지 않음)')
        start = max(0.0, segs[0][0] - pre)
    if tail:
        t, found = _split_near(segs, db, tail[0][0], 0.3, 0.5, 'tail')
        end = min(dur, t + post) if found else t
        if not found:
            warn.append(f'뒤 가드와 본문 사이에 쉼이 없어 소리 골({t:.2f}s)에서 자름')
    else:
        warn.append('whisper가 뒤 가드를 못 찾음 (자르지 않음)')
        end = min(dur, segs[-1][1] + post)
    if end <= start:
        return 0.0, dur, {'warn': warn + ['경계 계산 실패, 자르지 않음'], 'head': head, 'tail': tail}
    return start, end, {'warn': warn, 'head': head, 'tail': tail}


def edge_matches(expected: str, got: str) -> bool:
    """대본의 첫/끝 단어와 whisper 단어가 대체로 같은지 (whisper 표기 차이 허용)."""
    e, g = _norm(expected), _norm(got)
    return bool(e) and bool(g) and (e[:2] == g[:2] or SequenceMatcher(None, e, g).ratio() >= 0.5)


def cut(x: np.ndarray, sr: int, start: float, end: float, fade: float) -> np.ndarray:
    y = x[int(start * sr): int(end * sr)].copy()
    f = min(int(fade * sr), len(y) // 2)
    if f > 0:
        y[:f] *= np.linspace(0, 1, f)
        y[-f:] *= np.linspace(1, 0, f)
    return y
