"""TTS 서버를 필요할 때 켜고 끈다. 이미 켜진 서버(노트북)가 있으면 그것을 쓰고, 끄지 않는다."""
import os
import subprocess
import time
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import urlparse

from . import progress
from .common import REPO

LOG = REPO / '.cache' / 'tts-server.log'


def alive(url: str) -> bool:
    try:
        with urllib.request.urlopen(url.rstrip('/') + '/config', timeout=3) as r:
            return r.status == 200
    except (urllib.error.URLError, OSError):
        return False


class Server:
    def __init__(self, cfg: dict):
        self.url, self.python = cfg['url'], cfg.get('server_python')
        self.proc: subprocess.Popen | None = None

    @property
    def own(self) -> bool:
        return self.proc is not None

    def start(self):
        if alive(self.url):
            print(f'  · 이미 켜진 TTS 서버를 쓴다 ({self.url})', flush=True)
            return
        py = Path(self.python).expanduser() if self.python else None
        if not py or not py.exists():
            raise SystemExit(f'TTS 서버를 켤 수 없습니다. pipeline.json의 tts.server_python을 확인하세요: {self.python}')
        LOG.parent.mkdir(exist_ok=True)
        with open(LOG, 'w') as log:
            # 새 세션: Ctrl+C는 이쪽이 받고, 서버는 stop()이 끈다
            self.proc = subprocess.Popen(
                [str(py), str(REPO / 'tts' / 'server.py'), '--port', str(urlparse(self.url).port or 8000), '--parent', str(os.getpid())],
                stdout=log, stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL, start_new_session=True)
        with progress.step('TTS 서버 켜기: 모델 불러오는 중'):
            while not alive(self.url):
                if self.proc.poll() is not None:
                    tail = '\n'.join(LOG.read_text(errors='replace').strip().splitlines()[-8:])
                    self.proc = None
                    raise SystemExit(f'TTS 서버가 켜지지 않았습니다. 기록: {LOG}\n{tail}')
                time.sleep(0.5)

    def stop(self):
        if not self.proc:
            return
        self.proc.terminate()
        try:
            self.proc.wait(5)
        except subprocess.TimeoutExpired:
            self.proc.kill()
            self.proc.wait()
        self.proc = None
        print('  · TTS 서버 끔', flush=True)
