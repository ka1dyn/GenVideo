import React from 'react';
import {roughEllipse, roughPoly, roughRect, type Pt} from '../engine/rough';
import {jit, useT} from '../engine/stop';
import {C, FONTS} from '../tokens';

// Astra: 이 에피소드의 AI. 상자 머리에 큰 외눈 하나. 대표 색은 C.teal (이 영상에서 Astra만 쓴다).

/** Astra의 대표 색 (이 영상에서 Astra만 쓴다) */
export const ASTRA_COLOR = C.teal;


/**
 * 장면이 무언가를 얹거나 맞출 자리 (Astra 기준 좌표, 배율 1).
 * eye 눈 가운데, eyeR 눈 흰자 반지름, top 안테나 별 꼭대기, handL/handR 손 가운데, tag 이름표 가운데, head 머리 상자 (x, y, w, h)
 */
export const ASTRA = {
  eye: [0, -372] as Pt,
  eyeR: 92,
  top: [0, -606] as Pt,
  handL: [-112, -118] as Pt,
  handR: [112, -118] as Pt,
  tag: [0, -178] as Pt,
  head: {x: -158, y: -496, w: 316, h: 262},
  height: 606,
} as const;

const R = ASTRA.eyeR; // 눈 흰자 반지름 (wide 0일 때)
const EYE = ASTRA.eye;
const HEAD = ASTRA.head;

const star = (cx: number, cy: number, ro: number, ri: number): Pt[] =>
  Array.from({length: 10}, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? ri : ro;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });

/** 먹색 조각의 잘린 단면 (어두운 바탕에서 윤곽이 보이게) */
const inkEdge = {stroke: C.white, strokeOpacity: 0.4, strokeWidth: 3, paintOrder: 'stroke' as const};

const safe = (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, '_');

/**
 * Astra의 눈 (따로 쓸 수 있다: 화면 가장자리에서 눈만 들여다볼 때). 기준점: 눈 가운데. 흰자 반지름 92px (wide 1이면 약 106px), 검은 테 포함 약 108px.
 */
export const AstraEye: React.FC<{
  /** 고정 seed (도형 모양과 clip id) */
  seed: string;
  /** 시선 [-1..1, -1..1] (오른쪽·아래가 +). 1이면 눈동자가 흰자 가장자리에 닿는다 */
  gaze?: [number, number];
  /** 눈꺼풀 0..1 (0 뜸, 1 감음). 깜빡임은 한 포즈만 1 */
  lid?: number;
  /** 크게 뜸 0..1 (흰자가 커지고 눈동자가 작아진다) */
  wide?: number;
  /** 눈동자 흔들림 0..1 (기본 0) */
  boil?: number;
}> = ({seed, gaze = [0, 0], lid = 0, wide = 0, boil = 0}) => {
  const {idx} = useT();
  const w = Math.max(0, Math.min(1, wide));
  const l = Math.max(0, Math.min(1, lid));
  const r = R * (1 + 0.15 * w);
  const ring = 16;
  const iris = R * (0.5 - 0.2 * w);
  const pupil = iris * 0.5;
  const g = Math.hypot(gaze[0], gaze[1]);
  const k = g > 1 ? 1 / g : 1;
  const reach = r - iris - 6;
  const px = gaze[0] * k * reach + jit(seed + 'px', idx, 1.2 * boil);
  const py = gaze[1] * k * reach + jit(seed + 'py', idx, 1.2 * boil);
  const id = 'astra-eye-' + safe(seed);
  // 눈꺼풀: 감을수록 위에서 내려와 흰자를 덮는다. 다 감으면 아래로 휜 선(‿) 하나만 남는다
  const shut = l >= 0.9;
  const edgeY = shut ? r + 30 : -r - 4 + (l / 0.9) * (r * 1.6);
  const lidD = `M${-r - 20},${-r - 20} L${r + 20},${-r - 20} L${r + 20},${edgeY} Q0,${edgeY + 24} ${-r - 20},${edgeY} Z`;
  const lashD = shut ? `M${-r - 4},${-r * 0.12} Q0,${r * 0.5} ${r + 4},${-r * 0.12}` : `M${-r - 4},${edgeY} Q0,${edgeY + 24} ${r + 4},${edgeY}`;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <circle cx={0} cy={0} r={r + 1} />
        </clipPath>
      </defs>
      <path d={roughEllipse(0, 0, r + ring, r + ring, seed + 'rim', 0.9)} fill={C.ink} {...inkEdge} />
      <path d={roughEllipse(0, 0, r, r, seed + 'wh', 0.7)} fill={C.white} />
      {l < 0.97 ? (
        <g filter="url(#sh1)">
          <path d={roughEllipse(px, py, iris, iris, seed + 'ir', 0.5)} fill={C.teal} />
          <path d={roughEllipse(px, py, pupil, pupil, seed + 'pu', 0.4)} fill={C.ink} />
          <path d={roughEllipse(px - iris * 0.36, py - iris * 0.4, iris * 0.17, iris * 0.17, seed + 'hl', 0.3)} fill={C.white} />
        </g>
      ) : null}
      {l > 0.02 ? (
        <g clipPath={`url(#${id})`}>
          <path d={lidD} fill={C.teal} />
          <path d={lashD} fill="none" stroke={C.ink} strokeWidth={shut ? 12 : 9} strokeLinecap="round" />
          {shut
            ? [-0.5, 0, 0.5].map((u) => {
                // 감은 눈의 속눈썹: 선 아래로 짧게 셋
                const x = u * r;
                const y = -r * 0.12 * (1 - u * u) + r * 0.31 * (1 - u * u) * 1 + (u * u) * -r * 0.12;
                return <path key={u} d={`M${x},${y + 4} L${x + u * 14},${y + 26}`} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />;
              })
            : null}
        </g>
      ) : null}
    </g>
  );
};

