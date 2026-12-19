import React from 'react';
import {roughPoly, type Pt} from '../engine/rough';
import {jit, rnd, useT} from '../engine/stop';
import {C} from '../tokens';

// 파쇄기에서 나온 같은 폭의 긴 세로 띠. ShredStrips는 띠 묶음(한 줌, 더미), Shredded는 장면이 준 문서를 같은 폭의 띠로 자른 것.

/** 파쇄 띠 한 가닥의 폭 (화면 px). ShredStrips와 Shredded가 같은 폭을 쓴다 */
export const STRIP_W = 20;

/** 문서 폭 w를 몇 가닥으로 자르는지 (Shredded와 같은 계산). 띠의 실제 폭은 w / shredCount(w) */
export const shredCount = (w: number) => Math.max(1, Math.round(w / STRIP_W));

/** Shredded에서 i번째 띠의 가운데 x (문서 가운데 기준). y는 0 */
export const stripX = (i: number, w: number) => {
  const n = shredCount(w);
  return -w / 2 + (i + 0.5) * (w / n);
};

/** 한 줌(kind="handful")에서 손이 쥐는 자리 (기준점 기준) */
export const SHRED_GRIP = {x: 0, y: -84};

/** 더미(kind="pile")의 대략 높이 (삐져나온 띠 끝까지): 폭 w일 때 */
export const pileHeight = (w: number) => Math.round(w * 0.4);

const f1 = (n: number) => Math.round(n * 10) / 10;

/** 띠의 중심선: 끝으로 갈수록 더 말린다 (9점) */
const centerline = (p0: Pt, ang: number, len: number, bend: number) => {
  const N = 8;
  const mid: {p: Pt; a: number}[] = [];
  let [x, y] = p0;
  let a = ang;
  const ds = len / N;
  for (let k = 0; k <= N; k++) {
    mid.push({p: [x, y], a});
    a += (bend * ds * (0.4 + (1.2 * k) / N)) / len;
    x += Math.cos(a) * ds;
    y += Math.sin(a) * ds;
  }
  return mid;
};

/** 굽은 띠 한 가닥: 중심선을 따라 폭 STRIP_W의 조각. 인쇄 자국은 띠를 가로지르는 짧은 막대 */
const Strip: React.FC<{p0: Pt; ang: number; len: number; bend: number; seed: string; fill: string; mark: string; accent?: string}> = ({
  p0,
  ang,
  len,
  bend,
  seed,
  fill,
  mark,
  accent,
}) => {
  const N = 8;
  const hw = STRIP_W / 2;
  const mid = centerline(p0, ang, len, bend);
  const side = (s: number): Pt[] => mid.map(({p, a}) => [p[0] - Math.sin(a) * hw * s, p[1] + Math.cos(a) * hw * s]);
  const outline = [...side(1), ...side(-1).reverse()];
  // 인쇄 자국: 줄 간격마다 띠를 가로지르는 막대, 군데군데 빈 줄
  const marks: React.ReactNode[] = [];
  const gap = 13;
  for (let k = 1; k < len / gap - 1; k++) {
    if (rnd(seed + 'm' + k) < 0.3) continue;
    const u = (k * gap) / len;
    const fi = Math.min(N - 1, Math.floor(u * N));
    const t = u * N - fi;
    const A = mid[fi];
    const B = mid[fi + 1];
    const cx = A.p[0] + (B.p[0] - A.p[0]) * t;
    const cy = A.p[1] + (B.p[1] - A.p[1]) * t;
    const ca = A.a + (B.a - A.a) * t;
    const l0 = -hw * 0.75 + rnd(seed + 'a' + k) * 3;
    const l1 = hw * (0.2 + rnd(seed + 'b' + k) * 0.55);
    const nx = -Math.sin(ca);
    const ny = Math.cos(ca);
    marks.push(
      <line
        key={k}
        x1={f1(cx + nx * l0)}
        y1={f1(cy + ny * l0)}
        x2={f1(cx + nx * l1)}
        y2={f1(cy + ny * l1)}
        stroke={mark}
        strokeWidth={3}
        strokeLinecap="butt"
      />,
    );
  }
  // 색 있는 칸 (도장, 사진, 표의 한 토막)
  let patch: React.ReactNode = null;
  if (accent) {
    const u0 = 0.25 + rnd(seed + 'pu') * 0.4;
    const i0 = Math.floor(u0 * N);
    const pts = [...side(0.95).slice(i0, i0 + 2), ...side(-0.95).slice(i0, i0 + 2).reverse()];
    patch = <path d={roughPoly(pts, seed + 'patch', 0.3, 30)} fill={accent} />;
  }
  return (
    <g>
      <path d={roughPoly(outline, seed, 0.45, 18)} fill={fill} stroke={C.grayLight} strokeWidth={0} />
      {patch}
      {marks}
    </g>
  );
};

