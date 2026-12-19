import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {arc, ease, kf, tw, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {Astra, astraPoint} from '../../episode/Astra';
import {ClickChip, ClickPile, clickPileTop} from '../../episode/ClickChip';
import type {PinKey} from '../../episode/LockPhone';
import {ThumbHand, thumbTip} from '../../episode/ThumbHand';

/**
 * ★ 22.41–31.4 엄지를 보는 줄 알았던 AI는 눈을 감고 귀로 딸깍 소리를 받고 있었다.
 * 22.4–25.3 엄지에 시선 점선 → 25.3–25.9 카메라가 물러나고 눈이 감기고 귀가 열림 → 이후 누를 때마다 딸깍 조각이 귀로 들어가 배 주머니에 쌓인다.
 */
const P = {x: 640, y: 450};
const PH = 640;
const A = {x: 1380, y: 450};
const AS = 500;

// 누름: [시각, 키, 딸깍 조각이 나오는가]
const PRESSES: [number, PinKey, boolean][] = [
  [22.8, '4', false],
  [23.5, '1', false],
  [24.2, '9', false],
  [24.9, '6', false],
  [25.6, '8', false],
  ...(['3', '7', '2', '0', '5', '8', '1', '6', '9', '4'] as PinKey[]).map(
    (k, i) => [26.0 + 0.5 * i, k, true] as [number, PinKey, boolean],
  ),
];
const BIG = 5; // 28.5 "딸깍"

const FLY1 = 0.42; // 키 → 귀
const FLY2 = 0.25; // 귀 → 주머니

export const Scene06: React.FC = () => {
  const {t} = useT();

  // 엄지: 가장 가까운 누름의 키, 누름 정도
  let key: PinKey = '5';
  for (const [T, k] of PRESSES) if (t >= T - 0.16) key = k;
  let press = 0;
  for (const [T] of PRESSES) {
    const v = t < T ? tw(t, T - 0.16, T, 0, 1, ease.o) : tw(t, T, T + 0.2, 1, 0, ease.io);
    press = Math.max(press, v);
  }

  const seeing = t < 25.72; // 시선이 엄지에 있는 동안 (눈 뜸, 귀 닫힘)
  const reveal = tw(t, 25.72, 25.95, 0, 1, ease.o);

  // 카메라
  const cam = {
    x: kf(t, [[22.41, 940], [25.5, 900], [26.05, 1000], [27.2, 1010]]),
    y: kf(t, [[22.41, 470], [25.5, 450], [26.05, 500], [27.2, 500]]),
    s: kf(t, [[22.41, 1.12], [25.5, 1.5], [26.05, 0.95], [27.2, 1.08]]),
  };

  const tipW: [number, number] = [P.x + thumbTip(key, PH, Math.max(press, 0.0))[0], P.y + thumbTip(key, PH, Math.max(press, 0.0))[1]];
  const lean = seeing ? tw(t, 22.41, 22.9, 0.35, 0.8) : 0;
  const lookRel: [number, number] | undefined = seeing ? [tipW[0] - A.x, tipW[1] - A.y] : undefined;
  const nod = kf(t, [[29.6, 0], [29.95, 0.7], [30.35, 0], [30.75, 0.7], [31.15, 0]]);
  const pose = {size: AS, look: lookRel, lean, nod};
  const eye = astraPoint('eye', pose);
  const eyeW: [number, number] = [A.x + eye[0], A.y + eye[1]];

  const lid = t < 25.78 ? 1.12 : 0;
  const ear = tw(t, 25.78, 26.0, 0, 1, ease.back);

  // 시선 점선: 눈에서 엄지로, 걷히는 동안 눈 쪽으로 감긴다
  const lineP = 1 - tw(t, 25.3, 25.7, 0, 1, ease.i);
  const lineEnd: [number, number] = [eyeW[0] + (tipW[0] - eyeW[0]) * lineP, eyeW[1] + (tipW[1] - eyeW[1]) * lineP];

  // 딸깍 조각 비행
  const earPt = astraPoint('earL', {size: AS, ear: 1});
  const earW: [number, number] = [A.x + earPt[0], A.y + earPt[1]];
  const pk = astraPoint('pocket', {size: AS});
  const pocketW: [number, number] = [A.x + pk[0], A.y + pk[1]];

  const chips = PRESSES.filter(([, , c]) => c);
  let count = 0;
  const flying: React.ReactNode[] = [];
  chips.forEach(([T, k], i) => {
    const start = T + 0.04;
    const t1 = start + FLY1;
    const t2 = t1 + FLY2;
    const big = i === BIG;
    if (t >= t2) {
      count++;
      return;
    }
    if (t < start) return;
    const from: [number, number] = [P.x + thumbTip(k, PH, 1)[0], P.y + thumbTip(k, PH, 1)[1] - 10];
    const dest = clickPileTop(i + 1);
    if (t < t1) {
      const u = (t - start) / FLY1;
      const [x, y] = arc(ease.o(u), from[0], from[1], earW[0] - 20, earW[1], 120);
      const sc = (big ? 4 : 2.5) * (0.7 + 0.3 * Math.min(1, u * 3)) * (1 - 0.12 * u);
      flying.push(
        <Cut key={i} x={x} y={y} r={-18 + u * 40 + i * 7} s={sc} z={3} j={0.5} seed={'fc' + i}>
          <ClickChip seed={'cc' + i} open={tw(t, start, start + 0.12, 0.2, 1, ease.o)} />
        </Cut>,
      );
    } else {
      const u = (t - t1) / FLY2;
      const [x, y] = arc(ease.i(u), earW[0] - 20, earW[1], pocketW[0] + dest[0], pocketW[1] + dest[1] - 14, -30);
      flying.push(
        <Cut key={i} x={x} y={y} r={20 + u * 30} s={2} z={3} j={0.5} seed={'fc' + i}>
          <ClickChip seed={'cc' + i} open={0.7} waves={false} />
        </Cut>,
      );
    }
  });

  return (
    <Stage bg="kraft" bgRect={[-400, -300, 2800, 1700]} cam={cam}>
      {/* 엄지로 누르는 손 (화면은 다른 손이 가렸다) */}
      <Cut x={P.x} y={P.y} z={2} j={0.4} seed="s6-hand">
        <ThumbHand pressKey={key} press={press} h={PH} sleeve={C.navy} phone={{cover: 1}} />
      </Cut>

      {/* AI */}
      <Cut x={A.x} y={A.y} z={2} j={1} seed="s6-astra">
        <Astra {...pose} lid={lid} ear={ear} stash={<ClickPile count={count} seed="s6p" />} />
      </Cut>

      {/* 시선 점선 */}
      {lineP > 0.02 && (
        <g>
          <line x1={eyeW[0]} y1={eyeW[1]} x2={lineEnd[0]} y2={lineEnd[1]} stroke={C.red} strokeWidth={6} strokeDasharray="16 14" strokeLinecap="round" />
          <circle cx={lineEnd[0]} cy={lineEnd[1]} r={11} fill={C.red} />
        </g>
      )}

      {flying}
    </Stage>
  );
};