/**
 * Astra: 이번 실험의 AI (GPT-6.3 아스트라). 청록 상자 머리에 큰 외눈 하나, 별 안테나, 가슴에 ASTRA 이름표.
 * 기준점: 두 발 사이 바닥 (0, 0). 배율 1에서 키 606px (머리 상자 316 x 262, 눈 지름 약 216). 눈만 쓰려면 AstraEye, 자리는 ASTRA.
 */
export const Astra: React.FC<{
  /** 고정 seed (모든 조각 모양에 섞인다). 같은 화면에 둘 이상이면 다르게 */
  seed?: string;
  /** 시선 [-1..1, -1..1] (오른쪽·아래가 +). 1이면 눈동자가 흰자 가장자리에 닿는다 */
  gaze?: [number, number];
  /** 눈꺼풀 0..1 (0 뜸, 1 감음: 귀 기울여 듣기). 깜빡임은 한 포즈만 1 */
  lid?: number;
  /** 크게 뜸 0..1 (알아낸 순간) */
  wide?: number;
  /** 눈동자만 따로 흔들림 0..1 (기본 0, 몸 떨림은 장면의 Cut이 준다) */
  boil?: number;
}> = ({seed = 'astra', gaze, lid, wide, boil}) => {
  const s = seed;
  const T = {x: -78, y: -232, w: 156, h: 142}; // 몸통
  const arm = (side: 1 | -1) => {
    const x0 = side * 70;
    const [hx, hy] = side > 0 ? ASTRA.handR : ASTRA.handL;
    const ang = Math.atan2(hy - -210, hx - x0);
    const nx = -Math.sin(ang) * 5.5;
    const ny = Math.cos(ang) * 5.5;
    const pts: Pt[] = [
      [x0 + nx, -210 + ny],
      [hx + nx, hy + ny],
      [hx - nx, hy - ny],
      [x0 - nx, -210 - ny],
    ];
    return (
      <g key={side} filter="url(#sh1)">
        <path d={roughPoly(pts, s + 'arm' + side, 0.3, 30)} fill={C.ink} {...inkEdge} />
        <path d={roughEllipse(hx, hy, 15, 15, s + 'hand' + side, 0.4)} fill={C.teal} />
      </g>
    );
  };
  const leg = (side: 1 | -1) => {
    const x = side * 30;
    return (
      <g key={side}>
        <path d={roughPoly([[x - 6, -96], [x + 6, -96], [x + 6, -10], [x - 6, -10]], s + 'leg' + side, 0.3, 30)} fill={C.ink} {...inkEdge} />
        <path d={roughEllipse(x + side * 8, -9, 22, 10, s + 'foot' + side, 0.4)} fill={C.ink} {...inkEdge} />
      </g>
    );
  };
  return (
    <g>
      {leg(-1)}
      {leg(1)}
      <path d={roughRect(T.x, T.y, T.w, T.h, 18, s + 'body', 0.9)} fill={C.teal} />
      <g filter="url(#sh1)">
        <path d={roughRect(-56, ASTRA.tag[1] - 21, 112, 42, 5, s + 'tag', 0.4)} fill={C.white} />
        <text x={0} y={ASTRA.tag[1] + 13} textAnchor="middle" fontFamily={FONTS.label} fontSize={38} letterSpacing={3} fill={C.ink}>
          ASTRA
        </text>
      </g>
      {arm(-1)}
      {arm(1)}
      {/* 안테나 */}
      <path d={roughPoly([[-5, -570], [5, -570], [5, HEAD.y + 6], [-5, HEAD.y + 6]], s + 'ant', 0.3, 30)} fill={C.ink} {...inkEdge} />
      <path d={roughPoly(star(0, -574, 32, 14), s + 'star', 0.4, 10)} fill={C.teal} filter="url(#sh1)" />
      {/* 머리 */}
      <g filter="url(#sh1)">
        <path d={roughRect(HEAD.x, HEAD.y, HEAD.w, HEAD.h, 40, s + 'head', 1)} fill={C.teal} />
      </g>
      <g transform={`translate(${EYE[0]} ${EYE[1]})`} filter="url(#sh1)">
        <AstraEye seed={s + '-eye'} gaze={gaze} lid={lid} wide={wide} boil={boil} />
      </g>
    </g>
  );
};
