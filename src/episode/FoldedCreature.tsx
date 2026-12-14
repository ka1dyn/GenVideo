import React, {useId} from 'react';
import {roughPoly, type Pt} from '../engine/rough';
import {rnd} from '../engine/stop';
import {C, LINE} from '../tokens';

/** FoldedCreature를 다 편 종이의 크기(px)와 칸 하나의 높이 */
export const FOLDED_SIZE = {w: 560, h: 720, panelH: 180} as const;

const {w: W, h: H, panelH: PH} = FOLDED_SIZE;
const N = 4;
/** 칸 윗변의 y */
const topOf = (j: number) => -H / 2 + PH * j;
/** 접힌 자리 너머로 넘어가는 선 끝의 길이 */
const TAIL = 34;
/** draw에서 윤곽선이 끝나고 색칠이 시작되는 때 */
const INK_END = 0.6;

/**
 * FoldedCreature의 칸 4개 (위에서부터). 모두 FoldedCreature 기준 좌표이고, 다 편 종이에서의 자리다.
 * rect: 칸의 사각형 [x, y, 폭, 높이]. ends: 이 칸에서 아랫칸으로 넘어가는 선이 접힌 자리(칸 아랫변)를 지나는 점, 왼쪽부터.
 * 0번 [-48, -180] [48, -180] / 1번 [-72, 0] [72, 0] / 2번 [-124, 180] [-80, 180] [80, 180] [124, 180] / 3번 없음.
 */
export const FOLDED_PANELS: readonly {rect: readonly [number, number, number, number]; ends: readonly Pt[]}[] = [
  {rect: [-280, -360, 560, 180], ends: [[-48, -180], [48, -180]]},
  {rect: [-280, -180, 560, 180], ends: [[-72, 0], [72, 0]]},
  {rect: [-280, 0, 560, 180], ends: [[-124, 180], [-80, 180], [80, 180], [124, 180]]},
  {rect: [-280, 180, 560, 180], ends: []},
];

// ---- 점으로 다루는 도형 (칸마다 자르고, 접힌 각도대로 눕히기 위해) ----

/** 점들을 지나는 매끄러운 곡선을 잘게 나눈 점 */
const curve = (pts: Pt[], closed = false): Pt[] => {
  const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const out: Pt[] = [];
  const K = 12;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < K; k++) {
      const u = k / K;
      const f = (q: 0 | 1) =>
        0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(closed ? pts[0] : pts[n - 1]);
  return out;
};

const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [-x, y]);

/** 손으로 그은 떨림. 접힌 자리에서는 0이라 칸끼리 늘 맞물린다 */
const hand = (pts: Pt[], seed: string, amp = 1.3): Pt[] =>
  pts.map(([x, y], i) => {
    const k = Math.floor(i / 6);
    const u = (i % 6) / 6;
    const n = (q: string) => (rnd(`${seed}${q}${k}`) * (1 - u) + rnd(`${seed}${q}${k + 1}`) * u - 0.5) * 2 * amp;
    const fold = Math.min(...[1, 2, 3].map((j) => Math.abs(y - topOf(j))));
    const m = Math.min(1, fold / 24);
    return [x + n('x') * m, y + n('y') * m];
  });

const inside = ([x, y]: Pt, poly: Pt[]) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

/** 앞 조각에 가려지는 부분을 지운 선들 */
const behind = (pts: Pt[], ...fronts: Pt[][]): Pt[][] => {
  const out: Pt[][] = [];
  let cur: Pt[] = [];
  for (const p of pts) {
    if (fronts.some((f) => inside(p, f))) {
      if (cur.length > 1) out.push(cur);
      cur = [];
    } else cur.push(p);
  }
  if (cur.length > 1) out.push(cur);
  return out;
};

