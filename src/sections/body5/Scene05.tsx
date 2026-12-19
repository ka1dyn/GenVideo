import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {Astra, astraPoint} from '../../episode/Astra';
import {ease, kf, useT} from '../../engine/stop';
import {PilePhoto} from './parts';

// 05 (14.10-16.14) AI에게 보여 줬습니다: 사진이 미끄러져 들어오고 Astra가 훑어본다
const AX = 1390;
const AY = 540;
const PY = 560;

export const Scene05: React.FC = () => {
  const {t} = useT();
  const px = kf(t, [[14.1, -300], [14.85, 600]], ease.o);
  const ps = 0.84;
  // 사진을 훑는 시선: 사진 왼쪽에서 오른쪽으로 두 번
  const sweep = kf(t, [[14.9, -330], [15.35, 280], [15.55, 280], [16.0, -280]], ease.io);
  const look: [number, number] = t < 14.85 ? [px - AX, PY - AY] : [600 + sweep * ps - AX, PY - 40 - AY];
  const lean = kf(t, [[14.1, 0.1], [14.9, 0.7]], ease.io);
  const lid = kf(t, [[14.1, 1], [15.2, 1.25]], ease.io);
  return (
    <Stage bg="dark">
      <Cut x={AX} y={AY} z={3} seed="b5astra5">
        <Astra size={640} look={look} lean={lean} lid={lid} tilt={kf(t, [[15.0, 0], [15.4, -6], [15.9, 0]])} seed="b5a5" />
      </Cut>
      <Cut x={px} y={PY + kf(t, [[14.7, -30], [14.95, 0]], ease.o)} r={-3} s={ps} z={t < 14.85 ? 3 : 2} seed="b5ph5">
        <PilePhoto uid={`b5p5-${Math.round(t * 100)}`} />
      </Cut>
    </Stage>
  );
};
