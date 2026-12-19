import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {ease, kf, tw, useT} from '../../engine/stop';
import {ThumbHand} from '../../episode/ThumbHand';

/** 0.0–2.32 원리는 생각보다 단순합니다: 키패드와 엄지 하나뿐. 아래에서 손이 들어와 한 번 톡. */
export const Scene01: React.FC = () => {
  const {t} = useT();
  const slide = tw(t, 0.0, 0.6, 420, 0, ease.o);
  const press = kf(t, [[0.7, 0], [0.92, 1], [1.4, 1], [1.62, 0.2]], ease.o);
  const s = tw(t, 0, 2.32, 1, 1.05, ease.lin);
  return (
    <Stage cam={{x: 1000, y: 520, s}} bg="cream">
      <Cut x={1000} y={470 + slide} z={0} j={0.3} seed="b201">
        <ThumbHand pressKey="5" press={press} h={760} phone={{filled: t > 1.0 ? 1 : 0}} />
      </Cut>
    </Stage>
  );
};
