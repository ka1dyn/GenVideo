import React from 'react';
import {Cut} from '../engine/paper';
import {roughRect} from '../engine/rough';
import {Label, Sheet, type Panel} from '../sheets/kit';
import {C} from '../tokens';
import {PEN, PenHand} from './PenHand';

/** PenHand: dip 0/1, lean -1/1, 펜 끝에서 위로 200px에서 자른 영상 틀 (cream, 회색, kraft) */
export const PenHandSheet: React.FC = () => {
  const panels: Panel[] = [{bg: 'kraft', x: 1160, y: 110, w: 720, h: 900}];
  const s = 0.45;
  const tipY = 900;
  const one = (x: number, dip: number, lean: number, label: string) => (
    <g>
      <Label x={x + 60} y={tipY + 50}>{label}</Label>
      <circle cx={x} cy={tipY} r={6} fill={C.red} />
      <Cut x={x} y={tipY} s={s} z={2} j={0} seed={'p' + x}>
        <PenHand dip={dip} lean={lean} seed={'h' + x} />
      </Cut>
    </g>
  );
  // 영상 틀: 펜 끝에서 위로 200px 아래는 잘린다
  const fs = 0.8;
  const fx = 1440;
  const fTip = 1060;
  const cutY = fTip + PEN.cut * fs;
  return (
    <Sheet title="PenHand · 펜을 쥐고 쓰는 손 (위에서)" panels={panels}>
      <rect x={560} y={150} width={560} height={820} fill={C.grayLight} />
      {one(110, 0, 0, 'dip 0 (듦)')}
      {one(370, 1, 0, 'dip 1 (누름)')}
      {one(640, 1, -1, 'lean -1')}
      {one(900, 1, 1, 'lean 1')}
      <Label x={840} y={190}>회색 위</Label>
      {/* kraft: 영상 틀에서 자른 모습 */}
      <defs>
        <clipPath id="penhand-frame">
          <rect x={1200} y={180} width={640} height={cutY - 180} />
        </clipPath>
      </defs>
      <path d={roughRect(1200, 180, 640, cutY - 180, 6, 'frm', 1)} fill={C.cream} />
      <g clipPath="url(#penhand-frame)">
        <Cut x={fx} y={fTip} s={fs} z={2} j={0} seed="fr">
          <PenHand dip={1} lean={0} seed="fr" />
        </Cut>
      </g>
      <path d={roughRect(1200, 180, 640, cutY - 180, 6, 'frm2', 1)} fill="none" stroke={C.ink} strokeWidth={6} />
      <Label x={1520} y={cutY + 50}>틀 아래 = 펜 끝에서 위로 200px (s 0.8)</Label>
    </Sheet>
  );
};
