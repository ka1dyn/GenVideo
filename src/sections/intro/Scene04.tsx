import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughPoly, roughRect} from '../../engine/rough';
import {drop, tw, useT, ease} from '../../engine/stop';
import {AiModel, aiReach} from '../../episode/AiModel';
import {CaseFile} from '../../episode/CaseFile';
import {blinking} from '../../shared/characters/presets';
import {C} from '../../tokens';

const FILES = [
  {x: 1080, t0: 8.5},
  {x: 1370, t0: 9.0},
  {x: 1660, t0: 9.45},
];

/** 04 판례를 지어낸다: AI가 술술 써 내려갈 때마다 번듯한 서류철이 하나씩 내려앉는다 */
export const Scene04: React.FC = () => {
  const {t, idx} = useT();
  const wig = Math.sin(idx * 1.3) * 6;
  const pose = aiReach('R', [170 + wig, -100 + wig * 0.6], -1);
  const pen = (
    <path d={roughPoly([[-4, 40], [-9, 24], [-9, -50], [9, -50], [9, 24], [4, 40]], 'pen', 0.4)} fill={C.yellow} transform="rotate(30)" />
  );
  const n = Math.max(0, Math.min(5, Math.floor((t - 8.35) / 0.22)));
  const page = (
    <g transform="translate(-10,-50)">
      <path d={roughRect(-50, -70, 100, 130, 3, 'pg', 0.6)} fill={C.white} />
      {Array.from({length: n}).map((_, i) => (
        <path key={i} d={roughRect(-36, -52 + i * 22, 72 - (i % 2) * 18, 8, 2, 'pl' + i, 0.4)} fill={C.ink2} />
      ))}
    </g>
  );
  return (
    <Stage bg="cream">
      <Cut x={500} y={850 + tw(t, 8.2, 8.5, 20, 0, ease.o)} s={1.3} seed="ai04">
        <AiModel seed="ai04" {...pose} gaze={[0.7, 0.8]} headTilt={4} blink={blinking(idx, 4)} holdR={pen} holdL={page} />
      </Cut>
      {FILES.map((f, i) => {
        const d = drop(t, f.t0, 0.3, -160, 2);
        if (t < f.t0 - 0.05) return null;
        return (
          <Cut key={i} x={f.x} y={820 - 155 + d.dy} s={0.62 * d.s} z={d.z} o={d.o} seed={`cf04${i}`} j={0.6}>
            <CaseFile seed={`cf04-${i}`} part="all" open={0} />
          </Cut>
        );
      })}
    </Stage>
  );
};
