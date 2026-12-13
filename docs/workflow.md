# 작업 흐름

에피소드 하나를 만드는 순서. [사람] [스크립트] [리더] [섹션] [artist]는 그 일을 하는 쪽이다.
리더는 메인 세션이다. 섹션은 `section-builder` 에이전트, artist는 `artist` 에이전트다.

## 1. 대본과 음성
1. [사람] main에서 `npm run new -- <id>`: `episode/<id>` 브랜치, `script.md`, `production/episode.md`
2. [사람] `script.md`를 쓴다 (`---`로 섹션 구분).
3. [스크립트] `npm run prep` → `npm run tts`
4. [사람] 듣는다. 고칠 곳은 `script.md`나 `pronunciation.tsv`를 고치고 `npm run tts -- <sec>`.
5. [스크립트] `npm run subs`
   - 섹션마다 `production/<sec>/narration/words.md` (자막과 단어 시각)
   - `src/sections/<sec>/` (임시 장면), `src/generated/`

## 2. 에피소드 개요 [리더]
1. `script.md`와 각 섹션의 `words.md`를 읽고 `production/episode.md`를 채운다 (형식은 템플릿 그대로).
   방향만 정한다. 장면은 정하지 않는다.
2. 반복 모티프가 있으면 이때 artist에게 주문한다 (아래 '주문서').
3. [사람] 섹션 표의 태그를 검수한다. `npm run dev`로 화면에서도 볼 수 있다.

## 3. 스토리보드 [섹션 × N, 병렬]
리더가 섹션마다 `section-builder`를 하나씩 동시에 띄운다. 프롬프트:
> 섹션 `<sec>`, 1단계. 스토리보드와 캐스팅까지 쓰고 보고한 뒤 멈춘다.

각 섹션은 `production/<sec>/storyboard.md`를 쓰고 멈춘다.
리더는 결과 끝의 agent id를 `episode.md`의 '진행 기록'에 적는다.

## 4. 교차 확인 [리더]: 검수 지점
모든 스토리보드를 나란히 읽는다. 보는 것은 셋이다.
- **겹침:** 여러 섹션이 같은 은유, 구도, 물건, 특별한 배경(cream 아닌 것)을 쓰는가. 의도한 모티프가 아니면 한쪽을 바꾸게 한다.
- **같은 주문:** 같은 물건을 여러 섹션이 주문하는가. 리더가 한 번만 주문하고 섹션들에 이름을 알려 준다.
- **역할:** 섹션이 `episode.md`에서 맡은 역할을 하는가.

고칠 것만 짧게 말한다. 장면을 대신 설계하지 않는다. 겹침이 없으면 의견 없이 진행시킨다.
결정은 '진행 기록'에 남긴다.

## 5. 구현 [섹션 × N, 병렬]
리더가 각 섹션 에이전트에 `SendMessage`(to: agent id)로 이어서 지시한다. 새로 띄우지 않으므로 맥락이 그대로 남는다.
> 2단계 진행. (의견, 또는 '의견 없음'.) (공용 주문이 있으면: `src/episode/<이름>`은 리더가 주문했으니 주문하지 말고 쓴다.)

섹션은 다음 순서로 일한다.
1. artist에게 주문한다.
2. 장면마다 계획 → 구현 → `check` → 정지 화면 확인을 거친다.
3. 다 되면 보고한다.

## 6. 합치기 [리더]
1. `npm run check` (오류 0)
2. `npm run stills -- main --scenes`로 영상 전체를 훑는다: 섹션 사이 흐름, 겹침, 빈 화면.
3. 섹션 경계마다 `npm run stills -- main --sheet <경계-0.2> <경계+0.2> <경계+0.6>`: 전환과 태그.
4. 고칠 것은 그 섹션 에이전트에 `SendMessage`로 보낸다.
5. `npm run render` → [사람] 영상 검수 → 고칠 곳이 있으면 다시 4.

섹션 에이전트의 맥락이 없어졌으면(세션이 바뀌는 등) 새로 띄운다.
> 섹션 `<sec>`, 고치기: (고칠 것). 먼저 `production/<sec>/storyboard.md`와 지금 코드를 읽는다.

## 7. 마무리
1. [리더] `src/episode/`와 섹션 코드 가운데 다른 영상에서도 쓸 만한 것을 골라 사람에게 제안한다 (시트 이름과 함께).
2. [사람] 승인한 것만 승격한다.
   - [리더] main에서 `src/shared/<분류>/`로 옮긴다 (`.sheet.tsx` 포함, import 경로 정리, `npm run check`).
   - 사람이 원하면 커밋한다.
3. `pronunciation.tsv`에서 `# auto` 줄을 확인해 main에 반영한다.

## 주문서 (artist)
섹션 에이전트나 리더가 `artist`를 띄울 때 프롬프트에 쓴다. 한 주문에 artist 하나. 고칠 때는 같은 artist에 `SendMessage`.
- 이름: 컴포넌트 이름 (영어 PascalCase, 예: `Encyclopedia`). `src/episode/<이름>.tsx`로 만들어진다.
- 무엇: 한두 줄. 이야기에서 무슨 뜻인지도.
- 쓰는 곳: 장면, 화면 속 크기 (높이 px), 놓일 배경, 함께 나오는 것 (예: `CAST.woman` 옆).
- 상태와 변형: 장면이 바꿀 값 (열림/닫힘, 단계 0..1, 색 변형 등).
- 움직일 부분: 따로 움직여야 하는 조각과 그 방식 (뚜껑이 열린다, 바늘이 돈다).

## 권한
섹션 에이전트와 artist는 `permissionMode: acceptEdits`로 파일 편집을 묻지 않는다.
`npm run check`, `npm run stills`, `npm run lib`는 `.claude/settings.json`에서 허용해 두었다. 그 밖의 Bash는 메인 세션에 허락을 묻는다.
