import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {roughCircle} from '../../engine/rough';
import {drop, ease, kf, on, pop, tw, useT} from '../../engine/stop';
import {Astra} from '../../episode/Astra';
import {Clip, clipWindow} from '../../episode/Clip';
import {C} from '../../tokens';
import {Shot, blinkAt, tapState} from './Shot';
import {CLIP_RATIO} from './Scene03';

/** 05 (25.25–29.2) Astra 얼굴 클로즈업. AI가 실제로 받은 것(덮인 휴대폰과 엄지)을 눈이 훑고 멈춘다 */
export const Scene05: React.FC = () => {
  const {t} = useT();
  const CW = 420;
  const win = clipWindow(CW, CLIP_RATIO);
  const AX = 600;
  const AS = 3.2;
  const AY = 490 + 365 * AS;
  const CX = 1520;
  const CY = 440;

  // 시선: 덮인 종이 -> 엄지 -> 이리저리 -> 멈춤
  const gx = kf(t, [[25.25, 0.2], [25.55, 0.95], [26.55, 0.95], [26.7, 0.8], [27.1, 1], [27.5, 0.7], [27.8, 0.95]]);
  const gy = kf(t, [[25.25, 0.2], [25.55, -0.32], [26.55, -0.32], [26.7, 0.25], [27.1, 0.05], [27.5, 0.3], [27.8, -0.05]]);
  const boil = on(t, 26.65, 27.8) ? 0.5 : 0;
  const wide = kf(t, [[27.7, 0], [27.9, 0.3]]);
  const lid = blinkAt(t, [26.3]);

  const d = drop(t, 25.45, 0.27, -60);
  const tap = tapState(t, 25.3, [3, 7, 5, 9, 1, 8], 0.3, 99, 5);
  const trail: [number, number, number, number][] = [
    [1150, 570, 16, 25.4],
    [1210, 540, 23, 25.5],
    [1272, 500, 30, 25.6],
  ];
  const cam = {x: 840, y: 540, s: tw(t, 25.25, 29.2, 1, 1.03, ease.io)};

  return (
    <Stage bg="dark" cam={cam} bgRect={[-400, -300, 2800, 1700]}>
      <Cut x={AX} y={AY} s={AS} z={2} j={1} seed="b1a5">
        <Astra gaze={[gx, gy]} lid={lid} wide={wide} boil={boil} seed="astra5" />
      </Cut>

      {trail.map(([x, y, r, t0], i) =>
        on(t, t0) ? (
          <Cut key={i} x={x} y={y} s={pop(t, t0)} z={1} j={1} seed={'b1tr' + i}>
            <path d={roughCircle(0, 0, r, 'b1trc' + i, 0.8)} fill={C.paper} />
          </Cut>
        ) : null,
      )}

      {on(t, 25.45) && (
        <Cut x={CX} y={CY + d.dy} r={2} s={d.s} z={d.z} o={d.o} j={1} seed="b1clip5">
          <Clip w={CW} ratio={CLIP_RATIO} uid="b1c5" back={C.blueLight} seed="b1c5">
            <Shot target={tap.target} press={tap.press} s={0.4} x={-8} y={win.y + win.h / 2 - 20} seed="b1s5" />
          </Clip>
        </Cut>
      )}

      {on(t, 26.7) && (
        <Cut x={1340} y={190} r={-10} s={pop(t, 26.7)} z={1} j={1} seed="b1q">
          <Stroke d="M -30,-44 C -34,-86 34,-90 34,-46 C 34,-14 0,-14 0,26" color={C.yellow} w={16} />
          <circle cx={0} cy={64} r={9} fill={C.yellow} />
        </Cut>
      )}
    </Stage>
  );
};