/** 선을 y0..y1 띠 안에 드는 조각으로 자른다 */
const within = (pts: Pt[], y0: number, y1: number): Pt[][] => {
  const out: Pt[][] = [];
  let cur: Pt[] = [];
  const ok = (p: Pt) => p[1] >= y0 && p[1] <= y1;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[i - 1];
    if (q && ok(q) !== ok(p)) {
      const o = ok(p) ? q : p;
      const ey = o[1] < y0 ? y0 : y1;
      const u = (ey - q[1]) / (p[1] - q[1]);
      const e: Pt = [q[0] + (p[0] - q[0]) * u, ey];
      cur.push(e);
      if (!ok(p)) {
        if (cur.length > 1) out.push(cur);
        cur = [];
      }
    }
    if (ok(p)) cur.push(p);
  }
  if (cur.length > 1) out.push(cur);
  return out;
};

/** 닫힌 도형을 y0..y1 띠로 자른다 */
const band = (poly: Pt[], y0: number, y1: number): Pt[] => {
  const cut = (pts: Pt[], y: number, keep: 1 | -1): Pt[] => {
    const out: Pt[] = [];
    pts.forEach((p, i) => {
      const q = pts[(i + pts.length - 1) % pts.length];
      const a = (q[1] - y) * keep >= 0;
      const b = (p[1] - y) * keep >= 0;
      if (a !== b) out.push([q[0] + ((p[0] - q[0]) * (y - q[1])) / (p[1] - q[1]), y]);
      if (b) out.push(p);
    });
    return out;
  };
  return cut(cut(poly, y0, 1), y1, -1);
};

const lengthOf = (pts: Pt[]) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);

/** 선을 앞에서부터 len만큼만 */
const upTo = (pts: Pt[], len: number): Pt[] => {
  const out: Pt[] = [pts[0]];
  let left = len;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d >= left) {
      const u = d ? left / d : 0;
      out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
      return out;
    }
    left -= d;
    out.push(b);
  }
  return out;
};

const dOf = (pts: Pt[]) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L');

// ---- 동물 (오른쪽 반을 그리고 뒤집는다) ----

/** 몸 윤곽 한쪽: 턱 밑에서 발까지 한 번에 이어진다. FOLDED_PANELS의 ends를 지난다 */
const SIDE: Pt[] = [
  [47, -226], [48, -180], [50, -130], [55, -72], [62, -30], [72, 0], [90, 32], [108, 76], [119, 128], [124, 180],
  [146, 204], [174, 232], [180, 266], [160, 294], [134, 306],
  [172, 304], [214, 296], [228, 308], [208, 322], [222, 336], [206, 347], [176, 338], [152, 349], [132, 342], [108, 324], [70, 314], [0, 314],
];
const BELLY: Pt[] = [[0, 32], [44, 46], [70, 92], [80, 180], [68, 238], [36, 274], [0, 282], [-36, 274], [-68, 238], [-80, 180], [-70, 92], [-44, 46]];
const FLIPPER: Pt[] = [[92, 36], [140, 26], [190, 22], [222, 34], [216, 56], [178, 80], [140, 100], [114, 104]];
const THIGH: Pt[] = [[112, 216], [98, 244], [102, 276], [126, 302]];
const HEAD: Pt[] = [[0, -347], [52, -335], [84, -298], [84, -252], [56, -216], [0, -202], [-56, -216], [-84, -252], [-84, -298], [-52, -335]];
const EAR: Pt[] = [[56, -316], [104, -344], [172, -347], [220, -312], [222, -258], [186, -214], [132, -206], [78, -236]];
const EAR_IN: Pt[] = [[90, -302], [128, -322], [172, -322], [196, -296], [194, -258], [168, -232], [130, -230], [92, -250]];
/** 코의 가운데 선 [x, y, 반폭] */
const TRUNK: [number, number, number][] = [[0, -276, 18], [0, -252, 17], [5, -231, 15], [22, -218, 14], [42, -223, 12], [50, -241, 11]];
const MANE: Pt[] = [[-49, -170], [-68, -160], [-52, -146], [-70, -130], [-53, -116], [-72, -100], [-55, -86], [-75, -68], [-58, -54], [-79, -34], [-64, -22]];
const PATCHES: Pt[][] = [
  [[-38, -168], [-8, -172], [-4, -146], [-26, -134], [-42, -146]],
  [[10, -164], [40, -170], [42, -136], [16, -132]],
  [[-18, -124], [8, -120], [12, -94], [-12, -86], [-28, -104]],
  [[26, -116], [46, -120], [48, -84], [26, -88]],
  [[-46, -120], [-36, -116], [-32, -88], [-46, -78]],
  [[-38, -70], [-12, -72], [-6, -44], [-28, -34], [-46, -46]],
  [[6, -76], [38, -72], [42, -42], [14, -36]],
  [[-58, -22], [-30, -22], [-20, -6], [-36, -4], [-62, -4]],
  [[-8, -24], [24, -24], [30, -5], [-10, -5]],
  [[46, -26], [58, -22], [64, -5], [44, -5]],
];

