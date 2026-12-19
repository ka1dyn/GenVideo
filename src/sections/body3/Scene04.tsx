import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughPoly} from '../../engine/rough';
import {arc, ease, kf, tw, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {Astra} from '../../episode/Astra';
import {LockPhone, lockKey, type PinKey} from '../../episode/LockPhone';

/** 04 13.3–15.9 "찍는 수준": 눈을 감은 Astra가 키패드 과녁에 다트를 던진다 */
const PX = 1120;
const PY = 470;
const PH = 820;
const AX = 380;
const AY = 560;
const DARTS: [number, number, PinKey, number][] = [
  // 던짐, 꽂힘, 키, 꽂힌 각도
  [13.25, 13.5, '7', 6],
  [13.95, 14.2, '2', -8],
  [14.55, 14.8, '9', 10],
  [15.15, 15.4, '4', -4],
];

const Dart: React.FC = () => (
  <g>
    <path d={roughPoly([[0, 0], [-26, -9], [-26, 9]], 'dart-tip', 0.8)} fill={C.ink2} />
    <rect x={-120} y={-5} width={94} height={10} fill={C.kraftLight} />
    <path d={roughPoly([[-100, 0], [-150, -30], [-132, 0], [-150, 30]], 'dart-f', 1)} fill={C.red} />
  </g>
);

export const Scene04: React.FC = () => {
  const {t} = useT();
  const hits = DARTS.filter(([, h]) => t >= h).length;
  let pressed: PinKey | null = null;
  let press = 0;
  for (const [, h, k] of DARTS) {
    if (t >= h && t < h + 0.18) {
      pressed = k;
      press = 1;
    }
  }
  const lastThrow = DARTS.filter(([T]) => t >= T).length;
  const recoil = (() => {
    for (const [T] of DARTS) if (t >= T && t < T + 0.25) return tw(t, T, T + 0.25, 1, 0, ease.o);
    return 0;
  })();
  const nodThrow = recoil;

  return (
    <Stage>
      <Cut x={PX} y={PY} z={2} j={0.5} seed="s4-phone">
        <LockPhone h={PH} pressed={pressed} press={press} filled={hits} seed="s4lp" />
      </Cut>

      <Cut x={AX} y={AY} z={2} j={1} seed="s4-astra">
        <Astra size={500} lid={1.1} tilt={-4 + recoil * 6} nod={-nodThrow * 0.3} lean={0} look={[-700, -260]} />
      </Cut>
      {/* 과녁이 아닌 반대쪽을 보며 휙 */}

      {DARTS.map(([T0, T1, k, ang], i) => {
        if (t < T0) return null;
        const [kx, ky] = lockKey(k, PH);
        const ex = PX + kx;
        const ey = PY + ky;
        const sx = AX + 200;
        const sy = AY - 120;
        if (t < T1) {
          const u = (t - T0) / (T1 - T0);
          const [x, y] = arc(ease.o(u), sx, sy, ex, ey, 70);
          const r = kf(u, [[0, -40], [1, ang]], ease.lin);
          return (
            <Cut key={i} x={x} y={y} r={r} s={2.1} z={4} j={0.3} seed={'dart' + i}>
              <Dart />
            </Cut>
          );
        }
        const q = Math.sin((t - T1) * 60) * 9 * Math.max(0, 1 - (t - T1) / 0.45);
        return (
          <Cut key={i} x={ex} y={ey} r={ang + q} s={2.1} z={3} j={0.3} seed={'dart' + i}>
            <Dart />
          </Cut>
        );
      })}
    </Stage>
  );
};
