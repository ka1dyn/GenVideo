import React from 'react';
import {roughEllipse, roughPoly, roughRect, type Pt} from '../engine/rough';
import {C} from '../tokens';
import {KEYS} from './LockPhone';

// 좌표는 모두 LockPhone 기준 (휴대폰 가운데 = (0, 0), 배율 1).

/** 엄지 마디 길이 (밑동→마디, 마디→끝) */
const A = 190;
const B = 132;
/** 쉬는 자리: 손목과 엄지 밑동 */
const W0: Pt = [244, 452];
const P0: Pt = [170, 292];
/** 팔이 화면 밖으로 나가는 방향 */
const ARM: Pt = [0.36, 0.93];
/** 보고하는 손목 점은 엄지 밑동 아래 팔 위에 보이는 자리 (W에서 팔 쪽으로) */
const WV = 44;

const rad = (d: number) => (d * Math.PI) / 180;
const rot = ([x, y]: Pt, deg: number): Pt => {
  const a = rad(deg);
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
};
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const len = (a: Pt) => Math.hypot(a[0], a[1]);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** 엄지가 키 하나를 향할 때의 자세 */
export type ThumbPose = {
  /** 엄지 끝 (= 목표) */
  tip: Pt;
  /** 엄지 마디 */
  knuckle: Pt;
  /** 엄지 밑동 */
  base: Pt;
  /** 손목 가운데 (팔과 손이 만나는 곳). 마커로 손목 자리를 찍을 때 */
  wrist: Pt;
  /** 엄지 끝마디가 가리키는 각도 (도, 0 = 오른쪽, -90 = 위) */
  angle: number;
  /** 마디가 꺾인 정도 (도, 0 = 곧게 폄, 클수록 굽힘) */
  bend: number;
  /** 손이 쉬는 자리에서 돈 각도 (도) */
  turn: number;
};

/**
 * 목표 키(1~9, 0)나 엄지 끝 좌표를 주면 엄지 자세와 손목 자리를 구한다 (LockPhone 좌표).
 * 먼 키일수록 엄지가 펴지고 손 전체가 그쪽으로 밀려 올라가며 돈다. 가까운 키는 엄지가 크게 굽고 손목은 제자리.
 */
export const thumbAt = (target: number | Pt): ThumbPose => {
  const T: Pt = typeof target === 'number' ? KEYS[target] ?? KEYS[5] : target;
  const d0 = len(sub(T, P0));
  const u: Pt = [(T[0] - P0[0]) / (d0 || 1), (T[1] - P0[1]) / (d0 || 1)];
  const ext = (A + B) * clamp(0.6 + ((d0 - 170) / 250) * 0.36, 0.58, 0.97);
  const at = (s: number) => {
    const turn = -s * 0.07;
    const wrist: Pt = [W0[0] + u[0] * s, W0[1] + u[1] * s * 0.5];
    const base = add(wrist, rot(sub(P0, W0), turn));
    return {turn, wrist, base};
  };
  let lo = -60;
  let hi = 420;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (len(sub(T, at(m).base)) > ext) lo = m;
    else hi = m;
  }
  const {turn, wrist, base} = at((lo + hi) / 2);
  const v = sub(T, base);
  const d = clamp(len(v), Math.abs(A - B) + 1, A + B - 1);
  const dir: Pt = [v[0] / (len(v) || 1), v[1] / (len(v) || 1)];
  const al = Math.acos(clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1));
  const knuckle = add(base, rot([dir[0] * A, dir[1] * A], (al * 180) / Math.PI));
  const tip: Pt = add(base, [dir[0] * d, dir[1] * d]);
  const k2 = sub(tip, knuckle);
  const angle = (Math.atan2(k2[1], k2[0]) * 180) / Math.PI;
  const k1 = sub(knuckle, base);
  const bend = Math.abs(((Math.atan2(k2[1], k2[0]) - Math.atan2(k1[1], k1[0])) * 180) / Math.PI);
  return {tip, knuckle, base, wrist: [wrist[0] + ARM[0] * WV, wrist[1] + ARM[1] * WV], angle, bend, turn};
};

/** 키마다 엄지 자세 (thumbAt(키)를 미리 구해 둔 것) */
export const THUMB: Record<number, ThumbPose> = Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => [k, thumbAt(k)]));