type Ink = {pts: Pt[]; w: number; color: string; /** 그려지는 칸 (선 끝은 아랫칸) */ on: number; tail?: boolean; len: number};
type Fill = {pts: Pt[]; color: string; o?: number};
type Panel = {inks: Ink[]; total: number; fills: Fill[]; scribble: Pt[]; scribbleLen: number};

const build = (seed: string): Panel[] => {
  const h = (pts: Pt[], k: string) => hand(pts, seed + k);
  const sideL = h(curve(mirror(SIDE)), 'L');
  const sideR = h(curve(SIDE), 'R');
  const head = h(curve(HEAD, true), 'head');
  const earR = h(curve(EAR, true), 'earR');
  const earL = h(curve(mirror(EAR), true), 'earL');
  const belly = h(curve(BELLY, true), 'belly');
  const flipR = h(curve(FLIPPER), 'flipR');
  const flipL = h(curve(mirror(FLIPPER)), 'flipL');
  const mane = h(curve(MANE), 'mane');
  const edge = (s: 1 | -1): Pt[] =>
    TRUNK.map(([x, y, w], i) => {
      const a = TRUNK[Math.max(0, i - 1)];
      const b = TRUNK[Math.min(TRUNK.length - 1, i + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [x - (s * w * (b[1] - a[1])) / l, y + (s * w * (b[0] - a[0])) / l];
    });
  const trunk = h(curve([...edge(1), [55, -252], ...edge(-1).reverse()]), 'trunk');
  const body: Pt[] = [...sideL, ...[...sideR].reverse()];

  const line = (pts: Pt[], on: number, w: number = LINE.marker, color: string = C.ink): Ink => ({pts, w, color, on, len: lengthOf(pts)});
  const dot = (x: number, y: number, w: number, color: string, on: number) => line([[x, y], [x, y + 1.5]], on, w, color);
  /** 여러 칸에 걸친 선에서 이 칸의 몫. 접힌 자리를 지나면 선 끝이 아랫칸으로 조금 넘어간다 */
  const through = (pts: Pt[], j: number): Ink[] => {
    const [y0, y1] = [topOf(j), topOf(j + 1)];
    return [
      ...within(pts, y0, y1).map((p) => line(p, j)),
      ...(j < N - 1 ? within(pts, y1, y1 + TAIL).map((p) => ({...line(p, j + 1), tail: true})) : []),
    ];
  };
  const bodyInks = (j: number) => [sideL, sideR].flatMap((s) => behind(s, head, trunk).flatMap((p) => through(p, j)));
  const bodyFill = (j: number, color: string): Fill => ({pts: band(body, topOf(j), topOf(j + 1)), color});
  const bellyFill = (j: number, color: string): Fill => ({pts: band(belly, topOf(j), topOf(j + 1)), color});

  const parts: {inks: Ink[]; fills: Fill[]}[] = [
    {
      inks: [
        ...behind(head, trunk).map((p) => line(p, 0)),
        line(trunk, 0),
        dot(-44, -280, 19, C.ink, 0),
        dot(44, -280, 19, C.ink, 0),
        dot(-47, -284, 6, C.white, 0),
        dot(41, -284, 6, C.white, 0),
        ...behind(earL, head).map((p) => line(p, 0)),
        ...behind(earR, head).map((p) => line(p, 0)),
        ...bodyInks(0),
      ],
      fills: [
        bodyFill(0, C.blueLight),
        {pts: earL, color: C.blueLight},
        {pts: earR, color: C.blueLight},
        ...[curve(mirror(EAR_IN), true), curve(EAR_IN, true)].flatMap((pts) => [{pts, color: C.white}, {pts, color: C.blush, o: 0.42}]),
        {pts: head, color: C.blueLight},
        {pts: trunk, color: C.blueLight},
      ],
    },
    {
      inks: [...bodyInks(1), line(mane, 1)],
      fills: [{pts: mane, color: C.kraftDark}, bodyFill(1, C.yellowSoft), ...PATCHES.map((p) => ({pts: p, color: C.orange}))],
    },
    {
      inks: [...bodyInks(2), line(flipL, 2), line(flipR, 2), ...through(belly, 2)],
      fills: [{pts: flipL, color: C.navy}, {pts: flipR, color: C.navy}, bodyFill(2, C.navy), bellyFill(2, C.white)],
    },
    {
      inks: [...bodyInks(3), ...through(belly, 3), line(h(curve(mirror(THIGH)), 'thL'), 3), line(h(curve(THIGH), 'thR'), 3)],
      fills: [bodyFill(3, C.green), bellyFill(3, C.greenLight)],
    },
  ];
  return parts.map(({inks, fills}) => {
    const scribble = zigzag(fills.map((f) => f.pts));
    return {inks, fills, total: inks.reduce((s, i) => s + i.len, 0), scribble, scribbleLen: lengthOf(scribble)};
  });
};

const SCRIBBLE_W = 40;

/** 색칠하는 펜의 길: 왼쪽에서 오른쪽으로, 색이 있는 높이만큼만 오르내린다 */
function zigzag(polys: Pt[][]): Pt[] {
  const xs = polys.flat().map((p) => p[0]);
  const out: Pt[] = [];
  for (let x = Math.min(...xs) + 6, k = 0; x < Math.max(...xs) + 12; x += 22, k++) {
    const ys = polys.flatMap((poly) =>
      poly.flatMap((p, i) => {
        const q = poly[(i + 1) % poly.length];
        return p[0] > x !== q[0] > x ? [p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0])] : [];
      }),
    );
    if (ys.length) out.push([x, k % 2 ? Math.max(...ys) : Math.min(...ys)]);
  }
  return out;
}

