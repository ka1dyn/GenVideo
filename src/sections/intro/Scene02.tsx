import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughCircle, roughPoly, roughRect} from '../../engine/rough';
import {kf, tw, useT} from '../../engine/stop';
import {LockPhone} from '../../episode/LockPhone';
import {Person, reach} from '../../shared/characters/Person';
import {blinking, CAST, FACE, POSE} from '../../shared/characters/presets';
import {C} from '../../tokens';
import {EXTRA_B} from './common';

const STRAPS = [240, 555, 1000, 1360, 1720];
const FLOOR = 960;

/** 02 지하철 객차: 흔들리는 칸에서 휴대폰을 연다. 옆 승객이 어깨 너머로 힐끔 본다 */
export const Scene02: React.FC = () => {
  const {t, idx} = useT();
  const sway = Math.sin(t * 5.2) * 0.5;
  const swing = (i: number) => Math.sin(t * 5.2 + i * 0.7) * 5;
  const lean = kf(t, [[2.7, 0], [3.2, -13]]);
  const look = CAST.man;
  const strapPt: [number, number] = [(STRAPS[1] - 700) / 1.6, (492 - FLOOR) / 1.6];
  const ar = reach(look, 'L', strapPt, -1);
  const lights = Array.from({length: 6}, (_, i) => ((i * 360 - t * 700) % 2160 + 2160) % 2160 - 120);
  return (
    <Stage bg="none" cam={{x: 960, y: 540, s: 1.03, r: sway}} bgRect={[0, 0, 0, 0]}>
      {/* 벽과 바닥 */}
      <path d={roughPoly([[-120, -120], [2040, -120], [2040, 760], [-120, 760]], 'sw-wall', 1.4)} fill={C.paper} />
      <path d={roughPoly([[-120, 760], [2040, 760], [2040, 1200], [-120, 1200]], 'sw-floor', 1.4)} fill={C.grayDark} />
      <rect x={-120} y={754} width={2160} height={14} fill={C.ink2} />
      {/* 창 띠 */}
      <rect x={-120} y={200} width={2160} height={270} fill={C.night} />
      {lights.map((x, i) => (
        <rect key={i} x={x} y={260 + (i % 3) * 50} width={46 + (i % 2) * 40} height={14} fill={C.yellow} opacity={0.85} />
      ))}
      {[-120, 450, 1000, 1550, 2040].map((x, i) => (
        <path key={i} d={roughRect(x - 22, 170, 44, 330, 2, 'sw-pil' + i)} fill={C.grayLight} />
      ))}
      <rect x={-120} y={168} width={2160} height={14} fill={C.grayLight} />
      {/* 의자 */}
      <path d={roughRect(-120, 600, 2160, 170, 14, 'sw-seat')} fill={C.orange} />
      <path d={roughRect(-120, 560, 2160, 60, 12, 'sw-back')} fill={C.redDark} />
      {/* 손잡이 막대와 손잡이 */}
      <rect x={-120} y={150} width={2160} height={12} fill={C.grayLight} />
      {STRAPS.map((x, i) => (
        <Cut key={i} x={x} y={162} r={swing(i)} z={1} j={0.3} seed={'strap' + i}>
          <line x1={0} y1={0} x2={0} y2={270} stroke={C.ink2} strokeWidth={6} />
          <path d={roughCircle(0, 330, 52, 'sw-ring' + i, 1)} fill="none" stroke={C.ink2} strokeWidth={9} />
        </Cut>
      ))}
      {/* 승객 */}
      <Cut x={700} y={FLOOR} s={1.6} z={2} j={0.8} seed="man">
        <Person
          uid="in2-man"
          look={look}
          {...POSE.hold}
          armR={26}
          elbowR={74}
          {...ar}
          {...FACE.neutral}
          bob={Math.sin(t * 5.2) * 1.5}
          gaze={[0.3, 0.8]}
          blink={blinking(idx, 1)}
          holdR={
            <g transform="translate(0 -40) rotate(8)">
              <LockPhone h={120} filled={Math.min(6, Math.floor(tw(t, 1.7, 3.6, 0, 6.99)))} seed="in2" />
            </g>
          }
        />
      </Cut>
      <Cut x={1210 + lean * 3} y={FLOOR} s={1.55} z={2} j={0.8} seed="by">
        <Person uid="in2-by" look={EXTRA_B} {...POSE.idle} {...FACE.neutral} lean={lean * 0.6} turn={-1} headTilt={lean * 0.7} gaze={[-1, 0.6]} blink={blinking(idx, 3)} />
      </Cut>
    </Stage>
  );
};
