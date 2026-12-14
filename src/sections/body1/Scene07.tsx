import React from 'react';
import {Stage} from '../../engine/paper';
import {useT, tw, kf, ease} from '../../engine/stop';
import {C} from '../../tokens';
import {AiModel, aiReach} from '../../episode/AiModel';
import {FoldedCreature} from '../../episode/FoldedCreature';

const PX = 1100;
const PY = 500;
const AS = 0.85; // AiModel 크기
const MXW = PX - 560; // AiModel이 서 있는 자리 (확대한 동안에는 화면 밖)
const MYW = 800;
const CY = [-270, -90, 90, 270];

// 칸마다 그리는 구간, 칸 넘기기 시작 (0.45초)
const D0 = [24.3, 25.55, 26.75, 27.95];
const D1 = [25.1, 26.3, 27.5, 28.75];
const TR = [25.1, 26.3, 27.5];
const ZOOM = 2.6;

/** ★ 24.1–끝 접은 종이에 선이 스스로 자라며 칸마다 이어진다. 다 펴고 물러나면 동물과, 그린 AiModel이 함께 드러난다 */
export const Scene07: React.FC = () => {
  const {t} = useT();
  const draw = [0, 1, 2, 3].map((k) => tw(t, D0[k], D1[k], 0, 1, ease.io));
  let unfold: number[] = [1, 0, 0, 0];
  for (let k = 0; k < 3; k++) {
    if (t >= TR[k]) {
      const a = tw(t, TR[k], TR[k] + 0.25, 0, 1, ease.io);
      const b = tw(t, TR[k] + 0.25, TR[k] + 0.45, 0, 1, ease.io);
      unfold = [0, 0, 0, 0];
      unfold[k] = 1 - b;
      unfold[k + 1] = a;
    }
  }
  const rev = t >= 28.85;
  if (rev) unfold = [tw(t, 29.15, 29.4, 0, 1, ease.o), tw(t, 29.0, 29.25, 0, 1, ease.o), tw(t, 28.85, 29.1, 0, 1, ease.o), 1];
  const drawArr = rev ? [1, 1, 1, 1] : draw;

  const camY = rev
    ? tw(t, 28.85, 29.55, PY + CY[3], 570, ease.io)
    : PY + kf(t, [[24.1, CY[0]], [D1[0], CY[0]], [D1[0] + 0.45, CY[1]], [D1[1], CY[1]], [D1[1] + 0.45, CY[2]], [D1[2], CY[2]], [D1[2] + 0.45, CY[3]], [D1[3], CY[3]]]);
  const camX = rev ? tw(t, 28.85, 29.55, PX, PX - 195, ease.io) : PX;
  const camS = rev ? tw(t, 28.85, 29.55, ZOOM, 1.08, ease.io) : ZOOM;

  // 보통 길이의 펜을 세워 든 AiModel. 펜을 눕히면 확대한 동안 화면 왼쪽에 펜 끝이 들어온다
  const pose = aiReach('R', [175, -150], 1);
  const nod = kf(t, [[29.7, 0], [30.0, 5], [30.4, 0]]);
  const pen = (
    <g transform="rotate(-82) translate(-50 0)">
      <rect x={-6} y={-6} width={190} height={12} rx={4} fill={C.mustard} stroke={C.ink} strokeWidth={3} />
      <rect x={160} y={-7} width={24} height={14} rx={3} fill={C.ink} />
      <rect x={0} y={-6} width={14} height={12} fill={C.navy} />
    </g>
  );
  return (
    <Stage bg="cork" bgRect={[-700, -500, 3400, 2000]} cam={{x: camX, y: camY, s: camS}}>
      <g transform={`translate(${PX} ${PY})`}>
        <FoldedCreature draw={drawArr as [number, number, number, number]} unfold={unfold as [number, number, number, number]} />
      </g>
      <g transform={`translate(${MXW} ${MYW}) scale(${AS})`}>
        <AiModel {...pose} headTilt={nod} gaze={[0.3, 0]} holdR={pen} blink={Math.floor(t * 6) % 13 === 4} />
      </g>
    </Stage>
  );
};
