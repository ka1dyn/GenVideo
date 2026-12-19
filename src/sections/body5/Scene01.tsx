import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {Shredder, SHRED_BIN, SHRED_HEAD_BOTTOM, shredLevel} from '../../episode/Shredder';
import {ease, kf, rnd, useT} from '../../engine/stop';
import {Strip1} from './parts';

// 01 (0.30-2.99) 두 번째는 파쇄된 문서였습니다: 배출구 클로즈업, 통 안으로 띠가 쏟아진다
const S = 2.1;
const N = 22;

export const Scene01: React.FC = () => {
  const {t} = useT();
  const fill = kf(t, [[0, 0.15], [3.0, 1]], ease.lin);
  const burst = t >= 0.95 ? 1 : 0.55; // "파쇄된"에 확 쏟아진다
  const top = shredLevel(fill);
  const strips = [];
  for (let i = 0; i < N; i++) {
    const per = 0.42;
    const ph = ((t + rnd('b51p' + i) * per * 3) / per) % 3; // 한 가닥이 0..1 떨어지고 쉬었다 다시
    if (ph > 1) continue;
    if (rnd('b51a' + i) > burst) continue;
    const x0 = SHRED_BIN.x + 24 + rnd('b51x' + i) * (SHRED_BIN.w - 48);
    const y = SHRED_HEAD_BOTTOM + 6 + (top - SHRED_HEAD_BOTTOM - 30) * ph * ph;
    strips.push(<Strip1 key={i} x={x0} y={y} r={(rnd('b51r' + i) - 0.5) * 50 + ph * 40 * (rnd('b51s' + i) - 0.5)} len={110 + rnd('b51l' + i) * 50} seed={'b51s' + i} z={0} />);
  }
  return (
    <Stage bg="cream">
      <Cut x={960} y={880} s={S} z={2} j={0.4} seed="b5sh1">
        <Shredder tint on fill={fill} lid={95} seed="b5shr" />
        <clipPath id="b5-bin1">
          <rect x={SHRED_BIN.x} y={SHRED_HEAD_BOTTOM + 4} width={SHRED_BIN.w} height={SHRED_BIN.y + SHRED_BIN.h - SHRED_HEAD_BOTTOM} />
        </clipPath>
        <g clipPath="url(#b5-bin1)">{strips}</g>
      </Cut>
    </Stage>
  );
};
