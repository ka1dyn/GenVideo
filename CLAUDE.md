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
npm run dev        # Remotion Studio
npm run typecheck
npm run prep | tts | subs | render   # 2단계에서 구현
```
