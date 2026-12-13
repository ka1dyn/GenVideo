"""텍스트 단계: script.md → 섹션 분할, 발음 텍스트.

  npm run prep                       # 저장소 루트의 script.md
  npm run prep -- --root <에피소드 루트>

생성: production/sections.json, production/<sec>/narration/{script.txt, pronunciation.txt}
TODO: 사전에 없는 영어의 Haiku 보충, 자막 줄(lines.txt) Haiku 생성
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from lib import dictionary  # noqa: E402
from lib.cache import State  # noqa: E402
from lib.common import Episode, base_args, parse_script, sha, update_report  # noqa: E402
from lib.text_processor import process_txt  # noqa: E402

TP_VERSION = sha(Path(__file__).with_name('lib').joinpath('text_processor.py').read_text(encoding='utf-8'))


def main():
    a = base_args(__doc__).parse_args()
    ep = Episode(a.root)
    if not ep.script.exists():
        raise SystemExit(f'{ep.script} 가 없습니다')
    sections = parse_script(ep.script.read_text(encoding='utf-8'))
    d = dictionary.load(ep.dictionary)
    dict_h = sha(json.dumps(d, sort_keys=True, ensure_ascii=False))
    st = State(ep)

    ep.prod.mkdir(parents=True, exist_ok=True)
    (ep.prod / 'sections.json').write_text(
        json.dumps([{'id': s['id'], 'gap_before': s['gap_before']} for s in sections], ensure_ascii=False, indent=1) + '\n',
        encoding='utf-8',
    )

    report = [f'섹션 {len(sections)}개: {", ".join(s["id"] for s in sections)}', '']
    unknown_all: list[str] = []
    for s in sections:
        nd = ep.narration(s['id'])
        nd.mkdir(parents=True, exist_ok=True)
        (nd / 'script.txt').write_text(s['text'] + '\n', encoding='utf-8')
        pron = process_txt(dictionary.apply(s['text'], d)).strip() + '\n'
        res = st.write_generated(nd / 'pronunciation.txt', pron, sha(s['text'] + dict_h + TP_VERSION))
        unk = dictionary.unknown_words(s['text'], d)
        unknown_all += [w for w in unk if w not in unknown_all]
        line = f'- {s["id"]}: pronunciation.txt {res}'
        if res == 'conflict':
            line += ' ⚠️ 사람이 고친 파일인데 원문도 바뀜. 덮어쓰지 않음 (파일을 지우면 다시 생성)'
        report.append(line)
        print(line)
    if unknown_all:
        msg = f'사전에 없는 영어 (hangulize로 읽음, Haiku 보충 예정): {", ".join(unknown_all)}'
        report += ['', msg]
        print(msg)
    st.save()
    update_report(ep, 'prep', report)


if __name__ == '__main__':
    main()
