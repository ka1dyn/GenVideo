// production/episode.md의 섹션 표에서 섹션 태그와 기본 배경을 읽어 src/generated/episode.ts를 만든다.
// 리더가 표를 채우고 사람이 검수한다. 코드는 이 파일만 읽는다 (직접 수정하지 않는다).
//
//   node scripts/episode.mjs        # dev / stills / render / check 가 먼저 부른다
//
// 표 규칙: 머리줄에 '섹션'과 '태그' 칸이 있는 첫 표. '배경' 칸이 있으면 tokens.ts BG 이름 (비우면 채널 기본).
// 태그를 비우거나 '-'로 두면 그 섹션은 태그 없음.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const src = path.join(root, 'production', 'episode.md');
const out = path.join(root, 'src', 'generated', 'episode.ts');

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

const body = rows
  .map((r) => `  ${JSON.stringify(r.id)}: {tag: ${JSON.stringify(r.tag)}${r.bg ? `, bg: ${JSON.stringify(r.bg)}` : ''}},`)
  .join('\n');
const text = `/**
 * 자동 생성 파일: scripts/episode.mjs가 production/episode.md 섹션 표에서 만든다. 직접 수정하지 않는다.
 * main 브랜치에서는 비어 있다.
 */
import type {BgName} from '../tokens';

/** 섹션 id → 왼쪽 위 태그 글, 기본 배경 (없으면 채널 기본) */
export const EPISODE: Record<string, {tag: string; bg?: BgName}> = {${body ? `\n${body}\n` : ''}};
`;

const prev = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
if (prev !== text) {
  fs.writeFileSync(out, text);
  console.log(`episode: ${rows.length}개 섹션 → src/generated/episode.ts`);
}
for (const w of warnings) console.warn(`episode: 경고: ${w}`);
