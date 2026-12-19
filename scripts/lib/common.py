"""공통: 경로, 설정, 섹션 분할, 리포트."""
import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]


def sha(data) -> str:
    if isinstance(data, str):
        data = data.encode('utf-8')
    return hashlib.sha1(data).hexdigest()[:12]


def file_sha(path: Path) -> str | None:
    return sha(path.read_bytes()) if path.exists() else None


def base_args(desc: str) -> argparse.ArgumentParser:
    ap = argparse.ArgumentParser(description=desc)
    ap.add_argument('--root', default=str(REPO), help='에피소드 루트 (기본: 저장소 루트). script.md, production/, pronunciation.tsv 위치')
    return ap


def load_config() -> dict:
    return json.loads((REPO / 'pipeline.json').read_text(encoding='utf-8'))


# ---------------------------------------------------------------- sections

SEP = re.compile(r'^\s*---\s*(\d+(?:\.\d+)?)?\s*$')


def section_ids(n: int) -> list[str]:
    if n == 1:
        return ['intro']
    return ['intro'] + [f'body{i}' for i in range(1, n - 1)] + ['outro']


COMMENT = re.compile(r'<!--.*?-->', re.S)
PLACEHOLDER = re.compile(r'^\(.*대본.*\)$', re.M)


def parse_script(text: str) -> list[dict]:
    """`---` 줄로 섹션을 나눈다. `--- 1.5`는 그 경계 앞 간격(초)을 지정한다. `<!-- -->` 주석은 버린다."""
    text = COMMENT.sub('', text)
    if PLACEHOLDER.search(text):
        raise SystemExit(f'script.md에 아직 채우지 않은 자리가 있습니다: {PLACEHOLDER.search(text).group(0)}')
    chunks, gaps, cur = [], [None], []
    for line in text.splitlines():
        m = SEP.match(line)
        if m:
            chunks.append('\n'.join(cur).strip())
            gaps.append(float(m.group(1)) if m.group(1) else None)
            cur = []
        else:
            cur.append(line)
    chunks.append('\n'.join(cur).strip())
    pairs = [(c, g) for c, g in zip(chunks, gaps) if c]
    ids = section_ids(len(pairs))
    return [{'id': i, 'text': c, 'gap_before': g} for i, (c, g) in zip(ids, pairs)]


class Episode:
    def __init__(self, root: str):
        self.root = Path(root).resolve()
        self.script = self.root / 'script.md'
        self.prod = self.root / 'production'
        self.dictionary = self.root / 'pronunciation.tsv'

    def narration(self, sid: str) -> Path:
        return self.prod / sid / 'narration'

    def sections(self) -> list[dict]:
        path = self.prod / 'sections.json'
        if not path.exists():
            raise SystemExit('production/sections.json이 없습니다. 먼저 npm run prep')
        return json.loads(path.read_text(encoding='utf-8'))

    def rel(self, p: Path) -> str:
        return str(p.relative_to(self.root))

    @property
    def id(self) -> str:
        """에피소드 id: 브랜치 episode/<id>의 <id>, 아니면 브랜치 이름('/'는 '-'). out/<id>/, public/narration/<id>.wav에 쓴다."""
        return episode_id(self.root)


def episode_id(root: Path = REPO) -> str:
    """scripts/lib/episode-id.mjs, render.sh와 같은 규칙."""
    try:
        br = subprocess.run(['git', 'rev-parse', '--abbrev-ref', 'HEAD'], cwd=root,
                            capture_output=True, text=True, check=True).stdout.strip()
    except (OSError, subprocess.CalledProcessError):
        br = ''
    if not br or br == 'HEAD':
        return 'video'
    return br.removeprefix('episode/').replace('/', '-')


# ---------------------------------------------------------------- report

def update_report(ep: Episode, step: str, lines: list[str]):
    """production/report.md에서 `## <step>` 블록만 교체한다."""
    path = ep.prod / 'report.md'
    order = ['prep', 'tts', 'subs']
    blocks: dict[str, str] = {}
    if path.exists():
        cur = None
        for line in path.read_text(encoding='utf-8').splitlines():
            m = re.match(r'^## (\w+)', line)
            if m:
                cur = m.group(1)
                blocks[cur] = ''
            elif cur:
                blocks[cur] += line + '\n'
    blocks[step] = '\n'.join(lines).strip() + '\n\n'
    out = ['# 파이프라인 리포트 (자동 생성)\n']
    for k in order + [k for k in blocks if k not in order]:
        if k in blocks:
            out.append(f'## {k}\n{blocks[k]}')
    path.write_text('\n'.join(out), encoding='utf-8')
