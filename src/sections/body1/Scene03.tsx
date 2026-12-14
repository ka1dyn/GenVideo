import React from 'react';
import {Stage, Cut, Stroke} from '../../engine/paper';
import {useT, drop, tw, ease, kf, prog} from '../../engine/stop';
import {C} from '../../tokens';
import {roughRect} from '../../engine/rough';
import {AiModel, aiReach, aiHandAt} from '../../episode/AiModel';
import {WordTile} from './parts';

const MX = 1560;
const MY = 880;
const MS = 1.2;
const ROW_Y = [470, 570, 670];
const START = [9.0, 10.15, 11.3];
const TW = 200;
const TH = 88;
const GAP = 18;
const XS = [620, 838, 1056, 1274];
const ANS = [C.yellow, C.greenLight, C.blueLight];
const LEN = [[1, 1, 1], [2, 1, 1], [1, 2, 1]];

const toModel = (x: number, y: number): [number, number] => [(x - MX) / MS, (y - MY) / MS];

/** 8.8–13.1 AI 모델이 문장 띠의 가려진 마지막 칸을 제 손으로 열어 맞았는지 확인하고, 다음 띠로 되풀이한다 */
export const Scene03: React.FC = () => {
  const {t} = useT();
  // 손 위치: 쉬는 자리에서 덮개 쪽으로 갔다 돌아온다
  const rest = aiHandAt('L', {});
  let r = 0;
  while (r < 2 && t >= START[r + 1]) r++;
  const s = START[r];
  const w = kf(t, [[s + 0.3, 0], [s + 0.55, 1], [s + 0.85, 1], [s + 1.1, 0]]);
  const sweep = tw(t, s + 0.6, s + 0.85, 0, 1, ease.io);
  const flapPt = toModel(XS[3] + 60 - sweep * 120, ROW_Y[r]);
  const tgt: [number, number] = [rest[0] + (flapPt[0] - rest[0]) * w, rest[1] + (flapPt[1] - rest[1]) * w];
  const pose = aiReach('L', tgt, 1);
  const lastEnd = START[2] + 1.1;
  return (
    <Stage bg="kraft">
      {ROW_Y.map((y, k) => {
        const d = drop(t, START[k], 0.25, -50);
        const open = tw(t, START[k] + 0.6, START[k] + 0.85, 0, 1, ease.o);
        return (
          <g key={k}>
            {[0, 1, 2].map((i) => (
              <Cut key={i} x={XS[i]} y={y + d.dy} z={d.z} s={d.s} o={d.o} seed={`w${k}${i}`} j={0.5}>
                <WordTile w={TW} h={TH} seed={`wt${k}${i}`} lines={LEN[k][i]} />
              </Cut>
            ))}
            <Cut x={XS[3]} y={y + d.dy} z={d.z} s={d.s} o={d.o} seed={`a${k}`} j={0.5}>
              <WordTile w={TW} h={TH} fill={ANS[k]} seed={`wa${k}`} lines={1} />
            </Cut>
            <Cut x={XS[3] - TW / 2 - 3 - open * 12} y={y + d.dy - open * 6} sx={1 - open * 1.1} z={open > 0.05 ? 3 : d.z} s={d.s} o={d.o} seed={`f${k}`} j={0.5}>
              <path d={roughRect(0, -TH / 2 - 3, TW + 6, TH + 6, 6, `flap${k}`, 1.3)} fill={C.kraftDark} stroke={C.ink} strokeWidth={4} />
              <Stroke d="M 78 -16 C 78 -38 122 -38 122 -14 C 122 2 100 6 100 22" color={C.cream} w={9} />
              <circle cx={100} cy={36} r={5} fill={C.cream} />
            </Cut>
            <g transform={`translate(430 ${y})`}>
              <Stroke d="M -26 2 L -8 22 L 30 -22" color={C.green} w={14} p={prog(t, START[k] + 0.85, START[k] + 1.0, ease.o)} />
            </g>
          </g>
        );
      })}
      <g transform={`translate(${MX} ${MY}) scale(${MS})`}>
        <AiModel
          {...pose}
          gaze={[-0.8, 0.2]}
          headTilt={t > lastEnd ? kf(t, [[lastEnd, 0], [lastEnd + 0.3, 8], [lastEnd + 0.6, 0]]) : kf(t, [[s + 0.85, 0], [s + 1.0, 6], [s + 1.15, 0]])}
          blink={Math.floor(t * 6) % 13 === 5}
        />
      </g>
    </Stage>
  );
};
