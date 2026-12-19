import React from 'react';
import {Person, type BodyProps, type FaceProps, type Look} from '../shared/characters/Person';
import {CAST, FACE} from '../shared/characters/presets';
import {C} from '../tokens';

/**
 * 더 버지에서 AI를 직접 시험한 기자의 생김새 (Person의 Look). 그림체는 CAST에서 물려받는다.
 * 곱슬머리, 네모 안경, 파란 터틀넥. CAST 두 사람과 머리, 옷 색이 겹치지 않는다.
 */
export const VERGE_LOOK: Look = {
  ...CAST.man,
  hair: C.hairBrown,
  hairStyle: 'curly',
  glasses: 'square',
  outfit: 'turtle',
  top: C.blue,
  topDark: C.blueDeep,
  inner: C.blue,
  pants: C.slate,
  shoes: C.shoeBrown,
};

/** VergeTester의 상태 이름 */
export type VergeState = 'wait' | 'offer' | 'surprised';

/**
 * 상태별 포즈와 표정. VergeTester가 쓰고, Person에 직접 펼쳐 써도 된다.
 * wait 팔짱 끼고 기다림 · offer 화면 오른쪽 손을 앞으로 내밂 (손에 든 것은 holdR) · surprised 놀람
 */
export const VERGE_STATE: Record<VergeState, BodyProps & FaceProps> = {
  wait: {armL: -6, elbowL: 100, armR: -10, elbowR: 96, handL: 'fist', handR: 'fist', ...FACE.neutral, mouth: 'flat', browTilt: -6, headTilt: -3},
  offer: {armL: 6, elbowL: 10, armR: 58, elbowR: -28, handR: 'fist', ...FACE.talk, lean: 3},
  surprised: {armL: 38, elbowL: -112, armR: 38, elbowR: -112, ...FACE.surprised, lean: -3, bob: -6},
};

/**
 * 더 버지 기자 (body3, body4에 나오는 같은 사람). Person에 VERGE_LOOK과 상태 포즈를 입힌 것.
 * 기준점: 두 발 사이 바닥 (0, 0). 키 약 360px (Person 기본 크기, heightOf(VERGE_LOOK)). 상반신 클로즈업은 장면이 Cut s로 키운다.
 * Person의 표정과 포즈 props를 그대로 받아 상태 위에 덮어쓴다 (시선 gaze, 깜빡임 blink, 말하는 입 mouth 등).
 */
export const VergeTester: React.FC<
  {
    /** 한 장면에 Person이 여럿이면 다르게. 모든 조각 seed에 섞인다 */
    uid?: string;
    /** 모양 seed. uid와 함께 섞인다 */
    seed?: string;
    /** 상태: wait 팔짱 끼고 기다림, offer 펜 든 손을 내밂, surprised 놀람 (기본 wait) */
    state?: VergeState;
    /** offer에서 손에 쥐어 줄 것 (보통 에피소드의 Pen). 손 위치에 똑바로 선 채로 그려진다. 다른 상태에서도 주면 든다 */
    pen?: React.ReactNode;
    /** 조각마다 포즈별 미세 흔들림 0..1 (기본 1) */
    boil?: number;
  } & FaceProps &
    BodyProps
> = ({uid = 'verge', seed = '', state = 'wait', pen, boil, ...rest}) => (
  <Person uid={uid + seed} look={VERGE_LOOK} boil={boil} {...VERGE_STATE[state]} holdR={pen} {...rest} />
);
