import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {kf, tw, useT, ease} from '../../engine/stop';
import {CAST, FACE, POSE, blinking, talking} from '../../shared/characters/presets';
import {Person} from '../../shared/characters/Person';
import {AiModel, aiReach} from '../../episode/AiModel';
import {AnswerSheet} from '../../episode/AnswerSheet';
import {DeskFront, LaptopBack} from './parts';

/** 01 질문: 노트북에 질문을 치는 사람과 답 종이를 내미는 AI */
export const Scene01: React.FC = () => {
  const {t, idx} = useT();
  const typing = t > 1.3 && t < 2.9;
  const flip = Math.floor(idx / 2) % 2;
  const give = tw(t, 2.0, 2.5, 0, 1, ease.o);
  const aiArm = aiReach('L', [-170 - 40 * give, -130 + 10 * give], 1);
  const aiIn = tw(t, 0.3, 0.7, 40, 0, ease.o);
  return (
    <Stage bg="cream">
      <Cut x={790} y={800 + tw(t, 0, 0.3, 30, 0, ease.o)} s={1.35} seed="man">
        <Person
          uid="intro-man"
          look={CAST.man}
          {...POSE.hold}
          {...FACE.smile}
          sit
          armL={14}
          armR={14}
          elbowL={flip && typing ? 96 : 104}
          elbowR={!flip && typing ? 96 : 104}
          mouth={t > 1.3 && t < 3.3 ? talking(idx, true) : 'smile'}
          gaze={[0.3, 0.4]}
          blink={blinking(idx, 1)}
        />
      </Cut>
      <Cut x={790} y={800} s={1.3} z={2} j={0.4} seed="lap">
        <LaptopBack />
      </Cut>
      <Cut x={1480} y={810 + aiIn} s={1.3} seed="ai">
        <AiModel
          seed="ai01"
          {...(give > 0 ? aiArm : {})}
          blink={blinking(idx, 3)}
          headTilt={give > 0 ? -4 : 0}
          holdL={give > 0.3 ? <g transform="translate(-60,-60) scale(0.34)"><AnswerSheet seed="a01" /></g> : undefined}
        />
      </Cut>
      <DeskFront y={800} />
    </Stage>
  );
};
