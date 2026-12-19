import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {roughRect, wobbleLine} from '../../engine/rough';
import {ease, kf, prog, useT} from '../../engine/stop';
import {Astra} from '../../episode/Astra';
import {ClipCard} from '../../episode/ClipCard';
import {LockPhone} from '../../episode/LockPhone';
import {C} from '../../tokens';

const AY = -70;
const ZONE_Y = 150;

/** 24.13–27.23 영상 한 편을 올린 게 전부였습니다: 앱 화면 위에서 영상 한 편이 내려와 점선 칸에 앉는다. 끝. */
export const Scene08: React.FC = () => {
  const {t} = useT();
  const cardY = kf(t, [[24.2, -400], [24.85, ZONE_Y + 8], [24.98, ZONE_Y]], ease.o);
  const landed = prog(t, 24.85, 25.0);
  const look: [number, number] = [0, cardY - AY];
  const nod = kf(t, [[24.9, 0], [25.05, 0.8], [25.5, 0.2]], ease.o);
  const lid = t > 26.65 && t < 26.78 ? 0.08 : 1;
  const check = prog(t, 25.15, 25.5, ease.o);
  const sw = prog(t, 24.13, 27.23);
  return (
    <Stage bg="kraft" cam={{x: 960, y: 470, s: 1 + 0.06 * sw}}>
      <Cut x={960} y={450} z={2} j={0.3} seed="b209ph">
        <LockPhone h={800} keypad={false} screenColor={C.paper} seed="b209lp">
          <path d={roughRect(-118, ZONE_Y - 82, 236, 164, 14, 'b209z', 1.2)} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="16 12" strokeLinecap="round" />
          <g transform={`translate(0 ${AY})`}>
            <Astra size={230} look={look} lean={t < 24.95 ? 0.5 : 0.2} nod={nod} lid={lid} seed="b209a" />
          </g>
          <g transform={`translate(0 ${cardY}) scale(${1 + 0.0 * landed})`}>
            <ClipCard h={140} seed="b209c" progress={0.3} />
          </g>
          <Stroke d={wobbleLine([[62, ZONE_Y + 40], [88, ZONE_Y + 72], [128, ZONE_Y + 8]], 'b209chk', 1)} color={C.green} w={13} p={check} />
        </LockPhone>
      </Cut>
    </Stage>
  );
};
