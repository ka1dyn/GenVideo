import React from 'react';
import {roughEllipse, roughPoly, smoothClosed, smoothOpen, type Pt} from '../../engine/rough';
import {jit, rnd, useT} from '../../engine/stop';
import {C} from '../../tokens';

// 종이 인형 사람: 브랜드 캐릭터와 엑스트라의 공용 뼈대.
// 그림체(Build: 비율, 얼굴 그리는 방식, 마감)와 사람(Look: 머리, 옷, 색)을 따로 받는다. 설명은 Person의 JSDoc.

/** 눈 모양 (표정) */
export type Eyes = 'open' | 'closed' | 'happy' | 'wide' | 'half' | 'wink' | 'squint' | 'blank';
/** 입 모양 */
export type Mouth = 'flat' | 'smile' | 'grin' | 'open' | 'o' | 'frown' | 'smirk' | 'wavy' | 'cat' | 'teeth' | 'scream';
/** 손 모양 */
export type HandShape = 'open' | 'fist' | 'point';

/**
 * 그림체: 몸의 비율, 얼굴을 그리는 방식, 마감. 같은 Build를 쓰는 사람들은 한 세계의 사람으로 보인다.
 * 길이는 px. 얼굴 안의 위치는 머리 중심 기준 (+가 아래).
 */
export type Build = {
  /** 머리 반폭 */
  headW: number;
  /** 머리 반높이 */
  headH: number;
  /** round 동그라미, mochi 아래가 퍼진 떡, egg 턱이 좁은 달걀, square 둥근 네모, potato 울퉁불퉁 */
  headShape: 'round' | 'mochi' | 'egg' | 'square' | 'potato';
  ears: boolean;
  /** 목 길이 (0이면 머리가 몸통에 얹힌다) */
  neck: number;
  /** 어깨 반폭 */
  shoulder: number;
  /** 몸통 밑단 반폭 */
  hem: number;
  /** 몸통 높이 (어깨~엉덩이) */
  torsoH: number;
  /** a 아래로 퍼짐, box 곧은 통, round 배가 둥근 통 */
  torsoShape: 'a' | 'box' | 'round';
  /** 윗팔 길이 */
  upper: number;
  /** 아래팔 길이 */
  fore: number;
  /** 팔 굵기 */
  armW: number;
  /** 다리 길이 (엉덩이~바닥) */
  legH: number;
  /** 다리 굵기 */
  legW: number;
  /** 몸 가운데에서 다리 중심까지 */
  hip: number;
  /** 손 반지름 */
  hand: number;
  /** 신발 반길이 */
  foot: number;
  /** 금색 할핀: none 없음, shoulder 어깨, all 어깨와 팔꿈치 */
  pins: 'none' | 'shoulder' | 'all';
  /** 눈: dot 점, bean 빛이 든 콩, googly 굴러다니는 눈알 */
  eyeStyle: 'dot' | 'bean' | 'googly';
  /** 가운데에서 한쪽 눈까지 */
  eyeGap: number;
  /** 눈 높이 */
  eyeY: number;
  /** 눈 크기 (반높이) */
  eyeSize: number;
  /** 평소 윗눈꺼풀이 덮는 정도 0..0.6 */
  lid: number;
  brows: 'line' | 'block' | 'dot' | 'none';
  nose: 'none' | 'hook' | 'button' | 'dot';
  /** 입 높이 */
  mouthY: number;
  /** 입 크기 배율 */
  mouthSize: number;
  /** 볼: oval 둥근 볼터치, hatch 빗금 */
  cheeks: 'none' | 'oval' | 'hatch';
  /** 팔다리를 이 색 막대로 그린다 (없으면 옷과 살) */
  stick?: string;
  /** 조각마다 먹선 테두리 굵기 (0이면 없음) */
  line: number;
  /** 몸 전체를 흰 여백을 남기고 오린 스티커처럼 */
  sticker: boolean;
};

/** 머리 모양 */
export type HairStyle = 'cap' | 'side' | 'slick' | 'bowl' | 'bob' | 'bun' | 'tuft' | 'pigtails' | 'pony' | 'spiky' | 'long' | 'curly' | 'twinbuns';
/** 옷: coat 가운, shirt 셔츠, tee 티, hoodie 후드, vest 셔츠+니트 조끼, overalls 티+멜빵, dress 원피스, turtle 터틀넥, sweater 셔츠+스웨터 */
export type Outfit = 'coat' | 'shirt' | 'tee' | 'hoodie' | 'vest' | 'overalls' | 'dress' | 'turtle' | 'sweater';

/** 생김새: 그림체(build)와 그 사람의 머리, 옷, 색 */
export type Look = {
  build: Build;
  skin: string;
  skinShade: string;
  hair: string;
  hairStyle: HairStyle;
  outfit: Outfit;
  /** 옷 색과 진한 색 (밑단, 소매 끝, 안감, 가운의 선) */
  top: string;
  topDark: string;
  /** 안에 입은 옷 색 (깃, 소매로 보인다) */
  inner: string;
  /** 바지 색 (치마면 치마 색) */
  pants: string;
  /** pants 긴바지, shorts 반바지, skirt 치마 */
  bottom?: 'pants' | 'shorts' | 'skirt';
  /** 반바지, 치마 아래 다리 색 (없으면 살색) */
  legs?: string;
  shoes: string;
  /** 운동화 밑창 색 */
  sole?: string;
  /** 넥타이 색 */
  tie?: string;
  /** 줄무늬 색 (티) */
  stripes?: string;
  glasses?: 'round' | 'square';
  /** 머리끈, 머리핀 색 */
  clip?: string;
  lashes?: boolean;
  /** 눈썹 색 (없으면 먹색) */
  brow?: string;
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
  /** 볼 터치 0..1 (그림체의 볼 모양으로) */
  blush?: number;
  /** 땀방울 0..1 */
  sweat?: number;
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

const INK = C.ink;
/** 같은 색 조각이 겹칠 때 경계를 보이게 하는 얇은 솔기 */
const SEAM = 'rgba(0,0,0,0.16)';
const PI = Math.PI;

const jitter = (pts: Pt[], seed: string, amp: number): Pt[] =>
  pts.map(([x, y], i) => [x + (rnd(`${seed}x${i}`) - 0.5) * 2 * amp, y + (rnd(`${seed}y${i}`) - 0.5) * 2 * amp]);

/** 손으로 오린 둥근 조각: 점들을 지나는 부드러운 곡선 + 작은 흔들림 */
const blob = (pts: Pt[], seed: string, amp = 0.8) => smoothClosed(jitter(pts, seed, amp));

const arcPts = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return out;
};

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** 색의 어두움 0..1 (상대 휘도 0.07 이상은 0, 0.025 이하는 1). hex가 아니면 0 */
const darkness = (color?: string): number => {
  const m = /^#([0-9a-f]{6})$/i.exec(color ?? '');
  if (!m) return 0;
  const n = parseInt(m[1], 16);
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const L = 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return clamp((0.07 - L) / 0.045, 0, 1);
};

/**
 * 종이 단면: 어두운 종이일수록 잘린 가장자리가 밝게 보인다 (어두운 바탕에서도 윤곽이 읽히게). 밝은 색이면 없음.
 * 넓은 조각은 윤곽 바깥에만 그려 밝은 바탕에서는 드러나지 않고, 가는 조각(thin: 막대 팔다리, 손)은 띠의 양쪽 단면이 보인다.
 */
const paperEdge = (color?: string, thin = false) => {
  const k = darkness(color);
  if (k <= 0) return undefined;
  const stroke = `rgba(255,255,255,${(0.45 * k).toFixed(3)})`;
  return thin ? {stroke, strokeWidth: 2} : {stroke, strokeWidth: 3, paintOrder: 'stroke'};
};

/** 조각 테두리 (그림체의 먹선, 없으면 fallback) */
const edge = (b: Build, fallback?: {stroke: string; strokeWidth: number}) =>
  b.line > 0 ? {stroke: INK, strokeWidth: b.line, strokeLinejoin: 'round' as const} : fallback ?? {};
/** 조각 그림자 (스티커는 한 장으로 인쇄된 것이라 안쪽 그림자가 없다) */
const shadow = (b: Build) => (b.sticker ? undefined : 'url(#sh1)');

/** 금색 할핀 (종이 인형 관절) */
const Pin: React.FC<{r: number}> = ({r}) => (
  <g>
    <circle cx={0} cy={0} r={r} fill={C.brass} />
    <circle cx={0} cy={0} r={r} fill="none" stroke={C.brassDark} strokeWidth={r * 0.36} />
    <circle cx={-r * 0.28} cy={-r * 0.28} r={r * 0.3} fill="#fff" opacity={0.55} />
  </g>
);

// ---------------------------------------------------------------- 몸의 치수

/** 서 있을 때 관절 위치 (기준점: 두 발 사이 바닥) */
const frame = (b: Build) => {
  const hipY = -b.legH;
  const sy = hipY - b.torsoH;
  const headY = sy - b.neck - b.headH * 0.86;
  return {
    hipY,
    sy,
    headY,
    /** 고개를 기울이는 축 */
    pivotY: sy - b.neck * 0.4,
    armX: b.shoulder - b.armW * 0.25,
    armY: sy + b.armW * 0.48,
    neckW: Math.max(7, b.headW * 0.24),
  };
};

/** 어깨 관절 위치 (Person 기준, 화면 오른쪽 어깨). reach()가 쓴다 */
const shoulderOf = (look: Look): Pt => {
  const f = frame(look.build);
  return [f.armX, f.armY];
};

