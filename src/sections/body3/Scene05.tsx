import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughCircle, roughEllipse, roughPoly, roughRect} from '../../engine/rough';
import {arc, drop, ease, kf, pop, tw, useT} from '../../engine/stop';
import {C, FONTS} from '../../tokens';
import {Person} from '../../shared/characters/Person';
import {CAST, FACE, POSE, blinking, talking} from '../../shared/characters/presets';
import {Astra} from '../../episode/Astra';
import {ClipCard} from '../../episode/ClipCard';
import {ThumbHand} from '../../episode/ThumbHand';

/** 05 15.9–22.41 다른 사용자가 실험을 하고 Astra에게 무엇을 보고 맞혔는지 묻는다 */
const WX = 520;
const WY = 860;
const WS = 1.5;
const AX = 1420;
const AY = 470;
const HAND: [number, number] = [WX + 140, WY - 330];
const NEAR: [number, number] = [AX - 400, AY + 130];

const Clip: React.FC<{h: number}> = ({h}) => (
  <ClipCard h={h} seed="user" play={false}>
    <g transform={`translate(0 ${h * 0.14})`}>
      <ThumbHand h={h * 0.62} pressKey="8" press={0.5} phone={{cover: 1}} skin={C.skin} sleeve={C.red} />
    </g>
  </ClipCard>
);

export const Scene05: React.FC = () => {
  const {t, idx} = useT();
  const w = drop(t, 15.95, 0.3, -70);
  const clipIn = t >= 17.2;
  const sent = t >= 17.75;
  const fly = tw(t, 17.75, 18.4, 0, 1, ease.io);
  const [fx, fy] = arc(fly, HAND[0], HAND[1], NEAR[0], NEAR[1], -80);
  const asking = t >= 18.45;
  const bp = asking ? pop(t, 18.45) : 0;

  // 버블 속 눈동자: 영상 쪽 ↔ 허공을 오간다
  const pupil: [number, number] = t < 19.5 ? [-10, 8] : Math.floor((t - 19.5) / 0.45) % 2 ? [-16, 2] : [10, 8];

  const womanPose = asking ? POSE.point : clipIn && !sent ? POSE.hold : POSE.idle;
  const womanFace = t > 20.7 ? FACE.thinking : asking ? FACE.talk : FACE.smile;

  return (
    <Stage bg="dark" bgRect={[-300, -200, 2600, 1500]}>
      {/* 스탠드 불빛 */}
      <Cut x={960} y={830} z={0} j={0} seed="s5-light">
        <path d={roughEllipse(0, 0, 840, 170, 's5light', 2)} fill={C.yellowSoft} />
      </Cut>

      {/* 사용자 */}
      <Cut x={WX} y={WY + w.dy} s={WS * w.s} z={w.z} o={w.o} j={1} seed="s5-woman">
        <Person
          uid="s5w"
          look={CAST.woman}
          {...womanPose}
          {...womanFace}
          turn={0.5}
          gaze={[0.9, 0]}
          mouth={asking && t < 20.6 ? talking(idx, true) : undefined}
          blink={blinking(idx, 2)}
          holdR={clipIn && !sent ? <Clip h={110} /> : undefined}
        />
      </Cut>

      {/* Astra */}
      <Cut x={AX} y={AY} z={2} j={1} seed="s5-astra">
        <Astra
          size={460}
          look={sent ? [NEAR[0] - AX, NEAR[1] - AY] : [-700, 150]}
          lean={sent ? 0.4 : 0.15}
          lid={t > 20.5 ? 0.85 : 1.1}
          tilt={t > 20.5 ? kf(t, [[20.5, 0], [21.2, -6], [22.0, 4]]) : 0}
        />
      </Cut>

      {/* 날아가는 영상 */}
      {sent && (
        <Cut x={fly >= 1 ? NEAR[0] + Math.sin(t * 4) * 3 : fx} y={fly >= 1 ? NEAR[1] : fy} r={fly < 1 ? -12 + fly * 16 : 4} s={0.8 + 0.5 * fly} z={fly < 1 ? 4 : 3} j={0.7} seed="s5-clip">
          <Clip h={190} />
        </Cut>
      )}

      {/* 말풍선: 눈과 물음표 */}
      {asking && (
        <Cut x={940} y={250} s={bp} z={3} j={0.8} seed="s5-bubble">
          <path d={roughPoly([[-120, 110], [-60, 150], [-20, 130]].map(([x, y]) => [x + 340, y - 12]), 's5tail', 1)} fill={C.white} />
          <path d={roughRect(-230, -130, 520, 270, 70, 's5bub', 1.6)} fill={C.white} />
          <g transform="translate(-95 5)">
            <path d={roughEllipse(0, 0, 82, 68, 's5eye', 1)} fill={C.paper} stroke={C.ink2} strokeWidth={6} />
            <path d={roughCircle(pupil[0], pupil[1], 30, 's5pup', 0.8)} fill={C.ink} />
            <circle cx={pupil[0] - 9} cy={pupil[1] - 10} r={8} fill={C.white} />
          </g>
          <text x={110} y={72} textAnchor="middle" fontFamily={FONTS.stamp} fontSize={210} fill={C.red}>
            ?
          </text>
        </Cut>
      )}
    </Stage>
  );
};
