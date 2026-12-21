import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {roughRect} from '../../engine/rough';
import {ease, kf, on, prog, tw, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {clipBadge} from '../../episode/Clip';
import {PenHand} from '../../episode/PenHand';
import {CLIP, TIP_Y, WIN, dipAt, leanAt} from './pen';

// 03 (15.0–24.59): 손글씨 실험의 준비. 종이는 틀 밖에 두고, 검은 종이가 틀 밖을 덮어 손과 펜 윗부분만 남긴다.
// 종이에는 어느 순간에도 글자를 쓰지 않는다(글자는 04에서 처음 드러난다).

const WX0 = CLIP.x + WIN.x; // 영상 창 (세계 좌표)
const WX1 = WX0 + WIN.w;
const WY0 = CLIP.y + WIN.y;
const WY1 = WY0 + WIN.h;
const PAPER = {x: 960, y: TIP_Y - 20, w: 1040, h: 380};
const BADGE = clipBadge(CLIP.w, CLIP.ratio);
const EXT = {x0: -700, x1: 2700, y0: -400, y1: 1600};

/** 검은 종이 한 장: 창 바깥을 덮는다 */
const Mask: React.FC<{x: number; y: number; w: number; h: number; dx: number; dy: number; seed: string}> = ({x, y, w, h, dx, dy, seed}) => (
  <Cut x={dx} y={dy} z={3} j={0.4} seed={seed}>
    <path d={roughRect(x, y, w, h, 4, seed, 1.2)} fill={C.night} />
  </Cut>
);

export const Scene03: React.FC = () => {
  const {t} = useT();
  const tipX = kf(t, [[15, 470], [24.59, 537]], ease.lin);
  const cam = {
    x: 960,
    y: tw(t, 21.9, 24.3, 700, 500, ease.io),
    s: kf(t, [[15, 0.68], [21.9, 0.71], [24.3, 1]], ease.io),
  };

  // 검은 종이: 아래(종이와 펜 끝) → 양옆 → 위 순서로 밀려 든다
  const pb = 1 - prog(t, 20.0, 20.45, ease.o);
  const pl = 1 - prog(t, 20.5, 20.95, ease.o);
  const pr = 1 - prog(t, 20.7, 21.15, ease.o);
  const pt = 1 - prog(t, 21.15, 21.55, ease.o);
  const w = EXT.x1 - EXT.x0;
  const hh = EXT.y1 - EXT.y0;

  // 촬영 틀 모서리 (빨간 마커)
  const bp = prog(t, 18.5, 19.1, ease.o);
  const arm = 110;
  const corner = (cx: number, cy: number, sx: number, sy: number) => `M ${cx + sx * arm} ${cy} L ${cx} ${cy} L ${cx} ${cy + sy * arm}`;

  // 빨간 점: 찍는 중 (깜빡)
  const rec = t > 22.2 && Math.floor((t - 22.2) / 0.4) % 2 === 0;

  return (
    <Stage bg="kraft" bgRect={[-900, -500, 3800, 2600]} cam={cam}>
      {/* 종이: 틀 아래에 놓여 있다 (줄만 있고 글자는 없다) */}
      <Cut x={PAPER.x} y={PAPER.y} r={0.8} z={1} j={0.4} seed="b3p3">
        <path d={roughRect(-PAPER.w / 2, -PAPER.h / 2, PAPER.w, PAPER.h, 6, 'b3p3p', 1.2)} fill={C.white} />
        {[-130, -60, 10, 80, 150].map((y, i) => (
          <line key={i} x1={-PAPER.w / 2 + 30} x2={PAPER.w / 2 - 30} y1={y} y2={y} stroke={C.blueLight} strokeWidth={3} />
        ))}
      </Cut>

      {/* 쓰는 손 */}
      <Cut x={tipX} y={TIP_Y} z={2} j={0.6} seed="b3hand3">
        <PenHand dip={dipAt(t)} lean={leanAt(t)} seed="b3ph3" />
      </Cut>

      {/* 검은 종이 네 장 */}
      <Mask x={EXT.x0} y={WY1} w={w} h={EXT.y1 - WY1} dx={0} dy={pb * 700} seed="b3mb" />
      <Mask x={EXT.x0} y={EXT.y0} w={WX0 - EXT.x0} h={hh} dx={-pl * 1300} dy={0} seed="b3ml" />
      <Mask x={WX1} y={EXT.y0} w={EXT.x1 - WX1} h={hh} dx={pr * 1300} dy={0} seed="b3mr" />
      <Mask x={EXT.x0} y={EXT.y0} w={w} h={WY0 - EXT.y0} dx={0} dy={-pt * 800} seed="b3mt" />

      {/* 촬영 틀 모서리 */}
      <Stroke d={corner(WX0, WY0, 1, 1)} color={C.red} w={10} p={bp} />
      <Stroke d={corner(WX1, WY0, -1, 1)} color={C.red} w={10} p={bp} />
      <Stroke d={corner(WX0, WY1, 1, -1)} color={C.red} w={10} p={bp} />
      <Stroke d={corner(WX1, WY1, -1, -1)} color={C.red} w={10} p={bp} />

      {/* 찍는 중 */}
      {on(t, 22.2) && rec && (
        <Cut x={CLIP.x + BADGE.x} y={CLIP.y + BADGE.y} z={0} j={0.4} seed="b3rec">
          <circle r={BADGE.r} fill={C.red} />
        </Cut>
      )}
    </Stage>
  );
};
