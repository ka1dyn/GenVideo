import React from 'react';
import {roughCircle, roughPoly, roughRect} from '../engine/rough';
import {jit, rnd, useT} from '../engine/stop';
import {C} from '../tokens';

/** 카드 높이 h일 때 카드 전체의 폭 */
export const clipWidth = (h: number) => h * 1.36;

/**
 * 카드 높이 h일 때 화면(안쪽 영역) 사각형. 카드 기준점(가운데) 기준 좌표.
 * children은 이 사각형의 가운데가 (0, 0)인 좌표로 그려지고 이 사각형으로 잘린다.
 */
export const clipScreen = (h: number) => {
  const w = clipWidth(h);
  const band = h * 0.15;
  const sw = w - h * 0.1;
  const sh = h - band * 2 - h * 0.04;
  return {x: -sw / 2, y: -sh / 2, w: sw, h: sh};
};

/** 기본 높이(300) 카드의 화면 사각형 {x, y, w, h} (카드 가운데 기준) */
export const CLIP_SCREEN = clipScreen(300);

const EMPTY = [C.blueDeep, C.slate, C.teal, C.brassDark] as const;

/**
 * 영상 한 편: 위아래에 필름 구멍이 뚫린 어두운 종이 띠, 가운데 화면, 화면 아래 진행 막대. 글자 없음.
 * 기준점: 카드 가운데 (0, 0). 높이 h(기본 300), 폭은 h × 1.36. 화면 사각형은 clipScreen(h) / CLIP_SCREEN.
 */
export const ClipCard: React.FC<{
  /** 카드 전체의 화면 속 높이(px). 120~500 */
  h?: number;
  /** 모양과 빈 화면 색, 진행 막대 위치가 조금씩 달라진다 */
  seed?: string;
  /** 진행 막대 위치 0..1 (생략하면 seed로 0.25~0.7) */
  progress?: number;
  /** 화면 가운데 재생 삼각형. 생략하면 children이 없을 때만 보인다 */
  play?: boolean;
  /** 빈 화면의 색 (생략하면 seed로 고른다). children이 있으면 그 아래 바탕 */
  screen?: string;
  /** 조각 떨림 (보통 0, 장면의 Cut이 준다) */
  boil?: number;
  /** 화면 속 그림. 화면 가운데가 (0, 0), 화면 사각형으로 잘린다 */
  children?: React.ReactNode;
}> = ({h = 300, seed = 'clip', progress, play, screen, boil = 0, children}) => {
  const {idx} = useT();
  const k = h / 300;
  const w = clipWidth(h);
  const sc = clipScreen(h);
  const band = h * 0.15;
  const prog = progress ?? 0.25 + rnd(seed + 'prog') * 0.45;
  const bg = screen ?? EMPTY[Math.floor(rnd(seed + 'col') * EMPTY.length) % EMPTY.length];
  const showPlay = play ?? !children;
  const clipId = 'clipcard-' + seed.replace(/[^a-zA-Z0-9_-]/g, '_') + '-' + Math.round(h);
  const amp = Math.min(1.1, 0.5 + k * 0.4);

  // 필름 구멍: 위아래 띠에 같은 간격으로
  const holeN = Math.max(5, Math.round(w / (34 * Math.max(k, 0.6))));
  const holeW = (w / holeN) * 0.46;
  const holeH = band * 0.42;
  const holes: React.ReactNode[] = [];
  for (const side of [-1, 1]) {
    const cy = side * (h / 2 - band * 0.47 - h * 0.01);
    for (let i = 0; i < holeN; i++) {
      const cx = -w / 2 + (i + 0.5) * (w / holeN);
      holes.push(
        <path key={side + '-' + i} d={roughRect(cx - holeW / 2, cy - holeH / 2, holeW, holeH, holeH * 0.25, seed + 'hole' + side + i, 0.3)} fill={C.cream} />,
      );
    }
  }

  // 진행 막대: 화면 아래쪽에 얹힌 종이 띠
  const barW = sc.w * 0.84;
  const barH = Math.max(6, h * 0.026);
  const barX = -barW / 2;
  const barY = sc.y + sc.h - h * 0.075;
  const knobR = Math.max(5, h * 0.03);
  const bj = (p: string) => (boil ? {transform: `translate(${jit(seed + p + 'x', idx, boil)} ${jit(seed + p + 'y', idx, boil)})`} : {});

  const tri = Math.min(sc.w, sc.h) * 0.2;

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <path d={roughRect(sc.x, sc.y, sc.w, sc.h, h * 0.02, seed + 'scr', amp * 0.6)} />
        </clipPath>
      </defs>
      {/* 흰 여백: 어두운 바탕에서도 떨어져 보이게 */}
      <path d={roughRect(-w / 2 - 5 * k - 2, -h / 2 - 5 * k - 2, w + 10 * k + 4, h + 10 * k + 4, h * 0.05, seed + 'edge', amp)} fill={C.paper} />
      {/* 필름 띠 */}
      <path d={roughRect(-w / 2, -h / 2, w, h, h * 0.035, seed + 'body', amp)} fill={C.ink} />
      {holes}
      {/* 화면 */}
      <path d={roughRect(sc.x, sc.y, sc.w, sc.h, h * 0.02, seed + 'scr', amp * 0.6)} fill={bg} />
      {children ? (
        <g clipPath={`url(#${clipId})`}>
          <g transform={`translate(${sc.x + sc.w / 2} ${sc.y + sc.h / 2})`}>{children}</g>
        </g>
      ) : null}
      {showPlay ? (
        <g {...bj('play')} filter="url(#sh1)">
          <path d={roughCircle(0, -h * 0.02, tri * 1.25, seed + 'pc', 0.5)} fill={C.white} />
          <path
            d={roughPoly(
              [
                [-tri * 0.42, -h * 0.02 - tri * 0.58],
                [tri * 0.62, -h * 0.02],
                [-tri * 0.42, -h * 0.02 + tri * 0.58],
              ],
              seed + 'tri',
              0.3,
            )}
            fill={C.red}
          />
        </g>
      ) : null}
      {/* 진행 막대 */}
      <g {...bj('bar')} filter="url(#sh1)">
        <path d={roughRect(barX, barY - barH / 2, barW, barH, barH / 2, seed + 'track', 0.3)} fill={C.grayLight} />
        <path d={roughRect(barX, barY - barH / 2, Math.max(barH, barW * prog), barH, barH / 2, seed + 'fill', 0.3)} fill={C.red} />
        <path d={roughCircle(barX + barW * prog, barY, knobR, seed + 'knob', 0.3)} fill={C.white} />
      </g>
    </g>
  );
};
