import React from 'react';
import {roughEllipse, roughPoly, roughRect, type Pt} from '../engine/rough';
import {C} from '../tokens';

// 인화한 강아지 사진 한 장. Shredded 안에서 띠마다 다시 그려지므로 조각 수를 적게, 필터 없이 그린다.

/** 사진 크기 (px). 좌표는 왼쪽 위 (0, 0) ~ 오른쪽 아래 (300, 390) */
export const DOG_PHOTO = {w: 300, h: 390} as const;

/** 흰 테두리 안쪽 사진 칸 (x, y, w, h). 바탕색이 이 칸의 폭 전체에 걸친다 */
export const DOG_PHOTO_IMAGE = {x: 12, y: 16, w: 276, h: 304} as const;

/** 꼬리 뿌리 자리 (사진 좌표). tail 각도가 이 점을 축으로 돈다 */
export const DOG_TAIL_ROOT: Pt = [210, 298];

const at = (pts: Pt[], dx: number, dy: number): Pt[] => pts.map(([x, y]) => [x + dx, y + dy]);

/**
 * 강아지 사진 한 장: 흰 테두리 안에 하늘색 바탕과 풀밭, 정면을 보고 앉은 귀가 처진 주황 강아지. 글자 없음.
 * 기준점: 왼쪽 위 (0, 0), 크기 300×390 고정 (Shredded w=300 h=390의 children으로 바로 넣는다). 아래 테두리가 더 넓다.
 */
export const DogPhoto: React.FC<{
  /** 꼬리 각도 (도). 0이면 위로 곧게, +면 오른쪽으로 눕는다. 0..70으로 잘린다 (그 밖은 몸에 가리거나 사진 밖으로 나간다). 흔들기는 10~60 사이를 오가면 된다 */
  tail?: number;
  /** 모양 흔들림 seed */
  seed?: string;
}> = ({tail = 25, seed = 'dog'}) => {
  const s = seed;
  const {x: ix, y: iy, w: iw, h: ih} = DOG_PHOTO_IMAGE;
  const a = Math.max(0, Math.min(70, tail));
  const [tx, ty] = DOG_TAIL_ROOT;
  // 꼬리: 뿌리에서 위로 뻗고 끝이 살짝 말린 조각
  const tailPts: Pt[] = [
    [-10, 6], [-11, -18], [-8, -40], [0, -58], [12, -68], [20, -64], [13, -54], [8, -38], [9, -18], [10, 6],
  ];
  const head: Pt[] = [];
  for (let i = 0; i < 14; i++) {
    const t = (i / 14) * Math.PI * 2;
    // 위는 둥글고 볼은 살짝 넓은 머리
    const rx = 74 + (Math.sin(t) > 0 ? 6 * Math.sin(t) : 0);
    const ry = 64;
    head.push([150 + Math.cos(t) * rx, 166 + Math.sin(t) * ry]);
  }
  const earL: Pt[] = [[92, 118], [70, 128], [56, 162], [60, 200], [76, 214], [92, 196], [100, 150]];
  const earR: Pt[] = earL.map(([x, y]) => [300 - x, y]);
  const body: Pt[] = [[104, 222], [196, 222], [214, 268], [222, 322], [78, 322], [86, 268]];
  return (
    <g>
      {/* 인화지: 어두운 가장자리 + 흰 테두리 */}
      <path d={roughRect(-3, -3, 306, 396, 5, s + 'pb', 1)} fill={C.ink2} />
      <path d={roughRect(0, 0, 300, 390, 4, s + 'p', 1)} fill={C.white} />
      {/* 사진 칸: 하늘 + 풀밭 (폭 전체) */}
      <path d={roughRect(ix, iy, iw, ih, 2, s + 'sky', 0.6)} fill={C.blueLight} />
      <path d={roughPoly([[ix, 262], [ix + 70, 252], [ix + 170, 258], [ix + iw, 248], [ix + iw, iy + ih], [ix, iy + ih]], s + 'gr', 0.6)} fill={C.greenLight} />
      {/* 꼬리 (몸 뒤) */}
      <g transform={`translate(${tx} ${ty}) rotate(${a})`}>
        <path d={roughPoly(tailPts, s + 't', 0.4)} fill={C.ink} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        <path d={roughPoly(tailPts, s + 't', 0.4)} fill={C.orange} />
      </g>
      {/* 몸 */}
      <path d={roughPoly(at(body, 0, 0), s + 'bd', 0.6)} fill={C.orange} />
      <path d={roughEllipse(150, 286, 34, 40, s + 'ch', 0.5)} fill={C.white} />
      {/* 앞발 */}
      <path d={roughEllipse(124, 316, 17, 11, s + 'pl', 0.4)} fill={C.white} />
      <path d={roughEllipse(176, 316, 17, 11, s + 'pr', 0.4)} fill={C.white} />
      {/* 머리: 그림자 조각 + 머리 + 귀 */}
      <path d={roughPoly(at(head, 3, 5), s + 'hs', 0.6)} fill={C.ink} opacity={0.22} />
      <path d={roughPoly(head, s + 'h', 0.6)} fill={C.orange} />
      <path d={roughPoly(at(earL, 2, 3), s + 'els', 0.4)} fill={C.ink} opacity={0.22} />
      <path d={roughPoly(earL, s + 'el', 0.45)} fill={C.kraftDark} />
      <path d={roughPoly(at(earR, 2, 3), s + 'ers', 0.4)} fill={C.ink} opacity={0.22} />
      <path d={roughPoly(earR, s + 'er', 0.45)} fill={C.kraftDark} />
      {/* 주둥이, 코, 혀 */}
      <path d={roughEllipse(150, 200, 38, 27, s + 'm', 0.45)} fill={C.white} />
      <path d={roughPoly([[150, 214], [141, 214], [138, 228], [150, 234], [162, 228], [159, 214]], s + 'tg', 0.3)} fill={C.red} />
      <path d={roughPoly([[136, 184], [164, 184], [158, 196], [150, 200], [142, 196]], s + 'n', 0.35)} fill={C.ink} />
      {/* 눈 */}
      <path d={roughEllipse(122, 160, 10, 11, s + 'eL', 0.3)} fill={C.ink} />
      <path d={roughEllipse(178, 160, 10, 11, s + 'eR', 0.3)} fill={C.ink} />
      <path d={roughEllipse(118, 156, 3.5, 3.5, s + 'gL', 0.2)} fill={C.white} />
      <path d={roughEllipse(174, 156, 3.5, 3.5, s + 'gR', 0.2)} fill={C.white} />
    </g>
  );
};
