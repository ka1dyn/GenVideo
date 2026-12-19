import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughCircle} from '../../engine/rough';
import {kf, pop, useT} from '../../engine/stop';
import {Astra} from '../../episode/Astra';
import {C} from '../../tokens';

const GAP = 190;
const X0 = 960 - GAP * 2.5;
const RING_Y = 290;

/** 05: 비밀번호 여섯 자리가 아직 비어 있다. 아래에서 AI가 올려다보며 갸웃한다 */
export const Scene05: React.FC = () => {
  const {t} = useT();
  const tilt = kf(t, [[18.5, 0], [19.7, 0], [19.95, 11], [20.6, 11], [20.9, -9]]);
  return (
    <Stage>
      {Array.from({length: 6}).map((_, i) => {
        const t0 = 18.75 + i * 0.1;
        const sc = pop(t, t0);
        if (t < t0) return null;
        // 마지막 대사에 맞춰 빈 동그라미가 차례로 갸우뚱
        const wob = t > 19.84 ? 5 * Math.sin((t - 19.84 - i * 0.12) * 7) * Math.min(1, (t - 19.84) * 2) : 0;
        return (
          <Cut key={i} x={X0 + i * GAP} y={RING_Y} s={sc} r={wob} z={2} j={0.8} seed={'ring' + i}>
            <path d={roughCircle(0, 0, 74, 'rg' + i, 1.8)} fill={C.white} stroke={C.ink} strokeWidth={10} />
          </Cut>
        );
      })}
      <Cut x={960} y={640} z={3} j={0.8} seed="astra5">
        <Astra size={440} look={[0, -420]} lean={0.6} tilt={tilt} lid={t > 19.8 ? 0.8 : 1} seed="b5a" />
      </Cut>
    </Stage>
  );
};
