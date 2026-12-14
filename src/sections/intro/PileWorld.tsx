import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {drop, tw, useT, ease} from '../../engine/stop';
import {AiModel} from '../../episode/AiModel';
import {PILE_TOP, SentencePile} from '../../episode/SentencePile';
import {blinking} from '../../shared/characters/presets';
import {AI_FACE} from './Scene05';

/** 10과 11이 같이 쓰는 월드: 문장 쪽지 산 위에 선 AI. 카메라만 다르다 */
export const PILE = {x: 960, y: 1100, s: 1.5};
const AI_W = {x: PILE.x + PILE_TOP.x * PILE.s, y: PILE.y + PILE_TOP.y * PILE.s, s: 0.42};
/** 11 끝의 카메라: AI의 발이 05와 같은 화면 자리에 오도록 */
const END_S = AI_FACE.s / AI_W.s;
export const END_CAM = {
  s: END_S,
  x: AI_W.x - (AI_FACE.x - 960) / END_S,
  y: AI_W.y - (AI_FACE.y - 540) / END_S,
};

export const PileWorld: React.FC<{cam: {x: number; y: number; s: number}}> = ({cam}) => {
  const {t, idx} = useT();
  const grow = tw(t, 30.15, 31.75, 0, 1, ease.o);
  const d = drop(t, 31.75, 0.3, -120, 2);
  return (
    <Stage bg="kraft" bgRect={[-800, -500, 3600, 2200]} cam={cam}>
      <Cut x={PILE.x} y={PILE.y} s={PILE.s} z={0} j={0.2} seed="pile">
        <SentencePile grow={grow} />
      </Cut>
      {t >= 31.7 && (
        <Cut x={AI_W.x} y={AI_W.y + d.dy * AI_W.s} s={AI_W.s * d.s} z={d.z} o={d.o} seed="ai10">
          <AiModel seed="ai10" blink={blinking(idx, 9)} gaze={[0, t < 32.8 ? 0.4 : 0]} />
        </Cut>
      )}
    </Stage>
  );
};
