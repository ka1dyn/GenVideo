# 파이프라인 리포트 (자동 생성)

## prep
섹션 3개: intro, body1, outro

- intro: pronunciation.txt new | lines.txt new (구독 사용, 정가 환산 $0.0026)
- body1: pronunciation.txt new | lines.txt new (구독 사용, 정가 환산 $0.0019, 1줄이 20자 넘음 → subs가 쉼 기준으로 다시 자름)
- outro: pronunciation.txt new | lines.txt new (구독 사용, 정가 환산 $0.0024)

발음 사전에 추가 (Haiku, 구독 사용, 정가 환산 $0.0004): RAG → 래그



## tts
- intro: 38.96s → 33.57s (원본 2.58–36.15s 사용) | 첫 단어 "여러분" 끝 단어 "걸까요?"
- body1: 35.92s → 30.90s (원본 2.03–32.93s 사용) | 첫 단어 "첫" 끝 단어 "거예요."
- outro: 30.24s → 25.56s (원본 1.91–27.47s 사용) | 첫 단어 "그렇다면" 끝 단어 "확인하세요."


## subs
전체 94.73초 (시작 여백 1.2초, 끝 여백 1.5초) → public/narration.wav

- intro: 시작 0.00초, 길이 35.47초 (말소리 1.20초부터) | 자막 15줄 | 글자 일치 99% | lines.txt 사용
- body1: 시작 35.47초, 길이 31.90초 (말소리 0.30초부터) | 자막 15줄 | 글자 일치 100% | lines.txt 사용
- outro: 시작 67.37초, 길이 27.36초 (말소리 0.30초부터) | 자막 13줄 | 글자 일치 99% | lines.txt 사용

장면 폴더를 _template에서 만듦: src/sections/intro/, src/sections/body1/, src/sections/outro/

