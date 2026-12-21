import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {ease, kf, on, pop, prog, useT} from '../../engine/stop';
import {wobbleLine, type Pt} from '../../engine/rough';
import {C, FONTS} from '../../tokens';
import {KEYS, LockPhone} from '../../episode/LockPhone';
import {ThumbHand, thumbAt} from '../../episode/ThumbHand';
import {aim, Dot, GhostKey, lineD} from './marks';

/** ★ 01: 가림 종이 위에 엄지의 흔적으로 키패드가 그려진다 (0 ~ 14.33) */

type Ev = {t: number; k: number; press?: boolean; tip?: Pt; a?: number; b?: number};
const RAPID = [5, 3, 7, 2, 6, 4, 8, 0];
const EVENTS: Ev[] = [
  {t: 0, k: 5, b: 1.9},
  {t: 2.3, k: 1, press: true},
  {t: 3.1, k: 9, press: true},
  {t: 4.75, k: 1},
  {t: 5.35, k: 9},
  {t: 5.8, k: 1},
  {t: 6.45, k: 9},
  ...RAPID.map((k, i) => ({t: 8.6 + 0.42 * i, k, press: true})),
  {t: 12.5, k: 5, tip: [420, 520] as Pt, a: 0.45, b: 3},
];
const tipOf = (e: Ev): Pt => e.tip ?? aim(e.k);
const span = (e: Ev): [number, number] => [e.t - (e.a ?? (e.press ? 0.14 : 0.2)), e.t + (e.b ?? (e.press ? 0.14 : 0.2))];

const TIPX: [number, number][] = EVENTS.flatMap((e) => {
  const [a, b] = span(e);
  return [[a, tipOf(e)[0]], [b, tipOf(e)[0]]] as [number, number][];
});
const TIPY: [number, number][] = EVENTS.flatMap((e) => {
  const [a, b] = span(e);
  return [[a, tipOf(e)[1]], [b, tipOf(e)[1]]] as [number, number][];
});
const PRESS: [number, number][] = EVENTS.flatMap((e) => {
  const [a, b] = span(e);
  return e.press
    ? ([[a, 0], [e.t, 1], [b, 0]] as [number, number][])
    : ([[a, 0], [b, 0]] as [number, number][]);
});

const PRESSES = EVENTS.filter((e) => e.press);
const RING_T0 = 12.0;
const RING_DT = 0.11;

const PX = 960;
const PY = 540;

