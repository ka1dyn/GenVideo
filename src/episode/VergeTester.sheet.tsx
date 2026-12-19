import React from 'react';
import {Cut} from '../engine/paper';
import {roughRect} from '../engine/rough';
import {Label, Sheet} from '../sheets/kit';
import {Person} from '../shared/characters/Person';
import {CAST, FACE, POSE} from '../shared/characters/presets';
import {C} from '../tokens';
import {VergeTester, type VergeState} from './VergeTester';

const STATES: [VergeState, string][] = [
  ['wait', 'wait · 팔짱'],
  ['offer', 'offer · 펜 내밂'],
  ['surprised', 'surprised · 놀람'],
];

/** 시트 전용 자리표시 펜 (실제 장면에서는 에피소드 Pen을 pen prop으로 준다) */
const StandIn: React.FC = () => (
  <g>
    <path d={roughRect(-4, -52, 8, 64, 3, 'vt-pen', 0.3)} fill={C.ink2} />
    <path d={roughRect(-4, -52, 8, 12, 3, 'vt-cap', 0.3)} fill={C.red} />
  </g>
);

/** 더 버지 기자: 세 상태 (전신, 상반신) + CAST와 나란히 */
export const VergeTesterSheet: React.FC = () => (
  <Sheet title="VergeTester · 더 버지 기자">
    {STATES.map(([s, name], i) => (
      <g key={s}>
        <Cut x={170 + i * 300} y={500} s={1} z={2} j={0} seed={'vt' + s}>
          <VergeTester uid={'sheet-vt-' + s} state={s} pen={s === 'offer' ? <StandIn /> : undefined} boil={0} />
        </Cut>
        <Label x={170 + i * 300} y={545}>
          {name}
        </Label>
        <Cut x={330 + i * 620} y={1270} s={1.8} z={2} j={0} seed={'vtc' + s}>
          <VergeTester uid={'sheet-vtc-' + s} state={s} pen={s === 'offer' ? <StandIn /> : undefined} boil={0} />
        </Cut>
      </g>
    ))}
    <Cut x={1270} y={500} s={1} z={2} j={0} seed="cm">
      <Person uid="sheet-vt-man" look={CAST.man} {...POSE.idle} {...FACE.smile} boil={0} />
    </Cut>
    <Cut x={1500} y={500} s={1} z={2} j={0} seed="vt-mid">
      <VergeTester uid="sheet-vt-cmp" state="wait" {...POSE.idle} handL="open" handR="open" {...FACE.smile} boil={0} />
    </Cut>
    <Cut x={1730} y={500} s={1} z={2} j={0} seed="cw">
      <Person uid="sheet-vt-woman" look={CAST.woman} {...POSE.idle} {...FACE.smile} boil={0} />
    </Cut>
    <Label x={1500} y={545}>
      CAST.man · VergeTester · CAST.woman
    </Label>
  </Sheet>
);
