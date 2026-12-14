import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {useT, arc, on, prog, ease, kf} from '../../engine/stop';
import {C} from '../../tokens';
import {AiModel} from '../../episode/AiModel';
import {FactCard} from './parts';

const TINTS = [C.blue, C.green, C.orange, C.teal, C.mustard, C.blueDeep, C.orange, C.green];
const SRC: [number, number][] = [[240, 300], [1700, 340], [200, 620], [1740, 640], [520, 200], [1440, 200], [300, 480], [1650, 520]];
const T0 = (i: number) => 0.35 + 0.4 * i;
const FLY = 0.9;

/** 0–4.05 사실 카드들이 AI 모델 머리로 날아 들어가고, 모델은 카드가 닿을 때마다 팔을 들어 받는다 */
export const Scene01: React.FC = () => {
  const {t} = useT();
  const S = 1.1;
  const face: [number, number] = [960, 870 - 340 * S];
  const bump = (left: boolean) => {
    let v = 0;
    SRC.forEach(([x0], i) => {
      if ((x0 < 960) !== left) return;
      const au = T0(i) + FLY;
      v = Math.max(v, kf(t, [[au - 0.3, 0], [au - 0.05, 1], [au + 0.3, 0]]));
    });
    return v;
  };
  const bl = bump(true);
  const br = bump(false);
  const lastLand = T0(7) + FLY;
  return (
    <Stage>
      {SRC.map(([x0, y0], i) => {
        const a = T0(i);
        const u = prog(t, a, a + FLY, ease.i2);
        const [x, y] = arc(u, x0, y0, face[0], face[1], -120);
        return on(t, a, a + FLY) ? (
          <Cut key={i} x={x} y={y} r={(i % 2 ? 1 : -1) * 14 * (1 - u)} s={1.7 - 1.1 * u} z={3} seed={'c1' + i}>
            <FactCard tint={TINTS[i]} seed={'fc' + i} />
          </Cut>
        ) : null;
      })}
      <g transform={`translate(960 870) scale(${S})`}>
        <AiModel
          armL={14 + 70 * bl}
          armR={14 + 70 * br}
          elbowL={16 - 20 * bl}
          elbowR={16 - 20 * br}
          headTilt={t > lastLand ? kf(t, [[lastLand, 0], [lastLand + 0.4, 6]]) : 3 * Math.sin(t * 5)}
          gaze={[0, -0.3]}
          blink={Math.floor(t * 7) % 17 === 3}
        />
      </g>
    </Stage>
  );
};
