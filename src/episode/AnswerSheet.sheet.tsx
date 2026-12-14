import React from 'react';
import {Cut} from '../engine/paper';
import {CAST, FACE, POSE} from '../shared/characters/presets';
import {Person} from '../shared/characters/Person';
import {Label, Sheet} from '../sheets/kit';
import {C, LINE} from '../tokens';
import {ANSWER_SHEET_THREADS, AnswerSheet} from './AnswerSheet';

/** 기준 크기, 손에 들린 크기, 실을 맬 자리 (cream, sky) */
export const AnswerSheetSheet: React.FC = () => (
  <Sheet title="AnswerSheet · AI 답변 종이" panels={[{bg: 'sky', x: 1000, y: 0, w: 920, h: 1080}]}>
    <Cut x={360} y={500} z={2} j={0} seed="a">
      <AnswerSheet seed="a" />
    </Cut>
    <Label x={360} y={880}>높이 640 (s 1)</Label>

    <Cut x={790} y={860} s={0.9} z={2} j={0} seed="p">
      <Person uid="answer-man" look={CAST.man} {...POSE.hold} {...FACE.smile} boil={0} />
    </Cut>
    <Cut x={790} y={640} s={0.34} z={3} j={0} seed="b">
      <AnswerSheet seed="b" />
    </Cut>
    <Label x={790} y={910}>높이 220 (s 0.34)</Label>

    <Cut x={1360} y={500} z={2} j={0} seed="c">
      <AnswerSheet seed="c" />
      {ANSWER_SHEET_THREADS.map(([x, y], i) => (
        <path key={i} d={`M${x},${y}V430`} stroke={C.red} strokeWidth={LINE.string} fill="none" />
      ))}
    </Cut>
    <Label x={1360} y={970}>ANSWER_SHEET_THREADS (빨간 실은 시트에서만)</Label>

    <Cut x={1770} y={500} s={0.34} z={3} j={0} seed="d">
      <AnswerSheet seed="d" />
    </Cut>
    <Label x={1770} y={660}>높이 220</Label>
  </Sheet>
);
