import React from 'react';
import {Cut} from '../../engine/paper';
import type {Pt} from '../../engine/rough';
import {ease, kf} from '../../engine/stop';
import {KEYS, LockPhone} from '../../episode/LockPhone';
import {ThumbHand} from '../../episode/ThumbHand';

/** 눈 깜빡임: times 안의 시각에서 한 포즈만 1 */
export const blinkAt = (t: number, times: number[]) => (times.some((b) => t >= b && t < b + 0.07) ? 1 : 0);

/**
 * 엄지가 keys를 차례로 누르는 동작. t0부터 P초에 하나씩, count번 누르고 멈춘다.
 * 누르기 전에는 from 키 위에 떠 있다.
 */
export const tapState = (t: number, t0: number, keys: number[], P = 0.28, count = 99, from = 5) => {
  if (t < t0) return {target: KEYS[from], press: 0};
  const i = Math.min(Math.floor((t - t0) / P), count);
  const local = i >= count ? P : t - t0 - i * P;
  const k = Math.min(i, count - 1);
  const prev = k === 0 ? KEYS[from] : KEYS[keys[(k - 1) % keys.length]];
  const cur = KEYS[keys[k % keys.length]];
  const u = ease.io(Math.min(1, local / (P * 0.45)));
  const target: Pt = [prev[0] + (cur[0] - prev[0]) * u, prev[1] + (cur[1] - prev[1]) * u];
  const press = kf(local, [[0, 0], [P * 0.45, 0], [P * 0.6, 1], [P * 0.8, 1], [P, 0]], ease.lin);
  return {target, press};
};

/** 가림 종이로 덮인 휴대폰을 쥐고 엄지로 누르는 손 (Clip 창 안이나 뷰파인더 안에 놓는다). 기준점 휴대폰 가운데 */
export const Shot: React.FC<{
  target: Pt;
  press: number;
  s?: number;
  x?: number;
  y?: number;
  r?: number;
  seed?: string;
}> = ({target, press, s = 1, x = 0, y = 0, r = 0, seed = 'shot'}) => (
  <Cut x={x} y={y} s={s} r={r} z={1} j={0.3} seed={seed}>
    <ThumbHand target={target} press={press} seed={seed + 'h'}>
      <LockPhone cover seed={seed + 'p'} />
    </ThumbHand>
  </Cut>
);
