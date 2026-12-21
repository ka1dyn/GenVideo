import React from 'react';
import {roughEllipse, roughPoly, roughRect, type Pt} from '../engine/rough';
import {C} from '../tokens';

// 좌표: 펜 끝 = (0, 0), 배율 1. 펜은 위로, 약간 오른쪽으로 기울어 올라간다.

/** 펜 길이와 기운 각도 (도, 세로에서 오른쪽으로) */
const LEN = 560;
const TILT = 13;

const rad = (d: number) => (d * Math.PI) / 180;
const U: Pt = [Math.sin(rad(TILT)), -Math.cos(rad(TILT))];
/** 펜 축에서 끝으로부터 s px 떨어진 점 (n: 축에 수직, + = 오른쪽 아래) */
const on = (s: number, n = 0): Pt => [U[0] * s - U[1] * n, U[1] * s + U[0] * n];
const rot = ([x, y]: Pt, deg: number, [cx, cy]: Pt = [0, 0]): Pt => {
  const a = rad(deg);
  const dx = x - cx;
  const dy = y - cy;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
};
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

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

// 손 조각 (쉬는 자세, dip 1 · lean 0)
const GRIP = on(232, -2); // 검지 끝이 펜을 누르는 곳
const IDX_K = on(346, 62); // 검지 뿌리 마디
const MID_T = on(258, 44); // 가운뎃손가락 끝 (검지 아래로 말림)
const MID_K = [IDX_K[0] + 52, IDX_K[1] + 34] as Pt;
const TH_T = on(262, -40); // 엄지 끝 (펜 왼쪽)
const TH_B = on(384, -58); // 엄지 뿌리
const BACK: Pt = [184, -372]; // 손등 가운데
const WRIST: Pt = [306, -452];
const ARM: Pt = [0.55, -0.835];

/**
 * 쉬는 자세(dip 1, lean 0)의 좌표. 펜 끝 = (0, 0). 움직인 자세의 좌표는 penAt(dip, lean).
 * tip 펜 끝, top 펜 맨 위 끝, grip 검지 끝이 펜을 누르는 곳, back 손등 가운데, hand 손 전체 가운데 (손가락 끝~손목),
 * wrist 손목 가운데 (팔은 여기서 오른쪽 위로 화면 밖까지), cut 장면이 가로로 자를 높이 (펜 끝에서 위로 200px)
 */
export const PEN = {
  tip: [0, 0] as Pt,
  top: on(LEN),
  grip: GRIP,
  back: BACK,
  hand: [150, -350] as Pt,
  wrist: WRIST,
  cut: -200,
  /** 펜 길이 (px) */
  len: LEN,
};

/** dip, lean에 따른 변환: 들면 위로 뜨고(살짝 커짐), 누르면 펜 윗부분이 아래로 눌리며 덜 기운다. lean은 펜 끝을 축으로 좌우로 기운다 */
const pose = (dip: number, lean: number) => {
  const d = clamp(dip, 0, 1);
  const l = clamp(lean, -1, 1);
  const up = 1 - d;
  return {
    dy: -20 * up,
    s: 1 + 0.035 * up,
    r: l * 7 - d * 3,
    rh: l * 2.5 - d * 1.5, // 손은 펜보다 조금 더 (손목 쪽이 눌린다)
  };
};

/** 움직인 자세의 좌표 (PEN과 같은 이름). 장면이 펜 윗부분이나 손등에 무언가를 붙일 때 */
export const penAt = (dip = 1, lean = 0) => {
  const p = pose(dip, lean);
  const f = (q: Pt, extra = 0): Pt => {
    const r = rot(q, p.r + extra);
    return [r[0] * p.s, r[1] * p.s + p.dy];
  };
  const fh = (q: Pt) => f(rot(q, p.rh, GRIP));
  return {tip: f([0, 0]), top: f(PEN.top), grip: fh(GRIP), back: fh(BACK), hand: fh(PEN.hand), wrist: fh(WRIST)};
};

/**
 * 펜을 쥐고 쓰는 오른손을 위에서 본 것 (손등, 엄지, 말린 손가락, 펜 윗부분이 손 위로 나온다). 종이는 없다.
 * 기준점: 펜 끝 (0, 0). 펜은 위로 약간 오른쪽으로 기울어 약 560px, 손은 펜 끝에서 위로 220~500px (가로 약 380px), 팔은 손목에서 오른쪽 위로 약 560px. dip 0이면 펜 끝까지 전체가 약 20px 위로 뜬다 (펜 끝 (0, -20)).
 * 장면이 펜 끝에서 위로 200px(PEN.cut)에서 잘라도 손가락 끝과 손등, 펜 윗부분이 모두 틀 안에 남는다.
 */