type StripSpec = {p0: Pt; ang: number; len: number; bend: number; seed: string; fill: string; mark: string; accent?: string; layer: number};

const PAPERS = [C.white, C.white, C.paper, C.white, C.cream];
const ACCENTS = [C.blue, C.red, C.mustard, C.blueLight];

const paperOf = (key: string, accentRate: number): Pick<StripSpec, 'fill' | 'mark' | 'accent'> => {
  const fill = PAPERS[Math.floor(rnd(key + 'f') * PAPERS.length)];
  const mark = rnd(key + 'mk') < 0.75 ? C.gray : C.grayDark;
  const accent = rnd(key + 'ac') < accentRate ? ACCENTS[Math.floor(rnd(key + 'ak') * ACCENTS.length)] : undefined;
  return {fill, mark, accent};
};

const deg = Math.PI / 180;

const handful = (seed: string): StripSpec[] => {
  const out: StripSpec[] = [];
  const n = 11;
  for (let i = 0; i < n; i++) {
    const k = seed + 'h' + i;
    const u = i / (n - 1) - 0.5;
    const ang = 90 * deg + u * 68 * deg + (rnd(k + 'a') - 0.5) * 8 * deg;
    // 쥔 자리 위로 짧은 꼬리가 조금 삐져나온다
    const start: Pt = [SHRED_GRIP.x + u * 18 - Math.cos(ang) * 14, SHRED_GRIP.y - 10 - rnd(k + 's') * 12];
    out.push({
      p0: start,
      ang,
      len: 170 + rnd(k + 'l') * 30,
      bend: (u >= 0 ? -1 : 1) * (0.25 + rnd(k + 'b') * 0.5) + (rnd(k + 'w') - 0.5) * 0.3,
      seed: k,
      layer: i % 2,
      ...paperOf(k, 0.14),
    });
  }
  // 앞뒤가 섞이게: 가운데 가닥을 맨 앞으로
  return out.sort((a, b) => Math.abs(b.ang - 90 * deg) - Math.abs(a.ang - 90 * deg) + (b.layer - a.layer) * 0.01);
};

const pile = (seed: string, w: number): StripSpec[] => {
  const H = Math.round(w * 0.3);
  const out: StripSpec[] = [];
  const layers = 5;
  const per = Math.round((w * H) / 3600);
  for (let L = 0; L < layers; L++) {
    // 위층일수록 더미의 안쪽, 위쪽에 놓인다
    const shrink = 1 - L * 0.12;
    const cnt = Math.round(per * (1 - L * 0.13));
    for (let i = 0; i < cnt; i++) {
      const k = `${seed}p${L}-${i}`;
      const ux = (rnd(k + 'x') * 2 - 1) * shrink;
      const top = Math.sqrt(Math.max(0, 1 - ux * ux)); // 둔덕 윤곽 (반타원)
      const uy = rnd(k + 'y') * top * shrink;
      const cx = (ux * w) / 2;
      const cy = -uy * H * 0.95;
      const len = 200 + rnd(k + "l") * 170;
      const ang = (rnd(k + 'a') - 0.5) * 300 * deg + (L === 0 ? 0 : 0);
      const flat = L === 0 ? 0.35 : 0.65; // 바닥층은 눕는다
      const a = Math.atan2(Math.sin(ang) * flat, Math.cos(ang));
      const bend = (rnd(k + "b") - 0.5) * 3.2;
      // 띠의 가운데가 (cx, cy)에 오도록 시작점
      const p0: Pt = [cx - (Math.cos(a) * len) / 2, cy - (Math.sin(a) * len) / 2];
      // 바닥 아래로 내려가지 않게
      const pts = centerline(p0, a, len, bend).map((q) => q.p);
      const lowest = Math.max(...pts.map((q) => q[1])) + STRIP_W * 0.5;
      if (lowest > 0) p0[1] -= lowest;
      // 옆으로 너무 삐져나오지 않게
      const side = Math.max(...pts.map((q) => Math.abs(q[0]))) - w * 0.52;
      if (side > 0) p0[0] -= Math.sign(cx) * side;
      out.push({p0, ang: a, len, bend, seed: k, layer: L, ...paperOf(k, 0.1)});
    }
  }
  return out;
};