/** 두 점 사이 둥근 끝 막대 (a쪽 너비 wa, b쪽 너비 wb) */
const capsule = (a: Pt, b: Pt, wa: number, wb: number): Pt[] => {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const pts: Pt[] = [];
  for (let i = 0; i <= 6; i++) {
    const t = ang + Math.PI / 2 + (Math.PI * i) / 6;
    pts.push([a[0] + (Math.cos(t) * wa) / 2, a[1] + (Math.sin(t) * wa) / 2]);
  }
  for (let i = 0; i <= 6; i++) {
    const t = ang - Math.PI / 2 + (Math.PI * i) / 6;
    pts.push([b[0] + (Math.cos(t) * wb) / 2, b[1] + (Math.sin(t) * wb) / 2]);
  }
  return pts;
};

/**
 * 휴대폰을 쥐고 엄지로 누르는 오른손 (손등 쪽은 휴대폰 뒤, 엄지는 화면 위). 손목과 팔이 오른쪽 아래로 나간다.
 * 기준점: LockPhone과 같은 휴대폰 가운데 (0, 0), 같은 배율. 휴대폰을 children으로 넣으면 손바닥과 손가락은 휴대폰 뒤, 엄지는 휴대폰과 가림 종이 위에 놓인다:
 * <Cut ...><ThumbHand target={1} press={p}><LockPhone cover />{가림 종이 위 마커}</ThumbHand></Cut>
 * 마커 좌표: thumbAt(키) 또는 THUMB[키]의 tip, wrist, angle (같은 LockPhone 좌표). 팔은 손목에서 오른쪽 아래로 약 600px.
 */
export const ThumbHand: React.FC<{
  /** 엄지가 향하는 키 1~9, 0 또는 엄지 끝 좌표 [x, y] (LockPhone 좌표). 자세와 손목이 따라온다 */
  target?: number | Pt;
  /** 눌림 0~1 (0 = 살짝 떠 있음, 1 = 꾹 누름) */
  press?: number;
  /** 손과 엄지 사이에 끼울 것: 보통 LockPhone과 가림 종이 위 마커 */
  children?: React.ReactNode;
  seed?: string;
}> = ({target = 5, press = 0, children, seed = 'th'}) => {
  const p = thumbAt(target);
  const sk = seed;
  const shift = sub(p.wrist, [W0[0] + ARM[0] * WV, W0[1] + ARM[1] * WV]);
  const hand = `translate(${shift[0]} ${shift[1]}) rotate(${p.turn} ${W0[0]} ${W0[1]})`;
  const prs = clamp(press, 0, 1);
  // 손목 양옆과 팔
  const perp: Pt = [ARM[1], -ARM[0]];
  const wl: Pt = [W0[0] - perp[0] * 64, W0[1] - perp[1] * 64];
  const wr: Pt = [W0[0] + perp[0] * 64, W0[1] + perp[1] * 64];
  const far = 620;
  const arm: Pt[] = [wl, wr, [wr[0] + ARM[0] * far + perp[0] * 8, wr[1] + ARM[1] * far + perp[1] * 8], [wl[0] + ARM[0] * far - perp[0] * 8, wl[1] + ARM[1] * far - perp[1] * 8]];
  const palm: Pt[] = [[150, 110], [200, 168], [226, 268], [wr[0] + 4, wr[1] - 30], wr, wl, [80, 404], [-40, 352], [-60, 120]];
  // 손가락 끝: 휴대폰 왼쪽 가장자리를 감싼다. 손을 따라 위아래로만 조금 움직인다
  const fy = shift[1] * 0.55;
  const tips = [8, 104, 196];
  // 엄지 마디
  const lift = 1 - prs;
  const tipW = 60 + prs * 6;
  // 엄지 끝마디: 둥근 끝이 키 중심을 12px 넘는다 (볼록한 끝이 키 위에)
  const d2 = rot([1, 0], p.angle);
  const tipC: Pt = [p.tip[0] - d2[0] * (tipW / 2 - 12), p.tip[1] - d2[1] * (tipW / 2 - 12)];
  const nailC: Pt = [tipC[0] - d2[0] * 8, tipC[1] - d2[1] * 8];
  return (
    <g>
      {/* 휴대폰 뒤: 팔, 손바닥, 손가락 */}
      <g transform={hand} filter="url(#sh1)">
        <path d={roughPoly(arm, sk + 'arm', 1)} fill={C.skin} />
        <path d={roughPoly(palm, sk + 'palm', 1)} fill={C.skin} />
      </g>
      <g transform={`translate(0 ${fy})`} filter="url(#sh1)">
        {tips.map((y, i) => (
          <path key={i} d={roughRect(-196, y - 30, 120, 60, 28, sk + 'fb' + i, 0.5)} fill={C.skin} />
        ))}
        <path d={roughEllipse(-150, 270, 52, 40, sk + 'pk', 0.6)} fill={C.skin} />
      </g>
      {children}
      {/* 휴대폰 앞: 손가락 끝, 엄지 */}
      <g transform={`translate(0 ${fy})`} filter="url(#sh1)">
        {tips.map((y, i) => (
          <path key={i} d={roughEllipse(-166, y, 24, 28, sk + 'ft' + i, 0.4)} fill={C.skin} />
        ))}
      </g>
      <g filter={lift > 0.5 ? 'url(#sh2)' : 'url(#sh1)'}>
        <g transform={hand}>
          <path d={roughEllipse(0, 0, 70, 92, sk + 'then', 0.8)} transform={`translate(200 352) rotate(-22)`} fill={C.skin} />
        </g>
        <path d={roughPoly(capsule(p.base, p.knuckle, 90, 70), sk + 'th1', 0.6)} fill={C.skin} />
        <path d={roughPoly(capsule(p.knuckle, tipC, 66, tipW), sk + 'th2', 0.5)} fill={C.skin} />
        {/* 마디 주름 */}
        <path
          d={`M${add(p.knuckle, rot([0, -22], p.angle))[0]},${add(p.knuckle, rot([0, -22], p.angle))[1]} L${add(p.knuckle, rot([0, 22], p.angle))[0]},${add(p.knuckle, rot([0, 22], p.angle))[1]}`}
          stroke={C.skinShade}
          strokeWidth={4}
          strokeLinecap="round"
        />
        {/* 손톱 */}
        <path d={roughEllipse(0, 0, 21, 17, sk + 'nail', 0.3)} transform={`translate(${nailC[0]} ${nailC[1]}) rotate(${p.angle})`} fill={C.white} opacity={0.75} />
      </g>
    </g>
  );
};

