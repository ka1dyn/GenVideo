import React from 'react';
import {Cut} from '../engine/paper';
import {C} from '../tokens';
import {Label, Sheet} from '../sheets/kit';
import {FoldedCreature, foldedPenAt} from './FoldedCreature';

/** 첫 칸 그리는 중, 다음 칸으로 넘어온 선 끝, 펴는 중, 완성 (kraft, cream, dark) */
export const FoldedCreatureSheet: React.FC = () => {
  const pen = foldedPenAt(0, 0.45, 'a');
  return (
    <Sheet title="FoldedCreature · 접어 이어 그린 동물" bg="kraft" panels={[{bg: 'cream', x: 660, y: 0, w: 620, h: 1080}, {bg: 'dark', x: 1280, y: 0, w: 640, h: 1080}]}>
      <Cut x={335} y={490} z={2} j={0} seed="a">
        <FoldedCreature seed="a" draw={[0.45, 0, 0, 0]} unfold={1} />
        <circle cx={pen[0]} cy={pen[1]} r={9} fill={C.orange} />
      </Cut>
      <Label x={335} y={365}>1. 첫 칸만 그리는 중 (주황 점 = foldedPenAt)</Label>

      <Cut x={335} y={600} z={2} j={0} seed="b">
        <FoldedCreature seed="b" draw={1} unfold={[0, 1, 0, 0]} />
      </Cut>
      <Label x={335} y={655}>2. 선 끝만 넘어온 다음 칸: draw 1 unfold [0, 1, 0, 0]</Label>

      <Cut x={335} y={720} z={2} j={0} seed="c">
        <FoldedCreature seed="c" draw={[1, 1, 0.8, 0]} unfold={[0, 0, 1, 0]} />
      </Cut>
      <Label x={335} y={950}>색칠하는 중: draw [1, 1, 0.8, 0]</Label>

      <Cut x={970} y={540} z={2} j={0} seed="d">
        <FoldedCreature seed="d" unfold={[0.4, 0.6, 0.8, 1]} />
      </Cut>
      <Label x={970} y={960}>펴는 중: unfold [0.4, 0.6, 0.8, 1]</Label>

      <Cut x={1600} y={540} z={2} j={0} seed="e">
        <FoldedCreature seed="e" />
      </Cut>
      <Label x={1600} y={960} color={C.paper}>3. 완성: draw 4 unfold 4</Label>
    </Sheet>
  );
};