/**
 * 파쇄기에서 나온 같은 폭(STRIP_W)의 긴 종이 띠 묶음: 손에 쥔 한 줌, 바닥이나 책상 위의 더미.
 * 기준점: handful은 묶음 가운데 (0, 0), 높이 약 200px, 손이 쥐는 자리는 SHRED_GRIP. pile은 바닥 가운데 (0, 0), 폭 w, 높이 pileHeight(w).
 */
export const ShredStrips: React.FC<{
  /** handful 손에 쥔 한 줌 (늘어진 띠 11가닥), pile 바닥에 쌓인 더미 */
  kind?: 'handful' | 'pile';
  /** pile의 폭 (px, 400~1100). handful은 무시 */
  w?: number;
  /** 도형 seed. 같은 seed면 늘 같은 모양 */
  seed?: string;
  /** 층마다 따로 떨리는 정도 (0 고정, 0.3~1). 묶음 전체의 떨림은 장면의 Cut이 준다 */
  boil?: number;
}> = ({kind = 'handful', w = 900, seed = 'shred', boil = 0}) => {
  const {idx} = useT();
  const specs = kind === 'pile' ? pile(seed, w) : handful(seed);
  const layers = Math.max(...specs.map((s) => s.layer)) + 1;
  const H = Math.round(w * 0.3);
  return (
    <g>
      {kind === 'pile' && (
        // 더미 속 그늘: 띠 사이로 보이는 안쪽
        <path
          d={roughPoly(
            Array.from({length: 15}, (_, i): Pt => {
              const th = Math.PI * (i / 14);
              return [Math.cos(th) * w * 0.47, -Math.sin(th) * H * 0.82];
            }),
            seed + 'core',
            1,
            24,
          )}
          fill={C.grayLight}
        />
      )}
      {Array.from({length: layers}, (_, L) => (
        <g
          key={L}
          filter={L === 0 && kind === 'pile' ? undefined : 'url(#sh1)'}
          transform={boil ? `translate(${f1(jit(seed + 'L' + L + 'x', idx, boil))} ${f1(jit(seed + 'L' + L + 'y', idx, boil))})` : undefined}
        >
          {specs
            .filter((s) => s.layer === L)
            .map((s) => (
              <Strip key={s.seed} {...s} />
            ))}
        </g>
      ))}
    </g>
  );
};

/** Shredded 띠 하나의 오프셋: 원래 자리에서 x, y만큼 옮기고 띠 가운데를 축으로 r도 돌린다 */
export type StripOffset = {
  x?: number;
  y?: number;
  r?: number;
  /** 그림자 높이 0 붙음, 1 떠 있음, 2 더 떠 있음. 생략하면 옮겨졌거나 투명하면 1, 제자리면 0 (제자리 띠는 이음매 없이 한 장으로 보인다) */
  z?: 0 | 1 | 2;
  /** 0이면 그리지 않는다 (기본 1) */
  o?: number;
};

/**
 * 장면이 준 문서 한 장을 STRIP_W 안팎 폭의 세로 띠 shredCount(w)가닥으로 잘라 그리는 래퍼. 띠마다 오프셋을 주면 흩어진 더미 ↔ 맞춰진 문서를 오간다.
 * 기준점: 문서 가운데 (0, 0), 크기 w×h. 띠 i의 원래 가운데는 (stripX(i, w), 0). 모든 오프셋이 0이면 원래 문서와 같다.
 */
