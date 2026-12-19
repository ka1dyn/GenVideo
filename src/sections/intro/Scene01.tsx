import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughCircle, roughPoly, roughRect} from '../../engine/rough';
import {kf, pop, tw, useT} from '../../engine/stop';
import {LockPhone} from '../../episode/LockPhone';
import {Person} from '../../shared/characters/Person';
import {blinking, CAST, FACE, POSE} from '../../shared/characters/presets';
import {C} from '../../tokens';
import {EXTRA_A} from './common';

/** 01 카페 탁자: 평범한 순간. 뒤 손님이 이쪽을 향해 고개를 내민다 */
export const Scene01: React.FC = () => {
  const {t, idx} = useT();
  const peek = t < 0.95 ? 0 : pop(t, 0.95);
  const lean = kf(t, [[0.9, 0], [1.3, -16]]);
  const dots = Math.min(6, Math.floor(tw(t, 0.1, 1.5, 0, 6.99)));
  return (
    <Stage cam={{x: 960 + tw(t, 0, 1.6, -10, 14), y: 540, s: 1.02}}>
      {/* 벽 아래 판 */}
      <Cut x={960} y={880} z={0} j={0} seed="wall">
        <path d={roughPoly([[-60, -250], [1980, -250], [1980, 400], [-60, 400]], 'cf-wall', 1.5)} fill={C.kraftLight} />
        <line x1={-60} y1={-250} x2={1980} y2={-250} stroke={C.kraftDark} strokeWidth={8} />
      </Cut>
      {/* 창 */}
      <Cut x={1500} y={310} z={1} j={0.3} seed="win">
        <path d={roughRect(-300, -190, 600, 380, 8, 'cf-win')} fill={C.kraftDark} />
        <path d={roughRect(-276, -166, 552, 332, 4, 'cf-pane')} fill={C.blueLight} />
        <rect x={-6} y={-166} width={12} height={332} fill={C.kraftDark} />
        <rect x={-276} y={-8} width={552} height={12} fill={C.kraftDark} />
        <path d={roughCircle(150, -90, 38, 'cf-sun', 1)} fill={C.yellow} />
      </Cut>
      {/* 매달린 등 */}
      <Cut x={1000} y={240} z={1} j={0.3} seed="lamp">
        <line x1={0} y1={-300} x2={0} y2={-30} stroke={C.ink2} strokeWidth={5} />
        <path d={roughPoly([[-30, -30], [30, -30], [70, 40], [-70, 40]], 'cf-lamp', 1)} fill={C.yellowSoft} />
      </Cut>
      {/* 뒤 손님 */}
      <Cut x={1370} y={850} z={1} j={0.3} seed="bt">
        <path d={roughCircle(0, 0, 100, 'cf-bt', 1.2)} fill={C.kraftDark} />
      </Cut>
      <Cut x={1370 + lean * 0.6} y={930} s={Math.max(0.001, peek * 1.5)} z={2} j={0.6} seed="bp">
        <Person uid="in1-extra" look={EXTRA_A} {...POSE.idle} {...FACE.neutral} sit headTilt={lean * 0.5} turn={-1} gaze={[-1, 0.4]} lean={lean * 0.5} />
      </Cut>
      <Cut x={1370} y={815} z={2} j={0.3} seed="bt2">
        <path d={roughCircle(0, 0, 100, 'cf-bt2', 1.2)} fill={C.kraft} />
        <ellipse cx={0} cy={-6} rx={100} ry={22} fill={C.kraftLight} opacity={0.6} />
      </Cut>
      {/* 주인공 */}
      <Cut x={600} y={930} s={2.1} z={2} j={0.8} seed="man">
        <Person
          uid="in1-man"
          look={CAST.man}
          {...POSE.hold}
          armR={26}
          elbowR={74}
          {...FACE.neutral}
          sit
          gaze={[0.3, 0.8]}
          blink={blinking(idx, 1)}
          holdR={
            <g transform="translate(0 -40) rotate(8)">
              <LockPhone h={150} filled={dots} seed="in1" />
            </g>
          }
        />
      </Cut>
      {/* 탁자 */}
      <Cut x={960} y={1030} z={2} j={0.3} seed="table">
        <path d={roughPoly([[-1100, -240], [1100, -240], [1100, 240], [-1100, 240]], 'cf-table', 1.6)} fill={C.kraft} />
        <path d={roughPoly([[-1100, -240], [1100, -240], [1100, -214], [-1100, -214]], 'cf-tt', 1)} fill={C.kraftDark} />
      </Cut>
      {/* 컵 */}
      <Cut x={1010} y={776} z={2} j={0.5} seed="cup">
        <path d={roughPoly([[-34, -52], [34, -52], [26, 22], [-26, 22]], 'cf-cup', 0.8)} fill={C.white} />
        <path d="M34 -36 q30 4 8 36 q-6 8 -14 6" fill="none" stroke={C.white} strokeWidth={9} strokeLinecap="round" />
        <rect x={-34} y={-52} width={68} height={10} fill={C.brassDark} />
      </Cut>
    </Stage>
  );
};
