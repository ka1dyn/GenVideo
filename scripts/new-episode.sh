#!/usr/bin/env bash
# 새 에피소드: episode/<id> 브랜치를 만들고 script.md 뼈대와 production/episode.md를 놓는다. 커밋은 하지 않는다.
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
if [[ -e script.md || -e production ]]; then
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
mkdir -p production
cp docs/templates/episode.md production/episode.md
cat > script.md <<'EOF'
<!--
대본 작성 규칙 (이 주석은 TTS와 자막에 들어가지 않는다)
- 섹션은 `---` 한 줄로 나눈다. 첫 섹션은 intro, 마지막은 outro, 사이는 차례로 body1, body2, ...
- `--- 1.5`처럼 쓰면 그 경계의 섹션 사이 쉼을 1.5초로 바꾼다 (기본은 pipeline.json의 padding.gap)
- 쓴 글자가 그대로 자막이 된다. 영어와 숫자를 읽는 법은 pronunciation.tsv와 Haiku가 정한다
- 괄호로 된 자리 표시를 모두 대본으로 바꾼 뒤: npm run prep → npm run tts → (듣기) → npm run subs
-->

(intro 대본)

---

(body1 대본)

---

(outro 대본)
EOF

echo "브랜치 ${BR} 만듦 (${BASE}에서)"
echo "  script.md              대본을 쓴다"
echo "  production/episode.md  리더가 채운다 (톤, 모티프, 섹션 역할)"
