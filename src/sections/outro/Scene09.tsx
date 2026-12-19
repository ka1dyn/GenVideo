import React from 'react';
import {Stage, Cut, Stroke, Tape} from '../../engine/paper';
import {Person} from '../../shared/characters/Person';
import {CAST, FACE, POSE} from '../../shared/characters/presets';
import {Astra, astraPoint} from '../../episode/Astra';
import {roughPoly, roughRect} from '../../engine/rough';
import {drop, ease, kf, prog, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {lookAt} from './parts';

// 09 (24.40-29.10) 하지만 AI가 우리가 숨겼다고 생각한 것들을 읽기 시작했다는 건: 가림판 뒤에서 안심하던 사람을 AI가 읽고, 가림판이 넘어간다
const AY = 540;
const MX = 1300;
const MFEET = 1160;
const MS = 2.6;
const BOARD_TOP = 620;
const SIZE = 640;

export const Scene09: React.FC = () => {
  const {t, idx} = useT();
  const ax = kf(t, [[24.45, -260], [25.0, 480]], ease.o);
  const md = drop(t, 24.7, 0.3, -90, 2);
  const read = t >= 27.7;
  const lean = kf(t, [[25.0, 0.0], [27.6, 0.0], [28.0, 0.85]], ease.io);
  const lid = kf(t, [[25.0, 1], [27.7, 1], [28.0, 1.25]], ease.o);
  const fall = prog(t, 28.5, 28.85, ease.i);
  // 사람의 머리 대략 위치 (읽는 시선과 점선의 도착점)
  const head: [number, number] = [MX, MFEET - 289 * MS];
  const tilt = kf(t, [[27.7, 0], [28.1, -5]], ease.o);
  const gaze: [number, number] = t < 25.4 ? [1, 0] : t < 27.7 ? [0.9, -0.4] : [0, 0];
  const lookV = read ? lookAt(ax, AY, head, {size: SIZE, lean, tilt}) : ([gaze[0] * 600, gaze[1] * 300] as [number, number]);
  const eye = astraPoint('eye', {size: SIZE, look: lookV, lean, tilt});
  const caught = t >= 28.05;
  const face = caught ? FACE.awkward : FACE.happy;
  const boardShake = t > 26.3 && t < 27.6 ? Math.sin(t * 20) * 1.2 : 0;
  return (
    <Stage bg="blueprint">
      <Cut x={MX} y={MFEET + md.dy} s={MS * md.s} z={md.z} o={md.o} seed="o9man">
        <Person
          uid="o9man"
          look={CAST.man}
          {...(caught ? POSE.shrug : POSE.hips)}
          {...face}
          gaze={caught ? [-1, 0.2] : [0, 0]}
          turn={caught ? -0.5 : 0}
          headTilt={caught ? 6 : t > 26.2 ? 4 * Math.sin(t * 7) : 0}
          bob={-2.5 * Math.sin(idx * 0.3)}
          sweat={caught ? 1 : 0}
        />
      </Cut>
      <Cut x={MX} y={1000 + md.dy} r={fall * 84 + boardShake} s={md.s} z={md.z > 2 ? md.z : 3} o={md.o} seed="o9board" j={0.7}>
        <path d={roughPoly([[-290, 0], [290, 0], [290, -(1000 - BOARD_TOP)], [-290, -(1000 - BOARD_TOP)]], 'o9b', 1.6, 14)} fill={C.kraftLight} stroke={C.kraftDark} strokeWidth={6} strokeLinejoin="round" />
        <path d={roughRect(-250, -(1000 - BOARD_TOP) + 40, 500, 300, 6, 'o9bi', 1)} fill="none" stroke={C.kraft} strokeWidth={6} strokeDasharray="22 16" />
        <Tape x={-250} y={-(1000 - BOARD_TOP) + 8} w={120} h={36} r={-20} seed="o9t1" />
        <Tape x={250} y={-(1000 - BOARD_TOP) + 8} w={120} h={36} r={20} seed="o9t2" />
      </Cut>
      <Cut x={ax} y={AY} z={3} seed="o9astra">
        <Astra size={SIZE} look={lookV} lean={lean} lid={lid} tilt={tilt} seed="o9a" />
      </Cut>
      {/* 읽는 시선: 가림판을 지나 사람에게 닿는 점선 */}
      <Stroke
        d={`M${ax + eye[0]},${AY + eye[1]} L${head[0] - 90},${head[1]}`}
        color={C.yellow}
        w={10}
        dash="2 24"
        p={1}
        o={t >= 27.84 && t < 28.7 ? 1 : 0}
      />
    </Stage>
  );
};
