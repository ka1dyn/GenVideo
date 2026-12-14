import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughPoly, roughRect, roughCircle} from '../../engine/rough';
import {drop, kf, tw, useT, ease, pop} from '../../engine/stop';
import {AiModel} from '../../episode/AiModel';
import {AnswerSheet} from '../../episode/AnswerSheet';
import {blinking} from '../../shared/characters/presets';
import {C} from '../../tokens';

/** 네모 바퀴 자전거 삽화: 답 종이 좌표계 (종이 한가운데 0,0) */
const Bike: React.FC<{seed: string}> = ({seed}) => (
  <g>
    <path d={roughRect(-180, -118, 360, 236, 6, seed + 'card', 1)} fill={C.cream} stroke={C.ink2} strokeWidth={4} />
    {/* 바닥 선 */}
    <path d="M-160,92 L160,92" stroke={C.gray} strokeWidth={5} strokeLinecap="round" />
    {/* 네모 바퀴 둘 */}
    {[-80, 85].map((x, i) => (
      <path key={i} d={roughRect(x - 48, 92 - 96, 96, 96, 4, seed + 'w' + i, 1)} fill={C.white} stroke={C.ink} strokeWidth={9} />
    ))}
    {/* 차체 */}
    <path d="M-80,44 L-10,-30 L85,44 M-10,-30 L-52,-34 M20,-30 L50,-62 L70,-62" fill="none" stroke={C.blueDeep} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    <path d={roughRect(-72, -46, 44, 12, 3, seed + 'seat', 0.6)} fill={C.ink} />
  </g>
);

/** 05 틀린 답을 당당하게: 크게 보이는 AI의 얼굴(11과 같은 자리), 반듯한 글줄 속 네모 바퀴 자전거 */
export const AI_FACE = {x: 1250, y: 1400, s: 2.8};
export const Scene05: React.FC = () => {
  const {t, idx} = useT();
  const aiD = tw(t, 10.0, 10.35, 160, 0, ease.o);
  const sheet = drop(t, 10.2, 0.3, -120, 2);
  const bikeIn = pop(t, 10.45);
  const lean = kf(t, [[11.0, 0], [11.3, -4], [12.0, -3]]);
  return (
    <Stage bg="blueprint">
      <Cut x={AI_FACE.x} y={AI_FACE.y + aiD} s={AI_FACE.s} seed="ai05">
        <AiModel seed="ai05" lean={lean} blink={blinking(idx, 5)} />
      </Cut>
      <Cut x={470} y={480 + sheet.dy} s={0.98 * sheet.s} r={-3} z={sheet.z} o={sheet.o} seed="ans05">
        <AnswerSheet seed="a05" />
        <Cut x={0} y={72} s={bikeIn * 1.02} z={1} j={0.4} seed="bike05">
          <Bike seed="bike" />
        </Cut>
      </Cut>
    </Stage>
  );
};
