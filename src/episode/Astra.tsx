import React from 'react';
import {roughPoly, smoothClosed, smoothOpen, type Pt} from '../engine/rough';
import {rnd} from '../engine/stop';
import {C} from '../tokens';

// 이번 영상의 AI. 외눈 종이 인형: 몸, 큰 눈 하나, 양옆의 나팔 귀, 배 주머니.
// 기하는 키 380px 기준 단위로 적고 size/380배 해서 화면 px로 그린다 (가장자리 흔들림과 선 굵기는 화면 px로 따로 정한다).

const H0 = 380;
const BODY = C.teal;
const EAR = C.mustard;
const EAR_IN = C.ink;
const SEAM = 'rgba(0,0,0,0.16)';

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** 손으로 오린 둥근 조각: 점들을 지나는 곡선 + 화면 px 단위의 작은 흔들림 */
const blob = (pts: Pt[], seed: string, amp: number) =>
  smoothClosed(pts.map(([x, y], i) => [x + (rnd(`${seed}x${i}`) - 0.5) * 2 * amp, y + (rnd(`${seed}y${i}`) - 0.5) * 2 * amp] as Pt));

const ellPts = (cx: number, cy: number, rx: number, ry: number, n: number, a0 = 0): Pt[] =>
  Array.from({length: n}, (_, i) => {
    const a = a0 + (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as Pt;
  });

const rot = ([x, y]: Pt, deg: number, [px, py]: Pt): Pt => {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c];
};

/** 눈꺼풀 값: closed 감음, squint 실눈, open 뜸, wide 크게 뜸 (사이 값도 된다) */
export const LID = {closed: 0, squint: 0.3, open: 1, wide: 1.25} as const;

export type AstraEyeProps = {
  /** 흰자 반지름(px) */
  r: number;
  /** 바라볼 점: 눈 중심 기준 화면 px. 없으면 정면(시청자)을 본다 */
  look?: Pt;
  /** 눈꺼풀 0 감음 · 0.3 실눈 · 1 뜸 · 1.25 크게 뜸 (LID) */
  lid?: number;
  /** 눈꺼풀 색 (몸 색). 기본 Astra의 몸 색 */
  skin?: string;
  seed?: string;
};

/**
 * Astra의 눈 하나 (몸 없이 눈만 크게 쓸 때. Astra 안에서도 이것을 쓴다).
 * 기준점: 눈 중심 (0, 0). 크기: 흰자 반지름 r (화면을 채우는 클로즈업도 된다).
 */
