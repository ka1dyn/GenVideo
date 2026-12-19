import React from 'react';
import {Cut} from '../engine/paper';
import {roughEllipse, roughRect} from '../engine/rough';
import {Label, Sheet, type Panel} from '../sheets/kit';
import {C} from '../tokens';
import {ClipCard} from './ClipCard';

// 시트용 표본 그림 (장면이 children으로 얹는 자리 확인용)
const Sample: React.FC<{k: number}> = ({k}) => (
  <g transform={`scale(${k})`}>
    <path d={roughRect(-40, -70, 80, 150, 12, 'smp-phone', 0.5)} fill={C.ink2} />
    <path d={roughEllipse(-10, 40, 60, 36, 'smp-hand', 0.5)} fill={C.skin} />
    <path d={roughEllipse(22, -6, 15, 30, 'smp-thumb', 0.4)} fill={C.skin} filter="url(#sh1)" />
  </g>
);

const SEEDS = ['a', 'b', 'c', 'd', 'e'];

/** ClipCard: 그림을 담은 한 편(큰 것), 작게 여러 장, 배경별 */
export const ClipCardSheet: React.FC = () => {
  const panels: Panel[] = (['kraft', 'cork', 'dark'] as const).map((bg, i) => ({bg, x: 1000, y: 130 + i * 310, w: 880, h: 290}));
  return (
    <Sheet title="ClipCard · 영상 한 편" panels={panels}>
      <Cut x={480} y={420} z={2} j={0} seed="big">
        <ClipCard h={500} seed="big">
          <Sample k={1.5} />
        </ClipCard>
      </Cut>
      <Label x={480} y={700}>h 500 · children</Label>
      {SEEDS.map((s, i) => (
        <Cut key={s} x={130 + i * 180} y={830} z={2} j={0} seed={'s' + s}>
          <ClipCard h={120} seed={s} />
        </Cut>
      ))}
      <Label x={490} y={920}>h 120 · seed a~e</Label>
      {panels.map(({bg, x, y}) => (
        <g key={bg}>
          <Cut x={x + 220} y={y + 145} z={2} j={0} seed={bg + 'm'}>
            <ClipCard h={220} seed={bg + 'm'}>
              <Sample k={0.65} />
            </ClipCard>
          </Cut>
          {[0, 1, 2].map((i) => (
            <Cut key={i} x={x + 480 + i * 130 - (i === 2 ? 0 : 0)} y={y + 145 + (i % 2 ? 40 : -30)} z={2} j={0} seed={bg + i}>
              <ClipCard h={90 + 30 * (i === 1 ? 0 : 1)} seed={bg + i} />
            </Cut>
          ))}
          <Label x={x + 820} y={y + 36} color={bg === 'dark' ? C.paper : C.ink2}>
            {bg}
          </Label>
        </g>
      ))}
    </Sheet>
  );
};
