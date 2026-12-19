import React from 'react';
import {Stage} from '../../engine/paper';
import {ease, tw, useT} from '../../engine/stop';
import {Cut} from '../../engine/paper';
import type {PinKey} from '../../episode/LockPhone';
import {ThumbHand} from '../../episode/ThumbHand';

const KEYS: PinKey[] = ['3', '7', '1', '9', '4', '6', '2', '8'];
const T0 = 3.75;
const PERIOD = 0.56;

/** 03 휴대폰 클로즈업: 다른 손이 화면을 덮고 엄지만 계속 누른다 */
export const Scene03: React.FC = () => {
  const {t} = useT();
  const n = Math.max(0, Math.floor((t - T0) / PERIOD));
  const u = t < T0 ? 1 : ((t - T0) % PERIOD) / PERIOD;
  const press = u < 0.55 ? Math.sin((u / 0.55) * Math.PI * 0.5) : Math.max(0, 1 - (u - 0.55) / 0.3);
  const key = KEYS[n % KEYS.length];
  const filled = Math.min(6, t < T0 ? 0 : n + (u > 0.5 ? 1 : 0));
  const cover = tw(t, 4.5, 5.15, 0, 1, ease.o);
  const drift = t > 6.3 ? Math.sin((t - 6.3) * 2.2) * 3 : 0;
  return (
    <Stage bg="sky" cam={{x: 990 + tw(t, 3.85, 7.45, 0, 20), y: 500, s: tw(t, 3.85, 7.45, 1, 1.12)}}>
      <Cut x={1010} y={500 + drift} z={3} j={0.5} seed="th3">
        <ThumbHand h={640} pressKey={key} press={press} cover={cover} sleeve={undefined} phone={{filled, seed: 'in3'}} seed="in3" />
      </Cut>
    </Stage>
  );
};
