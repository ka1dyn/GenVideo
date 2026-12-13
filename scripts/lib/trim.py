"""TTS 앞뒤의 보이스 가드("보이스 가드, … , 보이스가드")를 잘라 낸다.

1. whisper 단어로 가드와 본문 첫·끝 단어를 구분한다.
2. 소리 크기 구간으로 정확한 경계를 찾는다 (whisper는 단어 끝을 다음 단어까지 늘려 잡음).
3. 본문 첫 소리 구간 시작 - pre_roll ~ 끝 소리 구간 끝 + post_roll 을 잘라 짧은 페이드를 준다.
여백(섹션 사이 쉼)은 넣지 않는다. 이어 붙일 때(subs) 설정값으로 넣는다.
"""
import re
from difflib import SequenceMatcher

import numpy as np

Word = tuple  # (분할 시작, 분할 끝, 단어, ...) whisper.Word 또는 [시작, 끝, 단어]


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


def _jamo(s: str) -> str:
    """한글을 자모로 풀어 쓴다 (가득 → ㄱㅏㄷㅡㄱ). whisper가 가드를 비슷한 말로 잘못 들은 경우를 잡기 위해."""
    out = []
    for ch in s:
        o = ord(ch) - 0xAC00
        if 0 <= o < 11172:
            out += [chr(0x1100 + o // 588), chr(0x1161 + (o % 588) // 28)] + ([chr(0x11A7 + o % 28)] if o % 28 else [])
        else:
            out.append(ch)
    return ''.join(out)


def _is_guard(w: str, guard: list[str]) -> bool:
    n = _jamo(_norm(w))
    return bool(n) and any(n == _jamo(g) or SequenceMatcher(None, n, _jamo(g)).ratio() >= 0.75 for g in guard)


def _db(x: np.ndarray, sr: int) -> np.ndarray:
    hop = int(sr * 0.01)
    n = len(x) // hop
    db = 20 * np.log10(np.sqrt((x[: n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9)
    return np.convolve(db, np.ones(5) / 5, mode='same')


def _split_near(segs, db, t: float, lo: float, hi: float, side: str):
    """t 근처 [t-lo, t+hi]에서 가드와 본문의 경계를 찾는다.
    반환: (본문 경계 시각, 종류). side='head'면 본문 시작, 'tail'이면 본문 끝.
    종류: 'pause' 소리 구간 사이 쉼(가장 긴 것) / 'micro' 0.12초보다 짧지만 거의 무음인 골 / 'dip' 소리가 가장 낮은 골(붙어 읽힘)."""
    a, b = t - lo, t + hi
    gaps = [(segs[k][1], segs[k + 1][0]) for k in range(len(segs) - 1) if segs[k][1] < b and segs[k + 1][0] > a]
    if gaps:
        g0, g1 = max(gaps, key=lambda g: g[1] - g[0])
        return (g1 if side == 'head' else g0), 'pause'
    i0, i1 = max(0, int(a * 100)), min(len(db), int(b * 100))
    k = i0 + int(np.argmin(db[i0:i1]))
    return k / 100, ('micro' if db[k] < db.max() - 35 else 'dip')


def guard_span(words: list[Word], guard: list[str]) -> tuple[int, int]:
    """앞 가드 단어 수 k, 뒤 가드가 시작하는 인덱스 m. 본문은 words[k:m]."""
    k = 0
    while k < min(3, len(words)) and _is_guard(words[k][2], guard):
        k += 1
    m = len(words)
    while m > k and len(words) - m < 3 and _is_guard(words[m - 1][2], guard):
        m -= 1
    return k, m


class Cutter:
    """원본 음성 하나에 대해 가드/본문 경계를 계산한다. 시각은 모두 원본 기준 초.

    whisper.cpp 단어 시각은 단어 "시작"이 앞 쉼을 포함해 부정확하지만, 가드 단어의 "끝"은 실제와 0.1초 안쪽이다.
    그래서 앞 가드 끝 / 뒤 가드 시작 근처에서 쉼을 찾고, 쉼이 없으면(가드와 본문이 붙어 읽힘) 소리 골에서 자른다.
    """

    def __init__(self, x: np.ndarray, sr: int, pre: float, post: float):
        self.segs = speech_segments(x, sr, min_len=0.1)
        self.db = _db(x, sr)
        self.dur = len(x) / sr
        self.pre, self.post = pre, post

    def head(self, t_guard_end: float) -> tuple[float, str]:
        t, kind = _split_near(self.segs, self.db, t_guard_end, 0.25, 0.5, 'head')
        return (max(0.0, t - self.pre) if kind == 'pause' else t), kind

    def tail(self, t_guard_start: float) -> tuple[float, str]:
        t, kind = _split_near(self.segs, self.db, t_guard_start, 0.3, 0.5, 'tail')
        return (min(self.dur, t + self.post) if kind == 'pause' else t), kind

    def first(self) -> float:
        return max(0.0, self.segs[0][0] - self.pre) if self.segs else 0.0

    def last(self) -> float:
        return min(self.dur, self.segs[-1][1] + self.post) if self.segs else self.dur


def find_cut(c: Cutter, words: list[Word], guard: list[str]):
    """1차: 원본 whisper 단어로 자를 위치를 정한다. 반환 (start, end, {'head_pause', 'tail_pause'}).
    pause는 _split_near의 종류, None이면 whisper가 그쪽 가드를 못 찾은 것(2차 확인에서 다시 시도)."""
    k, m = guard_span(words, guard)
    st = {'head_pause': None, 'tail_pause': None}
    if k:
        start, st['head_pause'] = c.head(words[k - 1][1])
    else:
        start = c.first()
    if m < len(words):
        end, st['tail_pause'] = c.tail(words[m][0])
    else:
        end = c.last()
    return start, end, st


def refine(c: Cutter, start: float, end: float, rel: list[Word], guard: list[str], st: dict):
    """2차: 잘라 낸 음성의 whisper 결과(rel, 잘라 낸 음성 기준 초)에 가드가 남아 있으면 그 위치로 다시 자른다.
    반환 (start, end, 고쳤는지)."""
    k, m = guard_span(rel, guard)
    base = start  # rel의 0초 = 원본의 start
    if k:
        start, st['head_pause'] = c.head(base + rel[k - 1][1])
    if m < len(rel):
        end, st['tail_pause'] = c.tail(base + rel[m][0])
    return start, end, bool(k or m < len(rel))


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
