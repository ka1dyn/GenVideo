import React from 'react';
import {Cut} from '../engine/paper';
import {Label, Sheet, type Panel} from '../sheets/kit';
import {C} from '../tokens';
import {SHRED, ShredDoc, Shredder, StripPile} from './Shredder';

/** Shredder: 멈춤(빈 통), 정방향 파쇄 중, 거꾸로(넘친 더미) · 서류 네 장 · 단독 더미 (sky, cream) */
export const ShredderSheet: React.FC = () => {
  const panels: Panel[] = [{bg: 'cream', x: 1000, y: 110, w: 900, h: 950}];
  const base = 1040;
  return (
    <Sheet title="Shredder · 파쇄기, 서류, 조각 더미" bg="sky" panels={panels}>
      {/* 1. 멈춤, 빈 통 */}
      <Cut x={250} y={base} z={2} j={0} seed="a">
        <Shredder seed="a" pile={0} />
        <g transform={`translate(${SHRED.slot.x},${SHRED.slot.y})`}>
          <ShredDoc kind="tax" cut={0} seed="a" />
        </g>
      </Cut>
      <Label x={250} y={170}>
        멈춤 · pile 0 · tax cut 0
      </Label>
      {/* 2. 정방향 파쇄 중 */}
      <Cut x={730} y={base} z={2} j={0} seed="b">
        <Shredder seed="b" pile={0.45} run dir={1} flow={0.3} />
        <g transform={`translate(${SHRED.slot.x},${SHRED.slot.y})`}>
          <ShredDoc kind="bill" cut={0.45} seed="b" />
        </g>
      </Cut>
      <Label x={730} y={170}>
        run dir 1 · pile 0.45 · bill cut 0.45
      </Label>
      {/* 3. 거꾸로, 넘친 더미 (cream) */}
      <Cut x={1240} y={base} z={2} j={0} seed="c">
        <Shredder seed="c" pile={1} run dir={-1} flow={0.3} />
        <g transform={`translate(${SHRED.slot.x},${SHRED.slot.y})`}>
          <ShredDoc kind="dog" cut={0.35} seed="c" />
        </g>
      </Cut>
      <Label x={1240} y={170}>
        run dir -1 · pile 1 · dog cut 0.35
      </Label>
      {/* 신분증 단독 */}
      <Cut x={1680} y={380} r={-3} z={2} j={0} seed="d">
        <ShredDoc kind="id" seed="d" />
      </Cut>
      <Label x={1680} y={415}>
        id · 230
      </Label>
      {/* 더미 단독 */}
      <Cut x={1600} y={805} z={2} j={0} seed="e">
        <StripPile size={300} fill={1} seed="c" />
      </Cut>
      <Label x={1600} y={838}>
        StripPile 300 · seed c (통 속과 같음)
      </Label>
      <Cut x={1800} y={1000} z={2} j={0} seed="f">
        <StripPile size={150} fill={1} seed="f" />
      </Cut>
      <Cut x={1530} y={1000} z={2} j={0} seed="g">
        <StripPile size={300} fill={0.4} seed="g" />
      </Cut>
      <Label x={1650} y={1040} color={C.ink2}>
        StripPile 300 fill 0.4 · 150
      </Label>
    </Sheet>
  );
};