// ---------------------------------------------------------------- 머리 윤곽

/** 머리 윤곽 위의 점. a: 각도(0 오른쪽, -π/2 위, π/2 아래), k: 배율 */
const hp = (b: Build, a: number, k = 1): Pt => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const W = b.headW * k;
  const H = b.headH * k;
  const sp = (v: number, p: number) => Math.sign(v) * Math.abs(v) ** (2 / p);
  switch (b.headShape) {
    case 'square':
      return [W * sp(c, 3.4), H * sp(s, 3.4)];
    case 'mochi':
      return s <= 0 ? [W * sp(c, 2.2), H * s] : [W * sp(c, 2.9), H * 0.9 * sp(s, 2.9)];
    case 'egg':
      return [W * c * (1 - 0.17 * s), H * s];
    case 'potato': {
      const r = 1 + 0.06 * Math.sin(2 * a + 0.6) + 0.05 * Math.sin(3 * a + 2.1) + 0.03 * Math.sin(5 * a + 0.4) + 0.018 * Math.sin(7 * a + 1.3);
      return [W * c * r * (1 + 0.06 * s), H * s * r];
    }
    default:
      return [W * c, H * s];
  }
};
const headArc = (b: Build, a0: number, a1: number, k: number, n: number): Pt[] =>
  Array.from({length: n + 1}, (_, i) => hp(b, a0 + ((a1 - a0) * i) / n, k));

/** 얼굴 부품의 높이: 눈 반높이, 눈썹 높이, 앞머리가 끝나는 높이 */
const faceGeom = (look: Look) => {
  const b = look.build;
  const s = b.eyeSize;
  const R = b.eyeStyle === 'googly' ? s * 1.9 : s;
  const glass = look.glasses ? Math.max(R * 1.55, 11) : 0;
  const browY = b.eyeY - Math.max(R + Math.max(5, s * 0.8), glass + 4) - 2;
  const fringeY = browY - Math.max(6, b.headH * 0.07);
  return {s, R, glass, browY, fringeY};
};

// ---------------------------------------------------------------- 머리카락

/** 머리카락: back은 머리 뒤(몸통보다도 뒤), front는 얼굴 위 */
const hairParts = (look: Look, uid: string, hx: number): {back: React.ReactNode; front: React.ReactNode} => {
  const b = look.build;
  const W = b.headW;
  const H = b.headH;
  const fill = look.hair;
  const ol = edge(b, paperEdge(fill));
  const fy = faceGeom(look).fringeY / H;
  const n = (x: number, y: number): Pt => [x * W + hx, y * H];
  const arc = (a0: number, a1: number, k: number, m = 18): Pt[] => headArc(b, a0, a1, k, m).map(([x, y]) => [x + hx, y] as Pt);
  /** 왼쪽 옆 → 정수리 → 오른쪽 옆 */
  const top = (k: number, d: number, m = 18) => arc(PI - d, 2 * PI + d, k, m);
  const soft = (pts: Pt[], seed: string, amp = 0.7) => <path key={seed} d={blob(pts, uid + seed, amp)} fill={fill} {...ol} />;
  const sharp = (pts: Pt[], seed: string, amp = 0.5) => <path key={seed} d={roughPoly(pts, uid + seed, amp, 14)} fill={fill} {...ol} />;
  /** 종이에 비친 빛: 정수리 왼쪽에 짧은 곡선 (먹선 그림체에는 없다) */
  const shine = (k = 0.8) =>
    b.line > 0 ? null : (
      <path
        key="shine"
        d={smoothOpen(headArc(b, PI + 0.62, PI + 1.22, k, 6).map(([x, y]) => [x + hx, y] as Pt))}
        fill="none"
        stroke="#fff"
        strokeOpacity={0.15}
        strokeWidth={Math.max(3.5, W * 0.075)}
        strokeLinecap="round"
      />
    );
  const tie = (x: number, y: number, r: number, key: string) => (
    <path key={key} d={roughEllipse(x * W + hx, y * H, r, r * 0.8, uid + key, 0.3)} fill={look.clip ?? C.red} {...edge(b)} />
  );
  // 가운데 가르마가 있는 짧은 머리 (양갈래, 똥머리에 쓴다)
  const parted = (k: number) => [
    ...top(k, 0.14),
    n(0.9, 0.06),
    n(0.74, fy * 0.6),
    n(0.42, fy - 0.02),
    n(0.12, fy - 0.08),
    n(0, fy - 0.24),
    n(-0.12, fy - 0.08),
    n(-0.42, fy - 0.02),
    n(-0.74, fy * 0.6),
    n(-0.9, 0.06),
  ];
  // 이마가 드러나게 넘긴 머리
  const sleek = (k: number, h: number) => [
    ...top(k, 0.1),
    n(0.9, 0.04),
    n(0.68, h * 0.75),
    n(0.28, h),
    n(-0.28, h),
    n(-0.68, h * 0.75),
    n(-0.9, 0.04),
  ];

  switch (look.hairStyle) {
    case 'cap':
      return {
        back: null,
        front: [
          soft(
            [...top(1.06, 0.14), n(0.9, 0.06), n(0.76, fy * 0.5 - 0.06), n(0.42, fy - 0.1), n(0, fy - 0.12), n(-0.4, fy - 0.08), n(-0.76, fy * 0.6 - 0.04), n(-0.92, 0.06)],
            'hc',
          ),
          shine(),
        ],
      };
    case 'side':
      return {
        back: null,
        front: [
          soft(
            [
              ...top(1.06, 0.14),
              n(0.92, 0.08),
              n(0.82, fy * 0.45),
              n(0.5, fy * 0.85),
              n(0.05, fy - 0.06),
              n(-0.32, fy - 0.24),
              n(-0.58, fy - 0.26),
              n(-0.84, fy * 0.6),
              n(-0.93, 0.06),
            ],
            'hs',
          ),
          shine(),
        ],
      };
    case 'slick':
      return {
        back: null,
        front: [
          soft(
            [
              ...top(1.035, 0.05),
              n(0.92, 0.0),
              n(0.82, fy * 0.7),
              n(0.45, fy - 0.1),
              n(0.0, fy - 0.2),
              n(-0.34, fy - 0.32),
              n(-0.44, fy - 0.44),
              n(-0.58, fy - 0.32),
              n(-0.84, fy * 0.7 - 0.06),
              n(-0.93, 0.0),
            ],
            'hk',
            0.4,
          ),
          <path
            key="part"
            d={`M${-0.44 * W + hx},${(fy - 0.44) * H} Q${-0.4 * W + hx},${-0.82 * H} ${-0.3 * W + hx},${-0.98 * H}`}
            fill="none"
            stroke="#fff"
            strokeOpacity={0.22}
            strokeWidth={2}
            strokeLinecap="round"
          />,
          <path
            key="comb"
            d={`M${-0.18 * W + hx},${-0.8 * H} Q${0.35 * W + hx},${-0.84 * H} ${0.74 * W + hx},${-0.5 * H}`}
            fill="none"
            stroke="#fff"
            strokeOpacity={0.2}
            strokeWidth={Math.max(3, W * 0.07)}
            strokeLinecap="round"
          />,
        ],
      };
    case 'bowl':
      return {
        back: null,
        front: [
          sharp([...top(1.09, 0.5, 20), n(0.9, 0.46), n(0.86, fy + 0.02), n(0.44, fy), n(0, fy + 0.015), n(-0.44, fy), n(-0.86, fy + 0.02), n(-0.9, 0.46)], 'hw', 0.6),
          shine(),
        ],
      };
    case 'bob':
      return {
        back: soft([...top(1.1, 0.62, 20), n(1.1, 0.96), n(0.86, 1.02), n(-0.86, 1.02), n(-1.1, 0.96)], 'hbb'),
        front: [
          soft(
            [
              ...top(1.08, 0.7, 20),
              n(1.0, 0.96),
              n(0.84, 0.98),
              n(0.76, 0.46),
              n(0.8, fy + 0.03),
              n(0.3, fy),
              n(-0.3, fy),
              n(-0.8, fy + 0.03),
              n(-0.76, 0.46),
              n(-0.84, 0.98),
              n(-1.0, 0.96),
            ],
            'hbf',
            0.6,
          ),
          shine(),
          look.clip ? tie(-0.58, fy - 0.06, Math.max(5, W * 0.1), 'clip') : null,
        ],
      };
    case 'bun':
      return {
        back: null,
        front: [
          <path key="bun" d={roughEllipse(hx, -1.06 * H, 0.4 * W, 0.36 * W, uid + 'bn', 0.8)} fill={fill} {...ol} />,
          soft(sleek(1.05, -0.5), 'hu'),
          shine(),
        ],
      };
    case 'tuft': {
      const bx = 0.06 * W + hx;
      const by = -0.98 * H;
      const d = `M${bx},${by + 6} C${bx + 0.02 * W},${by - 0.36 * H} ${bx + 0.42 * W},${by - 0.46 * H} ${bx + 0.4 * W},${by - 0.22 * H}`;
      const sw = Math.max(4.5, W * 0.085);
      // 선으로 그린 조각이라 단면(먹선)은 밑에 조금 굵은 선을 깔아 만든다
      const pe = b.line > 0 ? {stroke: INK, strokeWidth: b.line * 2} : paperEdge(fill);
      return {
        back: null,
        front: [
          pe ? <path key="sprout-edge" d={d} fill="none" stroke={pe.stroke} strokeWidth={sw + pe.strokeWidth} strokeLinecap="round" /> : null,
          <path key="sprout" d={d} fill="none" stroke={fill} strokeWidth={sw} strokeLinecap="round" />,
          soft(sleek(1.04, -0.48), 'ht'),
        ],
      };
    }
    case 'pigtails':
      return {
        back: [-1, 1].map((sd) => (
          <g key={sd} transform={`translate(${sd * 1.06 * W + hx} ${0.26 * H}) rotate(${sd * 38})`}>
            <path d={roughPoly([[-0.13 * W, -0.22 * H], [0.13 * W, -0.22 * H], [0.2 * W, 0.12 * H], [0.06 * W, 0.3 * H], [0, 0.2 * H], [-0.07 * W, 0.3 * H], [-0.2 * W, 0.12 * H]], uid + 'pt' + sd, 0.5)} fill={fill} {...ol} />
          </g>
        )),
        front: [soft(parted(1.05), 'hp'), tie(-0.95, 0.06, Math.max(4, W * 0.075), 'tl'), tie(0.95, 0.06, Math.max(4, W * 0.075), 'tr')],
      };
    case 'pony':
      return {
        back: soft(
          [n(0.2, -0.92), n(0.62, -1.05), n(1.0, -0.86), n(1.28, -0.36), n(1.36, 0.25), n(1.25, 0.8), n(1.08, 1.12), n(1.04, 0.62), n(0.96, 0.08), n(0.72, -0.45), n(0.38, -0.72)],
          'hpt',
        ),
        front: [
          soft(
            [...top(1.05, 0.12), n(0.92, 0.06), n(0.8, fy * 0.5), n(0.5, fy * 0.9), n(0.1, fy - 0.06), n(-0.3, fy - 0.22), n(-0.56, fy - 0.2), n(-0.82, fy * 0.6), n(-0.92, 0.06)],
            'hpf',
          ),
          shine(),
          tie(0.62, -0.92, Math.max(5, W * 0.1), 'pt'),
        ],
      };
    case 'spiky': {
      const m = 11;
      const spikes: Pt[] = Array.from({length: m + 1}, (_, i) => {
        const a = PI - 0.16 + ((PI + 0.32) * i) / m;
        const k = i === 0 || i === m ? 1.04 : i % 2 ? 1.3 : 1.06;
        const [x, y] = hp(b, a, k);
        return [x + hx, y] as Pt;
      });
      return {
        back: null,
        front: sharp(
          [
            ...spikes,
            n(0.92, 0.02),
            n(0.8, fy * 0.5),
            n(0.62, fy + 0.06),
            n(0.44, fy - 0.1),
            n(0.22, fy + 0.07),
            n(0, fy - 0.1),
            n(-0.22, fy + 0.07),
            n(-0.44, fy - 0.1),
            n(-0.64, fy + 0.06),
            n(-0.82, fy * 0.5),
            n(-0.92, 0.02),
          ],
          'hy',
          0.4,
        ),
      };
    }
    case 'long':
      return {
        back: soft([...top(1.08, 0.1), n(1.14, 0.4), n(1.18, 1.15), n(1.12, 1.68), n(0.7, 1.76), n(-0.7, 1.76), n(-1.12, 1.68), n(-1.18, 1.15), n(-1.14, 0.4)], 'hlb'),
        front: [
          soft(
            [
              ...top(1.08, 0.5),
              n(1.06, 0.9),
              n(1.07, 1.42),
              n(0.92, 1.5),
              n(0.8, 0.9),
              n(0.79, 0.3),
              n(0.82, fy + 0.03),
              n(0.3, fy),
              n(-0.3, fy),
              n(-0.82, fy + 0.03),
              n(-0.79, 0.3),
              n(-0.8, 0.9),
              n(-0.92, 1.5),
              n(-1.07, 1.42),
              n(-1.06, 0.9),
            ],
            'hlf',
            0.6,
          ),
          shine(),
        ],
      };
    case 'curly': {
      const m = 8;
      const puffs = Array.from({length: m + 1}, (_, i) => {
        const a = PI + 0.12 + ((PI - 0.24) * i) / m;
        const [x, y] = hp(b, a, 1.0);
        const r = W * (i === 0 || i === m ? 0.24 : 0.3 + 0.05 * (i % 3 === 1 ? 1 : 0));
        return <path key={'c' + i} d={roughEllipse(x + hx, y, r, r * 0.95, uid + 'cu' + i, 0.8)} fill={fill} {...ol} />;
      });
      const fringe = [-0.52, -0.18, 0.18, 0.52].map((x, i) => (
        <path key={'f' + i} d={roughEllipse(x * W + hx, (fy - 0.06 + (i % 2) * 0.03) * H, 0.2 * W, 0.17 * W, uid + 'cf' + i, 0.6)} fill={fill} {...ol} />
      ));
      return {back: null, front: [soft([...top(1.0, 0.2), n(0.86, 0.05), n(0.6, fy - 0.08), n(0, fy - 0.14), n(-0.6, fy - 0.08), n(-0.86, 0.05)], 'cb'), ...puffs, ...fringe]};
    }
    case 'twinbuns':
      return {
        back: null,
        front: [
          ...[PI + 0.66, 2 * PI - 0.66].map((a, i) => {
            const [x, y] = hp(b, a, 1.04);
            return <path key={'tb' + i} d={roughEllipse(x + hx, y, 0.36 * W, 0.34 * W, uid + 'tb' + i, 0.7)} fill={fill} {...ol} />;
          }),
          soft(parted(1.05), 'hp'),
          shine(),
        ],
      };
  }
};

