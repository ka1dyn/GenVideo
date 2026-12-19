import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {Shredded} from '../../episode/ShredStrips';
import {drop, ease, kf, prog, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {DH, DW, DocPaper} from './parts';

// 03 (6.90-11.85) 청구서, 세금 서류, 가짜 신분증, 강아지 사진: 코르크 판에 네 장이 대사 순서대로 꽂힌다
const X = [270, 690, 1100, 1600];
const T0 = [6.78, 7.3, 8.12, 10.02];

export const Scene03: React.FC = () => {
  const {t} = useT();
  // 11.45부터 띠 결이 들썩이며 곧 잘릴 것을 예고한다
  const u = prog(t, 11.4, 11.8, ease.i);
  return (
    <Stage bg="kraft">
      {[190, 400, 610, 820, 1030].map((y, i) => (
        <line key={y} x1={-200} y1={y} x2={2120} y2={y + (i % 2 ? 3 : -3)} stroke={C.kraftDark} strokeWidth={4} opacity={1} />
      ))}
      {[0, 1, 2, 3].map((k) => {
        const d = drop(t, T0[k], 0.27, -50, 2);
        const big = k === 3 ? 1.5 : 1.3;
        const pop = k === 3 ? kf(t, [[T0[k], 0.8], [T0[k] + 0.2, 1.1], [T0[k] + 0.4, 1]], ease.o) : 1;
        const tilt = [-2, 1.5, -1.5, 2.5][k];
        const tail = 30 + 26 * Math.sin(t * 16);
        return (
          <Cut key={k} x={X[k]} y={k === 3 ? 470 : 480 + d.dy} r={tilt} s={big * d.s * pop} z={d.z} o={d.o} seed={'b5d' + k}>
            <Shredded
              uid={`b5s3-${k}-${Math.round(t * 100)}`}
              w={DW}
              h={DH}
              seed={'b5c' + k}
              boil={0.5}
              offsets={(i) => ({y: (i % 2 ? 1 : -1) * u * 26, r: (i % 2 ? 1 : -1) * u * 4})}
            >
              <DocPaper k={k} tail={tail} />
            </Shredded>
          </Cut>
        );
      })}
    </Stage>
  );
};
