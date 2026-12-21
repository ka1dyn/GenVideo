import React from 'react';
import {Cut} from '../../engine/paper';
import {C} from '../../tokens';

/** 01, 02, 04가 같이 쓰는 책상 장면의 좌표 (월드 좌표, 화면 1920x1080 기준) */
export const DESK_Y = 790; // 책상 윗면
export const SHRED_X = 1700;
export const SHRED_S = 0.75;
export const SLOT_Y = DESK_Y - 500 * SHRED_S; // 투입구 높이 (월드)
export const DOC_S = 0.75;
export const DOC_W = 230;
/** 서류가 놓이는 자리 (왼쪽부터 청구서, 세금 서류, 신분증, 강아지) */
export const ROW_X = {bill: 760, tax: 940, id: 1115, dog: 1290} as const;

/** 책상 윗면 (사람 뒤) */
export const DeskBack: React.FC<{x0?: number; x1?: number}> = ({x0 = -600, x1 = 5200}) => (
  <Cut x={0} y={0} z={1} j={0.2} seed="deskb">
    <rect x={x0} y={DESK_Y} width={x1 - x0} height={22} fill={C.kraftLight} stroke={C.kraftDark} strokeWidth={3} />
  </Cut>
);

/** 책상 앞면 (선 사람의 다리를 가린다) */
export const DeskFront: React.FC<{x0?: number; x1?: number}> = ({x0 = -600, x1 = 5200}) => (
  <Cut x={0} y={0} z={2} j={0.2} seed="deskf">
    <rect x={x0} y={DESK_Y + 12} width={x1 - x0} height={110} fill={C.kraft} stroke={C.kraftDark} strokeWidth={3} />
    {Array.from({length: Math.ceil((x1 - x0) / 420)}, (_, k) => (
      <rect key={k} x={x0 + 120 + k * 420} y={DESK_Y + 12} width={9} height={110} fill={C.kraftDark} opacity={0.35} />
    ))}
  </Cut>
);
