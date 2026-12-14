import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {drop, kf, tw, useT, ease} from '../../engine/stop';
import {CAST, FACE, POSE, blinking} from '../../shared/characters/presets';
import {Person} from '../../shared/characters/Person';
import {AnswerSheet} from '../../episode/AnswerSheet';

/** 02 그럴듯한 답: 번듯한 답을 보고 읽어 내려가다가 그대로 믿고 좋아한다 */
export const Scene02: React.FC = () => {
  const {t, idx} = useT();
  const d = drop(t, 3.35, 0.3, -90, 2);
  const scan = t > 3.7 && t < 4.7 ? kf(t, [[3.7, -0.2], [4.0, 0.7], [4.2, -0.2], [4.5, 0.7]], ease.lin) : 0.2;
  const nod = kf(t, [[4.7, 0], [4.9, 14], [5.15, 0]]);
  const believe = tw(t, 5.1, 5.4, 0, 1, ease.o);
  const happy = t > 4.9;
  return (
    <Stage bg="sky">
      <Cut x={1330} y={450 + d.dy} s={0.95 * d.s} r={3} z={d.z} o={d.o} seed="ans02">
        <AnswerSheet seed="a02" />
      </Cut>
      <Cut x={640} y={1190 + nod} s={1.75} seed="man02">
        <Person
          uid="intro-man02"
          look={CAST.man}
          {...POSE.idle}
          {...(believe > 0 ? {armR: 120 + 20 * believe, elbowR: -30, handR: 'fist' as const} : {})}
          {...(happy ? FACE.happy : FACE.smile)}
          eyes={happy ? 'happy' : 'open'}
          gaze={[0.9, scan]}
          blink={blinking(idx, 1)}
          headTilt={happy ? 5 : 0}
        />
      </Cut>
    </Stage>
  );
};
