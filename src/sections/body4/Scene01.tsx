import React from 'react';
import {Stage, Cut, Stroke} from '../../engine/paper';
import {roughRect, wobbleLine, type Pt} from '../../engine/rough';
import {drop, ease, kf, prog, rnd, useT} from '../../engine/stop';
import {Pen} from '../../episode/Pen';
import {ShredStrips} from '../../episode/ShredStrips';
import {C} from '../../tokens';

// 01 (0-5.3) 책상 위: "눈에 띄는 두 가지"가 놓이고, 하나(펜)만 남아 커진다.

const W = 520;
const H = 400;

// 주변에 흩어진 쪽지: 사람들이 시켜 본 '다른 것들'. 글자는 없고 서로 다른 낙서 하나씩
const OTHERS: {x: number; y: number; r: number; t0: number; kind: number; col: string}[] = [
  {x: 230, y: 270, r: -8, t0: 0.15, kind: 0, col: C.blue},
  {x: 640, y: 170, r: 6, t0: 0.3, kind: 1, col: C.orange},
  {x: 1090, y: 200, r: -5, t0: 0.42, kind: 2, col: C.green},
  {x: 1650, y: 250, r: 9, t0: 0.55, kind: 3, col: C.mustard},
  {x: 210, y: 760, r: 7, t0: 0.68, kind: 1, col: C.red},
  {x: 700, y: 840, r: -6, t0: 0.8, kind: 3, col: C.blueDeep},
  {x: 1230, y: 850, r: 5, t0: 0.92, kind: 0, col: C.redDark},
  {x: 1700, y: 770, r: -9, t0: 1.04, kind: 2, col: C.slate},
];

const Doodle: React.FC<{kind: number; col: string; seed: string}> = ({kind, col, seed}) => {
  const pts: Pt[][] = [
    [[-90, 20], [-40, -60], [10, 30], [60, -50], [100, 10]],
    [[-70, -60], [70, -60], [70, 60], [-70, 60], [-70, -60]],
    [[0, -70], [75, 55], [-75, 55], [0, -70]],
    [[-100, 0], [-50, -40], [0, 0], [50, 40], [100, 0]],
  ];
  return <path d={wobbleLine(pts[kind], seed, 2.5, 26)} fill="none" stroke={col} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />;
};

const Card: React.FC<{seed: string; col?: string}> = ({seed, col = C.paper}) => (
  <path d={roughRect(-W / 2, -H / 2, W, H, 16, seed, 1.4)} fill={col} />
);

export const Scene01: React.FC = () => {
  const {t} = useT();

  // 두 장: 펜 카드(왼쪽)와 파쇄 띠 카드(오른쪽)
  const dA = drop(t, 1.42, 0.27, -60, 2);
  const dB = drop(t, 1.72, 0.27, -60, 2);
  // 나머지는 바깥으로 밀려난다
  const away = prog(t, 2.3, 2.9, ease.i);
  // 첫 번째는: 띠 카드가 오른쪽으로 빠지고 펜 카드가 가운데로 커진다
  const outB = prog(t, 3.1, 3.6, ease.i);
  const toC = prog(t, 3.1, 3.75, ease.io);
  const ax = kf(t, [[1.42, 640], [3.1, 640], [3.75, 960]], ease.io);
  const as = 1 + 0.45 * toC;
  const scrib = prog(t, 4.0, 4.5, ease.o);
  const wig = t > 4.5 ? Math.sin((t - 4.5) * 14) * 4 : 0;
  const loops: Pt[] = Array.from({length: 70}, (_, i) => {
    const u = i / 69;
    return [-190 + 380 * u + 26 * Math.cos(u * Math.PI * 2 * 6), 125 + 26 * Math.sin(u * Math.PI * 2 * 6)] as Pt;
  });
  const scribD = wobbleLine(loops, 'b401', 1.4, 14);

  return (
    <Stage bg="kraft">
      {OTHERS.map((o, i) => {
        const d = drop(t, o.t0, 0.27, -50, 2);
        const dx = (o.x - 960) * 0.9 * away;
        const dy = (o.y - 540) * 0.9 * away;
        return (
          <Cut key={i} x={o.x + dx} y={o.y + d.dy + dy} r={o.r + away * 18} s={0.5 * d.s} z={d.z} o={d.o} seed={'b401o' + i}>
            <Card seed={'b401c' + i} />
            <Doodle kind={o.kind} col={o.col} seed={'b401d' + i} />
          </Cut>
        );
      })}
      <Cut x={ax} y={520 + dA.dy} r={-3 + toC * 3} s={as * dA.s} z={dA.z} o={dA.o} seed="b401A">
        <Card seed="b401cA" />
        <Cut x={0} y={0} z={0} j={0.3} seed="b401pen">
          <Pen len={420} angle={72 + wig} seed="b401p" />
        </Cut>
        <Stroke d={scribD} color={C.ink2} w={9} p={scrib} />
      </Cut>
      <Cut x={1280 + 800 * outB} y={520 + dB.dy} r={2 + outB * 14} s={dB.s} z={dB.z} o={dB.o} seed="b401B">
        <Card seed="b401cB" col={C.slate} />
        <Cut x={0} y={20} s={1.8} z={0} j={0.3} seed="b401st">
          <ShredStrips kind="handful" seed="b401s" boil={0.4} />
        </Cut>
      </Cut>
    </Stage>
  );
};
