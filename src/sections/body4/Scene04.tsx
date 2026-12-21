import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {arc, ease, kf, prog, tw, useT} from '../../engine/stop';
import {Shredder, ShredDoc, SHRED, shredFlow, type DocKind} from '../../episode/Shredder';
import {C} from '../../tokens';
import {DOC_S, DOC_W, DeskBack, DeskFront, DESK_Y, ROW_X, SHRED_S, SHRED_X, SLOT_Y} from './common';

// 04 ★ 파쇄 되감기. 같은 책상, 같은 파쇄기, 같은 더미(01 끝 모습).
// 25.35 파쇄기가 거꾸로 돈다 -> 조각이 투입구로 빨려 오르고 서류가 청구서, 세금 서류, 신분증, 강아지 순으로 밀려 나와 제 자리로 간다.

/** [종류, 나오기 시작, 다 나옴, 제 자리 도착] */
const OUT: [DocKind, number, number, number][] = [
  ['bill', 25.4, 25.7, 26.04],
  ['tax', 25.78, 26.08, 26.38],
  ['id', 26.16, 26.46, 26.72],
  ['dog', 26.54, 26.84, 27.06],
];

export const Scene04: React.FC = () => {
  const {t} = useT();
  const T_END = 33.69;
  // 처음엔 파쇄기가 화면 가운데에서 높이의 절반 넘게, 서류가 나오며 카메라가 물러나 네 장이 같이 보인다
  const cam = {
    x: kf(t, [[23.6, 1710], [25.4, 1700], [26.15, 1350], [27.1, 1330], [28.5, 1050], [T_END, 1035]], ease.io),
    y: kf(t, [[23.6, 575], [25.4, 575], [26.15, 560], [27.1, 565], [28.5, 650], [T_END, 655]], ease.io),
    s: kf(t, [[23.6, 1.5], [25.4, 1.5], [26.15, 1.22], [27.1, 1.28], [28.5, 2.0], [T_END, 2.1]], ease.io),
  };

  const pile = kf(t, [[25.35, 1], [26.0, 0.7], [26.4, 0.45], [26.8, 0.2], [27.1, 0]], ease.lin);
  const prelude = t > 24.95 && t < 27.4;
  const flow = shredFlow(t, [[25.35, -1], [27.2, 0]]);
  const stream = t < 25.35 ? 0 : tw(t, 27.0, 27.35, 1, 0);

  return (
    <Stage bg="sky" bgRect={[-600, -300, 3600, 1700]} cam={cam}>
      <DeskBack />
      <DeskFront />
      <Cut x={SHRED_X} y={DESK_Y} s={SHRED_S} z={2} j={0.5} seed="shr">
        <Shredder pile={pile} run={prelude} dir={t < 25.35 ? 1 : -1} flow={flow} stream={stream} shake={t < 25.35 ? 1.2 : 2.5} />
      </Cut>
      {/* 거꾸로 돌 때 위로 오르는 화살표: 정지 화면에서도 방향이 읽히게 */}
      {t > 25.3 && t < 27.3 && <RiseArrows t={t} />}
      {OUT.map(([kind, e0, e1, h1]) => {
        if (t < e0) return null;
        const rx = ROW_X[kind];
        if (t < e1) {
          return (
            <Cut key={kind} x={SHRED_X} y={SLOT_Y} s={DOC_S} z={3} j={0.8} seed={'o' + kind}>
              <ShredDoc kind={kind} cut={1 - prog(t, e0, e1, ease.o2)} w={DOC_W} seed={kind} />
            </Cut>
          );
        }
        const u = prog(t, e1, h1, ease.io);
        const [x, y] = arc(u, SHRED_X, SLOT_Y, rx, DESK_Y, 45);
        return (
          <Cut key={kind} x={x} y={y} s={DOC_S * (u < 1 ? 1.06 : 1)} z={u < 1 ? 4 : 2} j={1} seed={'o' + kind}>
            <ShredDoc kind={kind} cut={0} w={DOC_W} seed={kind} />
          </Cut>
        );
      })}
    </Stage>
  );
};

/** 파쇄기 양옆에서 위로 오르는 붉은 종이 화살표 (되감기 방향) */
const RiseArrows: React.FC<{t: number}> = ({t}) => (
  <>
    {[-1, 1].flatMap((side) =>
      [0, 1, 2].map((k) => {
        const u = (((t - 25.35) * 1.5 + k / 3) % 1 + 1) % 1;
        const y = DESK_Y - 40 - u * 330;
        const sc = 0.35 + 0.65 * Math.sin(u * Math.PI);
        return (
          <Cut key={`${side}${k}`} x={SHRED_X + side * 215} y={y} s={sc} z={3} j={0.6} seed={`ra${side}${k}`}>
            <path d="M0,-34 L34,2 L14,2 L14,34 L-14,34 L-14,2 L-34,2 Z" fill={C.red} stroke={C.redDark} strokeWidth={4} strokeLinejoin="round" />
          </Cut>
        );
      }),
    )}
  </>
);
