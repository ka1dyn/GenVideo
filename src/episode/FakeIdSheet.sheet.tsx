import React from 'react';
import {Cut} from '../engine/paper';
import {Label, Sheet, type Panel} from '../sheets/kit';
import {C} from '../tokens';
import {FakeIdSheet, FAKE_ID} from './FakeIdSheet';
import {Shredded, type StripOffset} from './ShredStrips';

const scatter = (i: number, n: number): StripOffset => {
  const u = i / (n - 1) - 0.5;
  return {x: u * 160 + Math.sin(i * 2.3) * 24, y: Math.cos(i * 1.7) * 26, r: Math.sin(i * 3.1) * 40 + u * 30};
};

/** 가짜 신분증: cream, kraft, 나무 책상 위 / 띠로 잘림 */
export const FakeIdSheetSheet: React.FC = () => {
  const panels: Panel[] = [{bg: 'kraft', x: 480, y: 140, w: 420, h: 480}];
  const {w, h} = FAKE_ID;
  return (
    <Sheet title="FakeIdSheet" panels={panels}>
      <rect x={940} y={140} width={420} height={480} fill={C.kraftDark} />
      {[250, 690, 1150].map((x, i) => (
        <Cut key={x} x={x} y={380} z={2} j={0} seed={'fi' + i}>
          <g transform={`translate(${-w / 2} ${-h / 2})`}>
            <FakeIdSheet seed={'fi' + (i === 2 ? 'b' : '')} />
          </g>
        </Cut>
      ))}
      <Label x={250} y={605}>cream</Label>
      <Label x={690} y={605}>kraft</Label>
      <Label x={1150} y={605} color={C.paper}>책상 · seed 다름</Label>
      <Cut x={1640} y={380} z={2} j={0} seed="fis">
        <Shredded uid="fakeid-sheet-s" w={w} h={h} offsets={scatter}>
          <FakeIdSheet />
        </Shredded>
      </Cut>
      <Label x={1640} y={640}>Shredded 흩어짐</Label>
      {/* 화면 속 작은 크기 (네 장이 한 줄일 때) */}
      <Cut x={400} y={860} s={0.55} z={2} j={0} seed="fism">
        <g transform={`translate(${-w / 2} ${-h / 2})`}>
          <FakeIdSheet />
        </g>
      </Cut>
      <Label x={400} y={1000}>0.55배</Label>
    </Sheet>
  );
};
