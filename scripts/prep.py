"""텍스트 단계: script.md → 섹션 분할, 발음 텍스트, 자막 줄.

  npm run prep                       # 저장소 루트의 script.md
  npm run prep -- --root <에피소드 루트>
  npm run prep -- --no-claude        # Haiku를 부르지 않음 (발음은 hangulize, 자막은 subs의 규칙 분할)

생성: production/sections.json, production/<sec>/narration/{script.txt, pronunciation.txt, lines.txt}
Haiku(claude -p)가 하는 일 세 가지:
  1. 사전에 없는 영어 단어의 발음 → pronunciation.tsv 맨 아래에 `# auto`를 달아 추가 (틀리면 고치고 # auto를 지운다)
  2. 자막 줄바꿈과 **강조** → lines.txt (글자가 대본과 다르면 버리고, subs가 규칙으로 나눈다)
  3. 긴 문장에 호흡 쉼표 → pronunciation.txt (쉼표 말고 글자가 바뀌면 버린다). 넣은 자리는 터미널과 리포트에 보여 준다
Haiku 결과는 입력(섹션 글, 프롬프트)이 바뀔 때만 다시 만든다. 사람이 고친 lines.txt와 pronunciation.txt는 보존한다.
"""
import datetime
import json
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from lib import breath, claude, dictionary, lines  # noqa: E402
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

BREATH_SCHEMA = {'type': 'object', 'required': ['items'], 'properties': {'items': {'type': 'array', 'items': {'type': 'string'}}}}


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


def ask_breath(pron: str, cfg: dict, bc: dict) -> tuple[str | None, str]:
    """발음 텍스트의 긴 구간에 호흡 쉼표를 넣는다. 정한 횟수를 못 채우면 한 번 더 묻고 나은 쪽을 쓴다. 반환: (결과 또는 None, 메모)."""
    words = pron.split()
    todo = breath.long_spans(words, bc)
    if not todo:
        return pron, '긴 문장 없음'
    ask = json.dumps([{'text': ' '.join(words[a:b]), 'breaths': str(n) if n else '0~1'} for a, b, n in todo], ensure_ascii=False, indent=1)
    best: dict[int, list[str]] = {}
    note = ''
    for _ in range(2):
        res, note = claude.ask('breath-commas', ask, BREATH_SCHEMA, cfg)
        if res is None:
            break
        if len(res['items']) != len(todo):
            note = 'Haiku가 구간 개수를 바꿈'
            continue
        for (a, b, n), got in zip(todo, res['items']):
            m = breath.merge(words[a:b], got, bc['short'])
            if m is None:
                note = 'Haiku가 쉼표 말고 다른 글자를 바꿈'
                continue
            added = sum(x != y for x, y in zip(m, words[a:b]))
            old = best.get(a)
            # 정한 횟수에 더 가까운 답을 남긴다
            if added <= max(n, 1) and (old is None or added > sum(x != y for x, y in zip(old, words[a:b]))):
                best[a] = m
        if all(a in best and sum(x != y for x, y in zip(best[a], words[a:b])) >= n for a, b, n in todo):
            break
    if not best:
        return None, note
    for a, b, _ in todo:
        words[a:b] = best.get(a, words[a:b])
    return ' '.join(words), note


def main():
    ap = base_args(__doc__)
    ap.add_argument('--no-claude', action='store_true', help='Haiku를 부르지 않음')
    a = ap.parse_args()
    ep, cfg = Episode(a.root), load_config()
    ccfg = None if a.no_claude else cfg.get('claude', {})
    sc, bc = cfg['subtitles'], cfg['breath']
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

    # 3. 호흡 쉼표: 발음 텍스트를 다시 만들어야 하는 섹션만
    breath_src = sha(claude.prompt_sha('breath-commas') + json.dumps(bc) + str(cfg.get('claude', {}).get('model')))
    ask_b = {}
    for s in sections:
        p = ep.narration(s['id']) / 'pronunciation.txt'
        s['pron'] = process_txt(dictionary.apply(s['text'], d)).strip()
        s['pron_src'] = sha(s['text'] + dict_h + TP_VERSION + breath_src)
        s['pron_plan'] = st.plan(p, s['pron_src'])
        if s['pron_plan'] == 'generate' and ccfg is not None:
            ask_b[s['id']] = s['pron']
    with ThreadPoolExecutor(max_workers=4) as pool:
        fl = pool.map(lambda t: ask_lines(t, ccfg, sc), todo.values())
        fb = pool.map(lambda t: ask_breath(t, ccfg, bc), ask_b.values())
        answers, breaths = dict(zip(todo, fl)), dict(zip(ask_b, fb))

    for s in sections:
        nd = ep.narration(s['id'])
        nd.mkdir(parents=True, exist_ok=True)
        (nd / 'script.txt').write_text(s['text'] + '\n', encoding='utf-8')
        pron_lines: list[str] = []
        res = s['pron_plan']
        if res == 'generate':
            got, note = breaths.get(s['id'], (None, '--no-claude'))
            # 쉼표를 못 넣었으면 src를 다르게 남겨 다음 prep에서 다시 묻는다
            res = st.write_generated(nd / 'pronunciation.txt', (got or s['pron']) + '\n', s['pron_src'] + ('' if got else '-plain'))
            pron_lines = breath.describe(s['pron'], got, bc) if got else [f'⚠️ 호흡 쉼표를 넣지 못함: {note}']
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
        line += ''.join(f'\n  - {x}' for x in pron_lines)
        report.append(line)
        print(line)
    print('\n쉼표(⌄)가 어색하면 production/<sec>/narration/pronunciation.txt에서 고친다. 고친 파일은 prep이 덮어쓰지 않는다.')
    if msgs:
        report += [''] + msgs
    st.save()
    update_report(ep, 'prep', report)


if __name__ == '__main__':
    main()