export const Scene01: React.FC = () => {
  const {t} = useT();

  // 엄지 자리: 쉬는 동안 아주 조금 흔들린다
  const sway = on(t, 0, 2.2) ? Math.sin(t * 2.4) * 3 : 0;
  const tip: Pt = [kf(t, TIPX, ease.io) + sway, kf(t, TIPY, ease.io) + sway * 0.6];
  const press = kf(t, PRESS, ease.io);
  const pose = thumbAt(tip);

  // 손목 점과 거리 표시 (6.4 ~ 8.5)
  const w1 = thumbAt(aim(1)).wrist;
  const w9 = thumbAt(aim(9)).wrist;
  const bracketP = prog(t, 6.35, 6.8, ease.o) * (1 - prog(t, 8.45, 8.6));

  // 엄지 꺾임 (4.6 ~ 5.55): 지금 자세의 엄지 뼈대(밑동-마디-끝)를 마커로 덧그린다. 꺾인 정도가 선의 굽음으로 읽힌다
  const skelP = prog(t, 4.6, 4.85, ease.o) * (on(t, 4.55, 5.55) ? 1 : 0);
  const skel = wobbleLine([pose.base, pose.knuckle, pose.tip], 'skel', 0.6, 400);

  // 가림 종이 위에 남는 마커
  const marks = (
    <g>
      {PRESSES.map((e, i) => {
        const key = e.k;
        const tp = e.t;
        const toRing = RING_T0 + RING_DT * i;
        const ringP = prog(t, toRing, toRing + 0.3, ease.o);
        const [kx, ky] = KEYS[key];
        const from = aim(key);
        const tail = prog(t, tp - 0.02, tp + 0.1);
        const showDot = on(t, tp + 0.1) && !(ringP > 0.55);
        const early = key === 1 || key === 9;
        const a = (thumbAt(from).angle * Math.PI) / 180;
        const nx = kx + Math.cos(a) * 40;
        const ny = ky + Math.sin(a) * 40;
        return (
          <g key={key}>
            {early && ringP < 0.02 ? <Stroke d={lineD(from, [kx, ky], 'tl' + key)} w={8} p={tail} /> : null}
            {showDot ? <Dot x={kx} y={ky} s={pop(t, tp + 0.1)} /> : null}
            {early && on(t, tp + 0.14) && ringP < 0.02 ? (
              <text x={nx} y={ny + 18} textAnchor="middle" fontFamily={FONTS.stamp} fontSize={58 * pop(t, tp + 0.14)} fill={C.red}>
                {key}
              </text>
            ) : null}
            {ringP > 0.02 ? <GhostKey k={key} p={ringP} seed="g1" /> : null}
          </g>
        );
      })}
    </g>
  );

  // 카메라: 앞부분은 손과 폰이 기울어 크게, 점이 쌓이는 8.6초부터 가림 종이로 밀려 들어가며 똑바로 선다
  const r = kf(t, [[0, -28], [7.8, -28], [11.6, 0]], ease.io);
  const sc = kf(t, [[0, 1], [7.8, 1], [11.6, 1.55], [14.33, 1.62]], ease.io);
  const fy = kf(t, [[0, 0], [7.8, 0], [11.6, 92]], ease.io);
  const qx = kf(t, [[0, 980], [7.8, 980], [11.6, 960]], ease.io);
  const qy = kf(t, [[0, 470], [7.8, 470], [11.6, 430]], ease.io);
  const rr = (-r * Math.PI) / 180;
  const dx = (qx - 960) / sc;
  const dy = (qy - 540) / sc;
  const cx = PX - (dx * Math.cos(rr) - dy * Math.sin(rr));
  const cy = PY + fy - (dx * Math.sin(rr) + dy * Math.cos(rr));
  return (
    <Stage bgRect={[-1200, -1100, 4400, 3300]} cam={{x: cx, y: cy, s: sc, r}}>
      <Cut x={PX} y={PY} s={1} z={2} j={0.4} seed="s1ph">
        <ThumbHand target={tip} press={press} seed="s1th">
          <LockPhone cover onPaper={marks} seed="s1lp" />
        </ThumbHand>
        {/* 엄지 꺾임: 뼈대 */}
        <Stroke d={skel} w={9} p={skelP} />
        {skelP > 0.9 ? <Dot x={pose.knuckle[0]} y={pose.knuckle[1]} s={0.8} /> : null}
        {/* 손목 자리: 눌렀던 두 손의 손목과 그 사이 거리 */}
        {on(t, 5.7, 8.6) ? <Dot x={w1[0]} y={w1[1]} s={pop(t, 5.7)} /> : null}
        {on(t, 6.3, 8.6) ? <Dot x={w9[0]} y={w9[1]} s={pop(t, 6.3)} /> : null}
        <Stroke d={lineD(w1, w9, 'wr', 1.5)} w={7} p={bracketP} />
        {bracketP > 0.9 ? <Ticks a={w1} b={w9} /> : null}
      </Cut>
    </Stage>
  );
};

/** 거리 표시 끝의 짧은 가로선 */
const Ticks: React.FC<{a: Pt; b: Pt}> = ({a, b}) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l;
  const ny = dx / l;
  const tick = (p: Pt, s: string) => <Stroke key={s} d={wobbleLine([[p[0] - nx * 26, p[1] - ny * 26], [p[0] + nx * 26, p[1] + ny * 26]], s, 0.8, 60)} w={7} />;
  return (
    <g>
      {tick(a, 'ta')}
      {tick(b, 'tb')}
    </g>
  );
};
