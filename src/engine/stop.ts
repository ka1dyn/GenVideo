import {createContext, useContext} from 'react';
import {Easing, interpolate, random} from 'remotion';

/** 초당 프레임. 화면 크기는 W × H */
export const FPS = 30;
export const W = 1920;
export const H = 1080;
/** Stop-motion cadence: every pose is held for STEP frames ("on twos" = 15 poses per second). */
export const STEP = 2;

export type StopTime = {
  /** global frame */
  f: number;
  /** stop-motion pose index (changes every STEP frames) */
  idx: number;
  /** stepped global time in seconds - use this for all animation */
  t: number;
  /** exact global time in seconds - only for subtitles */
  ft: number;
};

/** 프레임이 넣어 주는 시간 (장면은 useT()로 읽는다) */
export const StopCtx = createContext<StopTime>({f: 0, idx: 0, t: 0, ft: 0});
/** 장면의 시간: t = 섹션 기준 초 (2프레임씩 끊김, 모든 애니메이션에), idx = 포즈 번호 (떨림 seed용) */
export const useT = () => useContext(StopCtx);

/** 초 → 프레임 수 */
export const sec = (s: number) => Math.round(s * FPS);
/** 고정 난수 0..1 (같은 key면 늘 같은 값). Math.random 대신 */
export const rnd = (key: string | number) => random(String(key));
/** Deterministic per-pose wobble in [-amp, amp]. */
export const jit = (seed: string, idx: number, amp: number) => (random(`${seed}|${idx}`) - 0.5) * 2 * amp;

/** 이징: io 천천히-빠르게-천천히, o 끝에서 감속, i 시작에서 가속, back 살짝 넘쳤다 돌아옴, lin 일정 */
export const ease = {
  io: Easing.inOut(Easing.cubic),
  o: Easing.out(Easing.cubic),
  o2: Easing.out(Easing.quad),
  i: Easing.in(Easing.cubic),
  i2: Easing.in(Easing.quad),
  back: Easing.out(Easing.back(1.8)),
  lin: (x: number) => x,
};

/** Tween a value between two times, clamped. */
export const tw = (t: number, t0: number, t1: number, a: number, b: number, e: (x: number) => number = ease.io) =>
  interpolate(t, [t0, t1], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

/** Piecewise keyframes [[time, value], ...]. */
export const kf = (t: number, keys: [number, number][], e: (x: number) => number = ease.io) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    if (t <= t1) return tw(t, t0, t1, v0, v1, e);
  }
  return keys[keys.length - 1][1];
};

/** t0~t1 사이 진행도 0..1 (밖에서는 0 또는 1) */
export const prog = (t: number, t0: number, t1: number, e: (x: number) => number = ease.lin) => tw(t, t0, t1, 0, 1, e);
/** t0 <= t < t1 인가 (보였다 사라지기) */
export const on = (t: number, t0: number, t1 = 1e9) => t >= t0 && t < t1;

/**
 * "Placed by hand" entrance: the piece arrives lifted (bigger, long soft shadow) and settles onto the table.
 * Spread the result into <Cut/>: z (shadow height), s (scale), o (opacity), plus dy offset.
 */
export const drop = (t: number, t0: number, dur = 0.27, from = -40, zEnd = 2) => {
  if (t < t0) return {o: 0, z: 4, s: 1.12, dy: from};
  const p = prog(t, t0, t0 + dur, ease.o);
  return {o: 1, z: p < 0.4 ? 4 : p < 0.8 ? 3 : zEnd, s: 1.12 - 0.12 * p, dy: from * (1 - p)};
};

/** Quick stop-motion "pop" scale (0 -> overshoot -> 1). */
export const pop = (t: number, t0: number) => kf(t, [[t0, 0.2], [t0 + 0.07, 1.18], [t0 + 0.2, 1]], ease.o);

/** Little hops while walking: returns [yOffset, stepL, stepR]. */
export const walk = (t: number, t0: number, t1: number, hops: number, h = 16): [number, number, number] => {
  if (t < t0 || t > t1) return [0, 0, 0];
  const ph = ((t - t0) / (t1 - t0)) * hops;
  const y = -Math.abs(Math.sin(ph * Math.PI)) * h;
  const odd = Math.floor(ph) % 2 === 1;
  return [y, odd ? 10 : 0, odd ? 0 : 10];
};

/** Ballistic arc helper: position along a thrown path. */
export const arc = (u: number, x0: number, y0: number, x1: number, y1: number, h: number) => {
  const x = x0 + (x1 - x0) * u;
  const y = y0 + (y1 - y0) * u - h * 4 * u * (1 - u);
  return [x, y] as const;
};
