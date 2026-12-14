"""호흡 쉼표: 발음 텍스트의 긴 구간에 쉬는 자리를 쉼표로 넣는다 (자막은 script.txt를 쓰므로 화면에 나오지 않는다).

구간은 문장부호 사이의 어절들이다. 여기서 긴 구간과 쉼 횟수를 정하고, 자리는 Haiku가 고른다(prompts/breath-commas.md).
설정은 pipeline.json의 breath (글자 수는 공백과 문장부호 제외):
  long   이보다 긴 구간만 나눈다
  piece  쉼 하나에 읽을 알맞은 길이. 구간 길이를 이것으로 나눠 쉼 횟수를 정한다
  short  나뉜 조각이 이보다 짧아지는 쉼표는 뺀다
"""
import re

MARK = re.compile(r'[,.?!…:;]')


def size(words: list[str]) -> int:
    return len(re.sub(r'[^0-9A-Za-z가-힣]', '', ''.join(words)))


def spans(words: list[str]) -> list[tuple[int, int]]:
    """문장부호로 끝나는 어절까지를 한 구간으로 묶는다."""
    out, a = [], 0
    for i, w in enumerate(words):
        if MARK.search(w[-2:]) or i == len(words) - 1:
            out.append((a, i + 1))
            a = i + 1
    return out


def long_spans(words: list[str], bc: dict) -> list[tuple[int, int, int]]:
    """나눌 구간과 쉼 횟수. 횟수 0은 자연스러운 자리가 있을 때만 하나 넣는다는 뜻."""
    out = []
    for a, b in spans(words):
        n = size(words[a:b])
        if n > bc['long']:
            out.append((a, b, max(0, round(n / bc['piece']) - 1)))
    return out


def merge(src: list[str], marked: str, short: int) -> list[str] | None:
    """marked에서 쓸 만한 쉼표만 src에 옮긴다. 쉼표 말고 글자가 다르면 None."""
    got = marked.split()
    if len(src) != len(got) or any(g not in (s, s + ',') for s, g in zip(src, got)):
        return None
    out, start = list(src), 0
    for i in range(len(src) - 1):
        if got[i] != src[i] and size(src[start:i + 1]) >= short and size(src[i + 1:]) >= short:
            out[i] = got[i]
            start = i + 1
    return out


def describe(before: str, after: str, bc: dict) -> list[str]:
    """사람이 확인할 줄: 쉼표를 넣은 구간과, 정한 횟수보다 덜 들어간 구간."""
    src, out, lines = before.split(), after.split(), []
    for a, b, n in long_spans(src, bc):
        k = sum(o != s for s, o in zip(src[a:b], out[a:b]))
        shown = ' '.join(s if o == s else s + ' ⌄' for s, o in zip(src[a:b], out[a:b]))
        if k < n:
            lines.append(f'쉼 부족 ({k}/{n}): {shown}')
        elif k:
            lines.append(f'쉼표: {shown}')
    return lines