// ---------------------------------------------------------------- 얼굴

/** 얼굴 선 굵기 (머리 크기에 따라) */
const faceLine = (b: Build) => clamp((b.headW / 56) * 3.6, 2.6, 4.6);

const Eye: React.FC<{
  x: number;
  y: number;
  kind: Eyes;
  look: Look;
  gaze: [number, number];
  side: -1 | 1;
  /** 눈알 흔들림 (googly) */
  jig: [number, number];
}> = ({x, y, kind, look, gaze, side, jig}) => {
  const b = look.build;
  const s = b.eyeSize;
  const googly = b.eyeStyle === 'googly';
  const R = googly ? s * 1.9 * (side > 0 ? 1.06 : 1) : s;
  const lw = Math.max(2.4, faceLine(b) * 0.95);
  const k = kind === 'wink' ? (side < 0 ? 'open' : 'happy') : kind;
  const arcW = Math.max(R, 6.5);
  const line = {fill: 'none', stroke: INK, strokeWidth: lw, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  if (k === 'closed') return <path d={`M${x - arcW},${y} Q${x},${y + arcW * 0.75} ${x + arcW},${y}`} {...line} />;
  if (k === 'happy') return <path d={`M${x - arcW},${y + arcW * 0.35} Q${x},${y - arcW * 0.8} ${x + arcW},${y + arcW * 0.35}`} {...line} />;
  if (k === 'squint')
    return <path d={`M${x + side * arcW * 0.75},${y - arcW * 0.62} L${x - side * arcW * 0.75},${y} L${x + side * arcW * 0.75},${y + arcW * 0.62}`} {...line} />;

  const lashes =
    look.lashes && (k === 'open' || k === 'wide') ? (
      <path
        d={`M${x + side * R * 0.55},${y - R * 0.78} Q${x + side * R * 0.95},${y - R * 1.05} ${x + side * R * 1.3},${y - R * 0.95}`}
        {...line}
        strokeWidth={lw * 0.8}
      />
    ) : null;

  // 흰자가 있는 눈: 놀람(wide), 멍함(blank), 눈알(googly)
  if (k === 'wide' || k === 'blank' || googly) {
    const Rw = googly ? R * (k === 'wide' ? 1.15 : 1) : Math.max(s * 1.45, 8.5);
    const pr = k === 'blank' ? Math.max(1.6, s * 0.22) : googly ? (k === 'wide' ? s * 0.55 : s * 0.95) : Math.max(2.4, s * 0.6);
    const fall = googly && k !== 'blank' ? 0.42 : 0;
    let dx = gaze[0] + jig[0] + (googly ? side * 0.08 : 0);
    let dy = gaze[1] + fall + jig[1];
    const d = Math.hypot(dx, dy);
    if (d > 1) {
      dx /= d;
      dy /= d;
    }
    const room = Math.max(0, Rw - pr - (googly ? 1.8 : 1.2));
    const lid = k === 'half' ? Math.max(b.lid, 0.5) : k === 'open' ? b.lid : 0;
    return (
      <g>
        {lashes}
        <circle cx={x} cy={y} r={Rw} fill={C.white} stroke={googly ? C.grayLight : INK} strokeWidth={googly ? Math.max(1.4, Rw * 0.07) : lw * 0.8} />
        {googly ? <circle cx={x} cy={y} r={Rw * 0.86} fill="none" stroke="#000" strokeOpacity={0.06} strokeWidth={Rw * 0.18} /> : null}
        <circle cx={x + dx * room} cy={y + dy * room} r={pr} fill={INK} />
        {googly ? (
          <path
            d={`M${x - Rw * 0.62},${y - Rw * 0.2} Q${x - Rw * 0.55},${y - Rw * 0.62} ${x - Rw * 0.15},${y - Rw * 0.7}`}
            fill="none"
            stroke="#fff"
            strokeWidth={Math.max(2, Rw * 0.13)}
            strokeLinecap="round"
            opacity={0.9}
          />
        ) : null}
        {lid > 0 ? <Lid x={x} y={y} rx={Rw + 1.5} ry={Rw} lid={lid} skin={look.skin} lw={lw} /> : null}
      </g>
    );
  }

  // 점 눈, 콩 눈
  const rx = b.eyeStyle === 'bean' ? s * 0.74 : s * 0.8;
  const ex = x + gaze[0] * s * 0.45;
  const ey = y + gaze[1] * s * 0.35;
  const lid = k === 'half' ? Math.max(b.lid, 0.5) : b.lid;
  return (
    <g>
      {lashes}
      <ellipse cx={ex} cy={ey} rx={rx} ry={s} fill={INK} />
      {b.eyeStyle === 'bean' ? <circle cx={ex - rx * 0.32} cy={ey - s * 0.38} r={Math.max(1.4, s * 0.3)} fill="#fff" opacity={0.92} /> : null}
      {lid > 0 ? <Lid x={x} y={y} rx={rx + 2.2} ry={s} lid={lid} skin={look.skin} lw={lw} /> : null}
    </g>
  );
};

/** 윗눈꺼풀: 눈 위쪽 lid만큼을 살색으로 덮고 선을 긋는다 */
const Lid: React.FC<{x: number; y: number; rx: number; ry: number; lid: number; skin: string; lw: number}> = ({x, y, rx, ry, lid, skin, lw}) => {
  const ly = y - ry + 2 * ry * lid;
  return (
    <g>
      <rect x={x - rx - 1} y={y - ry - 3} width={rx * 2 + 2} height={ly - (y - ry - 3)} fill={skin} />
      <path d={`M${x - rx},${ly + 0.5} Q${x},${ly - 1.2} ${x + rx},${ly + 0.5}`} fill="none" stroke={INK} strokeWidth={lw * 0.9} strokeLinecap="round" />
    </g>
  );
};

const MouthShape: React.FC<{x: number; y: number; kind: Mouth; m: number; lw: number}> = ({x, y, kind, m, lw}) => {
  const st = {fill: 'none', stroke: INK, strokeWidth: lw / m, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const shape = (() => {
    switch (kind) {
      case 'flat':
        return <path d="M-10,1 Q0,2.5 10,1" {...st} />;
      case 'smile':
        return <path d="M-13,-1 Q0,10 13,-1" {...st} />;
      case 'grin':
        return (
          <g>
            <path d="M-17,-3 Q0,21 17,-3 Q0,1 -17,-3Z" fill={INK} />
            <path d="M-13,-0.5 Q0,3 13,-0.5 L11,3 Q0,6 -11,3Z" fill="#fff" />
            <path d="M-7,11 Q0,6 7,11 Q0,15 -7,11Z" fill={C.blush} />
          </g>
        );
      case 'open':
        return (
          <g>
            <ellipse cx={0} cy={3} rx={10} ry={7.5} fill={INK} />
            <ellipse cx={0} cy={7} rx={6} ry={3} fill={C.blush} />
          </g>
        );
      case 'o':
        return <ellipse cx={0} cy={3} rx={7} ry={9} fill={INK} />;
      case 'frown':
        return <path d="M-12,6 Q0,-4 12,6" {...st} />;
      case 'smirk':
        return <path d="M-10,3 Q3,7 13,-3" {...st} />;
      case 'wavy':
        return <path d="M-13,3 Q-9,-2 -4,2 T5,2 T13,1" {...st} />;
      case 'cat':
        return <path d="M-11,-1 Q-5.5,7 0,0 Q5.5,7 11,-1" {...st} />;
      case 'teeth':
        return (
          <g>
            <rect x={-15} y={-5} width={30} height={13} rx={4} fill="#fff" stroke={INK} strokeWidth={(lw * 0.85) / m} />
            <path d="M-15,1.5 L15,1.5 M-7.5,-5 L-7.5,8 M0,-5 L0,8 M7.5,-5 L7.5,8" fill="none" stroke={INK} strokeWidth={(lw * 0.55) / m} />
          </g>
        );
      case 'scream':
        return (
          <g>
            <path d="M-11,-4 Q0,-8 11,-4 Q14,12 0,22 Q-14,12 -11,-4Z" fill={INK} />
            <path d="M-7,13 Q0,8 7,13 Q4,20 0,20 Q-4,20 -7,13Z" fill={C.blush} />
          </g>
        );
    }
  })();
  return <g transform={`translate(${x} ${y}) scale(${m})`}>{shape}</g>;
};

const Brows: React.FC<{look: Look; fx: number; y: number; brow: number; browL: number; browR: number; tilt: number}> = ({look, fx, y, brow, browL, browR, tilt}) => {
  const b = look.build;
  if (b.brows === 'none') return null;
  const s = b.eyeSize;
  const color = look.brow ?? INK;
  const lw = faceLine(b);
  return (
    <g>
      {[-1, 1].map((side) => {
        const x = side * b.eyeGap + fx;
        const yy = y - brow - (side < 0 ? browL : browR);
        const rot = side < 0 ? -tilt : tilt;
        if (b.brows === 'dot') {
          const r = Math.max(3.4, s * 0.55);
          // 점 눈썹은 기울기를 높낮이로 보여 준다
          const dy = tilt > 0 ? -tilt * 0.12 : -tilt * 0.08;
          return <ellipse key={side} cx={x - side * r * 0.2} cy={yy + dy} rx={r} ry={r * 0.72} fill={color} transform={`rotate(${rot * 0.6} ${x} ${yy})`} />;
        }
        const L = b.brows === 'block' ? Math.max(8.5, s * 1.25) : Math.max(8, s * 1.4);
        const w = b.brows === 'block' ? Math.max(5.5, lw * 1.6) : lw * 1.1;
        return (
          <path
            key={side}
            d={`M${x - L},${yy + 1} Q${x},${yy - 3} ${x + L},${yy + 1}`}
            fill="none"
            stroke={color}
            strokeWidth={w}
            strokeLinecap="round"
            transform={`rotate(${rot} ${x} ${yy})`}
          />
        );
      })}
    </g>
  );
};

const Glasses: React.FC<{look: Look; fx: number; r: number; earL: number; earR: number}> = ({look, fx, r, earL, earR}) => {
  const b = look.build;
  const y = b.eyeY;
  const g = b.eyeGap;
  const lw = Math.max(2.6, faceLine(b) * 0.95);
  const lens = (cx: number) =>
    look.glasses === 'square' ? (
      <rect x={cx - r * 1.12} y={y - r * 0.82} width={r * 2.24} height={r * 1.64} rx={r * 0.35} />
    ) : (
      <circle cx={cx} cy={y} r={r} />
    );
  const half = look.glasses === 'square' ? r * 1.12 : r;
  return (
    <g fill="#fff" fillOpacity={0.14} stroke={INK} strokeWidth={lw} strokeLinejoin="round">
      {lens(-g + fx)}
      {lens(g + fx)}
      <path d={`M${-g + fx + half},${y - 2} Q${fx},${y - 6} ${g + fx - half},${y - 2}`} fill="none" />
      <path d={`M${-g + fx - half},${y - 3} L${earL + 4},${y - 5}`} fill="none" strokeWidth={lw * 0.85} />
      <path d={`M${g + fx + half},${y - 3} L${earR - 4},${y - 5}`} fill="none" strokeWidth={lw * 0.85} />
    </g>
  );
};

/** 머리 뒤에 오는 것 (긴 머리, 꽁지 등). 기준점: 머리 중심 */
const HairBack: React.FC<{uid: string; look: Look; turn?: number}> = ({uid, look, turn = 0}) => <g>{hairParts(look, uid, turn * look.build.headW * 0.05).back}</g>;

/** 얼굴과 앞머리. 기준점: 머리 중심 */
const HeadFront: React.FC<{uid: string; look: Look; turn?: number; boil?: number} & FaceProps> = ({
  uid,
  look,
  turn = 0,
  boil = 1,
  eyes = 'open',
  mouth = 'smile',
  brow = 0,
  browL = 0,
  browR = 0,
  browTilt = 0,
  gaze = [0, 0],
  blink = false,
  blush,
  sweat = 0,
}) => {
  const {idx} = useT();
  const b = look.build;
  const W = b.headW;
  const H = b.headH;
  const g = faceGeom(look);
  const fx = turn * W * 0.2;
  const hx = turn * W * 0.05;
  const lw = faceLine(b);
  const e: Eyes = blink ? 'closed' : eyes;
  const ol = edge(b);
  const earR = Math.max(6, W * 0.17);
  const earL = -W * 0.97 + Math.max(0, turn) * W * 0.12;
  const earRx = W * 0.97 + Math.min(0, turn) * W * 0.12;
  const cheekAmt = blush ?? (b.cheeks === 'none' ? 0 : 0.55);
  const cheekStyle = b.cheeks === 'none' ? 'oval' : b.cheeks;
  const cx = Math.max(b.eyeGap + g.R * 0.9, W * 0.56);
  const cy = b.eyeY + Math.max(g.R * 1.6, H * 0.2);
  const jig = (k: string): [number, number] => (boil ? [jit(uid + k + 'x', idx, 0.28 * boil), jit(uid + k + 'y', idx, 0.2 * boil)] : [0, 0]);
  const hair = hairParts(look, uid, hx);
  const noseY = (b.eyeY + b.mouthY) / 2 + 1;
  const nx = fx * 1.25;
  return (
    <g>
      {b.ears
        ? [earL, earRx].map((x, i) => (
            <g key={i}>
              <path d={roughEllipse(x, H * 0.1, earR, earR * 1.18, uid + 'ear' + i, 0.4)} fill={look.skin} {...ol} />
              <path
                d={`M${x + (i ? -earR * 0.25 : earR * 0.25)},${H * 0.1 - earR * 0.5} Q${x + (i ? earR * 0.35 : -earR * 0.35)},${H * 0.1} ${x + (i ? -earR * 0.15 : earR * 0.15)},${H * 0.1 + earR * 0.55}`}
                fill="none"
                stroke={look.skinShade}
                strokeWidth={Math.max(2, earR * 0.26)}
                strokeLinecap="round"
              />
            </g>
          ))
        : null}
      <path d={blob(headArc(b, 0, 2 * PI, 1, 40).slice(0, -1), uid + 'face', 0.6)} fill={look.skin} {...ol} />
      {/* 볼 */}
      {cheekAmt > 0
        ? [-1, 1].map((side) =>
            cheekStyle === 'hatch' ? (
              <g key={side} stroke={C.blush} strokeWidth={Math.max(2.2, lw * 0.7)} strokeLinecap="round" opacity={Math.min(1, cheekAmt * 1.6)}>
                {[-1, 0, 1].map((i) => {
                  const x0 = side * cx + fx * 0.8 + i * Math.max(4.5, W * 0.075);
                  const h = Math.max(4, W * 0.07);
                  return <line key={i} x1={x0 + h * 0.45} y1={cy - h} x2={x0 - h * 0.45} y2={cy + h} />;
                })}
              </g>
            ) : (
              <ellipse key={side} cx={side * cx + fx * 0.8} cy={cy} rx={Math.max(8, W * 0.17)} ry={Math.max(5, W * 0.105)} fill={C.blush} opacity={0.75 * cheekAmt} />
            ),
          )
        : null}
      {/* 눈 */}
      <Eye x={-b.eyeGap + fx} y={b.eyeY} kind={e} look={look} gaze={gaze} side={-1} jig={jig('eL')} />
      <Eye x={b.eyeGap + fx} y={b.eyeY} kind={e} look={look} gaze={gaze} side={1} jig={jig('eR')} />
      {/* 코 */}
      {b.nose === 'hook' ? (
        <path
          d={`M${nx - 1},${noseY - Math.max(5, W * 0.09)} Q${nx + Math.max(5, W * 0.09)},${noseY + 2} ${nx - 3},${noseY + Math.max(4, W * 0.07)}`}
          fill="none"
          stroke={look.skinShade}
          strokeWidth={Math.max(3, lw * 0.95)}
          strokeLinecap="round"
        />
      ) : null}
      {b.nose === 'button' ? (
        <g>
          <path d={roughEllipse(nx, noseY, W * 0.15, W * 0.12, uid + 'ns', 0.4)} fill={look.skinShade} {...ol} />
          <ellipse cx={nx - W * 0.05} cy={noseY - W * 0.04} rx={W * 0.045} ry={W * 0.03} fill="#fff" opacity={0.4} />
        </g>
      ) : null}
      {b.nose === 'dot' ? <ellipse cx={nx} cy={noseY} rx={Math.max(2.6, W * 0.045)} ry={Math.max(2, W * 0.035)} fill={look.skinShade} /> : null}
      <MouthShape x={fx * 1.1} y={b.mouthY} kind={mouth} m={b.mouthSize} lw={lw} />
      {look.glasses ? <Glasses look={look} fx={fx} r={g.glass} earL={earL} earR={earRx} /> : null}
      {hair.front}
      <Brows look={look} fx={fx} y={g.browY} brow={brow} browL={browL} browR={browR} tilt={browTilt} />
      {/* 땀 */}
      {sweat > 0 ? (
        <g opacity={Math.min(1, sweat * 1.5)} transform={`translate(${W * 0.86} ${-H * 0.3})`}>
          <path
            d={`M0,${-Math.max(10, W * 0.2)} Q${Math.max(7, W * 0.13)},0 0,${Math.max(7, W * 0.13)} Q${-Math.max(7, W * 0.13)},0 0,${-Math.max(10, W * 0.2)}Z`}
            fill={C.blueLight}
            stroke={C.blue}
            strokeWidth={1.6}
          />
          <ellipse cx={-W * 0.03} cy={W * 0.02} rx={W * 0.03} ry={W * 0.05} fill="#fff" opacity={0.7} />
        </g>
      ) : null}
    </g>
  );
};

/** 스티커 마감: 그림 둘레에 흰 종이 여백 */
const StickerFilter: React.FC<{id: string; r: number}> = ({id, r}) => (
  <defs>
    <filter id={id} x="-25%" y="-15%" width="150%" height="130%">
      <feMorphology in="SourceAlpha" operator="dilate" radius={r} result="d" />
      <feGaussianBlur in="d" stdDeviation={1.4} result="b" />
      <feComponentTransfer in="b" result="m">
        <feFuncA type="linear" slope={3} intercept={-0.4} />
      </feComponentTransfer>
      <feFlood floodColor={C.white} result="w" />
      <feComposite in="w" in2="m" operator="in" result="border" />
      <feMerge>
        <feMergeNode in="border" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
);

/** 머리 (얼굴 클로즈업용으로 따로 써도 된다). 기준점: 머리 중심. */
export const Head: React.FC<{uid: string; look: Look; turn?: number; /** 눈알 흔들림 0..1 (googly) */ boil?: number} & FaceProps> = (p) => {
  const b = p.look.build;
  const inner = (
    <g>
      <HairBack uid={p.uid} look={p.look} turn={p.turn} />
      <HeadFront {...p} />
    </g>
  );
  if (!b.sticker) return inner;
  return (
    <g filter={`url(#${p.uid}-stk)`}>
      <StickerFilter id={`${p.uid}-stk`} r={Math.max(5, b.headW * 0.1)} />
      {inner}
    </g>
  );
};

// ---------------------------------------------------------------- 몸

/** 옷마다 소매: 어느 색, 반소매인가, 소매 끝 */
const SLEEVE: Record<Outfit, {cloth: 'top' | 'inner'; short?: boolean; cuff?: 'dark' | 'line'}> = {
  coat: {cloth: 'top', cuff: 'line'},
  shirt: {cloth: 'top', cuff: 'line'},
  tee: {cloth: 'top', short: true},
  hoodie: {cloth: 'top', cuff: 'dark'},
  vest: {cloth: 'inner', cuff: 'line'},
  overalls: {cloth: 'inner', short: true},
  dress: {cloth: 'top', short: true},
  turtle: {cloth: 'top', cuff: 'dark'},
  sweater: {cloth: 'top', cuff: 'dark'},
};

const Hand: React.FC<{y: number; kind: HandShape; inner: number; look: Look; uid: string}> = ({y, kind, inner, look, uid}) => {
  const b = look.build;
  const r = b.hand;
  const fill = b.stick ?? look.skin;
  const ol = edge(b, paperEdge(fill, !!b.stick));
  const cy = y + r * 0.55;
  const crease = b.stick ? null : (
    <path d={`M${-r * 0.5},${cy + r * 0.38} Q0,${cy + r * 0.62} ${r * 0.5},${cy + r * 0.38}`} fill="none" stroke={look.skinShade} strokeWidth={Math.max(1.6, r * 0.15)} strokeLinecap="round" />
  );
  if (kind === 'point') {
    const fw = Math.max(3.4, r * 0.36);
    return (
      <g>
        <path d={roughPoly([[inner * r * 0.15 - fw, cy], [inner * r * 0.15 + fw, cy], [inner * r * 0.15 + fw, cy + r * 2.1], [inner * r * 0.15 - fw, cy + r * 2.1]], uid + 'fg', 0.3)} fill={fill} {...ol} />
        <circle cx={inner * r * 0.15} cy={cy + r * 2.1} r={fw} fill={fill} />
        <path d={roughEllipse(0, cy, r * 0.95, r * 0.95, uid + 'pf', 0.4)} fill={fill} {...ol} />
        {crease}
      </g>
    );
  }
  if (kind === 'fist')
    return (
      <g>
        <path d={roughEllipse(0, cy, r * 0.95, r * 0.95, uid + 'fs', 0.4)} fill={fill} {...ol} />
        {crease}
      </g>
    );
  return (
    <g>
      <path d={roughEllipse(0, cy + r * 0.12, r, r * 1.1, uid + 'hd', 0.4)} fill={fill} {...ol} />
      {b.stick ? null : (
        <g transform={`translate(${inner * r * 0.82} ${cy - r * 0.12}) rotate(${-inner * 28})`}>
          <path d={roughEllipse(0, 0, r * 0.38, r * 0.66, uid + 'th', 0.25)} fill={fill} {...ol} />
        </g>
      )}
    </g>
  );
};

const Arm: React.FC<{
  side: -1 | 1;
  x: number;
  y: number;
  angle: number;
  elbow: number;
  hand: HandShape;
  look: Look;
  uid: string;
  hold?: React.ReactNode;
  wobA: number;
  wobE: number;
}> = ({side, x, y, angle, elbow, hand, look, uid, hold, wobA, wobE}) => {
  const b = look.build;
  const a = (side < 0 ? angle : -angle) + wobA;
  const e = (side < 0 ? -elbow : elbow) + wobE;
  const inner = side < 0 ? 1 : -1;
  const w = b.armW / 2;
  const wf = w * 0.92;
  const U = b.upper;
  const F = b.fore;
  const sl = SLEEVE[look.outfit];
  const cloth = sl.cloth === 'inner' ? look.inner : look.top;
  const stick = b.stick;
  const bare = sl.short || stick;
  const limb = stick ?? (sl.short ? look.skin : cloth);
  const coatLine = look.outfit === 'coat' ? {stroke: look.topDark, strokeWidth: 2} : {stroke: SEAM, strokeWidth: 2};
  const st = edge(b, paperEdge(limb, !!stick) ?? (bare ? undefined : coatLine));
  const upper: Pt[] = [...arcPts(0, 0, w, w, PI, 2 * PI, 6), [w * 0.97, U + w * 0.7], [-w * 0.97, U + w * 0.7]];
  const fore: Pt[] = [...arcPts(0, 0, wf, wf, PI, 2 * PI, 6), [wf * 0.95, F], [-wf * 0.95, F]];
  const sw = stick ? w + 5 : w + 2.5;
  const sleeveLen = stick ? U * 0.3 : U * 0.6;
  const sleeve: Pt[] = [...arcPts(0, 0, sw, sw, PI, 2 * PI, 6), [sw + 1.5, sleeveLen], [-sw - 1.5, sleeveLen]];
  const pinR = clamp(b.armW * 0.13, 2.4, 4.4);
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`} filter={shadow(b)}>
      <path d={roughPoly(upper, uid + 'ua', 0.5)} fill={limb} {...st} />
      {sl.short ? <path d={roughPoly(sleeve, uid + 'sl', 0.5)} fill={cloth} {...edge(b, {stroke: SEAM, strokeWidth: 2})} /> : null}
      <g transform={`translate(0 ${U}) rotate(${e})`}>
        {hold ? <g transform={`translate(0 ${F + b.hand}) rotate(${-(a + e)})`}>{hold}</g> : null}
        <path d={roughPoly(fore, uid + 'fa', 0.5)} fill={limb} {...st} />
        {!bare && sl.cuff === 'dark' ? (
          <path d={roughPoly([[-wf, F - w * 0.75], [wf, F - w * 0.75], [wf, F], [-wf, F]], uid + 'cf', 0.3)} fill={look.topDark} {...edge(b, paperEdge(look.topDark))} />
        ) : null}
        {!bare && sl.cuff === 'line' ? <line x1={-wf * 0.9} y1={F - w * 0.7} x2={wf * 0.9} y2={F - w * 0.7} stroke={look.outfit === 'coat' ? look.topDark : SEAM} strokeWidth={2} /> : null}
        <Hand y={F} kind={hand} inner={inner} look={look} uid={uid} />
        {b.pins === 'all' ? <Pin r={pinR} /> : null}
      </g>
      {b.pins !== 'none' ? <Pin r={pinR} /> : null}
    </g>
  );
};

const Leg: React.FC<{x: number; y: number; angle: number; len: number; look: Look; uid: string; toe: 1 | -1}> = ({x, y, angle, len, look, uid, toe}) => {
  const b = look.build;
  const w = b.legW / 2;
  const f = b.foot;
  const fh = f * 0.6;
  const L = len - fh * 0.62;
  const bottom = look.outfit === 'dress' ? 'skirt' : look.bottom ?? 'pants';
  const bare = look.legs ?? look.skin;
  const fill = b.stick ?? (bottom === 'pants' ? look.pants : bare);
  const legEdge = edge(b, paperEdge(fill, !!b.stick));
  // 신발 (발끝이 오른쪽인 모양을 toe로 뒤집는다)
  const shoe: Pt[] = [
    [-0.55 * f, -0.3 * fh],
    [0.1 * f, -0.42 * fh],
    [0.72 * f, -0.12 * fh],
    [0.96 * f, 0.42 * fh],
    [0.72 * f, 0.62 * fh],
    [-0.62 * f, 0.62 * fh],
    [-0.72 * f, 0.18 * fh],
  ];
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d={roughPoly([[-w, -w * 0.6], [w, -w * 0.6], [w * 0.9, L], [-w * 0.9, L]], uid + 'lg', 0.5)} fill={fill} {...legEdge} />
      {!b.stick && bottom === 'shorts' ? (
        <path d={roughPoly([[-w - 2.5, -w * 0.6], [w + 2.5, -w * 0.6], [w + 3.5, L * 0.42], [-w - 3.5, L * 0.42]], uid + 'sh', 0.4)} fill={look.pants} {...edge(b, paperEdge(look.pants))} />
      ) : null}
      {!b.stick && bottom === 'pants' && !b.line ? (
        <path d={roughPoly([[-w * 0.9, L - 7], [w * 0.9, L - 7], [w * 0.9, L], [-w * 0.9, L]], uid + 'hm', 0.3)} fill="#000" opacity={0.14} />
      ) : null}
      <g transform={`translate(${toe * f * 0.16} ${L}) scale(${toe} 1)`}>
        <path d={blob(shoe, uid + 'sh', 0.4)} fill={look.shoes} {...edge(b, paperEdge(look.shoes))} />
        {look.sole ? <path d={roughPoly([[-0.64 * f, 0.38 * fh], [0.86 * f, 0.38 * fh], [0.74 * f, 0.62 * fh], [-0.62 * f, 0.62 * fh]], uid + 'so', 0.3)} fill={look.sole} /> : null}
        {!look.sole && !b.line ? <path d={`M${-0.5 * f},${0.5 * fh} L${0.78 * f},${0.5 * fh}`} stroke="#000" strokeOpacity={0.25} strokeWidth={2.5} strokeLinecap="round" /> : null}
      </g>
    </g>
  );
};

/**
 * 몸통 윤곽 (오른쪽 목 → 어깨 → 옆선 → 밑단 → 왼쪽 → 목둘레).
 * nh: 목둘레 반폭, dip: 목둘레 깊이, v: V넥
 */
const bodyPts = (b: Build, sy: number, hy: number, nh: number, dip: number, v: boolean, sw = b.shoulder, hw = b.hem): Pt[] => {
  const r = Math.min(b.armW * 0.55, sw * 0.45);
  const T = hy - sy;
  const right: Pt[] = [[nh, sy + 1], [sw - r, sy + 1.5]];
  for (let i = 1; i <= 4; i++) {
    const a = -PI / 2 + ((PI / 2) * i) / 4;
    right.push([sw - r + Math.cos(a) * r, sy + r + Math.sin(a) * r]);
  }
  if (b.torsoShape === 'round') {
    const bulge = Math.max(sw, hw) + T * 0.07;
    right.push([bulge - T * 0.02, sy + T * 0.32], [bulge, sy + T * 0.55], [hw + T * 0.035, sy + T * 0.82]);
  } else if (b.torsoShape === 'a') {
    right.push([sw + (hw - sw) * 0.42, sy + T * 0.42]);
  }
  right.push([hw, hy]);
  const left = right.map(([x, y]) => [-x, y] as Pt).reverse();
  const bottom: Pt[] = b.torsoShape === 'round' ? [[0, hy + T * 0.025]] : [];
  const neck: Pt[] = v ? [[0, sy + dip]] : [[-nh * 0.6, sy + dip * 0.78], [0, sy + dip], [nh * 0.6, sy + dip * 0.78]];
  return [...right, ...bottom, ...left, ...neck];
};

const Torso: React.FC<{look: Look; uid: string; sy: number; hy: number}> = ({look, uid, sy, hy}) => {
  const b = look.build;
  const T = hy - sy;
  const S = b.shoulder;
  const nw = frame(b).neckW;
  const ol = edge(b);
  /** 몸통 조각: 따로 정하지 않으면 자기 색의 종이 단면 */
  const cut = (fill: string) => edge(b, paperEdge(fill));
  const round = b.torsoShape === 'round';
  const piece = (pts: Pt[], seed: string, fill: string, st: object = cut(fill)) =>
    round ? <path d={blob(pts, uid + seed, 0.7)} fill={fill} {...st} /> : <path d={roughPoly(pts, uid + seed, 0.7)} fill={fill} {...st} />;
  const seam = edge(b, {stroke: SEAM, strokeWidth: 1.8});
  const band = (y0: number, y1: number, fill: string, seed: string, ribs = false) => {
    const k0 = round ? 0.97 : 1;
    return (
      <g>
        <path d={roughPoly([[-b.hem * k0 - 0.5, y0], [b.hem * k0 + 0.5, y0], [b.hem * k0, y1], [-b.hem * k0, y1]], uid + seed, 0.4)} fill={fill} {...cut(fill)} />
        {ribs
          ? Array.from({length: 11}, (_, i) => -b.hem + 8 + (i * (2 * b.hem - 16)) / 10).map((x, i) => (
              <line key={i} x1={x} y1={y0 + 3} x2={x} y2={y1 - 3} stroke="#000" strokeOpacity={0.15} strokeWidth={1.8} />
            ))
          : null}
      </g>
    );
  };
  const belt = (
    <g>
      <path d={roughPoly([[-b.hem - 1, hy - 8], [b.hem + 1, hy - 8], [b.hem + 1, hy + 3], [-b.hem - 1, hy + 3]], uid + 'bt', 0.3)} fill={C.ink2} {...cut(C.ink2)} />
      <rect x={-6} y={hy - 9} width={12} height={13} rx={2} fill="none" stroke={C.brass} strokeWidth={2.6} />
    </g>
  );
  const shirtCollar = (fill: string) => (
    <g>
      <path d={roughPoly([[-nw * 1.3, sy - 3], [-1, sy + nw * 0.95], [-nw * 1.9, sy + nw * 0.6]], uid + 'cl', 0.3)} fill={fill} {...seam} />
      <path d={roughPoly([[nw * 1.3, sy - 3], [1, sy + nw * 0.95], [nw * 1.9, sy + nw * 0.6]], uid + 'cr', 0.3)} fill={fill} {...seam} />
    </g>
  );
  const tie = (top: number, end: number) => {
    if (!look.tie) return null;
    const tw = Math.max(4, nw * 0.5);
    return (
      <g>
        <path d={roughPoly([[-tw * 0.62, top + tw * 0.9], [tw * 0.62, top + tw * 0.9], [tw, end - tw * 1.2], [0, end], [-tw, end - tw * 1.2]], uid + 'tb', 0.3)} fill={look.tie} {...ol} />
        <path d={roughPoly([[-tw * 0.85, top - 1], [tw * 0.85, top - 1], [tw * 0.55, top + tw], [-tw * 0.55, top + tw]], uid + 'tk', 0.2)} fill={look.tie} {...edge(b, {stroke: SEAM, strokeWidth: 1.5})} />
      </g>
    );
  };

  switch (look.outfit) {
    case 'coat': {
      const nh = nw * 1.55;
      const dip = T * 0.36;
      const hem = hy + Math.max(b.legH * 0.2, 14);
      const line = edge(b, {stroke: look.topDark, strokeWidth: 2});
      const pw = S * 0.42;
      return (
        <g filter={shadow(b)}>
          <path d={roughPoly([[-nh - 3, sy - 2], [nh + 3, sy - 2], [0, sy + dip + 8]], uid + 'in', 0.3)} fill={look.inner} />
          {tie(sy + 1, sy + dip * 0.98)}
          {piece(bodyPts(b, sy, hem, nh, dip, true, S, b.hem + (hem - hy) * 0.15), 'bd', look.top, line)}
          <path d={roughPoly([[-nh, sy + 1], [-2, sy + dip], [-nh - S * 0.2, sy + dip * 0.6]], uid + 'll', 0.3)} fill={look.top} {...line} />
          <path d={roughPoly([[nh, sy + 1], [2, sy + dip], [nh + S * 0.2, sy + dip * 0.6]], uid + 'lr', 0.3)} fill={look.top} {...line} />
          <line x1={0} y1={sy + dip} x2={0} y2={hem - 2} stroke={look.topDark} strokeWidth={2} />
          <rect x={S * 0.24} y={sy + T * 0.3} width={pw} height={pw * 0.82} rx={2} fill="none" stroke={look.topDark} strokeWidth={2} />
          <rect x={S * 0.24 + pw * 0.22} y={sy + T * 0.3 - pw * 0.34} width={Math.max(4, pw * 0.15)} height={pw * 0.8} rx={2} fill={C.blue} />
        </g>
      );
    }
    case 'shirt':
      return (
        <g filter={shadow(b)}>
          {piece(bodyPts(b, sy, hy, nw * 1.1, nw * 0.3, false), 'bd', look.top)}
          {look.tie ? null : <line x1={0} y1={sy + nw} x2={0} y2={hy - 8} stroke={SEAM} strokeWidth={2} />}
          {look.tie
            ? null
            : [0.32, 0.52, 0.72].map((k) => <circle key={k} cx={2.5} cy={sy + T * k} r={Math.max(1.8, S * 0.04)} fill={look.topDark} />)}
          <path d={`M${-S * 0.62},${sy + T * 0.24} L${-S * 0.24},${sy + T * 0.24} L${-S * 0.26},${sy + T * 0.42} L${-S * 0.6},${sy + T * 0.42}Z`} fill="none" stroke={SEAM} strokeWidth={1.8} />
          {belt}
          {tie(sy + nw * 0.35, sy + T * 0.66)}
          {shirtCollar(look.top)}
        </g>
      );
    case 'tee': {
      const nh = nw * 1.32;
      const dip = nw * 0.62;
      const pts = bodyPts(b, sy, hy, nh, dip, false);
      return (
        <g filter={shadow(b)}>
          {piece(pts, 'bd', look.top)}
          {look.stripes ? (
            <g>
              <clipPath id={uid + '-tc'}>
                <path d={roughPoly(pts, uid + 'bd', 0.7)} />
              </clipPath>
              <g clipPath={`url(#${uid}-tc)`}>
                {[0.24, 0.43, 0.62, 0.81].map((k) => (
                  <rect key={k} x={-b.hem - 20} y={sy + T * k} width={2 * b.hem + 40} height={T * 0.085} fill={look.stripes} />
                ))}
              </g>
            </g>
          ) : null}
          <path d={`M${-nh},${sy + 1.5} Q${-nh * 0.5},${sy + dip * 1.05} 0,${sy + dip + 1} Q${nh * 0.5},${sy + dip * 1.05} ${nh},${sy + 1.5}`} fill="none" stroke={look.topDark} strokeWidth={3} />
        </g>
      );
    }
    case 'hoodie':
      return (
        <g filter={shadow(b)}>
          {piece(bodyPts(b, sy, hy, nw * 1.15, nw * 0.45, false), 'bd', look.top)}
          <path
            d={roughPoly([[-S * 0.58, hy - T * 0.1], [S * 0.58, hy - T * 0.1], [S * 0.42, hy - T * 0.42], [-S * 0.42, hy - T * 0.42]], uid + 'pk', 0.4)}
            fill="#000"
            fillOpacity={0.07}
            {...seam}
          />
          {band(hy - T * 0.11, hy, look.topDark, 'hb', true)}
          {[-1, 1].map((sd) => (
            <g key={sd}>
              <path d={`M${sd * nw * 0.5},${sy + nw * 0.3} Q${sd * nw * 0.62},${sy + T * 0.2} ${sd * nw * 0.52},${sy + T * 0.36}`} fill="none" stroke={C.white} strokeWidth={Math.max(2.4, S * 0.05)} strokeLinecap="round" />
              <ellipse cx={sd * nw * 0.52} cy={sy + T * 0.38} rx={Math.max(1.8, S * 0.035)} ry={Math.max(3, S * 0.06)} fill={C.ink2} />
            </g>
          ))}
        </g>
      );
    case 'vest': {
      const nh = nw * 1.35;
      const dip = T * 0.46;
      return (
        <g filter={shadow(b)}>
          {piece(bodyPts(b, sy, hy, nw * 1.1, nw * 0.3, false), 'sh', look.inner)}
          {piece(bodyPts(b, sy + 2, hy, nh, dip, true, S * 0.86, b.hem), 'bd', look.top)}
          <path d={`M${-nh},${sy + 3} L0,${sy + dip} L${nh},${sy + 3}`} fill="none" stroke={look.topDark} strokeWidth={Math.max(3, S * 0.075)} strokeLinejoin="round" />
          {[-1, 0, 1].map((i) => {
            const cx = i * S * 0.42;
            const cy = sy + T * 0.66;
            const r = S * 0.14;
            return <path key={i} d={`M${cx},${cy - r} L${cx + r * 0.7},${cy} L${cx},${cy + r} L${cx - r * 0.7},${cy}Z`} fill={look.topDark} opacity={0.75} />;
          })}
          {band(hy - T * 0.1, hy, look.topDark, 'vb', true)}
          {shirtCollar(look.inner)}
          {tie(sy + nw * 0.35, sy + dip * 0.9)}
        </g>
      );
    }
    case 'overalls': {
      const bib = sy + T * 0.36;
      return (
        <g filter={shadow(b)}>
          {piece(bodyPts(b, sy, hy, nw * 1.3, nw * 0.6, false), 'sh', look.inner)}
          <path d={`M${-nw * 1.3},${sy + 1.5} Q0,${sy + nw * 1.25} ${nw * 1.3},${sy + 1.5}`} fill="none" stroke="#000" strokeOpacity={0.14} strokeWidth={2.5} />
          {[-1, 1].map((sd) => (
            <path
              key={sd}
              d={roughPoly([[sd * S * 0.58, bib + 2], [sd * S * 0.36, bib + 2], [sd * S * 0.46, sy + 1], [sd * S * 0.7, sy + 2]], uid + 'st' + sd, 0.3)}
              fill={look.top}
              {...cut(look.top)}
            />
          ))}
          <path d={roughPoly([[-S * 0.58, bib], [S * 0.58, bib], [b.hem * 0.99, hy + 2], [-b.hem * 0.99, hy + 2]], uid + 'bb', 0.5)} fill={look.top} {...cut(look.top)} />
          <rect x={-S * 0.26} y={bib + T * 0.08} width={S * 0.52} height={T * 0.22} rx={3} fill="none" stroke={look.topDark} strokeWidth={2} />
          {[-1, 1].map((sd) => (
            <circle key={sd} cx={sd * S * 0.47} cy={bib + 5} r={Math.max(2.8, S * 0.06)} fill={C.brass} stroke={C.brassDark} strokeWidth={1.2} />
          ))}
        </g>
      );
    }
    case 'dress':
      return (
        <g filter={shadow(b)}>
          {piece(bodyPts(b, sy, hy, nw * 1.4, nw * 0.85, false), 'bd', look.top)}
          <line x1={-b.hem} y1={hy - T * 0.06} x2={b.hem} y2={hy - T * 0.06} stroke={look.topDark} strokeWidth={2.5} />
          {[-1, 1].map((sd) => (
            <path key={sd} d={roughEllipse(sd * nw * 0.78, sy + nw * 0.42, nw * 0.88, nw * 0.56, uid + 'pc' + sd, 0.3)} fill={look.inner} {...seam} />
          ))}
        </g>
      );
    case 'turtle':
      return (
        <g filter={shadow(b)}>
          {piece(bodyPts(b, sy, hy, nw * 1.15, 2, false), 'bd', look.top)}
          {belt}
        </g>
      );
    case 'sweater':
      return (
        <g filter={shadow(b)}>
          <path d={roughPoly([[-b.hem + 6, hy - 6], [b.hem - 6, hy - 6], [b.hem - 8, hy + 9], [-b.hem + 8, hy + 9]], uid + 'sh', 0.4)} fill={look.inner} />
          {piece(bodyPts(b, sy, hy, nw * 1.3, nw * 0.6, false), 'bd', look.top)}
          {band(hy - T * 0.11, hy, look.topDark, 'rb', true)}
          {shirtCollar(look.inner)}
        </g>
      );
  }
};

