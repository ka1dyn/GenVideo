// 장면 목록(SCENES)과 섹션 위치(SECTIONS)를 Node에서 읽는다 (check, stills --scenes 가 쓴다).
// esbuild로 src/generated/sections.ts를 한 파일로 묶어 불러온다. react·remotion은 묶지 않고 node_modules 것을 쓴다.
import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

/** @returns {Promise<{SCENES: Record<string, {id: string, a: number, b: number, enter?: string}[]>, SECTIONS: {id: string, a: number, dur: number}[], FPS: number}>} */
export async function loadEpisode(root) {
  // node_modules 아래에 두어야 묶지 않은 react·remotion을 찾는다
  const dir = path.join(root, 'node_modules', '.cache', 'genvideo');
  fs.mkdirSync(dir, {recursive: true});
  const outfile = path.join(dir, `episode-${process.pid}.mjs`);
  await build({
    stdin: {
      contents: [
        "export {SCENES} from './src/generated/sections';",
        "export {SECTIONS} from './src/generated/timeline';",
        "export {FPS} from './src/engine/stop';",
      ].join('\n'),
      resolveDir: root,
      loader: 'ts',
      sourcefile: 'episode-entry.ts',
    },
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile,
    jsx: 'automatic',
    external: ['react', 'react/*', 'react-dom', 'react-dom/*', 'remotion', 'remotion/*', '@remotion/*'],
    loader: {'.png': 'empty', '.jpg': 'empty', '.jpeg': 'empty', '.svg': 'empty', '.css': 'empty', '.woff2': 'empty', '.otf': 'empty'},
    logLevel: 'silent',
  });
  try {
    return await import(pathToFileURL(outfile).href);
  } finally {
    fs.rmSync(outfile, {force: true});
  }
}
