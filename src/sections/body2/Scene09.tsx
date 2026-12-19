import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {ease, kf, prog, useT} from '../../engine/stop';
import {LockPhone} from '../../episode/LockPhone';
import {Person, reach} from '../../shared/characters/Person';
import {blinking, CAST, FACE} from '../../shared/characters/presets';
import {C} from '../../tokens';
import {EXTRA_LOOKS, Subway} from './common';

const MAN: [number, number] = [960, 880];
const MS = 1.75;
const STRAP: [number, number] = [1160, 360];

/** 27.23–29.31 그렇다면 지하철에서 휴대폰을 여는: 객차가 흔들리는 가운데 한 손으로 손잡이를 잡고 폰을 여는 사람. 천천히 폰 쪽으로. */
export const Scene09: React.FC = () => {
  const {t, idx} = useT();
  const g = prog(t, 27.23, 29.31, ease.io);
  const sway = Math.sin(t * 3.1);
  const cam = {x: 960 - 110 * g, y: 540 + 70 * g, s: 1 + 0.45 * g, r: 0.7 * sway};
  const hr = reach(CAST.man, 'R', [(STRAP[0] - MAN[0]) / MS, (STRAP[1] - MAN[1]) / MS + 28]);
  const hl = reach(CAST.man, 'L', [-62, -158]);
  const lean = sway * 1.5;
  const px = MAN[0] - 62 * MS - 4 + lean * 2;
  const py = MAN[1] - 158 * MS - 55;
  const tap = Math.floor(t * 4) % 2 === 0;
  return (
    <Stage bg="cream" cam={cam} bgRect={[-500, -300, 2920, 1700]}>
      <Subway t={t} />
      {/* 손잡이 */}
      <Cut x={STRAP[0]} y={0} z={1} j={0.5} seed="b210strap">
        <line x1={0} y1={205} x2={0} y2={STRAP[1] - 36} stroke={C.kraftDark} strokeWidth={10} strokeLinecap="round" />
        <circle cx={0} cy={STRAP[1]} r={36} fill="none" stroke={C.kraftDark} strokeWidth={12} />
      </Cut>
      {/* 앉은 사람 */}
      <Cut x={300} y={880} s={1.6} z={1} j={0.4} seed="b210s1">
        <Person uid="b210x1" look={EXTRA_LOOKS[1]} {...FACE.neutral} blink={blinking(idx, 2)} />
      </Cut>
      <Cut x={1640} y={880} s={1.6} z={1} j={0.4} seed="b210s2">
        <Person uid="b210x2" look={EXTRA_LOOKS[3]} {...FACE.neutral} blink={blinking(idx, 4)} />
      </Cut>
      <Cut x={MAN[0]} y={MAN[1]} s={MS} r={lean * 0.4} z={2} j={0.5} seed="b210m">
        <Person uid="b210man" look={CAST.man} {...FACE.neutral} gaze={[-0.3, 0.8]} {...hr} {...hl} handR="fist" blink={blinking(idx, 1)} lean={lean} />
      </Cut>
      <Cut x={px} y={py} r={-8} z={2} j={0.5} seed="b210ph">
        <LockPhone h={190} pressed={tap ? '5' : null} press={tap ? 1 : 0} filled={Math.min(6, Math.floor((t - 27.4) * 2.2))} />
      </Cut>
    </Stage>
  );
};
