// 재사용 라이브러리 목록: 내보낸 이름과 JSDoc 첫머리. 섹션 에이전트가 장면을 기획한 뒤 가져다 쓸 것을 찾을 때 본다.
//
//   npm run lib                # src/shared (채널 공용) + src/episode (이 에피소드 공용)
//   npm run lib -- 손          # 이름, 설명, 키에 '손'이 들어간 것만
//   npm run lib -- --engine    # 엔진(src/engine)도 함께
//
// 설명은 코드의 JSDoc(/** ... */)에서 온다. 새로 만든 것을 올릴 때는 JSDoc 한 줄을 꼭 단다.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2);
const engine = args.includes('--engine');
const word = args.find((a) => !a.startsWith('--'))?.toLowerCase();

const dirs = ['shared', 'episode', ...(engine ? ['engine'] : [])].map((d) => path.join(root, 'src', d));
const walk = (dir) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir, {withFileTypes: true})
        .sort((a, b) => a.name.localeCompare(b.name))
        .flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]))
    : [];

const clean = (doc) =>
  doc
    .split('\n')
    .map((l) => l.replace(/^\s*\*\s?/, '').trim())
    .filter((l) => l && !l.startsWith('@'))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
const cut = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** export const X = { 다음의 최상위 키 (prettier 들여쓰기 기준) */
const topKeys = (src, from) => {
  const lines = src.slice(from).split('\n');
  if (!/=\s*\{\s*$/.test(lines[0])) return [];
  const keys = [];
  for (const l of lines.slice(1)) {
    if (/^\S/.test(l)) break;
    const m = l.match(/^ {2}['"]?([\w-]+)['"]?\s*:/);
    if (m) keys.push(m[1]);
  }
  return keys;
};

// 검수 시트 (scripts/sync.mjs가 만든 목록): 그림 파일 <이름>.tsx 옆 <이름>.sheet.tsx
const sheetsFile = path.join(root, 'src', 'generated', 'sheets.ts');
const sheets = fs.existsSync(sheetsFile)
  ? [...fs.readFileSync(sheetsFile, 'utf8').matchAll(/id: "([^"]+)", C: \w+, file: "([^"]+)"/g)].map((m) => ({id: m[1], file: m[2]}))
  : [];
const sheetsOf = (file) => {
  const base = path.relative(root, file).replace(/\.tsx?$/, '');
  return sheets.filter((s) => s.file.replace(/\.sheet\.tsx$/, '') === base).map((s) => s.id);
};

let shown = 0;
for (const file of dirs.flatMap(walk).filter((f) => /\.tsx?$/.test(f) && !f.endsWith('.sheet.tsx'))) {
  const src = fs.readFileSync(file, 'utf8');
  const re = /(?:\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*)?export\s+(?:declare\s+)?(const|function|type|interface|class|enum)\s+(\w+)/g;
  const rows = [];
  for (const m of src.matchAll(re)) {
    const [, doc = '', kind, name] = m;
    let text = clean(doc);
    if (kind === 'type') {
      // 짧은 유니온은 값을 그대로 보여 준다
      const rhs = src.slice(m.index + m[0].length).match(/^\s*=\s*([^;{]+);/);
      if (rhs && rhs[1].length < 120 && rhs[1].includes('|')) text = `${text ? `${text} ` : ''}${rhs[1].replace(/\s+/g, ' ').trim()}`;
    }
    if ((kind === 'type' || kind === 'interface') && !text) continue;
    const keys = kind === 'const' ? topKeys(src, m.index + m[0].length - name.length) : [];
    const label = `${kind === 'type' || kind === 'interface' ? 'type ' : ''}${name}`;
    const line = `${cut(text || '(설명 없음)', 170)}${keys.length ? ` [${cut(keys.join(', '), 150)}]` : ''}`;
    if (word && !`${path.relative(root, file)} ${label} ${line}`.toLowerCase().includes(word)) continue;
    rows.push(`  ${label.padEnd(18)} ${line}`);
  }
  if (rows.length) {
    const own = sheetsOf(file);
    console.log(`${path.relative(root, file)}${own.length ? `  (시트: ${own.join(', ')})` : ''}`);
    console.log(rows.join('\n'));
    shown += rows.length;
  }
}
if (!shown) console.log(word ? `'${word}'에 맞는 것이 없습니다` : '라이브러리가 비어 있습니다');

if (sheets.length && !word) console.log(`\n검수 시트 (npm run stills -- <id> 0): ${sheets.map((s) => s.id).join(', ')}`);
