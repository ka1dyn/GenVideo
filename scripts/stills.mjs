// 확인용 정지 화면을 JPEG로 뽑는다 (섹션 에이전트의 자가 확인, 리더의 경계 확인).
// 번들은 한 번만 만들고 브라우저 하나를 재사용한다.
//
//   npm run stills -- body1 0.5 3.2 10           # 섹션 body1의 섹션 기준 0.5초, 3.2초, 10초 (한 장씩, 크게)
//   npm run stills -- body1 --sheet 2 2.2 2.4 3  # 여러 순간을 한 장에 (라벨 포함, 한 장 12칸, 넘으면 여러 장)
//   npm run stills -- body1 --scenes             # 장면마다 가운데 순간을 한 장에 (장면 id 라벨)
//   npm run stills -- main --sheet 33.5 33.7 34  # 영상 전체 기준 초 (섹션 경계 확인)
//   npm run stills -- body1 f45                  # 'f'를 붙이면 프레임 번호
//   npm run stills -- --out out/check body1 2    # 저장 폴더 지정 (기본 out/<에피소드 id>/stills)
//   npm run stills -- Sheet-Cast 0                # 그 밖의 컴포지션은 id 그대로 (캐릭터 시트 등)
//
// 파일 이름: <컴포지션>-<초>s.jpg, 시트는 <대상>-sheet-<처음>-<끝>s.jpg / <대상>-scenes[-n].jpg
// CHROME=/path/to/chrome 을 주면 그 Chrome을 쓴다. 없으면 Remotion의 headless shell.
import {bundle} from '@remotion/bundler';
import {getCompositions, openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {episodeId} from './lib/episode-id.mjs';
import {loadEpisode} from './load-episode.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2);
// 브랜치마다 폴더를 나눈다 (out/은 gitignore라 브랜치를 바꿔도 남는다)
let outDir = path.join(root, 'out', episodeId(root), 'stills');
let mode = 'each';
const rest = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') outDir = path.resolve(root, args[++i]);
  else if (args[i] === '--sheet') mode = 'sheet';
  else if (args[i] === '--scenes') mode = 'scenes';
  else rest.push(args[i]);
}
const [target, ...times] = rest;
if (!target || (mode !== 'scenes' && times.length === 0)) {
  console.error('사용법: npm run stills -- <섹션 id | main> [--sheet | --scenes] <초 또는 f프레임> [...]');
  process.exit(1);
}
fs.mkdirSync(outDir, {recursive: true});

execFileSync('node', [path.join(root, 'scripts', 'sync.mjs')], {stdio: 'inherit'});
const serveUrl = await bundle({entryPoint: path.join(root, 'src', 'index.ts'), publicDir: path.join(root, 'public')});
const browser = await openBrowser('chrome', {
  browserExecutable: process.env.CHROME || null,
  chromeMode: process.env.CHROME ? 'chrome-for-testing' : 'headless-shell',
});
const toFrame = (t, fps) => (t.startsWith('f') ? parseInt(t.slice(1), 10) : Math.round(parseFloat(t) * fps));
try {
  // main → Main, 섹션 id → Section-<id>, 그 밖에는 컴포지션 id 그대로 (예: Sheet-Cast)
  const comps = await getCompositions(serveUrl, {puppeteerInstance: browser});
  const want = target === 'main' ? ['Main'] : [`Section-${target}`, target];
  const composition = want.map((w) => comps.find((c) => c.id === w)).find(Boolean);
  if (!composition) {
    throw new Error(`컴포지션이 없습니다: ${want.join(' / ')}. 섹션 id를 확인하거나 먼저 npm run subs`);
  }
  const id = composition.id;
  const fps = composition.fps;
  const inRange = (frame, t) => {
    if (Number.isFinite(frame) && frame >= 0 && frame < composition.durationInFrames) return true;
    console.error(`건너뜀: ${t} (0 ~ ${((composition.durationInFrames - 1) / fps).toFixed(2)}초 범위 밖)`);
    return false;
  };

  if (mode === 'each') {
    for (const t of times) {
      const frame = toFrame(t, fps);
      if (!inRange(frame, t)) continue;
      const sec = (frame / fps).toFixed(2);
      const output = path.join(outDir, `${id}-${sec}s.jpg`);
      const t0 = Date.now();
      await renderStill({composition, serveUrl, output, frame, imageFormat: 'jpeg', jpegQuality: 90, puppeteerInstance: browser});
      console.log(`${id} ${sec}s (frame ${frame}) -> ${path.relative(root, output)} (${Date.now() - t0}ms)`);
    }
  } else {
    if (id !== 'Main' && !id.startsWith('Section-')) throw new Error('--sheet / --scenes는 main이나 섹션 id에만 씁니다');
    const cells = [];
    if (mode === 'sheet') {
      for (const t of times) {
        const frame = toFrame(t, fps);
        if (inRange(frame, t)) cells.push({t: frame / fps, label: `${(frame / fps).toFixed(2)}s`});
      }
    } else {
      const ep = await loadEpisode(root);
      const secs = id === 'Main' ? ep.SECTIONS : ep.SECTIONS.filter((s) => s.id === target);
      for (const s of secs) {
        for (const sc of ep.SCENES[s.id] ?? []) {
          const mid = (Math.max(0, sc.a) + Math.min(s.dur, sc.b)) / 2;
          const t = id === 'Main' ? s.a + mid : mid;
          cells.push({t, label: `${sc.id} · ${t.toFixed(2)}s`});
        }
      }
    }
    if (!cells.length) throw new Error('그릴 칸이 없습니다');
    const name = id === 'Main' ? 'main' : target;
    const pages = [];
    for (let i = 0; i < cells.length; i += 12) pages.push(cells.slice(i, i + 12));
    for (const [k, page] of pages.entries()) {
      const inputProps = {target: name, cells: page};
      const contact = await selectComposition({serveUrl, id: 'Contact', inputProps, puppeteerInstance: browser});
      const file =
        mode === 'scenes'
          ? `${name}-scenes${pages.length > 1 ? `-${k + 1}` : ''}.jpg`
          : `${name}-sheet-${page[0].t.toFixed(2)}-${page[page.length - 1].t.toFixed(2)}s.jpg`;
      const output = path.join(outDir, file);
      const t0 = Date.now();
      await renderStill({composition: contact, serveUrl, output, frame: 0, inputProps, imageFormat: 'jpeg', jpegQuality: 88, puppeteerInstance: browser});
      console.log(`${name} 시트 ${page.length}칸 -> ${path.relative(root, output)} (${Date.now() - t0}ms)`);
    }
  }
} finally {
  await browser.close({silent: true});
}
