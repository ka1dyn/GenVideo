import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {AstraEye} from '../../episode/Astra';
import {roughRect} from '../../engine/rough';
import {ease, kf, useT} from '../../engine/stop';
import {C} from '../../tokens';

// 10 (29.10-31.84) 분명한 사실입니다: Astra의 큰 눈 하나가 감겨 있다가 떠서, 끝까지 조용히 정면을 본다
const CX = 960;
const CY = 430;

export const Scene10: React.FC = () => {
  const {t} = useT();
  // 감겨 있다가 "분명한"(29.32)에 뜨고, "사실입니다"(29.78)에 한 번 더 크게 뜬다. 끝 무렵 한 번 깜빡인다
  const lid = kf(
    t,
    [
      [29.1, 0],
      [29.28, 1],
      [29.7, 1],
      [29.84, 1.25],
      [30.5, 1.25],
      [31.0, 1],
      [31.12, 1],
      [31.2, 0.2],
      [31.3, 1],
    ],
    ease.o,
  );
  const cam = kf(t, [[29.1, 1], [31.84, 1.08]], ease.io);
  const lx = kf(t, [[29.28, 0], [30.0, 0], [30.2, -40], [30.9, -40], [31.0, 0]], ease.io);
  const look: [number, number] | undefined = Math.abs(lx) > 0.5 ? [lx * 3, 0] : undefined;
  return (
    <Stage bg="dark" cam={{x: CX, y: CY + 120, s: cam}} bgRect={[-600, -400, 3200, 1900]}>
      <Cut x={CX} y={CY + 60} z={0} j={0.3} seed="o10body">
        <path d={roughRect(-860, -520, 1720, 1260, 260, 'o10b', 2)} fill={C.teal} />
      </Cut>
      <Cut x={CX} y={CY} z={2} j={0.4} seed="o10eye">
        <AstraEye r={340} look={look} lid={lid} seed="o10e" />
      </Cut>
    </Stage>
  );
};
