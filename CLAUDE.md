# GenVideo: Vox 종이 스톱모션 해설 영상 파이프라인

> TODO(3단계): 규칙 본문 작성. 아래는 1단계에서 확정한 뼈대다.

## 브랜치
- `main`: 채널 공통(기반 코드, 스크립트, 문서, 템플릿, 프롬프트, 발음 사전). 에피소드 작업물은 두지 않는다.
- `episode/<id>`: 영상 하나. `script.md`, `production/`, `src/sections/<sec>/`, 생성 파일만 추가한다.

## 역할
- 사람: `script.md` 작성(`---`로 섹션 구분), TTS 듣기
- 스크립트: prep(텍스트) → tts(오디오) → subs(타이밍). 자막, 발음, 섹션 위치는 모두 스크립트가 만든다.
- 리더(메인 세션): `production/episode.md`, `production/<sec>/brief.md`. 방향만 정한다.
- `section-builder`: 섹션별 병렬. storyboard → 장면마다 계획 → 구현 → 확인.

## 코드 규칙 (최소)
- 시간은 **섹션 기준 초**. 장면에서는 `useT()`의 `t`만 쓴다(`useCurrentFrame()` 금지).
- `src/generated/`와 `production/<sec>/narration/`은 스크립트가 만든다. 직접 수정하지 않는다.
- 무작위 값은 `rnd()`/`jit()`만 쓴다.

## 명령
```bash
npm run dev                  # Remotion Studio
npm run typecheck
npm run setup                # .venv (한 번)
npm run new -- <id>          # episode/<id> 브랜치 + script.md 뼈대
npm run prep                 # 섹션 분할, 발음, Haiku 자막 줄
npm run tts [-- <sec>]       # 바뀐 섹션만 TTS + 보이스 가드 자르기
npm run subs                 # 이어 붙이기, 자막, src/generated, 장면 폴더
npm run check                # 타입, 장면 빈틈, 금지 API (장면을 고칠 때마다)
npm run lib [-- <단어>]      # 재사용 라이브러리 목록 (src/shared, src/episode)
npm run stills -- <sec> 0.5 3.2           # 섹션 기준 초 정지 화면 (main이면 전체 기준)
npm run stills -- <sec> --sheet 1 1.2 1.4 # 여러 순간을 한 장에
npm run stills -- <sec> --scenes          # 장면마다 한 칸
npm run stills -- Sheet-Cast 0            # 검수 시트 (Sheet-Face, Sheet-Pose)
npm run render               # check 후 out/<id>.mp4
```
결과와 경고는 `production/report.md`. 설정은 `pipeline.json`. 섹션 태그와 기본 배경은 `production/episode.md` 섹션 표(`섹션`·`태그`·`배경` 칸)에서 읽는다.
