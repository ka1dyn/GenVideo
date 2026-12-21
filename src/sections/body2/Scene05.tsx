import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {drop, ease, kf, tw, useT} from '../../engine/stop';
import {Astra} from '../../episode/Astra';
import {Clip} from '../../episode/Clip';

/** 05 (33.69–40.4) 어두운 종이 위에서 Astra의 눈이 화면 오른쪽을 향하고, 내용 없는 영상 석 장이 놓인다 */

const AX = 520;
const AY = 1010;
const AS = 1.2;

const CLIPS = [
  {x: 1110, y: 270, r: -3, t0: 35.75, gaze: [0.85, -0.55] as [number, number]},
  {x: 1610, y: 440, r: 2.5, t0: 36.45, gaze: [0.95, -0.2] as [number, number]},
  {x: 1140, y: 650, r: -1.5, t0: 37.05, gaze: [0.85, 0.35] as [number, number]},
];

export const Scene05: React.FC = () => {
  const {t} = useT();

  // 눈: 오른쪽 바깥을 보다가, 클립이 놓일 때마다 그쪽을 보고, 38.45에 가운데 클립 방향에서 멈춘다
  const gx = kf(t, [
    [33.7, 0.2], [34.0, 0.95], [35.7, 0.95],
    [35.9, CLIPS[0].gaze[0]], [36.4, CLIPS[0].gaze[0]],
    [36.6, CLIPS[1].gaze[0]], [37.0, CLIPS[1].gaze[0]],
    [37.2, CLIPS[2].gaze[0]], [37.9, CLIPS[2].gaze[0]],
    [38.4, 0.9],
  ], ease.o);
  const gy = kf(t, [
    [33.7, 0], [34.0, 0], [35.7, 0],
    [35.9, CLIPS[0].gaze[1]], [36.4, CLIPS[0].gaze[1]],
    [36.6, CLIPS[1].gaze[1]], [37.0, CLIPS[1].gaze[1]],
    [37.2, CLIPS[2].gaze[1]], [37.9, CLIPS[2].gaze[1]],
    [38.4, -0.05],
  ], ease.o);
  const wide = tw(t, 38.3, 38.5, 0, 1, ease.o);

  const k = tw(t, 33.7, 40.4, 0, 1, ease.io);
  const cam = {x: 960 + 70 * k, y: 540, s: 1 + 0.06 * k};

  return (
    <Stage bg="dark" bgRect={[-400, -300, 2800, 1700]} cam={cam}>
      <Cut x={AX} y={AY} s={AS} z={2} seed="b2a5">
        <Astra seed="b2a5" gaze={[gx, gy]} wide={wide} />
      </Cut>
      {CLIPS.map((c, i) => {
        const d = drop(t, c.t0, 0.3, -90, 2);
        return d.o ? (
          <Cut key={i} x={c.x} y={c.y + d.dy} r={c.r} s={d.s} z={d.z} j={0.6} seed={'b2c5' + i}>
            <Clip w={460} kind="empty" uid={'b2c5' + i} seed={'b2cl5' + i} />
          </Cut>
        ) : null;
      })}
    </Stage>
  );
};
