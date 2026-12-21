import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {useT, kf, drop} from '../../engine/stop';
import {blinking} from '../../shared/characters/presets';
import {Astra} from '../../episode/Astra';
import {Slabs, Box, Plank, GROUND, ASTRA_X, PLANK_X} from './World';

/** 흔적: 손, 펜, 조각이 말해지는 때에 디딤돌이 하나씩 내려앉아 틈 위에 길이 된다. AI의 눈이 돌을 따라 상자까지 간다. */
export const Scene03: React.FC = () => {
  const {t, idx} = useT();
  const cam = {x: kf(t, [[13.2, 720], [14.3, 740], [16.3, 900], [17.8, 1060], [18.6, 1160], [19.05, 1370], [20.8, 1385]]), y: 585, s: 1.45};
  const gaze: [number, number] = [
    kf(t, [[13.2, 0.85], [13.7, 0.55], [14.2, 0.5], [14.6, 0.6], [16.4, 0.65], [16.8, 0.8], [18.5, 0.85], [19.0, 0.95], [20.0, 0.95], [20.5, 1]]),
    kf(t, [[13.2, 0.1], [13.7, 0.75], [14.2, 0.85], [14.6, 0.85], [16.4, 0.85], [16.8, 0.6], [18.5, 0.6], [19.0, 0.45], [20.0, 0.4], [20.5, -0.1]]),
  ];
  return (
    <Stage bg="dark" bgRect={[-400, -300, 3000, 1700]} cam={cam}>
      <Slabs />
      <Plank kind="thumb" cx={PLANK_X[0]} t0={14.25} />
      <Plank kind="pen" cx={PLANK_X[1]} t0={16.3} />
      <Plank kind="strip" cx={PLANK_X[2]} t0={18.65} />
      <Box />
      <Cut x={ASTRA_X} y={GROUND + 14} s={0.9} z={2} j={0.8} seed="o3astra">
        <Astra seed="o3" gaze={gaze} lid={blinking(idx, 5) ? 1 : 0} />
      </Cut>
    </Stage>
  );
};
