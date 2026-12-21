import React from 'react';
import {roughCircle, roughPoly, roughRect} from '../engine/rough';
import {C} from '../tokens';

// 찍어서 AI에게 건넨 영상 한 편이나 사진 한 장. 흰 테두리 인화지에 안쪽 창, 영상이면 오른쪽 위에 재생 딱지.

/** 테두리 두께 (폭 w 기준) */
const borderOf = (w: number) => Math.max(12, w * 0.045);

/**
 * 안쪽 창(장면이 그림을 넣는 자리)의 사각형. Clip 기준점(가운데) 기준 좌표.
 * w: Clip 폭, ratio: 창의 높이/폭 (Clip의 ratio와 같은 값)
 */
export const clipWindow = (w: number, ratio = 9 / 16) => {
  const b = borderOf(w);
  const iw = w - b * 2;
  const ih = iw * ratio;
  return {x: -iw / 2, y: -ih / 2, w: iw, h: ih};
};

/** Clip 전체 높이 (테두리 포함) */
export const clipHeight = (w: number, ratio = 9 / 16) => clipWindow(w, ratio).h + borderOf(w) * 2;

/** 영상 딱지의 중심과 반지름 (Clip 기준점 기준). 장면이 딱지를 가리지 않게 피할 때 쓴다 */
export const clipBadge = (w: number, ratio = 9 / 16) => {
  const win = clipWindow(w, ratio);
  const r = Math.max(20, w * 0.04);
  return {x: win.x + win.w - r * 0.7, y: win.y + r * 0.7, r};
};

/**
 * 찍어서 AI에게 건넨 영상 한 편이나 사진 한 장 (흰 테두리 인화지 + 안쪽 창). 영상이면 창 오른쪽 위에 빨간 재생 딱지.
 * 기준점: 가운데 (0, 0). 폭 w px, 높이 clipHeight(w, ratio). 안쪽 창은 clipWindow(w, ratio), 딱지 자리는 clipBadge(w, ratio).
 * children은 같은 좌표계(Clip 가운데 기준)로 그리면 창 밖이 잘린다. 같은 화면에 여러 장이면 uid를 각각 다르게.
 */
export const Clip: React.FC<{
  /** 전체 폭 px (작게 280, 중간 500~700, 화면 가득 1700 안팎) */
  w?: number;
  /** 안쪽 창의 높이/폭. 기본 9/16 가로 화면, 1이면 정사각, 16/9면 세로 화면 */
  ratio?: number;
  /** video 영상 (재생 딱지), photo 사진 (딱지 없음), empty 내용 없는 빈 틀 (children을 그리지 않는다) */
  kind?: 'video' | 'photo' | 'empty';
  /** 창 바탕색 (children 아래에 깔림). 기본 C.grayLight */
  back?: string;
  /** 잘림 영역 id. 같은 화면의 Clip마다 달라야 한다 */
  uid: string;
  /** 모양 seed */
  seed?: string;
  /** 창 안에 넣을 그림 (Clip 가운데 기준 좌표) */
  children?: React.ReactNode;
}> = ({w = 600, ratio = 9 / 16, kind = 'video', back = C.grayLight, uid, seed = 'clip', children}) => {
  const b = borderOf(w);
  const win = clipWindow(w, ratio);
  const H = win.h + b * 2;
  const big = Math.min(1.4, 0.5 + w / 1400);
  const outer = roughRect(-w / 2, -H / 2, w, H, Math.max(4, w * 0.008), seed + 'o', big);
  const inner = roughRect(win.x, win.y, win.w, win.h, Math.max(2, w * 0.004), seed + 'i', big * 0.6);
  const id = `clip-${uid.replace(/[^A-Za-z0-9_-]/g, '')}`;
  const badge = clipBadge(w, ratio);
  const r = badge.r;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <path d={inner} />
        </clipPath>
      </defs>
      {/* 인화지 */}
      <path d={outer} fill={C.white} />
      {/* 창 */}
      <path d={inner} fill={kind === 'empty' ? C.cream : back} />
      {kind !== 'empty' && <g clipPath={`url(#${id})`}>{children}</g>}
      {/* 창 가장자리: 왼쪽 위로 드리운 얇은 그늘 (테두리가 창 위에 얹힌 두께) */}
      <path
        d={roughPoly(
          [
            [win.x, win.y],
            [win.x + win.w, win.y],
            [win.x + win.w, win.y + Math.min(8, Math.max(3, b * 0.18))],
            [win.x + Math.min(8, Math.max(3, b * 0.18)), win.y + Math.min(8, Math.max(3, b * 0.18))],
            [win.x + Math.min(8, Math.max(3, b * 0.18)), win.y + win.h],
            [win.x, win.y + win.h],
          ],
          seed + 'g',
          0.4,
        )}
        fill={C.ink}
        opacity={0.22}
      />
      {kind === 'video' && (
        <g filter="url(#sh1)">
          <path d={roughCircle(badge.x, badge.y, r, seed + 'b', Math.min(0.6, r * 0.02))} fill={C.red} />
          <path
            d={roughPoly(
              [
                [badge.x - r * 0.3, badge.y - r * 0.46],
                [badge.x + r * 0.5, badge.y],
                [badge.x - r * 0.3, badge.y + r * 0.46],
              ],
              seed + 'p',
              Math.min(0.5, r * 0.015),
              Math.max(8, r * 0.4),
            )}
            fill={C.white}
          />
        </g>
      )}
    </g>
  );
};
