import React from 'react';
import {roughCircle, roughRect} from '../engine/rough';
import {C} from '../tokens';

/** 세금 서류의 폭 (px). Shredded에 w={TAX_W} h={TAX_H}로 넘긴다 */
export const TAX_W = 300;
/** 세금 서류의 높이 (px) */
export const TAX_H = 390;

/** 도장의 가운데 (서류 왼쪽 위 기준) [x, y]. 반지름 약 42 */
export const TAX_SEAL: [number, number] = [214, 310];

/**
 * 세금 서류 한 장: 초록 테두리 판, 연두 머리 띠, 큰 칸 표 하나, 큰 체크 표시, 큰 빨간 도장. 읽을 수 있는 글자 없음.
 * 기준점: 왼쪽 위 (0, 0), 크기 300×390 고정 (TAX_W×TAX_H). Shredded의 children으로 그대로 넣는다. 필터 없음.
 */
export const TaxSheet: React.FC<{
  /** 도형 seed. 같은 seed면 늘 같은 모양 */
  seed?: string;
}> = ({seed = 'tax'}) => {
  const s = (k: string) => seed + k;
  const [sx, sy] = TAX_SEAL;
  return (
    <g>
      {/* 초록 판 + 흰 속지 = 굵은 테두리 */}
      <path d={roughRect(0, 0, TAX_W, TAX_H, 3, s('base'), 1)} fill={C.green} />
      <path d={roughRect(14, 14, TAX_W - 28, TAX_H - 28, 2, s('in'), 0.6)} fill={C.white} />

      {/* 머리 띠: 연두 띠에 굵은 제목 막대 하나 */}
      <path d={roughRect(14, 14, TAX_W - 28, 72, 2, s('head'), 0.5)} fill={C.greenLight} />
      <rect x={36} y={40} width={170} height={20} fill={C.ink} />

      {/* 큰 칸 표: 연두 항목 열 + 빈 칸, 두 줄 */}
      <rect x={30} y={108} width={84} height={120} fill={C.greenLight} />
      <g stroke={C.ink2} strokeWidth={5} fill="none" strokeLinejoin="round">
        <rect x={30} y={108} width={240} height={120} />
        <line x1={114} y1={108} x2={114} y2={228} />
        <line x1={30} y1={168} x2={270} y2={168} />
      </g>

      {/* 큰 체크 표시 */}
      <rect x={34} y={262} width={48} height={48} fill={C.white} stroke={C.ink2} strokeWidth={5} />
      <path d="M40 284 L54 302 L90 250" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />

      {/* 큰 빨간 도장 */}
      <g transform={`rotate(-12 ${sx} ${sy})`} opacity={0.9}>
        <path d={roughCircle(sx, sy, 42, s('seal'), 0.6)} fill={C.red} />
        <path d={roughCircle(sx, sy, 32, s('sealIn'), 0.5)} fill={C.white} />
        <rect x={sx - 18} y={sy - 14} width={36} height={10} fill={C.red} />
        <rect x={sx - 18} y={sy + 4} width={36} height={10} fill={C.red} />
      </g>
    </g>
  );
};
