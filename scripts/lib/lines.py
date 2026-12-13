"""자막 줄 나누기. 줄은 항상 어절 경계에서 끊는다 (조사가 떨어지지 않음).

규칙 분할(기본, Haiku 결과가 없거나 검증에 실패했을 때):
  1. 문장 끝(. ? !)에서 끊는다
  2. 최대 폭(한글 기준 글자 수, width())을 넘으면 쉼이 가장 긴 어절 경계에서 자른다. 쉼이 비슷하면 쉼표 뒤, 그다음은 길이가 고른 곳.
     한 글자 어절(큰 망신, 들은 적) 앞뒤는 피한다
  3. 최소 글자 수보다 짧은 줄은 이웃 줄과 합친다 (합쳐도 최대 글자 수 이하일 때)

lines.txt(Haiku 또는 사람이 쓴 것): 한 줄이 자막 하나, `**강조**`. 표시와 공백을 지운 글자가
대본과 같고 어절 중간에서 끊지 않았을 때만 쓴다. 긴 줄은 위 2번으로 다시 자른다.
"""
import re

END = re.compile(r'[.?!…]["\'”’)\]]*$')
COMMA = re.compile(r'[,，、:;]["\'”’)\]]*$')
MARK = '**'

Range = tuple[int, int]  # 어절 인덱스 [i, k)


def _bare(w: str) -> str:
    return re.sub(r'[^\w]', '', w)


def width(s: str) -> float:
    """화면 폭을 한글 한 글자 = 1로 잰다 (Pretendard ExtraBold 기준 대략값). 영어·숫자·공백·문장부호는 좁다."""
    s = s.replace(MARK, '')
    w = 0.0
    for ch in s:
        if ch == ' ':
            w += 0.3
        elif ch.isascii() and ch.isalnum():
            w += 0.6
        elif ord(ch) >= 0x1100:  # 한글, 한자 등
            w += 1.0
        else:
            w += 0.4
    return w


def text_len(words: list[str], r: Range) -> float:
    return width(' '.join(words[r[0]:r[1]]))


def sentences(words: list[str]) -> list[Range]:
    out, i = [], 0
    for k, w in enumerate(words):
        if END.search(w.replace(MARK, '')):
            out.append((i, k + 1))
            i = k + 1
    if i < len(words):
        out.append((i, len(words)))
    return out


def split_long(words: list[str], r: Range, pause: list[float], max_chars: int, min_chars: int) -> list[Range]:
    """pause[j]: 어절 j와 j+1 사이 쉼(초)."""
    i, k = r
    if text_len(words, r) <= max_chars or k - i < 2:
        return [r]
    total = text_len(words, r)
    best, best_score = None, -1e9
    for j in range(i + 1, k):
        left, right = text_len(words, (i, j)), text_len(words, (j, k))
        short = min(left, right) < min_chars
        # 한 글자 어절(큰, 한, 왜 / 적, 수, 것) 앞뒤는 뒷말과 붙어 있어야 읽기 쉽다
        tiny = len(_bare(words[j - 1])) == 1 or len(_bare(words[j])) == 1
        score = (min(pause[j - 1], 0.6)
                 + (0.12 if COMMA.search(words[j - 1].replace(MARK, '')) else 0)
                 + 0.1 * (1 - abs(left - right) / total)
                 - (1.0 if short else 0)
                 - (0.5 if tiny else 0))
        if score > best_score:
            best, best_score = j, score
    return split_long(words, (i, best), pause, max_chars, min_chars) + split_long(words, (best, k), pause, max_chars, min_chars)


def merge_short(words: list[str], ranges: list[Range], max_chars: int, min_chars: int) -> list[Range]:
    out = list(ranges)
    changed = True
    while changed:
        changed = False
        for n, r in enumerate(out):
            if text_len(words, r) >= min_chars or len(out) == 1:
                continue
            cands = []
            if n > 0 and text_len(words, (out[n - 1][0], r[1])) <= max_chars:
                cands.append((text_len(words, out[n - 1]), n - 1))
            if n + 1 < len(out) and text_len(words, (r[0], out[n + 1][1])) <= max_chars:
                cands.append((text_len(words, out[n + 1]), n + 1))
            if cands:
                _, m = min(cands)  # 더 짧은 이웃과 합침
                a, b = min(n, m), max(n, m)
                out[a:b + 1] = [(out[a][0], out[b][1])]
                changed = True
                break
    return out


def rule_lines(words: list[str], pause: list[float], max_chars: int, min_chars: int) -> list[Range]:
    ranges = []
    for s in sentences(words):
        ranges += split_long(words, s, pause, max_chars, min_chars)
    return merge_short(words, ranges, max_chars, min_chars)


def from_lines_txt(text: str, words: list[str]) -> tuple[list[Range], list[str]] | str:
    """lines.txt → (줄 범위, 강조 표시가 들어간 어절 목록). 실패하면 이유 문자열."""
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    plain = lambda s: re.sub(r'\s+', '', s.replace(MARK, ''))  # noqa: E731
    if plain(''.join(lines)) != plain(''.join(words)):
        return '표시와 공백을 지운 글자가 대본과 다름'
    marked, ranges = [], []
    for ln in lines:
        toks = ln.split()
        i = len(marked)
        for t in toks:
            if len(marked) >= len(words) or plain(t) != plain(words[len(marked)]):
                return f'어절 중간에서 끊었거나 띄어쓰기가 다름: "{t}"'
            marked.append(t)
        ranges.append((i, len(marked)))
    if ''.join(marked).count(MARK) % 2:
        return '강조 표시 ** 짝이 맞지 않음'
    return ranges, marked


def render(marked: list[str], r: Range, open_before: bool) -> tuple[str, bool]:
    """줄 텍스트. 강조가 줄을 넘어가면 줄 끝에서 닫고 다음 줄에서 다시 연다. 반환 (텍스트, 줄 끝에서 열린 상태)."""
    s = ' '.join(marked[r[0]:r[1]])
    open_after = open_before ^ (s.count(MARK) % 2 == 1)
    if open_before:
        s = MARK + s
    if open_after:
        s += MARK
    return s.replace(MARK + MARK, ''), open_after


def limit_highlights(text_lines: list[str]) -> list[str]:
    """강조 정리. 고르지 않고 지우기만 한다 (하나만 남기면 Anthropic과 OpenAI 중 앞의 것만 남는 식의 의미 없는 선택이 된다).
      - 한 줄에 강조가 둘 이상이면 그 줄의 강조를 모두 지운다
      - 세 어절 이상을 감싼 강조는 지운다 (노란 덩어리가 길어지면 강조가 아니게 된다)"""
    out = []
    for ln in text_lines:
        if ln.count(MARK) >= 4:
            ln = ln.replace(MARK, '')
        ln = re.sub(r'\*\*([^*]+)\*\*', lambda m: m.group(1) if m.group(1).count(' ') >= 2 else m.group(0), ln)
        out.append(ln)
    return out