const cache = new Map<string, Panel[]>();
const panelsOf = (seed: string) => {
  let p = cache.get(seed);
  if (!p) cache.set(seed, (p = build(seed)));
  return p;
};

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const DEFAULT_SEED = 'folded';

/**
 * FoldedCreature에서 panel번 칸을 draw(0..1)만큼 그렸을 때 펜 끝이 닿는 자리 [x, y] (FoldedCreature 기준, 편 칸의 자리).
 * 펜이나 손을 얹을 때 쓴다. 윤곽선을 따라가다가 0.6부터는 색칠하느라 위아래로 크게 오간다. seed는 컴포넌트와 같게 준다.
 */
export const foldedPenAt = (panel: number, draw: number, seed: string = DEFAULT_SEED): Pt => {
  const {inks, total, scribble, scribbleLen} = panelsOf(seed)[panel];
  const p = clamp(draw);
  if (p > INK_END) return upTo(scribble, ((p - INK_END) / (1 - INK_END)) * scribbleLen).slice(-1)[0];
  let left = (p / INK_END) * total;
  for (const i of inks) {
    if (left <= i.len) return upTo(i.pts, left).slice(-1)[0];
    left -= i.len;
  }
  return scribble[0];
};

/** 칸마다의 값 4개, 또는 위 칸부터 차례로 채우는 수 0..4 */
export type PerPanel = number | readonly [number, number, number, number];
const spread = (v: PerPanel): number[] => [0, 1, 2, 3].map((j) => clamp(typeof v === 'number' ? v - j : v[j]));

