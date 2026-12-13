"""발음 사전(pronunciation.tsv): 단어<TAB>발음, `#`으로 시작하면 주석."""
import re
from pathlib import Path

LATIN = re.compile(r'[A-Za-z]+')


def load(path: Path) -> dict[str, str]:
    d: dict[str, str] = {}
    if not path.exists():
        return d
    for line in path.read_text(encoding='utf-8').splitlines():
        if not line.strip() or line.lstrip().startswith('#'):
            continue
        parts = line.split('\t')
        if len(parts) >= 2 and parts[0].strip():
            d[parts[0].strip()] = parts[1].split('#')[0].strip()
    return d


def apply(text: str, d: dict[str, str]) -> str:
    """대소문자 무시. 영문자 사이에 낀 경우(OpenAI 안의 AI)는 바꾸지 않는다. 긴 단어부터."""
    for key in sorted(d, key=len, reverse=True):
        text = re.sub(rf'(?<![A-Za-z]){re.escape(key)}(?![A-Za-z])', d[key], text, flags=re.IGNORECASE)
    return text


def unknown_words(text: str, d: dict[str, str]) -> list[str]:
    """사전 적용 뒤에도 남는 영어 단어 (Haiku 보충 대상)."""
    seen: list[str] = []
    for w in LATIN.findall(apply(text, d)):
        if w not in seen:
            seen.append(w)
    return seen
