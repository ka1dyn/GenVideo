// 사람과 에이전트가 쓴 파일에서, 코드가 읽는 생성 파일을 만든다 (직접 수정하지 않는다).
// dev / typecheck / stills / check / render 가 먼저 부른다. 바뀐 것이 없으면 쓰지 않는다.
//
//   1. production/episode.md 섹션 표 → src/generated/episode.ts (섹션 태그, 기본 배경)
//      표 규칙: 머리줄에 '섹션'과 '태그' 칸이 있는 첫 표. '배경' 칸이 있으면 tokens.ts BG 이름 (비우면 채널 기본).
//      태그를 비우거나 '-'로 두면 그 섹션은 태그 없음. 표의 섹션 id가 실제 섹션(timeline.ts)과 어긋나면 경고한다.
//   2. src/{shared,episode,sections}/**/<이름>.sheet.tsx 의 `export const <X>Sheet`
//      → src/generated/sheets.ts (검수 시트 컴포지션 Sheet-<X>, 섹션 폴더 안이면 Sheet-<섹션>-<X>)
//
//   node scripts/sync.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const src = path.join(root, 'production', 'episode.md');
const out = path.join(root, 'src', 'generated', 'episode.ts');
const sheetsOut = path.join(root, 'src', 'generated', 'sheets.ts');

const bgNames = (() => {
  const tokens = fs.readFileSync(path.join(root, 'src', 'tokens.ts'), 'utf8');
  const block = tokens.match(/export const BG = \{([\s\S]*?)\n\} as const;/);
  return new Set(block ? [...block[1].matchAll(/^\s*(\w+):/gm)].map((m) => m[1]) : []);
})();

const clean = (cell) =>
  cell
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\*\*|`/g, '')
    .trim();
const cells = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(clean);

const rows = [];
const warnings = [];
if (fs.existsSync(src)) {
  const lines = fs.readFileSync(src, 'utf8').split('\n');
  const h = lines.findIndex((l) => l.trim().startsWith('|') && cells(l).includes('섹션') && cells(l).includes('태그'));
  if (h < 0) warnings.push("episode.md에 '섹션'·'태그' 칸이 있는 표가 없습니다");
  else {
    const head = cells(lines[h]);
    const iSec = head.indexOf('섹션');
    const iTag = head.indexOf('태그');
    const iBg = head.indexOf('배경');
    for (let i = h + 1; i < lines.length && lines[i].trim().startsWith('|'); i++) {
      const c = cells(lines[i]);
      if (c.every((x) => /^:?-+:?$/.test(x) || x === '')) continue;
      const id = c[iSec];
      if (!id) continue;
      let tag = c[iTag] ?? '';
      if (/^[-–—]$/.test(tag)) tag = '';
      let bg = iBg >= 0 ? (c[iBg] ?? '') : '';
      if (/^[-–—]$/.test(bg)) bg = '';
      if (bg && !bgNames.has(bg)) {
        warnings.push(`${id}: 배경 '${bg}'는 BG에 없습니다 (${[...bgNames].join(', ')}). 채널 기본을 씁니다`);
        bg = '';
      }
      rows.push({id, tag, bg});
    }
  }
}

// 표의 섹션 id와 실제 섹션 목록(npm run subs가 만든 timeline.ts)을 맞춰 본다
const timeline = path.join(root, 'src', 'generated', 'timeline.ts');
const real = fs.existsSync(timeline)
  ? [...(fs.readFileSync(timeline, 'utf8').match(/export const SECTIONS[^=]*=\s*\[([\s\S]*?)\];/)?.[1] ?? '').matchAll(/id:\s*["']([^"']+)["']/g)].map((m) => m[1])
  : [];
if (fs.existsSync(src) && real.length) {
  const listed = new Set(rows.map((r) => r.id));
  const missing = real.filter((id) => !listed.has(id));
  const extra = rows.map((r) => r.id).filter((id) => !real.includes(id));
  if (missing.length) warnings.push(`표에 없는 섹션: ${missing.join(', ')} (태그 없음, 채널 기본 배경으로 나옴)`);
  if (extra.length) warnings.push(`실제로 없는 섹션: ${extra.join(', ')} (섹션 id: ${real.join(', ')})`);
}

const body = rows
  .map((r) => `  ${JSON.stringify(r.id)}: {tag: ${JSON.stringify(r.tag)}${r.bg ? `, bg: ${JSON.stringify(r.bg)}` : ''}},`)
  .join('\n');
const text = `/**
 * 자동 생성 파일: scripts/sync.mjs가 production/episode.md 섹션 표에서 만든다. 직접 수정하지 않는다.
 * main 브랜치에서는 비어 있다.
 */
