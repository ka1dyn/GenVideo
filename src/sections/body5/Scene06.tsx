import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {Person, reach} from '../../shared/characters/Person';
import {FACE, POSE, blinking, stride} from '../../shared/characters/presets';
import {ShredStrips} from '../../episode/ShredStrips';
import {roughPoly, roughRect} from '../../engine/rough';
import {drop, ease, kf, prog, rnd, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {Bucket, LOOKS, Strip1, Table, WIN, Window} from './parts';

// 06 (16.14-19.52) 예전에 미국 국방부가 비슷한 퍼즐을 대회로 냈을 때는: 담당자가 띠를 쏟고, 깃발과 함께 사람들이 달라붙는다
export const OX = 430;
export const OY = 850;
export const OS = 1.15;
export const TX = 560;
export const TY = 690;
export const CROWD = [
  {k: 'a', x: 790, s: 0.92},
  {k: 'b', x: 930, s: 0.88},
  {k: 'c', x: 1070, s: 0.94},
  {k: 'd', x: 1210, s: 0.9},
  {k: 'e', x: 1350, s: 0.93},
];

const Flag: React.FC<{t: number}> = ({t}) => {
  const w = Math.sin(t * 14) * 8;
  return (
    <g>
      <line x1={0} y1={0} x2={0} y2={-230} stroke={C.kraftDark} strokeWidth={8} strokeLinecap="round" />
      <path d={roughPoly([[0, -230], [110, -215 + w], [96, -180 + w * 1.5], [112, -146 + w], [0, -150]], 'b5flag', 0.8, 6)} fill={C.red} stroke={C.redDark} strokeWidth={3} />
    </g>
  );
};

export const Scene06: React.FC = () => {
  const {t, idx} = useT();
  const L = LOOKS.officer;
  const enter = drop(t, 16.1, 0.3, -30, 2);
  const tip = kf(t, [[17.1, 0], [17.45, 105], [18.5, 105], [18.9, 20]], ease.io);
  const flagUp = t > 18.0;
  // 양동이는 오른손(화면 오른쪽)에: 손 위치
  const hx = 95;
  const hy = -170;
  const handW = {x: OX + hx * OS, y: OY + hy * OS};
  const pour = prog(t, 17.4, 18.6);
  // 입구의 세계 좌표
  const r = (tip * Math.PI) / 180;
  const mx = handW.x + (Math.cos(r) * 100 - Math.sin(r) * -40) * OS;
  const my = handW.y + (Math.sin(r) * 100 + Math.cos(r) * -40) * OS;
  const falling = [];
  for (let i = 0; i < 26; i++) {
    const b = 17.45 + i * 0.045;
    const u = prog(t, b, b + 0.5);
    if (u <= 0 || u >= 1) continue;
    const tx = 700 + rnd('b56x' + i) * 220;
    const ty = TY - 6;
    // 입구 위치는 출발 시각의 값을 근사: 기울어진 뒤의 입구
    const x = mx + 20 + (tx - mx - 20) * u;
    const y = my + (ty - my) * u * u - Math.sin(u * 3.14) * 20;
    falling.push(<Strip1 key={i} x={x} y={y} r={(rnd('b56r' + i) - 0.5) * 90 + u * 120} len={90 + rnd('b56l' + i) * 40} seed={'b56f' + i} z={1} />);
  }
  const pileS = kf(t, [[17.6, 0.02], [18.7, 1]], ease.o);
  return (
    <Stage bg="sky" cam={{x: 1000, y: 540, s: 1.12}} bgRect={[-400, -300, 2800, 1700]}>
      <Cut x={1150} y={80} z={1} j={0.3} seed="b5win6">
        <Window />
      </Cut>
      {CROWD.map((c, i) => {
        const start = 18.15 + i * 0.08;
        const fx = kf(t, [[start, 2150 + i * 90], [start + 0.95, c.x]], ease.o);
        const run = t > start && t < start + 0.95;
        const mid = t >= start + 0.95;
        return (
          <Cut key={c.k} x={fx} y={TY + 76} s={c.s} z={1} seed={'b5c6' + c.k}>
            <Person
              uid={'b56' + c.k}
              look={LOOKS[c.k]}
              {...POSE.idle}
              {...(run ? stride(t, start, start + 0.95, 5) : {})}
              {...(mid ? {armL: 40, elbowL: 80, armR: 40, elbowR: 80, lean: -12} : {})}
              {...(mid ? FACE.effort : FACE.smile)}
              blink={blinking(idx, i + 2)}
              turn={-0.6}
              boil={1}
            />
          </Cut>
        );
      })}
      <Cut x={TX} y={TY} z={2} j={0.3} seed="b5tab6">
        <Table w={1500} />
      </Cut>
      <Cut x={TX + 300} y={TY + 4} s={pileS * 0.95} z={1} j={0.3} seed="b5pile6">
        <ShredStrips kind="pile" w={520} seed="b5pile6" boil={0.3} />
      </Cut>
      {falling}
      <Cut x={OX} y={OY + enter.dy} s={OS * enter.s} o={enter.o} z={enter.z} seed="b5off6">
        <Person
          uid="b56o"
          look={L}
          {...POSE.idle}
          {...reach(L, 'R', [hx, hy])}
          {...(flagUp ? {armL: 150 + 10 * Math.sin(t * 14), elbowL: -20, handL: 'fist' as const} : {})}
          {...(flagUp ? FACE.happy : FACE.serious)}
          blink={blinking(idx, 5)}
          turn={0.3}
          holdL={flagUp ? <Flag t={t} /> : undefined}
          boil={1}
        />
      </Cut>
      <Cut x={handW.x} y={handW.y} r={tip} s={OS} z={3} j={0.5} seed="b5bk6">
        <Bucket />
      </Cut>
    </Stage>
  );
};
