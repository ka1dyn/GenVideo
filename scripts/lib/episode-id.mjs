// 에피소드 id: 브랜치 episode/<id>의 <id>, 아니면 브랜치 이름('/'는 '-'), 브랜치가 없으면 video.
// out/<id>/ 폴더와 public/narration/<id>.wav가 이 이름을 쓴다. scripts/lib/common.py의 episode_id와 같은 규칙.
//
//   node scripts/lib/episode-id.mjs    # id를 출력 (render.sh가 쓴다)
import {execFileSync} from 'node:child_process';
import path from 'node:path';

export function episodeId(root) {
  let br = '';
  try {
    br = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}).trim();
  } catch {}
  if (!br || br === 'HEAD') return 'video';
  return br.replace(/^episode\//, '').replaceAll('/', '-');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(episodeId(path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..')));
}