export const PenHand: React.FC<{
  /** 0 = 펜 끝을 종이에서 든 상태 (손 전체가 조금 위로 뜸), 1 = 눌러 쓰는 상태 (펜 윗부분과 손등이 아래로 눌림) */
  dip?: number;
  /** -1..1 펜과 손이 펜 끝을 축으로 좌우로 기우는 정도 (1 = 오른쪽으로 약 7도) */
  lean?: number;
  /** 모양 seed (가장자리 떨림). 손이 여럿이면 다르게 */
  seed?: string;
}> = ({dip = 1, lean = 0, seed = 'ph'}) => {
  const p = pose(dip, lean);
  const sk = seed;
  const far = 560;
  const perp: Pt = [-ARM[1], ARM[0]];
  const wl: Pt = [WRIST[0] - perp[0] * 70, WRIST[1] - perp[1] * 70];
  const wr: Pt = [WRIST[0] + perp[0] * 74, WRIST[1] + perp[1] * 74];
  const arm: Pt[] = [wl, wr, [wr[0] + ARM[0] * far + perp[0] * 10, wr[1] + ARM[1] * far + perp[1] * 10], [wl[0] + ARM[0] * far - perp[0] * 10, wl[1] + ARM[1] * far - perp[1] * 10]];
  // 손등: 검지 마디 ~ 새끼 쪽 ~ 손목 ~ 엄지 뿌리
  const back: Pt[] = [
    [IDX_K[0] - 34, IDX_K[1] - 10],
    [IDX_K[0] + 8, IDX_K[1] + 30],
    [MID_K[0] + 20, MID_K[1] + 26],
    [252, -294],
    [312, -322],
    wr,
    wl,
    [176, -492],
    [TH_B[0] + 30, TH_B[1] - 34],
  ];
  // 펜
  const barrelW = 34;
  const top = on(LEN);
  const barrel = roughPoly([on(150, -barrelW / 2 + 4), on(LEN - 26, -barrelW / 2), on(LEN - 26, barrelW / 2), on(150, barrelW / 2 - 4)], sk + 'bar', 0.5);
  const cap = roughRect(-barrelW / 2 - 2, -60, barrelW + 4, 60, 14, sk + 'cap', 0.4);
  const capT = `translate(${top[0]} ${top[1] + 0}) rotate(${TILT}) translate(0 ${30})`;
  const cone = roughPoly([on(4, -3), on(150, -barrelW / 2 + 4), on(150, barrelW / 2 - 4), on(4, 3)], sk + 'cone', 0.3);
  const clip = roughPoly([on(LEN - 40, -4), on(LEN - 180, -4), on(LEN - 180, 6), on(LEN - 40, 6)], sk + 'clip', 0.3);
  const crease = (c: Pt, a: number, w: number) => {
    const q1 = rot([c[0] - w, c[1]], a, c);
    const q2 = rot([c[0] + w, c[1]], a, c);
    return `M${q1[0]},${q1[1]} Q${c[0]},${c[1] - 6} ${q2[0]},${q2[1]}`;
  };
  const idxAng = (Math.atan2(GRIP[1] - IDX_K[1], GRIP[0] - IDX_K[0]) * 180) / Math.PI;
  const thAng = (Math.atan2(TH_T[1] - TH_B[1], TH_T[0] - TH_B[0]) * 180) / Math.PI;
  const nail = (c: Pt, ang: number, k: string) => (
    <path d={roughEllipse(0, 0, 19, 15, sk + k, 0.3)} transform={`translate(${c[0]} ${c[1]}) rotate(${ang})`} fill={C.white} opacity={0.75} />
  );
  const along = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  return (
    <g transform={`translate(0 ${p.dy}) scale(${p.s}) rotate(${p.r})`}>
      {/* 손 뒤: 팔, 손등, 말린 손가락 */}
      <g transform={`rotate(${p.rh} ${GRIP[0]} ${GRIP[1]})`} filter="url(#sh1)">
        <path d={roughPoly(arm, sk + 'arm', 1)} fill={C.skin} />
        <path d={roughPoly(capsule(MID_K, MID_T, 74, 58), sk + 'mid', 0.6)} fill={C.skin} />
        <path d={roughPoly(capsule([MID_K[0] + 50, MID_K[1] + 40], [MID_T[0] + 52, MID_T[1] + 24], 66, 52), sk + 'ring', 0.6)} fill={C.skinShade} />
        <path d={roughPoly(back, sk + 'back', 1)} fill={C.skin} />
        <path d={crease(along(MID_K, MID_T, 0.45), idxAng + 90, 22)} fill="none" stroke={C.skinShade} strokeWidth={4} strokeLinecap="round" />
      </g>
      {/* 펜: 손등 가장자리 위로 얹힌다 */}
      <g filter="url(#sh2)">
        <path d={cone} fill={C.grayLight} />
        <path d={barrel} fill={C.blue} />
        <path d={clip} fill={C.blueDeep} />
        <path d={cap} transform={capT} fill={C.ink} />
      </g>
      {/* 손 앞: 엄지, 검지 */}
      <g transform={`rotate(${p.rh} ${GRIP[0]} ${GRIP[1]})`} filter="url(#sh1)">
        <path d={roughPoly(capsule(TH_B, TH_T, 86, 56), sk + 'th', 0.6)} fill={C.skin} />
        {nail(along(TH_B, TH_T, 0.86), thAng, 'thn')}
        <path d={roughPoly(capsule(IDX_K, GRIP, 76, 54), sk + 'idx', 0.6)} fill={C.skin} />
        {nail(along(IDX_K, GRIP, 0.86), idxAng, 'ixn')}
        <path d={crease(along(IDX_K, GRIP, 0.5), idxAng + 90, 22)} fill="none" stroke={C.skinShade} strokeWidth={4} strokeLinecap="round" />
        <path d={roughEllipse(IDX_K[0] + 4, IDX_K[1] + 2, 22, 16, sk + 'kn', 0.4)} fill={C.skinShade} opacity={0.7} />
      </g>
    </g>
  );
};
