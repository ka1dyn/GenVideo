import React from 'react';
import {roughPoly, type Pt} from '../engine/rough';
import {rnd} from '../engine/stop';
import {C} from '../tokens';

// 딸깍 소리 한 번을 오린 종이 조각: 노란 톱니 별 + 양옆의 소리 물결 조각.

/** 조각 하나의 반지름 (open=1, 물결 제외). 물결까지 폭은 약 4.5배 */
export const CLICK_R = 22;

const burst = (r0: number, r1: number, n: number, rot: number, seed: string): Pt[] => {
  const pts: Pt[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i * Math.PI) / n;
    const r = i % 2 ? r0 : r1 * (0.82 + 0.3 * rnd(seed + 'k' + i));
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return pts;
};

const band = (r: number, w: number, a0: number, a1: number): Pt[] => {
  const pts: Pt[] = [];
  const n = 7;
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push([Math.cos(a) * (r + w / 2), Math.sin(a) * (r + w / 2)]);
  }
  for (let i = n; i >= 0; i--) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push([Math.cos(a) * (r - w / 2), Math.sin(a) * (r - w / 2)]);
  }
  return pts;
};

/**
 * 딸깍 소리 조각: 키를 누를 때 튀어나오는 노란 톱니 별과 양옆 소리 물결 (글자 없음).
 * 기준점: 별의 가운데 (0, 0). open=1에서 별 지름 약 55px, 물결까지 폭 약 100px, 높이 약 60px. open 0.4부터 물결이 붙는다.
 */
export const ClickChip: React.FC<{
  /** 조각마다 다른 값. 톱니 수, 길이, 기울기, 크기가 조금씩 달라진다 */
  seed?: string;
  /** 펼쳐진 정도 0..1. 0 접힌 작은 알맹이, 0.5 톱니가 반쯤, 1 다 펴지고 물결까지 */
  open?: number;
  /** 소리 물결 조각을 보일지 (무더기 안에서는 끈다) */
  waves?: boolean;
}> = ({seed = 'click', open = 1, waves = true}) => {
  const u = Math.max(0, Math.min(1, open));
  const n = 7 + Math.floor(rnd(seed + 'n') * 2);
  const rot = rnd(seed + 'r') * Math.PI;
  const k = 0.9 + 0.2 * rnd(seed + 's');
  const r0 = CLICK_R * 0.58 * k * (0.75 + 0.25 * u);
  const r1 = r0 + (CLICK_R * k - r0) * u + CLICK_R * 0.42 * k * u;
  const body = burst(r0, r1 * 0.86, n, rot, seed);
  const back = burst(r0 + 3.5, r1 * 0.86 + 4.5, n, rot, seed);
  const w = Math.max(0, (u - 0.4) / 0.6);
  const tilt = (rnd(seed + 't') - 0.5) * 0.35;
  return (
    <g>
      {waves && w > 0
        ? [0, 1].map((side) =>
            [0, 1].map((ring) => {
              const mid = side ? Math.PI : 0;
              const span = (0.5 - ring * 0.08) * (0.45 + 0.55 * w);
              const rr = CLICK_R * k * (1.45 + ring * 0.55) * (0.6 + 0.4 * w);
              const pts = band(rr, 7, mid + tilt - span, mid + tilt + span);
              const back2 = band(rr, 11, mid + tilt - span - 0.05, mid + tilt + span + 0.05);
              const sd = seed + 'w' + side + ring;
              return (
                <g key={`${side}${ring}`} filter="url(#sh1)">
                  <path d={roughPoly(back2, sd + 'b', 0.4)} fill={C.ink} />
                  <path d={roughPoly(pts, sd, 0.35)} fill={C.yellow} />
                </g>
              );
            }),
          )
        : null}
      <g filter="url(#sh1)">
        <path d={roughPoly(back, seed + 'bk', 0.5)} fill={C.ink} />
        <path d={roughPoly(body, seed + 'y', 0.45)} fill={C.yellow} />
      </g>
    </g>
  );
};

// 쌓이는 순서 (가로 칸, 줄). 순서가 고정이라 개수가 늘어도 이미 놓인 조각은 움직이지 않는다
const ORDER: Pt[] = [
  [0, 0], [-1, 0], [1, 0], [-0.5, 1], [0.5, 1], [0, 2], [-2, 0], [2, 0], [-1.5, 1], [1.5, 1],
  [-1, 2], [1, 2], [-0.5, 3], [0.5, 3], [0, 4], [-3, 0], [3, 0], [-2.5, 1], [2.5, 1], [-2, 2],
];

/**
 * n번째 조각(1부터)이 무더기 안에 놓이는 자리 (기준점 기준). 개수와 상관없이 늘 같다.
 * count가 n-1에서 n으로 오를 때 새 조각이 바로 이 자리에 생긴다. 날아오는 조각은 clickPileTop(count + 1)을 향하면 된다.
 */
export const clickPileTop = (n: number): Pt => {
  const k = Math.max(1, Math.min(ORDER.length, Math.round(n))) - 1;
  const [cx, row] = ORDER[k];
  return [cx * CLICK_R * 1.55, -CLICK_R * 0.9 - row * CLICK_R * 1.25];
};

/**
 * 딸깍 조각이 쌓인 작은 무더기 (물결은 떼고 별만 겹쳐 쌓는다).
 * 기준점: 무더기 바닥 가운데 (0, 0). 조각 하나 약 55px, 3개면 폭 약 120px, 10개면 폭 약 190 높이 약 140px, 20개면 폭 약 260 높이 약 170px.
 * count를 하나씩 올려도 이미 놓인 조각은 제자리에 있고 새 조각만 clickPileTop(count) 자리에 더해진다.
 */
export const ClickPile: React.FC<{
  /** 조각 수 0..20 (20을 넘으면 20개) */
  count: number;
  /** 무더기마다 다른 값 */
  seed?: string;
}> = ({count, seed = 'pile'}) => {
  const n = Math.max(0, Math.min(20, Math.round(count)));
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const sd = seed + i;
        const [x, y] = clickPileTop(i + 1);
        const r = (rnd(sd + 'a') - 0.5) * 50;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
            <ClickChip seed={sd} waves={false} />
          </g>
        );
      })}
    </g>
  );
};