import type {BgName} from '../tokens';

/** 섹션 id → 왼쪽 위 태그 글, 기본 배경 (없으면 채널 기본) */
export const EPISODE: Record<string, {tag: string; bg?: BgName}> = {${body ? `\n${body}\n` : ''}};
`;

// 2. 검수 시트 목록
const walk = (dir) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir, {withFileTypes: true})
        .sort((a, b) => a.name.localeCompare(b.name))
        .flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]))
    : [];
const sheetFiles = ['shared', 'episode', 'sections']
  .flatMap((d) => walk(path.join(root, 'src', d)))
  .filter((f) => f.endsWith('.sheet.tsx') && !f.includes(`${path.sep}_template${path.sep}`));
const sheets = [];
const seen = new Map();
for (const f of sheetFiles) {
  const parts = path.relative(path.join(root, 'src'), f).split(path.sep);
  const sec = parts[0] === 'sections' ? parts[1] : null;
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/export const (\w+)Sheet\b/g)) {
    const id = `Sheet-${sec ? `${sec}-` : ''}${m[1]}`;
    if (seen.has(id)) {
      warnings.push(`시트 이름이 겹칩니다: ${id} (${path.relative(root, seen.get(id))}, ${path.relative(root, f)}). 뒤의 것은 뺍니다`);
      continue;
    }
    seen.set(id, f);
    sheets.push({id, name: `${m[1]}Sheet`, file: f});
  }
}
const files = [...new Set(sheets.map((s) => s.file))];
const imports = files.map((f, i) => {
  const names = sheets.filter((s) => s.file === f).map((s) => `${s.name} as S${i}_${s.name}`);
  const spec = path.relative(path.dirname(sheetsOut), f).replace(/\.tsx$/, '').split(path.sep).join('/');
  return `import {${names.join(', ')}} from '${spec}';`;
});
const sheetsText = `/**
 * 자동 생성 파일: scripts/sync.mjs가 *.sheet.tsx 파일에서 만든다. 직접 수정하지 않는다.
 */
import type {FC} from 'react';
${imports.join('\n')}${imports.length ? '\n' : ''}
/** 검수 시트 (Root의 Sheets 폴더). 보기: npm run stills -- <id> 0 */
export const SHEETS: {id: string; C: FC; file: string}[] = [${
  sheets.length
    ? `\n${sheets.map((s) => `  {id: ${JSON.stringify(s.id)}, C: S${files.indexOf(s.file)}_${s.name}, file: ${JSON.stringify(path.relative(root, s.file))}},`).join('\n')}\n`
    : ''
}];
`;

/** 바뀌었을 때만, 반쯤 쓴 파일을 다른 프로세스가 읽지 않게 임시 파일에서 옮겨 쓴다 */
const write = (file, content, msg) => {
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === content) return;
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, content);
  fs.renameSync(tmp, file);
  console.log(msg);
};
write(out, text, `sync: ${rows.length}개 섹션 → src/generated/episode.ts`);
write(sheetsOut, sheetsText, `sync: 시트 ${sheets.length}개 → src/generated/sheets.ts`);
for (const w of warnings) console.warn(`sync: 경고: ${w}`);
