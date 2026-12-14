import React from 'react';
import {Cut} from '../engine/paper';
import {Label, Sheet} from '../sheets/kit';
import {C} from '../tokens';
import {BigHand} from './BigHand';
import {CASE_FILE, CaseFile, caseFileEdge} from './CaseFile';

const judge = {sleeve: C.ink2, sleeveDark: C.ink, side: 'right', r: -62} as const;

/** 손이 표지를 쥐고 들추는 모습 (장면에서 쓰는 차례 그대로) */
const Lifted: React.FC<{x: number; y: number; s: number; open: number; seed: string}> = ({x, y, s, open, seed}) => {
  const edge = caseFileEdge(open);
  const hand = {x: x + (edge.x - 30) * s, y: y + 60 * s, j: 0, seed: seed + 'hand'};
  return (
    <g>
      <Cut x={x} y={y} s={s} z={2} j={0} seed={seed}>
        <CaseFile seed={seed} open={open} part="base" />
      </Cut>
      <Cut {...hand} z={3}>
        <BigHand {...judge} seed={seed} part="back" />
      </Cut>
      <Cut x={x} y={y} s={s} z={0} j={0} seed={seed}>
        <CaseFile seed={seed} open={open} part="cover" />
      </Cut>
      <Cut {...hand} z={0}>
        <BigHand {...judge} seed={seed} part="front" />
      </Cut>
    </g>
  );
};

const SMALL = [
  [110, 0],
  [330, 0.2],
  [560, 0.5],
  [880, 0.7],
] as const;

/** 닫힘, 펼치는 중, 활짝 열림 (화면 속 크기), 손이 쥔 모습, 여섯 부를 겹친 통로, 세 배경 */
export const CaseFileSheet: React.FC = () => {
  const step = CASE_FILE.hole.d / CASE_FILE.w;
  return (
    <Sheet title="CaseFile · 판례 서류철" panels={[{bg: 'sky', x: 1320, y: 690, w: 600, h: 390}]}>
      <rect x={0} y={690} width={1320} height={390} fill={C.shoeBrown} />
      <clipPath id="casefile-sheet-wood">
        <rect x={0} y={690} width={1320} height={390} />
      </clipPath>
      <Cut x={250} y={400} z={2} j={0}>
        <CaseFile seed="a" />
      </Cut>
      <Cut x={750} y={400} z={2} j={0}>
        <CaseFile seed="b" open={0.3} />
      </Cut>
      <Cut x={1660} y={400} z={2} j={0}>
        <CaseFile seed="c" open={1} />
      </Cut>
      <Label x={250} y={128}>open 0</Label>
      <Label x={750} y={118}>open 0.3</Label>
      <Label x={1474} y={128}>open 1</Label>

      <g clipPath="url(#casefile-sheet-wood)">
        {SMALL.map(([x, open]) => (
          <g key={open}>
            <Cut x={x} y={870} s={0.5} z={2} j={0}>
              <CaseFile seed={'w' + open} open={open} />
            </Cut>
            <Label x={x} y={1045} color={C.paper}>{open}</Label>
          </g>
        ))}
        <Lifted x={1110} y={870} s={0.5} open={0.2} seed="h" />
      </g>

      <Cut x={1450} y={870} s={0.5} z={2} j={0}>
        <CaseFile seed="s" />
      </Cut>
      <circle cx={1740} cy={875} r={40} fill={C.yellow} />
      {[5, 4, 3, 2, 1, 0].map((k) => (
        <Cut key={k} x={1740} y={875} s={0.72 * step ** k} z={2} j={0}>
          <CaseFile seed={'t' + k} part="base" />
        </Cut>
      ))}
    </Sheet>
  );
};
