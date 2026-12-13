import {C} from '../../tokens';
import type {BodyProps, FaceProps, Look, Mouth} from './Person';

/**
 * 브랜드 캐릭터 2명 (채널 고정). 생김새는 장면에서 바꾸지 않는다. 나와야 하는 장면이 정해져 있지는 않다.
 * 이름이 정해지면 키를 바꾼다.
 * 사용: <Person uid="<섹션>-<이름>" look={CAST.<이름>} {...POSE.<포즈>} {...FACE.<표정>} />
 */
export const CAST = {
  man: {
    skin: C.skin,
    skinShade: C.skinShade,
    hair: C.hairDark,
    hairStyle: 'side',
    top: C.navy,
    topDark: C.navyDark,
    outfit: 'sweater',
    inner: C.white,
    pants: C.slate,
    shoes: C.shoeBrown,
    glasses: true,
    shoulder: 68,
  },
  woman: {
    skin: C.skin,
    skinShade: C.skinShade,
    hair: C.hairBrown,
    hairStyle: 'bob',
    top: C.mustard,
    topDark: C.mustardDark,
    outfit: 'cardigan',
    inner: C.white,
    pants: C.denim,
    shoes: C.shoeRed,
    clip: C.red,
    lashes: true,
    shoulder: 62,
  },
} satisfies Record<string, Look>;
export type CastName = keyof typeof CAST;

/** 표정. 시선(gaze)과 깜빡임(blink)은 덮어써도 된다. */
export const FACE = {
  neutral: {eyes: 'open', mouth: 'flat'},
  smile: {eyes: 'open', mouth: 'smile'},
  happy: {eyes: 'happy', mouth: 'grin', brow: 3},
  talk: {eyes: 'open', mouth: 'open'},
  surprised: {eyes: 'wide', mouth: 'o', brow: 8},
  worried: {eyes: 'open', mouth: 'wavy', brow: 2, browTilt: 14},
  thinking: {eyes: 'open', mouth: 'smirk', browL: 7, gaze: [-0.7, -0.8]},
  serious: {eyes: 'open', mouth: 'flat', browTilt: -13},
  sad: {eyes: 'open', mouth: 'frown', browTilt: 16, gaze: [0, 0.8]},
  smug: {eyes: 'half', mouth: 'smirk', browR: 5},
} satisfies Record<string, FaceProps>;
export type FaceName = keyof typeof FACE;

/** 준비된 포즈. 다른 포즈는 각도로 만든다. 각도는 Person의 armR/elbowR 설명 참고. 손 위치를 직접 정하려면 reach(). */
export const POSE = {
  idle: {armL: 9, armR: 9, elbowL: 12, elbowR: 12},
  wave: {armL: 6, elbowL: 8, armR: 130, elbowR: -50},
  point: {armL: 6, elbowL: 8, armR: 90, elbowR: 0, handR: 'point'},
  pointUp: {armL: 6, elbowL: 8, armR: 150, elbowR: -28, handR: 'point'},
  present: {armL: 6, elbowL: 8, armR: 30, elbowR: -60},
  shrug: {armL: 35, armR: 35, elbowL: -100, elbowR: -100},
  think: {armL: 6, elbowL: 8, armR: -70, elbowR: 138, handR: 'fist'},
  hold: {armL: 6, elbowL: 8, armR: 8, elbowR: 100},
  hips: {armL: 28, armR: 28, elbowL: 62, elbowR: 62, handL: 'fist', handR: 'fist'},
  cheer: {armL: 155, armR: 155, elbowL: -10, elbowR: -10, handL: 'fist', handR: 'fist'},
} satisfies Record<string, BodyProps>;
export type PoseName = keyof typeof POSE;

// ---------------------------------------------------------------- 손 위치로 포즈 잡기

const SHOULDER_Y = -384;
const UPPER = 98;
const REACH = 98;

/**
 * 손이 target(Person 기준 좌표, 발 사이 바닥이 원점)에 오도록 팔 각도를 계산한다.
 * bend: 1이면 팔꿈치가 바깥·아래로, -1이면 반대로 접힌다.
 * 사용: <Person {...reach('R', [x, y])} />
 */
export const reach = (side: 'L' | 'R', target: [number, number], bend: 1 | -1 = 1, shoulder = 68): BodyProps => {
  const sx = shoulder - 6;
  // 왼팔은 좌우를 뒤집어 오른팔처럼 계산한다
  const tx = side === 'R' ? target[0] : -target[0];
  const dx = tx - sx;
  const dy = target[1] - SHOULDER_Y;
  const d = Math.min(UPPER + REACH - 1, Math.max(Math.abs(UPPER - REACH) + 1, Math.hypot(dx, dy)));
  const theta = Math.atan2(dx, dy);
  const phi = Math.acos((UPPER * UPPER + d * d - REACH * REACH) / (2 * UPPER * d));
  const alpha = theta + bend * phi;
  const ex = sx + Math.sin(alpha) * UPPER;
  const ey = SHOULDER_Y + Math.cos(alpha) * UPPER;
  const beta = Math.atan2(tx - ex, target[1] - ey);
  let eps = ((alpha - beta) * 180) / Math.PI;
  eps = ((((eps + 180) % 360) + 360) % 360) - 180;
  const arm = (alpha * 180) / Math.PI;
  return side === 'R' ? {armR: arm, elbowR: eps} : {armL: arm, elbowL: eps};
};

// ---------------------------------------------------------------- 연기 도우미 (장면에서 idx·t를 넣어 쓴다)

/** 말하는 입: 포즈 2개마다 열고 닫는다. on이 아니면 rest. */
export const talking = (idx: number, on: boolean, rest: Mouth = 'smile'): Mouth => (on ? (Math.floor(idx / 2) % 2 ? 'open' : 'flat') : rest);

/** 깜빡임: 약 2~4초마다 한 포즈. seed를 사람마다 다르게. */
export const blinking = (idx: number, seed = 0): boolean => {
  const period = 34 + (seed % 5) * 6;
  return (idx + seed * 7) % period === 0;
};

/** 손 흔들기: wave 포즈의 elbowR을 번갈아 */
export const waving = (idx: number): BodyProps => ({armR: 130, elbowR: Math.floor(idx / 2) % 2 ? -32 : -66});

/**
 * 걷기 (제자리 동작). 앞에서 본 종이 인형답게 발을 번갈아 바깥으로 차고, 몸은 들썩이며 디딘 발 쪽으로 기운다.
 * x 이동은 장면에서 kf로 따로 준다. t0~t1 동안 steps 걸음. 반환값을 Person에 펼쳐 넣는다 (포즈 뒤에).
 */
export const stride = (t: number, t0: number, t1: number, steps: number): BodyProps => {
  if (t < t0 || t > t1) return {};
  const ph = ((t - t0) / (t1 - t0)) * steps;
  const s = Math.sin(ph * Math.PI);
  const l = Math.max(0, s);
  const r = Math.max(0, -s);
  return {
    legL: 13 * l,
    legR: 13 * r,
    armL: 8 + 14 * r,
    armR: 8 + 14 * l,
    elbowL: 10,
    elbowR: 10,
    lean: 2.5 * s,
    bob: -Math.abs(s) * 9,
  };
};
