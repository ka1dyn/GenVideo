import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {roughRect} from '../../engine/rough';
import {ease, kf, on, pop, prog, tw, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {Person, reach} from '../../shared/characters/Person';
import {blinking, CAST, FACE, POSE} from '../../shared/characters/presets';
import {KEYS, LockPhone} from '../../episode/LockPhone';
import {Dot, GhostKey, lineD} from './marks';

/** 02 (14.33–19.6) 지하철: 내 엄지가 누른 자리도 허공에 키패드로 그려진다 */

const ME = CAST.man;
const S = 2.0;
const FEET: [number, number] = [520, 1090];
const HAND_R: [number, number] = [34, -164];
const HAND_L: [number, number] = [-125, -255];
const phoneAt = (): [number, number] => [FEET[0] + HAND_R[0] * S, FEET[1] + HAND_R[1] * S];
const KP = {x: 1390, y: 520, s: 1.2};
const ORDER = [1, 5, 9, 3, 7, 4];
const T0 = 14.75;
const DT = 0.32;
const RING0 = 16.5;
const kpAt = (k: number): [number, number] => [KP.x + KEYS[k][0] * KP.s, KP.y + (KEYS[k][1] - 92) * KP.s];

export const Scene02: React.FC = () => {
  const {t, idx} = useT();
  const [px, py] = phoneAt();

  // 입력: 여섯 번 누르는 동안 폰 든 손이 살짝 눌린다
  const presses = ORDER.map((_, i) => T0 + DT * i);
  const dip = presses.reduce((m, tp) => Math.max(m, kf(t, [[tp - 0.08, 0], [tp, 1], [tp + 0.1, 0]], ease.io)), 0);
  const filled = presses.filter((tp) => t >= tp).length;
  const worried = t > 16.8;
  const face = worried ? FACE.worried : FACE.neutral;
  const gaze: [number, number] = [0.4, 0.95];
  const sweat = t > 17.3 ? Math.min(1, (t - 17.3) / 0.4) : 0;

  const rightHand = reach(ME, 'R', [HAND_R[0], HAND_R[1] + dip * 7], 1);
  const leftHand = reach(ME, 'L', HAND_L, 1);
  const sway = Math.sin(t * 2.2) * 1.5;

  // 지하철 창 밖: 건물 윗선이 왼쪽으로 지나간다
  const scroll = (t - 14.33) * 230;
  const blds = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const w = 120 + ((i * 53) % 60);
    const h = 40 + ((i * 97) % 90);
    return {w, h, x: ((i * 210 - scroll) % 1680 + 1680) % 1680 - 100};
  });

  const rings = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
  return (
    <Stage bg="sky">
      {/* 창: 지나가는 건물 */}
      <defs>
        <clipPath id="b2-win">
          <rect x={900} y={250} width={940} height={560} />
        </clipPath>
      </defs>
      <Cut z={1} j={0.3} seed="b2win">
        <path d={roughRect(900, 250, 940, 560, 8, 'b2w', 1)} fill={C.paper} />
      </Cut>
      <g clipPath="url(#b2-win)">
        {blds.map((b, i) => (
          <path key={i} d={roughRect(900 + b.x, 810 - b.h, b.w, b.h + 20, 4, 'b2b' + i, 1)} fill={C.grayLight} />
        ))}
      </g>
      <Stroke d="M 900,250 L 1840,250 L 1840,810 L 900,810 Z" color={C.grayDark} w={10} />
      {/* 손잡이 봉과 고리 */}
      <Stroke d="M 0,215 L 1920,215" color={C.grayDark} w={12} />
      <Stroke d={`M ${FEET[0] + HAND_L[0] * S},215 L ${FEET[0] + HAND_L[0] * S + sway},${FEET[1] + HAND_L[1] * S - 20}`} color={C.ink2} w={6} />
      <Cut x={FEET[0] + HAND_L[0] * S + sway} y={FEET[1] + HAND_L[1] * S - 10} z={1} j={0.4} seed="b2ring">
        <circle r={36} fill="none" stroke={C.ink2} strokeWidth={9} />
      </Cut>
      {[1010, 1800].map((x, i) => (
        <g key={x}>
          <Stroke d={`M ${x},215 L ${x + Math.sin(t * 1.7 + i) * 4},262`} color={C.ink2} w={6} />
          <Cut x={x + Math.sin(t * 1.7 + i) * 4} y={290} z={1} j={0.4} seed={'b2r' + i}>
            <circle r={26} fill="none" stroke={C.ink2} strokeWidth={8} />
          </Cut>
        </g>
      ))}

      {/* 허공에 그려지는 키패드 */}
      {ORDER.map((k, i) => {
        const tp = presses[i];
        const [dx, dy] = kpAt(k);
        const ringP = prog(t, RING0 + 0.08 * rings.indexOf(k), RING0 + 0.08 * rings.indexOf(k) + 0.3, ease.o);
        // 고리가 생기면 선은 고리 가장자리에서 멈춘다 (엄지에서 키패드로 이어진 채 남는다)
        const from: [number, number] = [px, py - 30];
        const L = Math.hypot(dx - from[0], dy - from[1]) || 1;
        const edge = 34 * KP.s + 6;
        const to: [number, number] = ringP > 0.55 ? [dx - ((dx - from[0]) / L) * edge, dy - ((dy - from[1]) / L) * edge] : [dx, dy];
        return (
          <g key={k}>
            <Stroke d={lineD(from, to, 'b2l' + k, 2)} w={5} p={prog(t, tp, tp + 0.22, ease.o)} />
            {on(t, tp + 0.2) && ringP < 0.55 ? <Dot x={dx} y={dy} s={pop(t, tp + 0.2) * 1.2} /> : null}
          </g>
        );
      })}
      <g transform={`translate(${KP.x} ${KP.y - 92 * KP.s}) scale(${KP.s})`}>
        {rings.map((k, i) => {
          const p = prog(t, RING0 + 0.08 * i, RING0 + 0.08 * i + 0.3, ease.o);
          return p > 0.02 ? <GhostKey key={k} k={k} p={p} seed="b2g" /> : null;
        })}
      </g>
      {/* 나 */}
      <Cut x={FEET[0]} y={FEET[1]} s={S} z={2} seed="b2me">
        <Person
          uid="b2-me"
          look={ME}
          {...POSE.idle}
          {...rightHand}
          {...leftHand}
          {...face}
          sweat={sweat}
          gaze={gaze}
          lean={tw(t, 16.8, 17.4, 0, 5, ease.o)}
          headTilt={tw(t, 16.8, 17.4, 0, 7, ease.o)}
          blink={blinking(idx, 4)}
          holdR={
            <g transform="scale(0.17) rotate(-6)">
              <LockPhone filled={filled} seed="b2p" />
            </g>
          }
        />
      </Cut>
    </Stage>
  );
};
