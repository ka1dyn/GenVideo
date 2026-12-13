import React from 'react';
import {roughEllipse, roughPoly, smoothClosed, type Pt} from '../../engine/rough';
import {jit, rnd, useT} from '../../engine/stop';
import {C} from '../../tokens';

// 종이 인형 사람: 채널 캐릭터와 엑스트라의 공용 뼈대. 설명은 Person의 JSDoc.

/** 눈 모양 */
export type Eyes = 'open' | 'closed' | 'happy' | 'wide' | 'half' | 'wink';
/** 입 모양 */
export type Mouth = 'flat' | 'smile' | 'grin' | 'open' | 'o' | 'frown' | 'smirk' | 'wavy';
/** 손 모양 */
export type HandShape = 'open' | 'fist' | 'point';

/** 생김새 (CAST 항목) */
export type Look = {
  skin: string;
  skinShade: string;
  hair: string;
  hairStyle: 'side' | 'bob';
  /** 겉옷(스웨터·카디건) 색과 진한 색(밑단·소매 끝) */
  top: string;
  topDark: string;
  outfit: 'sweater' | 'cardigan';
  /** 안에 입은 셔츠 색 (깃·밑단·소매 끝으로 보임) */
  inner: string;
  pants: string;
  shoes: string;
  glasses?: boolean;
  /** 머리핀 색 (없으면 생략) */
  clip?: string;
  /** 속눈썹 */
  lashes?: boolean;
  /** 어깨 반폭 */
  shoulder?: number;
};

/** 표정 (Head·Person 공통). 프리셋은 FACE */
export type FaceProps = {
  eyes?: Eyes;
  mouth?: Mouth;
  /** 눈썹 전체를 올림(px) */
  brow?: number;
  /** 한쪽 눈썹만 더 올림(px) */
  browL?: number;
  browR?: number;
  /** 눈썹 기울기(도): + 안쪽 끝이 올라감(걱정), - 안쪽 끝이 내려감(화남·진지) */
  browTilt?: number;
  /** 시선 [-1..1, -1..1] (오른쪽·아래가 +) */
  gaze?: [number, number];
  /** 깜빡임: 한 포즈만 true로 */
  blink?: boolean;
  /** 볼 터치 0..1 */
  blush?: number;
};

/** 몸 포즈 (Person). 프리셋은 POSE, 손 위치로 정하려면 reach() */
export type BodyProps = {
  /** 어깨 각도(도): 0 내림, 90 옆으로 수평, 180 위로, 음수는 몸 앞쪽으로 */
  armL?: number;
  armR?: number;
  /** 팔꿈치 굽힘(도): + 아래팔이 몸 쪽(안쪽)으로 접힘 */
  elbowL?: number;
  elbowR?: number;
  handL?: HandShape;
  handR?: HandShape;
  /** 다리 각도(도): + 바깥으로 벌림 (걷기에서 번갈아) */
  legL?: number;
  legR?: number;
  /** 고개 기울기(도) */
  headTilt?: number;
  /** 고개 돌림 -1..1 (얼굴이 화면 오른쪽을 보면 +) */
  turn?: number;
  /** 상체 기울기(도) */
  lean?: number;
  /** 몸 전체 위아래 (걷기 통통 튀기, 음수가 위) */
  bob?: number;
  sit?: boolean;
  /** 손에 든 것 (손 위치에 똑바로 선 채로 그려짐) */
  holdL?: React.ReactNode;
  holdR?: React.ReactNode;
};

export type PersonProps = {uid: string; look: Look; /** 조각마다 포즈별 미세 흔들림 0..1 (기본 1) */ boil?: number} & FaceProps &
  BodyProps;

// ---- 치수 (기준점 = 발 사이 바닥, 위가 -) ----
const HIP_Y = -214;
const LEG_X = 22;
const LEG_LEN = 196;
const LEG_LEN_SIT = 104;
const SIT_DROP = 92;
const SHOULDER_Y = -384;
const UPPER = 98;
const FORE = 90;
const NECK_Y = -404;
const HEAD_Y = -486;

const INK = C.ink;
/** 같은 색 조각이 겹칠 때 경계를 보이게 하는 얇은 솔기 */
const SEAM = 'rgba(0,0,0,0.16)';

