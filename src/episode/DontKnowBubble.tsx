import React from 'react';
import {roughPoly, type Pt} from '../engine/rough';
import {C, FONTS} from '../tokens';

/** 얹을 자리 (tail="left" 기준. tail="right"면 x의 부호를 뒤집는다). tailTip 펼친 꼬리 끝, grip 펼친 판 아래 가장자리 가운데(손으로 잡는 곳), ballR 뭉치 반지름 */
export const DONT_KNOW_BUBBLE = {w: 360, h: 200, tailTip: [-134, 164] as Pt, grip: [20, 96] as Pt, ballR: 47};

/** 빨간 종이 위에 덧대는 밝기: 0 평평, 1 빛을 받는 면, 2 그늘진 면, 3 깊은 주름 */
const TONE = [{o: 0}, {fill: C.orange, o: 0.6}, {fill: C.redDark, o: 0.5}, {fill: C.redDark, o: 1}];

type V3 = [number, number, number];

/** 펼친 윤곽 (꼬리 왼쪽) */
const OUTLINE: Pt[] = [
  [-180, -56], [-173, -80], [-152, -95], [-60, -100], [60, -98], [154, -94], [174, -78], [180, -54],
  [179, 54], [172, 80], [150, 95], [40, 98], [-58, 98], DONT_KNOW_BUBBLE.tailTip, [-116, 97], [-152, 94], [-174, 78], [-180, 54],
];

/** 반쯤 구겨진 종이의 꼭짓점: 펼친 자리 [u, v] → 구겨진 자리 [x, y, 높이]. 가로 5 × 세로 4 + 꼬리 */
const COLS = [-180, -95, 0, 95, 180];
const ROWS = [-100, -35, 35, 100];
const HALF: V3[] = [
  [-116, -44, 4], [-78, -84, 14], [-6, -68, 0], [44, -88, 16], [118, -70, 6],
  [-128, -14, 14], [-70, -30, 2], [2, -26, 22], [56, -34, 0], [108, -16, 18],
  [-108, 26, 0], [-60, 30, 20], [-4, 34, 2], [60, 22, 22], [126, 28, 2],
  [-120, 74, 10], [-48, 70, 2], [14, 84, 14], [58, 68, 0], [102, 82, 10],
];

const LETTERS: {ch: string; x: number; y: number; r: number}[] = [
  {ch: '몰', x: -105, y: 40, r: -3},
  {ch: '라', x: 2, y: 42, r: 2},
  {ch: '요', x: 106, y: 39, r: -1.5},
];
const Letters: React.FC = () => (
  <>
    {LETTERS.map(({ch, x, y, r}) => (
      <text key={ch} transform={`translate(${x} ${y}) rotate(${r})`} textAnchor="middle" fontFamily={FONTS.subtitle} fontWeight={900} fontSize={118} fill={C.white}>
        {ch}
      </text>
    ))}
  </>
);

/** 세 점 → 세 점 아핀 변환 */
const affine = (a: Pt[], b: Pt[]) => {
  const [[x0, y0], [x1, y1], [x2, y2]] = a;
  const det = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
  const solve = (k: 0 | 1) => {
    const d1 = b[1][k] - b[0][k];
    const d2 = b[2][k] - b[0][k];
    const p = (d1 * (y2 - y0) - d2 * (y1 - y0)) / det;
    const q = (d2 * (x1 - x0) - d1 * (x2 - x0)) / det;
    return [p, q, b[0][k] - p * x0 - q * y0];
  };
  const [m0, m2, m4] = solve(0);
  const [m1, m3, m5] = solve(1);
  return `matrix(${[m0, m1, m2, m3, m4, m5].map((n) => n.toFixed(4)).join(' ')})`;
};

/** 면의 기울기로 밝기 단계를 고른다 (빛은 왼쪽 위) */
const toneOf = ([a, b, c]: V3[]) => {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  if (n[2] < 0) n = n.map((k) => -k);
  const lit = (n[0] * -0.5 + n[1] * -0.62 + n[2] * 0.6) / (Math.hypot(n[0], n[1], n[2]) || 1);
  return lit > 0.8 ? 1 : lit > 0.42 ? 0 : lit > 0.06 ? 2 : 3;
};

type Face = {pts: Pt[]; tone: number; ink?: string};

/** 접힌 면들. 종이를 모두 깐 다음 글자를 얹는다. ink가 있는 면에는 글자가 같이 접혀 보인다 */
const Facets: React.FC<{id: string; faces: Face[]}> = ({id, faces}) => (
  <g>
    {faces.map(({pts, tone}, i) => {
      const d = roughPoly(pts, `${id}-${i}`, 0.5, 18);
      const {fill, o} = TONE[tone];
      return (
        <g key={i}>
          <path d={d} fill={C.red} stroke={C.red} strokeWidth={1.4} strokeLinejoin="round" />
          {fill ? <path d={d} fill={fill} opacity={o} /> : null}
        </g>
      );
    })}
    {faces.map(({pts, ink}, i) =>
      ink ? (
        <g key={i}>
          <clipPath id={`${id}-${i}`}>
            <path d={`M${pts.map((p) => p.join(',')).join('L')}Z`} />
          </clipPath>
          <g clipPath={`url(#${id}-${i})`}>
            <g transform={ink}>
              <Letters />
            </g>
          </g>
        </g>
      ) : null,
    )}
  </g>
);

