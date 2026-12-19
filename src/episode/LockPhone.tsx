import React from 'react';
import {roughCircle, roughPoly, roughRect, type Pt} from '../engine/rough';
import {jit, useT} from '../engine/stop';
import {C, FONTS} from '../tokens';

/** 키패드의 키 이름 */
export type PinKey = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '0';

/** 기본 크기(높이 600)에서의 치수. 다른 크기는 lockKey(), lockScreen()으로 */
export const LOCK = {
  w: 300,
  h: 600,
  /** 화면 사각형 (휴대폰 가운데 기준) */
  screen: {x: -134, y: -284, w: 268, h: 568},
  /** 키 반지름 */
  keyR: 36,
  /** 비밀번호 동그라미 줄의 y */
  dotsY: -168,
} as const;

const KEY_POS: Record<PinKey, Pt> = {
  '1': [-88, -60],
  '2': [0, -60],
  '3': [88, -60],
  '4': [-88, 30],
  '5': [0, 30],
  '6': [88, 30],
  '7': [-88, 120],
  '8': [0, 120],
  '9': [88, 120],
  '0': [0, 210],
};
/** 키 순서 (1..9, 0) */
export const PIN_KEYS: PinKey[] = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

/** 키 중심 좌표 (휴대폰 가운데 기준, 높이 h의 화면 px). 엄지나 소리 조각이 시작할 자리 */
export const lockKey = (key: PinKey, h = 600): Pt => {
  const k = h / LOCK.h;
  return [KEY_POS[key][0] * k, KEY_POS[key][1] * k];
};

/** 화면 사각형 {x, y, w, h} (휴대폰 가운데 기준, 높이 h의 화면 px) */
export const lockScreen = (h = 600) => {
  const k = h / LOCK.h;
  const s = LOCK.screen;
  return {x: s.x * k, y: s.y * k, w: s.w * k, h: s.h * k};
};

/** 비밀번호 동그라미 i번째(0..5)의 중심 (높이 h의 화면 px) */
export const lockDot = (i: number, h = 600): Pt => {
  const k = h / LOCK.h;
  return [(i - 2.5) * 34 * k, LOCK.dotsY * k];
};

export type LockPhoneProps = {
  /** 휴대폰 높이 (화면 px). 폭은 그 절반. 손에 쥔 크기 300 안팎 ~ 클로즈업 800 */
  h?: number;
  /** 눌린 키. 없으면 null */
  pressed?: PinKey | null;
  /** 눌린 키가 들어간 정도 0..1 */
  press?: number;
  /** 채워진 비밀번호 동그라미 수 0..6 */
  filled?: number;
  /** 키패드와 동그라미를 보일지. 장면이 화면을 통째로 바꿀 때 false */
  keypad?: boolean;
  /** 화면을 덮는 종이 0 (안 덮임) .. 1 (화면을 완전히 덮음). 왼쪽 위에서 손으로 밀어 넣듯 들어온다. 덮여도 몸체 테두리와 노치는 보인다 */
  cover?: number;
  /** 덮는 종이 색 */
  coverColor?: string;
  /** 화면 바탕색 */
  screenColor?: string;
  /** 모든 도형 seed에 섞는다 */
  seed?: string;
  /** 덮는 종이의 따로 떨림 (0이면 고정) */
  boil?: number;
  /** 화면 위에 얹을 것. 좌표는 높이 600 기준(휴대폰 가운데 (0, 0), 화면은 LOCK.screen)이고 h에 맞춰 함께 커진다. 화면 밖은 잘린다 */
  children?: React.ReactNode;
};

/**
 * 잠금 화면에 숫자 키패드가 뜬 휴대폰 (상표 없음). 위쪽에 여섯 자리 비밀번호 동그라미.
 * 기준점: 휴대폰 가운데 (0, 0). 크기: 높이 h(기본 600) × 폭 h/2. 키 좌표는 lockKey(key, h), 화면은 lockScreen(h).
 */
export const LockPhone: React.FC<LockPhoneProps> = ({
  h = 600,
  pressed = null,
  press = 1,
  filled = 0,
  keypad = true,
  cover = 0,
  coverColor = C.paper,
  screenColor = C.blueDeep,
  seed = 'lp',
  boil = 0.6,
  children,
}) => {
  const {idx} = useT();
  const k = h / LOCK.h;
  const s = LOCK.screen;
  const clipId = `lp-clip-${seed.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const n = Math.max(0, Math.min(6, Math.round(filled)));
  const c = Math.max(0, Math.min(1, cover));
  const u = 1 - c;
  return (
    <g transform={`scale(${k})`}>
      <defs>
        <clipPath id={clipId}>
          <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={30} />
        </clipPath>
      </defs>
      {/* 몸체 */}
      <path d={roughRect(-150, -300, 300, 600, 46, seed + 'body', 1)} fill={C.ink2} />
      <path d={roughRect(s.x, s.y, s.w, s.h, 30, seed + 'scr', 0.8)} fill={screenColor} />
      {/* 카메라 구멍 */}
      <path d={roughRect(-30, -274, 60, 16, 8, seed + 'cam', 0.3)} fill={C.night} />
      {keypad ? (
        <g>
          {/* 자물쇠 */}
          <g filter="url(#sh1)">
            <path d={`M-11,-222 L-11,-232 A11,11 0 0 1 11,-232 L11,-222`} fill="none" stroke={C.paper} strokeWidth={5} strokeLinecap="round" />
            <path d={roughRect(-16, -224, 32, 24, 4, seed + 'lock', 0.3)} fill={C.paper} />
          </g>
          {/* 비밀번호 동그라미 */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const x = (i - 2.5) * 34;
            return i < n ? (
              <path key={i} d={roughCircle(x, LOCK.dotsY, 10, seed + 'dot' + i, 0.3)} fill={C.paper} filter="url(#sh1)" />
            ) : (
              <circle key={i} cx={x} cy={LOCK.dotsY} r={8.5} fill="none" stroke={C.blueLight} strokeWidth={5} />
            );
          })}
          {/* 키 */}
          {PIN_KEYS.map((key) => {
            const [x, y] = KEY_POS[key];
            const down = key === pressed ? Math.max(0, Math.min(1, press)) : 0;
            const dy = down * 3;
            return (
              <g key={key} filter={down > 0.5 ? undefined : 'url(#sh1)'} transform={`translate(${x} ${y + dy}) scale(${1 - down * 0.05})`}>
                <path d={roughCircle(0, 0, LOCK.keyR, seed + 'key' + key, 0.5)} fill={down > 0.5 ? C.yellow : C.paper} />
                <text x={0} y={15} textAnchor="middle" fontFamily={FONTS.stamp} fontSize={42} fill={C.ink}>
                  {key}
                </text>
              </g>
            );
          })}
        </g>
      ) : null}
      {children ? <g clipPath={`url(#${clipId})`}>{children}</g> : null}
      {/* 화면을 덮는 종이 */}
      {c > 0.001 ? (
        <g
          filter="url(#sh2)"
          transform={`translate(${-u * 300 + jit(seed + 'cvx', idx, boil)} ${-u * 140 + jit(seed + 'cvy', idx, boil)}) rotate(${-u * 14 + jit(seed + 'cvr', idx, boil * 0.3)})`}
        >
          <path d={roughPoly([[s.x + 7, s.y + 34], [s.x + s.w - 6, s.y + 31], [s.x + s.w - 8, s.y + s.h - 7], [s.x + 6, s.y + s.h - 9]], seed + 'cover', 1)} fill={coverColor} />
        </g>
      ) : null}
    </g>
  );
};
