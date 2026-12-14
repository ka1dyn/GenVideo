import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {ease, prog, tw, useT} from '../../engine/stop';
import {AiModel} from '../../episode/AiModel';
import {Strip} from './Strip';

/** 01 (0.0-2.4): 당당한 AI의 입에서 매끈한 말 띠가 끝없이 나온다. 시선은 흔들리지 않는다. */
export const Scene01: React.FC = () => {
  const {t} = useT();
  const len = tw(t, 0.2, 1.4, 0, 1500, ease.o);
  const scroll = Math.max(0, t - 0.2) * 360;
  const bob = Math.sin(t * 5) * 1.5;
  return (
    <Stage>
      <Cut x={520} y={508} z={1} j={0.5} seed="s1">
        <Strip len={len} scroll={scroll} h={86} seed="strip1" />
      </Cut>
      <Cut x={520} y={850} s={1.15} z={2} j={0} seed="ai1">
        <AiModel seed="ai1" headTilt={bob} />
      </Cut>
    </Stage>
  );
};
