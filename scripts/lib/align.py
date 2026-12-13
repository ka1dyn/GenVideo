"""대본 어절 ↔ whisper 단어 시각 매핑.

자막 글자는 항상 대본(script.txt)을 따르고, 시각만 whisper에서 가져온다.
대본 어절과 whisper 단어를 둘 다 같은 발음 변환(사전 + text_processor)에 통과시킨 뒤
글자 단위로 맞춘다 (ChatGPT한테 → 챗지피티한테, whisper "AI가" → 에이아이가).
whisper가 잘못 들은 글자는 앞뒤 맞은 글자 사이에서 보간한다.
"""
import re
from difflib import SequenceMatcher
from typing import Callable

import numpy as np

CHAR_SEC = 0.11  # 맞은 글자가 없는 끝부분을 늘려 잡을 때 쓰는 글자당 시간


def _chars(s: str) -> str:
    return re.sub(r'[^\w]|_', '', s).lower()


def map_times(script_words: list[str], whisper_words: list[list], to_pron: Callable[[str], str], dur: float):
    """반환: (어절별 시작 시각 리스트, 어절별 보간 여부 리스트, 글자 일치율).

    whisper_words: [[시작, 끝, 단어], ...] (audio.wav 기준 초, 시작은 DTW)
    """
    sp = [_chars(to_pron(w)) for w in script_words]
    if not whisper_words:
        t = [i * dur / max(1, len(script_words)) for i in range(len(script_words))]
        return t, [True] * len(script_words), 0.0

    # whisper 글자마다 시각: 단어 구간을 글자 수로 나눈다. 단어 끝은 다음 단어 시작을 넘지 않는다.
    b_chars, b_times = [], []
    for i, (a, b, w) in enumerate(whisper_words):
        nxt = whisper_words[i + 1][0] if i + 1 < len(whisper_words) else max(b, a + 0.05)
        end = max(a + 0.05, min(b, nxt)) if nxt > a else a + 0.05
        cs = _chars(to_pron(w))
        for j, ch in enumerate(cs):
            b_chars.append(ch)
            b_times.append(a + (end - a) * j / len(cs))

    a_str = ''.join(sp)
    ta = np.full(len(a_str), np.nan)
    sm = SequenceMatcher(None, a_str, ''.join(b_chars), autojunk=False)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            ta[blk.a + k] = b_times[blk.b + k]
    matched = ~np.isnan(ta)
    ratio = float(matched.mean()) if len(ta) else 0.0

    # 맞지 않은 글자는 앞뒤 맞은 글자 사이를 글자 순서대로 보간, 양 끝은 글자당 시간으로 늘림
    if matched.any():
        idx = np.arange(len(ta))
        mi = idx[matched]
        filled = np.interp(idx, mi, ta[matched])
        first, last = mi[0], mi[-1]
        filled[:first] = ta[first] - (first - idx[:first]) * CHAR_SEC
        filled[last + 1:] = ta[last] + (idx[last + 1:] - last) * CHAR_SEC
        ta = np.clip(filled, 0, dur)
    else:
        ta = np.linspace(0, dur, len(ta), endpoint=False)

    starts, interp, pos = [], [], 0
    for cs in sp:
        if cs:
            starts.append(float(ta[pos]))
            interp.append(not matched[pos:pos + len(cs)].any())
        else:  # 글자가 없는 어절(— 등)은 앞 어절과 같은 시각
            starts.append(starts[-1] if starts else 0.0)
            interp.append(False)
        pos += len(cs)
    for i in range(1, len(starts)):  # 순서 보장
        starts[i] = max(starts[i], starts[i - 1])
    return starts, interp, ratio
