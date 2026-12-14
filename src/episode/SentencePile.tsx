import React, {useMemo} from 'react';
import {roughPoly, type Pt} from '../engine/rough';
import {rnd} from '../engine/stop';
import {C} from '../tokens';

/** 다 쌓였을 때(grow 1) 꼭대기 쪽지의 윗면 가운데. 캐릭터의 발을 여기에 둔다. 좌우 약 85px씩 평평하다 */
export const PILE_TOP = {x: 0, y: -560} as const;

const HEIGHT = 560;
const SHELLS = 9;
/** 한 겹 안에서 쪽지 사이 간격(px) */
const GAP = 92;
/** 쪽지 하나가 떨어져 앉는 동안의 grow 폭 */
const FALL = 0.05;

type Slip = {x: number; y: number; r: number; at: number; sheet: string; words: string; color: string; pen: number};

/** 산의 윤곽: u는 -1(왼쪽 끝)..1(오른쪽 끝), 값은 높이 0..1. 꼭대기는 평평하고 양쪽 비탈은 다르게 울퉁불퉁하다 */
const ridge = (u: number) => {
  const a = Math.max(0, (Math.min(1, Math.abs(u)) - 0.1) / 0.9);
  const bump = u < 0 ? Math.sin(a * 10) : Math.sin(a * 12 + 2.4);
  return Math.max(0, Math.pow(1 - a, u < 0 ? 1.05 : 1.2) + bump * 0.16 * a * (1 - a));
};

/** 높이가 g(0..1)인 더미의 겉면을 따라 고르게 놓은 점 */
const surface = (g: number, shift: number) => {
  const half = 530 * (0.35 + 0.65 * g);
  const out: {u: number; x: number; high: number}[] = [];
  let left = GAP * shift;
  let prev: Pt = [-half, 0];
  for (let i = 0; i <= 240; i++) {
    const u = i / 120 - 1;
    const p: Pt = [u * half, -ridge(u) * g * HEIGHT];
    left -= Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    prev = p;
    if (left > 0) continue;
    left += GAP;
    out.push({u, x: p[0], high: ridge(u) * g});
  }
  return out;
};

const makeSlip = (key: string, at: number, color: string, p: {x: number; high: number; r: number}, top = false): Slip => {
  const k = 0.94 - 0.36 * p.high; // 위로 갈수록 작아서 산이 더 높아 보인다
  const note = !top && rnd(key + 'kind') < 0.4; // 세 줄짜리 쪽지, 나머지는 한 줄짜리 긴 띠
  const w = (top ? 300 : note ? 150 + rnd(key + 'w') * 24 : 190 + rnd(key + 'w') * 50) * k;
  const h = (note ? 108 : 60) * k;
  const skew = (n: number) => (rnd(key + 'skew' + n) - 0.5) * 7 * k;
  const pts: Pt[] = [[-w / 2, -h / 2 + (top ? 0 : skew(0))], [w / 2, -h / 2], [w / 2 + skew(1), h / 2], [-w / 2, h / 2 - skew(2)]];
  const pad = 20 * k;
  let words = '';
  (note ? [-28, 0, 28] : [0]).forEach((row, i) => {
    const end = w / 2 - pad - (i === 2 ? w * 0.32 : 0);
    let x = -w / 2 + pad;
    for (let n = 0; x < end - 14 * k; n++) {
      const to = Math.min(end, x + (34 + rnd(`${key}word${i}-${n}`) * 40) * k);
      words += `M${x.toFixed(1)},${(row * k).toFixed(1)}H${to.toFixed(1)}`;
      x = to + 12 * k;
    }
  });
  const a = (p.r * Math.PI) / 180;
  const reach = (Math.abs(Math.sin(a)) * w + Math.cos(a) * h) / 2; // 기울어진 쪽지의 절반 높이
  const y = top ? PILE_TOP.y + h / 2 : Math.min(-reach + rnd(key + 'y') * 6, -p.high * HEIGHT + h / 2 + 6);
  return {x: p.x, y, r: p.r, at, sheet: roughPoly(pts, key, 0.5), words, color, pen: 7 * k};
};

const build = (seed: string): Slip[] => {
  const spots = Array.from({length: SHELLS}, (_, s) =>
    surface((s + 1) / SHELLS, s % 2 ? 0.9 : 0.4).map((p, i) => {
      const key = `${seed}pile${s}-${i}`;
      const slope = (ridge(p.u - 0.05) - ridge(p.u + 0.05)) * 130;
      return {key, x: p.x + (rnd(key + 'x') - 0.5) * 24, high: p.high, r: slope + (rnd(key + 'r') - 0.5) * 30, order: s + p.high * 1.2 + rnd(key + 'o') * 0.3};
    }),
  ).flat();
  spots.sort((a, b) => a.order - b.order);
  const tint = (key: string) => {
    const v = rnd(key + 'tint');
    return v < 0.5 ? C.white : v < 0.74 ? C.cream : v < 0.89 ? C.blueLight : C.yellowSoft;
  };
  const slips = spots.map((p, i) => makeSlip(p.key, (i / spots.length) * (1 - FALL * 2), tint(p.key), p));
  slips.push(makeSlip(seed + 'pileTop', 1 - FALL, C.white, {x: PILE_TOP.x, high: 1, r: 0}, true));
  return slips;
};

/**
 * AI가 학습한 문장들(학습 데이터): 글줄이 적힌 종이쪽지가 산처럼 쌓인 더미.
 * 기준점: 더미 바닥 가운데 (0, 0). 다 쌓였을 때 너비 약 1200, 높이 560. 캐릭터가 설 자리는 PILE_TOP.
 */
export const SentencePile: React.FC<{
  /** 쌓인 정도 0..1: 0 아무것도 없음, 1 다 쌓인 산. 낮은 더미에서 높은 산으로 자라고, 쪽지는 위에서 떨어져 앉는다 */
  grow?: number;
  /** 쪽지의 배열을 정한다. 같은 산으로 보이려면 모든 장면에서 같은 값(기본값)을 쓴다 */
  seed?: string;
}> = ({grow = 1, seed = 'sentences'}) => {
  const slips = useMemo(() => build(seed), [seed]);
  return (
    <g>
      {slips.map((p, i) => {
        const u = Math.min(1, (grow - p.at) / FALL);
        if (u <= 0) return null;
        return (
          <g key={i} transform={`translate(${p.x} ${p.y - (1 - u) * 90}) rotate(${p.r + (1 - u) * (i % 2 ? 14 : -14)})`} filter="url(#sh1)">
            <path d={p.sheet} fill={p.color} />
            <path d={p.words} stroke={C.grayDark} strokeWidth={p.pen} fill="none" />
          </g>
        );
      })}
    </g>
  );
};
