import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {roughEllipse, roughPoly} from '../../engine/rough';
import {ease, kf, tw, useT} from '../../engine/stop';
import {Astra} from '../../episode/Astra';
import {C} from '../../tokens';
import {blinkAt} from './Shot';

/** 01 (0–6.0) 무대 위 천을 벗고 Astra가 처음 온전히 나온다 */
export const Scene01: React.FC = () => {
  const {t} = useT();
  const AX = 960;
  const AY = 840;
  const S = 1.1;

  // 천: 0.45에 줄이 당겨져 위로 벗겨진다 ("주인공은" 1.0 전에 다 벗겨짐)
  const clothY = kf(t, [[0, 0], [0.38, 0], [0.5, 14], [0.98, -1000]], ease.i);
  const clothR = kf(t, [[0, 0], [0.5, 2], [0.98, -9]], ease.io);
  const clothOn = t < 1.06;
  const cloth = roughPoly(
    [[-196, 0], [-214, -240], [-186, -420], [-176, -520], [-70, -548], [-16, -600], [0, -690], [18, -600], [74, -548], [180, -520], [192, -420], [212, -240], [196, 0]],
    'b1c',
    1.8,
  );

  // Astra
  const hop = kf(t, [[0.9, 0], [1.02, -26], [1.2, 0]], ease.o);
  const gx = kf(t, [[1.0, 0], [1.9, 0], [2.1, -0.7], [2.9, -0.7], [3.2, 0.5], [4.2, 0.5], [4.45, 0], [4.7, 0], [5.0, 0.95]]);
  const gy = kf(t, [[1.0, 0], [2.0, 0], [2.1, -0.3], [2.9, -0.3], [3.2, 0.1], [4.7, 0.1], [5.0, 0.2]]);
  const lid = blinkAt(t, [1.7, 3.5, 5.3]);

  const cam = {x: 960, y: 520, s: tw(t, 1, 6, 1, 1.07, ease.io)};

  return (
    <Stage bg="dark" cam={cam} bgRect={[-400, -300, 2800, 1700]}>
      {/* 조명: 위에서 내려오는 빛 한 줄기와 바닥의 밝은 자리 */}
      <Cut x={0} y={0} z={0} j={0.3} seed="b1cone">
        <path d={roughPoly([[900, -60], [1020, -60], [1330, 850], [590, 850]], 'b1cone', 1.5)} fill={C.grayDark} />
      </Cut>
      <Cut x={AX} y={AY + 8} z={1} j={0.3} seed="b1disc">
        <path d={roughEllipse(0, 0, 330, 46, 'b1disc')} fill={C.gray} />
      </Cut>

      {/* Astra */}
      <Cut x={AX} y={AY + hop} s={S} z={2} j={1} seed="b1astra">
        <Astra gaze={[gx, gy]} lid={lid} />
      </Cut>

      {/* 천 */}
      {clothOn && (
        <g>
          <Stroke d={`M ${AX},${AY + (clothY - 690) * S} L ${AX},${AY + (clothY - 690) * S - 700}`} color={C.ink2} w={4} />
          <Cut x={AX} y={AY + clothY * S} r={clothR} s={S} z={3} j={1} seed="b1cloth">
            <path d={cloth} fill={C.paper} />
            <Stroke d="M -90,-80 L -70,-300" color={C.grayLight} w={4} />
            <Stroke d="M 60,-120 L 90,-340" color={C.grayLight} w={4} />
            <Stroke d="M -30,-430 L 20,-500" color={C.grayLight} w={4} />
          </Cut>
        </g>
      )}
    </Stage>
  );
};
