import React from 'react';
import {roughEllipse, roughPoly, roughRect, type Pt} from '../engine/rough';
import {jit, useT} from '../engine/stop';
import {C} from '../tokens';

/** AiModel의 얼굴. sure 당당한 얼굴(기본), dunno "모르겠다"고 솔직하게 답하는 얼굴 */
export type AiFace = 'sure' | 'dunno';

/** AiModel의 자세. 손이나 얼굴의 위치를 계산할 때도 이 값을 그대로 넣는다 */
export type AiPose = {
  /** 화면 왼쪽 팔의 어깨 각도(도): 0 아래로, 90 옆으로 수평, 180 위로, 음수는 몸 앞으로. 기본 14 */
  armL?: number;
  /** 화면 오른쪽 팔의 어깨 각도(도). 뜻은 armL과 같다. 기본 14 */
  armR?: number;
  /** 왼쪽 팔꿈치 굽힘(도): + 아래팔이 몸 쪽으로, - 바깥쪽으로. 기본 16 */
  elbowL?: number;
  /** 오른쪽 팔꿈치 굽힘(도). 뜻은 elbowL과 같다. 기본 16 */
  elbowR?: number;
  /** 고개 기울기(도, + 화면 오른쪽으로). -15..15 */
  headTilt?: number;
  /** 다리 위 몸 전체의 기울기(도, + 화면 오른쪽으로). -15..15 */
  lean?: number;
};

export type AiModelProps = AiPose & {
  /** 모든 조각의 가장자리와 떨림 seed. 한 장면에 여럿이면 다르게 */
  seed?: string;
  /** 얼굴: 'sure' 당당함(기본), 'dunno' 모르겠다고 솔직하게 답함 */
  face?: AiFace;
  /** 시선 [-1..1, -1..1] (오른쪽과 아래가 +). 기본 [0, 0] 정면 */
  gaze?: [number, number];
  /** 깜빡임: 한 포즈만 true로 */
  blink?: boolean;
  /** 왼손에 든 것. 손바닥 가운데가 (0, 0)이고 팔 각도와 상관없이 똑바로 선다. 손바닥 앞, 엄지 뒤에 그려진다. 양손으로 드는 것도 여기에 넣는다 (오른손이 그 위에 얹힌다) */
  holdL?: React.ReactNode;
  /** 오른손에 든 것. 뜻은 holdL과 같다 */
  holdR?: React.ReactNode;
  /** 머리와 팔이 포즈마다 따로 떨리는 정도 0..1. 기본 1 */
  boil?: number;
};

// ---- 치수 (기준점 = 발 사이 바닥, 위가 -) ----
const HIP_Y = -92;
const NECK_Y = -240;
const HEAD_Y = -340;
const SHOULDER_X = 72;
const SHOULDER_Y = -212;
const UPPER = 78;
const FORE = 92; // 팔꿈치에서 손바닥 가운데까지
const ARM = 14;
const ELBOW = 16;

const SEAM = 'rgba(0,0,0,0.2)';
const BODY = C.teal;

const rot = ([x, y]: Pt, deg: number, [cx, cy]: Pt): Pt => {
  const a = (deg * Math.PI) / 180;
  const dx = x - cx;
  const dy = y - cy;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
};

/** AiModel 얼굴 중심의 좌표 (AiModel 기준). 자세를 주지 않으면 똑바로 섰을 때인 [0, -340]. 머리 크기는 약 270 x 200 */
export const aiFaceAt = (pose: AiPose = {}): [number, number] =>
  rot(rot([0, HEAD_Y], pose.headTilt ?? 0, [0, NECK_Y]), pose.lean ?? 0, [0, HIP_Y]);

/** AiModel 손바닥 가운데의 좌표 (AiModel 기준). 장면에서 손에 닿거나 손을 떠나는 것을 놓을 때 쓴다: aiHandAt('R', pose) */
export const aiHandAt = (side: 'L' | 'R', pose: AiPose = {}): [number, number] => {
  const k = side === 'L' ? -1 : 1;
  const arm = (side === 'L' ? pose.armL : pose.armR) ?? ARM;
  const elbow = (side === 'L' ? pose.elbowL : pose.elbowR) ?? ELBOW;
  const a = (arm * Math.PI) / 180;
  const b = ((arm - elbow) * Math.PI) / 180;
  return rot(
    [k * (SHOULDER_X + Math.sin(a) * UPPER + Math.sin(b) * FORE), SHOULDER_Y + Math.cos(a) * UPPER + Math.cos(b) * FORE],
    pose.lean ?? 0,
    [0, HIP_Y],
  );
};

