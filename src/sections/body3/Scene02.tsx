import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughRect} from '../../engine/rough';
import {arc, drop, ease, kf, tw, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {stride} from '../../shared/characters/presets';
import {Astra} from '../../episode/Astra';
import {ClipCard} from '../../episode/ClipCard';
import {ThumbHand} from '../../episode/ThumbHand';
import {VergeTester} from '../../episode/VergeTester';

/** 02 4.0–10.2 더 버지 기자가 영상을 Astra에게 건넨다 */
const TX = 520;
const TY = 850;
const TS = 1.6;
const AX = 1420;
const AY = 470;
const HAND: [number, number] = [TX + 235, TY - 250]; // 내민 손 근처 (장면에서 확인해 맞춤)
const FRONT: [number, number] = [AX - 440, AY + 130]; // Astra 앞

const Clip: React.FC<{h: number; seed?: string}> = ({h, seed = 'vc'}) => (
  <ClipCard h={h} seed={seed} play={false}>
    <g transform={`translate(0 ${h * 0.14})`}>
      <ThumbHand h={h * 0.62} pressKey="5" press={0.5} phone={{cover: 1}} sleeve={C.navy} />
    </g>
  </ClipCard>
);

export const Scene02: React.FC = () => {
  const {t} = useT();
  const a = drop(t, 4.05, 0.3, -60);
  const walkX = kf(t, [[4.05, -140], [5.2, TX]], ease.o);
  const walking = t < 5.2;
  const offer = t >= 6.9;
  const fly = tw(t, 7.7, 8.35, 0, 1, ease.io);
  const handed = t >= 7.7;
  const [fx, fy] = arc(fly, HAND[0], HAND[1], FRONT[0], FRONT[1], -90);
  const toClip = t > 7.9;

  const cam = {x: kf(t, [[4, 930], [10.2, 1000]]), y: 540, s: 1};

  return (
    <Stage cam={cam}>
      <Cut x={960} y={1010} z={1} j={0.3} seed="s2-desk">
        <path d={roughRect(-1300, -190, 2600, 600, 12, 's2desk', 1.2)} fill={C.kraft} />
      </Cut>

      {/* 기자 */}
      <Cut x={walkX} y={TY} s={TS} z={2} j={1} seed="s2-tester">
        <VergeTester
          uid="s2v"
          state={offer ? 'offer' : 'wait'}
          pen={offer && !handed ? <Clip h={135} seed="verge" /> : undefined}
          {...(walking ? stride(t, 4.05, 5.2, 4) : {})}
          mouth={offer && !handed ? 'open' : undefined}
        />
      </Cut>

      {/* Astra */}
      <Cut x={AX} y={AY + a.dy} s={a.s} z={a.z} o={a.o} j={1} seed="s2-astra">
        <Astra
          size={540}
          look={toClip ? [FRONT[0] - AX, FRONT[1] - AY] : [-700, 120]}
          lean={toClip ? 0.5 : 0.25}
          lid={toClip ? 1.2 : 1}
          tilt={toClip ? kf(t, [[8.4, 0], [9.0, -6], [9.7, 5], [10.2, -4]]) : 0}
          nod={toClip ? kf(t, [[8.5, 0], [8.8, 0.4], [9.1, 0]]) : 0}
        />
      </Cut>

      {/* 건네는 영상 */}
      {handed && (
        <Cut x={toClip && fly >= 1 ? FRONT[0] : fx} y={toClip && fly >= 1 ? FRONT[1] + Math.sin(t * 5) * 4 : fy} r={fly < 1 ? -10 + fly * 14 : 4} s={0.85 + 0.2 * fly} z={fly < 1 ? 4 : 3} j={0.7} seed="s2-clip">
          <Clip h={200} seed="verge" />
        </Cut>
      )}
    </Stage>
  );
};
