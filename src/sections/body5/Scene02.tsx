import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {Shredder, SHRED_SLOT, SHRED_BIN, SHRED_HEAD_BOTTOM, shredLevel} from '../../episode/Shredder';
import {Person, reach} from '../../shared/characters/Person';
import {CAST, FACE, POSE, blinking, talking} from '../../shared/characters/presets';
import {drop, ease, kf, prog, rnd, useT} from '../../engine/stop';
import {DH, DW, DocPaper, Strip1} from './parts';

// 02 (2.99-6.90) 한 사용자가 문서 네 장을 파쇄기에 넣어 잘게 잘랐습니다
const SX = 1150;
const SY = 840;
const SS = 0.7;
const WX = 720;
const WS = 1.3;
const DWS = 0.5; // 서류의 세계 배율
const START = [4.2, 4.6, 5.0, 5.4];
const P0 = {x: WX + 55, y: SY - 175}; // 쥔 서류 뭉치 아랫변 가운데
const P1 = {x: SX + SHRED_SLOT.x * SS, y: SY + SHRED_SLOT.y * SS - 6}; // 투입구 위

export const Scene02: React.FC = () => {
  const {t, idx} = useT();
  const enter = drop(t, 3.0, 0.3, -30, 2);
  const lid = kf(t, [[4.0, 0], [4.3, 95], [5.9, 95], [6.2, 0]], ease.io);
  const fill = kf(t, [[4.8, 0.05], [6.6, 0.92]], ease.o);
  const on = t > 4.5 && t < 6.5;
  const top = shredLevel(fill);
  const handsUp = t > 6.0;
  const toLocal = (wx: number, wy: number) => [(wx - SX) / SS, (wy - SY) / SS];
  const dh = DH * DWS;

  // 지금 움직이는 서류 (있으면): 그 아랫변 가운데 좌표
  const handArr: {x: number; y: number}[] = [];
  const docs = [0, 1, 2, 3].map((k) => {
    const t0 = START[k];
    if (t < t0) return null; // 뭉치에서 대기: 아래에서 그림
    const u = prog(t, t0, t0 + 0.32, ease.io);
    const sink = prog(t, t0 + 0.32, t0 + 0.62, ease.i);
    if (sink >= 1) return null;
    const bx = P0.x + (P1.x - P0.x) * u;
    const by = P0.y + (P1.y - P0.y) * u - Math.sin(u * Math.PI) * 60 + sink * dh * 0.95;
    handArr.push({x: bx, y: by - sink * 30});
    const [lx, ly] = toLocal(bx, by - dh / 2);
    return (
      <Cut key={k} x={lx} y={ly} r={(1 - u) * (k - 1.5) * 3} s={DWS / SS} z={0} j={0.4} seed={'b5f' + k}>
        <g transform={`translate(${-DW / 2} ${-DH / 2})`}>
          <DocPaper k={k} />
        </g>
      </Cut>
    );
  });
  const hand = handArr.length ? handArr[handArr.length - 1] : null;
  const left = START.filter((s) => t < s).length; // 뭉치에 남은 장수
  const stack = [];
  for (let k = 3; k >= 4 - left; k--) {
    stack.push(
      <Cut key={k} x={P0.x + (k - 1.5) * 4} y={P0.y - dh / 2 + (k - 1.5) * 2} r={(k - 1.5) * 4} s={DWS} z={3} j={0.5} seed={'b5st' + k}>
        <g transform={`translate(${-DW / 2} ${-DH / 2})`}>
          <DocPaper k={k} />
        </g>
      </Cut>,
    );
  }
  const strips: React.ReactNode[] = [];
  if (on) {
    for (let i = 0; i < 16; i++) {
      const per = 0.4;
      const ph = ((t - 4.6 + rnd('b52p' + i) * per * 3) / per) % 3;
      if (ph > 1 || ph < 0) continue;
      const x0 = SHRED_BIN.x + 24 + rnd('b52x' + i) * (SHRED_BIN.w - 48);
      const y = SHRED_HEAD_BOTTOM + 6 + (top - SHRED_HEAD_BOTTOM - 30) * ph * ph;
      strips.push(<Strip1 key={i} x={x0} y={y} r={(rnd('b52r' + i) - 0.5) * 50} len={110 + rnd('b52l' + i) * 40} seed={'b52s' + i} z={0} />);
    }
  }
  // 팔: 서류를 잡고 따라가다, 놓은 뒤 손을 턴다
  const wl = (wx: number, wy: number) => [(wx - WX) / WS, (wy - SY) / WS] as [number, number];
  let arm: Record<string, unknown>;
  if (handsUp) arm = {armR: 60 + 14 * Math.sin(t * 22), elbowR: 90, armL: 60 - 14 * Math.sin(t * 22), elbowL: 90};
  else if (hand) arm = {...POSE.idle, ...reach(CAST.woman, 'R', wl(hand.x, hand.y + 6)), armL: 30, elbowL: 100};
  else arm = {...POSE.hold, armR: 30, elbowR: 100};
  return (
    <Stage bg="cream" cam={{x: 930, y: 620, s: 1.3}}>
      <Cut x={WX} y={SY + enter.dy} s={WS * enter.s} o={enter.o} z={enter.z} seed="b5w2">
        <Person
          uid="b52w"
          look={CAST.woman}
          {...POSE.idle}
          {...arm}
          {...(handsUp ? FACE.pleased : {...FACE.smile, mouth: talking(idx, t < 5.0)})}
          blink={blinking(idx, 3)}
          turn={0.5}
          lean={t > 4.2 && t < 5.7 ? 4 : 0}
          boil={1}
        />
      </Cut>
      {t >= 3.0 && stack}
      <Cut x={SX} y={SY} s={SS} z={2} j={on ? 1.6 : 0.4} seed="b5sh2">
        <Shredder tint layer="back" on={on} lid={lid} fill={fill} seed="b5shr2" />
        {docs}
        <Shredder tint layer="front" on={on} lid={lid} fill={fill} seed="b5shr2" />
        <clipPath id="b5-bin2">
          <rect x={SHRED_BIN.x} y={SHRED_HEAD_BOTTOM + 4} width={SHRED_BIN.w} height={SHRED_BIN.y + SHRED_BIN.h - SHRED_HEAD_BOTTOM} />
        </clipPath>
        <g clipPath="url(#b5-bin2)">{strips}</g>
      </Cut>
    </Stage>
  );
};
