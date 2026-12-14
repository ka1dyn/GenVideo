import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughPoly, roughRect} from '../../engine/rough';
import {drop, ease, kf, pop, useT} from '../../engine/stop';
import {BigHand} from '../../episode/BigHand';
import {DontKnowBubble} from '../../episode/DontKnowBubble';
import {C} from '../../tokens';

/**
 * 03 (6.7-9.4): "몰라요" 카드 세 장이 놓이고, 코치의 손이 도장을 하나씩 쾅 찍는다. 반복 훈련.
 * 팔은 늘 위쪽 화면 밖에서 내려온다.
 */
const S = 1.05;
const SLOTS = [
  {x: 520, t0: 6.72, hit: 7.15},
  {x: 960, t0: 7.4, hit: 7.85},
  {x: 1400, t0: 8.1, hit: 8.55},
];
const BY = 560;
/** 별이 찍히는 자리: 말풍선의 오른쪽 위 모서리 (글자를 가리지 않게) */
const SX = 185;
const SY = -115;
const STAR = (() => {
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const a = (-90 + i * 36) * (Math.PI / 180);
    const r = i % 2 === 0 ? 50 : 22;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return roughPoly(pts, 'star', 1);
})();

const Stamp: React.FC = () => (
  <g>
    <path d={roughRect(-14, 4, 28, 70, 8, 'stamph', 1)} fill={C.mustardDark} stroke={C.ink2} strokeWidth={2.5} />
    <path d={roughRect(-52, 70, 104, 30, 6, 'stampb', 1)} fill={C.brass} stroke={C.brassDark} strokeWidth={3} />
  </g>
);

export const Scene03: React.FC = () => {
  const {t} = useT();
  const hits = SLOTS.map((p) => p.hit);
  // 손: 다음 칸 위로 옮겨 가 내리찍고 다시 든다
  const hx = kf(t, [[6.72, SLOTS[0].x + SX], [7.0, SLOTS[0].x + SX], ...SLOTS.flatMap((p, i) => (i === 0 ? [] : [[p.hit - 0.4, SLOTS[i - 1].x + SX] as [number, number], [p.hit - 0.18, p.x + SX] as [number, number]])), [8.55, SLOTS[2].x + SX]], ease.io);
  const hy = kf(
    t,
    [
      [6.72, 210],
      ...hits.flatMap((h) => [[h - 0.2, 210], [h, 350], [h + 0.14, 210]] as [number, number][]),
    ],
    ease.i,
  );
  const hand = {seed: 'coach', pose: 'pinch' as const, side: 'right' as const, r: 180, sleeve: C.mustard, sleeveDark: C.mustardDark};
  return (
    <Stage bg="sky">
      {SLOTS.map((p, i) => {
        const d = drop(t, p.t0, 0.25, -80);
        const imp = t > p.hit && t < p.hit + 0.16 ? Math.sin((t - p.hit) * 70) * 3 : 0;
        return (
          d.o > 0 && (
            <g key={i}>
              <Cut x={p.x + imp} y={BY + d.dy} s={S * d.s} z={d.z} j={0.8} seed={`cb${i}`}>
                <DontKnowBubble state="flat" tail="left" />
              </Cut>
              {t >= p.hit && (
                <Cut x={p.x + SX} y={BY + SY} s={pop(t, p.hit) * 1.3} r={-12} z={3} j={0.7} seed={`st${i}`}>
                  <path d={STAR} fill={C.yellow} stroke={C.brassDark} strokeWidth={3} />
                </Cut>
              )}
            </g>
          )
        );
      })}
      <Cut x={hx} y={hy} z={3} j={1} seed="coach">
        <BigHand {...hand} part="back" />
      </Cut>
      <Cut x={hx} y={hy} z={2} j={0.6} seed="stampc">
        <Stamp />
      </Cut>
      <Cut x={hx} y={hy} z={0} j={1} seed="coach">
        <BigHand {...hand} part="front" />
      </Cut>
    </Stage>
  );
};
