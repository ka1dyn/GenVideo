#!/usr/bin/env bash
# 새 에피소드: episode/<id> 브랜치를 만들고 docs/templates/의 script.md와 episode.md를 복사해 놓는다. 커밋은 하지 않는다.
#
#   npm run new -- <id>        # 예: npm run new -- ai-hallucination
#
# main(채널 공통)에서 실행한다. 섹션 장면 폴더(src/sections/<id>/)는 npm run subs가 _template에서 만든다.
set -euo pipefail
cd "$(dirname "$0")/.."

ID=${1:-}
if [[ ! "$ID" =~ ^[a-z0-9][a-z0-9-]*$ ]]; then
  echo "사용법: npm run new -- <id>   (영문 소문자, 숫자, - 만)" >&2
  exit 1
fi
BR="episode/$ID"
if git rev-parse --verify --quiet "refs/heads/$BR" >/dev/null; then
  echo "이미 있는 브랜치입니다: $BR  (이어서 작업하려면 git switch $BR)" >&2
  exit 1
fi
# 이전 에피소드가 남긴 raw.wav(git이 무시하는 파일)뿐인 production/은 있어도 된다. 아래에서 지운다
if [[ -e script.md || -n "$(git ls-files --cached --others --exclude-standard production)" ]]; then
  echo "script.md 또는 production/이 이미 있습니다. 에피소드 브랜치가 아닌 main에서 시작하세요." >&2
  exit 1
fi
DIRTY=$(git status --porcelain --untracked-files=no)
if [[ -n "$DIRTY" ]]; then
  echo "참고: 커밋하지 않은 변경이 새 브랜치로 그대로 따라갑니다:"
  echo "$DIRTY" | sed 's/^/  /'
fi

BASE=$(git rev-parse --abbrev-ref HEAD)
git switch --quiet -c "$BR"
# 남겨 두면 새 에피소드의 TTS가 끝난 것처럼 보인다
if [[ -d production ]]; then
  OLD=$(find production -path 'production/*/narration/raw.wav' -type f -print -delete | wc -l | tr -d ' ')
  find production -type d -empty -delete
  if [[ "$OLD" != 0 ]]; then echo "이전 에피소드의 raw.wav ${OLD}개 지움"; fi
fi
mkdir -p production
cp docs/templates/episode.md production/episode.md
cp docs/templates/script.md script.md

echo "브랜치 ${BR} 만듦 (${BASE}에서)"
echo "  script.md              대본을 쓴다"
echo "  production/episode.md  리더가 채운다 (톤, 섹션 표, ★ 킬러 장면)"
