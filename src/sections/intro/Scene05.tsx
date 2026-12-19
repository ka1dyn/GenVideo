import React from 'react';
import {Cut, PushPin, Stage} from '../../engine/paper';
import {roughCircle} from '../../engine/rough';
import {ease, kf, pop, tw, useT} from '../../engine/stop';
import {Astra, astraPoint} from '../../episode/Astra';
import {ClipCard, clipWidth} from '../../episode/ClipCard';
import {C} from '../../tokens';
import {ClipThumb} from './Scene04';

const H = 520;
const CX = 1240;
const CY = 560;

/** 05 같은 판: Astra의 눈과 시선만 왼쪽에서 들어와 가린 영상을 들여다보고, 비밀번호 동그라미 여섯 개가 올라온다 */
export const Scene05: React.FC = () => {
  const {t} = useT();
  const w = clipWidth(H);
  const ax = tw(t, 9.78, 10.25, -250, 120, ease.o);
  const look: [number, number] = [CX - ax, CY - 520];
  const lean = tw(t, 10.2, 11.0, 0.2, 0.7);
  const eyeP = astraPoint('eye', {size: 720, look, lean});
  return (
    <Stage bg="cork" cam={{x: 960 + kf(t, [[9.85, 0], [12.2, 18]]), y: 540, s: 1}}>
      <Cut x={CX} y={CY} z={2} j={0.5} seed="clip5">
        <ClipCard h={H} seed="in4" screen={C.slate} progress={0.42} boil={0.6}>
          <ClipThumb t={t} t0={7.7} />
        </ClipCard>
      </Cut>
      <PushPin x={CX - w / 2 + 14} y={CY - H / 2 + 14} seed="in4p1" />
      <PushPin x={CX + w / 2 - 14} y={CY - H / 2 + 14} seed="in4p2" color={C.blue} />
      <Cut x={ax} y={520} z={3} j={0.7} seed="astra5">
        <Astra size={720} look={look} lean={lean} lid={t > 10.5 ? 0.85 : 1} seed="in5" />
      </Cut>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const t0 = 10.42 + i * 0.22;
        if (t < t0) return null;
        return (
          <Cut key={i} x={CX + (i - 2.5) * 84} y={CY - H / 2 - 74 - Math.sin(Math.min(1, (t - t0) * 5) * Math.PI) * 6} s={pop(t, t0)} z={2} j={0.6} seed={'dot' + i}>
            <path d={roughCircle(0, 0, 28, 'in5d' + i, 1)} fill={C.white} stroke={C.ink2} strokeWidth={5} />
          </Cut>
        );
      })}
      <circle cx={eyeP[0] + ax} cy={eyeP[1] + 520} r={0} fill="none" />
    </Stage>
  );
};
