import React from 'react';
import {roughRect} from '../../engine/rough';
import {rnd} from '../../engine/stop';
import {C} from '../../tokens';

/**
 * 말 띠: AI가 매끈하게 지어내는 말. 글자 없는 낱말 덩어리가 줄지어 있는 종이 띠.
 * 기준점: 띠의 왼쪽 끝 가운데. 오른쪽(+x)으로 len만큼. scroll은 낱말이 오른쪽으로 흐른 거리.
 * 낱말은 띠 안에서만 그려지고 띠가 끝나는 곳에서 끝난다.
 */
export const Strip: React.FC<{len: number; h?: number; scroll?: number; seed?: string; cut?: boolean}> = ({
  len,
  h = 64,
  scroll = 0,
  seed = 'strip',
  cut = false,
}) => {
  if (len < 4) return null;
  const blocks: {x: number; w: number}[] = [];
  let cum = 0;
  for (let k = 0; k < 160; k++) {
    const w = 22 + rnd(`${seed}w${k}`) * 62;
    blocks.push({x: cum, w});
    cum += w + 16;
  }
  const shape = roughRect(0, -h / 2, len, h, 5, seed + 'edge', 1.3);
  return (
    <g>
      <path d={shape} fill={C.paper} stroke={C.grayLight} strokeWidth={2} />
      {blocks.map((b, k) => {
        const x = b.x - 1400 + scroll;
        const x0 = Math.max(x, 12);
        const x1 = Math.min(x + b.w, len - 12);
        if (x1 - x0 < 4) return null;
        return <rect key={k} x={x0} y={-h * 0.22} width={x1 - x0} height={h * 0.44} rx={h * 0.1} fill={C.ink2} opacity={0.82} />;
      })}
      {cut && <path d={`M${len},${-h / 2} l-7,${h / 4} l8,${h / 4} l-8,${h / 4} l7,${h / 4}`} fill="none" stroke={C.grayLight} strokeWidth={2} />}
    </g>
  );
};
