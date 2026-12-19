import React from 'react';
import {roughRect, wobbleLine, type Pt} from '../../engine/rough';
import {Stroke} from '../../engine/paper';
import {rnd} from '../../engine/stop';
import {C} from '../../tokens';
import {CAST} from '../../shared/characters/presets';
import type {Look} from '../../shared/characters/Person';
import {Cut} from '../../engine/paper';

/** 가운데 기준 손으로 오린 사각 종이 (Cut 안에 넣는다) */
export const Rect: React.FC<{w: number; h: number; fill: string; seed: string; rad?: number; amp?: number; stroke?: string; sw?: number}> = ({
  w,
  h,
  fill,
  seed,
  rad = 6,
  amp = 1.4,
  stroke,
  sw = 3,
}) => <path d={roughRect(-w / 2, -h / 2, w, h, rad, seed, amp)} fill={fill} stroke={stroke} strokeWidth={stroke ? sw : 0} />;

/** 마커로 그은 선 (p로 그려지는 진행도) */
export const Line: React.FC<{pts: Pt[]; seed: string; color?: string; w?: number; p?: number; dash?: string; amp?: number}> = ({
  pts,
  seed,
  color = C.red,
  w = 8,
  p = 1,
  dash,
  amp = 1.6,
}) => <Stroke d={wobbleLine(pts, seed, amp)} color={color} w={w} p={p} dash={dash} />;

/** 마커로 그린 속이 찬 점 */
export const Dot: React.FC<{x: number; y: number; r?: number; color?: string; s?: number}> = ({x, y, r = 12, color = C.red, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={r} fill={color} />
    <circle r={r} fill="none" stroke={C.ink} strokeOpacity={0.25} strokeWidth={2} />
  </g>
);

/** 연구원: 흰 가운, 둥근 안경, 올림머리 (CAST.woman 그림체를 물려받는다) */
export const LAB_LOOK: Look = {
  ...CAST.woman,
  hair: C.hairDark,
  hairStyle: 'bun',
  clip: undefined,
  glasses: 'round',
  outfit: 'coat',
  top: C.white,
  topDark: C.grayLight,
  inner: C.blueLight,
  stripes: undefined,
  bottom: 'pants',
  pants: C.slate,
  shoes: C.shoeBrown,
};

/** 연구실 벽, 아래 판, 바닥 (바닥선 y = 880) */
export const LabWall: React.FC = () => (
  <>
    <Cut x={960} y={430} z={0} j={0} seed="labw"><Rect w={2400} h={920} fill={C.paper} seed="labwall" rad={2} amp={0.6} /></Cut>
    <Cut x={960} y={805} z={1} j={0.2} seed="labb"><Rect w={2400} h={150} fill={C.slate} seed="labband" rad={2} amp={0.6} /></Cut>
    <Cut x={960} y={1010} z={1} j={0.2} seed="labf"><Rect w={2400} h={260} fill={C.kraftDark} seed="labfloor" rad={2} amp={0.6} /></Cut>
  </>
);

/** 누구나 쓰는 앱을 쓰는 사람들: 나이와 차림이 다른 넷 (CAST.man 그림체를 물려받는다) */
export const EXTRA_LOOKS: Look[] = [
  {...CAST.man, hairStyle: 'twinbuns', hair: C.hairBrown, outfit: 'hoodie', top: C.orange, topDark: C.mustardDark, inner: C.orange, pants: C.denim, shoes: C.white},
  {...CAST.man, hairStyle: 'side', hair: C.grayLight, skin: C.skin2, skinShade: C.skin2Shade, glasses: 'square', outfit: 'sweater', top: C.greenLight, topDark: C.green, inner: C.white, pants: C.slate, shoes: C.shoeBrown},
  {...CAST.man, hairStyle: 'cap', hair: C.ink, skin: C.skin2, skinShade: C.skin2Shade, outfit: 'vest', top: C.navy, topDark: C.navyDark, inner: C.white, tie: C.red, pants: C.ink2, shoes: C.ink},
  {...CAST.man, hairStyle: 'long', hair: C.hairDark, outfit: 'dress', top: C.redDark, topDark: C.red, inner: C.white, pants: C.ink, shoes: C.ink2},
];

/** 지하철 객차 안쪽 벽: 창 셋과 흐르는 터널 불빛, 의자, 바닥 (바닥선 y = 860). 손잡이 봉은 y = 200 */
export const Subway: React.FC<{t: number}> = ({t}) => {
  const win = [360, 960, 1560];
  return (
    <>
      <Cut x={960} y={400} z={0} j={0} seed="sbw"><Rect w={2600} h={900} fill={C.grayLight} seed="sbwall" rad={2} amp={0.6} /></Cut>
      {win.map((x, wi) => (
        <Cut key={wi} x={x} y={360} z={1} j={0.2} seed={`sbwin${wi}`}>
          <Rect w={500} h={310} fill={C.grayDark} seed={`sbf${wi}`} rad={18} amp={1} />
          <clipPath id={`b2sw${wi}`}><rect x={-230} y={-140} width={460} height={280} rx={10} /></clipPath>
          <g clipPath={`url(#b2sw${wi})`}>
            <rect x={-230} y={-140} width={460} height={280} fill={C.night} />
            {Array.from({length: 7}).map((_, k) => {
              const sp = 380 + (k % 3) * 120;
              const x0 = ((((k * 173 + wi * 91) - t * sp) % 560) + 560) % 560 - 280;
              return <rect key={k} x={x0} y={-110 + k * 36} width={70 + (k % 3) * 30} height={9} rx={4} fill={C.yellow} />;
            })}
          </g>
        </Cut>
      ))}
      <Cut x={960} y={690} z={1} j={0.2} seed="sbseat"><Rect w={2600} h={150} fill={C.denim} seed="sbseatr" rad={2} amp={0.8} /></Cut>
      <Cut x={960} y={600} z={1} j={0.2} seed="sbback"><Rect w={2600} h={36} fill={C.navy} seed="sbbackr" rad={2} amp={0.8} /></Cut>
      <Cut x={960} y={985} z={0} j={0} seed="sbfloor"><Rect w={2600} h={250} fill={C.grayDark} seed="sbfl" rad={2} amp={0.6} /></Cut>
      <Cut x={960} y={205} z={2} j={0.2} seed="sbbar"><Rect w={2600} h={16} fill={C.gray} seed="sbbarr" rad={6} amp={0.8} /></Cut>
    </>
  );
};
