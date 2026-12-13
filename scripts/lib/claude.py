"""스크립트가 Claude(기본 Haiku)를 부르는 곳. `claude -p` 한 번 = 질문 하나, 도구 없음, 세션 저장 안 함.

구독(claude.ai 로그인)으로만 부른다: ANTHROPIC_API_KEY 같은 API 키 환경변수를 빼고 실행해서 종량제로 넘어가지 않게 한다.
응답의 total_cost_usd는 API 정가로 환산한 참고값이지 청구액이 아니다.

실패(설치 안 됨, 로그인 안 됨, 시간 초과, 형식 오류)하면 None을 돌려주고, 부른 쪽은 규칙 기반으로 대체한다.
프롬프트는 prompts/<name>.md 전체를 시스템 프롬프트로 쓴다.
"""
import json
import os
import shutil
import subprocess
import tempfile

from .common import REPO, sha


def prompt(name: str, **vars) -> str:
    """prompts/<name>.md. 본문의 {key}를 vars로 채운다 (다른 중괄호는 그대로)."""
    text = (REPO / 'prompts' / f'{name}.md').read_text(encoding='utf-8')
    for k, v in vars.items():
        text = text.replace('{' + k + '}', str(v))
    return text


def prompt_sha(name: str, **vars) -> str:
    return sha(prompt(name, **vars))


def ask(name: str, user: str, schema: dict, cfg: dict, **vars) -> tuple[dict | None, str]:
    """반환: (구조화된 결과 또는 None, 실패 이유 또는 비용 메모)."""
    if not cfg.get('enabled', True):
        return None, 'pipeline.json에서 claude.enabled=false'
    exe = shutil.which('claude')
    if not exe:
        return None, 'claude CLI 없음'
    cmd = [exe, '-p', '--model', cfg.get('model', 'haiku'), '--output-format', 'json',
           '--json-schema', json.dumps(schema), '--system-prompt', prompt(name, **vars),
           '--tools', '', '--no-session-persistence', '--disable-slash-commands', '--strict-mcp-config']
    env = {k: v for k, v in os.environ.items() if k not in ('ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN')}
    # 프로젝트 CLAUDE.md나 메모리가 끼어들지 않게 빈 폴더에서 실행한다.
    with tempfile.TemporaryDirectory() as td:
        try:
            r = subprocess.run(cmd, input=user, capture_output=True, text=True, timeout=cfg.get('timeout', 180), cwd=td, env=env)
        except subprocess.TimeoutExpired:
            return None, '시간 초과'
    try:
        out = json.loads(r.stdout)
    except json.JSONDecodeError:
        return None, f'응답을 읽을 수 없음 (exit {r.returncode}): {(r.stderr or r.stdout)[:200]}'
    if out.get('is_error') or not isinstance(out.get('structured_output'), dict):
        return None, f'오류: {str(out.get("result"))[:200]}'
    return out['structured_output'], f'구독 사용, 정가 환산 ${out.get("total_cost_usd", 0):.4f}'
