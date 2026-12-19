import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {Person} from '../../shared/characters/Person';
import {FACE, POSE, blinking} from '../../shared/characters/presets';
import {ShredStrips} from '../../episode/ShredStrips';
import {roughRect} from '../../engine/rough';
import {kf, prog, rnd, useT, ease} from '../../engine/stop';
import {C} from '../../tokens';
import {BillSheet} from '../../episode/BillSheet';
import {LOOKS, Table, Window} from './parts';
import {CROWD, TX, TY} from './Scene06';

// 07 (19.52-23.04) 사람들이 600시간 가까이 매달려서야 풀었던 일입니다: 창밖 해와 달이 번갈아 오가고, 사람들이 처지고, 커피잔이 쌓이다 겨우 한 장
const Cup: React.FC<{i: number}> = ({i}) => (
  <g>
    <path d={roughRect(-26, -46, 52, 46, 6, 'b5cup' + i, 0.6)} fill={C.white} stroke={C.gray} strokeWidth={3} />
    <path d={roughRect(24, -36, 18, 26, 8, 'b5cuph' + i, 0.5)} fill="none" stroke={C.gray} strokeWidth={5} />
    <rect x={-20} y={-42} width={40} height={8} fill={C.hairBrown} />
  </g>
);

export const Scene07: React.FC = () => {
  const {t, idx} = useT();
  const T0 = 19.52;
  const ph = Math.max(0, (t - T0) / 0.36);
  const h = Math.floor(ph);
  const p = 0.08 + 0.84 * (ph - h);
  const night = h % 2 === 1;
  const cups = Math.min(8, 1 + Math.floor((t - T0) / 0.4));
  const win = t > 21.45;
  const droop = prog(t, T0, 21.4, ease.io);
  return (
    <Stage bg="sky" cam={{x: 1110, y: 470, s: 1.45}} bgRect={[-400, -300, 2800, 1700]}>
      <Cut x={1150} y={80} z={1} j={0.3} seed="b5win7">
        <Window night={night} p={p} />
      </Cut>
      {CROWD.map((c, i) => {
        const lean = -10 - 22 * droop;
        const sleepy = c.k === 'c' && t > 20.3 && t < 21.4;
        const cheer = t > 21.45;
        const wig = Math.sin(t * 9 + i * 1.7);
        let body: Record<string, unknown> = {armL: 45 + 18 * wig, elbowL: 80, armR: 45 - 18 * wig, elbowR: 80, lean};
        if (sleepy) body = {armL: 20, elbowL: 40, armR: 20, elbowR: 40, lean: -34, headTilt: -16};
        if (cheer) body = c.k === 'c' ? {armR: 150, elbowR: -10, armL: 30, elbowL: 60, lean: 0, holdR: undefined} : {armL: 120, elbowL: 20, armR: 100, elbowR: 30, lean: -6};
        const face = cheer ? FACE.happy : sleepy ? {eyes: 'closed' as const, mouth: 'flat' as const} : droop > 0.55 ? {eyes: 'half' as const, mouth: 'frown' as const} : FACE.effort;
        return (
          <Cut key={c.k} x={c.x} y={TY + 76 + (sleepy ? 14 : 0)} s={c.s} z={1} seed={'b5c7' + c.k}>
            <Person uid={'b57' + c.k} look={LOOKS[c.k]} {...POSE.idle} {...body} {...face} blink={blinking(idx, i + 4)} turn={-0.6} boil={1} />
          </Cut>
        );
      })}
      <Cut x={TX} y={TY} z={2} j={0.3} seed="b5tab7">
        <Table w={1500} />
      </Cut>
      <Cut x={TX + 300} y={TY + 4} s={0.95 + 0.02 * Math.sin(t * 12)} z={1} j={0.3} seed="b5pile7">
        <ShredStrips kind="pile" w={520} seed="b5pile6" boil={0.3} />
      </Cut>
      {Array.from({length: cups}, (_, i) => (
        <Cut key={i} x={1560 + (rnd('b57cx' + i) - 0.5) * 12} y={TY - i * 44 + 4} r={(rnd('b57cr' + i) - 0.5) * 6} z={1} j={0.4} seed={'b5cup' + i}>
          <Cup i={i} />
        </Cut>
      ))}
      {win && (
        <Cut x={1210} y={TY - 400 + kf(t, [[21.45, 40], [21.75, 0]], ease.o)} r={-4} s={0.55} z={3} seed="b5won7">
          <g transform="translate(-150 -195)">
            <BillSheet seed="b5bill" />
          </g>
        </Cut>
      )}
    </Stage>
  );
};