/** 접어 넘기는 중인 칸의 들린 쪽이 넓어 보이는 정도 */
const LIFT = 0.06;
/** 뒤로 접힌 종이가 한 겹마다 비어져 나온 폭 */
const PEEK = 6;

/**
 * 네 칸으로 접은 종이에 칸마다 이어 그린 마커 그림. 다 펴면 세상에 없는 동물이다 (코끼리 머리, 기린 목, 펭귄 몸, 개구리 다리).
 * 기준점: 다 편 종이의 가운데 (0, 0). 폭 560(x -280..280), 높이 720(y -360..360), 칸 높이 180. 위에서 내려다본 종이다.
 * 편 칸은 늘 다 편 종이에서의 자리(FOLDED_PANELS)에 있다. 첫 칸만 펴져 있으면 y -360..-180에만 그려지므로, 화면 가운데에 두려면 카메라나 Cut을 그 칸에 맞춘다.
 * 접힌 칸은 종이 뒤로 들어가 안 보이고 가장자리에 겹만 6px씩 보인다.
 * 첫 칸 그리기: draw={[p, 0, 0, 0]} unfold={1}. 다음 칸으로: unfold를 [1, 0→1, 0, 0] 한 뒤 [1→0, 1, 0, 0]. 마지막 칸까지 그린 뒤 전부 펴기: unfold={[v, v, v, 1]}, v 0→1 (펴는 동안 위쪽이 최대 18% 넓어 보인다). 완성: draw={4} unfold={4}.
 * 이어지는 선의 자리는 FOLDED_PANELS[칸].ends, 펜 끝은 foldedPenAt(칸, draw).
 */
