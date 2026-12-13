"""텍스트 단계: script.md → 섹션 분할, 발음 텍스트, 자막 줄.

  npm run prep                       # 저장소 루트의 script.md
  npm run prep -- --root <에피소드 루트>
  npm run prep -- --no-claude        # Haiku를 부르지 않음 (발음은 hangulize, 자막은 subs의 규칙 분할)

생성: production/sections.json, production/<sec>/narration/{script.txt, pronunciation.txt, lines.txt}
Haiku(claude -p)가 하는 일 두 가지:
  1. 사전에 없는 영어 단어의 발음 → pronunciation.tsv 맨 아래에 `# auto`를 달아 추가 (틀리면 고치고 # auto를 지운다)
  2. 자막 줄바꿈과 **강조** → lines.txt (글자가 대본과 다르면 버리고, subs가 규칙으로 나눈다)
Haiku 결과는 입력(섹션 글, 프롬프트)이 바뀔 때만 다시 만든다. 사람이 고친 lines.txt는 보존한다.
"""
import datetime
import json
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from lib import claude, dictionary, lines  # noqa: E402
from lib.cache import State  # noqa: E402
from lib.common import Episode, base_args, load_config, parse_script, sha, update_report  # noqa: E402
from lib.text_processor import process_txt  # noqa: E402

TP_VERSION = sha(Path(__file__).with_name('lib').joinpath('text_processor.py').read_text(encoding='utf-8'))
HANGUL = re.compile(r'[가-힣]+( [가-힣]+)*')
SENT = re.compile(r'[^.?!]*[.?!]?')

PRON_SCHEMA = {'type': 'object', 'required': ['items'], 'properties': {'items': {'type': 'array', 'items': {
    'type': 'object', 'required': ['word', 'reading'],
    'properties': {'word': {'type': 'string'}, 'reading': {'type': 'string'}}}}}}
LINES_SCHEMA = {'type': 'object', 'required': ['lines'],
                'properties': {'lines': {'type': 'array', 'items': {'type': 'string'}}}}


def fill_pronunciations(ep: Episode, sections: list[dict], d: dict, cfg: dict) -> list[str]:
    """사전에 없는 영어를 Haiku로 채워 pronunciation.tsv에 추가한다. 반환: 리포트 줄."""
    unknown: dict[str, str] = {}
    for s in sections:
        for w in dictionary.unknown_words(s['text'], d):
            ctx = next((x.strip() for x in SENT.findall(s['text']) if w in x), s['text'][:120])
            unknown.setdefault(w, ctx)
    if not unknown:
        return []
    if cfg is None:
        return [f'사전에 없는 영어 (hangulize로 읽음): {", ".join(unknown)}']
    items = [{'word': w, 'context': c} for w, c in unknown.items()]
    res, note = claude.ask('pronounce', json.dumps(items, ensure_ascii=False, indent=1), PRON_SCHEMA, cfg)
    if res is None:
        return [f'⚠️ Haiku 발음 보충 실패 ({note}). hangulize로 읽음: {", ".join(unknown)}']
    added = {}
    for it in res['items']:
        w, r = it['word'].strip(), it['reading'].strip()
        if w in unknown and w not in added and HANGUL.fullmatch(r):
            added[w] = r
    missing = [w for w in unknown if w not in added]
    if added:
        text = ep.dictionary.read_text(encoding='utf-8') if ep.dictionary.exists() else ''
        if text and not text.endswith('\n'):
            text += '\n'
        text += f'# auto {datetime.date.today()}: Haiku가 추가. 틀리면 고치고 # auto를 지운다\n'
        text += ''.join(f'{w}\t{r}\t# auto\n' for w, r in added.items())
        ep.dictionary.write_text(text, encoding='utf-8')
    out = [f'발음 사전에 추가 (Haiku, {note}): ' + ', '.join(f'{w} → {r}' for w, r in added.items())]
    if missing:
        out.append(f'⚠️ Haiku가 답하지 않았거나 한글이 아닌 답: {", ".join(missing)} (hangulize로 읽음)')
    return out


