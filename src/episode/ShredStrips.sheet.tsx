import React from 'react';
import {Cut} from '../engine/paper';
import {roughRect} from '../engine/rough';
import {Label, Sheet, type Panel} from '../sheets/kit';
import {C} from '../tokens';
import {Shredded, ShredStrips, shredCount, stripX, type StripOffset} from './ShredStrips';

// 검수용 가짜 문서 (시트 전용)
const Doc: React.FC = () => (
  <g>
    <path d={roughRect(0, 0, 300, 390, 4, 'sdoc', 1)} fill={C.white} />
    <path d={roughRect(24, 26, 252, 46, 3, 'sdoch', 0.5)} fill={C.blue} />
    {Array.from({length: 11}, (_, i) => (
      <rect key={i} x={28} y={100 + i * 22} width={i % 4 === 3 ? 140 : 240} height={6} fill={C.gray} />
    ))}
    <path d={roughRect(190, 320, 82, 44, 3, 'sdocs', 0.5)} fill={C.red} />
  </g>
);

/** 흩어진 상태 예: 띠를 좌우로 벌리고 돌린다 */
const scatter = (i: number, n: number): StripOffset => {
  const u = i / (n - 1) - 0.5;
  return {x: u * 150 + Math.sin(i * 2.3) * 24, y: Math.cos(i * 1.7) * 24, r: Math.sin(i * 3.1) * 40 + u * 30};
};
/** 맞춰지는 중: 왼쪽 절반은 제자리 */
const half = (i: number, n: number): StripOffset => (i < n / 2 ? {} : {x: 30 + (i - n / 2) * 8, y: (i % 3) * 22 - 22, r: (i % 2 ? 1 : -1) * 10});

/** 파쇄 띠: 한 줌, 더미, 띠로 자른 문서 */
export const ShredStripsSheet: React.FC = () => {
  const panels: Panel[] = [{bg: 'kraft', x: 360, y: 120, w: 320, h: 330}];
  const n = shredCount(300);
  return (
    <Sheet title="ShredStrips · Shredded" panels={panels}>
      {/* 나무 책상 색 칸 */}
      <rect x={700} y={120} width={340} height={330} fill={C.kraftDark} />
      <rect x={40} y={480} width={1040} height={560} fill={C.kraftDark} />
      {[200, 520, 870].map((x, i) => (
        <Cut key={x} x={x} y={290} z={3} j={0} seed={'hf' + i}>
          <ShredStrips kind="handful" seed={'hf' + i} />
        </Cut>
      ))}
      <Label x={200} y={430}>handful</Label>
      <Cut x={560} y={980} z={2} j={0} seed="pile">
        <ShredStrips kind="pile" w={900} seed="pile" />
      </Cut>
      <Label x={560} y={1025} color={C.paper}>pile w=900</Label>

      <Cut x={1290} y={360} z={2} j={0} seed="d0">
        <Shredded uid="sh-sheet-0" w={300} h={390}>
          <Doc />
        </Shredded>
      </Cut>
      <Label x={1290} y={600}>Shredded 오프셋 0</Label>
      <Cut x={1680} y={360} z={2} j={0} seed="d1">
        <Shredded uid="sh-sheet-1" w={300} h={390} offsets={half}>
          <Doc />
        </Shredded>
      </Cut>
      <Label x={1680} y={600}>맞춰지는 중</Label>
      <Cut x={1480} y={820} z={2} j={0} seed="d2">
        <Shredded uid="sh-sheet-2" w={300} h={390} offsets={scatter}>
          <Doc />
        </Shredded>
      </Cut>
      <Label x={1480} y={1062}>흩어짐 · {n}가닥 · 띠 0 가운데 x={stripX(0, 300)}</Label>
    </Sheet>
  );
};
