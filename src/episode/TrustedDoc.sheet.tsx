import React from 'react';
import {Cut} from '../engine/paper';
import {Label, Sheet} from '../sheets/kit';
import {C, LINE} from '../tokens';
import {AiModel, aiReach} from './AiModel';
import {AnswerSheet} from './AnswerSheet';
import {TRUSTED_DOC, TrustedDoc, type TrustedDocState} from './TrustedDoc';

const [TX, TY] = TRUSTED_DOC.thread;

const One: React.FC<{x: number; y: number; state: TrustedDocState; s?: number}> = ({x, y, state, s = 1}) => (
  <Cut x={x} y={y} s={s} z={2} j={0} seed={state}>
    {state === 'hung' ? <path d={`M${TX},${TY - 150}V${TY}`} stroke={C.ink2} strokeWidth={LINE.string} fill="none" /> : null}
    <TrustedDoc state={state} />
  </Cut>
);

/** 화면 속 크기(1배)의 세 상태, 멀리서 본 크기, AnswerSheet와 AiModel 옆 */
export const TrustedDocSheet: React.FC = () => (
  <Sheet title="TrustedDoc · 믿을 만한 문서" panels={[{bg: 'sky', x: 1040, y: 0, w: 880, h: 1080}]}>
    <path d="M60,560H1000" stroke={C.gray} strokeWidth={3} />
    <One x={190} y={560} state="closed" />
    <One x={530} y={560} state="open" />
    <One x={870} y={560} state="hung" />
    <Label x={190} y={600}>closed</Label>
    <Label x={530} y={600}>open</Label>
    <Label x={870} y={600}>hung (실은 시트에서만)</Label>

    <One x={130} y={960} s={0.4} state="closed" />
    <One x={290} y={960} s={0.4} state="open" />
    <One x={440} y={960} s={0.4} state="hung" />
    <Label x={285} y={1000}>멀리 (s 0.4)</Label>
    <Cut x={640} y={830} s={0.4} z={2} j={0} seed="ans">
      <AnswerSheet seed="ans" />
    </Cut>
    <One x={870} y={970} state="closed" />

    <One x={1170} y={480} state="closed" />
    <One x={1480} y={480} state="open" />
    <One x={1790} y={480} state="hung" />
    <Cut x={1230} y={1060} z={2} j={0} seed="ai1">
      <AiModel seed="ai1" boil={0} {...aiReach('R', [160, -150], -1)} holdR={<g transform="translate(62 80) scale(0.6)"><TrustedDoc /></g>} />
    </Cut>
    <Cut x={1700} y={1060} z={2} j={0} seed="ai2">
      <AiModel seed="ai2" boil={0} gaze={[0, 1]} {...aiReach('L', [-104, -120])} {...aiReach('R', [104, -120])} holdL={<g transform="translate(104 70) scale(0.6)"><TrustedDoc state="open" /></g>} />
    </Cut>
    <Label x={1480} y={560}>들었을 때 (s 0.6)</Label>
  </Sheet>
);
