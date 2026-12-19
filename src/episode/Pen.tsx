import React from 'react';
import {roughEllipse, roughPoly, roughRect, type Pt} from '../engine/rough';
import {C} from '../tokens';

// 펜 한 자루와, 그 펜을 쥐고 쓰는 손. 펜 윗부분의 빨간 꼭지(누르는 단추)가 '펜 끝'으로 읽히는 점이다.

const rad = (d: number) => (d * Math.PI) / 180;
/** 점 p를 원점 둘레로 a도(시계 방향) 돌린다 */
const rot = ([x, y]: Pt, a: number): Pt => [x * Math.cos(rad(a)) - y * Math.sin(rad(a)), x * Math.sin(rad(a)) + y * Math.cos(rad(a))];

/** 펜 길이에 따른 치수 (꼭지가 위, 세운 모양 기준) */
const dims = (len: number) => {
  const w = Math.max(12, len * 0.085);
  const kh = w * 1.15;
  return {w, kh, kw: w * 0.86, top: -len / 2, amp: Math.min(1.2, Math.max(0.35, len / 600))};
};

/** 펜 꼭지의 반지름(대략, px). 꼭지를 가리키는 표시를 얹을 때 크기 기준 */
export const penKnobR = (len = 300) => dims(len).kw / 2;

/**
 * 펜의 기준점(가운데)에서 꼭지 가운데까지의 좌표.
 * @param len Pen의 len
 * @param angle Pen의 angle
 */
export const penKnob = (len = 300, angle = 90): Pt => {
  const {top, kh} = dims(len);
  return rot([0, top + kh / 2], angle);
};

/** 펜 그림 (세운 모양, 가운데가 원점, 꼭지가 위) */
const PenBody: React.FC<{len: number; seed: string}> = ({len, seed}) => {
  const {w, kh, kw, top, amp} = dims(len);
  const bot = len / 2;
  const bandH = w * 0.38;
  const bodyTop = top + kh - 2;
  const gripTop = bot - len * 0.3;
  const coneTop = bot - len * 0.09;
  const clipTop = bodyTop + bandH * 0.4;
  const clipBot = bodyTop + len * 0.34;
  const cw = w * 0.3;
  const hi = Math.max(3, w * 0.14);
  return (
    <g>
      {/* 몸통 */}
      <path d={roughRect(-w / 2, bodyTop, w, gripTop - bodyTop + 4, w * 0.18, seed + 'bd', amp)} fill={C.blue} />
      {/* 몸통 윗면의 밝은 띠 (왼쪽 위 빛) */}
      <path d={roughPoly([[-w / 2 + hi * 0.7, bodyTop + bandH + 4], [-w / 2 + hi * 1.9, bodyTop + bandH + 4], [-w / 2 + hi * 1.9, gripTop - 6], [-w / 2 + hi * 0.7, gripTop - 6]], seed + 'hl', amp * 0.4)} fill={C.blueLight} />
      {/* 손잡이 */}
      <path d={roughRect(-w * 0.49, gripTop, w * 0.98, coneTop - gripTop + 3, w * 0.12, seed + 'gp', amp)} fill={C.blueDeep} filter="url(#sh1)" />
      {/* 촉 */}
      <path d={roughPoly([[-w * 0.44, coneTop], [w * 0.44, coneTop], [w * 0.12, bot - w * 0.12], [-w * 0.12, bot - w * 0.12]], seed + 'cn', amp * 0.5)} fill={C.grayLight} />
      <path d={roughEllipse(0, bot - w * 0.08, w * 0.12, w * 0.12, seed + 'pt', 0.3)} fill={C.ink} />
      {/* 꼭지: 빨간 단추 */}
      <path d={roughRect(-kw / 2, top, kw, kh + bandH * 0.5, kw * 0.42, seed + 'kn', amp * 0.7)} fill={C.red} filter="url(#sh1)" />
      <path d={roughRect(-kw * 0.3, top + kh * 0.18, kw * 0.13, kh * 0.5, kw * 0.06, seed + 'kh', amp * 0.25)} fill={C.white} opacity={0.8} />
      {/* 꼭지 아래 고리 */}
      <path d={roughRect(-w * 0.53, bodyTop, w * 1.06, bandH, bandH * 0.3, seed + 'bn', amp * 0.6)} fill={C.white} filter="url(#sh1)" />
      {/* 클립 */}
      <path
        d={roughPoly([[w * 0.06, clipTop], [w * 0.06 + cw, clipTop], [w * 0.06 + cw, clipBot - cw * 0.6], [w * 0.06 + cw / 2, clipBot], [w * 0.06, clipBot - cw * 0.6]], seed + 'cl', amp * 0.5)}
        fill={C.white}
        filter="url(#sh1)"
      />
    </g>
  );
};

/**
 * 펜 한 자루 (빨간 꼭지를 누르는 펜). 책상에 놓인 펜, 꼭지 확대에 쓴다.
 * 기준점: 펜 가운데 (0, 0). 길이 len px (기본 300). 꼭지 위치는 penKnob(len, angle), 꼭지 크기는 penKnobR(len).
 * 꼭지 확대는 len을 키워서 그린다 (꼭지 지름 = len × 0.073. 화면 높이 1/3인 360px이면 len 4900). Cut s로 키우는 것보다 가장자리가 곱다.
 */
