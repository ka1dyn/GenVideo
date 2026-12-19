import React from 'react';
import {Cut} from '../engine/paper';
import {Label, Sheet, type Panel} from '../sheets/kit';
import {C} from '../tokens';
import {BillSheet} from './BillSheet';
import {Shredded, type StripOffset} from './ShredStrips';

const scatter = (i: number, n: number): StripOffset => {
  const u = i / (n - 1) - 0.5;
  return {x: u * 70 + Math.sin(i * 2.3) * 14, y: Math.cos(i * 1.7) * 26, r: Math.sin(i * 3.1) * 35 + u * 25};
};

/** 청구서: cream 위, 책상(kraft) 위, 띠로 잘린 모습 */
export const BillSheetSheet: React.FC = () => {
  const panels: Panel[] = [{bg: 'kraft', x: 520, y: 120, w: 440, h: 520}];
  return (
    <Sheet title="BillSheet · 청구서" panels={panels}>
      <rect x={1000} y={120} width={880} height={520} fill={C.kraftDark} />
      <Cut x={90} y={190} z={2} j={0} seed="c">
        <BillSheet seed="c" />
      </Cut>
      <Label x={240} y={620}>cream</Label>
      <Cut x={590} y={190} z={2} j={0} seed="k">
        <BillSheet seed="k" />
      </Cut>
      <Label x={740} y={620}>kraft</Label>
      <Cut x={1210} y={380} z={2} j={0} seed="s0">
        <Shredded uid="bill-sheet-0" w={300} h={390} seed="b0">
          <BillSheet seed="s0" />
        </Shredded>
      </Cut>
      <Cut x={1620} y={380} z={2} j={0} seed="s1">
        <Shredded uid="bill-sheet-1" w={300} h={390} seed="b1" offsets={scatter}>
          <BillSheet seed="s1" />
        </Shredded>
      </Cut>
      <Label x={1430} y={620} color={C.paper}>Shredded: 제자리 · 흩어짐</Label>
      {/* 작게: 화면 속에서 여러 장 중 하나일 때 */}
      <Cut x={165} y={700} z={2} j={0} s={0.5} seed="m">
        <BillSheet seed="m" />
      </Cut>
      <Label x={240} y={930}>0.5배</Label>
    </Sheet>
  );
};