export const AstraEye: React.FC<AstraEyeProps> = ({r, look, lid = 1, skin = BODY, seed = 'astra'}) => {
  const s = `${seed}-eye`;
  const amp = clamp(r * 0.012, 0.4, 1.2);
  const o = clamp(lid, 0, 1);
  const w = clamp((lid - 1) / 0.25, 0, 1);
  const R = r * (1 + 0.08 * w);
  const pr = R * 0.42 * (1 - 0.22 * w);
  const lash = Math.max(3, R * 0.075);

  // 눈동자: 바라볼 점 쪽으로, 멀수록 끝까지
  const [lx, ly] = look ?? [0, 0];
  const dist = Math.hypot(lx, ly);
  const room = R - pr - R * 0.07;
  const m = look && dist > 0.5 ? room * Math.min(1, dist / (R * 2.2)) : 0;
  const ux = dist > 0.5 ? lx / dist : 0;
  const uy = dist > 0.5 ? ly / dist : 0;
  const px = ux * m;
  const py = uy * m;
  const ang = (Math.atan2(uy, ux) * 180) / Math.PI;
  const squash = 1 - 0.14 * (room > 0 ? m / room : 0);

  // 눈꺼풀: 덮는 정도 c (0 다 뜸 ~ 1 감음). 위 꺼풀은 내려오고 아래 꺼풀은 조금 올라와 0.15R에서 만난다
  const c = 1 - o;
  const meet = R * 0.15;
  const upY = -R * 1.04 + c * (R * 1.04 + meet);
  const loY = R * 1.04 - c * (R * 1.04 - meet);
  const closed = o < 0.06;
  const Rl = R * 1.06;
  const half = (y: number) => Math.sqrt(Math.max(0, Rl * Rl - y * y));

  // 위 꺼풀 조각: 원의 윗부분 + 아래로 볼록한 가장자리
  const upper = (): {d: string; edge: string} | null => {
    if (upY <= -R * 1.02) return null;
    const hw = half(upY);
    const sag = hw * 0.06;
    const a0 = Math.atan2(upY, -hw);
    const a1 = Math.atan2(upY, hw);
    const arc: Pt[] = [];
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      arc.push([Math.cos(a) * Rl, Math.sin(a) * Rl]);
    }
    const edgePts: Pt[] = [];
    for (let i = 1; i < 8; i++) {
      const x = hw - (2 * hw * i) / 8;
      edgePts.push([x, upY + sag * (1 - (x / hw) ** 2)]);
    }
    const all = [...arc, ...edgePts];
    const lashPts: Pt[] = [[-hw, upY], ...[...edgePts].reverse(), [hw, upY]];
    return {d: blob(all, s + 'u', amp), edge: smoothOpen(lashPts)};
  };
  // 아래 꺼풀 조각: 원의 아랫부분 + 위로 살짝 볼록한 가장자리
  const lower = (): {d: string; edge: string} | null => {
    if (loY >= R * 1.02) return null;
    const hw = half(loY);
    const bulge = hw * 0.08;
    const a0 = Math.atan2(loY, hw);
    const a1 = Math.atan2(loY, -hw);
    const arc: Pt[] = [];
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      arc.push([Math.cos(a) * Rl, Math.sin(a) * Rl]);
    }
    const edgePts: Pt[] = [];
    for (let i = 1; i < 8; i++) {
      const x = -hw + (2 * hw * i) / 8;
      edgePts.push([x, loY - bulge * (1 - (x / hw) ** 2)]);
    }
    return {d: blob([...arc, ...edgePts], s + 'l', amp), edge: smoothOpen([[-hw, loY], ...edgePts, [hw, loY]])};
  };

  if (closed) {
    // 감은 눈: 꺼풀 한 장 + 아래로 처진 속눈썹 선
    const hw = R * 0.92;
    const y0 = meet * 0.6;
    const pts: Pt[] = [];
    for (let i = 0; i <= 8; i++) {
      const x = -hw + (2 * hw * i) / 8;
      pts.push([x, y0 + R * 0.22 * (1 - (x / hw) ** 2)]);
    }
    return (
      <g>
        <path d={blob(ellPts(0, 0, Rl, Rl, 24), s + 'c', amp)} fill={skin} filter="url(#sh1)" />
        <path d={smoothOpen(pts)} fill="none" stroke={C.ink} strokeWidth={lash} strokeLinecap="round" />
      </g>
    );
  }

  const up = upper();
  const lo = lower();
  return (
    <g>
      <path d={blob(ellPts(0, 0, R, R, 24), s + 'w', amp)} fill={C.white} filter="url(#sh1)" />
      <g transform={`translate(${px.toFixed(2)} ${py.toFixed(2)}) rotate(${ang.toFixed(1)})`}>
        <path d={blob(ellPts(0, 0, pr * squash, pr, 16), s + 'p', amp * 0.6)} fill={C.ink} />
      </g>
      <circle cx={px - pr * 0.34} cy={py - pr * 0.36} r={pr * 0.24} fill={C.white} />
      {lo ? (
        <g>
          <path d={lo.d} fill={skin} />
          <path d={lo.edge} fill="none" stroke={SEAM} strokeWidth={Math.max(2, lash * 0.45)} strokeLinecap="round" />
        </g>
      ) : null}
      {up ? (
        <g>
          <path d={up.d} fill={skin} filter="url(#sh1)" />
          <path d={up.edge} fill="none" stroke={C.ink} strokeWidth={lash} strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

// ---------------------------------------------------------------- 몸

/** 몸의 기준 치수 (키 380 단위, 기준점: 몸 가운데) */
const U = {
  eye: [0, -62] as Pt,
  eyeR: 80,
  earY: -46,
  side: 121,
  pocketY: 74,
  pivot: [0, 175] as Pt,
};

export type AstraPose = {
  /** 키(px, 발끝~머리). 기본 380. 앱 화면 안이면 120 안팎 */
  size?: number;
  /** 바라볼 점 (기준점 기준 화면 px). 없으면 정면을 본다 */
  look?: Pt;
  /** 바라볼 점 쪽으로 몸을 기울이고 다가가는 정도 0..1 */
  lean?: number;
  /** 고개 갸웃(도). + 시계 방향 */
  tilt?: number;
  /** 끄덕임 -1..1: + 고개를 숙임(눈이 내려감), - 고개를 듦 */
  nod?: number;
};

export type AstraProps = AstraPose & {
  /** 눈꺼풀 0 감음 · 0.3 실눈 · 1 뜸 · 1.25 크게 뜸 (LID) */
  lid?: number;
  /** 귀 0 닫힘(몸에 붙은 작은 조각) ~ 1 열림(바깥으로 벌어진 나팔) */
  ear?: number;
  /** 배 주머니에 든 것. 주면 주머니가 생긴다. 주머니 입구 가운데가 (0, 0), 위(-y)로 쌓으면 앞판에 아랫부분이 가려진다 */
  stash?: React.ReactNode;
  /** 주머니만 보이기 (stash 없이 빈 주머니) */
  pocket?: boolean;
  /** 조각 가장자리 모양 seed (같은 장면에 여럿이면 다르게) */
  seed?: string;
};

/** 몸 기울기: 바라볼 점이 왼쪽이면 왼쪽으로 */
const leanDeg = (p: AstraPose, k: number) => {
  if (!p.look || !p.lean) return 0;
  const dx = p.look[0] - U.eye[0] * k;
  return clamp(dx / (160 * k), -1, 1) * 13 * clamp(p.lean, 0, 1);
};

/** 몸 좌표(단위) → 기준점 기준 화면 px (기울기, 갸웃, 끄덕임 반영) */
const place = (q: Pt, p: AstraPose, face = 0): Pt => {
  const k = (p.size ?? H0) / H0;
  const nodY = face * (p.nod ?? 0) * 16;
  let pt: Pt = [q[0] * k, (q[1] + nodY) * k];
  pt = rot(pt, p.tilt ?? 0, [0, 0]);
  pt = rot(pt, leanDeg(p, k), [U.pivot[0] * k, U.pivot[1] * k]);
  return pt;
};

/**
 * 장면이 쓸 자리 (기준점 기준 화면 px). 같은 size, look, lean, tilt, nod를 주면 그 자세에서의 위치가 나온다.
 * eye 눈 중심 (시선 점선의 시작), earL/earR 귀 나팔 입구 가운데 (ear 값에 따라 다름), pocket 주머니 입구 가운데 (날아온 조각이 쌓일 자리)
 */
export const astraPoint = (part: 'eye' | 'earL' | 'earR' | 'pocket', pose: AstraPose & {ear?: number} = {}): Pt => {
  const e = clamp(pose.ear ?? 0, 0, 1);
  if (part === 'eye') return place(U.eye, pose, 1);
  if (part === 'pocket') return place([0, U.pocketY], pose);
  const sd = part === 'earR' ? 1 : -1;
  return place([sd * (U.side + 8 + 84 * e), U.earY - 4 - 30 * e], pose, 0.5);
};

/** 귀: 몸 옆에 붙은 작은 반달(닫힘)이 바깥으로 벌어진 나팔(열림)이 된다. 오른쪽(sd=1) 기준으로 그리고 뒤집는다 */
const Ear: React.FC<{e: number; k: number; seed: string}> = ({e, k, seed}) => {
  const amp = clamp(0.6 * k, 0.3, 1);
  const x0 = U.side - 14;
  const L = 22 + 84 * e;
  const neck = 20;
  const mh = 26 + 40 * e;
  const mrx = 7 + 11 * e;
  const lift = 30 * e;
  const mx = x0 + L;
  const my = U.earY - 4 - lift;
  const cone: Pt[] = [
    [x0, U.earY - neck],
    [x0 + L * 0.45, U.earY - neck * 0.9 - lift * 0.4],
    [mx, my - mh],
    [mx + mrx * 0.6, my],
    [mx, my + mh],
    [x0 + L * 0.45, U.earY + neck * 0.9 - lift * 0.4],
    [x0, U.earY + neck],
  ].map(([x, y]) => [x * k, y * k] as Pt);
  const lw = Math.max(3, 4 * k);
  return (
    <g>
      <path d={blob(cone, seed + 'c', amp)} fill={EAR} filter="url(#sh1)" />
      {e > 0.08 ? (
        <>
          <path d={blob(ellPts(mx * k, my * k, mrx * k, mh * k, 18), seed + 'm', amp)} fill={C.mustardDark} />
          <path d={blob(ellPts((mx + 2) * k, my * k, mrx * 0.6 * k, mh * 0.72 * k, 16), seed + 'i', amp * 0.6)} fill={EAR_IN} />
        </>
      ) : (
        <path
          d={smoothOpen([
            [(x0 + 10) * k, (U.earY - 12) * k],
            [(x0 + 16) * k, U.earY * k],
            [(x0 + 10) * k, (U.earY + 12) * k],
          ])}
          fill="none"
          stroke={C.mustardDark}
          strokeWidth={lw}
          strokeLinecap="round"
        />
      )}
    </g>
  );
};

/**
 * 이번 영상의 AI: 큰 눈 하나로 들여다보고, 양옆 나팔 귀를 열어 소리를 받는 종이 인형.
 * 기준점: 몸 가운데 (떠 있는 물건). 키 size px (기본 380, 폭은 귀를 닫으면 키의 0.7배, 열면 1.15배).
 * 시선은 look(바라볼 점), 몸 기울기는 lean, 갸웃은 tilt, 끄덕임은 nod. 장면 좌표는 astraPoint().
 */
export const Astra: React.FC<AstraProps> = (p) => {
  const {lid = 1, ear = 0, stash, pocket = false, seed = 'astra'} = p;
  const size = p.size ?? H0;
  const k = size / H0;
  const s = `astra-${seed}`;
  const amp = clamp(1 * k, 0.4, 1.2);
  const e = clamp(ear, 0, 1);
  const nodY = (p.nod ?? 0) * 16;
  const lean = leanDeg(p, k);

  // 눈이 볼 점: 장면 좌표의 look을 눈 중심 기준으로 (기울기를 되돌려서)
  const look: Pt | undefined = p.look
    ? (() => {
        const back = rot(rot(p.look, -lean, [U.pivot[0] * k, U.pivot[1] * k]), -(p.tilt ?? 0), [0, 0]);
        const e0: Pt = [U.eye[0] * k, (U.eye[1] + nodY) * k];
        return [back[0] - e0[0], back[1] - e0[1]];
      })()
    : undefined;

  const bodyPts: Pt[] = (
    [
      [0, -178],
      [58, -170],
      [98, -140],
      [117, -88],
      [123, -20],
      [125, 50],
      [119, 112],
      [97, 148],
      [52, 162],
      [0, 165],
      [-52, 162],
      [-97, 148],
      [-119, 112],
      [-125, 50],
      [-123, -20],
      [-117, -88],
      [-98, -140],
      [-58, -170],
    ] as Pt[]
  ).map(([x, y]) => [x * k, y * k] as Pt);

  const showPocket = pocket || stash !== undefined;
  const py = U.pocketY;
  const pocketBack: Pt[] = (
    [
      [-56, py - 6],
      [0, py - 10],
      [56, py - 6],
      [56, py + 40],
      [0, py + 44],
      [-56, py + 40],
    ] as Pt[]
  ).map(([x, y]) => [x * k, y * k] as Pt);
  const pocketFront: Pt[] = (
    [
      [-60, py + 4],
      [0, py + 6],
      [60, py + 4],
      [58, py + 38],
      [50, py + 48],
      [0, py + 50],
      [-50, py + 48],
      [-58, py + 38],
    ] as Pt[]
  ).map(([x, y]) => [x * k, y * k] as Pt);

  const feet = [-1, 1].map((sd) => (
    <path key={sd} d={blob(ellPts(sd * 50 * k, 168 * k, 26 * k, 16 * k, 12), `${s}f${sd}`, amp * 0.6)} fill={BODY} />
  ));

  return (
    <g transform={`rotate(${lean.toFixed(2)} ${U.pivot[0] * k} ${U.pivot[1] * k}) rotate(${(p.tilt ?? 0).toFixed(2)})`}>
      {feet}
      <g transform={`translate(0 ${(nodY * 0.5 * k).toFixed(2)})`}>
        <Ear e={e} k={k} seed={`${s}eR`} />
        <g transform="scale(-1 1)">
          <Ear e={e} k={k} seed={`${s}eL`} />
        </g>
      </g>
      <path d={blob(bodyPts, s + 'b', amp)} fill={BODY} />
      {/* 발과 몸 사이 솔기 */}
      {[-1, 1].map((sd) => (
        <path
          key={sd}
          d={smoothOpen([
            [(sd * 50 - 20) * k, 160 * k],
            [sd * 50 * k, 164 * k],
            [(sd * 50 + 20) * k, 160 * k],
          ])}
          fill="none"
          stroke={SEAM}
          strokeWidth={Math.max(2, 3 * k)}
        />
      ))}
      {showPocket ? (
        <g>
          <path d={blob(pocketBack, s + 'pb', amp)} fill={C.kraftDark} />
          {stash !== undefined ? <g transform={`translate(0 ${(py * k).toFixed(2)})`}>{stash}</g> : null}
          <path d={roughPoly(pocketFront, s + 'pf', amp * 0.6, 14 * k)} fill={C.kraftLight} filter="url(#sh1)" />
          <path
            d={smoothOpen([
              [-52 * k, (py + 14) * k],
              [0, (py + 16) * k],
              [52 * k, (py + 14) * k],
            ])}
            fill="none"
            stroke={C.kraft}
            strokeWidth={Math.max(3, 4 * k)}
            strokeDasharray={`${(9 * k).toFixed(1)} ${(7 * k).toFixed(1)}`}
            strokeLinecap="round"
          />
        </g>
      ) : null}
      <g transform={`translate(${(U.eye[0] * k).toFixed(2)} ${((U.eye[1] + nodY) * k).toFixed(2)})`}>
        <AstraEye r={U.eyeR * k} look={look} lid={lid} seed={s} />
      </g>
    </g>
  );
};
