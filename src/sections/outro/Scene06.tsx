import React from 'react';
import {Stage, Cut, Stroke} from '../../engine/paper';
import {Astra} from '../../episode/Astra';
import {PenHand} from '../../episode/Pen';
import {markerLoop, roughPoly, roughRect, smoothOpen, type Pt} from '../../engine/rough';
import {ease, kf, prog, rnd, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {lookAt} from './parts';

// 06 (15.79-17.44) 글자 대신 펜 끝을: 글씨 쓰던 종이가 가림판 뒤로 가려지고, 허공에서 까딱이는 펜 끝만 AI의 눈에 남는다
const AX = 470;
const AY = 520;
const KX = 1260;
const KY = 190;
const LEDGE_TOP = 650;
const HS = 1.3; // 손 배율

/** 글씨가 빽빽한 종이 (읽히는 글자 없음, 꼬불꼬불한 줄) */
const Writing: React.FC = () => {
  const rows = [0, 1, 2, 3, 4];
  return (
    <g>
      <path d={roughRect(-380, -250, 760, 500, 4, 'o6paper', 1)} fill={C.white} stroke={C.grayLight} strokeWidth={3} />
      {rows.map((r) => {
        const pts: Pt[] = [];
        const n = 22 - (r === 4 ? 9 : 0);
        for (let i = 0; i <= n; i++) {
          const x = -320 + i * 29;
          const y = -170 + r * 80 + (i % 2 ? -18 : 14) * (0.7 + rnd('o6w' + r + i) * 0.6);
          pts.push([x, y]);
        }
        return <path key={r} d={smoothOpen(pts)} fill="none" stroke={C.ink2} strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};

export const Scene06: React.FC = () => {
  const {t} = useT();
  const kx = KX + 70 * Math.sin(t * 9) + 24 * Math.sin(t * 5);
  const ky = KY + 30 * Math.sin(t * 13);
  const tilt = 20 + 9 * Math.sin(t * 9 + 0.6);
  const lid = kf(t, [[15.8, 1], [16.4, 1.25]], ease.o);
  const lean = kf(t, [[15.8, 0.3], [16.5, 0.75]], ease.io);
  const ledge = kf(t, [[16.0, 1130], [16.3, LEDGE_TOP]], ease.o);
  const sheetX = kf(t, [[16.0, 1280], [16.4, 2500]], ease.i);
  const ledgeShape = roughPoly(
    [[-60, 0], [600, -10], [1300, 8], [1990, -6], [1990, 700], [-60, 700]],
    'o6ledge',
    2,
    10,
  );
  return (
    <Stage bg="sky">
      {/* 펜 끝이 닿던 종이 */}
      <Cut x={sheetX} y={690} r={-2 + (sheetX - 1280) * 0.01} z={1} j={0.5} seed="o6sheet">
        <Writing />
      </Cut>
      <Cut x={kx} y={ky} s={HS} z={2} j={0.6} seed="o6hand">
        <PenHand tilt={tilt} seed="o6ph" />
      </Cut>
      {/* 아래에서 올라와 종이와 펜 끝, 손목을 가리는 판 */}
      <Cut x={0} y={ledge} z={3} j={0.3} seed="o6ledge">
        <path d={ledgeShape} fill={C.kraftDark} stroke={C.ink2} strokeWidth={4} />
        <path d={roughRect(0, 14, 1920, 10, 3, 'o6ledgel', 0.8)} fill={C.kraft} />
      </Cut>
      <Cut x={AX} y={AY} z={3} seed="o6astra">
        <Astra size={600} look={lookAt(AX, AY, [kx, ky], {size: 600, lean, tilt: -4})} lean={lean} lid={lid} tilt={-4} seed="o6a" />
      </Cut>
      <Stroke d={markerLoop(KX, KY, 110, 100, 'o6loop')} color={C.red} w={12} p={prog(t, 16.45, 16.72, ease.o)} />
    </Stage>
  );
};
