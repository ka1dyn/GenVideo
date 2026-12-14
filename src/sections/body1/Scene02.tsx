import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {useT, drop, prog, ease} from '../../engine/stop';
import {C} from '../../tokens';
import {roughRect} from '../../engine/rough';
import {FactCard} from './parts';

const COLS = 4;
const ROWS = 3;
const CW = 330;
const CH = 205;
const X0 = 960 - (COLS * CW) / 2;
const Y0 = 500 - (ROWS * CH) / 2;
const TINTS = [C.blue, C.green, C.orange, C.teal, C.mustard, C.blueDeep];

/** 4.0–8.8 칸막이의 칸마다 카드가 하나씩 들어차고, 카드가 하나씩 빠져나가 텅 빈다 */
export const Scene02: React.FC = () => {
  const {t} = useT();
  const fr = drop(t, 4.1, 0.3, -60);
  return (
    <Stage bg="blueprint">
      <Cut x={960} y={500 + fr.dy} z={fr.z} s={fr.s} o={fr.o} seed="shelf" j={0.5}>
        <path d={roughRect(-COLS * CW / 2 - 24, -ROWS * CH / 2 - 24, COLS * CW + 48, ROWS * CH + 48, 8, 'frame', 1.6)} fill={C.kraft} stroke={C.ink} strokeWidth={4} />
        {Array.from({length: ROWS * COLS}).map((_, k) => {
          const c = k % COLS;
          const r = Math.floor(k / COLS);
          return <path key={k} d={roughRect(-COLS * CW / 2 + c * CW + 8, -ROWS * CH / 2 + r * CH + 8, CW - 16, CH - 16, 4, 'cell' + k, 1)} fill={C.kraftDark} stroke={C.ink2} strokeWidth={2.5} />;
        })}
      </Cut>
      {Array.from({length: ROWS * COLS}).map((_, k) => {
        const c = k % COLS;
        const r = Math.floor(k / COLS);
        const cx = X0 + c * CW + CW / 2;
        const cy = Y0 + r * CH + CH / 2;
        const tIn = 5.05 + k * 0.13;
        const tOut = 7.6 + ((k * 5) % 12) * 0.045;
        const d = drop(t, tIn, 0.22, -40);
        const u = prog(t, tOut, tOut + 0.5, ease.i);
        const dirX = (c - 1.5) * 1.0;
        return (
          <Cut key={k} x={cx + dirX * 900 * u} y={cy + d.dy + (r - 1) * 700 * u + 160 * u} r={(c - 1.5) * 25 * u} z={u > 0 ? 4 : d.z} s={d.s * 0.92} o={u >= 1 ? 0 : d.o} seed={'k' + k} j={0.4}>
            <FactCard w={260} h={200} tint={TINTS[k % 6]} seed={'fk' + k} />
          </Cut>
        );
      })}
    </Stage>
  );
};
