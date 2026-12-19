import React from 'react';
import {roughEllipse, roughPoly, smoothClosed, type Pt} from '../engine/rough';
import {jit, useT} from '../engine/stop';
import {C} from '../tokens';
import {LOCK, LockPhone, lockKey, type LockPhoneProps, type PinKey} from './LockPhone';

// 높이 600 기준 치수. 손은 왼손: 손바닥이 휴대폰 뒤를 받치고, 네 손가락 끝이 오른쪽 모서리에 걸리고, 엄지가 왼쪽에서 화면 위로 온다.
/** 엄지 첫 마디(손바닥 쪽) 길이 */
const L1 = 120;
/** 엄지 끝 마디 길이 */
const L2 = 98;
/** 키를 안 고를 때 엄지 뿌리(MCP)와 손목 */
const MCP0: Pt = [-178, 92];
const W0: Pt = [-150, 360];
/** 손이 도는 중심 (팔꿈치 쪽) */
const E0: Pt = [-170, 880];
/** 키마다 엄지를 편 정도 0 (접힘) .. 1 (펴짐). 엄지가 못 메우는 거리는 손목이 움직여 메운다 */
const REACH_OF: Record<PinKey, number> = {'1': 0.08, '4': 0, '7': 0.05, '2': 0.45, '5': 0.32, '8': 0.4, '0': 0.6, '3': 0.95, '6': 0.88, '9': 1};
const FOLD = 150;
const REACH = 0.985 * (L1 + L2);

const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const mul = (a: Pt, s: number): Pt => [a[0] * s, a[1] * s];
const len = (a: Pt) => Math.hypot(a[0], a[1]);
const rotAround = (p: Pt, o: Pt, deg: number): Pt => {
  const r = (deg * Math.PI) / 180;
  const [x, y] = sub(p, o);
  return [o[0] + x * Math.cos(r) - y * Math.sin(r), o[1] + x * Math.sin(r) + y * Math.cos(r)];
};

/** 키에 따른 손의 자세 (높이 600 기준). shift: 손 전체 이동, rot: 팔꿈치 쪽 E0 둘레 회전(도) */
const pose = (key: PinKey, press: number) => {
  const T = lockKey(key);
  // 손목은 누르는 키 쪽으로 따라가며 조금 돈다 (키의 위치에 비례)
  const lead: Pt = [(T[0] + 88) * 0.3, (T[1] - 75) * 0.3];
  const rot = T[0] * 0.08 - (T[1] - 75) * 0.02;
  const mcpL = add(rotAround(MCP0, E0, rot), lead);
  const v = sub(T, mcpL);
  const d = len(v);
  const dir = mul(v, 1 / d);
  // 가까운 키는 엄지를 접고, 먼 키는 엄지를 편다. 모자라거나 남는 거리는 손이 더 움직여 메운다
  const dt = FOLD + REACH_OF[key] * (REACH - FOLD);
  const shift = add(lead, mul(dir, d - dt));
  const place = (p: Pt) => add(rotAround(p, E0, rot), shift);
  const mcp = place(MCP0);
  const wrist = place(W0);
  // 누르기 전에는 엄지 끝이 키에서 살짝 들린다 (손 쪽으로 물러나고 위로)
  const lift = 1 - Math.max(0, Math.min(1, press));
  const back = sub(mcp, T);
  const tip = add(add(T, mul(back, (lift * 18) / len(back))), [0, -lift * 10]);
  // 두 마디 IK: 마디(IP)는 손바닥 반대쪽(뻗는 방향의 왼쪽)으로 튀어나온다
  const tv = sub(tip, mcp);
  const td = Math.min(len(tv), L1 + L2 - 1);
  const a = Math.atan2(tv[1], tv[0]);
  const cosB = (L1 * L1 + td * td - L2 * L2) / (2 * L1 * td);
  const b = Math.acos(Math.max(-1, Math.min(1, cosB)));
  const a1 = a - b;
  const ip: Pt = [mcp[0] + Math.cos(a1) * L1, mcp[1] + Math.sin(a1) * L1];
  const a2 = Math.atan2(tip[1] - ip[1], tip[0] - ip[0]);
  return {shift, rot, mcp, ip, tip, wrist, a1, a2, lift};
};

/** 엄지 끝 좌표 (휴대폰 가운데 기준, 휴대폰 높이 h의 화면 px). press 1이면 키 중심과 같다 */
export const thumbTip = (key: PinKey, h = 600, press = 1): Pt => {
  const p = pose(key, press).tip;
  return [(p[0] * h) / LOCK.h, (p[1] * h) / LOCK.h];
};

