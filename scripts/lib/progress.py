"""터미널 진행 표시: 단계마다 한 줄, 끝날 때까지 경과 시간을 갱신한다.

  with progress.step('음성 생성', detail=lambda: '대기 중') as s:
      ...
      s.result = '34.8초 음성'      # 끝난 줄에 붙는다

터미널이면 같은 줄을 1초마다 고쳐 쓰고, 아니면(로그, 에이전트) 시작할 때와 1분마다 한 줄씩 남긴다.
"""
import shutil
import sys
import threading
import time
import unicodedata
from typing import Callable

_lock = threading.Lock()


def clock(sec: float) -> str:
    m, s = divmod(int(sec), 60)
    return f'{m}분 {s:02d}초' if m else f'{s}초'


def _fit(text: str, width: int) -> str:
    """한글을 두 칸으로 세어 한 줄에 맞게 자른다 (줄이 넘치면 고쳐 쓸 때 자국이 남는다)."""
    used = 0
    for i, ch in enumerate(text):
        used += 2 if unicodedata.east_asian_width(ch) in 'WF' else 1
        if used > width:
            return text[:i]
    return text


class step:
    def __init__(self, name: str, detail: Callable[[], str] | None = None):
        self.name, self.detail, self.result = name, detail, ''
        self.tty = sys.stdout.isatty()
        self._stop = threading.Event()

    def _line(self) -> str:
        d = self.detail() if self.detail else ''
        return f'  … {self.name}  {clock(time.monotonic() - self.t0)}' + (f'  ({d})' if d else '')

    def _run(self):
        while not self._stop.wait(1 if self.tty else 60):
            line = self._line()
            with _lock:
                if self._stop.is_set():
                    return
                if self.tty:
                    sys.stdout.write('\r\x1b[2K' + _fit(line, shutil.get_terminal_size().columns - 1))
                else:
                    sys.stdout.write(line + '\n')
                sys.stdout.flush()

    def note(self, text: str):
        """진행 줄을 밀어내고 남는 줄을 쓴다."""
        with _lock:
            sys.stdout.write(('\r\x1b[2K' if self.tty else '') + text + '\n')
            sys.stdout.flush()

    def __enter__(self):
        self.t0 = time.monotonic()
        sys.stdout.write(f'  … {self.name}' + ('' if self.tty else '\n'))
        sys.stdout.flush()
        self._thread = threading.Thread(target=self._run, daemon=True)
        self._thread.start()
        return self

    def __exit__(self, exc_type, *_):
        self._stop.set()
        self._thread.join(timeout=2)
        mark = '✗' if exc_type else '✓'
        self.note(f'  {mark} {self.name}  {clock(time.monotonic() - self.t0)}' + (f'  {self.result}' if self.result and not exc_type else ''))
        return False