const jitter = (pts: Pt[], seed: string, amp: number): Pt[] =>
  pts.map(([x, y], i) => [x + (rnd(`${seed}x${i}`) - 0.5) * 2 * amp, y + (rnd(`${seed}y${i}`) - 0.5) * 2 * amp]);

/** 손으로 오린 둥근 조각: 점들을 지나는 부드러운 곡선 + 작은 흔들림 */
const blob = (pts: Pt[], seed: string, amp = 0.8) => smoothClosed(jitter(pts, seed, amp));

const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return out;
};

/** 금색 할핀 (종이 인형 관절) */
const Pin: React.FC<{x?: number; y?: number}> = ({x = 0, y = 0}) => (
  <g>
    <circle cx={x} cy={y} r={3.6} fill={C.brass} />
    <circle cx={x} cy={y} r={3.6} fill="none" stroke={C.brassDark} strokeWidth={1.3} />
    <circle cx={x - 1} cy={y - 1} r={1.1} fill="#fff" opacity={0.55} />
  </g>
);

// ---------------------------------------------------------------- 얼굴

const Eye: React.FC<{x: number; y: number; kind: Eyes; gx: number; gy: number; skin: string; side: -1 | 1; lashes?: boolean}> = ({
  x,
  y,
  kind,
  gx,
  gy,
  skin,
  side,
  lashes,
}) => {
  const k = kind === 'wink' ? (side < 0 ? 'open' : 'happy') : kind;
  const lash =
    lashes && (k === 'open' || k === 'wide') ? (
      <path
        d={
          k === 'wide'
            ? `M${x + side * 8},${y - 7.5} Q${x + side * 11},${y - 9} ${x + side * 13.5},${y - 8}`
            : `M${x + side * 4.6},${y - 5.8} Q${x + side * 7.5},${y - 7.6} ${x + side * 9.6},${y - 6.9}`
        }
        fill="none"
        stroke={INK}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
    ) : null;
  if (k === 'closed')
    return <path d={`M${x - 8},${y} Q${x},${y + 6} ${x + 8},${y}`} fill="none" stroke={INK} strokeWidth={3.6} strokeLinecap="round" />;
  if (k === 'happy')
    return <path d={`M${x - 8},${y + 4} Q${x},${y - 7} ${x + 8},${y + 4}`} fill="none" stroke={INK} strokeWidth={3.6} strokeLinecap="round" />;
  if (k === 'wide')
    return (
      <g>
        {lash}
        <circle cx={x} cy={y} r={11} fill={C.white} stroke={INK} strokeWidth={2.6} />
        <circle cx={x + gx * 4} cy={y + gy * 4} r={4.6} fill={INK} />
        <circle cx={x + gx * 4 - 1.6} cy={y + gy * 4 - 1.8} r={1.5} fill="#fff" />
      </g>
    );
  const ex = x + gx * 4;
  const ey = y + gy * 3;
  return (
    <g>
      {lash}
      <ellipse cx={ex} cy={ey} rx={6.2} ry={8.2} fill={INK} />
      <circle cx={ex - 1.8} cy={ey - 3.2} r={2.1} fill="#fff" opacity={0.9} />
      {k === 'half' ? (
        <g>
          <path d={`M${x - 10},${y - 10} L${x + 10},${y - 10} L${x + 10},${y + 0.5} Q${x},${y - 2} ${x - 10},${y + 0.5}Z`} fill={skin} />
          <path d={`M${x - 9},${y + 0.5} Q${x},${y - 2} ${x + 9},${y + 0.5}`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

const MouthShape: React.FC<{x: number; y: number; kind: Mouth}> = ({x, y, kind}) => {
  const st = {fill: 'none', stroke: INK, strokeWidth: 3.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  switch (kind) {
    case 'flat':
      return <path d={`M${x - 10},${y + 1} Q${x},${y + 2.5} ${x + 10},${y + 1}`} {...st} />;
    case 'smile':
      return <path d={`M${x - 13},${y - 1} Q${x},${y + 10} ${x + 13},${y - 1}`} {...st} />;
    case 'grin':
      return (
        <g>
          <path d={`M${x - 17},${y - 3} Q${x},${y + 21} ${x + 17},${y - 3} Q${x},${y + 1} ${x - 17},${y - 3}Z`} fill={INK} />
          <path d={`M${x - 13},${y - 0.5} Q${x},${y + 3} ${x + 13},${y - 0.5} L${x + 11},${y + 3} Q${x},${y + 6} ${x - 11},${y + 3}Z`} fill="#fff" />
          <path d={`M${x - 7},${y + 11} Q${x},${y + 6} ${x + 7},${y + 11} Q${x},${y + 15} ${x - 7},${y + 11}Z`} fill={C.blush} />
        </g>
      );
    case 'open':
      return (
        <g>
          <ellipse cx={x} cy={y + 3} rx={10} ry={7.5} fill={INK} />
          <ellipse cx={x} cy={y + 7} rx={6} ry={3} fill={C.blush} />
        </g>
      );
    case 'o':
      return <ellipse cx={x} cy={y + 3} rx={7} ry={9} fill={INK} />;
    case 'frown':
      return <path d={`M${x - 12},${y + 6} Q${x},${y - 4} ${x + 12},${y + 6}`} {...st} />;
    case 'smirk':
      return <path d={`M${x - 10},${y + 3} Q${x + 3},${y + 7} ${x + 13},${y - 3}`} {...st} />;
    case 'wavy':
      return <path d={`M${x - 13},${y + 3} Q${x - 9},${y - 2} ${x - 4},${y + 2} T${x + 5},${y + 2} T${x + 13},${y + 1}`} {...st} strokeWidth={3.4} />;
  }
};

/** 머리 (얼굴 클로즈업용으로 따로 써도 된다). 기준점: 머리 중심. */
export const Head: React.FC<{uid: string; look: Look; turn?: number} & FaceProps> = ({
  uid,
  look,
  turn = 0,
  eyes = 'open',
  mouth = 'smile',
  brow = 0,
  browL = 0,
  browR = 0,
  browTilt = 0,
  gaze = [0, 0],
  blink = false,
  blush = 0.55,
}) => {
  const fx = turn * 12;
  const hx = turn * 3;
  const eyeY = 4;
  const ex = 21;
  const e: Eyes = blink ? 'closed' : eyes;
  const browY = -19 - brow;
  const earL = -54 + Math.max(0, turn) * 6;
  const earR = 54 + Math.min(0, turn) * 6;
  return (
    <g>
      {/* 뒷머리 (단발) */}
      {look.hairStyle === 'bob' ? (
        <path
          d={blob(
            [
              [-64 + hx, -30],
              [-58 + hx, -64],
              [-30 + hx, -84],
              [6 + hx, -88],
              [38 + hx, -80],
              [62 + hx, -58],
              [68 + hx, -22],
              [70 + hx, 16],
              [70 + hx, 44],
              [58 + hx, 56],
              [36 + hx, 52],
              [-36 + hx, 52],
              [-58 + hx, 56],
              [-70 + hx, 44],
              [-70 + hx, 16],
            ],
            uid + 'hb',
            0.9,
          )}
          fill={look.hair}
        />
      ) : null}
      {/* 귀 */}
      {[earL, earR].map((x, i) => (
        <g key={i}>
          <path d={roughEllipse(x, 8, 11, 13, uid + 'ear' + i, 0.4)} fill={look.skin} />
          <path d={`M${x + (i ? -3 : 3)},${2} Q${x + (i ? 4 : -4)},${8} ${x + (i ? -2 : 2)},${14}`} fill="none" stroke={look.skinShade} strokeWidth={3} strokeLinecap="round" />
        </g>
      ))}
      {/* 얼굴 */}
      <path d={roughEllipse(0, 0, 56, 60, uid + 'face', 0.7)} fill={look.skin} />
      {/* 볼 */}
      {blush > 0 ? (
        <g opacity={0.42 * blush}>
          <ellipse cx={-33 + fx * 0.8} cy={25} rx={10.5} ry={6.5} fill={C.blush} />
          <ellipse cx={33 + fx * 0.8} cy={25} rx={10.5} ry={6.5} fill={C.blush} />
        </g>
      ) : null}
      {/* 눈 */}
      <Eye x={-ex + fx} y={eyeY} kind={e} gx={gaze[0]} gy={gaze[1]} skin={look.skin} side={-1} lashes={look.lashes} />
      <Eye x={ex + fx} y={eyeY} kind={e} gx={gaze[0]} gy={gaze[1]} skin={look.skin} side={1} lashes={look.lashes} />
      {/* 안경 */}
      {look.glasses ? (
        <g fill="none" stroke={INK} strokeWidth={3.4} strokeLinejoin="round">
          <rect x={-ex + fx - 16} y={eyeY - 12} width={32} height={25} rx={10} fill="#fff" fillOpacity={0.14} />
          <rect x={ex + fx - 16} y={eyeY - 12} width={32} height={25} rx={10} fill="#fff" fillOpacity={0.14} />
          <path d={`M${-ex + fx + 16},${eyeY - 3} Q${fx},${eyeY - 8} ${ex + fx - 16},${eyeY - 3}`} />
          <path d={`M${-ex + fx - 16},${eyeY - 4} L${earL + 6},${eyeY - 6}`} strokeWidth={3} />
          <path d={`M${ex + fx + 16},${eyeY - 4} L${earR - 6},${eyeY - 6}`} strokeWidth={3} />
        </g>
      ) : null}
      {/* 눈썹 (종이 띠) */}
      {[-1, 1].map((side) => {
        const raise = side < 0 ? browL : browR;
        const x = side * ex + fx;
        const y = browY - raise - (look.glasses ? 3 : 0);
        return (
          <path
            key={side}
            d={`M${x - 9},${y + 1} Q${x},${y - 3} ${x + 9},${y + 1}`}
            fill="none"
            stroke={look.hair === C.hairBrown ? '#3b2318' : INK}
            strokeWidth={5}
            strokeLinecap="round"
            transform={`rotate(${side < 0 ? -browTilt : browTilt} ${x} ${y})`}
          />
        );
      })}
      {/* 코 */}
      <path d={`M${fx * 1.25 - 1},${13} Q${fx * 1.25 + 5},${21} ${fx * 1.25 - 3},${23}`} fill="none" stroke={look.skinShade} strokeWidth={3.6} strokeLinecap="round" />
      <MouthShape x={fx} y={35} kind={mouth} />
      {/* 앞머리 */}
      {look.hairStyle === 'side' ? (
        <g filter="url(#sh1)">
          <path
            d={blob(
              [
                [-55 + hx, 12],
                [-61 + hx, -16],
                [-60 + hx, -42],
                [-46 + hx, -64],
                [-20 + hx, -77],
                [10 + hx, -79],
                [38 + hx, -70],
                [56 + hx, -50],
                [62 + hx, -22],
                [58 + hx, 6],
                [51 + hx, -9],
                [44 + hx, -24],
                [24 + hx, -33],
                [2 + hx, -37],
                [-14 + hx, -33],
                [-30 + hx, -22],
                [-44 + hx, -20],
                [-49 + hx, -4],
              ],
              uid + 'hs',
              0.7,
            )}
            fill={look.hair}
          />
          <path d={`M${-34 + hx},${-56} Q${-6 + hx},${-70} ${26 + hx},${-62}`} fill="none" stroke="#fff" strokeOpacity={0.16} strokeWidth={7} strokeLinecap="round" />
        </g>
      ) : null}
      {look.hairStyle === 'bob' ? (
        <g filter="url(#sh1)">
          <path
            d={blob(
              [
                [-64 + hx, 46],
                [-68 + hx, 6],
                [-64 + hx, -36],
                [-44 + hx, -68],
                [-10 + hx, -80],
                [26 + hx, -78],
                [52 + hx, -62],
                [66 + hx, -30],
                [68 + hx, 8],
                [64 + hx, 46],
                [54 + hx, 50],
                [50 + hx, 12],
                [42 + hx, -8],
                [24 + hx, -22],
                [2 + hx, -32],
                [-22 + hx, -38],
                [-40 + hx, -36],
                [-50 + hx, -14],
                [-52 + hx, 46],
              ],
              uid + 'hf',
              0.7,
            )}
            fill={look.hair}
          />
          <path d={`M${-40 + hx},${-58} Q${-6 + hx},${-74} ${30 + hx},${-64}`} fill="none" stroke="#fff" strokeOpacity={0.15} strokeWidth={7} strokeLinecap="round" />
          {look.clip ? (
            <g transform={`translate(${-42 + hx} ${-44}) rotate(-38)`}>
              <rect x={-14} y={-4.5} width={28} height={9} rx={4.5} fill={look.clip} />
              <rect x={-10} y={-2.2} width={10} height={3} rx={1.5} fill="#fff" opacity={0.45} />
            </g>
          ) : null}
        </g>
      ) : null}
    </g>
  );
};

// ---------------------------------------------------------------- 몸

const Hand: React.FC<{y: number; kind: HandShape; inner: number; skin: string; shade: string; uid: string}> = ({y, kind, inner, skin, shade, uid}) => {
  if (kind === 'point')
    return (
      <g>
        <path d={roughPoly([[-5 + inner * 2, y + 4], [5 + inner * 2, y + 4], [5 + inner * 2, y + 36], [-5 + inner * 2, y + 36]], uid + 'fg', 0.4)} fill={skin} />
        <circle cx={inner * 2} cy={y + 36} r={5} fill={skin} />
        <path d={roughEllipse(0, y + 2, 15, 15, uid + 'pf', 0.5)} fill={skin} />
        <path d={`M${-8},${y + 8} Q${0},${y + 12} ${8},${y + 8}`} fill="none" stroke={shade} strokeWidth={2.4} strokeLinecap="round" />
      </g>
    );
  if (kind === 'fist')
    return (
      <g>
        <path d={roughEllipse(0, y + 4, 15, 15, uid + 'fs', 0.5)} fill={skin} />
        <path d={roughEllipse(inner * 9, y - 1, 6, 8, uid + 'ft', 0.3)} fill={skin} />
        <path d={`M${-8},${y + 9} Q${0},${y + 13} ${8},${y + 9}`} fill="none" stroke={shade} strokeWidth={2.4} strokeLinecap="round" />
      </g>
    );
  return (
    <g>
      <path d={roughEllipse(0, y + 8, 14.5, 18, uid + 'hd', 0.5)} fill={skin} />
      <g transform={`translate(${inner * 12.5} ${y + 2}) rotate(${-inner * 30})`}>
        <path d={roughEllipse(0, 0, 6, 11, uid + 'th', 0.3)} fill={skin} />
      </g>
    </g>
  );
};

const Arm: React.FC<{
  side: -1 | 1;
  x: number;
  angle: number;
  elbow: number;
  hand: HandShape;
  look: Look;
  uid: string;
  hold?: React.ReactNode;
  wobA: number;
  wobE: number;
}> = ({side, x, angle, elbow, hand, look, uid, hold, wobA, wobE}) => {
  const a = (side < 0 ? angle : -angle) + wobA;
  const e = (side < 0 ? -elbow : elbow) + wobE;
  const inner = side < 0 ? 1 : -1;
  const upper: Pt[] = [...arc(0, 0, 17.5, 17.5, Math.PI, Math.PI * 2, 6), [16, UPPER + 8], [-16, UPPER + 8]];
  const fore: Pt[] = [...arc(0, 0, 15.5, 15.5, Math.PI, Math.PI * 2, 6), [14.5, FORE - 2], [-14.5, FORE - 2]];
  const cuff: Pt[] = [
    [-15.5, FORE - 17],
    [15.5, FORE - 17],
    [15.5, FORE - 1],
    [-15.5, FORE - 1],
  ];
  return (
    <g transform={`translate(${x} ${SHOULDER_Y}) rotate(${a})`} filter="url(#sh1)">
      <path d={roughPoly(upper, uid + 'ua', 0.55)} fill={look.top} stroke={SEAM} strokeWidth={2.2} strokeLinejoin="round" />
      <g transform={`translate(0 ${UPPER}) rotate(${e})`}>
        {hold ? <g transform={`translate(0 ${FORE + 10}) rotate(${-(a + e)})`}>{hold}</g> : null}
        <path d={roughPoly(fore, uid + 'fa', 0.55)} fill={look.top} stroke={SEAM} strokeWidth={2.2} strokeLinejoin="round" />
        {look.outfit === 'sweater' ? (
          <path d={roughPoly([[-13.5, FORE - 4], [13.5, FORE - 4], [13, FORE + 3], [-13, FORE + 3]], uid + 'sc', 0.3)} fill={look.inner} />
        ) : null}
        <path d={roughPoly(cuff, uid + 'cf', 0.4)} fill={look.topDark} />
        <Hand y={FORE} kind={hand} inner={inner} skin={look.skin} shade={look.skinShade} uid={uid} />
        <Pin />
      </g>
      <Pin />
    </g>
  );
};

const Leg: React.FC<{x: number; angle: number; len: number; look: Look; uid: string; toe: number}> = ({x, angle, len, look, uid, toe}) => (
  <g transform={`translate(${x} ${HIP_Y}) rotate(${angle})`}>
    <path
      d={roughPoly(
        [
          [-21, -10],
          [21, -10],
          [17, len],
          [-17, len],
        ],
        uid + 'lg',
        0.6,
      )}
      fill={look.pants}
    />
    <path d={roughPoly([[-17, len - 8], [17, len - 8], [17, len], [-17, len]], uid + 'hm', 0.3)} fill="#000" opacity={0.14} />
    <path
      d={blob(
        [
          [-16 + toe * 2, len - 4],
          [14 + toe * 6, len - 6],
          [26 * toe + (toe > 0 ? 6 : -6) + toe * 4, len + 6],
          [toe * 22 + toe * 6, len + 16],
          [-toe * 12, len + 17],
          [-toe * 18, len + 8],
        ],
        uid + 'sh',
        0.5,
      )}
      fill={look.shoes}
    />
    <path d={`M${-toe * 14},${len + 14} L${toe * 26},${len + 14}`} stroke="#000" strokeOpacity={0.25} strokeWidth={3} strokeLinecap="round" />
  </g>
);

const Torso: React.FC<{look: Look; uid: string}> = ({look, uid}) => {
  const w = look.shoulder ?? 66;
  const waist = look.outfit === 'cardigan' ? 8 : 3;
  const half: Pt[] = [
    [30, -409],
    [w - 18, -405],
    [w - 6, -399],
    [w + 1, -389],
    [w + 3, -372],
    [w, -336],
    [w - waist, -290],
    [w - waist + 1, -250],
    [w - 2, -214],
    [w - 4, -198],
  ];
  // 왼쪽 밑단 → 왼쪽 어깨 → 목둘레 → 오른쪽 어깨 → 오른쪽 밑단
  const body: Pt[] = [
    ...half
      .slice()
      .reverse()
      .map(([x, y]) => [-x, y] as Pt),
    [-16, -401],
    [0, -398],
    [16, -401],
    ...half,
  ];
  if (look.outfit === 'sweater') {
    return (
      <g filter="url(#sh1)">
        {/* 셔츠 밑단 */}
        <path d={roughPoly([[-w + 8, -206], [w - 8, -206], [w - 10, -190], [-w + 10, -190]], uid + 'sh', 0.4)} fill={look.inner} />
        <path d={roughPoly(body, uid + 'bd', 0.7)} fill={look.top} />
        {/* 밑단 고무단 */}
        <path d={roughPoly([[-w + 4, -220], [w - 4, -220], [w - 6, -198], [-w + 6, -198]], uid + 'rb', 0.4)} fill={look.topDark} />
        {Array.from({length: 13}, (_, i) => -w + 12 + i * ((2 * w - 24) / 12)).map((x, i) => (
          <line key={i} x1={x} y1={-216} x2={x} y2={-202} stroke="#000" strokeOpacity={0.16} strokeWidth={2} />
        ))}
        {/* 셔츠 깃 */}
        <path d={roughPoly([[-2, -403], [-24, -414], [-28, -398], [-12, -386]], uid + 'cl', 0.3)} fill={look.inner} />
        <path d={roughPoly([[2, -403], [24, -414], [28, -398], [12, -386]], uid + 'cr', 0.3)} fill={look.inner} />
        <path d={`M-2,-403 L-12,-387 M2,-403 L12,-387`} stroke="#000" strokeOpacity={0.12} strokeWidth={2} />
      </g>
    );
  }
  // 카디건: 안쪽 티셔츠 + 양쪽 앞판
  const left: Pt[] = [
    [-24, -409],
    ...half.slice(1).map(([x, y]) => [-x, y] as Pt),
    [-w + 4, -196],
    [-6, -196],
    [-10, -300],
  ];
  const right: Pt[] = left.map(([x, y]) => [-x, y]);
  return (
    <g filter="url(#sh1)">
      <path d={roughPoly(body, uid + 'in', 0.6)} fill={look.inner} />
      <path d={`M-22,-407 Q0,-384 22,-407`} fill="none" stroke="#000" strokeOpacity={0.12} strokeWidth={2.5} />
      <path d={roughPoly(left, uid + 'cl', 0.7)} fill={look.top} />
      <path d={roughPoly(right, uid + 'cr', 0.7)} fill={look.top} />
      <path d={roughPoly([[-w + 4, -216], [-6, -216], [-6, -196], [-w + 6, -196]], uid + 'rl', 0.35)} fill={look.topDark} />
      <path d={roughPoly([[6, -216], [w - 4, -216], [w - 6, -196], [6, -196]], uid + 'rr', 0.35)} fill={look.topDark} />
      {[-336, -296, -256].map((y, i) => (
        <g key={i}>
          <circle cx={-13} cy={y} r={4.2} fill={look.topDark} />
          <circle cx={-14} cy={y - 1} r={1.4} fill="#fff" opacity={0.4} />
        </g>
      ))}
    </g>
  );
};

/**
 * 종이 인형 사람 (브랜드 캐릭터와 엑스트라 공용). 기준점: 두 발 사이 바닥 (0, 0), 서 있을 때 키 약 560.
 * 생김새는 CAST로 고정하고 표정(FaceProps)·포즈(BodyProps)만 장면에서 바꾼다. L/R은 화면 기준 (armR = 화면 오른쪽 팔).
 * 각도는 도: arm 0 = 아래로, 90 = 옆으로, 180 = 위로. 한 장면에 여럿이면 uid를 다르게.
 */
export const Person: React.FC<PersonProps> = (p) => {
  const {uid, look, boil = 1} = p;
  const {idx} = useT();
  const w = (k: string, amp: number) => (boil ? jit(uid + k, idx, amp * boil) : 0);
  const sit = p.sit ?? false;
  const drop = sit ? SIT_DROP : 0;
  const legLen = sit ? LEG_LEN_SIT : LEG_LEN;
  const sw = (look.shoulder ?? 66) - 6;
  return (
    <g transform={`translate(0 ${drop + (p.bob ?? 0)})`}>
      <Leg x={-LEG_X} angle={p.legL ?? 0} len={legLen} look={look} uid={uid + 'L'} toe={-1} />
      <Leg x={LEG_X} angle={-(p.legR ?? 0)} len={legLen} look={look} uid={uid + 'R'} toe={1} />
      <g transform={`rotate(${(p.lean ?? 0) + w('ln', 0.35)} 0 ${HIP_Y})`}>
        <Torso look={look} uid={uid} />
        {/* 목 */}
        <path d={roughPoly([[-14, NECK_Y - 34], [14, NECK_Y - 34], [14, NECK_Y + 6], [-14, NECK_Y + 6]], uid + 'nk', 0.3)} fill={look.skin} />
        <ellipse cx={0} cy={NECK_Y - 20} rx={14} ry={7} fill={look.skinShade} />
        <g transform={`translate(${w('hx', 0.7)} ${HEAD_Y + w('hy', 0.7)}) rotate(${(p.headTilt ?? 0) + w('hr', 0.9)} 0 ${NECK_Y - HEAD_Y})`} filter="url(#sh1)">
          <Head uid={uid} look={look} turn={p.turn} eyes={p.eyes} mouth={p.mouth} brow={p.brow} browL={p.browL} browR={p.browR} browTilt={p.browTilt} gaze={p.gaze} blink={p.blink} blush={p.blush} />
        </g>
        <Arm side={-1} x={-sw} angle={p.armL ?? 6} elbow={p.elbowL ?? 8} hand={p.handL ?? 'open'} look={look} uid={uid + 'aL'} hold={p.holdL} wobA={w('aL', 0.8)} wobE={w('eL', 1)} />
        <Arm side={1} x={sw} angle={p.armR ?? 6} elbow={p.elbowR ?? 8} hand={p.handR ?? 'open'} look={look} uid={uid + 'aR'} hold={p.holdR} wobA={w('aR', 0.8)} wobE={w('eR', 1)} />
      </g>
    </g>
  );
};
