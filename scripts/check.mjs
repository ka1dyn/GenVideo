// 코드 점검. 섹션 에이전트는 장면을 고칠 때마다, 리더는 합칠 때 부른다.
//
//   npm run check            # 전체 (리더가 합칠 때)
//   npm run check -- body1   # 섹션 하나: 다른 섹션 파일의 오류는 숨긴다 (병렬 작업 중인 섹션 에이전트)
//
// 오류(종료 코드 1): 타입 오류, 장면이 없는 구간, 장면 id 중복, 금지 API, 다른 섹션 코드 import
// 경고: 팔레트 밖 hex 색(섹션 코드), 첫 장면의 enter:'slide'
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {loadEpisode} from './load-episode.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const rel = (f) => path.relative(root, f);
const errors = [];
const warns = [];
const only = process.argv.slice(2).find((a) => !a.startsWith('-')) ?? null;
if (only && !fs.existsSync(path.join(root, 'src', 'sections', only))) {
  console.error(`섹션 폴더가 없습니다: src/sections/${only}`);
  process.exit(1);
}
/** 섹션 하나만 볼 때 다른 섹션 파일이면 true */
const otherSection = (relPath) => {
  if (!only) return false;
  const m = relPath.match(/^src\/sections\/([^/]+)\//);
  return Boolean(m && m[1] !== only);
};
let hidden = 0;

execFileSync('node', [path.join(root, 'scripts', 'sync.mjs')], {stdio: 'inherit'});

// 1. 타입
const tsc = spawnSync(path.join(root, 'node_modules', '.bin', 'tsc'), ['--noEmit', '-p', '.'], {cwd: root, encoding: 'utf8'});
if (tsc.status !== 0) {
  const all = `${tsc.stdout}${tsc.stderr}`.split('\n').filter((l) => /error TS/.test(l));
  const lines = all.filter((l) => !otherSection(l.trim()));
  hidden += all.length - lines.length;
  if (all.length === 0) errors.push(`타입: tsc 실패\n${tsc.stdout}${tsc.stderr}`.trim());
  for (const l of lines.slice(0, 25)) errors.push(`타입: ${l.trim()}`);
  if (lines.length > 25) errors.push(`타입: … 외 ${lines.length - 25}개`);
}

// 2. 장면 목록 (에피소드 브랜치에서만 의미가 있다)
let ep = null;
try {
  ep = await loadEpisode(root);
} catch (e) {
  errors.push(`장면 목록을 읽지 못했습니다: ${String(e.message ?? e).split('\n').slice(0, 8).join('\n  ')}`);
}
if (ep) {
  const eps = 1 / ep.FPS;
  const f2 = (x) => x.toFixed(2);
  for (const s of ep.SECTIONS) {
    if (only && s.id !== only) continue;
    const list = ep.SCENES[s.id] ?? [];
    if (list.length === 0) {
      errors.push(`${s.id}: 장면이 없습니다 (src/sections/${s.id}/index.ts의 SCENES)`);
      continue;
    }
    const seen = new Set();
    for (const sc of list) {
      if (seen.has(sc.id)) errors.push(`${s.id}: 장면 id가 겹칩니다: ${sc.id}`);
      seen.add(sc.id);
      if (!(sc.b > sc.a)) errors.push(`${s.id}: ${sc.id}의 b(${sc.b})가 a(${sc.a})보다 커야 합니다`);
    }
    // 0 ~ 섹션 길이를 장면들이 빈틈 없이 덮는지
    const iv = list
      .map((sc) => [Math.max(0, sc.a), Math.min(s.dur, sc.b)])
      .filter(([a, b]) => b > a)
      .sort((x, y) => x[0] - y[0]);
    let cur = 0;
    for (const [a, b] of iv) {
      if (a > cur + eps) errors.push(`${s.id}: ${f2(cur)}~${f2(a)}초에 장면이 없습니다`);
      cur = Math.max(cur, b);
    }
    if (cur < s.dur - eps) errors.push(`${s.id}: ${f2(cur)}~${f2(s.dur)}초(섹션 끝)에 장면이 없습니다`);
    const first = [...list].sort((x, y) => x.a - y.a)[0];
    if (first.enter === 'slide' && first.a <= eps) warns.push(`${s.id}: 첫 장면 ${first.id}의 enter:'slide'는 섹션 전환(종이 밀어 넣기)과 겹칩니다`);
  }
}

// 3. 코드 검사
const walk = (dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir, {withFileTypes: true}).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]))
    : [];
