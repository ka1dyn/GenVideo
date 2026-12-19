import React from 'react';
import {Stage, Cut, Stroke} from '../../engine/paper';
import {Astra} from '../../episode/Astra';
import {ThumbHand, thumbTip} from '../../episode/ThumbHand';
import type {PinKey} from '../../episode/LockPhone';
import {markerLoop} from '../../engine/rough';
import {drop, ease, kf, prog, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {lookAt} from './parts';

// 05 (12.76-15.79) 하지만 AI는 이제 화면 대신 손을: 가린 화면을 헤매던 AI의 눈이 엄지로 옮겨 가 멈춘다
const H = 560;
const PX = 1430;
const PY = 470;
const AY = 520;
const PRESSES: [number, PinKey][] = [
  [13.0, '3'],
  [13.45, '8'],
  [13.9, '1'],
  [14.35, '6'],
  [14.85, '5'],
  [15.3, '5'],
];

export const Scene05: React.FC = () => {
  const {t} = useT();
  let press = 0;
  let key: PinKey = '3';
  let done = 0;
  PRESSES.forEach(([tp, k], i) => {
    if (t >= tp - 0.14) key = k;
    if (t >= tp) done = i + 1;
    press = Math.max(press, kf(t, [[tp - 0.13, 0], [tp, 1], [tp + 0.1, 1], [tp + 0.2, 0]], ease.o));
  });
  const ax = kf(t, [[12.76, -260], [13.3, 560]], ease.o);
  const [tx, ty] = thumbTip('5', H);
  const target: [number, number] = [PX + tx, PY + ty];
  // 시선: 가린 화면 한가운데를 헤매다가 엄지 끝으로
  const scan = kf(t, [[13.3, -90], [13.7, 60], [14.1, -60], [14.5, 40]], ease.io);
  const sx = PX + scan * 0.3;
  const sy = PY - 40 + scan;
  const toThumb = prog(t, 14.62, 14.92, ease.o);
  const gx = sx + (target[0] - sx) * toThumb;
  const gy = sy + (target[1] - sy) * toThumb;
  const lean = kf(t, [[13.3, 0.15], [14.6, 0.3], [15.0, 0.75]], ease.io);
  const lid = kf(t, [[13.3, 0.5], [14.6, 0.5], [14.95, 1.25]], ease.o);
  const tilt = kf(t, [[13.3, -8], [14.0, 8], [14.6, -4], [15.0, 0]], ease.io);
  const pd = drop(t, 12.76, 0.27, -50, 2);
  return (
    <Stage bg="dark">
      <Cut x={PX} y={PY + pd.dy} z={0} j={0.6} seed="o5hand">
        <ThumbHand h={H} pressKey={key} press={press} cover={1} phone={{filled: Math.min(6, done), seed: 'o5lp'}} seed="o5th" />
      </Cut>
      <Cut x={ax} y={AY} z={3} seed="o5astra">
        <Astra size={620} look={lookAt(ax, AY, [gx, gy], {size: 620, lean, tilt})} lean={lean} lid={lid} tilt={tilt} seed="o5a" />
      </Cut>
      <Stroke d={markerLoop(target[0], target[1], 120, 100, 'o5loop')} color={C.red} w={12} p={prog(t, 14.9, 15.2, ease.o)} />
    </Stage>
  );
};