/** 후드 모자 (목 뒤, 몸통보다 먼저) */
const Hood: React.FC<{look: Look; uid: string; sy: number}> = ({look, uid, sy}) => {
  const b = look.build;
  const rx = Math.max(frame(b).neckW * 2.6, b.shoulder * 0.62);
  const ry = Math.max(11, b.torsoH * 0.16);
  return (
    <g filter={shadow(b)}>
      <path d={roughEllipse(0, sy + 2, rx, ry, uid + 'hd', 0.6)} fill={look.top} {...edge(b, paperEdge(look.top))} />
      <path d={roughEllipse(0, sy + 4, rx * 0.68, ry * 0.62, uid + 'hi', 0.4)} fill={look.topDark} />
    </g>
  );
};

/** 터틀넥 목 (몸통 뒤, 머리 앞) */
const TurtleCollar: React.FC<{look: Look; uid: string; sy: number}> = ({look, uid, sy}) => {
  const b = look.build;
  const nw = frame(b).neckW;
  const top = sy - Math.max(8, b.neck * 0.78);
  const w = nw * 1.25;
  return (
    <g filter={shadow(b)}>
      <path d={roughPoly([[-w, top], [w, top], [w + 2, sy + 6], [-w - 2, sy + 6]], uid + 'tn', 0.4)} fill={look.top} {...edge(b, paperEdge(look.top))} />
      {Array.from({length: 5}, (_, i) => -w + (i + 1) * ((2 * w) / 6)).map((x, i) => (
        <line key={i} x1={x} y1={top + 3} x2={x} y2={sy + 3} stroke={look.topDark} strokeOpacity={0.55} strokeWidth={1.8} />
      ))}
    </g>
  );
};

