#!/usr/bin/env bash
# 최종 렌더 + 확인. 한 단계라도 실패하면 멈춘다.
#
#   npm run render                 # out/<에피소드 id>/<에피소드 id>.mp4 (id는 브랜치 episode/<id>에서, scripts/lib/episode-id.mjs)
#   npm run render -- out/test.mp4
#
# --concurrency=1: 탭을 여러 개 쓰면 일부 Chrome 빌드에서 프레임이 타일처럼 깨지는 문제가 있어 한 탭으로만 그린다.
# CHROME=/path/to/chrome 을 주면 그 Chrome을 쓴다.
set -euo pipefail
cd "$(dirname "$0")/.."

ID=$(node scripts/lib/episode-id.mjs)
OUT=${1:-out/$ID/$ID.mp4}
mkdir -p "$(dirname "$OUT")"

# timeline.ts가 가리키는 내레이션 (브랜치마다 public/narration/<id>.wav)
NARR=$(sed -n "s/^export const NARRATION: string | null = '\(.*\)';$/\1/p" src/generated/timeline.ts)
if [[ -n "$NARR" && ( ! -f "public/$NARR" || "$NARR" != narration/* ) ]]; then
  # gitignore라 클론 직후나 정리 뒤에는 없다. 섹션 음성으로 다시 만든다.
  # 예전 subs가 만든 public/narration.wav는 다른 브랜치의 것일 수 있어서 쓰지 않는다.
  echo "== public/$NARR 없거나 예전 경로 → npm run subs"
  .venv/bin/python scripts/subs.py
fi

echo "== check (타입, 장면 빈틈, 금지 API)"
node scripts/check.mjs

EXTRA=()
if [[ -n "${CHROME:-}" ]]; then EXTRA+=(--browser-executable="$CHROME" --chrome-mode=chrome-for-testing); fi
echo "== render → $OUT"
npx remotion render src/index.ts Main "$OUT" --concurrency=1 "${EXTRA[@]+"${EXTRA[@]}"}"

echo "== streams"
.venv/bin/python - "$OUT" <<'PY'
import json, subprocess, sys
out = sys.argv[1]
probe = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,duration,nb_frames',
                                   '-of', 'json', out], capture_output=True, text=True, check=True).stdout)
streams = {s['codec_type']: s for s in probe['streams']}
v, a = streams.get('video'), streams.get('audio')
if not v or not a:
    sys.exit(f'영상 또는 소리 트랙이 없음: {list(streams)}')
vd, ad = float(v['duration']), float(a['duration'])
print(f'영상 {vd:.2f}초 ({v.get("nb_frames")}프레임), 소리 {ad:.2f}초')
if abs(vd - ad) > 0.1:
    sys.exit(f'영상과 소리 길이가 {abs(vd - ad):.2f}초 다름')
PY
echo "== 완료: $OUT"