def ask_lines(text: str, cfg: dict, sc: dict) -> tuple[str | None, str]:
    """Haiku 자막 줄. 검증 실패하면 한 번 더 묻는다. 반환: (lines.txt 내용 또는 None, 메모)."""
    words = text.split()
    why = ''
    for _ in range(2):
        res, note = claude.ask('mark-subtitles', text, LINES_SCHEMA, cfg, max_chars=sc['max_chars'], min_chars=sc['min_chars'])
        if res is None:
            return None, f'Haiku 실패 ({note})'
        ln = lines.limit_highlights([x.strip() for x in res['lines'] if x.strip()])
        v = lines.from_lines_txt('\n'.join(ln), words)
        if not isinstance(v, str):
            over = sum(1 for x in ln if lines.width(x) > sc['max_chars'])
            return '\n'.join(ln) + '\n', note + (f', {over}줄이 {sc["max_chars"]}자 넘음 → subs가 쉼 기준으로 다시 자름' if over else '')
        why = v
    return None, f'Haiku 결과 검증 실패 2회 ({why})'


def main():
    ap = base_args(__doc__)
    ap.add_argument('--no-claude', action='store_true', help='Haiku를 부르지 않음')
    a = ap.parse_args()
    ep, cfg = Episode(a.root), load_config()
    ccfg = None if a.no_claude else cfg.get('claude', {})
    sc = cfg['subtitles']
    if not ep.script.exists():
        raise SystemExit(f'{ep.script} 가 없습니다')
    sections = parse_script(ep.script.read_text(encoding='utf-8'))
    st = State(ep)

    ep.prod.mkdir(parents=True, exist_ok=True)
    (ep.prod / 'sections.json').write_text(
        json.dumps([{'id': s['id'], 'gap_before': s['gap_before']} for s in sections], ensure_ascii=False, indent=1) + '\n',
        encoding='utf-8',
    )
    report = [f'섹션 {len(sections)}개: {", ".join(s["id"] for s in sections)}', '']

    # 1. 발음 보충 → 사전을 다시 읽어 발음 텍스트 생성
    msgs = fill_pronunciations(ep, sections, dictionary.load(ep.dictionary), ccfg)
    for m in msgs:
        print(m)
    d = dictionary.load(ep.dictionary)
    dict_h = sha(json.dumps(d, sort_keys=True, ensure_ascii=False))

    # 2. 자막 줄: 다시 만들어야 하는 섹션만 Haiku에 묻는다 (섹션끼리 동시에)
    lines_src = sha(claude.prompt_sha('mark-subtitles', max_chars=sc['max_chars'], min_chars=sc['min_chars'])
                    + str(cfg.get('claude', {}).get('model')))
    todo = {}
    for s in sections:
        p = ep.narration(s['id']) / 'lines.txt'
        s['lines_src'] = sha(s['text'] + lines_src)
        s['lines_plan'] = st.plan(p, s['lines_src'])
        if s['lines_plan'] == 'generate' and ccfg is not None:
            todo[s['id']] = s['text']
    with ThreadPoolExecutor(max_workers=4) as pool:
        answers = dict(zip(todo, pool.map(lambda t: ask_lines(t, ccfg, sc), todo.values())))

    for s in sections:
        nd = ep.narration(s['id'])
        nd.mkdir(parents=True, exist_ok=True)
        (nd / 'script.txt').write_text(s['text'] + '\n', encoding='utf-8')
        pron = process_txt(dictionary.apply(s['text'], d)).strip() + '\n'
        res = st.write_generated(nd / 'pronunciation.txt', pron, sha(s['text'] + dict_h + TP_VERSION))
        line = f'- {s["id"]}: pronunciation.txt {res}'
        if res == 'conflict':
            line += ' ⚠️ 사람이 고친 파일인데 원문도 바뀜. 덮어쓰지 않음 (파일을 지우면 다시 생성)'

        p = nd / 'lines.txt'
        plan = s['lines_plan']
        if s['id'] in answers:
            content, note = answers[s['id']]
            if content is not None:
                line += f' | lines.txt {st.write_generated(p, content, s["lines_src"])} ({note})'
            else:
                if p.exists():  # 낡은 자동 생성본은 지운다 (사람이 고친 파일이면 plan이 generate가 아님)
                    p.unlink()
                line += f' | ⚠️ lines.txt 없음: {note} → subs가 규칙으로 나눔'
        elif plan == 'generate':
            line += ' | lines.txt 건너뜀 (--no-claude) → subs가 규칙으로 나눔'
        elif plan == 'conflict':
            line += ' | ⚠️ lines.txt conflict: 사람이 고친 파일인데 원문도 바뀜. 덮어쓰지 않음 (파일을 지우면 다시 생성)'
        else:
            line += f' | lines.txt {plan}'
        report.append(line)
        print(line)
    if msgs:
        report += [''] + msgs
    st.save()
    update_report(ep, 'prep', report)


if __name__ == '__main__':
    main()
