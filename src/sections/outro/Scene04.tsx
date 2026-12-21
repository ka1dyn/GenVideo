import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {useT, kf, drop} from '../../engine/stop';
import {Person} from '../../shared/characters/Person';
import {CAST, FACE, POSE, blinking} from '../../shared/characters/presets';
import {Slabs, Box, Sign, Plank, GROUND, PLANK_X, MAN_X} from './World';

/** 믿음: 우리가 섬 끝에 앉아 느긋하다. 그가 '눈에 사선' 표지판을 꽂으면 안전하다고 믿는다. 등 뒤의 돌길은 그대로 있다. */
export const Scene04: React.FC = () => {
  const {t, idx} = useT();
  const cam = {x: 1450, y: 540, s: 1.35};
  const sg = drop(t, 21.4, 0.3, -260, 2);
  const happy = t > 23.2;
  return (
    <Stage bg="dark" bgRect={[-400, -300, 3000, 1700]} cam={cam}>
      <Slabs />
      <Plank kind="thumb" cx={PLANK_X[0]} t0={-1} />
      <Plank kind="pen" cx={PLANK_X[1]} t0={-1} />
      <Plank kind="strip" cx={PLANK_X[2]} t0={-1} />
      <Box />
      <Cut x={MAN_X} y={GROUND + 14} s={1.25} z={2} j={0.8} seed="o4man">
        <Person
          uid="outro-man"
          look={CAST.man}
          {...POSE.hips}
          lean={-3}
          {...(happy ? FACE.pleased : FACE.smug)}
          blink={blinking(idx, 2)}
          gaze={[0.8, 0]}
        />
      </Cut>
      <Sign dy={sg.dy} o={sg.o} z={sg.z} s={sg.s} />
    </Stage>
  );
};
