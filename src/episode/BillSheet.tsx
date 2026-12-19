import React from 'react';
import {roughRect} from '../engine/rough';
import {rnd} from '../engine/stop';
import {C} from '../tokens';

/** 청구서 크기 (px) */
export const BILL = {w: 300, h: 390} as const;

/** 합계 덩어리 사각형 {x, y, w, h} (청구서 왼쪽 위 기준). 장면이 표시를 얹을 자리 */
export const BILL_TOTAL = {x: 16, y: 272, w: 268, h: 84} as const;

/**
 * 청구서 한 장: 큰 파란 머리 띠, 굵은 항목 줄 셋, 아래쪽 큰 노란 합계 덩어리. 읽히는 글자와 숫자는 없다.
 * 기준점: 왼쪽 위 (0, 0), 크기 300 × 390 고정 (BILL). Shredded의 children으로 그대로 넣는다. 합계 덩어리는 BILL_TOTAL.
 */
export const BillSheet: React.FC<{
  /** 가장자리 흔들림과 항목 막대 길이가 조금씩 달라진다 */
  seed?: string;
}> = ({seed = 'bill'}) => {
  const s = (p: string) => seed + 'bill' + p;
  const W = BILL.w;
  const H = BILL.h;
  const T = BILL_TOTAL;
  // 항목 줄 셋: 왼쪽 회색(항목), 오른쪽 짙은 막대(금액)
  const rows = [118, 164, 210].map((y, i) => ({y, w: 120 + rnd(s('r' + i)) * 50}));

  return (
    <g>
      {/* 어두운 테두리: 크림 바탕에서도 종이가 떨어져 보이게 */}
      <path d={roughRect(-3, -3, W + 6, H + 6, 6, s('rim'), 1)} fill={C.grayDark} />
      <path d={roughRect(0, 0, W, H, 4, s('paper'), 1)} fill={C.white} />
      {/* 머리 띠 */}
      <path d={roughRect(0, 0, W, 84, 4, s('head'), 0.9)} fill={C.blue} />
      {/* 항목 줄 */}
      {rows.map(({y, w}, i) => (
        <path key={'d' + i} d={roughRect(24, y, w, 20, 3, s('d' + i), 0.5)} fill={C.grayLight} />
      ))}
      {rows.map(({y}, i) => (
        <path key={'a' + i} d={roughRect(212, y, 64, 20, 3, s('a' + i), 0.5)} fill={C.ink2} />
      ))}
      {/* 합계 덩어리: 노란 판 위 굵은 금액 막대 */}
      <path d={roughRect(T.x, T.y, T.w, T.h, 5, s('tot'), 0.8)} fill={C.yellow} />
      <path d={roughRect(140, 298, 124, 32, 4, s('amt'), 0.5)} fill={C.ink} />
    </g>
  );
};