export const FoldedCreature: React.FC<{
  /** 칸마다 그려진 정도 [0..1 네 개], 또는 위 칸부터 차례로 채우는 수 0..4. 한 칸 안에서 0..0.6 윤곽선, 0.6..1 색칠. 기본 4 (완성) */
  draw?: PerPanel;
  /** 칸마다 펴진 정도 [0..1 네 개], 또는 위 칸부터 차례로 펴는 수 0..4. 0 뒤로 접혀 안 보임, 1 다 펴짐. 적어도 한 칸은 1이어야 한다 (그 칸이 제자리에 남고 나머지가 거기서 펼쳐진다). 기본 4 */
  unfold?: PerPanel;
  /** 접힌 자리를 넘어 아랫칸 위쪽에 34px 나온 선 끝을 보일지. 윗칸의 선이 다 그어진 뒤, 아랫칸이 펴져 있어야 보인다. 기본 true */
  tails?: boolean;
  /** 종이 가장자리와 선의 떨림을 정하는 고정 문자열. 여러 장이면 다르게 */
  seed?: string;
}> = ({draw = 4, unfold = 4, tails = true, seed = DEFAULT_SEED}) => {
  const uid = 'fold' + useId().replace(/\W/g, '');
  const panels = panelsOf(seed);
  const p = spread(draw);
  const u = spread(unfold);
  const base = u.indexOf(Math.max(...u));

  // 칸마다 눈에 보이는 윗변과 아랫변 (y와 폭의 배율)
  type Edge = {y: number; f: number};
  const top: Edge[] = [];
  const bot: Edge[] = [];
  top[base] = {y: topOf(base), f: 1};
  bot[base] = {y: topOf(base + 1), f: 1};
  const tall = (j: number) => PH * Math.sin((u[j] * Math.PI) / 2);
  const wide = (j: number) => LIFT * Math.sin(u[j] * Math.PI);
  for (let j = base + 1; j < N; j++) {
    top[j] = bot[j - 1];
    bot[j] = {y: top[j].y + tall(j), f: top[j].f + wide(j)};
  }
  for (let j = base - 1; j >= 0; j--) {
    bot[j] = top[j + 1];
    top[j] = {y: bot[j].y - tall(j), f: bot[j].f + wide(j)};
  }
  const place = (j: number) => ([x, y]: Pt): Pt => {
    const v = (y - topOf(j)) / PH;
    return [x * (top[j].f + (bot[j].f - top[j].f) * v), top[j].y + (bot[j].y - top[j].y) * v];
  };
  const quad = (j: number): Pt[] => ([[-W / 2, topOf(j)], [W / 2, topOf(j)], [W / 2, topOf(j + 1)], [-W / 2, topOf(j + 1)]] as Pt[]).map(place(j));
  const open = [0, 1, 2, 3].filter((j) => j === base || u[j] > 0.02);
  const isOpen = (j: number) => open.includes(j);

  // 뒤로 접힌 겹: 종이의 위아래 끝에서 조금씩 비어져 나온다
  const layers = [0, 1, 2, 3]
    .filter((j) => !isOpen(j))
    .map((j) => {
      const down = j > base;
      const k = down ? [0, 1, 2, 3].filter((i) => i > base && i <= j && !isOpen(i)).length : [0, 1, 2, 3].filter((i) => i < base && i >= j && !isOpen(i)).length;
      const e = down ? bot[N - 1] : top[0];
      const s = down ? 1 : -1;
      const x0 = -W / 2 + (down ? 5 : -3) * k;
      const pts: Pt[] = [[x0, e.y + s * PEEK * k], [x0 + W, e.y + s * PEEK * k], [x0 + W, e.y - s * (PH - 20)], [x0, e.y - s * (PH - 20)]];
      return {j, k, d: roughPoly(pts, `${seed}layer${j}`, 1, 40)};
    })
    .sort((a, b) => b.k - a.k);

  return (
    <g>
      <clipPath id={uid + 'paper'}>
        {open.map((j) => (
          <path key={j} d={dOf(quad(j)) + 'Z'} />
        ))}
      </clipPath>
      {layers.map(({j, k, d}) => (
        <path key={j} d={d} fill={k % 2 ? C.cream : C.paper} filter="url(#sh1)" />
      ))}
      <g filter={layers.length ? 'url(#sh1)' : undefined}>
        {open.map((j) => (
          <path key={j} d={roughPoly(quad(j), `${seed}sheet${j}`, 1, 40)} fill={C.white} stroke={C.white} strokeWidth={3} />
        ))}
      </g>
      <g clipPath={`url(#${uid}paper)`}>
        {open.map((j) => {
          const c = (p[j] - INK_END) / (1 - INK_END);
          if (c <= 0) return null;
          const {fills, scribble, scribbleLen} = panels[j];
          return (
            <g key={j} mask={c < 1 ? `url(#${uid}m${j})` : undefined}>
              {c < 1 ? (
                <mask id={uid + 'm' + j} maskUnits="userSpaceOnUse" x={-W} y={-H} width={W * 2} height={H * 2}>
                  <path d={dOf(upTo(scribble, c * scribbleLen).map(place(j)))} fill="none" stroke="#fff" strokeWidth={SCRIBBLE_W} strokeLinejoin="round" strokeLinecap="round" />
                </mask>
              ) : null}
              {fills.map((f, i) => (
                <path key={i} d={dOf(f.pts.map(place(j))) + 'Z'} fill={f.color} opacity={f.o} />
              ))}
            </g>
          );
        })}
        {panels.map(({inks, total}, j) => {
          let left = clamp(p[j] / INK_END) * total;
          return inks.map((ink, i) => {
            const len = left;
            left -= ink.len;
            if (len <= 0 || !isOpen(ink.on) || (ink.tail && !tails)) return null;
            return (
              <path key={`${j}-${i}`} d={dOf(upTo(ink.pts, len).map(place(ink.on)))} fill="none" stroke={ink.color} strokeWidth={ink.w} strokeLinecap="round" strokeLinejoin="round" />
            );
          });
        })}
        {open.map((j) => (
          <path key={j} d={dOf(quad(j)) + 'Z'} fill={C.ink} opacity={(j % 2 ? 0.05 : 0) + (j === base ? 0 : 0.22 * Math.cos((u[j] * Math.PI) / 2))} />
        ))}
      </g>
    </g>
  );
};
