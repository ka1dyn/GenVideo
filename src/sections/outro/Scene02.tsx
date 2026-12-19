import React from 'react';
import {Stage, Cut, Stroke} from '../../engine/paper';
import {Head} from '../../shared/characters/Person';
import {CAST, FACE} from '../../shared/characters/presets';
import {LockPhone} from '../../episode/LockPhone';
import {roughEllipse, roughRect} from '../../engine/rough';
import {drop, ease, kf, pop, prog, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {PadLock} from './parts';

// 02 (2.78-4.98) 얼굴이나 지문으로 잠금을 풀고: 왼쪽 얼굴 인식 괄호가 딱 맞고, 오른쪽 엄지 지문이 읽히고, 둘 다 열린다
const H = 640;
const K = H / 600;
const LX = 560;
const RX = 1360;
const PY = 500;

const Bracket: React.FC<{sx: number; sy: number; hw: number; hh: number}> = ({sx, sy, hw, hh}) => (
  <path d={`M${sx * (hw - 46)},${sy * hh} L${sx * hw},${sy * hh} L${sx * hw},${sy * (hh - 46)}`} fill="none" stroke={C.yellow} strokeWidth={10} strokeLinecap="butt" strokeLinejoin="miter" />
);

export const Scene02: React.FC = () => {
  const {t} = useT();
  const open = prog(t, 4.28, 4.46, ease.back);
  const hop = kf(t, [[4.28, 0], [4.36, -16], [4.5, 0]], ease.o);
  const dl = drop(t, 2.78, 0.3, -90, 2);
  const dr = drop(t, 3.2, 0.3, -90, 2);
  // 얼굴 괄호: 크게 열렸다가 얼굴에 딱 맞는다
  const fit = kf(t, [[2.88, 1.7], [3.14, 1], [3.2, 1.05], [3.3, 1]], ease.o);
  const bo = t < 2.88 ? 0 : 1;
  // 엄지: 아래에서 올라와 지문 자리를 누르고, 링이 차오른다
  const up = kf(t, [[3.42, 260], [3.72, 0]], ease.o);
  const ring = prog(t, 3.74, 4.22, ease.io);
  const padY = 120 * K;
  return (
    <Stage>
      {/* 왼쪽: 얼굴 인식 */}
      <Cut x={LX} y={PY + dl.dy + (t > 4.28 ? hop : 0)} z={dl.z} s={dl.s} o={dl.o} seed="o2L">
        <LockPhone h={H} keypad={false} screenColor={C.blueDeep} seed="o2lpL">
          <g transform="translate(0 -176)">
            <PadLock open={open} seed="o2plL" />
          </g>
          <g transform="translate(0 40)">
            <Cut z={0} s={1.75} j={0.4} seed="o2face">
              <Head uid="o2head" look={CAST.man} {...FACE.neutral} gaze={[0, 0]} boil={0.6} />
            </Cut>
            {bo > 0 && (
              <g transform={`scale(${fit})`}>
                <Bracket sx={-1} sy={-1} hw={100} hh={110} />
                <Bracket sx={1} sy={-1} hw={100} hh={110} />
                <Bracket sx={-1} sy={1} hw={100} hh={110} />
                <Bracket sx={1} sy={1} hw={100} hh={110} />
              </g>
            )}
          </g>
        </LockPhone>
      </Cut>
      {/* 오른쪽: 지문 */}
      <Cut x={RX} y={PY + dr.dy + (t > 4.28 ? hop : 0)} z={dr.z} s={dr.s} o={dr.o} seed="o2R">
        <LockPhone h={H} keypad={false} screenColor={C.blueDeep} seed="o2lpR">
          <g transform="translate(0 -176)">
            <PadLock open={open} seed="o2plR" />
          </g>
          <g transform="translate(0 120)">
            <path d={roughEllipse(0, 0, 96, 96, 'o2pad', 1.2)} fill={C.navyDark} stroke={C.blueLight} strokeWidth={6} />
            <Stroke d="M0,-90 A90,90 0 1 1 -0.1,-90" color={C.yellow} w={11} p={ring} />
          </g>
        </LockPhone>
      </Cut>
      <Cut x={RX + 8} y={PY + padY + 40 + up + 0} z={3} j={0.8} seed="o2thumb" o={t > 3.42 ? 1 : 0}>
        <path d="M-52,500 L-52,40 Q-52,-80 0,-84 Q52,-80 52,40 L52,500 Z" fill={C.skin} />
        <path d="M30,-40 Q50,-10 52,40 L52,500 L36,500 L36,40 Q34,-10 20,-52 Z" fill={C.skinShade} opacity={0.7} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${-30 + i * 6},${-20 + i * 2} Q0,${-60 + i * 12} ${30 - i * 6},${-20 + i * 2}`} fill="none" stroke={C.skinShade} strokeWidth={4} strokeLinecap="round" />
        ))}
      </Cut>
    </Stage>
  );
};