/** 치마 (원피스면 옷 색, 아니면 바지 색) */
const Skirt: React.FC<{look: Look; uid: string; hy: number}> = ({look, uid, hy}) => {
  const b = look.build;
  const fill = look.outfit === 'dress' ? look.top : look.pants;
  const dark = look.outfit === 'dress' ? look.topDark : '#000';
  const y0 = hy - b.torsoH * 0.1;
  const y1 = hy + b.legH * 0.34;
  const w0 = b.hem * 0.96;
  const w1 = b.hem * 1.42 + 4;
  return (
    <g filter={shadow(b)}>
      <path d={roughPoly([[-w0, y0], [w0, y0], [w1, y1], [0, y1 + 2], [-w1, y1]], uid + 'sk', 0.6)} fill={fill} {...edge(b, paperEdge(fill))} />
      {[-0.5, 0, 0.5].map((k) => (
        <line key={k} x1={k * w0} y1={y0 + 6} x2={k * w1} y2={y1 - 2} stroke={dark} strokeOpacity={0.2} strokeWidth={2} />
      ))}
    </g>
  );
};

/**
 * 종이 인형 사람 (브랜드 캐릭터와 엑스트라 공용). 기준점: 두 발 사이 바닥 (0, 0). 키는 그림체(look.build)에 따라 다르다 (heightOf).
 * 생김새는 CAST로 고정하고 표정(FaceProps)·포즈(BodyProps)만 장면에서 바꾼다. L/R은 화면 기준 (armR = 화면 오른쪽 팔).
 * 각도는 도: arm 0 = 아래로, 90 = 옆으로, 180 = 위로. 한 장면에 여럿이면 uid를 다르게.
 * 다른 사람은 CAST 한 명을 펼쳐 그림체(build)를 물려받고 머리, 옷, 색만 바꾼다: look={{...CAST.man, hairStyle: …, top: …}}
 * 고를 수 있는 머리 모양과 옷의 모습: npm run stills -- Sheet-Look 0
 */
