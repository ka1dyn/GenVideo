import React from 'react';
import {Cut} from '../engine/paper';
import {Label, Sheet, type Panel} from '../sheets/kit';
import {C} from '../tokens';
import {Shredded, type StripOffset} from './ShredStrips';
import {TAX_H, TAX_W, TaxSheet} from './TaxSheet';

const scatter = (i: number, n: number): StripOffset => {
  const u = i / (n - 1) - 0.5;
  return {x: u * 150 + Math.sin(i * 2.3) * 24, y: Math.cos(i * 1.7) * 24, r: Math.sin(i * 3.1) * 40 + u * 30};
};

/** 세금 서류: cream, kraft 위 원본과 띠로 흩어진 모습 */
export const TaxSheetSheet: React.FC = () => {
  const panels: Panel[] = [{bg: 'kraft', x: 980, y: 120, w: 900, h: 900}];
  return (
    <Sheet title="TaxSheet · 세금 서류" panels={panels}>
      <Cut x={300} y={480} z={2} j={0} seed="c0">
        <g transform={`translate(${-TAX_W / 2} ${-TAX_H / 2})`}>
          <TaxSheet />
        </g>
      </Cut>
      <Label x={300} y={720}>cream · 원본</Label>
      <Cut x={720} y={480} z={2} j={0} seed="c1">
        <Shredded uid="tax-sheet-c" w={TAX_W} h={TAX_H} offsets={scatter}>
          <TaxSheet />
        </Shredded>
      </Cut>
      <Label x={720} y={760}>cream · 흩어짐</Label>
      <Cut x={1210} y={480} z={2} j={0} seed="k0">
        <Shredded uid="tax-sheet-k0" w={TAX_W} h={TAX_H}>
          <TaxSheet />
        </Shredded>
      </Cut>
      <Label x={1210} y={720} color={C.ink}>kraft · Shredded 제자리</Label>
      <Cut x={1640} y={480} z={2} j={0} seed="k1">
        <Shredded uid="tax-sheet-k1" w={TAX_W} h={TAX_H} offsets={scatter}>
          <TaxSheet />
        </Shredded>
      </Cut>
      <Label x={1640} y={760} color={C.ink}>kraft · 흩어짐</Label>
      <Cut x={1430} y={900} z={2} j={0} s={0.45} seed="k2">
        <Shredded uid="tax-sheet-k2" w={TAX_W} h={TAX_H}>
          <TaxSheet />
        </Shredded>
      </Cut>
      <Label x={1430} y={1000} color={C.ink}>작게 (0.45)</Label>
    </Sheet>
  );
};
