import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {ease, kf, pop, prog, useT} from '../../engine/stop';
import {type PinKey} from '../../episode/LockPhone';
import {ThumbHand, thumbWrist} from '../../episode/ThumbHand';
import {C} from '../../tokens';
import {Dot, Line} from './common';

const H = 700;
const PC: [number, number] = [1000, 350];
const wristAt = (k: PinKey): [number, number] => [PC[0] + thumbWrist(k, H)[0], PC[1] + thumbWrist(k, H)[1]];

/** 손목 자리 점과 치수선 (t 시점). 04가 같은 모습에서 이어 받는다 */
export const WristMarks: React.FC<{t: number}> = ({t}) => {
  const w1 = wristAt('1');
  const w5 = wristAt('5');
  const w9 = wristAt('9');
  const ox = -150;
  const a: [number, number] = [w1[0] + ox, w1[1]];
  const b: [number, number] = [w9[0] + ox, w9[1]];
  const dim = prog(t, 6.68, 7.12, ease.o);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const dirx = (b[0] - a[0]) / L;
  const diry = (b[1] - a[1]) / L;
  const head = (p: [number, number], sg: number): [number, number][] => [
    [p[0] + sg * (dirx * 34 + diry * 18), p[1] + sg * (diry * 34 - dirx * 18)],
    p,
    [p[0] + sg * (dirx * 34 - diry * 18), p[1] + sg * (diry * 34 + dirx * 18)],
  ];
  return (
    <>
      <Cut x={w1[0]} y={w1[1]} s={pop(t, 5.98)} z={1} j={0.3} seed="b203a"><Dot x={0} y={0} r={16} /></Cut>
      {t > 6.4 && <Cut x={w5[0]} y={w5[1]} s={pop(t, 6.4)} z={1} j={0.3} seed="b203b"><Dot x={0} y={0} r={16} /></Cut>}
      {t > 6.64 && <Cut x={w9[0]} y={w9[1]} s={pop(t, 6.64)} z={1} j={0.3} seed="b203c"><Dot x={0} y={0} r={16} /></Cut>}
      <Line pts={[w1, a]} seed="b203l1" color={C.ink} w={4} p={dim} dash="10 10" />
      <Line pts={[w9, b]} seed="b203l9" color={C.ink} w={4} p={dim} dash="10 10" />
      <Line pts={[a, b]} seed="b203d" color={C.red} w={10} p={dim} />
      {dim > 0.9 && <Line pts={head(a, 1)} seed="b203h1" color={C.red} w={10} />}
      {dim > 0.9 && <Line pts={head(b, -1)} seed="b203h2" color={C.red} w={10} />}
    </>
  );
};

/** 03의 마지막 카메라 */
export const camAt03 = (t: number) => {
  const g = prog(t, 6.0, 7.3, ease.io);
  return {x: 980 - 140 * g, y: 540 + 190 * g, s: 1 + 0.85 * g + 0.04 * prog(t, 7.3, 8.04)};
};
export const HAND_C = PC;
export const HAND_H = H;

/** 5.93–8.04 손목이 움직이는 거리가 다릅니다: 손이 1, 5, 9로 옮겨 가며 손목 자리마다 점, 첫 점과 끝 점 사이를 잰다. */
export const Scene03: React.FC = () => {
  const {t} = useT();
  const k: PinKey = t < 6.34 ? '1' : t < 6.58 ? '5' : '9';
  const press = k === '1' ? 1 : kf(t, [[k === '5' ? 6.34 : 6.58, 0.3], [k === '5' ? 6.44 : 6.68, 1]], ease.o);
  return (
    <Stage bg="kraft" cam={camAt03(t)} bgRect={[-480, -270, 2880, 1620]}>
      <Cut x={PC[0]} y={PC[1]} z={0} j={0.3} seed="b203">
        <ThumbHand pressKey={k} press={press} h={H} />
      </Cut>
      <WristMarks t={t} />
    </Stage>
  );
};
