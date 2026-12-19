# GenVideo: Vox 종이 스톱모션 해설 영상 파이프라인

한국어 해설 영상을 Remotion으로 만든다. 사람은 대본과 검수, 스크립트는 기계적인 일, Claude는 판단과 그림을 맡는다.

## 역할과 문서
자기 역할의 문서와, 거기서 가리키는 것만 읽는다. 에이전트의 문서는 시스템 프롬프트로 이미 들어와 있다.

| 역할 | 하는 일 | 문서 |
|---|---|---|
| 사람 | 대본, TTS 듣기, 태그와 ★ 확인, 영상 검수, 공용 라이브러리 승격 승인 | |
| 리더 (메인 세션) | 영상 전체의 기획과 ★ 킬러 장면, 섹션 지휘, 합치기, 렌더 | `docs/workflow.md` |
| `section-builder` (섹션마다 하나, 병렬) | 섹션 하나의 스토리보드와 장면 구현 | `.claude/agents/section-builder.md` |
| `artist` (주문마다 하나) | 주문받은 그림을 다시 쓸 수 있는 컴포넌트로 | `.claude/agents/artist.md` |

## 브랜치
- `main`: 채널 공통 (엔진, 프레임, `src/shared/`, 스크립트, 문서, 발음 사전). 에피소드 작업물은 두지 않는다.
- `episode/<id>`: 영상 하나. `script.md`, `production/`, `src/sections/<sec>/`, `src/episode/`, 생성 파일만 더한다.
  main 소유 파일을 고칠 일이 생기면 리더가 사람에게 알리고 main에서 고친다.

## 파일 주인
| 경로 | 주인 |
|---|---|
| `src/engine/`, `src/shared/`, `src/sheets/`, `src/*.ts(x)`, `scripts/`, `docs/`, `.claude/` | main. 에피소드에서는 읽기만 |
| `production/episode.md`, `production/log.md` | 리더 |
| `production/<sec>/storyboard.md`, `src/sections/<sec>/` | 그 섹션의 section-builder (★ 장면은 리더도 고친다) |
| `src/episode/` | 이 에피소드 공용 그림. 주문한 쪽과 그 artist |
| `src/generated/`, `production/<sec>/narration/`, `production/report.md`, `production/cost.md` | 스크립트. 직접 수정하지 않는다 |

에이전트는 커밋하지 않는다. 커밋은 사람이 원할 때 리더가 한다.

문서와 코드 설명에는 장면, 연출, 캐릭터, 색의 쓰임 **예시를 적지 않는다.** 한 줄만 적어도 모든 영상이 그 방향을 따라간다. 결과를 묻는 질문과 기술 사용법만 적는다.

## 코드 규칙 (`npm run check`가 검사)
- 시간은 섹션 기준 초. 장면과 그림은 `useT()`의 `t`, `idx`만 쓴다 (`useCurrentFrame()` 금지).
- 무작위 값은 `rnd()`/`jit()`에 고정 seed (`Math.random`, 시각 함수 금지).
- 다른 섹션 코드를 import하지 않는다. 여러 섹션이 쓸 것은 `src/episode/`.
- 장면(`SCENES`)은 섹션 처음부터 끝까지 빈틈 없이 덮는다.
- 색은 `src/tokens.ts`의 `C` (섹션 코드에 다른 hex 색을 쓰면 경고).
- 다시 쓸 것에는 export 위에 JSDoc을 단다 (`npm run lib`의 목록과 사용법이 된다).
  그림 컴포넌트는 옆에 `<이름>.sheet.tsx` 검수 시트를 둔다 (`export const <이름>Sheet`, 자동 등록).

## 명령
에피소드를 만드는 명령(`new`, `prep`, `tts`, `subs`, `render`)은 `docs/workflow.md`에 있다.
```bash
npm run dev                  # Remotion Studio
npm run check [-- <sec>]     # 타입, 장면 빈틈, 금지 API (섹션을 주면 다른 섹션 오류는 숨김)
npm run lib                  # 그림 목록 (src/shared, src/episode)
npm run lib -- <이름>        # 사용법: props, 기본값, 좌표. 코드를 열지 않고 쓴다
npm run lib -- --engine      # 엔진 도구, 색과 배경 이름
npm run stills -- <sec> 0.5 3.2           # 섹션 기준 초 정지 화면 (main이면 전체 기준)
npm run stills -- <sec> --sheet 1 1.2 1.4 # 여러 순간을 한 장에
npm run stills -- <sec> --scenes          # 장면마다 한 칸
npm run stills -- Sheet-<이름> 0          # 검수 시트 (Sheet-Cast, Sheet-Face, Sheet-Pose, ...)
```