const Half: React.FC<{id: string; m: number}> = ({id, m}) => {
  const flat = (i: number): Pt => [COLS[i % 5] * m, ROWS[Math.floor(i / 5)]];
  const bent = (i: number): V3 => [HALF[i][0] * m, HALF[i][1], HALF[i][2]];
  const tris: number[][] = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++) {
      const [a, b, d, e] = [r * 5 + c, r * 5 + c + 1, r * 5 + c + 5, r * 5 + c + 6];
      tris.push(...((r + c) % 2 ? [[a, b, d], [b, e, d]] : [[a, b, e], [a, e, d]]));
    }
  const tail: Pt[] = [[-106, 66], [-52, 66], [-84, 100], [-122, 124]].map(([x, y]) => [x * m, y]);
  return (
    <Facets
      id={id}
      faces={[
        {pts: tail, tone: 2},
        ...tris.map((t): Face => {
          const v = t.map(bent);
          const pts = v.map(([x, y]): Pt => [x, y]);
          return {pts, tone: toneOf(v), ink: affine(t.map(flat), pts)};
        }),
      ]}
    />
  );
};

/** 뭉치의 꼭짓점: 바깥 14개 (모서리가 삐죽 나온다), 안쪽 6개 */
const BALL: V3[] = [
  [-33, -32, 4], [-14, -43, 10], [5, -41, 2], [17, -46, 12], [37, -32, 2], [41, -14, 8], [48, 4, 0],
  [41, 22, 10], [26, 41, 2], [8, 40, 12], [-9, 46, 0], [-30, 38, 10], [-40, 17, 0], [-47, -8, 10],
  [-21, -14, 30], [12, -20, 22], [27, 6, 34], [8, 19, 20], [-18, 19, 34], [-2, 1, 16],
];
const BALL_TRIS = [
  [0, 1, 14], [1, 2, 15], [1, 15, 14], [2, 3, 15], [3, 4, 15], [4, 5, 15], [5, 16, 15], [5, 6, 16], [6, 7, 16], [7, 8, 16], [8, 17, 16],
  [8, 9, 17], [9, 10, 17], [10, 18, 17], [10, 11, 18], [11, 12, 18], [12, 13, 18], [13, 14, 18], [13, 0, 14],
  [14, 15, 19], [15, 16, 19], [16, 17, 19], [17, 18, 19], [18, 14, 19],
];
/** 글자 조각이 비치는 면 (면마다 글자 판의 다른 자리를 본다: 읽히지 않고 '글자가 있던 종이'로만 보인다) */
const BALL_INK: Record<number, string> = {
  0: 'translate(-20 -30) rotate(-28) scale(0.6) translate(128 18)',
  2: 'translate(-12 -32) rotate(14) scale(0.6) translate(84 -14)',
  19: 'translate(8 -10) rotate(52) scale(0.6) translate(10 10)',
  20: 'translate(14 4) rotate(-16) scale(0.6) translate(-22 12)',
  11: 'translate(-16 30) rotate(30) scale(0.6) translate(-96 -24)',
  15: 'translate(-32 26) rotate(-8) scale(0.6) translate(104 -22)',
};

const Ball: React.FC<{id: string; m: number}> = ({id, m}) => (
  <Facets
    id={id}
    faces={BALL_TRIS.map((t, i) => {
      const v = t.map((k): V3 => [BALL[k][0] * m, BALL[k][1], BALL[k][2]]);
      const ink = BALL_INK[i];
      return {pts: v.map(([x, y]): Pt => [x, y]), tone: toneOf(v), ink: ink && (m < 0 ? `scale(-1 1) ${ink}` : ink)};
    })}
  />
);

/**
 * "몰라요"라고 적힌 빨간 종이 말풍선 (흰 글자). 펼친 것, 반쯤 구겨진 것, 종이 뭉치.
 * 기준점: 말풍선 판의 가운데 (뭉치는 뭉치 가운데). 크기: flat 360×200에 꼬리가 아래로 64 더, half 약 255×212 (꼬리 포함), ball 지름 약 94.
 * 손에 들릴 때는 grip이 손에 오게 놓는다 (flat: tail="left"면 translate(-20 -96), "right"면 translate(20 -96). ball은 그대로 손 위치에).
 * AiModel이 flat을 머리 옆에 들면 아래 모서리를 잡아야 얼굴을 가리지 않는다: 오른손 translate(120 -90), 왼손 translate(-120 -90).
 * 구겨지는 움직임은 장면이 state를 flat → half → ball로 바꿔 끼운다. 세 상태의 가운데가 같아 제자리에서 바뀐다.
 */
export const DontKnowBubble: React.FC<{
  /** flat 펼침, half 반쯤 구겨짐 (글자가 접혀 보인다), ball 손안에 들어가는 뭉치 */
  state?: 'flat' | 'half' | 'ball';
  /** 꼬리가 아래로 나와 기우는 쪽 = 말하는 이가 있는 쪽. 글자는 뒤집히지 않는다. ball에서는 주름 방향만 바뀐다 */
  tail?: 'left' | 'right';
  /** 가장자리 모양의 씨앗. 같은 말풍선이면 같은 값을 쓴다 */
  seed?: string;
}> = ({state = 'flat', tail = 'left', seed = 'dk'}) => {
  const m = tail === 'left' ? 1 : -1;
  const id = `dkb-${seed}-${state}-${tail}`;
  if (state === 'half') return <Half id={id} m={m} />;
  if (state === 'ball') return <Ball id={id} m={m} />;
  return (
    <g>
      <path d={roughPoly(OUTLINE.map(([x, y]): Pt => [x * m, y]), id, 0.9, 20)} fill={C.red} />
      <Letters />
    </g>
  );
};
