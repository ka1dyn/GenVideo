import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {drop, ease, kf, pop, prog, tw, useT} from '../../engine/stop';
import {AiModel, aiHandAt, aiReach} from '../../episode/AiModel';
import {DontKnowBubble} from '../../episode/DontKnowBubble';
import {QuestionCard} from './Cards';

/**
 * 02 (2.4-6.7): 아는 카드에는 당당히 답한다. 낯선 카드가 오자 (5.9) 얼굴이 처음으로 달라지고
 * "몰라요" 말풍선을 제 입으로 내민다. 얼굴과 말풍선은 함께 바뀌어 6.0쯤에 다 보이고 끝까지 그대로.
 */
const AI = {x: 900, y: 860, s: 1.4};
const KNOWN = [2.55, 3.4, 4.25];
const UNK = 5.1;

export const Scene02: React.FC = () => {
  const {t} = useT();
  const dk = t >= 5.88;
  const u = prog(t, 5.78, 5.9, ease.o);
  const rest = aiHandAt('R');
  const tgt: [number, number] = [230, -210];
  const armR = aiReach('R', [rest[0] + (tgt[0] - rest[0]) * u, rest[1] + (tgt[1] - rest[1]) * u]);
  const nod = KNOWN.reduce((a, k) => a + (t > k + 0.15 && t < k + 0.5 ? Math.sin((t - k - 0.15) * 18) * 5 : 0), 0);
  const bp = pop(t, 5.8);
  return (
    <Stage bg="sky">
      {KNOWN.map((k, i) => {
        const d = drop(t, k, 0.25, -60);
        const out = prog(t, k + 0.7, k + 1.0, ease.i);
        return (
          d.o > 0 &&
          out < 1 && (
            <Cut key={i} x={330 - out * 520} y={600 + d.dy} s={d.s * 1.4} z={d.z} j={1} seed={`kc${i}`} r={-3 + i * 3}>
              <QuestionCard seed={`kc${i}`} />
            </Cut>
          )
        );
      })}
      {t >= UNK && (
        <Cut x={330} y={600 + drop(t, UNK, 0.25, -60).dy} s={drop(t, UNK, 0.25, -60).s * 1.4} z={2} j={1} seed="unk" r={4}>
          <QuestionCard unknown seed="unk" />
        </Cut>
      )}
      <Cut x={AI.x} y={AI.y} s={AI.s} z={2} j={0} seed="ai2">
        <AiModel
          seed="ai2"
          face={dk ? 'dunno' : 'sure'}
          gaze={dk ? [-0.55, 0.35] : [0, 0]}
          headTilt={dk ? -4 : nod}
          {...(dk || u > 0 ? armR : {})}
          holdR={
            dk ? (
              <g transform={`translate(120 -90) scale(${bp})`}>
                <DontKnowBubble state="flat" tail="left" />
              </g>
            ) : undefined
          }
        />
      </Cut>
    </Stage>
  );
};
void kf;
void tw;
