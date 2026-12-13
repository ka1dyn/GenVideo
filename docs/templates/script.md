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
