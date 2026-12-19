import React from 'react';
import {Cut} from '../engine/paper';
import {roughRect} from '../engine/rough';
import {Label, Sheet} from '../sheets/kit';
import {C} from '../tokens';
import {SHRED_EXIT, SHRED_SLOT, Shredder} from './Shredder';

/** 파쇄기: 대기, 작동 중(덮개 열림), 띠가 찬 정도 */
export const ShredderSheet: React.FC = () => {
  const base = 615;
  const fills = [0, 0.3, 0.6, 0.85, 1];
  return (
    <Sheet title="Shredder">
      <Cut x={1190} y={base} z={2} j={0} seed="b">
        <Shredder seed="b" on lid={95} fill={0.15} layer="back" />
        {/* 투입구로 들어가는 서류 (층 사이) */}
        <g filter="url(#sh1)">
          <path d={roughRect(SHRED_SLOT.x - 150, SHRED_SLOT.y - 50, 300, 380, 4, 'sdoc', 1)} fill={C.white} />
          <path d={roughRect(SHRED_SLOT.x - 126, SHRED_SLOT.y - 26, 252, 40, 3, 'sdoch', 0.5)} fill={C.blue} />
        </g>
        <Shredder seed="b" on lid={95} fill={0.15} layer="front" />
        <circle cx={SHRED_EXIT.x} cy={SHRED_EXIT.y} r={5} fill={C.red} />
      </Cut>
      <Label x={1190} y={base + 34}>작동 중 · lid 95 · 서류는 back/front 사이</Label>
      <Cut x={720} y={base} z={2} j={0} seed="c">
        <Shredder seed="c" lid={50} />
      </Cut>
      <Label x={720} y={base + 34}>lid 50</Label>
      <Cut x={250} y={base} z={2} j={0} seed="a">
        <Shredder seed="a" />
      </Cut>
      <Label x={250} y={base + 34}>대기</Label>
      <Cut x={1660} y={base} z={2} j={0} seed="d">
        <Shredder seed="d" on fill={1} />
      </Cut>
      <Label x={1660} y={base + 34}>fill 1 · on</Label>

      {/* 책상 면 */}
      <rect x={0} y={665} width={1920} height={430} fill={C.kraftDark} />
      {fills.map((f, i) => (
        <React.Fragment key={f}>
          <Cut x={230 + i * 365} y={1025} z={2} j={0} seed={'f' + i}>
            <g transform="scale(0.6)">
              <Shredder seed={'f' + i} fill={f} />
            </g>
          </Cut>
          <Label x={230 + i * 365} y={1062} color={C.paper}>
            fill {f} (60%)
          </Label>
        </React.Fragment>
      ))}
    </Sheet>
  );
};