export const Shredded: React.FC<{
  /** 문서 폭 (px) */
  w: number;
  /** 문서 높이 (px) */
  h: number;
  /** 띠마다의 오프셋. 배열(띠 번호 순, 모자라면 0) 또는 (i, n) => 오프셋. 생략하면 모두 제자리 */
  offsets?: StripOffset[] | ((i: number, n: number) => StripOffset);
  /** 옮겨진 띠끼리 그리는 순서 (띠 번호 배열, 뒤에 있을수록 위). 생략하면 번호 순. 제자리 띠는 늘 맨 아래에 한 장으로 그린다 */
  order?: number[];
  /** 화면에서 겹치지 않는 id (clipPath용). 같은 화면의 Shredded마다 다르게 */
  uid: string;
  /** 자른 선의 흔들림 seed */
  seed?: string;
  /** 옮겨진 띠가 따로 떨리는 정도 (0 고정, 0.3~1). 제자리 띠는 떨지 않는다 */
  boil?: number;
  /** 문서. 왼쪽 위가 (0, 0)이고 오른쪽 아래가 (w, h)인 좌표로 그린다 (가장자리 12px 밖까지 보인다) */
  children: React.ReactNode;
}> = ({w, h, offsets, order, uid, seed = 'doc', boil = 0, children}) => {
  const {idx} = useT();
  const n = shredCount(w);
  const sw = w / n;
  const m = 12;
  const id = uid.replace(/[^a-zA-Z0-9_-]/g, '_');
  const ROWS = 10;
  // 자른 선: 이웃한 두 띠가 같은 선을 나눠 쓴다 (제자리면 틈 없이 맞물린다)
  const cutLine = (j: number): Pt[] => {
    if (j === 0) return [[-w / 2 - m, -h / 2 - m], [-w / 2 - m, h / 2 + m]];
    if (j === n) return [[w / 2 + m, -h / 2 - m], [w / 2 + m, h / 2 + m]];
    const x0 = -w / 2 + j * sw;
    return Array.from({length: ROWS + 1}, (_, k): Pt => [x0 + (rnd(`${seed}c${j}-${k}`) - 0.5) * 1.4, -h / 2 - m + ((h + 2 * m) * k) / ROWS]);
  };
  const lines = Array.from({length: n + 1}, (_, j) => cutLine(j));
  const off = (i: number): StripOffset => (typeof offsets === 'function' ? offsets(i, n) : offsets?.[i]) ?? {};
  const seq = order ?? Array.from({length: n}, (_, i) => i);
  const stripPath = (i: number, over: number) => {
    // 오른쪽 선을 over px 넘겨 이웃과 겹치게 (이음매 방지)
    const R = lines[i + 1].map(([x, y]): Pt => [x + (i < n - 1 ? over : 0), y]);
    const pts = [...lines[i], ...R.reverse()];
    return 'M' + pts.map((p) => `${f1(p[0])},${f1(p[1])}`).join('L') + 'Z';
  };
  const isHome = (o: StripOffset) => !(o.x || o.y || o.r) && (o.o ?? 1) >= 0.999 && !o.z;
  // 제자리 띠는 한 장으로 그린다 (띠마다 따로 그리면 이음매가 비친다)
  const home = seq.filter((i) => isHome(off(i)));
  const away = seq.filter((i) => !isHome(off(i)));
  const doc = <g transform={`translate(${-w / 2} ${-h / 2})`}>{children}</g>;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-home`}>
          <path d={home.map((i) => stripPath(i, home.includes(i + 1) ? 2 : 0)).join(' ')} />
        </clipPath>
        {away.map((i) => (
          <clipPath key={i} id={`${id}-s${i}`}>
            <path d={stripPath(i, 0)} />
          </clipPath>
        ))}
      </defs>
      {home.length > 0 && <g clipPath={`url(#${id}-home)`}>{doc}</g>}
      {away.map((i) => {
        const o = off(i);
        if ((o.o ?? 1) <= 0.001) return null;
        const z = o.z ?? 1;
        const b = boil;
        const cx = stripX(i, w);
        const x = (o.x ?? 0) + (b ? jit(`${seed}s${i}x`, idx, b) : 0);
        const y = (o.y ?? 0) + (b ? jit(`${seed}s${i}y`, idx, b) : 0);
        const r = (o.r ?? 0) + (b ? jit(`${seed}s${i}r`, idx, b * 0.6) : 0);
        return (
          <g key={i} filter={z > 0 ? `url(#sh${z})` : undefined}>
            <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(r)} ${f1(cx)} 0)`} opacity={(o.o ?? 1) < 1 ? o.o : undefined}>
              <g clipPath={`url(#${id}-s${i})`}>{doc}</g>
            </g>
          </g>
        );
      })}
    </g>
  );
};