/** 손목 좌표 (휴대폰 가운데 기준, 휴대폰 높이 h의 화면 px). 키마다 다르다 */
export const thumbWrist = (key: PinKey, h = 600): Pt => {
  const p = pose(key, 1).wrist;
  return [(p[0] * h) / LOCK.h, (p[1] * h) / LOCK.h];
};

/** 끝이 둥근 막대 (원점에서 +x로 len, 두께 r0 → r1) */
const capsule = (l: number, r0: number, r1: number): Pt[] => {
  const pts: Pt[] = [];
  for (let i = 0; i <= 6; i++) {
    const t = Math.PI / 2 + (i / 6) * Math.PI;
    pts.push([Math.cos(t) * r0, Math.sin(t) * r0]);
  }
  for (let i = 0; i <= 6; i++) {
    const t = -Math.PI / 2 + (i / 6) * Math.PI;
    pts.push([l + Math.cos(t) * r1, Math.sin(t) * r1]);
  }
  return pts;
};
const deg = (r: number) => (r * 180) / Math.PI;

export type ThumbHandProps = {
  /** 엄지로 누르는 키. 키마다 엄지 각도와 손목 위치가 다르다 (1, 4, 7은 접히고 3, 6, 9는 뻗는다) */
  pressKey?: PinKey;
  /** 누름 0 (살짝 들림) .. 1 (키를 누름). 0.6을 넘으면 휴대폰의 그 키가 눌린다 */
  press?: number;
  /** 휴대폰 높이 (화면 px). 손 400~900이면 h 250~560 안팎. 팔은 휴대폰 아래 끝에서 h만큼 더 내려가고, 덮는 손의 팔은 위로 2h쯤 뻗어 있어 화면 밖으로 잘라 쓴다 */
  h?: number;
  /** 다른 손이 화면을 덮음 0 (없음) .. 1 (화면을 덮음). 위에서 내려온다. 누르는 엄지는 그 위에 그대로 보인다 */
  cover?: number;
  /** 피부색 (C.skin, C.skin2 중) */
  skin?: string;
  /** 피부 그늘색 (C.skinShade, C.skin2Shade 중) */
  skinShade?: string;
  /** 팔의 소매색. 없으면 맨팔 */
  sleeve?: string;
  /** 휴대폰에 넘길 props (pressed는 press에서 정해지지만 덮어쓸 수 있다) */
  phone?: Omit<LockPhoneProps, 'h'>;
  /** 모든 도형 seed에 섞는다 */
  seed?: string;
  /** 엄지와 덮는 손의 따로 떨림 */
  boil?: number;
};

/**
 * LockPhone을 쥐고 엄지로 키를 누르는 왼손. 키에 따라 엄지가 접히거나 뻗고 손목이 옮겨 간다. 화면을 덮는 다른 손도 있다.
 * 기준점: 휴대폰 가운데 (0, 0). 크기: 휴대폰 높이 h(기본 600) × 폭 h/2, 손은 왼쪽으로 0.2h, 팔은 휴대폰 아래로 h 더. 키 이름(PinKey)과 키 좌표는 LockPhone 파일. 엄지 끝 thumbTip(key, h), 손목 thumbWrist(key, h).
 */
