import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughCircle} from '../../engine/rough';
import {drop, ease, kf, useT} from '../../engine/stop';
import {Person} from '../../shared/characters/Person';
import {blinking, FACE, POSE} from '../../shared/characters/presets';
import {C} from '../../tokens';
import {LAB_LOOK, LabWall, Line, Rect} from './common';

const CLOCK: [number, number] = [1000, 300];

const Flask: React.FC<{x: number; col: string; seed: string}> = ({x, col, seed}) => (
  <Cut x={x} y={0} z={1} j={0.4} seed={seed}>
    <path d="M-12 -70 L12 -70 L12 -30 L46 20 Q50 30 40 30 L-40 30 Q-50 30 -46 20 L-12 -30 Z" fill={col} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    <line x1={-14} y1={-70} x2={14} y2={-70} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
  </Cut>
);

/** 13.31–17.08 몇 년 전 연구실에서도 시도된 적: 시계 바늘이 거꾸로 돌다 서고, 화면이 물러나 연구실과 연구원이 드러난다. */
export const Scene05: React.FC = () => {
  const {t, idx} = useT();
  const spin = kf(t, [[13.31, 0], [14.6, -1260]], ease.o);
  const cs = kf(t, [[14.45, 2.4], [15.05, 1]], ease.io);
  const cam = {x: kf(t, [[14.45, 1000], [15.05, 960]], ease.io), y: kf(t, [[14.45, 330], [15.05, 540]], ease.io), s: cs};
  const d = drop(t, 14.62, 0.27, -70);
  const point = t >= 15.4;
    const pose = point
    ? {armL: 78, elbowL: 0, handL: 'point' as const, armR: 6, elbowR: 8}
    : {armL: -6, elbowL: 100, armR: -10, elbowR: 96, handL: 'fist' as const, handR: 'fist' as const};
  return (
    <Stage bg="cream" cam={cam} bgRect={[-1000, -600, 3920, 2280]}>
      <LabWall />
      {/* 시계 */}
      <Cut x={CLOCK[0]} y={CLOCK[1]} z={2} j={0.4} seed="b206clk">
        <path d={roughCircle(0, 0, 124, 'b206c', 1.6)} fill={C.white} stroke={C.ink} strokeWidth={9} />
        {Array.from({length: 12}).map((_, i) => (
          <line key={i} x1={0} y1={-98} x2={0} y2={i % 3 === 0 ? -76 : -86} stroke={C.ink} strokeWidth={i % 3 === 0 ? 8 : 5} strokeLinecap="round" transform={`rotate(${i * 30})`} />
        ))}
        <line x1={0} y1={0} x2={0} y2={-52} stroke={C.ink} strokeWidth={11} strokeLinecap="round" transform={`rotate(${spin / 12 + 120})`} />
        <line x1={0} y1={0} x2={0} y2={-88} stroke={C.red} strokeWidth={7} strokeLinecap="round" transform={`rotate(${spin})`} />
        <circle r={9} fill={C.ink} />
      </Cut>
      {/* 선반과 플라스크 */}
      <Cut x={1730} y={330} z={1} j={0.2} seed="b206shelf"><Rect w={300} h={16} fill={C.kraftDark} seed="b206sh" rad={3} amp={0.8} /></Cut>
      <g transform="translate(0 322)">
        <Flask x={1670} col={C.blueLight} seed="b206f1" />
        <Flask x={1740} col={C.yellowSoft} seed="b206f2" />
        <Flask x={1810} col={C.greenLight} seed="b206f3" />
      </g>
      {/* 작업대: 플라스크와 시험관 */}
      <Cut x={400} y={760} z={1} j={0.2} seed="b206leg1"><Rect w={26} h={240} fill={C.kraftDark} seed="b206lg1" rad={3} amp={0.8} /></Cut>
      <Cut x={650} y={760} z={1} j={0.2} seed="b206leg2"><Rect w={26} h={240} fill={C.kraftDark} seed="b206lg2" rad={3} amp={0.8} /></Cut>
      <Cut x={430} y={640} z={2} j={0.2} seed="b206bench"><Rect w={560} h={30} fill={C.kraft} seed="b206bn" rad={4} amp={0.9} /></Cut>
      <g transform="translate(0 592)">
        <Flask x={320} col={C.yellowSoft} seed="b206bf1" />
        <Flask x={430} col={C.blueLight} seed="b206bf2" />
        <Cut x={560} y={-20} z={1} j={0.4} seed="b206tube">
          <Rect w={90} h={16} fill={C.grayDark} seed="b206rack" rad={3} amp={0.8} />
          {[-30, 0, 30].map((dx, i) => (
            <rect key={i} x={dx - 8} y={-100} width={16} height={100} rx={8} fill={[C.red, C.greenLight, C.yellow][i]} stroke={C.ink} strokeWidth={3} />
          ))}
        </Cut>
      </g>
      {/* 연구원 */}
      <Cut x={1380} y={880 + d.dy} s={1.9 * d.s} z={d.z} o={d.o} j={0.4} seed="b206p">
        <Person uid="b206r" look={LAB_LOOK} {...(point ? FACE.talk : FACE.neutral)} turn={-0.45} gaze={[-0.8, 0.2]} {...pose} blink={blinking(idx, 3)} />
      </Cut>
    </Stage>
  );
};
