import React from 'react';
import {Stage, Cut, Stroke} from '../../engine/paper';
import {useT, drop, prog, tw, arc, ease, on} from '../../engine/stop';
import {C} from '../../tokens';
import {roughRect} from '../../engine/rough';
import {SentencePile} from '../../episode/SentencePile';

/** 18.4–22.2 학습 문장 더미에서 멀리 떨어진 빈 땅에 질문 카드가 선다 */
export const Scene05: React.FC = () => {
  const {t} = useT();
  const camS = tw(t, 18.4, 22.2, 1, 1.1, ease.io);
  const camX = tw(t, 18.4, 22.2, 960, 1080, ease.io);
  const u = prog(t, 19.7, 20.4, ease.io);
  const [qx, qy] = arc(u, 1760, 60, 1480, 780, 220);
  const lineP = tw(t, 20.9, 21.7, 0, 0.42, ease.o);
  return (
    <Stage bg="sky" bgRect={[-500, -300, 3000, 1800]} cam={{x: camX, y: 540, s: camS}}>
      <Cut x={0} y={820} z={0} j={0} seed="gr"><rect x={-600} y={0} width={3400} height={600} fill={C.kraftLight} /></Cut>
      <g transform="translate(520 820) scale(0.85)">
        <SentencePile grow={tw(t, 18.4, 19.2, 0.8, 1, ease.o)} />
      </g>
      {on(t, 19.7) ? (
        <Cut x={qx} y={qy} r={(1 - u) * 18} s={0.9 + 0.1 * u} z={u < 1 ? 4 : 2} seed="q" j={0.8}>
          <path d={roughRect(-80, -100, 160, 200, 8, 'qc', 1.4)} fill={C.white} stroke={C.ink} strokeWidth={4} />
          <Stroke d="M -34 -42 C -34 -90 38 -90 38 -44 C 38 -10 0 -8 0 28" color={C.blueDeep} w={14} p={prog(t, 20.1, 20.5)} />
          <circle cx={0} cy={64} r={9} fill={C.blueDeep} />
        </Cut>
      ) : null}
      <Stroke d="M 1090 800 C 1170 790 1230 810 1290 796 C 1330 788 1360 800 1400 794" color={C.ink2} w={7} p={lineP / 0.42} dash="26 22" o={lineP > 0 ? 1 : 0} />
    </Stage>
  );
};
