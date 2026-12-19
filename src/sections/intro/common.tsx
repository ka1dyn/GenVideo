import type {Look} from '../../shared/characters/Person';
import {CAST} from '../../shared/characters/presets';
import {C} from '../../tokens';

/** 옆 손님, 옆 승객: CAST.man의 그림체에 머리와 옷만 바꾼 엑스트라 */
export const EXTRA_A: Look = {...CAST.man, hairStyle: 'curly', hair: C.hairBrown, top: C.mustard, topDark: C.mustardDark, pants: C.navy, shoes: C.ink2};
export const EXTRA_B: Look = {...CAST.man, hairStyle: 'bob', hair: C.ink2, top: C.blue, topDark: C.blueDeep, pants: C.slate, shoes: C.shoeBrown};

import React from 'react';
import {roughCircle, roughPoly} from '../../engine/rough';
import {jit, useT} from '../../engine/stop';
import {ClipCard} from '../../episode/ClipCard';

const SCREENS = [C.slate, C.blueDeep, C.brassDark, C.navy, C.grayDark] as const;

/** 작은 영상 창: 가린 휴대폰과 엄지가 아주 작게 담긴 ClipCard (06 벽, 07 길 시작). 청록은 쓰지 않는다 */
export const MiniClip: React.FC<{h: number; seed: string; pick?: number}> = ({h, seed, pick = 0}) => {
  const {idx} = useT();
  const k = h / 150;
  const wob = jit(seed + 'th', Math.floor(idx / 3), 1) * 6;
  return (
    <ClipCard h={h} seed={seed} screen={SCREENS[pick % SCREENS.length]} progress={0.2 + ((pick * 0.137) % 0.6)} boil={0.3}>
      <g transform={`scale(${k})`}>
        <path d={roughPoly([[-30, -46], [30, -46], [30, 50], [-30, 50]], seed + 'ph', 1)} fill={C.navyDark} />
        <path d={roughPoly([[-34, -52], [14, -52], [18, 22], [-26, 40]], seed + 'cv', 1.2)} fill={C.skin} />
        <path d={roughCircle(24 + wob * 0.3, 14 - Math.abs(wob), 9, seed + 'tb', 0.8)} fill={C.skinShade} />
      </g>
    </ClipCard>
  );
};
