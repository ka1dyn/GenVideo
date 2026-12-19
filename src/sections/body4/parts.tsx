import React from 'react';
import {roughCircle, roughRect, type Pt} from '../../engine/rough';
import {C} from '../../tokens';

// body4 공용 계산: 손글씨 선(Hello World)과 허공 꼬불선. 둘 다 같은 개수의 점으로 뽑아 서로 오간다.

export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** 점들을 호 길이 기준으로 n개로 다시 뽑는다 */
export const resample = (pts: Pt[], n: number): Pt[] => {
  const seg: number[] = [0];
  for (let i = 1; i < pts.length; i++) seg.push(seg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = seg[seg.length - 1];
  const out: Pt[] = [];
  let j = 1;
  for (let i = 0; i < n; i++) {
    const d = (total * i) / (n - 1);
    while (j < pts.length - 1 && seg[j] < d) j++;
    const u = (d - seg[j - 1]) / Math.max(1e-6, seg[j] - seg[j - 1]);
    out.push([lerp(pts[j - 1][0], pts[j][0], u), lerp(pts[j - 1][1], pts[j][1], u)]);
  }
  return out;
};

type Glyph = {pts: Pt[]; adv: number};

// 기준선 y=0, 소문자 높이 약 62, 위로 뻗는 글자 약 108, 대문자 150
const G: Record<string, Glyph> = {
  H: {pts: [[0, -150], [0, 0], [0, -72], [78, -78], [78, -150], [78, 0]], adv: 100},
  e: {pts: [[0, -28], [50, -32], [56, -52], [38, -62], [16, -54], [5, -30], [12, -8], [32, 0], [56, -10]], adv: 70},
  l: {pts: [[0, -12], [18, -60], [28, -104], [16, -110], [10, -84], [10, -34], [18, -6], [38, -14]], adv: 44},
  o: {pts: [[14, -60], [34, -58], [44, -34], [34, -8], [14, -2], [2, -24], [8, -50], [24, -62], [46, -46]], adv: 60},
  _: {pts: [], adv: 40},
  W: {pts: [[0, -150], [24, 0], [52, -90], [80, 0], [104, -150]], adv: 120},
  r: {pts: [[0, -58], [0, 0], [1, -30], [8, -50], [20, -62], [34, -58]], adv: 44},
  // r 뒤의 l: 위에서 들어와 r의 두 번째 다리처럼 보이지 않게
  L: {pts: [[6, -60], [20, -100], [24, -110], [12, -108], [6, -80], [6, -34], [14, -6], [34, -14]], adv: 44},
  d: {pts: [[40, -52], [20, -62], [4, -44], [6, -14], [24, -1], [42, -16], [44, -112], [44, -60], [44, -4], [62, -10]], adv: 74},
};

export const HELLO_SC = 1.1;
export const HELLO_BASE = 95;

/** "Hello World" 한 줄 필기체 (화면 가운데 x=0). 글자마다 시작 x와 폭도 돌려준다 */
export const helloWorld = () => {
  const text = 'Hello_WorLd';
  const pts: Pt[] = [];
  const at: number[] = [];
  let x = 0;
  for (const ch of text) {
    at.push(x);
    for (const [px, py] of G[ch].pts) pts.push([x + px, py]);
    x += G[ch].adv;
  }
  const ox = -(x * HELLO_SC) / 2 + 6;
  const place = (px: number, py: number): Pt => [ox + px * HELLO_SC, HELLO_BASE + py * HELLO_SC];
  return {
    pts: pts.map(([px, py]) => place(px, py)),
    /** 글자마다 시작 x (로컬, 배율 전). 글자 순서: H e l l o _ W o r l d */
    at,
    /** 글자 하나의 화면 좌표 변환 (로컬 → 화면) */
    place,
    width: x * HELLO_SC,
  };
};

// ---- 거치대 휴대폰 (02, 06) ----

/** 거치대에 세운 휴대폰 뒷면. 기준점: 거치대 목 (0,0). 렌즈가 오른쪽을 본다 (왼쪽을 보려면 Cut sx={-1}) */
export const PhoneTripod: React.FC<{rec?: boolean; seed?: string}> = ({rec = true, seed = 'pt'}) => (
  <g>
    <path d="M0 150 L-60 250 M0 150 L60 250 M0 150 L0 255" stroke={C.grayDark} strokeWidth={10} strokeLinecap="round" />
    <rect x={-14} y={100} width={28} height={60} rx={6} fill={C.grayDark} />
    <g transform="rotate(-10)">
      <path d={roughRect(-62, -150, 124, 250, 18, seed + 'ph', 1.2)} fill={C.ink} />
      <path d={roughRect(-52, -140, 104, 230, 12, seed + 'pb', 1)} fill={C.grayDark} />
      <path d={roughCircle(24, -108, 22, seed + 'ln', 0.6)} fill={C.night} />
      <path d={roughCircle(24, -108, 11, seed + 'lm', 0.5)} fill={C.blueDeep} />
      <circle cx={-30} cy={-120} r={8} fill={rec ? C.red : C.redDark} />
    </g>
  </g>
);