export const ThumbHand: React.FC<ThumbHandProps> = ({
  pressKey = '5',
  press = 1,
  h = 600,
  cover = 0,
  skin = C.skin,
  skinShade = C.skinShade,
  sleeve,
  phone = {},
  seed = 'th',
  boil = 0.6,
}) => {
  const {idx} = useT();
  const k = h / LOCK.h;
  const P = pose(pressKey, press);
  const hand = `translate(${P.shift[0]} ${P.shift[1]}) rotate(${P.rot} ${E0[0]} ${E0[1]})`;
  const c = Math.max(0, Math.min(1, cover));
  const tj: Pt = [jit(seed + 'tx', idx, boil), jit(seed + 'ty', idx, boil)];
  const crease = {fill: 'none', stroke: skinShade, strokeWidth: 3.5, strokeLinecap: 'round' as const};

  // 손바닥 아래쪽(휴대폰 밑으로 보이는 부분)과 팔
  const heel = smoothClosed([
    [-226, 296],
    [-150, 270],
    [-40, 270],
    [0, 300],
    [-10, 372],
    [-90, 400],
    [-214, 384],
  ]);
  const armPts: Pt[] = [
    [-232, 350],
    [12, 350],
    [-60, 880],
    [-320, 870],
  ];
  const cuffY = 600;
  // 엄지 두덩 (휴대폰 왼쪽 모서리를 덮는다)
  const thenar = smoothClosed([
    [-224, 330],
    [-226, 220],
    [-212, 130],
    [-190, 80],
    [-156, 70],
    [-132, 112],
    [-124, 200],
    [-120, 280],
    [-160, 330],
  ]);
  // 오른쪽 모서리에 걸린 손가락 (뒤에서 감아 와 끝이 화면 테두리에 걸친다)
  const fingers: [number, number][] = [
    [-8, 27],
    [58, 28],
    [126, 27],
    [188, 23],
  ];
  const behind = roughPoly(
    [
      [120, -40],
      [178, -34],
      [184, 120],
      [172, 214],
      [120, 224],
    ],
    seed + 'fb',
    1,
  );

  return (
    <g transform={`scale(${k})`}>
      {/* 팔과 손바닥 (휴대폰 뒤) */}
      <g transform={hand}>
        <path d={roughPoly(armPts, seed + 'arm', 1)} fill={skin} />
        {sleeve ? <path d={roughPoly([[-284, cuffY], [-14, cuffY - 6], [-68, 890], [-332, 890]], seed + 'slv', 1)} fill={sleeve} filter="url(#sh1)" /> : null}
        <path d={heel} fill={skin} />
      </g>
      <path d={behind} fill={skin} />
      <g filter="url(#sh1)">
        <LockPhone h={LOCK.h} seed={seed + 'ph'} pressed={press > 0.6 ? pressKey : null} press={press} {...phone} />
      </g>
      {/* 손가락 끝 (휴대폰을 쥐고 있어 손이 움직여도 제자리) */}
      <g>
        {fingers.map(([y, r], i) => (
          <g key={i} filter="url(#sh1)">
            <path d={roughEllipse(156, y, r + 16, r, seed + 'fg' + i, 0.4)} fill={skin} />
            <path d={`M${150},${y - r * 0.6} Q${142},${y} ${150},${y + r * 0.6}`} {...crease} />
          </g>
        ))}
      </g>
      {/* 화면을 덮는 다른 손 (위에서 내려온다) */}
      {c > 0.001 ? (
        <g
          filter="url(#sh2)"
          transform={`translate(${(1 - c) * 60 + jit(seed + 'cx', idx, boil)} ${-(1 - c) * 1000 + jit(seed + 'cy', idx, boil)}) rotate(${(1 - c) * 8 + 4})`}
        >
          <path d={roughPoly([[-112, -1300], [128, -1300], [118, -300], [-104, -300]], seed + 'carm', 1)} fill={skin} />
          {sleeve ? (
            <path d={roughPoly([[-120, -1300], [140, -1300], [130, -560], [-110, -560]], seed + 'cslv', 1)} fill={sleeve} />
          ) : null}
          <path
            d={smoothClosed([
              [-132, -330],
              [134, -330],
              [150, -200],
              [140, -40],
              [-138, -40],
              [-146, -200],
            ])}
            fill={skin}
          />
          {[-102, -34, 34, 100].map((x, i) => {
            const L = [300, 345, 335, 280][i];
            return (
              <g key={i}>
                <path d={roughPoly(capsule(L, 32, 30).map(([a, b]) => [x + b, -90 + a] as Pt), seed + 'cf' + i, 0.5, 12)} fill={skin} />
                <path d={`M${x - 20},${-90 + L * 0.55} Q${x},${-90 + L * 0.55 + 8} ${x + 20},${-90 + L * 0.55}`} {...crease} />
              </g>
            );
          })}
          {[-68, 0, 66].map((x, i) => (
            <circle key={i} cx={x} cy={-74} r={6} fill={skinShade} />
          ))}
        </g>
      ) : null}
      {/* 엄지 두덩과 엄지 */}
      <g transform={hand}>
        <path d={thenar} fill={skin} filter="url(#sh1)" />
        <path d="M-200,300 Q-178,220 -160,150" {...crease} />
      </g>
      <g transform={`translate(${tj[0]} ${tj[1]})`}>
        <g filter="url(#sh1)" transform={`translate(${P.mcp[0]} ${P.mcp[1]}) rotate(${deg(P.a1)})`}>
          <path d={roughPoly(capsule(L1, 30, 26), seed + 'th1', 0.5, 12)} fill={skin} />
        </g>
        <g filter={P.lift > 0.4 ? 'url(#sh2)' : 'url(#sh1)'} transform={`translate(${P.ip[0]} ${P.ip[1]}) rotate(${deg(P.a2)}) scale(${1 + P.lift * 0.06})`}>
          <path d={roughPoly(capsule(L2, 26, 24), seed + 'th2', 0.5, 12)} fill={skin} />
          <path d={`M6,-18 Q-2,0 6,18`} {...crease} />
          <path d={roughEllipse(L2 - 8, 0, 17, 13, seed + 'nail', 0.3)} fill={C.white} opacity={0.6} />
        </g>
      </g>
    </g>
  );
};
