import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {Astra} from '../../episode/Astra';
import {BillSheet} from '../../episode/BillSheet';
import {ShredStrips, Shredded} from '../../episode/ShredStrips';
import {drop, ease, kf, prog, rnd, useT} from '../../engine/stop';
import {lookAt} from './parts';

// 07 (17.44-19.87) 문서 대신 조각을 보기 시작했습니다: 반듯한 서류가 띠로 쏟아져 더미가 되고, AI가 그 위로 몸을 숙인다
const AX = 1400;
const AY = 330;

export const Scene07: React.FC = () => {
  const {t} = useT();
  const pd = drop(t, 17.85, 0.3, 120, 2);
  const lean = kf(t, [[17.44, 0.2], [18.3, 0.8]], ease.io);
  const lid = kf(t, [[17.44, 1], [18.3, 1.25]], ease.io);
  const nod = kf(t, [[17.9, 0], [18.4, 0.5]], ease.io);
  const tilt = kf(t, [[18.3, 0], [18.7, 6], [19.2, -4]], ease.io);
  const docIn = drop(t, 17.1, 0.2, -30, 2);
  return (
    <Stage bg="kraft">
      <Cut x={620} y={400 + docIn.dy} s={1.3 * docIn.s} z={2} j={0.8} seed="o7doc">
        <Shredded
          uid="o7sh"
          w={300}
          h={390}
          seed="o7s"
          boil={0.5}
          offsets={(i, n) => {
            const p = prog(t, 17.6 + (i / n) * 0.22, 17.6 + (i / n) * 0.22 + 0.38, ease.i);
            const shiver = t > 17.5 && t < 17.62 ? (i % 2 ? 1 : -1) * 6 : 0;
            return {x: (rnd('o7x' + i) - 0.5) * 70 * p, y: 760 * p + shiver, r: (rnd('o7r' + i) - 0.5) * 50 * p};
          }}
        >
          <BillSheet seed="o7bill" />
        </Shredded>
      </Cut>
      <Cut x={900} y={1010 + pd.dy} z={pd.z} s={pd.s} o={pd.o} j={0.5} seed="o7pile">
        <ShredStrips kind="pile" w={1150} seed="o7pl" boil={0.4} />
      </Cut>
      <Cut x={AX} y={AY} z={3} seed="o7astra">
        <Astra size={520} look={lookAt(AX, AY, [900, 800], {size: 520, lean, tilt, nod})} lean={lean} lid={lid} nod={nod} tilt={tilt} seed="o7a" />
      </Cut>
    </Stage>
  );
};
