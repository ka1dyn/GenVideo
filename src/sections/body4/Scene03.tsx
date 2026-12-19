import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {roughCircle, roughPoly, roughRect, wobbleLine, type Pt} from '../../engine/rough';
import {ease, kf, prog, useT} from '../../engine/stop';
import {PenHand} from '../../episode/Pen';
import {C} from '../../tokens';

// 03 (8.85-14.1) 촬영 틀 안의 손과 펜. 틀이 올라가 종이가 밖에 놓이고, 검은 종이띠들이 닫혀 손과 펜 윗부분만 남는다.

const FX0 = 520;
const FX1 = 1400;
const Corner: React.FC<{x: number; y: number; sx: number; sy: number}> = ({x, y, sx, sy}) => (
  <path d={`M${x} ${y + sy * 64} L${x} ${y} L${x + sx * 64} ${y}`} fill="none" stroke={C.white} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
);

export const Scene03: React.FC = () => {
  const {t} = useT();
  // 틀이 위로 올라가며 종이를 밖에 둔다
  const up = ease.io(prog(t, 9.3, 10.15));
  const top = 250 - 140 * up;
  const bot = 800 - 130 * up;

  // 검은 종이띠 네 장이 차례로 닫힌다 (아래 → 양옆 → 위)
  const cb = ease.o(prog(t, 11.05, 11.6));
  const cl = ease.o(prog(t, 11.45, 11.95));
  const cr = ease.o(prog(t, 11.55, 12.05));
  const ct = ease.o(prog(t, 11.85, 12.35));

  const hx = 985 + 45 * Math.sin(t * 7) + 10 * Math.sin(t * 19);
  const hy = 300 + 16 * Math.sin(t * 11 + 1);
  const tilt = 20 + 6 * Math.sin(t * 8.5);

  const ink: Pt[] = Array.from({length: 80}, (_, i) => {
    const v = i / 79;
    return [560 + 600 * v + 20 * Math.cos(v * Math.PI * 2 * 12), 790 + 18 * Math.sin(v * Math.PI * 2 * 12)] as Pt;
  });
  const rec = Math.floor(t * 2.5) % 2 === 0;

  const blind = (key: string, x: number, y: number, w: number, h: number) => (
    <Cut z={3} j={0.3} seed={'b403' + key}>
      <path d={roughRect(x, y, w, h, 3, 'b403r' + key, 1.2)} fill={C.night} />
    </Cut>
  );
  const BIG = 1400;

  return (
    <Stage bg="kraft">
      {/* 종이: 틀 밖 아래 */}
      <Cut x={900} y={820} r={-1.5} z={2} j={0.3} seed="b403pa">
        <path d={roughPoly([[-420, -150], [420, -150], [440, 150], [-440, 150]], 'b403sh', 1.2)} fill={C.paper} />
        <path d={wobbleLine(ink.map(([x, y]) => [x - 900, y - 820] as Pt), 'b403i', 1.2, 16)} fill="none" stroke={C.ink2} strokeWidth={7} strokeLinecap="round" />
      </Cut>

      {/* 펜을 쥔 손 */}
      <Cut x={hx} y={hy} z={2} j={0.5} seed="b403hand">
        <PenHand tilt={tilt} seed="b403ph" />
      </Cut>

      {/* 가림띠: 틀 밖을 가린다 */}
      {blind('b', -BIG, bot + (1 - cb) * 500, BIG * 3, 700)}
      {blind('l', -BIG + (FX0 + BIG) * 0 - (1 - cl) * 600, -BIG, FX0 + BIG, BIG * 3)}
      {blind('r', FX1 + (1 - cr) * 600, -BIG, BIG, BIG * 3)}
      {blind('t', -BIG, -BIG + top + (1 - ct) * -500 - 0, BIG * 3, BIG)}

      {/* 촬영 틀 */}
      <Corner x={FX0} y={top} sx={1} sy={1} />
      <Corner x={FX1} y={top} sx={-1} sy={1} />
      <Corner x={FX0} y={bot} sx={1} sy={-1} />
      <Corner x={FX1} y={bot} sx={-1} sy={-1} />
      <path d={roughCircle(FX0 + 52, top + 52, 14, 'b403rec', 0.6)} fill={rec ? C.red : C.redDark} />
    </Stage>
  );
};
