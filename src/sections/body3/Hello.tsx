import React from 'react';
import {Stroke} from '../../engine/paper';
import {C} from '../../tokens';

// 마커로 쓴 "Hello World". 기준점: 첫 글자 왼쪽 아래 (baseline y = 0). 대문자 높이 160, 키 큰 소문자 104, 작은 소문자 74.

type Glyph = {d: string; adv: number};

/** 글자별 획 (왼쪽부터). 빈 d는 띄어쓰기 */
export const HELLO: Glyph[] = [
  {d: 'M 4 -160 L 8 0 M 112 -160 L 116 2 M 6 -80 Q 62 -92 114 -82', adv: 150}, // H
  {d: 'M 6 -36 Q 30 -42 52 -44 Q 56 -72 32 -74 Q 4 -72 2 -36 Q 2 -2 34 -2 Q 52 -2 60 -14', adv: 76}, // e
  {d: 'M 16 -106 Q 6 -40 14 -2', adv: 40}, // l
  {d: 'M 16 -106 Q 6 -40 14 -2', adv: 40}, // l
  {d: 'M 30 -74 Q 2 -72 2 -36 Q 2 -2 30 -2 Q 58 -2 58 -36 Q 58 -72 30 -74', adv: 76}, // o
  {d: '', adv: 50},
  {d: 'M 4 -160 L 46 0 L 96 -110 L 146 0 L 188 -160', adv: 215}, // W
  {d: 'M 30 -74 Q 2 -72 2 -36 Q 2 -2 30 -2 Q 58 -2 58 -36 Q 58 -72 30 -74', adv: 76}, // o
  {d: 'M 8 -72 L 8 -2 M 8 -40 Q 14 -72 44 -68', adv: 58}, // r
  {d: 'M 16 -106 Q 6 -40 14 -2', adv: 40}, // l
  {d: 'M 48 -62 Q 28 -76 10 -60 Q -4 -36 10 -12 Q 30 4 48 -14 M 52 -106 L 50 -2', adv: 72}, // d
];

/** 글자 i가 시작하는 x */
export const helloX = (i: number) => HELLO.slice(0, i).reduce((a, g) => a + g.adv, 0);
export const HELLO_W = helloX(HELLO.length);
/** 대문자 높이, 키 큰 소문자 높이, 작은 소문자 높이 */
export const HELLO_H = {cap: 160, asc: 106, x: 74} as const;

/** letterP(i): 글자 i를 쓴 정도 0..1 */
export const Hello: React.FC<{letterP: (i: number) => number; w?: number; color?: string}> = ({letterP, w = 12, color = C.ink}) => (
  <g>
    {HELLO.map((g, i) =>
      g.d ? (
        <g key={i} transform={`translate(${helloX(i)} 0)`}>
          <Stroke d={g.d} color={color} w={w} p={letterP(i)} />
        </g>
      ) : null,
    )}
  </g>
);