/**
 * AiModel의 손바닥이 target(AiModel 기준 좌표)에 오는 팔 각도. 닿는 거리는 어깨 [±72, -212]에서 14..170.
 * 사용: <AiModel {...aiReach('R', [x, y])} />. bend 1이면 팔꿈치가 바깥쪽 위로 들리고, -1이면 몸 쪽 아래로 처진다.
 * 몸을 기울였으면 같은 lean을 네 번째 값으로 넣는다.
 */
export const aiReach = (side: 'L' | 'R', target: [number, number], bend: 1 | -1 = 1, lean = 0): AiPose => {
  const k = side === 'L' ? -1 : 1;
  const [tx, ty] = rot(target, -lean, [0, HIP_Y]);
  const dx = k * tx - SHOULDER_X;
  const dy = ty - SHOULDER_Y;
  const d = Math.min(UPPER + FORE - 0.5, Math.max(FORE - UPPER + 0.5, Math.hypot(dx, dy)));
  const phi = Math.acos((UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d));
  const a = Math.atan2(dx, dy) + bend * phi;
  const dir = Math.atan2(dx, dy);
  const b = Math.atan2(Math.sin(dir) * d - Math.sin(a) * UPPER, Math.cos(dir) * d - Math.cos(a) * UPPER);
  const deg = 180 / Math.PI;
  const elbow = ((((a - b) * deg + 180) % 360) + 360) % 360 - 180;
  return side === 'L' ? {armL: a * deg, elbowL: elbow} : {armR: a * deg, elbowR: elbow};
};

// ---------------------------------------------------------------- 조각

const arc = (cx: number, cy: number, rx: number, ry: number, d0: number, d1: number, n = 6): Pt[] =>
  Array.from({length: n + 1}, (_, i) => {
    const a = ((d0 + ((d1 - d0) * i) / n) * Math.PI) / 180;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as Pt;
  });

const Pin: React.FC = () => (
  <g>
    <circle r={4.6} fill={C.brassDark} />
    <circle r={3.2} fill={C.brass} />
  </g>
);

const EYE_X = 45;
const EYE_Y = -12;

/** 가운데가 bow만큼 솟은 종이 띠 (눈썹, 감은 눈, 다문 입) */
const strip = (cx: number, cy: number, w: number, h: number, bow: number, seed: string): string => {
  const edge = (dy: number): Pt[] =>
    Array.from({length: 9}, (_, i) => {
      const u = (i / 8) * 2 - 1;
      return [cx + (u * w) / 2, cy + dy - bow * (1 - u * u)] as Pt;
    });
  return roughPoly([...edge(-h / 2), ...edge(h / 2).reverse()], seed, 0.35);
};

const Face: React.FC<{face: AiFace; gaze: [number, number]; blink: boolean; seed: string}> = ({face, gaze, blink, seed}) => {
  const sure = face === 'sure';
  return (
    <g>
      {([-1, 1] as const).map((k) => {
        const s = seed + 'eye' + k;
        const x = k * EYE_X;
        if (blink) return <path key={k} d={strip(x, EYE_Y, 46, 9, -8, s + 'b')} fill={C.paper} />;
        return (
          <g key={k}>
            {/* 당당할 때는 윗부분을 곧게 잘라 낸 눈 */}
            <path d={sure ? roughPoly(arc(x, EYE_Y, 24, 26, -32, 212, 20), s, 0.3) : roughEllipse(x, EYE_Y, 24, 27, s, 0.4)} fill={C.paper} />
            <path d={roughEllipse(x + gaze[0] * 9, EYE_Y + (sure ? 4 : 0) + gaze[1] * (sure ? 7 : 11), 13, 13, s + 'p', 0.3)} fill={C.ink} />
          </g>
        );
      })}
      <g fill={C.yellow}>
        <path d={sure ? strip(-EYE_X, -33, 54, 11, 2, seed + 'bl') : strip(-EYE_X, -49, 46, 10, 9, seed + 'bl')} />
        <path d={sure ? strip(EYE_X, -33, 54, 11, 2, seed + 'br') : strip(EYE_X, -49, 46, 10, 9, seed + 'br')} />
      </g>
      {sure ? (
        <path d={roughPoly([...arc(0, 26, 48, 32, 0, 180, 18), ...arc(0, 26, 48, 7, 180, 0, 10).slice(1, -1)], seed + 'm', 0.35)} fill={C.paper} />
      ) : (
        <path d={strip(0, 38, 40, 9, -6, seed + 'm')} fill={C.paper} />
      )}
    </g>
  );
};

const HEAD: Pt[] = [
  ...arc(-84, -60, 40, 40, 180, 270),
  ...arc(84, -60, 40, 40, 270, 360),
  ...arc(84, 60, 40, 40, 0, 90),
  [-66, 100],
  [-146, 126],
  [-124, 52],
];

