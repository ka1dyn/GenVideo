import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {drop, ease, kf, pop, tw, useT} from '../../engine/stop';
import {Astra} from '../../episode/Astra';
import {LabMachine} from '../../episode/LabMachine';
import {LockPhone} from '../../episode/LockPhone';
import {Person, reach} from '../../shared/characters/Person';
import {blinking, FACE} from '../../shared/characters/presets';
import {C} from '../../tokens';
import {EXTRA_LOOKS, Rect} from './common';
import {MACHINE_S, MACHINE_X, MACHINE_Y} from './Scene06';

const XS = [380, 800, 1220, 1640];
const SC = [1.35, 1.65, 1.6, 1.7];
const POP = [21.9, 22.12, 22.34, 22.56];
const EYES = 23.06;

/** 21.16–24.13 그런데 이번에는 누구나 쓰는 AI 앱에: 투박한 기계가 밀려 나가고, 서로 다른 사람 넷이 AI 앱이 켜진 폰을 든다. */
export const Scene07: React.FC = () => {
  const {t, idx} = useT();
  const mt = tw(t, 21.3, 21.75, 0, 1, ease.i);
  const mx = MACHINE_X - mt * 1700;
  const mr = -mt * 14;
  const eye = tw(t, EYES, EYES + 0.12, 0.05, 1.1, ease.o);
  return (
    <Stage bg="sky" bgRect={[-300, -200, 2520, 1500]}>
      <Cut x={960} y={1010} z={1} j={0.2} seed="b208f"><Rect w={2400} h={260} fill={C.kraft} seed="b208floor" rad={2} amp={0.6} /></Cut>
      {mt < 1 && (
        <Cut x={mx} y={MACHINE_Y - 20 * mt} r={mr} s={MACHINE_S} z={2} j={0.4} seed="b208m">
          <LabMachine build={1} lamp={false} />
        </Cut>
      )}
      {EXTRA_LOOKS.map((look, i) => {
        const d = drop(t, POP[i], 0.22, -70);
        const bounce = t > EYES ? -Math.abs(Math.sin((t - EYES) * 7)) * 8 * Math.max(0, 1 - (t - EYES) / 0.9) : 0;
        const hand = reach(look, 'R', [78, -140]);
        const phoneH = 190;
        const hx = XS[i] + 78 * SC[i] * d.s;
        const hy = 840 + d.dy + bounce - 140 * SC[i] * d.s - 40;
        return (
          <g key={i}>
            <Cut x={XS[i]} y={840 + d.dy + bounce} s={SC[i] * d.s} z={d.z} o={d.o} j={0.4} seed={`b208p${i}`}>
              <Person uid={`b208e${i}`} look={look} {...(t > EYES ? FACE.smile : FACE.neutral)} {...hand} armL={9} elbowL={12} handR="fist" blink={blinking(idx, i + 1)} />
            </Cut>
            <Cut x={hx} y={hy} r={-6} s={d.s} z={d.z} o={d.o} j={0.5} seed={`b208q${i}`}>
              <LockPhone h={phoneH} keypad={false} screenColor={C.paper} seed={`b208ph${i}`}>
                <g transform={`scale(${eye < 0.2 ? 0.8 : 1 + 0.15 * (eye - 1)})`}>
                  <Astra size={240} lid={eye} seed={`b208a${i}`} />
                </g>
              </LockPhone>
            </Cut>
          </g>
        );
      })}
    </Stage>
  );
};