/** 주석을 지우되 줄 번호는 남긴다 */
const stripComments = (src) =>
  src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');

const palette = new Map(
  [...fs.readFileSync(path.join(root, 'src', 'tokens.ts'), 'utf8').matchAll(/(\w+):\s*'(#[0-9a-fA-F]{3,8})'/g)].map((m) => [m[2].toLowerCase(), m[1]]),
);
const RULES = [
  [/\buseCurrentFrame\s*\(/, 'useCurrentFrame() 대신 useT()의 t (섹션 기준 초)'],
  [/\bMath\.random\s*\(/, 'Math.random() 대신 rnd()/jit() (렌더마다 달라짐)'],
  [/\bDate\.now\s*\(|\bnew Date\s*\(|\bperformance\.now\s*\(/, '시각 함수 금지 (렌더마다 달라짐)'],
];
const sectionsDir = path.join(root, 'src', 'sections');
const code = ['sections', 'shared', 'episode']
  .flatMap((d) => walk(path.join(root, 'src', d)))
  .filter((f) => /\.tsx?$/.test(f) && !otherSection(rel(f)));
for (const f of code) {
  const lines = stripComments(fs.readFileSync(f, 'utf8')).split('\n');
  const inSec = f.startsWith(sectionsDir + path.sep);
  const mySec = inSec ? path.relative(sectionsDir, f).split(path.sep)[0] : null;
  const odd = [];
  lines.forEach((line, i) => {
    const at = `${rel(f)}:${i + 1}`;
    for (const [re, msg] of RULES) if (re.test(line)) errors.push(`${at}: ${msg}`);
    for (const m of line.matchAll(/from\s+['"](\.{1,2}\/[^'"]+)['"]/g)) {
      const dest = path.resolve(path.dirname(f), m[1]);
      if (!dest.startsWith(sectionsDir + path.sep)) continue;
      const destSec = path.relative(sectionsDir, dest).split(path.sep)[0];
      if (!inSec) errors.push(`${at}: 공용 코드가 섹션 코드를 import합니다 (${m[1]})`);
      else if (destSec !== mySec) errors.push(`${at}: 다른 섹션(${destSec}) 코드를 import합니다. 함께 쓸 것은 src/episode/로`);
    }
    if (inSec) {
      for (const m of line.matchAll(/['"`](#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?(?:[0-9a-fA-F]{2})?)['"`]/g)) {
        const hex = m[1].toLowerCase();
        if (['#000', '#fff', '#000000', '#ffffff'].includes(hex)) continue;
        odd.push(palette.has(hex) ? `${m[1]}=C.${palette.get(hex)}` : m[1]);
      }
    }
  });
  if (odd.length) warns.push(`${rel(f)}: 팔레트(tokens.ts C) 밖 색 ${odd.length}개: ${[...new Set(odd)].slice(0, 6).join(', ')}`);
}

// 결과
console.log(`check${only ? ` ${only}` : ''}: 오류 ${errors.length} · 경고 ${warns.length}${hidden ? ` (다른 섹션 타입 오류 ${hidden}개는 숨김)` : ''}`);
if (errors.length) console.log(`오류\n${errors.map((e) => `  - ${e}`).join('\n')}`);
if (warns.length) console.log(`경고\n${warns.map((w) => `  - ${w}`).join('\n')}`);
process.exit(errors.length ? 1 : 0);
