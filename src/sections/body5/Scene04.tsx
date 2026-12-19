import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {drop, ease, kf, tw, useT} from '../../engine/stop';
import {roughPoly, type Pt} from '../../engine/rough';
import {C} from '../../tokens';
import {HeapDocs, PHOTO_HEAP_S, PILE_PHOTO, PilePhoto} from './parts';

// 04 (11.85-14.10) 이 조각들을 사진 한 장으로 찍어: 띠 더미 위로 사진 틀이 조여 들고 찰칵
const CX = 960;
const CY = 490;

const Bracket: React.FC<{x: number; y: number; sx: number; sy: number}> = ({x, y, sx, sy}) => (
  <path d={`M${x + sx * 90},${y} L${x},${y} L${x},${y + sy * 90}`} fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="butt" strokeLinejoin="miter" />
);

const star = (cx: number, cy: number, r0: number, r1: number, n: number): Pt[] =>
  Array.from({length: n * 2}, (_, i): Pt => {
    const a = (i / (n * 2)) * Math.PI * 2;
    const r = i % 2 ? r0 : r1;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });

export const Scene04: React.FC = () => {
  const {t} = useT();
  const d = drop(t, 11.85, 0.3, -60, 2);
  const frame = kf(t, [[12.6, 1], [13.5, 0]], ease.io); // 1 넓은 틀, 0 사진 크기
  const hw = PILE_PHOTO.iw / 2 + (1 - 0) * 0 + frame * 520;
  const hh = PILE_PHOTO.ih / 2 + frame * 270;
  const flash = t >= 13.55 && t < 13.78;
  const card = t < 13.72 ? 0 : tw(t, 13.72, 13.95, 0, 1, ease.back);
  return (
    <Stage bg="cream" cam={{x: 960, y: 500, s: 1.3}} bgRect={[-400, -300, 2800, 1700]}>
      {card <= 0 && (
        <g>
          <Cut x={CX} y={CY + d.dy} z={0} s={d.s * PHOTO_HEAP_S} o={d.o} j={0.4} seed="b5pile4">
            <HeapDocs uid={`b5h4-${Math.round(t * 100)}`} boil={0.4} />
          </Cut>
          {t > 12.5 && (
            <g>
              <Bracket x={CX - hw} y={CY - hh} sx={1} sy={1} />
              <Bracket x={CX + hw} y={CY - hh} sx={-1} sy={1} />
              <Bracket x={CX - hw} y={CY + hh} sx={1} sy={-1} />
              <Bracket x={CX + hw} y={CY + hh} sx={-1} sy={-1} />
            </g>
          )}
        </g>
      )}
      {flash && (
        <Cut x={CX} y={CY} z={0} j={0.6} seed="b5flash" r={t > 13.66 ? 14 : 0}>
          <path d={roughPoly(star(0, 0, 300, 520, 10), 'b5star', 1, 6)} fill={C.white} stroke={C.yellowSoft} strokeWidth={10} />
        </Cut>
      )}
      {card > 0 && (
        <Cut x={CX} y={CY} s={0.9 + 0.1 * card} r={-1.5 * card} z={3} seed="b5card">
          <PilePhoto uid={`b5p4-${Math.round(t * 100)}`} />
        </Cut>
      )}
    </Stage>
  );
};
