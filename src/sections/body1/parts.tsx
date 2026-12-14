import React from 'react';
import {roughRect, wobbleLine} from '../../engine/rough';
import {C} from '../../tokens';

/** 글줄이 적힌 작은 사실 카드. 기준점: 가운데. */
export const FactCard: React.FC<{w?: number; h?: number; tint?: string; seed: string}> = ({w = 120, h = 150, tint = C.blue, seed}) => (
  <g>
    <path d={roughRect(-w / 2, -h / 2, w, h, 6, seed, 1.2)} fill={C.white} stroke={C.ink} strokeWidth={3} />
    <path d={roughRect(-w / 2 + 12, -h / 2 + 12, w * 0.32, h * 0.22, 4, seed + 't', 0.8)} fill={tint} />
    {[0.1, 0.26, 0.42].map((k, i) => (
      <path key={i} d={wobbleLine([[-w / 2 + 14, -h / 2 + h * (0.5 + k)], [w / 2 - 14 - i * 12, -h / 2 + h * (0.5 + k)]], seed + i, 1)} fill="none" stroke={C.ink2} strokeWidth={4} strokeLinecap="round" />
    ))}
  </g>
);

/** 단어 타일. 글자 대신 줄 긋기(scribble)가 기본. 기준점: 가운데. */
export const WordTile: React.FC<{w?: number; h?: number; fill?: string; seed: string; lines?: number; children?: React.ReactNode}> = ({w = 380, h = 130, fill = C.white, seed, lines = 1, children}) => (
  <g>
    <path d={roughRect(-w / 2, -h / 2, w, h, 10, seed, 1.4)} fill={fill} stroke={C.ink} strokeWidth={4} />
    {children ??
      Array.from({length: lines}).map((_, i) => (
        <path key={i} d={wobbleLine([[-w / 2 + 40, (i - (lines - 1) / 2) * 34 + 4], [w / 2 - 40 - i * 50, (i - (lines - 1) / 2) * 34 + 4]], seed + 's' + i, 2)} fill="none" stroke={C.ink2} strokeWidth={9} strokeLinecap="round" />
      ))}
  </g>
);
