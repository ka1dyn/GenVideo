import React from 'react';
import {roughCircle, roughRect, type Pt} from '../engine/rough';
import {C, FONTS} from '../tokens';

/** 휴대폰 크기와 화면 사각형 (LockPhone 기준점 = 휴대폰 가운데, 배율 1 기준 px) */
export const PHONE = {
  w: 320,
  h: 660,
  /** 화면 사각형 (왼쪽 위 x, y, 너비, 높이) */
  screen: {x: -144, y: -314, w: 288, h: 628},
} as const;

/** 키 반지름 (px) */
export const KEY_R = 36;

/** 키 1~9, 0의 중심 좌표 (LockPhone 기준). 가림 종이 위에 마커로 키패드를 다시 그릴 때 이 자리를 쓴다 */
export const KEYS: Record<number, Pt> = {
  1: [-88, -46], 2: [0, -46], 3: [88, -46],
  4: [-88, 46], 5: [0, 46], 6: [88, 46],
  7: [-88, 138], 8: [0, 138], 9: [88, 138],
  0: [0, 230],
};

/** 비밀번호 동그라미 여섯 개의 중심 (왼쪽부터) */
export const DOTS: Pt[] = [0, 1, 2, 3, 4, 5].map((i) => [(i - 2.5) * 38, -170] as Pt);

/** 가림 종이 사각형 (내려앉은 자리, LockPhone 기준). 화면보다 조금 크고 테두리 안쪽에 들어간다 */
export const COVER = {x: -147, y: -317, w: 294, h: 634} as const;

/** 가림 종이 위치 (내려앉은 자리에서 얼마나 옮기고 돌렸는지) */
export type CoverPos = {coverX?: number; coverY?: number; coverR?: number};

/** 가림 종이 위의 점(내려앉은 자리 기준 좌표)을 지금 가림 종이 위치로 옮긴 LockPhone 좌표. 움직이는 종이에 마커를 붙일 때 */
export const onCover = ([x, y]: Pt, {coverX = 0, coverY = 0, coverR = 0}: CoverPos): Pt => {
  const cx = COVER.x + COVER.w / 2;
  const cy = COVER.y + COVER.h / 2;
  const a = (coverR * Math.PI) / 180;
  const dx = x - cx;
  const dy = y - cy;
  return [cx + coverX + dx * Math.cos(a) - dy * Math.sin(a), cy + coverY + dx * Math.sin(a) + dy * Math.cos(a)];
};

/**
 * 상표 없는 휴대폰의 숫자 키패드 잠금 화면. 화면을 가리는 빈 가림 종이를 얹을 수 있다.
 * 기준점: 휴대폰 가운데 (0, 0). 배율 1에서 320 × 660px (클로즈업). 손에 들린 작은 크기는 장면이 Cut s로 줄인다.
 * 좌표: PHONE.screen, KEYS (키 중심), DOTS, COVER, onCover(). ThumbHand와 함께 쓰는 법은 npm run lib -- ThumbHand.
 */
export const LockPhone: React.FC<{
  /** 채운 비밀번호 동그라미 수 0~6 */
  filled?: number;
  /** 가림 종이를 얹는가 */
  cover?: boolean;
  /** 가림 종이 가로 이동 px (0 = 화면 위에 내려앉은 자리) */
  coverX?: number;
  /** 가림 종이 세로 이동 px (0 = 내려앉은 자리, 음수 = 위). 화면을 다 벗어나려면 -700 안팎 */
  coverY?: number;
  /** 가림 종이 각도 (도, 종이 가운데 기준) */
  coverR?: number;
  /** 가림 종이 위에 그릴 것 (가림 종이 좌표 = LockPhone 좌표, 종이와 함께 움직인다) */
  onPaper?: React.ReactNode;
  seed?: string;
}> = ({filled = 0, cover = false, coverX = 0, coverY = 0, coverR = 0, onPaper, seed = 'lp'}) => {
  const s = PHONE.screen;
  const moving = Math.abs(coverX) + Math.abs(coverY) + Math.abs(coverR) > 0.5;
  const ccx = COVER.x + COVER.w / 2;
  const ccy = COVER.y + COVER.h / 2;
  return (
    <g>
      {/* 몸체 */}
      <path d={roughRect(-PHONE.w / 2, -PHONE.h / 2, PHONE.w, PHONE.h, 46, seed + 'body', 1)} fill={C.ink2} />
      {/* 화면 */}
      <path d={roughRect(s.x, s.y, s.w, s.h, 32, seed + 'scr', 0.6)} fill={C.blueDeep} />
      <path d={roughCircle(0, -292, 7, seed + 'cam', 0.3)} fill={C.night} />
      {/* 비밀번호 동그라미 */}
      {DOTS.map(([x, y], i) =>
        i < filled ? (
          <path key={i} d={roughCircle(x, y, 11, seed + 'd' + i, 0.3)} fill={C.paper} />
        ) : (
          <path key={i} d={roughCircle(x, y, 9.5, seed + 'd' + i, 0.3)} fill="none" stroke={C.paper} strokeWidth={3.5} />
        ),
      )}
      {/* 키 */}
      {Object.entries(KEYS).map(([n, [x, y]]) => (
        <g key={n}>
          <path d={roughCircle(x, y, KEY_R, seed + 'k' + n, 0.5)} fill={C.blue} filter="url(#sh1)" />
          <text x={x} y={y + 15} textAnchor="middle" fontFamily={FONTS.stamp} fontSize={42} fill={C.white}>
            {n}
          </text>
        </g>
      ))}
      {/* 가림 종이 */}
      {cover ? (
        <g transform={`translate(${coverX} ${coverY}) rotate(${coverR} ${ccx} ${ccy})`}>
          <path d={roughRect(COVER.x, COVER.y, COVER.w, COVER.h, 10, seed + 'cov', 1.1)} fill={C.white} filter={moving ? 'url(#sh2)' : 'url(#sh1)'} />
          {onPaper}
        </g>
      ) : null}
    </g>
  );
};
