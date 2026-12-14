import React from 'react';
import {roughRect} from '../../engine/rough';
import {C, LINE} from '../../tokens';

/** 문제 카드: 아는 질문(글줄 셋) 또는 낯선 질문(마커로 휘갈김). 기준점은 카드 가운데, 150 x 200 */
export const QuestionCard: React.FC<{unknown?: boolean; seed: string}> = ({unknown, seed}) => (
  <g>
    <path d={roughRect(-75, -100, 150, 200, 6, seed, 1.5)} fill={C.white} stroke={C.grayLight} strokeWidth={2} />
    {unknown ? (
      <path
        d="M-44,-52 C-10,-84 40,-60 16,-30 C-10,0 -48,-18 -30,24 C-14,62 44,50 40,6 C36,-24 -6,-10 8,16"
        fill="none"
        stroke={C.ink2}
        strokeWidth={LINE.marker}
        strokeLinecap="round"
      />
    ) : (
      [-46, -4, 38].map((y, i) => (
        <path key={i} d={`M-48,${y} L${i === 2 ? 8 : 48},${y}`} stroke={C.ink2} strokeWidth={LINE.marker} strokeLinecap="round" opacity={0.85} />
      ))
    )}
  </g>
);
