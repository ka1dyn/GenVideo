import React from 'react';
import {Cut} from '../engine/paper';
import {CAST, FACE, POSE} from '../shared/characters/presets';
import {Person} from '../shared/characters/Person';
import {Label, Sheet, type Panel} from '../sheets/kit';
import {PILE_TOP, SentencePile} from './SentencePile';

const KRAFT: Panel = {bg: 'kraft', x: 600, y: 0, w: 1320, h: 1080};

/** 오른쪽: kraft 위에 실제 크기, PILE_TOP에 작은 사람. 왼쪽: cream 위에 grow 단계 */
export const SentencePileSheet: React.FC = () => (
  <Sheet title="SentencePile" panels={[KRAFT]}>
    <Cut x={1260} y={900} z={2} j={0} seed="pile">
      <SentencePile />
      <g transform={`translate(${PILE_TOP.x} ${PILE_TOP.y}) scale(0.3)`}>
        <Person uid="sheet-pile" look={CAST.man} {...POSE.idle} {...FACE.smile} boil={0} />
      </g>
    </Cut>
    <Label x={1260} y={960}>grow 1 · 실제 크기 · 발은 PILE_TOP</Label>
    {[0.25, 0.6, 1].map((g, i) => (
      <g key={g}>
        <Cut x={300} y={360 + i * 310} s={0.45} z={2} j={0} seed={'pile' + g}>
          <SentencePile grow={g} />
        </Cut>
        <Label x={300} y={396 + i * 310}>{`grow ${g}`}</Label>
      </g>
    ))}
  </Sheet>
);
