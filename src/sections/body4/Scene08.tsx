import React from 'react';
import {Stage, Cut, Stroke} from '../../engine/paper';
import {roughCircle, type Pt} from '../../engine/rough';
import {ease, jit, kf, prog, useT} from '../../engine/stop';
import {Astra} from '../../episode/Astra';
import {PenHand} from '../../episode/Pen';
import {C} from '../../tokens';
import {helloWorld, lerp, resample} from './parts';

// 08 (36.55-39.37) 펜 꼭지 확대: 조준 고리가 꼭지에 오므라들어 걸리고, 이미 읽힌 글씨가 아래 줄에 줄줄이 찍힌다.

const KX = 1540;
const KY = 330;
const N = 300;
const HW = helloWorld();
const LINE: Pt[] = resample(HW.pts, N);
const DX = 780;
const DY = 640; // 글씨 줄을 옮긴 양

export const Scene08: React.FC = () => {
  const {t, idx} = useT();
  // 꼭지: 허공에서 까딱인다 (꼬불선을 그릴 때와 같은 몸짓)
  const kx = KX + 55 * Math.sin(t * 8.5) + 16 * Math.sin(t * 21);
  const ky = KY + 26 * Math.sin(t * 12 + 1) + 8 * Math.sin(t * 29);
  const tilt = 17 + 7 * Math.sin(t * 9.5);

  // 조준 고리: 크게 → 꼭지에 오므라듦 (36.75~37.4)
  const ring = ease.o(prog(t, 36.7, 37.4));
  const rr = lerp(330, 56, ring);
  const lock = prog(t, 37.35, 37.55, ease.o);

  // 읽힌 글씨: 37.5부터 한 줄로 찍혀 나간다
  const m = Math.round(ease.lin(prog(t, 37.45, 38.75)) * (N - 1)) + 1;
  const shown = prog(t, 37.45, 38.75) > 0 ? LINE.slice(0, m) : [];
  const d = shown.map(([x, y], i) => `${i ? 'L' : 'M'}${(x + DX).toFixed(1)} ${(y + DY).toFixed(1)}`).join(' ');
  const jx = jit('b408x', idx, 0.9);
  const jy = jit('b408y', idx, 0.9);

  return (
    <Stage bg="dark">
      <Cut x={kx} y={ky} s={1.35} z={2} j={0.4} seed="b408hand">
        <PenHand tilt={tilt} seed="b408ph" />
      </Cut>
      <g transform={`translate(${kx} ${ky})`}>
        <path d={roughCircle(0, 0, rr, 'b408ring', 1.2)} fill="none" stroke={C.yellow} strokeWidth={10 + 4 * lock} />
        {[0, 90, 180, 270].map((a) => (
          <line
            key={a}
            x1={Math.cos((a * Math.PI) / 180) * (rr - 14)}
            y1={Math.sin((a * Math.PI) / 180) * (rr - 14)}
            x2={Math.cos((a * Math.PI) / 180) * (rr + 34)}
            y2={Math.sin((a * Math.PI) / 180) * (rr + 34)}
            stroke={C.yellow}
            strokeWidth={10}
            strokeLinecap="round"
          />
        ))}
      </g>
      <path d={d} transform={`translate(${jx} ${jy})`} fill="none" stroke={C.yellowSoft} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <Cut x={380} y={330} z={2} j={0.6} seed="b408a">
        <Astra size={380} look={[kx - 380, ky - 330]} lean={1} lid={kf(t, [[36.55, 1], [37.3, 1.25]])} seed="b408as" />
      </Cut>
    </Stage>
  );
};