export const Person: React.FC<PersonProps> = (p) => {
  const {uid, look, boil = 1} = p;
  const b = look.build;
  const {idx} = useT();
  const w = (k: string, amp: number) => (boil ? jit(uid + k, idx, amp * boil) : 0);
  const f = frame(b);
  const sit = p.sit ?? false;
  const drop = sit ? b.legH * 0.48 : 0;
  const legLen = sit ? b.legH * 0.52 : b.legH;
  const lean = `rotate(${(p.lean ?? 0) + w('ln', 0.35)} 0 ${f.hipY})`;
  const headTf = `translate(${w('hx', 0.7)} ${w('hy', 0.7)}) rotate(${(p.headTilt ?? 0) + w('hr', 0.9)} 0 ${f.pivotY}) translate(0 ${f.headY})`;
  const skirt = look.outfit === 'dress' || look.bottom === 'skirt';
  const nw = b.stick ? Math.max(3, b.armW * 0.5) : f.neckW;
  const face = {
    eyes: p.eyes,
    mouth: p.mouth,
    brow: p.brow,
    browL: p.browL,
    browR: p.browR,
    browTilt: p.browTilt,
    gaze: p.gaze,
    blink: p.blink,
    blush: p.blush,
    sweat: p.sweat,
  };
  const body = (
    <g transform={`translate(0 ${drop + (p.bob ?? 0)})`}>
      <g transform={lean}>
        <g transform={headTf}>
          <HairBack uid={uid} look={look} turn={p.turn} />
        </g>
      </g>
      <Leg x={-b.hip} y={f.hipY} angle={p.legL ?? 0} len={legLen} look={look} uid={uid + 'L'} toe={-1} />
      <Leg x={b.hip} y={f.hipY} angle={-(p.legR ?? 0)} len={legLen} look={look} uid={uid + 'R'} toe={1} />
      <g transform={lean}>
        {skirt ? <Skirt look={look} uid={uid} hy={f.hipY} /> : null}
        {b.neck > 0 ? (
          <g>
            <path
              d={roughPoly([[-nw, f.headY + b.headH * 0.5], [nw, f.headY + b.headH * 0.5], [nw, f.sy + 6], [-nw, f.sy + 6]], uid + 'nk', 0.3)}
              fill={b.stick ?? look.skin}
              {...edge(b)}
            />
            {b.stick ? null : <ellipse cx={0} cy={f.headY + b.headH * 0.97} rx={nw} ry={nw * 0.42} fill={look.skinShade} />}
          </g>
        ) : null}
        {look.outfit === 'hoodie' ? <Hood look={look} uid={uid} sy={f.sy} /> : null}
        <Torso look={look} uid={uid} sy={f.sy} hy={f.hipY} />
        {look.outfit === 'turtle' ? <TurtleCollar look={look} uid={uid} sy={f.sy} /> : null}
        <g transform={headTf} filter={shadow(b)}>
          <HeadFront uid={uid} look={look} turn={p.turn} boil={boil} {...face} />
        </g>
        <Arm side={-1} x={-f.armX} y={f.armY} angle={p.armL ?? 6} elbow={p.elbowL ?? 8} hand={p.handL ?? 'open'} look={look} uid={uid + 'aL'} hold={p.holdL} wobA={w('aL', 0.8)} wobE={w('eL', 1)} />
        <Arm side={1} x={f.armX} y={f.armY} angle={p.armR ?? 6} elbow={p.elbowR ?? 8} hand={p.handR ?? 'open'} look={look} uid={uid + 'aR'} hold={p.holdR} wobA={w('aR', 0.8)} wobE={w('eR', 1)} />
      </g>
    </g>
  );
  if (!b.sticker) return body;
  return (
    <g filter={`url(#${uid}-stk)`}>
      <StickerFilter id={`${uid}-stk`} r={Math.max(5, b.headW * 0.11)} />
      {body}
    </g>
  );
};

