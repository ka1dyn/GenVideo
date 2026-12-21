import React from 'react';
import {markerLoop, wobbleLine, type Pt} from '../../engine/rough';
import {Stroke} from '../../engine/paper';
import {prog, ease} from '../../engine/stop';
import {C, FONTS} from '../../tokens';
import {KEYS} from '../../episode/LockPhone';
import {thumbAt} from '../../episode/ThumbHand';

/** 엄지가 키에서 떨어져 멈추는 거리: 엄지 방향으로 이만큼 그은 끝이 키 */
export const TAIL = 76;

/** 키를 가리키는 엄지 끝 자리: 엄지가 향한 방향으로 TAIL만큼 가면 키 중심이 되는 점 */
const aimCache: Record<number, Pt> = {};
export const aim = (k: number): Pt => {
  if (aimCache[k]) return aimCache[k];
  let T: Pt = [KEYS[k][0] + TAIL * 0.7, KEYS[k][1] + TAIL * 0.7];
  for (let i = 0; i < 30; i++) {
    const a = (thumbAt(T).angle * Math.PI) / 180;
    T = [KEYS[k][0] - TAIL * Math.cos(a), KEYS[k][1] - TAIL * Math.sin(a)];
  }
  aimCache[k] = T;
  return T;
};

/** 가림 종이 위 마커 키패드 한 칸: 고리와 숫자 (p: 고리가 그려진 정도) */
export const GhostKey: React.FC<{k: number; p: number; seed?: string; color?: string; size?: number}> = ({k, p, seed = 'gk', color = C.blueDeep, size = 1}) => {
  const [x, y] = KEYS[k];
  return (
    <g>
      <Stroke d={markerLoop(x, y, 34 * size, 34 * size, seed + k)} color={color} w={6.5 * size} p={p} />
      {p > 0.55 ? (
        <text x={x} y={y + 15 * size} textAnchor="middle" fontFamily={FONTS.stamp} fontSize={44 * size} fill={color}>
          {k}
        </text>
      ) : null}
    </g>
  );
};

/** 키패드 열 개가 다 그려진 마커 키패드 (장면이 크기와 자리를 Cut으로 준다). 기준점: LockPhone 가운데 */
export const GhostPad: React.FC<{p?: number; seed?: string; color?: string; stagger?: number; t?: number; t0?: number}> = ({p = 1, seed = 'gp', color = C.blueDeep, stagger = 0.1, t = 0, t0 = 0}) => {
  const order = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
  return (
    <g>
      {order.map((k, i) => (
        <GhostKey key={k} k={k} seed={seed} color={color} p={t0 > 0 || t > 0 ? prog(t, t0 + i * stagger, t0 + i * stagger + 0.28, ease.o) : p} />
      ))}
    </g>
  );
};

/** 점 하나: 닿은 자리 */
export const Dot: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = C.red}) => <circle cx={x} cy={y} r={11 * s} fill={color} />;

/** 마커 직선 (흔들림 있음) */
export const lineD = (a: Pt, b: Pt, seed: string, amp = 1.2) => wobbleLine([a, b], seed, amp, 40);