const Arm: React.FC<{k: -1 | 1; arm: number; elbow: number; hold?: React.ReactNode; seed: string; wobA: number; wobE: number}> = ({k, arm, elbow, hold, seed, wobA, wobE}) => {
  const a = -k * arm + wobA;
  const e = k * elbow + wobE;
  return (
    <g transform={`translate(${k * SHOULDER_X} ${SHOULDER_Y}) rotate(${a})`} filter="url(#sh1)">
      <path d={roughPoly([...arc(0, 0, 17, 17, 180, 360), ...arc(0, UPPER, 15, 15, 0, 180)], seed + 'u', 0.5)} fill={BODY} stroke={SEAM} strokeWidth={3} />
      <g transform={`translate(0 ${UPPER}) rotate(${e})`}>
        <path d={roughEllipse(0, FORE, 20, 22, seed + 'h', 0.5)} fill={C.yellow} />
        <path d={roughPoly([...arc(0, 0, 16, 16, 180, 360), [17, FORE - 14], [-17, FORE - 14]], seed + 'f', 0.5)} fill={BODY} stroke={SEAM} strokeWidth={3} />
        {hold ? <g transform={`translate(0 ${FORE}) rotate(${-(a + e)})`}>{hold}</g> : null}
        <g transform={`translate(${-k * (hold ? 10 : 17)} ${FORE - 2}) rotate(${k * (hold ? 62 : 28)})`}>
          <path d={roughEllipse(0, 0, 8, 14, seed + 't', 0.3)} fill={C.yellow} stroke={SEAM} strokeWidth={hold ? 3 : 0} />
        </g>
        <Pin />
      </g>
      <Pin />
    </g>
  );
};

/**
 * 질문에 답하는 AI 모델 (말풍선 머리를 한 종이 로봇). 이 영상의 주인공.
 * 기준점: 두 발 사이 바닥 (0, 0). 키 약 500 (안테나 포함), 머리 약 270 x 200, 팔을 내린 폭 약 270.
 * 맞을 때도 틀릴 때도 face는 'sure' 그대로다. 손과 얼굴의 좌표는 aiHandAt, aiFaceAt, 손 위치로 자세를 잡으려면 aiReach.
 */
export const AiModel: React.FC<AiModelProps> = ({
  seed = 'ai',
  face = 'sure',
  gaze = [0, 0],
  blink = false,
  armL = ARM,
  armR = ARM,
  elbowL = ELBOW,
  elbowR = ELBOW,
  headTilt = 0,
  lean = 0,
  holdL,
  holdR,
  boil = 1,
}) => {
  const {idx} = useT();
  const w = (k: string, amp: number) => jit(seed + k, idx, amp * boil);
  return (
    <g>
      {([-1, 1] as const).map((k) => (
        <g key={k} filter="url(#sh1)">
          <path d={roughRect(k * 34 - 13, HIP_Y - 14, 26, 92, 2, seed + 'leg' + k, 0.5)} fill={C.gray} />
          <path d={roughPoly([...arc(k * 39, -2, 29, 24, 180, 360, 8)], seed + 'foot' + k, 0.5)} fill={BODY} />
        </g>
      ))}
      <g transform={`rotate(${lean} 0 ${HIP_Y})`}>
        <path d={roughRect(-17, NECK_Y - 12, 34, 40, 2, seed + 'neck', 0.4)} fill={C.gray} />
        <path
          d={roughPoly([...arc(-54, -204, 26, 26, 180, 270), ...arc(54, -204, 26, 26, 270, 360), ...arc(48, -98, 24, 24, 0, 90), ...arc(-48, -98, 24, 24, 90, 180)], seed + 'body', 0.7)}
          fill={BODY}
          filter="url(#sh1)"
        />
        <g transform={`translate(${w('hx', 0.6)} ${HEAD_Y + w('hy', 0.6)}) rotate(${headTilt + w('hr', 0.6)} 0 ${NECK_Y - HEAD_Y})`}>
          <g filter="url(#sh1)">
            <path d={roughRect(-5, -138, 10, 46, 1, seed + 'ant', 0.4)} fill={C.gray} />
            <path d={roughEllipse(0, -144, 15, 15, seed + 'tip', 0.4)} fill={C.yellow} />
          </g>
          <path d={roughPoly(HEAD, seed + 'head', 0.8)} fill={BODY} filter="url(#sh1)" />
          <path d={roughRect(-104, -76, 208, 148, 30, seed + 'screen', 0.6)} fill={C.ink} />
          <Face face={face} gaze={gaze} blink={blink} seed={seed} />
        </g>
        <Arm k={-1} arm={armL} elbow={elbowL} hold={holdL} seed={seed + 'L'} wobA={w('aL', 0.8)} wobE={w('eL', 1)} />
        <Arm k={1} arm={armR} elbow={elbowR} hold={holdR} seed={seed + 'R'} wobA={w('aR', 0.8)} wobE={w('eR', 1)} />
      </g>
    </g>
  );
};
