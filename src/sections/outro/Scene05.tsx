import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {useT, kf, tw} from '../../engine/stop';
import {Person} from '../../shared/characters/Person';
import {CAST, FACE, POSE, blinking} from '../../shared/characters/presets';
import {Slabs, Box, Sign, Plank, GROUND, PLANK_X, MAN_X} from './World';

/** 다시 보기: 표지판이 흔들려 기울고, 우리가 고개를 돌려 등 뒤의 돌길을 돌아본다. 끝까지 거기 머문다. */
export const Scene05: React.FC = () => {
  const {t, idx} = useT();
  const cam = {x: 1380, y: 535, s: 1.75};
  const turn = tw(t, 25.5, 26.2, 0, -1);
  const tilt = kf(t, [[26.2, 0], [26.5, -6], [26.8, -3], [27.3, -11], [27.8, -9]]);
  return (
    <Stage bg="dark" bgRect={[-400, -300, 3000, 1700]} cam={cam}>
      <Slabs />
      <Plank kind="thumb" cx={PLANK_X[0]} t0={-1} />
      <Plank kind="pen" cx={PLANK_X[1]} t0={-1} />
      <Plank kind="strip" cx={PLANK_X[2]} t0={-1} />
      <Box />
      <Cut x={MAN_X} y={GROUND + 14} s={1.25} z={2} j={0.8} seed="o5man">
        <Person
          uid="outro-man"
          look={CAST.man}
          {...(t > 25.9 ? POSE.think : POSE.hips)}
          {...FACE.thinking}
          turn={turn}
          gaze={[turn, 0.35 * -turn]}
          blink={blinking(idx, 2)}
        />
      </Cut>
      <Sign tilt={tilt} />
    </Stage>
  );
};
