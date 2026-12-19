import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {LockPhone, lockDot} from '../../episode/LockPhone';
import {roughCircle} from '../../engine/rough';
import {drop, ease, kf, pop, prog, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {Megaphone} from './parts';

// 08 (19.87-24.40) 비밀번호를 맞혔다는 이야기는 아직 과장에 가깝습니다: 메가폰이 여섯 자리를 크게 부풀려 떠들다가, 실제 크기로 쪼그라든다
const H0 = 430;
const PX = 400;
const PY = 560;
const MX = 830;
const MY = 450;
const BIG = 58;
const BX = (i: number) => 1190 + i * 125;
const BY = (i: number) => 450 + (i % 2 ? 26 : -26);

export const Scene08: React.FC = () => {
  const {t} = useT();
  const pd = drop(t, 19.9, 0.3, -90, 2);
  const md = drop(t, 20.1, 0.3, -90, 2);
  const out = prog(t, 22.3, 22.85, ease.i); // 메가폰이 넘어져 떨어짐
  const slide = prog(t, 22.9, 23.5, ease.io); // 휴대폰이 가운데로
  const H = H0 + (520 - H0) * slide;
  const px = PX + (960 - PX) * slide;
  const py = PY + (500 - PY) * slide;
  const talk = t > 20.3 && t < 22.0;
  const pulse = Math.floor(t * 9) % 3;
  return (
    <Stage>
      <Cut x={px} y={py + pd.dy} s={pd.s} z={pd.z} o={pd.o} seed="o8phone">
        <LockPhone h={H} filled={6} seed="o8lp" />
      </Cut>
      {md.o > 0 && out < 1 && (
        <Cut x={MX - out * 120} y={MY + md.dy + out * 800} r={-80 * out} s={md.s * 1.3} z={md.z} seed="o8mega">
          <Megaphone seed="o8mg" />
        </Cut>
      )}
      {/* 소리 물결 */}
      {talk &&
        [0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M${1060 + i * 46},${450 - 40 - i * 18} Q${1085 + i * 50},450 ${1060 + i * 46},${450 + 40 + i * 18}`}
            fill="none"
            stroke={C.yellow}
            strokeWidth={12}
            strokeLinecap="round"
            opacity={i <= pulse ? 1 : 0}
          />
        ))}
      {/* 부풀려진 여섯 자리 */}
      {Array.from({length: 6}, (_, i) => {
        const t0 = 20.35 + i * 0.15;
        if (t < t0) return null;
        const home = lockDot(i, H0);
        const hx = PX + home[0];
        const hy = PY + home[1];
        const u = prog(t, 22.0 + i * 0.04, 22.4 + i * 0.04, ease.io);
        if (u >= 1) return null;
        const x = BX(i) + (hx - BX(i)) * u;
        const y = BY(i) + 8 * Math.sin(t * 6 + i) * (1 - u) + (hy - BY(i)) * u;
        const s = pop(t, t0) * (1 - 0.9 * u) * (1 + 0.05 * Math.sin(t * 8 + i * 2));
        return (
          <Cut key={i} x={x} y={y} s={s} z={3} seed={'o8dot' + i}>
            <path d={roughCircle(0, 0, BIG, 'o8c' + i, 1.5)} fill={C.white} stroke={C.blueDeep} strokeWidth={14} />
          </Cut>
        );
      })}
    </Stage>
  );
};
