import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {arc, drop, ease, kf, prog, tw, useT} from '../../engine/stop';
import {Astra} from '../../episode/Astra';
import {Clip, clipWindow} from '../../episode/Clip';
import {Shredder, StripPile, SHRED} from '../../episode/Shredder';
import {DeskBack, DeskFront, DESK_Y, SHRED_S, SHRED_X} from './common';

// 02 조각 더미를 사진 한 장으로 찍어 AI에게 보여 줬다 (11.2 ~ 16.0초).
// 더미 클로즈업 -> 사진 틀이 더미 위에 내려앉음(12.4) -> 사진이 오른쪽 Astra에게 건너가고 카메라가 따라간다(13.15~14.0).
const CW = 330;
const WIN = clipWindow(CW, 1);
const AX = 2600;
const AS = 0.85;
const EYE_Y = DESK_Y - 372 * AS;
const CLIP_END: [number, number] = [2240, EYE_Y + 28];

export const Scene02: React.FC = () => {
  const {t} = useT();
  const cam = {
    x: kf(t, [[11.2, 1700], [13.1, 1700], [14.0, 2400]], ease.io),
    y: kf(t, [[11.2, 640], [13.1, 630], [14.0, 565]], ease.io),
    s: kf(t, [[11.2, 1.68], [13.1, 1.76], [14.0, 1.3]], ease.io),
  };

  // 사진 틀의 움직임
  const d = drop(t, 12.4, 0.27, -190, 2);
  const u = prog(t, 13.15, 13.85, ease.io);
  const [cx, cy] = t < 13.15 ? [SHRED_X, DESK_Y - 215 + d.dy] : arc(u, SHRED_X, DESK_Y - 215, CLIP_END[0], CLIP_END[1], 80);
  const cs = t < 13.15 ? d.s : tw(t, 13.15, 13.85, 1, 1.25, ease.io);
  const cr = t < 13.15 ? -3 + Math.sin(t * 5) * 0.6 : tw(t, 13.15, 13.85, -3, 2, ease.io);
  const bob = t > 13.9 ? Math.sin((t - 13.9) * 3) * 3 : 0;

  // Astra: 사진이 오기 전엔 왼쪽을 향하다 사진을 잡고 훑는다
  const scan = Math.max(0, t - 14.3);
  const gaze: [number, number] = t < 13.6
    ? [-0.4, 0]
    : [-0.9 + 0.35 * Math.sin(scan * 3.2) * Math.min(1, scan), 0.05 + 0.22 * Math.sin(scan * 2.1 + 1) * Math.min(1, scan)];
  const lid = t > 15.35 && t < 15.43 ? 1 : 0;
  const wide = tw(t, 14.1, 14.4, 0, 0.7, ease.o);

  return (
    <Stage bg="sky" bgRect={[-600, -300, 3800, 1700]} cam={cam}>
      <DeskBack />
      <DeskFront />
      <Cut x={SHRED_X} y={DESK_Y} s={SHRED_S} z={2} j={0.5} seed="shr">
        <Shredder pile={1} />
      </Cut>
      <Cut x={AX} y={DESK_Y} s={AS} z={2} j={0.8} seed="astra">
        <Astra gaze={gaze} lid={lid} wide={wide} />
      </Cut>
      {t >= 12.4 && (
        <Cut x={cx} y={cy + bob} s={cs} r={cr} z={t < 13.15 ? d.z : 4} j={0.8} seed="photo">
          <Clip w={CW} ratio={1} kind="photo" uid="b4-photo">
            <g transform={`translate(0,${WIN.y + WIN.h - 8})`}>
              <StripPile size={WIN.w * 0.9} fill={1} seed="shred" />
            </g>
          </Clip>
        </Cut>
      )}
    </Stage>
  );
};
