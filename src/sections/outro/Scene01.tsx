import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {Person} from '../../shared/characters/Person';
import {CAST, FACE, POSE} from '../../shared/characters/presets';
import {LockPhone} from '../../episode/LockPhone';
import {roughRect} from '../../engine/rough';
import {drop, ease, kf, pop, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {LOOKS} from './parts';

// 01 (0.0-2.78) 사람 많은 곳: 빽빽한 승강기 안, 한 사람의 휴대폰으로 주변 눈이 쏠린다
type Extra = {k: keyof typeof LOOKS; x: number; feet: number; s: number; t0: number; face: keyof typeof FACE; back?: boolean};
const CROWD: Extra[] = [
  {k: 'c', x: 640, feet: 960, s: 1.7, t0: 0.55, face: 'neutral', back: true},
  {k: 'e', x: 1110, feet: 960, s: 1.7, t0: 0.65, face: 'blank', back: true},
  {k: 'a', x: 1560, feet: 960, s: 1.7, t0: 0.5, face: 'neutral', back: true},
  {k: 'b', x: 150, feet: 1070, s: 2.1, t0: 0.4, face: 'neutral'},
  {k: 'd', x: 400, feet: 1090, s: 2.2, t0: 0.7, face: 'blank'},
  {k: 'f', x: 1330, feet: 1090, s: 2.2, t0: 0.8, face: 'neutral'},
  {k: 'a', x: 1800, feet: 1070, s: 2.1, t0: 0.6, face: 'blank'},
];
const MX = 900;

export const Scene01: React.FC = () => {
  const {t, idx} = useT();
  const glance = t > 1.55; // 곳에서: 눈이 한 대의 휴대폰으로
  const person = (e: Extra, i: number) => {
    const d = drop(t, e.t0, 0.27, -70, 2);
    const gx = e.x < MX ? 1 : -1;
    const gaze: [number, number] = glance ? [gx * 1, 0.7] : [gx * -0.8, -0.5];
    return (
      <Cut key={i} x={e.x} y={e.feet + d.dy} s={e.s * d.s} z={d.z} o={d.o} seed={'o1p' + i}>
        <Person
          uid={'o1c' + i}
          look={LOOKS[e.k]}
          {...POSE.idle}
          {...FACE[e.face]}
          gaze={gaze}
          turn={glance ? gx * 0.9 : -gx * 0.3}
          bob={-2 * Math.sin(idx * 0.3 + i * 1.7)}
          blink={(idx + i * 5) % 31 === 0}
        />
      </Cut>
    );
  };
  const md = drop(t, 0.3, 0.3, -90, 2);
  const mp = pop(t, 0.3);
  return (
    <Stage bg="none">
      {/* 승강기 안쪽 벽 */}
      <path d={roughRect(-20, -20, 1960, 1120, 0, 'o1wall', 1)} fill={C.grayLight} />
      <path d={roughRect(-20, -20, 1960, 90, 0, 'o1ceil', 1)} fill={C.yellowSoft} />
      <path d={roughRect(940, 70, 40, 800, 0, 'o1seam', 1)} fill={C.gray} />
      <path d={roughRect(-20, 560, 1960, 26, 3, 'o1rail', 1)} fill={C.brass} />
      <path d={roughRect(-20, 586, 1960, 8, 0, 'o1rails', 1)} fill={C.brassDark} />
      <path d={roughRect(780, 90, 360, 56, 8, 'o1lamp', 1)} fill={C.ink2} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={870 + i * 90} cy={118} r={14} fill={i === 1 ? C.yellow : C.gray} />
      ))}
      {CROWD.filter((e) => e.back).map((e, i) => person(e, i))}
      {CROWD.filter((e) => !e.back).map((e, i) => person(e, i + 10))}
      {/* 휴대폰을 든 시청자 */}
      <Cut x={MX} y={1015 + md.dy} s={2.4 * md.s * mp} z={md.z} o={md.o} seed="o1man">
        <Person
          uid="o1man"
          look={CAST.man}
          {...POSE.hold}
          {...FACE.worried}
          gaze={[0, 0.6]}
          bob={-3 * Math.sin(idx * 0.35)}
          blink={idx % 29 === 0}
          holdR={
            <g transform="translate(0 -4)">
              <LockPhone h={150} seed="o1lp" filled={2} />
            </g>
          }
        />
      </Cut>
    </Stage>
  );
};
