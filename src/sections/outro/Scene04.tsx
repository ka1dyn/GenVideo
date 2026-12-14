import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughRect} from '../../engine/rough';
import {drop, ease, kf, pop, prog, tw, useT} from '../../engine/stop';
import {AiModel, aiHandAt, aiReach} from '../../episode/AiModel';
import {TrustedDoc} from '../../episode/TrustedDoc';
import {C} from '../../tokens';
import {QuestionCard} from './Cards';
import {Strip} from './Strip';

/**
 * 04 (9.4-14.5): 질문을 받고도 AI는 바로 답하지 않는다. 먼저 문서를 집어 펼쳐 읽고(11.74), 그다음에만 답 띠가 나온다(13.3).
 * 문서(closed)는 10.0~10.9에 받침 위에서 또렷하게 보인다. 07의 문서와 같은 그림.
 */
const AI = {x: 700, y: 860, s: 1.3};
const DOC_AT: [number, number] = [275, -160]; // AI 기준, 받침 위 닫힌 문서의 가운데
const READ_R: [number, number] = [104, -120];
const READ_L: [number, number] = [-104, -120];
const pair = (t: number, keys: [number, [number, number]][]): [number, number] => [
  kf(t, keys.map(([k, v]) => [k, v[0]] as [number, number]), ease.io),
  kf(t, keys.map(([k, v]) => [k, v[1]] as [number, number]), ease.io),
];

export const Scene04: React.FC = () => {
  const {t} = useT();
  const restR = aiHandAt('R');
  const restL = aiHandAt('L');
  const r = pair(t, [
    [9.6, restR],
    [10.2, [150, -250]],
    [10.8, [150, -250]],
    [11.3, DOC_AT],
    [11.72, READ_R],
    [13.0, READ_R],
    [13.35, restR],
  ]);
  const l = pair(t, [
    [11.3, restL],
    [11.74, READ_L],
    [13.0, READ_L],
    [13.35, restL],
  ]);
  const lean = kf(t, [[10.5, 0], [11.0, 12], [11.3, 12], [11.7, 0]], ease.io);
  const gaze: [number, number] = [
    kf(t, [[9.42, 0], [9.6, -0.8], [10.15, -0.8], [10.4, 0.8], [11.3, 0.8], [11.75, 0], [12.0, -0.45], [12.6, 0.45], [13.0, 0], [13.3, 0]], ease.io),
    kf(t, [[9.42, 0], [11.7, 0.2], [11.9, 0.75], [12.9, 0.75], [13.1, 0]], ease.io),
  ];
  const docOnStool = (t >= 10.0 && t < 11.3) || t >= 13.05;
  const closedInHand = t >= 11.3 && t < 11.74;
  const openInHand = t >= 11.74 && t < 13.0;
  const stoolPop = t >= 13.05 ? pop(t, 13.05) : pop(t, 10.0);
  const card = drop(t, 9.45, 0.25, -70);
  const len = tw(t, 13.3, 14.3, 0, 1200, ease.o);
  const mouthY = AI.y - 300 * AI.s;
  return (
    <Stage bg="blueprint">
      {t >= 9.45 && (
        <Cut x={300} y={600 + card.dy} s={card.s * 1.4} z={card.z} j={1} seed="q4" r={-3}>
          <QuestionCard seed="q4" />
        </Cut>
      )}
      <Cut x={AI.x} y={mouthY} z={1} j={0.5} seed="s4">
        <Strip len={len} scroll={Math.max(0, t - 13.3) * 300} h={80} seed="strip4" />
      </Cut>
      {t >= 10.0 && (
        <>
          <Cut x={AI.x + DOC_AT[0] * AI.s} y={AI.y + (DOC_AT[1] + 76) * AI.s + 42} z={2} j={0.3} seed="stool">
            <path d={roughRect(-90, -28, 180, 70, 6, 'stool', 1.5)} fill={C.kraft} stroke={C.kraftDark} strokeWidth={3} />
          </Cut>
          {docOnStool && (
            <Cut x={AI.x + DOC_AT[0] * AI.s} y={AI.y + (DOC_AT[1] + 76) * AI.s + 14} s={AI.s * 0.6 * stoolPop} z={2} j={0.5} seed="doc4">
              <TrustedDoc state="closed" seed="doc4" />
            </Cut>
          )}
        </>
      )}
      <Cut x={AI.x} y={AI.y} s={AI.s} z={2} j={0} seed="ai4">
        <AiModel
          seed="ai4"
          gaze={gaze}
          lean={lean}
          {...aiReach('R', r, 1, lean)}
          {...aiReach('L', l)}
          holdR={
            closedInHand ? (
              <g transform="translate(0 84) scale(0.6)">
                <TrustedDoc state="closed" seed="doc4" />
              </g>
            ) : undefined
          }
          holdL={
            openInHand ? (
              <g transform="translate(104 70) scale(0.6)">
                <TrustedDoc state="open" seed="doc4" />
              </g>
            ) : undefined
          }
        />
      </Cut>
    </Stage>
  );
};
void prog;
