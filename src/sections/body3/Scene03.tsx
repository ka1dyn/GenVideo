import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughPoly} from '../../engine/rough';
import {ease, kf, tw, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {Astra} from '../../episode/Astra';
import {ClipCard} from '../../episode/ClipCard';
import {ThumbHand} from '../../episode/ThumbHand';
import {VergeTester} from '../../episode/VergeTester';

/** 03 10.2–13.3 AI가 머뭇거린다: 눈이 영상과 허공 사이를 오가며 멈칫멈칫 */
const AX = 1060;
const AY = 600;
const AS = 820;
const CLIP: [number, number] = [330, 640];

export const Scene03: React.FC = () => {
  const {t} = useT();
  // 눈 목표: 영상 쪽 ↔ 허공(위) ↔ 영상 ... 멈칫멈칫
  const looks: [number, [number, number]][] = [
    [10.2, [CLIP[0] - AX, CLIP[1] - AY]],
    [10.75, [260, -330]],
    [11.15, [CLIP[0] - AX, CLIP[1] - AY]],
    [11.6, [-120, -380]],
    [11.95, [CLIP[0] - AX, CLIP[1] - AY]],
    [12.4, [320, -120]],
    [12.75, [-200, 240]],
  ];
  let look = looks[0][1];
  for (const [T, p] of looks) if (t >= T) look = p;
  const lid = kf(t, [[10.2, 1.05], [11.8, 0.8], [12.6, 0.45]]);
  const tilt = kf(t, [[10.2, 0], [11.4, 4], [12.0, -5], [12.6, 6], [13.3, -3]]);
  const dropY = tw(t, 11.9, 13.3, 0, 330, ease.i);
  const dropO = t > 11.9 && t < 13.2 ? 1 : 0;

  return (
    <Stage>
      <Cut x={CLIP[0]} y={CLIP[1]} r={-6} z={2} j={0.7} seed="s3-clip">
        <ClipCard h={300} seed="verge" play={false}>
          <g transform="translate(0 42)">
            <ThumbHand h={190} pressKey="5" press={0.5} phone={{cover: 1}} sleeve={C.navy} />
          </g>
        </ClipCard>
      </Cut>

      <Cut x={1720} y={1050} s={1.25} z={2} j={1} seed="s3-tester">
        <VergeTester uid="s3v" state="wait" browL={4} />
      </Cut>

      <Cut x={AX} y={AY} z={2} j={1} seed="s3-astra">
        <Astra size={AS} look={look} lean={0.2} lid={lid} tilt={tilt} nod={kf(t, [[11.0, 0], [11.4, -0.3], [12.1, 0.3], [12.8, 0]])} />
      </Cut>

      {/* 땀방울 */}
      <Cut x={1290} y={300 + dropY} s={1.4} z={3} j={0.5} o={dropO} seed="s3-drop">
        <path d={roughPoly([[0, -30], [14, -4], [18, 12], [8, 26], [-8, 26], [-18, 12], [-14, -4]], 's3drop', 1.2)} fill={C.blueLight} />
      </Cut>
    </Stage>
  );
};