/**
 * 화면을 덮는 다른 손 (왼손 손등이 보인다). 손가락은 모아 위로, 손목과 팔은 아래로 나간다.
 * 기준점: 손바닥 가운데 (0, 0). 배율 1에서 손 너비 약 300px, 손목에서 손가락 끝까지 약 560px (LockPhone 클로즈업과 같은 배율). 방향은 Cut r로.
 */
export const CoverHand: React.FC<{seed?: string}> = ({seed = 'ch'}) => {
  const sk = seed;
  const fingers: [number, number, number][] = [
    // x, 길이, 각도
    [-96, 210, -6],
    [-32, 246, -2],
    [32, 236, 2],
    [94, 190, 7],
  ];
  return (
    <g filter="url(#sh1)">
      <path d={roughPoly([[-92, 120], [92, 120], [104, 720], [-104, 720]], sk + 'arm', 1)} fill={C.skin} />
      {fingers.map(([x, l, r], i) => (
        <g key={i} transform={`translate(${x} -90) rotate(${r})`}>
          <path d={roughRect(-31, -l, 62, l + 40, 30, sk + 'f' + i, 0.5)} fill={C.skin} />
          <path d={roughRect(-17, -l + 10, 34, 38, 14, sk + 'n' + i, 0.3)} fill={C.white} opacity={0.75} />
        </g>
      ))}
      <g transform="translate(140 40) rotate(38)">
        <path d={roughRect(-32, -170, 64, 200, 30, sk + 'tb', 0.5)} fill={C.skin} />
      </g>
      <path d={roughRect(-150, -120, 300, 270, 70, sk + 'palm', 1)} fill={C.skin} />
      {[-96, -32, 32, 94].map((x, i) => (
        <path key={i} d={`M${x - 14},${-96} Q${x},${-104} ${x + 14},${-96}`} fill="none" stroke={C.skinShade} strokeWidth={4} strokeLinecap="round" />
      ))}
    </g>
  );
};
