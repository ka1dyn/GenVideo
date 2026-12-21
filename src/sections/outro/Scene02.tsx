import React from 'react';
import {Stage, Cut, Stroke} from '../../engine/paper';
import {markerLoop} from '../../engine/rough';
import {useT, tw, kf, drop, prog, ease} from '../../engine/stop';
import {blinking} from '../../shared/characters/presets';
import {Astra} from '../../episode/Astra';
import {C} from '../../tokens';
import {Slabs, Box, GROUND, ASTRA_X, BOX_X} from './World';

/** 공통점: AI는 틈 건너편의 밀봉된 정답 상자를 보지만 상자는 끝까지 닫혀 있다. */
export const Scene02: React.FC = () => {
  const {t, idx} = useT();
  const cam = {x: tw(t, 4.7, 13.2, 980, 1060), y: 500, s: tw(t, 4.7, 13.2, 1, 1.1)};
  const a = drop(t, 4.75, 0.3, -90, 2);
  const b = drop(t, 5.0, 0.3, -90, 2);
  const gaze: [number, number] = [kf(t, [[4.7, 0.9], [11.0, 1], [11.6, 0.6]]), kf(t, [[4.7, 0], [10.8, -0.1], [11.6, 0.75]])];
  const lid = kf(t, [[9.6, 0], [9.75, -7], [9.9, 0], [10.0, -5], [10.2, 0]]);
  const tag = Math.sin(t * 5) * 3 * (t > 8.8 && t < 9.8 ? 1 : 0.2);
  return (
    <Stage bg="dark" bgRect={[-400, -300, 3000, 1700]} cam={cam}>
      <Slabs />
      <g opacity={b.o}>
        <Box lid={lid} tag={tag} />
      </g>
      <Cut x={ASTRA_X} y={GROUND + 14 + a.dy} s={0.9 * a.s} z={a.z} o={a.o} j={0.8} seed="o2astra">
        <Astra seed="o2" gaze={gaze} lid={blinking(idx, 3) ? 1 : 0} />
      </Cut>
      <Stroke d={markerLoop(BOX_X - 55, GROUND - 105, 215, 175, 'o2ring')} color={C.red} w={7} p={prog(t, 6.35, 6.95, ease.io)} />
    </Stage>
  );
};
