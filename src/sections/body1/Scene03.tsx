import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {roughCircle, roughPoly} from '../../engine/rough';
import {ease, kf, on, pop, tw, useT} from '../../engine/stop';
import {Astra} from '../../episode/Astra';
import {Clip, clipWindow} from '../../episode/Clip';
import {DOTS} from '../../episode/LockPhone';
import {C} from '../../tokens';
import {Shot, blinkAt, tapState} from './Shot';

export const CLIP_RATIO = 1.1;

/** 03 (13.3–19.99) 영상이 Astra 눈앞에 건네지고, 빈 비밀번호 여섯 칸이 질문으로 남는다 */
export const Scene03: React.FC = () => {
  const {t} = useT();
  const CW = 460;
  const win = clipWindow(CW, CLIP_RATIO);

  // Clip: 왼쪽에서 밀려 들어와 "AI에게"(14.6) 앞에 놓이고, "보여 주며"에 Astra 쪽으로 내밀린다
  const cx = kf(t, [[13.35, -320], [14.45, 520], [15.2, 520], [15.9, 690]], ease.o);
  const cy = 560;
  const cr = kf(t, [[13.35, -9], [14.45, -3], [15.9, 1]], ease.o);
  const cs = kf(t, [[15.2, 1], [15.9, 1.1]], ease.o);
  const tap = tapState(t, 13.6, [3, 7, 5, 9, 1, 8, 4], 0.3, 99, 5);

  // Astra
  const AX = 1400;
  const AY = 880;
  const gx = kf(t, [[13.3, -0.3], [14.2, -0.3], [14.5, -1], [17.3, -1], [17.5, -0.55], [18.8, -0.55], [19.0, -1]]);
  const gy = kf(t, [[13.3, 0.5], [14.5, 0.3], [17.3, 0.3], [17.5, -0.8], [18.8, -0.8], [19.0, 0.3]]);
  const wide = kf(t, [[17.3, 0], [17.5, 0.25], [18.8, 0.25], [19.0, 0]]);
  const lid = blinkAt(t, [14.9, 16.3, 19.3]);

  // 말풍선: 대본 속 질문. 속이 빈 동그라미 여섯 칸
  const bx = 790;
  const by = 220;
  const bw = 480;
  const bh = 130;
  const bubble = roughPoly([[-bw / 2, -bh / 2], [bw / 2, -bh / 2], [bw / 2, bh / 2], [-bw / 2, bh / 2], [-bw / 2, 22], [-bw / 2 - 190, -30], [-bw / 2, -22]], 'b1bub', 1.6);
  const bp = pop(t, 16.95);

  const cam = {x: 960, y: 540, s: tw(t, 13.3, 20, 1, 1.05, ease.io)};

  return (
    <Stage cam={cam}>
      <Cut x={AX} y={AY} s={0.95} z={2} j={1} seed="b1a3">
        <Astra gaze={[gx, gy]} lid={lid} wide={wide} seed="astra3" />
      </Cut>

      <Cut x={cx} y={cy} r={cr} s={cs} z={3} j={1} seed="b1clip3">
        <Clip w={CW} ratio={CLIP_RATIO} uid="b1c3" back={C.blueLight} seed="b1c3">
          <Shot target={tap.target} press={tap.press} s={0.43} x={-10} y={win.y + win.h / 2 - 20} seed="b1s3" />
        </Clip>
      </Cut>

      {on(t, 16.95) && (
        <Cut x={bx} y={by} s={bp} z={3} j={1} seed="b1bubc">
          <path d={bubble} fill={C.white} stroke={C.ink} strokeWidth={5} />
          {DOTS.map(([dx], i) => {
            const k = on(t, 17.45 + i * 0.13);
            const sc = pop(t, 17.45 + i * 0.13);
            return k ? (
              <g key={i} transform={`translate(${dx * 1.45},${0}) scale(${sc})`}>
                <path d={roughCircle(0, 0, 21, 'b1d' + i, 0.8)} fill="none" stroke={C.ink} strokeWidth={6} />
              </g>
            ) : null;
          })}
        </Cut>
      )}
    </Stage>
  );
};
