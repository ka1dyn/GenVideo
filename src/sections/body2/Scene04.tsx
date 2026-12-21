import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {roughEllipse, roughPoly, wobbleLine} from '../../engine/rough';
import {ease, kf, on, prog, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {GhostPad} from './marks';

/** 04 (30.2–33.69) 소동이라는 풍선: 마커 키패드가 그려진 채 부풀다가 '과장된'에서 바람이 빠진다 */

const BX = 960;
const RX = 300;
const RY = 370;

export const Scene04: React.FC = () => {
  const {t} = useT();
  const T0 = 31.35; // 바람이 빠지기 시작
  const pump = on(t, 0, T0) ? [30.45, 30.85, 31.2].reduce((m, a) => Math.max(m, kf(t, [[a - 0.12, 0], [a, 1], [a + 0.18, 0]], ease.o)), 0) : 0;
  const sy = kf(t, [[T0, 1], [T0 + 0.25, 0.72], [T0 + 0.65, 0.38], [T0 + 1.2, 0.2]], ease.io) + pump * 0.05;
  const sx = kf(t, [[T0, 1], [T0 + 1.2, 1.25]], ease.io) + pump * 0.04;
  const y = kf(t, [[T0, 440], [T0 + 0.5, 520], [T0 + 1.2, 770]], ease.i);
  const r = kf(t, [[T0, 0], [T0 + 0.5, -4], [T0 + 1.2, -9]], ease.io);
  const sway = on(t, 0, T0) ? Math.sin(t * 3) * 1.6 : 0;

  const body = roughEllipse(0, 0, RX, RY, 'b2bal', 2);
  const knot = roughPoly([[-20, RY - 8], [20, RY - 8], [0, RY + 26]], 'b2kn', 1);
  const shine = wobbleLine([[-RX * 0.62, -RY * 0.5], [-RX * 0.45, -RY * 0.72]], 'b2sh', 1.5, 40);

  const puff = [0, 1, 2].map((i) => prog(t, T0 + 0.05 + i * 0.12, T0 + 0.3 + i * 0.12, ease.o) * (on(t, T0 + 0.05, T0 + 0.9) ? 1 : 0));
  const wrinkle = prog(t, T0 + 1.2, T0 + 1.6, ease.o);
  const string = wobbleLine([[BX + 160, 800], [BX + 230, 830], [BX + 300, 800], [BX + 350, 835], [BX + 420, 812]], 'b2str', 3, 60);

  return (
    <Stage>
      <Cut x={BX + sway} y={y} r={r} sx={sx} sy={sy} z={t > T0 + 0.9 ? 2 : 3} j={0.6} seed="b2bal">
        <path d={knot} fill={C.yellow} />
        <path d={body} fill={C.yellow} />
        <Stroke d={shine} color={C.yellowSoft} w={16} />
        <g transform="translate(0 -34) scale(1.25)">
          <GhostPad p={1} seed="b2bg" />
          <g transform="translate(0 0)" />
        </g>
      </Cut>
      {/* 바람 빠지는 선 */}
      {puff.map((p, i) => (
        <Stroke
          key={i}
          d={wobbleLine([[BX + 30, y + RY * sy + 40 + i * 6], [BX + 110 + i * 40, y + RY * sy + 20 + i * 36 - 50 + 70]], 'b2pf' + i, 2, 50)}
          color={C.gray}
          w={9}
          p={p}
        />
      ))}
      {/* 납작해진 풍선 위 주름과 풀린 줄 */}
      <Stroke d={wobbleLine([[BX - 190, 760], [BX - 60, 780], [BX + 80, 758]], 'b2w1', 2, 40)} color={C.kraftDark} w={7} p={wrinkle} />
      <Stroke d={wobbleLine([[BX - 130, 800], [BX + 10, 812], [BX + 140, 796]], 'b2w2', 2, 40)} color={C.kraftDark} w={7} p={wrinkle} />
      <Stroke d={string} color={C.ink2} w={5} p={prog(t, T0 + 1.0, T0 + 1.5, ease.o)} />
    </Stage>
  );
};
