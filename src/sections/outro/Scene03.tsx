import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {ThumbHand} from '../../episode/ThumbHand';
import {lockKey, type PinKey} from '../../episode/LockPhone';
import {ClickChip, ClickPile, clickPileTop} from '../../episode/ClickChip';
import {arc, drop, ease, kf, prog, useT} from '../../engine/stop';
import {Speaker, Toggle} from './parts';

// 03 (4.98-9.20) 굳이 눌러야 한다면 키패드 소리부터 꺼 두는: 누를 때마다 딸깍 조각이 튀어 쌓이다, 스위치를 내리면 눌러도 조용하다
const H = 640;
const PX = 500;
const PY = 500;
const PILE: [number, number] = [1000, 800];
const SX = 1400;
const OFF_AT = 7.3; // 꺼 7.34
const PRESSES: [number, PinKey][] = [
  [5.3, '5'],
  [5.72, '8'],
  [6.14, '2'],
  [6.56, '9'],
  [6.98, '4'],
  [7.8, '1'],
  [8.25, '6'],
  [8.7, '3'],
];
const FLY = 0.5;
const CS = 1.9; // 조각 배율

export const Scene03: React.FC = () => {
  const {t} = useT();
  // 누름 상태
  let press = 0;
  let key: PinKey = '5';
  let done = 0;
  PRESSES.forEach(([tp, k], i) => {
    if (t >= tp - 0.14) key = k;
    if (t >= tp) done = i + 1;
    press = Math.max(press, kf(t, [[tp - 0.13, 0], [tp, 1], [tp + 0.1, 1], [tp + 0.2, 0]], ease.o));
  });
  // 소리 조각: 소리가 켜져 있을 때 누른 것만
  const loud = PRESSES.filter(([tp]) => tp < OFF_AT);
  const landed = loud.filter(([tp]) => t >= tp + FLY).length;
  const off = prog(t, OFF_AT - 0.1, OFF_AT + 0.08, ease.o);
  const lastLoud = loud.some(([tp]) => t >= tp && t < tp + 0.3);
  const waves = off >= 1 ? 0 : lastLoud ? 3 : 0;
  const hd = drop(t, 4.98, 0.3, -60, 2);
  const sd = drop(t, 5.0, 0.27, -60, 2);
  const slash = off >= 1 ? prog(t, OFF_AT + 0.1, OFF_AT + 0.28, ease.o) : 0;
  return (
    <Stage bg="sky">
      <Cut x={PX} y={PY + hd.dy} z={0} o={hd.o} seed="o3hand" j={0.6}>
        <ThumbHand h={H} pressKey={key} press={press} phone={{filled: Math.min(6, done), seed: 'o3lp'}} seed="o3th" />
      </Cut>
      {/* 스피커와 스위치 */}
      <Cut x={SX} y={330 + sd.dy} z={sd.z} s={sd.s * 1.35} o={sd.o} seed="o3spk">
        <Speaker waves={waves} slash={slash} seed="o3spkb" />
      </Cut>
      <Cut x={SX} y={680 + sd.dy} z={sd.z} s={sd.s * 1.2 * (1 + 0.08 * Math.sin(Math.PI * prog(t, OFF_AT - 0.1, OFF_AT + 0.1)))} o={sd.o} seed="o3tog">
        <Toggle on={1 - off} seed="o3tgb" />
      </Cut>
      {/* 쌓이는 조각 */}
      <Cut x={PILE[0]} y={PILE[1]} s={CS} z={1} j={0.5} seed="o3pile">
        <ClickPile count={landed} seed="o3pc" />
      </Cut>
      {loud.map(([tp, k], i) => {
        if (t < tp || t >= tp + FLY) return null;
        const u = prog(t, tp, tp + FLY, ease.io);
        const [kx, ky] = lockKey(k, H);
        const [tx, ty] = clickPileTop(i + 1);
        const [x, y] = arc(u, PX + kx, PY + ky, PILE[0] + tx * CS, PILE[1] + ty * CS, 170);
        return (
          <Cut key={i} x={x} y={y} s={CS} z={3} seed={'o3chip' + i} r={u * 60}>
            <ClickChip seed={'o3pc' + i} open={Math.min(1, u * 3)} waves={u < 0.8} />
          </Cut>
        );
      })}
    </Stage>
  );
};
