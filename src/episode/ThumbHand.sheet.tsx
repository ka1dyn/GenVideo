import React from 'react';
import {Cut, Stroke} from '../engine/paper';
import {Label, Sheet, type Panel} from '../sheets/kit';
import {C, LINE} from '../tokens';
import {LockPhone} from './LockPhone';
import {CoverHand, THUMB, ThumbHand} from './ThumbHand';

const mark = (k: number) => {
  const {tip, wrist, angle} = THUMB[k];
  const a = (angle * Math.PI) / 180;
  const far = [tip[0] + Math.cos(a) * 130, tip[1] + Math.sin(a) * 130];
  return (
    <g key={k}>
      <Stroke d={`M${tip[0]},${tip[1]} L${far[0]},${far[1]}`} color={C.red} w={LINE.marker} p={1} />
      <circle cx={far[0]} cy={far[1]} r={12} fill={C.red} />
      <circle cx={wrist[0]} cy={wrist[1]} r={12} fill={C.red} />
    </g>
  );
};

/** ThumbHand: 키별 엄지와 손목, 누름, 가림 종이 위 마커, 덮는 손 (cream, kraft) */
export const ThumbHandSheet: React.FC = () => {
  const panels: Panel[] = [{bg: 'kraft', x: 1380, y: 110, w: 520, h: 780}];
  const s = 0.6;
  const one = (k: number, x: number, press: number, cover: boolean, label: string, marks = false) => (
    <g>
      <Label x={x} y={150}>{label}</Label>
      <Cut x={x} y={380} s={s} z={2} j={0} seed={'p' + k + x}>
        <ThumbHand target={k} press={press} seed={'h' + k}>
          <LockPhone cover={cover} filled={2} />
          {marks ? mark(k) : null}
        </ThumbHand>
      </Cut>
    </g>
  );
  return (
    <Sheet title="ThumbHand · 쥐고 누르는 손" panels={panels}>
      {one(1, 170, 0, true, "key 1 + 마커", true)}
      {one(9, 470, 0, true, "key 9 + 마커", true)}
      {one(5, 790, 1, false, 'key 5 · press 1')}
      {one(0, 1100, 0, false, 'key 0 · press 0')}
      {/* kraft: 작은 크기와 덮는 손 */}
      <Cut x={1520} y={330} s={0.3} z={2} j={0} seed="sm1">
        <ThumbHand target={1} seed="s1">
          <LockPhone filled={3} />
        </ThumbHand>
      </Cut>
      <Cut x={1720} y={330} s={0.3} z={2} j={0} seed="sm9">
        <ThumbHand target={9} seed="s9">
          <LockPhone cover />
        </ThumbHand>
      </Cut>
      <Label x={1640} y={150}>kraft · 200px</Label>
      <Cut x={1600} y={690} s={0.3} z={2} j={0} seed="cv">
        <LockPhone filled={1} />
      </Cut>
      <Cut x={1630} y={720} s={0.3} r={-12} z={3} j={0} seed="ch">
        <CoverHand />
      </Cut>
      <Label x={1640} y={520}>CoverHand</Label>
    </Sheet>
  );
};
