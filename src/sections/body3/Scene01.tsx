import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {wobbleLine, type Pt} from '../../engine/rough';
import {ease, kf, on, pop, prog, tw, useT} from '../../engine/stop';
import {C, FONTS} from '../../tokens';
import {Astra} from '../../episode/Astra';
import {KEYS, LockPhone} from '../../episode/LockPhone';
import {ThumbHand} from '../../episode/ThumbHand';

// 01 (0–10.3): 엄지를 보던 AI가 눈을 감고, 소리만 듣고 맞힌다.

const PH = {x: 1390, y: 450, s: 0.82}; // 휴대폰 자리
const AS = {x: 440, y: 850, s: 1.1}; // Astra 발 자리

/** 눈에 띄는 소리가 나는 때(누르는 순간)와 누르는 키. 소리는 6.3초부터만 화면에 번진다 */
const TAPS: {t: number; key: number; boom: [number, number]}[] = [
  {t: 0.7, key: 5, boom: [0, 0]},
  {t: 1.5, key: 2, boom: [0, 0]},
  {t: 2.3, key: 8, boom: [0, 0]},
  {t: 3.1, key: 4, boom: [0, 0]},
  {t: 3.9, key: 6, boom: [0, 0]},
  {t: 6.55, key: 3, boom: [3, 0.07]}, // [물결 수, 물결 간격(초)]
  {t: 7.05, key: 7, boom: [2, 0.2]},
  {t: 7.62, key: 1, boom: [4, 0.04]},
  {t: 8.2, key: 9, boom: [3, 0.12]},
];

const tapPress = (t: number, t0: number) => kf(t, [[t0 - 0.14, 0], [t0, 1], [t0 + 0.16, 0]], ease.io);

/** 엄지 끝이 지금 향하는 곳: 직전 키에서 다음 키로 눌리기 전에 미끄러진다 */
const thumbTip = (t: number): Pt => {
  let prev: Pt = KEYS[5];
  for (let i = 0; i < TAPS.length; i++) {
    const k = KEYS[TAPS[i].key];
    const glideA = TAPS[i].t - 0.5;
    const glideB = TAPS[i].t - 0.15;
    if (t < glideA) return prev;
    if (t < TAPS[i].t + 0.16) {
      const u = prog(t, glideA, glideB, ease.io);
      return [prev[0] + (k[0] - prev[0]) * u, prev[1] + (k[1] - prev[1]) * u];
    }
    prev = k;
  }
  return prev;
};

const lastTapBefore = (t: number) => {
  let r = -1;
  for (const k of TAPS) if (k.t - 0.14 <= t) r = k.t;
  return r;
};

/** 휴대폰에서 AI 쪽으로 번지는 물결 한 개 (원호) */
const Ring: React.FC<{r: number; seed: string; w: number}> = ({r, seed, w}) => {
  const c: Pt = [PH.x - 50, PH.y];
  const a = 0.62;
  const pts: Pt[] = [];
  for (let i = 0; i <= 7; i++) {
    const ang = Math.PI - a + (2 * a * i) / 7;
    pts.push([c[0] + Math.cos(ang) * r, c[1] + Math.sin(ang) * r]);
  }
  return <Stroke d={wobbleLine(pts, seed, 2.2, 40)} color={C.ink} w={w} />;
};

export const Scene01: React.FC = () => {
  const {t} = useT();

  // Astra: 엄지를 보다가(0–4.5) 놀라고(2.3) 시선을 거두고 눈을 감아 듣다가(5.2–8.6) 알아낸다
  const gaze: [number, number] = [
    kf(t, [[4.4, 0.9], [5.0, 0.1]]),
    kf(t, [[4.4, 0.3], [5.0, -0.7]]),
  ];
  const lid = t < 5.0 ? 0 : t < 5.5 ? tw(t, 5.0, 5.5, 0, 1) : t < 8.6 ? 1 : tw(t, 8.6, 8.8, 1, 0);
  const wide = t < 2.3 ? 0 : t < 3.4 ? kf(t, [[2.3, 0], [2.5, 0.8], [3.4, 0]]) : t > 8.7 ? kf(t, [[8.7, 0], [8.9, 1], [9.9, 0.6]]) : 0;
  const tilt = tw(t, 5.3, 6.3, 0, -4.5) * (t < 8.6 ? 1 : 1 - prog(t, 8.6, 8.9));
  const camS = tw(t, 0, 10.3, 1, 1.06, ease.io);

  const lastTap = lastTapBefore(t);
  const press = tapPress(t, lastTap > 0 ? lastTap : 99);

  return (
    <Stage cam={{x: 940, y: 500, s: camS}}>
      {/* Astra */}
      <Cut x={AS.x} y={AS.y} r={tilt} s={AS.s} z={2} j={1} seed="b3a-astra">
        <Astra seed="b3a" gaze={gaze} lid={lid} wide={wide} />
      </Cut>

      {/* 가림 종이를 덮은 휴대폰과 누르는 엄지 */}
      <Cut x={PH.x} y={PH.y} s={PH.s} z={2} j={0.6} seed="b3a-phone">
        <ThumbHand target={thumbTip(t)} press={press}>
          <LockPhone cover seed="b3a-lp" />
        </ThumbHand>
      </Cut>

      {/* 소리: 누를 때마다 휴대폰에서 AI 쪽으로 번지는 마커 물결과 "톡" */}
      {TAPS.filter((k) => k.boom[0] > 0).map((k, i) => {
        const n = k.boom[0];
        const rings = Array.from({length: n}, (_, j) => {
          const age = t - k.t - j * k.boom[1];
          if (age < 0) return null;
          const r = 170 + age * 1000;
          if (r > 640) return null;
          return <Ring key={j} r={r} seed={`b3r${i}${j}`} w={9 - j} />;
        });
        const since = t - (k.t + 0.02);
        const word = since >= 0 && since < 0.42 ? pop(t, k.t + 0.02) : 0;
        return (
          <g key={i}>
            {rings}
            {word > 0 && (
              <Cut
                x={PH.x - 70 + (i % 2) * 70}
                y={PH.y - 300 - (i % 2) * 30}
                r={i % 2 ? 9 : -8}
                s={word}
                z={0}
                j={0.5}
                seed={`b3w${i}`}>
                <text textAnchor="middle" fontFamily={FONTS.subtitle} fontWeight={900} fontSize={110} fill={C.ink}>
                  톡
                </text>
              </Cut>
            )}
          </g>
        );
      })}

      {/* 맞췄다: 머리 옆에 키 하나가 툭 놓인다 */}
      {on(t, 8.62) && (
        <Cut x={820} y={350} r={-6} s={pop(t, 8.62) * 1.0} z={3} j={0.7} seed="b3chip">
          <circle r={86} fill={C.yellow} />
          <circle r={86} fill="none" stroke={C.ink} strokeWidth={5} opacity={0.5} />
          <text y={34} textAnchor="middle" fontFamily={FONTS.stamp} fontSize={100} fill={C.ink}>
            7
          </text>
        </Cut>
      )}
      {on(t, 8.8) && (
        <g>
          <Stroke d="M 700 235 L 670 200" color={C.ink} w={7} p={prog(t, 8.8, 8.95)} />
          <Stroke d="M 755 205 L 750 160" color={C.ink} w={7} p={prog(t, 8.85, 9.0)} />
          <Stroke d="M 815 200 L 835 158" color={C.ink} w={7} p={prog(t, 8.9, 9.05)} />
        </g>
      )}
    </Stage>
  );
};
