import React from 'react';
import {roughCircle, roughEllipse, roughPoly, roughRect, wobbleLine} from '../engine/rough';
import {C} from '../tokens';

/** 가짜 신분증의 크기 (Shredded의 w, h에 그대로 넣는다) */
export const FAKE_ID = {w: 300, h: 390} as const;

/** 사진 자리(낙서 얼굴)의 가운데 (왼쪽 위 기준 좌표) */
export const fakeIdPhoto: [number, number] = [150, 168];

const star = (cx: number, cy: number, R: number): [number, number][] =>
  Array.from({length: 10}, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? R * 0.45 : R;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as [number, number];
  });

/**
 * 누군가 엉성하게 만든 가짜 신분증 한 장: 빨간 카드에 비뚤게 오려 붙인 큰 낙서 얼굴 사진, 삐뚤게 찍힌 큰 도장, 굵은 막대 두 줄. 글자 없음.
 * 기준점: 왼쪽 위 (0, 0), 크기 300×390 고정 (FAKE_ID). Shredded의 children으로 바로 넣는다. 다른 곳에 쓰면 장면이 가운데로 옮긴다 (translate(-150 -195)).
 */
export const FakeIdSheet: React.FC<{
  /** 가장자리 흔들림과 낙서 모양이 조금씩 달라진다 */
  seed?: string;
}> = ({seed = 'fakeid'}) => {
  const s = (k: string) => seed + k;
  const ink = C.ink;
  const [fx, fy] = fakeIdPhoto;
  const line = (pts: [number, number][], k: string, w = 6) => (
    <path d={wobbleLine(pts, s(k), 1.2)} fill="none" stroke={ink} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  );

  return (
    <g>
      {/* 카드 바탕: 빨간 테두리 */}
      <path d={roughRect(0, 0, 300, 390, 14, s('card'), 1)} fill={C.red} />
      {/* 노란 속지 (살짝 비뚤게 붙음) */}
      <path d={roughPoly([[18, 40], [284, 34], [282, 372], [16, 376]], s('inner'), 0.9)} fill={C.yellowSoft} />

      {/* 오려 붙인 큰 사진 칸 + 낙서 얼굴 */}
      <g transform={`rotate(-7 ${fx} ${fy})`}>
        <path d={roughRect(fx - 92, fy - 104, 184, 208, 4, s('photo'), 1)} fill={C.white} filter="url(#sh1)" />
        <path d={roughCircle(fx, fy + 10, 60, s('head'), 2)} fill="none" stroke={ink} strokeWidth={6} strokeLinejoin="round" />
        {line([[fx - 18, fy - 48], [fx - 30, fy - 78]], 'h1')}
        {line([[fx + 4, fy - 50], [fx + 6, fy - 84]], 'h2')}
        {line([[fx + 24, fy - 46], [fx + 42, fy - 72]], 'h3')}
        <path d={roughCircle(fx - 22, fy, 15, s('eL'), 0.8)} fill={C.white} stroke={ink} strokeWidth={5} />
        <path d={roughCircle(fx - 18, fy + 3, 6.5, s('pL'), 0.3)} fill={ink} />
        <path d={roughCircle(fx + 24, fy - 5, 7, s('eR'), 0.3)} fill={ink} />
        {line([[fx - 28, fy + 32], [fx - 6, fy + 42], [fx + 18, fy + 34], [fx + 30, fy + 20]], 'mouth')}
        <path d={roughPoly([[fx - 4, fy + 39], [fx + 15, fy + 35], [fx + 14, fy + 56], [fx + 2, fy + 57]], s('tongue'), 0.5)} fill={C.red} stroke={ink} strokeWidth={4} strokeLinejoin="round" />
      </g>

      {/* 굵은 막대 두 줄 (기입 칸), 비뚤게 */}
      <path d={roughRect(34, 306, 200, 18, 4, s('bar1'), 0.6)} fill={C.ink2} transform="rotate(-3 134 315)" />
      <path d={roughRect(34, 340, 140, 18, 4, s('bar2'), 0.6)} fill={C.ink2} transform="rotate(2 104 349)" />

      {/* 삐뚤게 찍힌 큰 도장: 사진 귀퉁이에 걸쳐 */}
      <g transform="rotate(-24 228 268)" opacity={0.92}>
        <path d={roughEllipse(228, 268, 50, 38, s('stamp'), 1.6)} fill="none" stroke={C.redDark} strokeWidth={9} />
        <path d={roughPoly(star(228, 268, 24), s('sstar'), 0.6)} fill={C.redDark} />
      </g>
    </g>
  );
};
