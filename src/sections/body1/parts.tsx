import React from 'react';
import {Cut, Stroke} from '../../engine/paper';
import {ease, kf, tw} from '../../engine/stop';
import {markerLoop} from '../../engine/rough';
import {CAST} from '../../shared/characters/presets';
import type {Look} from '../../shared/characters/Person';
import {ThumbHand} from '../../episode/ThumbHand';
import type {PinKey} from '../../episode/LockPhone';
import {C, FONTS} from '../../tokens';

/** 엄지가 누르는 순서: 키마다 엄지 각도와 손목 위치가 다른 것이 보이게 멀리 떨어진 키들 */
export const KEYSEQ: PinKey[] = ['4', '0', '7', '2', '9', '5'];

/**
 * 눌림 일정. starts[i]에 keys[i]를 누른다 (0.1초 들어가고, 0.12초 머물고, 0.12초 올라온다).
 * 누르기 0.15초 전에 엄지가 다음 키 위로 옮겨 가 있다. filled는 눌린 횟수.
 */
export const pressSeq = (t: number, starts: number[], keys: PinKey[] = KEYSEQ) => {
  let key = keys[0];
  let press = 0;
  let filled = 0;
  for (let i = 0; i < starts.length; i++) {
    const s = starts[i];
    if (t >= s - 0.15) key = keys[i % keys.length];
    if (t >= s) filled = i + 1;
    if (t >= s && t < s + 0.34) press = kf(t, [[s, 0], [s + 0.1, 1], [s + 0.22, 1], [s + 0.34, 0]], ease.o);
  }
  return {key, press, filled};
};

/** 02에 나오는 스타트업 사람: CAST 두 사람과 머리, 옷이 다르다 */
export const STARTUP_LOOK: Look = {
  ...CAST.woman,
  skin: C.skin2,
  skinShade: C.skin2Shade,
  hair: C.hairDark,
  hairStyle: 'bun',
  outfit: 'hoodie',
  top: C.mustard,
  topDark: C.mustardDark,
  inner: C.mustard,
  pants: C.denim,
  shoes: C.shoeBrown,
  glasses: undefined,
};

/** 영상 카드 화면 안: 종이로 가려진 휴대폰과 키를 누르는 엄지 (카드마다 키가 다르다). 기준 높이 카드 h에 맞춰 크기가 정해진다 */
export const ClipThumb: React.FC<{k: number; pressKey: PinKey; seed: string}> = ({k, pressKey, seed}) => (
  <g transform={`translate(${12 * k} ${-4 * k})`}>
    <ThumbHand h={150 * k} pressKey={pressKey} press={1} phone={{cover: 1, coverColor: C.paper}} seed={seed} boil={0} />
  </g>
);

/** 동그라미 도장: 빨간 마커 동그라미 안에 체크. 박힐 때 크게 내려와 쿵 (0.12초) */
export const Stamp: React.FC<{t: number; t0: number; x: number; y: number; r?: number; seed: string}> = ({t, t0, x, y, r = 80, seed}) => {
  if (t < t0) return null;
  const s = kf(t, [[t0, 1.7], [t0 + 0.1, 0.94], [t0 + 0.18, 1]], ease.o);
  const rr = tw(t, t0, t0 + 0.1, -10, 0, ease.o);
  const draw = tw(t, t0, t0 + 0.12, 0.4, 1, ease.o);
  return (
    <Cut x={x} y={y} s={s} r={rr} z={s > 1.1 ? 4 : 2} j={0.8} seed={'st' + seed}>
      <circle r={r} fill={C.paper} opacity={0.9} />
      <Stroke d={markerLoop(0, 0, r * 0.88, r * 0.88, 'sl' + seed)} color={C.red} w={9} p={draw} />
      <Stroke d={`M ${-r * 0.42} ${r * 0.02} L ${-r * 0.1} ${r * 0.36} L ${r * 0.46} ${-r * 0.36}`} color={C.red} w={12} p={draw} />
    </Cut>
  );
};

/** 크고 삐뚠 물음표 하나 (종이에 쓴 마커 글자) */
export const BigQ: React.FC<{x: number; y: number; s?: number; r?: number; seed: string}> = ({x, y, s = 1, r = 0, seed}) => (
  <Cut x={x} y={y} s={s} r={r} z={3} j={1} seed={'q' + seed}>
    <text x={0} y={0} textAnchor="middle" fontFamily={FONTS.stamp} fontSize={260} fill={C.paper} stroke={C.ink} strokeWidth={14} paintOrder="stroke">
      ?
    </text>
  </Cut>
);