/** 서 있을 때 키 (머리 꼭대기~바닥). 배율을 정할 때 쓴다 */
export const heightOf = (look: Look): number => {
  const b = look.build;
  return b.legH + b.torsoH + b.neck + b.headH * 1.86;
};

/**
 * 손이 target(Person 기준 좌표, 발 사이 바닥이 원점)에 오도록 팔 각도를 계산한다.
 * bend: 1이면 팔꿈치가 바깥·아래로, -1이면 반대로 접힌다.
 * 사용: <Person look={look} {...reach(look, 'R', [x, y])} />
 */
export const reach = (look: Look, side: 'L' | 'R', target: [number, number], bend: 1 | -1 = 1): BodyProps => {
  const b = look.build;
  const [sx, sy] = shoulderOf(look);
  const U = b.upper;
  const F = b.fore + b.hand * 0.55;
  const tx = side === 'R' ? target[0] : -target[0];
  const dx = tx - sx;
  const dy = target[1] - sy;
  const d = Math.min(U + F - 1, Math.max(Math.abs(U - F) + 1, Math.hypot(dx, dy)));
  const theta = Math.atan2(dx, dy);
  const phi = Math.acos((U * U + d * d - F * F) / (2 * U * d));
  const alpha = theta + bend * phi;
  const ex = sx + Math.sin(alpha) * U;
  const ey = sy + Math.cos(alpha) * U;
  const beta = Math.atan2(tx - ex, target[1] - ey);
  let eps = ((alpha - beta) * 180) / Math.PI;
  eps = ((((eps + 180) % 360) + 360) % 360) - 180;
  const arm = (alpha * 180) / Math.PI;
  return side === 'R' ? {armR: arm, elbowR: eps} : {armL: arm, elbowL: eps};
};
