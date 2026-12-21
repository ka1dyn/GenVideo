import React from 'react';
import {Cut, Tape} from '../../engine/paper';
import {roughEllipse, roughPoly, roughRect, wobbleLine, type Pt} from '../../engine/rough';
import {drop, useT} from '../../engine/stop';
import {C, FONTS} from '../../tokens';

/** outro 02~05가 함께 쓰는 세계: 어두운 바탕 위의 종이 섬 둘과 그 사이의 틈. 좌표는 모두 세계 좌표. */
export const GROUND = 700;
export const EDGE_L = 700;
export const EDGE_R = 1200;
export const ASTRA_X = 540;
export const BOX_X = 1615;
export const SIGN_X = 1390;
export const MAN_X = 1240;

/** 섬 하나: 두꺼운 골판지 조각. 윗면 줄과 골이 보인다. */
const Slab: React.FC<{x0: number; x1: number; seed: string}> = ({x0, x1, seed}) => {
  const lines: Pt[][] = [0, 1, 2].map((i) => [
    [x0 + 40, GROUND + 60 + i * 38],
    [(x0 + x1) / 2, GROUND + 56 + i * 38],
    [x1 - 40, GROUND + 62 + i * 38],
  ]);
  return (
    <Cut z={3} j={0.3} seed={seed}>
      <path
        d={roughPoly(
          [
            [x0, GROUND],
            [x1, GROUND],
            [x1 - 4, GROUND + 90],
            [x1 + 6, GROUND + 165],
            [x0 - 6, GROUND + 165],
            [x0 + 4, GROUND + 80],
          ],
          seed,
          1.6,
        )}
        fill={C.kraft}
      />
      <path d={roughPoly([[x0, GROUND], [x1, GROUND], [x1, GROUND + 24], [x0, GROUND + 24]], seed + 't', 1.2)} fill={C.kraftLight} />
      {lines.map((p, i) => (
        <path key={i} d={wobbleLine(p, seed + 'l' + i, 2)} fill="none" stroke={C.kraftDark} strokeWidth={3} strokeOpacity={0.45} strokeLinecap="round" />
      ))}
    </Cut>
  );
};

export const Slabs: React.FC = () => (
  <>
    <Slab x0={-600} x1={EDGE_L} seed="slabL" />
    <Slab x0={EDGE_R} x1={2600} seed="slabR" />
  </>
);

// ---------------------------------------------------------------- 디딤돌 셋 (엄지, 펜, 종이 조각). 위쪽 면이 GROUND에 오게 놓인다.

const Thumb: React.FC = () => (
  <g>
    <path d={roughRect(-95, 0, 190, 60, 28, 'thumb', 1.2)} fill={C.skin} stroke={C.skinShade} strokeWidth={3} />
    <path d={roughEllipse(58, 22, 27, 15, 'nail', 0.8)} fill={C.blush} stroke={C.skinShade} strokeWidth={2} />
    {[-52, -34].map((x, i) => (
      <path key={i} d={`M${x},14 Q${x + 8},30 ${x},46`} fill="none" stroke={C.skinShade} strokeWidth={3} strokeLinecap="round" />
    ))}
  </g>
);

const Pen: React.FC = () => (
  <g>
    <path d={roughRect(-95, 8, 150, 34, 10, 'penbody', 1)} fill={C.blue} stroke={C.blueDeep} strokeWidth={3} />
    <path d={roughRect(-95, 8, 62, 34, 10, 'pencap', 1)} fill={C.blueDeep} />
    <path d="M-30,14 L-30,36" stroke={C.white} strokeWidth={4} strokeLinecap="round" />
    <path d={roughPoly([[55, 12], [97, 22], [55, 38]], 'nib', 0.8)} fill={C.grayLight} stroke={C.ink} strokeWidth={3} />
    <circle cx={96} cy={23} r={6} fill={C.ink} />
  </g>
);

const Strip: React.FC = () => {
  const jag = (x0: number, x1: number, y0: number, y1: number, seed: string): Pt[] => {
    const pts: Pt[] = [];
    for (let i = 0; i <= 8; i++) pts.push([x0 + ((x1 - x0) * i) / 8, y0 + (i % 2 ? 4 : 0)]);
    for (let i = 8; i >= 0; i--) pts.push([x0 + ((x1 - x0) * i) / 8 + (i % 2 ? 0 : 5), y1 - (i % 2 ? 0 : 4)]);
    return pts.map(([x, y], k) => [x + (k % 3) * 0.4, y] as Pt);
  };
  return (
    <g>
      <path d={roughPoly(jag(-95, 95, 2, 26, 'sa'), 'stripA', 0.9)} fill={C.white} stroke={C.gray} strokeWidth={2.5} />
      <path d={roughPoly(jag(-82, 100, 28, 52, 'sb'), 'stripB', 0.9)} fill={C.paper} stroke={C.gray} strokeWidth={2.5} />
      <path d="M-70,14 L40,14 M-60,40 L55,40" stroke={C.gray} strokeWidth={3} strokeOpacity={0.55} strokeLinecap="round" />
    </g>
  );
};

