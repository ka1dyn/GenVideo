import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughRect} from '../../engine/rough';
import {tw, useT, ease} from '../../engine/stop';
import {CAST, FACE, POSE, blinking} from '../../shared/characters/presets';
import {Person} from '../../shared/characters/Person';
import {C} from '../../tokens';
import {CourtBuilding} from './parts';

/** 09 이상하지 않나요?: 빈 계단에 혼자 선 사람이 고개를 갸웃하고 카메라가 물러난다 */
export const Scene09: React.FC = () => {
  const {t, idx} = useT();
  const s = tw(t, 28.15, 30.16, 1.3, 1.0, ease.io);
  const cy = tw(t, 28.15, 30.16, 470, 540, ease.io);
  const tilt = tw(t, 28.5, 29.0, 0, 9, ease.o);
  return (
    <Stage bg="sky" bgRect={[-800, -500, 3600, 2100]} cam={{x: 960, y: cy, s}}>
      <Cut x={960} y={560} s={1.5} z={1} j={0.2} seed="court09">
        <CourtBuilding seed="c9" />
      </Cut>
      {[0, 1, 2, 3].map((i) => (
        <Cut key={i} x={960} y={575 + i * 62} z={1} j={0.2} seed={'st' + i}>
          <path d={roughRect(-(420 + i * 150), 0, 840 + i * 300, 62, 3, 'stp' + i, 1.5)} fill={i % 2 ? C.grayLight : C.paper} />
        </Cut>
      ))}
      <Cut x={960} y={1300} z={0} j={0.2} seed="gr">
        <rect x={-2000} y={-480} width={4000} height={1400} fill={C.gray} />
      </Cut>
      <Cut x={960} y={684} s={0.62} seed="wom09">
        <Person
          uid="intro-wom09"
          look={CAST.woman}
          {...POSE.think}
          {...FACE.thinking}
          headTilt={tilt}
          blink={blinking(idx, 8)}
          gaze={[-0.5, -0.8]}
        />
      </Cut>
    </Stage>
  );
};
