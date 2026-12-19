import React from 'react';
import {Cut} from '../engine/paper';
import {Label, Sheet, type Panel} from '../sheets/kit';
import {C} from '../tokens';
import {ClickChip, ClickPile} from './ClickChip';

/** 딸깍 조각: 펼쳐짐, 날아가는 여러 조각, 무더기, 배경별 */
export const ClickChipSheet: React.FC = () => {
  const panels: Panel[] = (['kraft', 'dark'] as const).map((bg, i) => ({bg, x: 1180, y: 140 + i * 460, w: 700, h: 420}));
  return (
    <Sheet title="ClickChip · 딸깍 조각" panels={panels}>
      {[0, 0.3, 0.6, 1].map((o, i) => (
        <g key={o}>
          <Cut x={140 + i * 170} y={260} z={2} j={0} seed={'o' + i}>
            <ClickChip seed="a" open={o} />
          </Cut>
          <Label x={140 + i * 170} y={340}>
            open {o}
          </Label>
        </g>
      ))}
      {['f1', 'f2', 'f3', 'f4', 'f5'].map((sd, i) => (
        <Cut key={sd} x={140 + i * 190} y={520 - (i % 2) * 40} r={-20 + i * 12} z={3} j={0} seed={sd}>
          <ClickChip seed={sd} />
        </Cut>
      ))}
      <Label x={520} y={620}>
        날아가는 조각 (seed마다)
      </Label>
      {[1, 3, 6, 10, 20].map((n, i) => (
        <g key={n}>
          <Cut x={110 + i * 225} y={940} z={2} j={0} seed={'p' + n}>
            <ClickPile count={n} seed={'p' + n} />
          </Cut>
          <Label x={110 + i * 225} y={985}>
            count {n}
          </Label>
        </g>
      ))}
      {panels.map(({bg, x, y}) => (
        <g key={bg}>
          <Cut x={x + 140} y={y + 200} z={3} j={0} seed={bg + 'c'}>
            <ClickChip seed={bg + 'c'} />
          </Cut>
          <Cut x={x + 320} y={y + 170} s={0.7} r={15} z={3} j={0} seed={bg + 'd'}>
            <ClickChip seed={bg + 'd'} open={0.55} />
          </Cut>
          <Cut x={x + 520} y={y + 360} z={2} j={0} seed={bg + 'p'}>
            <ClickPile count={6} seed={bg + 'p'} />
          </Cut>
          <Label x={x + 620} y={y + 44} color={bg === 'dark' ? C.paper : C.ink2}>
            {bg}
          </Label>
        </g>
      ))}
    </Sheet>
  );
};
