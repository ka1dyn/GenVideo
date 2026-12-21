import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {markerLoop, roughRect, type Pt} from '../../engine/rough';
import {ease, jit, on, prog, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {KEYS, LockPhone} from '../../episode/LockPhone';

// 02 (10.3–15.0): 소리 두 번의 파형은 얼핏 같지만 군데군데 다르다. 그 차이가 키 하나씩에 닿는다.

const STRIP = {w: 900, h: 210};
const X0 = 90; // 종이띠 왼쪽
const YS = [290, 580]; // 종이띠 가운데 y
const PH = {x: 1530, y: 470, s: 1.0};
const KEYSEL = [3, 7]; // 띠 위/아래가 가리키는 키 (예시)

/** 두드린 소리의 파형: 조용하다가 터지고 잦아든다. 두 띠는 비슷하지만 주기와 잦아드는 속도가 조금 다르다 */
const wave = (k: number): string => {
  const om = k === 0 ? 0.16 : 0.173;
  const dec = k === 0 ? 0.0085 : 0.0068;
  const amp = k === 0 ? 70 : 62;
  const start = 150;
  const pts: string[] = [];
  for (let x = 24; x <= STRIP.w - 24; x += 5) {
    let y = jit(`w${k}${x}`, 0, 2.2);
    if (x > start) {
      const d = x - start;
      y += amp * Math.exp(-dec * d) * Math.sin(om * d) * Math.min(1, d / 10);
    }
    pts.push(`${x - STRIP.w / 2} ${y}`);
  }
  return 'M ' + pts.join(' L ');
};
const WAVES = [wave(0), wave(1)];

export const Scene02: React.FC = () => {
  const {t} = useT();
  const pa = [prog(t, 10.4, 11.15), prog(t, 10.65, 11.4)];
  const keyPos = (k: number): Pt => [PH.x + KEYS[KEYSEL[k]][0] * PH.s, PH.y + KEYS[KEYSEL[k]][1] * PH.s];

  return (
    <Stage bg="blueprint">
      {/* 소리 두 개를 적은 종이띠 */}
      {[0, 1].map((k) => {
        const y = YS[k];
        const dr = t < 10.35 + k * 0.2 ? {o: 0, z: 4, s: 1, dy: 0} : {o: 1, z: 2, s: 1, dy: 0};
        return (
          <Cut key={k} x={X0 + STRIP.w / 2} y={y} r={k ? 0.8 : -0.9} z={dr.z} o={dr.o} j={0.6} seed={`b3s${k}`}>
            <path d={roughRect(-STRIP.w / 2, -STRIP.h / 2, STRIP.w, STRIP.h, 6, `b3sp${k}`, 1.2)} fill={C.cream} />
            <line x1={-STRIP.w / 2 + 20} x2={STRIP.w / 2 - 20} y1={0} y2={0} stroke={C.grayLight} strokeWidth={3} />
            <Stroke d={WAVES[k]} color={C.ink} w={5} p={pa[k]} />
          </Cut>
        );
      })}

      {/* 다른 곳마다 마커 동그라미 */}
      {[0, 1].map((k) =>
        [0, 1].map((n) => {
          const t0 = 11.5 + n * 0.14 + k * 0.07;
          const cx = X0 + 150 + 190 + n * 160 + (k ? 8 : 0);
          return (
            <Stroke
              key={`${k}${n}`}
              d={markerLoop(cx + 30, YS[k], 56, 92, `b3m${k}${n}`)}
              color={C.red}
              w={7}
              p={prog(t, t0, t0 + 0.25, ease.o)}
            />
          );
        }),
      )}

      {/* 키패드 */}
      {on(t, 11.7) && (
        <Cut x={PH.x} y={PH.y + (1 - prog(t, 11.7, 11.97, ease.o)) * -60} s={PH.s * (1 + 0.1 * (1 - prog(t, 11.7, 11.97)))} z={prog(t, 11.7, 11.97) < 1 ? 4 : 2} j={0.5} seed="b3ph">
          <LockPhone seed="b3lp2" />
        </Cut>
      )}

      {/* 띠에서 키로 이어지는 끈 */}
      {[0, 1].map((k) => {
        const a: Pt = [X0 + STRIP.w - 10, YS[k]];
        const kp = keyPos(k);
        const b: Pt = [kp[0] - 46, kp[1] + (k ? 2 : 4)];
        const p = prog(t, 12.45 + k * 0.2, 12.85 + k * 0.2, ease.io);
        const mid: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (k ? 60 : -60)];
        return <Stroke key={k} d={`M ${a[0]} ${a[1]} Q ${mid[0]} ${mid[1]} ${b[0]} ${b[1]}`} color={C.yellow} w={12} p={p} />;
      })}

      {/* 닿은 키를 마커로 둘러싼다 */}
      {[0, 1].map((k) => {
        const t0 = 12.9 + k * 0.2;
        const [cx, cy] = keyPos(k);
        return (
          <g key={k}>
            <Stroke d={markerLoop(cx, cy, 50, 50, `b3k${k}`)} color={C.red} w={8} p={prog(t, t0, t0 + 0.22, ease.o)} />
          </g>
        );
      })}
    </Stage>
  );
};
