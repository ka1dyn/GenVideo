import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {useT, drop, pop, prog, tw, ease, arc} from '../../engine/stop';
import {C, FONTS} from '../../tokens';
import {roughRect} from '../../engine/rough';
import {WordTile} from './parts';

const BASE = 760;
const SLOT = {x: 1520, y: 300};
const TWR = 380; // 탑 높이
const XS = [520, 720, 920, 1120, 1320, 1520, 1720];
const HS = [30, 44, 26, 38, 34, TWR, 28];
const TOWER = 5;
const word = (txt: string, sz: number) => (
  <text x={0} y={sz * 0.34} textAnchor="middle" fontFamily={FONTS.subtitle} fontSize={sz} fontWeight={800} fill={C.ink}>{txt}</text>
);

/** 13.1–18.4 빈칸 앞 단어들과 후보 막대. 서울만 압도적으로 솟아 빈칸에 들어간다 */
export const Scene04: React.FC = () => {
  const {t} = useT();
  const d1 = drop(t, 13.3, 0.25, -50);
  const d2 = drop(t, 13.75, 0.25, -50);
  const dSlot = drop(t, 14.2, 0.25, -50);
  const towerU = tw(t, 16.3, 16.95, 0, 1, ease.back);
  const flight = prog(t, 17.3, 17.8, ease.io);
  const [fx, fy] = arc(flight, XS[TOWER], BASE - TWR - 100, SLOT.x, SLOT.y, 110);
  return (
    <Stage bg="dark">
      <Cut x={400} y={SLOT.y + d1.dy} z={d1.z} s={d1.s} o={d1.o} seed="s4a">
        <WordTile w={520} h={190} seed="s4a">{word('대한민국의', 78)}</WordTile>
      </Cut>
      <Cut x={960} y={SLOT.y + d2.dy} z={d2.z} s={d2.s} o={d2.o} seed="s4b">
        <WordTile w={520} h={190} seed="s4b">{word('수도는', 90)}</WordTile>
      </Cut>
      <Cut x={SLOT.x} y={SLOT.y + dSlot.dy} z={1} s={dSlot.s} o={dSlot.o} seed="s4c" j={0.5}>
        <path d={roughRect(-260, -95, 520, 190, 10, 's4c', 1.4)} fill={C.night} stroke={C.yellow} strokeWidth={6} strokeDasharray="26 16" />
      </Cut>
      <Cut x={1120} y={BASE + 4} z={0} j={0.3} seed="base" o={t > 14.25 ? 1 : 0}>
        <rect x={-700} y={0} width={1400} height={8} fill={C.grayLight} />
      </Cut>
      {XS.map((x, i) => {
        const isTower = i === TOWER;
        const grow = isTower ? towerU : prog(t, 14.9 + i * 0.06, 15.3 + i * 0.06, ease.o);
        const h = Math.max(1, (isTower ? HS[i] : HS[i]) * grow);
        const dl = drop(t, 14.25 + i * 0.05, 0.2, -30);
        return (
          <g key={i}>
            <Cut x={x} y={BASE + 52 + dl.dy} z={1} o={dl.o} s={dl.s} seed={'lab' + i} j={0.5}>
              <WordTile w={150} h={50} seed={'lab' + i} />
            </Cut>
            <Cut x={x} y={BASE} z={isTower ? 3 : 1} o={grow > 0.01 ? 1 : 0} seed={'bar' + i} j={0.6}>
              <path d={roughRect(-62, -h, 124, h, 5, 'bar' + i, 1.2)} fill={isTower ? C.yellow : C.gray} stroke={C.ink} strokeWidth={4} />
            </Cut>
          </g>
        );
      })}
      {t >= 16.6 ? (
        <Cut x={flight > 0 ? fx : XS[TOWER]} y={flight > 0 ? fy : BASE - TWR - 100} s={pop(t, 16.6)} z={flight > 0 && flight < 1 ? 4 : 3} seed="seoul" j={0.6}>
          <WordTile w={520} h={190} fill={C.yellowSoft} seed="seoul">{word('서울', 86)}</WordTile>
        </Cut>
      ) : null}
    </Stage>
  );
};
