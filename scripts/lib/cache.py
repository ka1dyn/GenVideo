"""생성 파일 상태(production/.state.json, 커밋됨)와 사람이 고친 파일 보존.

상태에는 파일마다 마지막으로 생성한 내용의 해시(gen)와 입력 해시(src)를 남긴다.
  - 사람이 안 고쳤고 입력이 바뀜 → 다시 생성
  - 사람이 고쳤고 입력은 그대로 → 고친 내용 유지
  - 사람이 고쳤는데 입력도 바뀜 → 덮어쓰지 않고 충돌로 보고
"""
import json
from pathlib import Path

from .common import Episode, sha


class State:
    def __init__(self, ep: Episode):
        self.ep = ep
        self.path = ep.prod / '.state.json'
        self.data: dict = json.loads(self.path.read_text(encoding='utf-8')) if self.path.exists() else {}

    def get(self, p: Path) -> dict:
        return self.data.get(self.ep.rel(p), {})

    def set(self, p: Path, **kv):
        self.data.setdefault(self.ep.rel(p), {}).update(kv)

    def save(self):
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.path.write_text(json.dumps(self.data, ensure_ascii=False, indent=1, sort_keys=True) + '\n', encoding='utf-8')

    def plan(self, p: Path, src: str) -> str:
        """만들기 전에 판단 (Haiku 호출처럼 비싼 생성을 건너뛰기 위해).
        반환: generate(없거나 입력이 바뀜) | same(그대로) | kept(사람이 고침, 입력 그대로) | conflict(사람이 고쳤는데 입력도 바뀜)"""
        if not p.exists():
            return 'generate'
        st = self.get(p)
        edited = sha(p.read_text(encoding='utf-8')) != st.get('gen')
        if st.get('src') == src:
            return 'kept' if edited else 'same'
        return 'conflict' if edited else 'generate'

    def write_generated(self, p: Path, content: str, src: str) -> str:
        """반환: new | same | updated | kept | conflict"""
        new_h = sha(content)
        p.parent.mkdir(parents=True, exist_ok=True)
        if not p.exists():
            p.write_text(content, encoding='utf-8')
            self.set(p, gen=new_h, src=src)
            return 'new'
        cur_h = sha(p.read_text(encoding='utf-8'))
        st = self.get(p)
        if cur_h == new_h:
            self.set(p, gen=new_h, src=src)
            return 'same'
        edited = cur_h != st.get('gen')
        if not edited:
            p.write_text(content, encoding='utf-8')
            self.set(p, gen=new_h, src=src)
            return 'updated'
        if st.get('src') == src:
            return 'kept'
        return 'conflict'
