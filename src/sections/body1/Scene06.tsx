import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughRect} from '../../engine/rough';
import {C} from '../../tokens';
import {drop, ease, kf, tw, useT} from '../../engine/stop';
import {Astra} from '../../episode/Astra';
import {ClipCard} from '../../episode/ClipCard';
import type {PinKey} from '../../episode/LockPhone';
import {ClipThumb, Stamp} from './parts';

export const CARD_H6 = 250;
export const CARD_XS = [0, 1, 2, 3, 4].map((i) => 960 + (i - 2) * 370);
export const CARD_Y6 = 400;
export const CARD_TILT = [-3, 2, -1.5, 3, -2];
const KEYS: PinKey[] = ['1', '9', '5', '7', '3'];
export const K6 = CARD_H6 / 230;
const APPEAR = [21.3, 21.5, 21.7, 21.9, 22.1];

/** 카드 다섯 장 (06, 07 공용): 핀으로 코르크판에 꽂힌 영상들 */
export const Desk: React.FC = () => (
  <>
    <Cut x={960} y={400} z={1} j={0.2} seed="desk">
      <path d={roughRect(-1100, -230, 2200, 460, 4, 'deskt', 1.8)} fill={C.kraftLight} />
    </Cut>
    <Cut x={960} y={640} z={2} j={0.2} seed="deskf">
      <path d={roughRect(-1100, -26, 2200, 52, 3, 'deskf', 1.6)} fill={C.kraftDark} />
    </Cut>
  </>
);

export const CardRow: React.FC<{t: number; show?: boolean; nudge?: number[]}> = ({t, show = true, nudge = [0, 0, 0, 0, 0]}) => (
  <>
    {CARD_XS.map((x, i) => {
      const d = show ? drop(t, APPEAR[i], 0.25, -120) : {o: 1, z: 2, s: 1, dy: 0};
      if (d.o === 0) return null;
      return (
        <g key={i}>
          <Cut x={x} y={CARD_Y6 + d.dy + nudge[i]} r={CARD_TILT[i]} s={d.s} z={d.z} j={0.8} seed={'cardr' + i}>
            <ClipCard h={CARD_H6} seed={'k6' + i} progress={0.2 + i * 0.13} boil={0.5}>
              <ClipThumb k={K6} pressKey={KEYS[i]} seed={'k6' + i} />
            </ClipCard>
          </Cut>
        </g>
      );
    })}
  </>
);

const STAMP_T = [24.25, 24.4, 24.55, 24.7];

/** 06: 다섯 번 시켰고 네 번 맞혔다. 카드 다섯 장이 박자로 들어와 그대로 머물고, 같은 판에서 네 장에 도장이 박히고 마지막 한 장이 빈다. 카메라는 끊지 않고 천천히 다가간다 */
export const Scene06: React.FC = () => {
  const {t} = useT();
  const nudge = [0, 0, 0, 0, 0].map((_, i) => (i < 4 ? kf(t, [[STAMP_T[i], 0], [STAMP_T[i] + 0.06, 8], [STAMP_T[i] + 0.2, 0]], ease.o) : 0));
  const zoom = tw(t, 21.2, 26.3, 1, 1.03, ease.lin);
  const camY = tw(t, 21.2, 26.3, 540, 500, ease.lin);
  const last = t > 25.0;
  const idx = t < 23.5 ? Math.min(4, Math.max(0, Math.floor((t - 21.3) / 0.2))) : last ? 4 : Math.min(3, Math.floor((t - 23.5) / 0.4));
  const look: [number, number] = [CARD_XS[idx] - 960, CARD_Y6 - 715];
  return (
    <Stage cam={{x: 960, y: camY, s: zoom}}>
      <Desk />
      <CardRow t={t} nudge={nudge} />
      {STAMP_T.map((t0, i) => (
        <Stamp key={i} t={t} t0={t0} x={CARD_XS[i] + 105} y={CARD_Y6 + CARD_H6 / 2 - 20 + nudge[i]} r={72} seed={'s' + i} />
      ))}
      <Cut x={960} y={715} z={3} j={0.8} seed="astra6">
        <Astra size={320} look={look} lean={0.5} lid={last ? 0.55 : 1} tilt={last ? 7 : 0} seed="b6a" />
      </Cut>
    </Stage>
  );
};
