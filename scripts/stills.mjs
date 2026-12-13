// 확인용 정지 화면을 JPEG로 뽑는다 (섹션 에이전트의 자가 확인, 리더의 경계 확인).
// 번들은 한 번만 만들고 브라우저 하나를 재사용한다.
//
//   npm run stills -- body1 0.5 3.2 10        # 섹션 body1의 섹션 기준 0.5초, 3.2초, 10초 (Section-body1 컴포지션)
//   npm run stills -- main 33.5 67            # 영상 전체 기준 초 (Main 컴포지션)
//   npm run stills -- body1 f45               # 'f'를 붙이면 프레임 번호
//   npm run stills -- --out out/check body1 2 # 저장 폴더 지정 (기본 out/stills)
//
// 파일 이름: <컴포지션>-<초>s.jpg. 섹션 에이전트는 장면 코드처럼 섹션 기준 초로 부르면 된다.
// CHROME=/path/to/chrome 을 주면 그 Chrome을 쓴다. 없으면 Remotion의 headless shell.
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2);
let outDir = path.join(root, 'out', 'stills');
const rest = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') outDir = path.resolve(root, args[++i]);
  else rest.push(args[i]);
}
const [target, ...times] = rest;
if (!target || times.length === 0) {
  console.error('사용법: npm run stills -- <섹션 id | main> <초 또는 f프레임> [...]');
  process.exit(1);
}
const id = target === 'main' ? 'Main' : `Section-${target}`;
fs.mkdirSync(outDir, {recursive: true});

const serveUrl = await bundle({entryPoint: path.join(root, 'src', 'index.ts'), publicDir: path.join(root, 'public')});
const browser = await openBrowser('chrome', {
  browserExecutable: process.env.CHROME || null,
  chromeMode: process.env.CHROME ? 'chrome-for-testing' : 'headless-shell',
});
try {
  const composition = await selectComposition({serveUrl, id, puppeteerInstance: browser}).catch(() => {
    throw new Error(`컴포지션 ${id}가 없습니다. 섹션 id를 확인하거나 먼저 npm run subs`);
  });
  const fps = composition.fps;
  for (const t of times) {
    const frame = t.startsWith('f') ? parseInt(t.slice(1), 10) : Math.round(parseFloat(t) * fps);
    if (!Number.isFinite(frame) || frame < 0 || frame >= composition.durationInFrames) {
      console.error(`건너뜀: ${t} (0 ~ ${((composition.durationInFrames - 1) / fps).toFixed(2)}초 범위 밖)`);
      continue;
    }
    const sec = (frame / fps).toFixed(2);
    const output = path.join(outDir, `${id}-${sec}s.jpg`);
    const t0 = Date.now();
    await renderStill({composition, serveUrl, output, frame, imageFormat: 'jpeg', jpegQuality: 90, puppeteerInstance: browser});
    console.log(`${id} ${sec}s (frame ${frame}) -> ${path.relative(root, output)} (${Date.now() - t0}ms)`);
  }
} finally {
  await browser.close({silent: true});
}
