import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {Person} from '../../shared/characters/Person';
import {CAST, FACE, POSE} from '../../shared/characters/presets';
import {ThumbHand} from '../../episode/ThumbHand';
import type {PinKey} from '../../episode/LockPhone';
import {drop, ease, kf, prog, useT} from '../../engine/stop';

// 04 (9.20-12.76) 지금까지 우리는 화면만 가리면 된다고 생각했습니다: 한 손으로 화면을 덮고 흡족해하는 사람 (intro 03을 되부른다)
const H = 620;
const PX = 520;
const PY = 480;
const PRESSES: [number, PinKey][] = [
  [9.5, '2'],
  [10.0, '7'],
  [10.5, '4'],
  [11.0, '9'],
  [11.5, '1'],
  [12.0, '6'],
];

export const Scene04: React.FC = () => {
  const {t, idx} = useT();
  let press = 0;
  let key: PinKey = '2';
  let done = 0;
  PRESSES.forEach(([tp, k], i) => {
    if (t >= tp - 0.14) key = k;
    if (t >= tp) done = i + 1;
    press = Math.max(press, kf(t, [[tp - 0.13, 0], [tp, 1], [tp + 0.1, 1], [tp + 0.2, 0]], ease.o));
  });
  const cover = prog(t, 9.6, 10.3, ease.o);
  const md = drop(t, 9.3, 0.3, -80, 2);
  const happy = t > 10.8;
  const face = happy ? FACE.pleased : t > 10.3 ? FACE.smug : FACE.smile;
  return (
    <Stage bg="kraft">
      <Cut x={PX} y={PY} z={0} j={0.6} seed="o4hand">
        <ThumbHand h={H} pressKey={key} press={press} cover={cover} phone={{filled: Math.min(6, done), seed: 'o4lp'}} seed="o4th" />
      </Cut>
      <Cut x={1380} y={1290 + md.dy} s={3.0 * md.s} z={md.z} o={md.o} seed="o4man">
        <Person
          uid="o4man"
          look={CAST.man}
          {...POSE.hips}
          {...face}
          gaze={[-0.8, 0.5]}
          turn={happy ? -0.15 : -0.5}
          headTilt={happy ? kf(t, [[10.8, 0], [11.1, -6]], ease.o) : 0}
          lean={happy ? kf(t, [[10.8, 0], [11.2, -4]], ease.o) : 0}
          bob={-2.5 * Math.sin(idx * 0.3)}
          blink={!happy && idx % 27 === 0}
        />
      </Cut>
    </Stage>
  );
};