export const Pen: React.FC<{
  /** 펜 길이 px (기본 300) */
  len?: number;
  /** 기울기 도. 0 꼭지가 위, 90 꼭지가 오른쪽(책상에 누운 펜 기본), -90 꼭지가 왼쪽 */
  angle?: number;
  seed?: string;
}> = ({len = 300, angle = 90, seed = 'pen'}) => (
  <g transform={`rotate(${angle})`}>
    <PenBody len={len} seed={seed} />
  </g>
);

/** PenHand 안의 펜 길이 (px, 화면 크기) */
export const PEN_HAND_LEN = 470;

/** 기울지 않은 PenHand의 주요 점 (꼭지 기준, 펜이 아래로 곧게) */
const HAND_LOCAL = {
  grip: [0, 315] as Pt,
  tip: [0, 450] as Pt,
  wrist: [150, 600] as Pt,
};

/**
 * PenHand의 주요 점: 꼭지(0, 0) 기준 화면 좌표.
 * grip: 엄지와 검지가 펜을 쥔 곳, tip: 펜 끝(종이에 닿는 쪽, 가릴 곳), wrist: 손목 가운데 (이 아래를 가린다).
 * 가림띠는 tip과 wrist 중 위쪽 것보다 조금 위에 둔다.
 * @param tilt PenHand의 tilt
 */
export const penHandPoints = (tilt = 20): {grip: Pt; tip: Pt; wrist: Pt} => ({
  grip: rot(HAND_LOCAL.grip, tilt),
  tip: rot(HAND_LOCAL.tip, tilt),
  wrist: rot(HAND_LOCAL.wrist, tilt),
});

/**
 * 펜을 쥐고 글씨를 쓰는 오른손 (옆에서 본 모습). 손목 아래와 펜 끝은 장면이 가린다.
 * 기준점: 펜 꼭지 가운데 (0, 0). 꼭지에서 손목까지 약 600px, 너비 약 280px. 장면은 Cut x/y에 꼭지가 지나갈 좌표를 그대로 넣는다 (Cut s를 주면 penHandPoints 값에도 s를 곱한다).
 * 쥔 곳, 펜 끝, 손목 위치는 penHandPoints(tilt). 꼭지 크기는 penKnobR(PEN_HAND_LEN).
 */
export const PenHand: React.FC<{
  /** 펜 기울기 도. 양수면 꼭지가 오른쪽으로 눕는다. 0..40이 자연스럽다 (기본 20). 쓰는 동안 몇 도씩 바꾸면 손목이 까딱인다 */
  tilt?: number;
  /** 피부 색 (기본 C.skin) */
  skin?: string;
  /** 피부 그늘 색 (기본 C.skinShade) */
  shade?: string;
  seed?: string;
}> = ({tilt = 20, skin = C.skin, shade = C.skinShade, seed = 'penhand'}) => {
  const L = PEN_HAND_LEN;
  const {kh, top} = dims(L);
  const dy = -(top + kh / 2); // 꼭지 가운데를 원점으로
  const s = seed;
  // 손 덩어리: 펜 오른쪽 뒤, 아래로 손목까지
  const palm: Pt[] = [
    [14, 268],
    [44, 228],
    [96, 210],
    [152, 226],
    [194, 280],
    [218, 360],
    [220, 450],
    [200, 540],
    [196, 700],
    [96, 700],
    [92, 590],
    [70, 510],
    [40, 440],
    [14, 370],
  ];
  // 손바깥 그늘 (오른쪽 가장자리)
  const side: Pt[] = [
    [168, 250],
    [194, 280],
    [218, 360],
    [220, 450],
    [200, 540],
    [196, 700],
    [170, 700],
    [176, 540],
    [196, 450],
    [194, 360],
  ];
  // 접힌 가운뎃손가락 (펜 아래쪽 뒤)
  const curl: Pt[] = [
    [10, 352],
    [56, 352],
    [72, 386],
    [50, 418],
    [4, 418],
    [-16, 392],
  ];
  // 검지: 손등 마디에서 펜 위로 굽어 내려온다
  const index: Pt[] = [
    [52, 214],
    [98, 210],
    [104, 236],
    [56, 268],
    [16, 304],
    [-14, 318],
    [-30, 300],
    [-8, 276],
    [30, 240],
  ];
  return (
    <g transform={`rotate(${tilt})`}>
      <path d={roughPoly(palm, s + 'pm', 1)} fill={skin} />
      <path d={roughPoly(side, s + 'sd', 0.6)} fill={shade} />
      <path d={roughPoly(curl, s + 'cu', 0.5)} fill={skin} filter="url(#sh1)" />
      <g transform={`translate(0 ${dy})`}>
        <PenBody len={L} seed={s + 'pen'} />
      </g>
      <path d={roughPoly(index, s + 'ix', 0.5)} fill={skin} filter="url(#sh1)" />
      <path d={roughEllipse(-14, 304, 9, 7, s + 'in', 0.3)} fill={C.paper} opacity={0.7} transform="rotate(-30 -14 304)" />
      {/* 엄지: 손목 쪽에서 올라와 펜 앞을 누른다 */}
      <g transform="translate(26 362) rotate(-46)">
        <path d={roughEllipse(0, 0, 25, 58, s + 'th', 0.5)} fill={skin} filter="url(#sh2)" />
        <path d={roughEllipse(0, -40, 12, 13, s + 'nl', 0.3)} fill={C.paper} opacity={0.7} />
      </g>
    </g>
  );
};
