import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {arc, drop, ease, kf, prog, tw, useT, walk} from '../../engine/stop';
import {Shredder, ShredDoc, SHRED, shredFlow, type DocKind} from '../../episode/Shredder';
import {Person, reach} from '../../shared/characters/Person';
import {CAST, FACE, POSE, blinking} from '../../shared/characters/presets';
import {DOC_S, DOC_W, DeskBack, DeskFront, DESK_Y, ROW_X, SHRED_S, SHRED_X, SLOT_Y} from './common';

// 01 한 사용자가 서류 네 장을 파쇄기에 넣어 갈았다 (0 ~ 11.2초). 04(★)와 같은 책상, 같은 파쇄기, 같은 서류 자리.
const WS = 1.7; // 사용자 배율
const WX = 1360; // 사용자 서 있는 자리
const WY = DESK_Y + 60; // 발 (책상 앞면에 가려진다)

/** [종류, 놓이는 때(이름 0.2초 앞), 집어 올림, 투입구 도착, 다 들어감] 강아지가 먼저 들어가야 청구서가 맨 위(★에서 먼저 나옴)에 쌓인다 */
const NAMES: [DocKind, number][] = [
  ['bill', 3.9],
  ['tax', 4.44],
  ['id', 5.98],
  ['dog', 7.14],
];
const FEED: Record<DocKind, [number, number, number]> = {
  dog: [8.2, 8.4, 8.7],
  id: [8.5, 8.73, 9.03],
  tax: [8.78, 9.05, 9.35],
  bill: [9.1, 9.4, 9.75],
};

export const Scene01: React.FC = () => {
  const {t, idx} = useT();

  // 카메라: 처음엔 넓게, 서류를 넣을 때 파쇄기 쪽으로 다가간다
  const cam = {
    x: kf(t, [[0, 900], [7.6, 1000], [9.5, 1220], [11.2, 1240]], ease.io),
    y: kf(t, [[0, 540], [9.5, 520]], ease.io),
    s: kf(t, [[0, 1.0], [7.6, 1.04], [9.5, 1.2], [11.2, 1.2]], ease.io),
  };

  // 사용자: 걸어 들어와 선다
  const wx = tw(t, 0, 2.7, -120, WX, ease.lin);
  const [bob, stepL, stepR] = walk(t, 0, 2.7, 9, 14);

  // 지금 투입구에 있는 서류 (있으면 손이 거기로 간다)
  let active: {kind: DocKind; cut: number; phase: 'hop' | 'press'} | null = null;
  (Object.keys(FEED) as DocKind[]).forEach((k) => {
    const [h0, p0, p1] = FEED[k];
    if (t >= h0 && t < p0) active = {kind: k, cut: 0, phase: 'hop'};
    else if (t >= p0 && t < p1) active = {kind: k, cut: prog(t, p0, p1, ease.o2), phase: 'press'};
  });
  const act = active as {kind: DocKind; cut: number; phase: 'hop' | 'press'} | null;

  const edgeX = SHRED_X - (DOC_W * DOC_S) / 2 + 8;
  const handWorld: [number, number] = act
    ? [edgeX, act.phase === 'hop' ? SLOT_Y - 20 : SLOT_Y - 30 + act.cut * 42]
    : [edgeX, SLOT_Y - 10];
  const target: [number, number] = [(handWorld[0] - wx) / WS, (handWorld[1] - WY) / WS];
  const R = reach(CAST.woman, 'R', target, 1);
  const wIn = prog(t, 7.9, 8.2, ease.io) * (1 - prog(t, 9.9, 10.3, ease.io));
  const armR = tw(wIn, 0, 1, POSE.idle.armR, R.armR ?? 0, ease.lin);
  const elbowR = tw(wIn, 0, 1, POSE.idle.elbowR, R.elbowR ?? 0, ease.lin);

  // 이름이 불릴 때마다 왼팔로 서류 쪽을 가리킨다
  const bump = Math.max(0, ...NAMES.map(([, n]) => 1 - Math.abs(t - n - 0.1) / 0.4));
  const armL = 8 + 70 * bump * (t < 8 ? 1 : 0);

  const feeding = t > 8 && t < 10.3;
  const done = t >= 10.3;
  const face = feeding ? FACE.effort : done ? FACE.pleased : t > 2.7 ? FACE.neutral : FACE.smile;
  const gaze: [number, number] = feeding ? [0.8, -0.2] : t > 3.3 && t < 8 ? [-0.7, 0.5] : [0.2, 0.2];

  const pile = kf(t, [[8.4, 0], [8.7, 0.25], [9.03, 0.5], [9.35, 0.75], [9.75, 0.95], [10.1, 1]], ease.lin);
  const run = t > 8.35 && t < 10.6;
  const flow = shredFlow(t, [[8.4, 1], [10.6, 0]]);
  const stream = run ? tw(t, 10.2, 10.6, 1, 0) : 0;

  return (
    <Stage bg="sky" bgRect={[-600, -300, 3600, 1700]} cam={cam}>
      <DeskBack />
      <Cut x={wx} y={WY} s={WS} z={2} j={1} seed="woman">
        <Person
          uid="b4-woman"
          look={CAST.woman}
          {...POSE.idle}
          {...face}
          armL={armL}
          armR={armR}
          elbowR={elbowR}
          legL={stepL}
          legR={stepR}
          bob={bob}
          gaze={gaze}
          blink={blinking(idx, 2)}
          lean={done ? -4 : 0}
        />
      </Cut>
      <DeskFront />

      <Cut x={SHRED_X} y={DESK_Y} s={SHRED_S} z={2} j={0.5} seed="shr">
        <Shredder pile={pile} run={run} dir={1} flow={flow} stream={stream} />
      </Cut>

      {NAMES.map(([kind, t0]) => {
        if (t < t0) return null;
        const [h0, p0, p1] = FEED[kind];
        const rx = ROW_X[kind];
        if (t >= p1) return null;
        if (t < h0) {
          const d = drop(t, t0, 0.27, -170, 2);
          return (
            <Cut key={kind} x={rx} y={DESK_Y + d.dy} s={DOC_S * d.s} z={d.z} j={0.8} seed={'d' + kind}>
              <ShredDoc kind={kind} cut={0} w={DOC_W} seed={kind} />
            </Cut>
          );
        }
        if (t < p0) {
          const u = prog(t, h0, p0, ease.io);
          const [x, y] = arc(u, rx, DESK_Y, SHRED_X, SLOT_Y, 55);
          return (
            <Cut key={kind} x={x} y={y} s={DOC_S * 1.06} z={4} j={1} seed={'d' + kind}>
              <ShredDoc kind={kind} cut={0} w={DOC_W} seed={kind} />
            </Cut>
          );
        }
        return (
          <Cut key={kind} x={SHRED_X} y={SLOT_Y} s={DOC_S} z={3} j={0.8} seed={'d' + kind}>
            <ShredDoc kind={kind} cut={prog(t, p0, p1, ease.o2)} w={DOC_W} seed={kind} />
          </Cut>
        );
      })}
    </Stage>
  );
};