/** 디딤돌 하나: t0에 위에서 내려와 놓인다. kind는 손, 펜, 조각. */
export const Plank: React.FC<{kind: 'thumb' | 'pen' | 'strip'; cx: number; t0: number}> = ({kind, cx, t0}) => {
  const {t} = useT();
  const d = drop(t, t0, 0.3, -190, 2);
  return (
    <Cut x={cx} y={GROUND + d.dy} s={d.s * 0.84} z={d.z} o={d.o} j={0.6} seed={'plank' + kind}>
      {kind === 'thumb' ? <Thumb /> : kind === 'pen' ? <Pen /> : <Strip />}
    </Cut>
  );
};

export const PLANK_X = [788, 952, 1116] as const;

// ---------------------------------------------------------------- 정답 상자

/** 테이프로 밀봉한 상자. 뚜껑이 lid도만큼 들썩이고, 이름표가 tag도만큼 흔들린다. 기준점: 바닥 가운데. */
export const Box: React.FC<{x?: number; lid?: number; tag?: number}> = ({x = BOX_X, lid = 0, tag = 0}) => (
  <Cut x={x} y={GROUND + 10} s={1.25} z={2} j={0.4} seed="box">
    <path d={roughRect(-100, -150, 200, 150, 6, 'boxb', 1.2)} fill={C.kraftLight} stroke={C.kraftDark} strokeWidth={3.5} />
    <path d="M-80,-60 L-80,-20 M80,-60 L80,-20" stroke={C.kraftDark} strokeWidth={3} strokeOpacity={0.5} strokeLinecap="round" />
    <Tape x={0} y={-80} w={210} h={34} r={0} seed="boxt1" />
    <g transform={`rotate(${lid} -112 -150)`}>
      <path d={roughRect(-112, -190, 224, 42, 5, 'boxl', 1.2)} fill={C.kraft} stroke={C.kraftDark} strokeWidth={3.5} />
      <Tape x={0} y={-150} w={118} h={34} r={90} seed="boxt2" />
    </g>
    <g transform={`rotate(${tag} 100 -120)`}>
      <path d="M100,-120 Q140,-110 150,-70" fill="none" stroke={C.ink} strokeWidth={2.5} />
      <g transform="translate(150 -40)">
        <path d={roughRect(-52, -34, 104, 68, 6, 'tag', 0.8)} fill={C.paper} stroke={C.ink} strokeWidth={2.5} />
        <circle cx={0} cy={-24} r={4} fill={C.kraftDark} />
        <text x={0} y={18} textAnchor="middle" fontFamily={FONTS.subtitle} fontWeight={800} fontSize={42} fill={C.ink}>
          정답
        </text>
      </g>
    </g>
  </Cut>
);

// ---------------------------------------------------------------- 눈에 사선 표지판

/** '보이지 않게' 표지판: 눈에 빨간 사선. 기준점: 땅에 꽂힌 자리. tilt는 기둥 밑을 축으로 기운 도. */
export const Sign: React.FC<{x?: number; tilt?: number; dy?: number; o?: number; z?: number; s?: number}> = ({
  x = SIGN_X,
  tilt = 0,
  dy = 0,
  o = 1,
  z = 2,
  s = 1,
}) => (
  <Cut x={x} y={GROUND + 12 + dy} r={tilt} s={s * 0.9} z={z} o={o} j={0.5} seed="sign">
    <path d={roughRect(-9, -250, 18, 250, 3, 'pole', 0.8)} fill={C.kraftDark} />
    <g transform="translate(0 -270)">
      <path d={roughEllipse(0, 0, 92, 92, 'disc', 1.2)} fill={C.white} stroke={C.red} strokeWidth={14} />
      <path d="M-56,0 Q0,-44 56,0 Q0,44 -56,0 Z" fill={C.paper} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={0} cy={0} r={15} fill={C.ink} />
      <path d="M-58,-58 L58,58" stroke={C.red} strokeWidth={13} strokeLinecap="round" />
    </g>
  </Cut>
);
