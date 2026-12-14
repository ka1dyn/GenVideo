import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {useT, drop, prog, tw, arc, ease, kf} from '../../engine/stop';
import {AiModel, aiReach, aiHandAt} from '../../episode/AiModel';
import {DontKnowBubble} from '../../episode/DontKnowBubble';

const AX = 640;
const AY = 1090;
const S = 1.5;
const BS = 1.1;
const SPOT: [number, number] = [1047, 460]; // 말풍선이 얼굴 옆에 떠 있는 자리 (꼬리가 입 쪽)
const MEET: [number, number] = [960, 650]; // 손이 말풍선을 잡는 자리

/** 22.2–24.1 얼굴 옆의 "몰라요" 말풍선을 AI 모델이 잡아 구겨서 던져 버린다 (말을 삼킨다) */
export const Scene06: React.FC = () => {
  const {t} = useT();
  const target: [number, number] = [(MEET[0] - AX) / S + 6, (MEET[1] - AY) / S];
  const reach = aiReach('R', target, 1);
  const rest = {armR: 14, elbowR: 16};
  const g = tw(t, 22.85, 23.2, 0, 1, ease.io);
  const throwP = prog(t, 23.6, 23.85, ease.i);
  const ra = reach.armR ?? 0;
  const re = reach.elbowR ?? 0;
  const pose = {
    armR: t >= 23.6 ? ra + (150 - ra) * throwP : rest.armR + (ra - rest.armR) * g,
    elbowR: t >= 23.6 ? re + (-10 - re) * throwP : rest.elbowR + (re - rest.elbowR) * g,
  };
  const palm = aiHandAt('R', {armR: ra, elbowR: re});
  const handW: [number, number] = t >= 23.6 ? (() => {
    const p = aiHandAt('R', pose);
    return [AX + S * p[0], AY + S * p[1]] as [number, number];
  })() : [AX + S * palm[0], AY + S * palm[1]];
  const state = t < 23.2 ? 'flat' : t < 23.4 ? 'half' : 'ball';
  const d = drop(t, 22.25, 0.25, -60);
  // 말풍선 중심: 얼굴 옆 -> 손 쪽으로 내려와 잡힘
  const heldC: [number, number] = [handW[0] - 20 * BS, handW[1] - 96 * BS];
  const slide = tw(t, 22.95, 23.2, 0, 1, ease.io);
  let c: [number, number] = [SPOT[0] + (heldC[0] - SPOT[0]) * slide, SPOT[1] + (heldC[1] - SPOT[1]) * slide + d.dy];
  if (state === 'half') c = [handW[0] - 10, handW[1] - 55];
  if (state === 'ball') c = handW;
  let rot = 0;
  if (t >= 23.7) {
    const u = prog(t, 23.7, 24.1, ease.o);
    const [bx, by] = arc(u, handW[0], handW[1], 1950, 160, 140);
    c = [bx, by];
    rot = u * 420;
  }
  return (
    <Stage>
      <g transform={`translate(${AX} ${AY}) scale(${S})`}>
        <AiModel {...pose} gaze={[0.3, 0]} blink={Math.floor(t * 6) % 11 === 4} />
      </g>
      <Cut x={c[0]} y={c[1]} r={rot} s={BS * (state === 'flat' && t < 22.5 ? d.s : 1)} z={t >= 23.7 ? 4 : state === 'flat' ? d.z : 3} seed="dkb" j={0.6}>
        <DontKnowBubble state={state} />
      </Cut>
    </Stage>
  );
};
