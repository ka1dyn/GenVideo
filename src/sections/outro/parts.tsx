import React from 'react';
import {CAST} from '../../shared/characters/presets';
import type {Look} from '../../shared/characters/Person';
import {C} from '../../tokens';
import {astraPoint} from '../../episode/Astra';
import {roughEllipse, roughPoly, roughRect} from '../../engine/rough';

/** 엑스트라 Look (CAST 체형을 물려받는다). 청록은 쓰지 않는다 */
export const LOOKS: Record<string, Look> = {
  a: {...CAST.man, hairStyle: 'bowl', outfit: 'hoodie', top: C.mustard, topDark: C.mustardDark, pants: C.slate, hair: C.hairBrown},
  b: {...CAST.woman, hairStyle: 'bun', outfit: 'sweater', top: C.red, topDark: C.redDark, stripes: undefined, clip: undefined, bottom: 'pants', pants: C.denim, hair: C.hairDark},
  c: {...CAST.man, hairStyle: 'curly', outfit: 'vest', top: C.blueLight, topDark: C.blue, pants: C.ink2, glasses: 'round'},
  d: {...CAST.woman, hairStyle: 'bob', outfit: 'shirt', top: C.orange, topDark: C.red, stripes: undefined, clip: undefined, bottom: 'pants', pants: C.grayDark, hair: C.hairDark},
  e: {...CAST.man, hairStyle: 'spiky', outfit: 'overalls', top: C.yellowSoft, topDark: C.mustard, pants: C.navy, hair: C.hairBrown},
  f: {...CAST.woman, hairStyle: 'twinbuns', outfit: 'turtle', top: C.blueDeep, topDark: C.navyDark, stripes: undefined, clip: undefined, bottom: 'pants', pants: C.ink2, hair: C.hairBrown},
};

/** 자물쇠. 기준점은 몸통 가운데. open 0 잠김 .. 1 열림 (고리가 올라가고 젖혀진다) */
export const PadLock: React.FC<{open?: number; color?: string; seed?: string}> = ({open = 0, color = C.white, seed = 'pl'}) => (
  <g>
    <path
      d="M-15,-6 L-15,-24 Q-15,-40 0,-40 Q15,-40 15,-24 L15,-6"
      fill="none"
      stroke={color}
      strokeWidth={8}
      strokeLinecap="round"
      transform={`translate(${open * 16} ${-open * 10}) rotate(${open * 34} 15 -6)`}
    />
    <path d={roughRect(-28, -8, 56, 44, 6, seed, 0.8)} fill={color} />
    <circle cx={0} cy={11} r={6} fill={C.blueDeep} />
    <rect x={-2.5} y={13} width={5} height={12} fill={C.blueDeep} />
  </g>
);

/** 스피커. 기준점은 몸통 가운데. waves 0..3: 보이는 소리 물결 수, slash: 빨간 사선 */
export const Speaker: React.FC<{waves?: number; slash?: number; seed?: string}> = ({waves = 0, slash = 0, seed = 'spk'}) => (
  <g>
    <path d={roughRect(-120, -50, 80, 100, 8, seed + 'b', 1)} fill={C.grayDark} />
    <path d="M-52,-50 L48,-120 L48,120 L-52,50 Z" fill={C.ink2} stroke={C.grayDark} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-34,-36 L38,-86 L38,-60 L-34,-14 Z" fill={C.gray} opacity={0.5} />
    {[0, 1, 2].map((i) =>
      i < waves ? (
        <path key={i} d={`M${86 + i * 46},${-40 - i * 22} Q${112 + i * 50},0 ${86 + i * 46},${40 + i * 22}`} fill="none" stroke={C.yellow} strokeWidth={12} strokeLinecap="round" />
      ) : null,
    )}
    {slash > 0 && (
      <g>
        <path d={`M${-140},${-130} L${-140 + 270 * slash},${-130 + 260 * slash}`} stroke={C.ink} strokeWidth={30} strokeLinecap="round" />
        <path d={`M${-140},${-130} L${-140 + 270 * slash},${-130 + 260 * slash}`} stroke={C.red} strokeWidth={20} strokeLinecap="round" />
      </g>
    )}
  </g>
);

/** 스위치(알약 모양). on 1 켜짐(노란, 손잡이 오른쪽) .. 0 꺼짐(회색, 손잡이 왼쪽). 기준점은 가운데, 폭 220 */
export const Toggle: React.FC<{on: number; seed?: string}> = ({on, seed = 'tg'}) => (
  <g>
    <path d={roughRect(-110, -54, 220, 108, 54, seed + 'a', 1)} fill={on > 0.5 ? C.yellow : C.gray} stroke={C.ink} strokeWidth={6} />
    <circle cx={-56 + 112 * on} cy={0} r={40} fill={C.white} stroke={C.ink} strokeWidth={6} />
  </g>
);

/** Astra가 (ax, ay)에 있을 때 화면 점 target을 눈에서 바로 보게 하는 look 값 (lean, tilt가 눈 자리를 옮기는 것을 반영) */
export const lookAt = (ax: number, ay: number, target: [number, number], pose: {size: number; lean?: number; tilt?: number; nod?: number}): [number, number] => {
  const l0: [number, number] = [target[0] - ax, target[1] - ay];
  const e = astraPoint('eye', {...pose, look: l0});
  return [target[0] - ax - e[0], target[1] - ay - e[1]];
};

/** 종이 메가폰. 기준점은 몸통 가운데, 좁은 쪽이 왼쪽(-185), 넓은 입이 오른쪽(+150) */
export const Megaphone: React.FC<{seed?: string}> = ({seed = 'mg'}) => (
  <g>
    <path d={roughRect(-10, 40, 40, 100, 8, seed + 'h', 1)} fill={C.grayDark} transform="rotate(8 0 60)" />
    <path d={roughRect(-190, -34, 46, 68, 8, seed + 'm', 1)} fill={C.grayDark} />
    <path d={roughPoly([[-150, -26], [150, -105], [150, 105], [-150, 26]], seed + 'c', 1.2, 14)} fill={C.orange} stroke={C.ink2} strokeWidth={5} strokeLinejoin="round" />
    <path d={roughPoly([[20, -58], [80, -77], [80, 77], [20, 58]], seed + 'b', 0.8, 8)} fill={C.yellowSoft} />
    <path d={roughEllipse(150, 0, 24, 108, seed + 'r', 1)} fill={C.ink2} />
    <path d={roughEllipse(150, 0, 12, 90, seed + 'i', 1)} fill={C.night} />
  </g>
);
