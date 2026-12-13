# GenVideo: Vox 종이 스톱모션 해설 영상 파이프라인

한국어 해설 영상을 Remotion으로 만든다. 사람은 대본과 검수, 스크립트는 기계적인 일, Claude는 판단과 그림을 맡는다.
에피소드 작업 순서는 `docs/workflow.md`, 화면 원칙은 `docs/style.md`.

## 브랜치
- `main`: 채널 공통 (엔진, 프레임, 공용 라이브러리 `src/shared/`, 스크립트, 문서, 템플릿, 발음 사전). 에피소드 작업물은 두지 않는다.
- `episode/<id>`: 영상 하나. `script.md`, `production/`, `src/sections/<sec>/`, `src/episode/`, 생성 파일만 더한다.
  main 소유 파일을 고칠 일이 생기면 리더가 사람에게 알리고 main에서 고친다.

## 역할
- 사람: `script.md` 작성, TTS 듣기, 섹션 태그 검수, 완성 영상 검수, 공용 라이브러리 승격 승인
- 스크립트: prep → tts → subs (자막, 발음, 섹션 위치), sync (생성 파일). 기계적인 일은 모두 스크립트가 한다.
- 리더 (메인 세션): `production/episode.md`, 섹션 에이전트 실행과 교차 확인, 합치기, 렌더. 방향만 정하고 장면을 직접 만들지 않는다.
- `section-builder` (섹션마다 하나, 병렬): 스토리보드 → 장면마다 계획·구현·확인
- `artist`: 주문받은 그림을 재사용할 수 있는 컴포넌트로 그린다. 종이 그림 규칙은 `.claude/agents/artist.md`에만 있다.

## 파일 주인
| 경로 | 주인 |
|---|---|
| `src/engine/`, `src/Video.tsx`, `src/SectionTag.tsx`, `src/Subtitles.tsx`, `src/Root.tsx`, `src/tokens.ts`, `src/sheets/`, `scripts/` | main. 에피소드에서 고치지 않는다 |
| `src/shared/` | main. 에피소드에서는 읽기만 |
| `src/episode/` | 이 에피소드 공용 그림. 주문한 쪽(리더 또는 섹션)과 그 artist |
| `src/sections/<sec>/`, `production/<sec>/storyboard.md` | 그 섹션의 section-builder |
| `production/episode.md` | 리더 |
| `src/generated/`, `production/<sec>/narration/`, `production/report.md` | 스크립트. 직접 수정하지 않는다 |

에이전트는 커밋하지 않는다. 커밋은 사람이 원할 때 리더가 한다.

## 코드 규칙 (`npm run check`가 검사)
- 시간은 섹션 기준 초. 장면과 그림은 `useT()`의 `t`, `idx`만 쓴다 (`useCurrentFrame()` 금지).
- 무작위 값은 `rnd()`/`jit()`에 고정 seed (`Math.random`, 시각 함수 금지).
- 다른 섹션 코드를 import하지 않는다. 여러 섹션이 쓸 것은 `src/episode/`.
- 장면(`SCENES`)은 섹션 처음부터 끝까지 빈틈 없이 덮는다.
- 색은 `tokens.ts`의 `C`, 배경은 `BG` (섹션 코드에 다른 hex 색을 쓰면 경고).
- 다시 쓸 만한 것에는 export 위에 JSDoc 한 줄 (`npm run lib` 목록이 된다).
  그림 컴포넌트는 옆에 `<이름>.sheet.tsx` 검수 시트를 둔다 (`export const <이름>Sheet`, 자동 등록).

## 명령
```bash
npm run dev                  # Remotion Studio
npm run typecheck
npm run setup                # .venv (한 번)
npm run new -- <id>          # episode/<id> 브랜치 + script.md, production/episode.md
npm run prep                 # 섹션 분할, 발음, Haiku 자막 줄
npm run tts [-- <sec>]       # 바뀐 섹션만 TTS + 보이스 가드 자르기
npm run subs                 # 이어 붙이기, 자막, src/generated, 장면 폴더
npm run check [-- <sec>]     # 타입, 장면 빈틈, 금지 API (섹션을 주면 다른 섹션 오류는 숨김)
npm run lib [-- <단어>]      # 재사용 라이브러리 목록 (src/shared, src/episode). --engine: 엔진도
npm run stills -- <sec> 0.5 3.2           # 섹션 기준 초 정지 화면 (main이면 전체 기준)
npm run stills -- <sec> --sheet 1 1.2 1.4 # 여러 순간을 한 장에
npm run stills -- <sec> --scenes          # 장면마다 한 칸
npm run stills -- Sheet-<이름> 0          # 검수 시트 (Sheet-Cast, Sheet-Face, Sheet-Pose, ...)
npm run render               # check 후 out/<id>.mp4
```
결과와 경고는 `production/report.md`. 설정은 `pipeline.json`. 섹션 태그와 기본 배경은 `production/episode.md` 섹션 표에서 읽는다.
