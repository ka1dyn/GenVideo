import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {drop, kf, tw, useT} from '../../engine/stop';
import {LabMachine} from '../../episode/LabMachine';
import {Person} from '../../shared/characters/Person';
import {blinking, FACE} from '../../shared/characters/presets';
import {LAB_LOOK, LabWall} from './common';

export const MACHINE_X = 1130;
export const MACHINE_Y = 850;
export const MACHINE_S = 1.15;

/** 17.08–21.16 이것만을 위한 AI를 따로 만들어야 했죠: 엄지 하나 넣는 투박한 기계가 부품 하나씩 붙으며 만들어진다. */
export const Scene06: React.FC = () => {
  const {t, idx} = useT();
  const build = kf(t, [[17.08, 0], [17.5, 0.12], [18.5, 0.5], [19.4, 0.82], [20.1, 1]]);
  const lamp = t > 20.2 && Math.floor(t * 3.2) % 2 === 0;
  const gear = t > 20.1 ? (t - 20.1) * 120 : 0;
  const d = drop(t, 17.08, 0.2, -50);
  // 한 부품이 붙을 때마다 팔을 한 번씩 올린다
  const hit = Math.abs(Math.sin(t * 5.2));
  const working = t < 20.1;
  const armR = working ? 50 + 60 * hit : 14;
  const sw = tw(t, 17.08, 21.16, 0, 1);
  return (
    <Stage bg="cream" cam={{x: 1010 - 20 * sw, y: 560, s: 1 + 0.05 * sw}} bgRect={[-300, -200, 2520, 1500]}>
      <LabWall />
      <Cut x={MACHINE_X} y={MACHINE_Y} s={MACHINE_S} z={1} j={0.3} seed="b207m">
        <LabMachine build={build} lamp={lamp} gear={gear} seed="b207lab" />
      </Cut>
      <Cut x={430} y={880 + d.dy} s={1.8 * d.s} z={d.z} o={d.o} j={0.4} seed="b207p">
        <Person uid="b207r" look={LAB_LOOK} {...(working ? FACE.effort : FACE.smile)} armL={8} elbowL={10} armR={armR} elbowR={-20} handR="fist" blink={blinking(idx, 3)} lean={working ? 4 : 0} />
      </Cut>
    </Stage>
  );
};
