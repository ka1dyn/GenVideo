import React from 'react';
import {Stage, Cut, Stroke} from '../../engine/paper';
import {markerLoop, wobbleLine, type Pt} from '../../engine/rough';
import {ease, jit, kf, prog, useT} from '../../engine/stop';
import {Astra, astraPoint} from '../../episode/Astra';
import {ClipCard} from '../../episode/ClipCard';
import {PenHand} from '../../episode/Pen';
import {C} from '../../tokens';
import {HELLO_BASE, helloWorld, lerp, resample} from './parts';

// 04 ★ (14.1-26.4) AI가 본 영상: 펜 꼭지가 허공에 남긴 뜻 없는 선이 "Hello World"에 끌어내려져 글씨가 된다.
// 종이와 펜 끝은 영상 밖이라 끝까지 안 보인다.

const CARD = {x: 800, y: 510, h: 740};
const N = 300;

/** 허공 꼬불선: s 0..1 에 따라 꼭지가 지나가는 자리 (화면 안 좌표, 가운데가 0,0) */
const scribble = (s: number): Pt => {
  const a = 0.7 + 0.55 * Math.sin(s * 14.5 + 1.0);
  const ph = s * Math.PI * 2 * 8.2;
  const x = -360 + 500 * s + 48 * a * Math.cos(ph);
  const y = -150 + 36 * a * Math.sin(ph) + 20 * Math.sin(s * 19 + 0.8) + 10 * Math.sin(s * 47);
  return [x, y];
};

const SCR: Pt[] = Array.from({length: N}, (_, i) => scribble(i / (N - 1)));
const HW = helloWorld();
const HELLO: Pt[] = resample(HW.pts, N);

const toD = (pts: Pt[]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

const T_SCRIB0 = 14.25;
const T_SCRIB1 = 19.6;
const T_MORPH = 19.6;
const MORPH_STAG = 0.34;
const MORPH_DUR = 0.5;

export const Scene04: React.FC = () => {
  const {t, idx} = useT();

  // 꼬불선이 자라는 정도
  const sGrow = prog(t, T_SCRIB0, T_SCRIB1, ease.lin);
  const m = Math.max(1, Math.round(sGrow * (N - 1)) + 1);

  // 점마다 꼬불 → 글씨로 (왼쪽부터 아래로 끌려 내려와 펴진다)
  const pts: Pt[] = [];
  for (let i = 0; i < N; i++) {
    const u = ease.io(prog(t, T_MORPH + (MORPH_STAG * i) / N, T_MORPH + (MORPH_STAG * i) / N + MORPH_DUR));
    pts.push([lerp(SCR[i][0], HELLO[i][0], u), lerp(SCR[i][1], HELLO[i][1], u)]);
  }
  const shown = t < T_MORPH ? pts.slice(0, m) : pts;
  const end = shown[shown.length - 1];

  // 꼭지: 선 끝에 붙어 다닌다. 글씨가 다 펴지면 영상 아래로 내려가 사라진다
  const sink = kf(t, [[20.55, 0], [21.2, 300]], ease.io);
  const knob: Pt = t < T_SCRIB0 ? [SCR[0][0], SCR[0][1]] : [end[0], end[1] + sink];
  const tilt = 17 + 7 * Math.sin(t * 9.5) + 4 * Math.sin(t * 23 + 1) - (t > T_MORPH ? 3 : 0);

  // 대문자 동그라미(H, W)와 소문자 밑줄
  const hC: Pt = HW.place(39, -75);
  const wC: Pt = HW.place(HW.at[6] + 52, -75);
  const hP = prog(t, 21.65, 21.95, ease.o);
  const wP = prog(t, 21.9, 22.2, ease.o);
  const uy = 28;
  const ello = wobbleLine([HW.place(HW.at[1], uy), HW.place(HW.at[4] + 50, uy + 3)], 'b4u1', 2.2, 30);
  const orld = wobbleLine([HW.place(HW.at[7], uy + 2), HW.place(HW.at[10] + 66, uy)], 'b4u2', 2.2, 30);

  // 카메라: 천천히 다가가다 19.6~21.0에 확 다가서 글씨가 화면 폭의 절반 이상이 된다
  const cs = kf(t, [[14.1, 1], [19.5, 1.07], [21.0, 1.5], [26.4, 1.56]], ease.io);
  const cx = kf(t, [[14.1, 960], [19.5, 940], [21.0, 880], [26.4, 880]], ease.io);
  const cy = kf(t, [[14.1, 540], [19.5, 535], [21.0, 640], [26.4, 640]], ease.io);
  // Astra는 화면 오른쪽 가장자리에 고정 (카메라가 다가서도 같은 자리, 같은 크기로 보이게 되돌려 놓는다)
  const aSX = kf(t, [[19.5, 1585], [21.0, 1790]], ease.io);
  const aSY = kf(t, [[19.5, 585], [21.0, 600]], ease.io);
  const aSize = kf(t, [[19.5, 430], [21.0, 400]], ease.io);
  const astra = {x: cx + (aSX - 960) / cs, y: cy + (aSY - 540) / cs, size: aSize / cs};

  // 카드 안 좌표(가운데 0,0)를 장면 좌표로
  const toScene = (p: Pt): Pt => [CARD.x + p[0], CARD.y + p[1]];

  // Astra의 시선: 꼭지 → 선 끝 → 글씨 위를 훑음
  const aPos = (p: Pt): Pt => {
    const q = toScene(p);
    return [q[0] - astra.x, q[1] - astra.y];
  };
  const hxy = hC;
  const wxy = wC;
  const lookP: Pt =
    t < 20.5
      ? aPos(t < T_SCRIB0 ? knob : [knob[0], Math.min(knob[1], 90)])
      : t < 21.5
        ? aPos([kf(t, [[20.5, -380], [21.4, 380]], ease.io), HELLO_BASE - 60])
        : t < 22.2
          ? aPos(t < 21.9 ? [hxy[0], hxy[1]] : [wxy[0], wxy[1]])
          : aPos([kf(t, [[22.3, -250], [24.1, 330]], ease.lin), HELLO_BASE - 40]);
  const nod = kf(t, [[24.3, 0], [24.62, 0.9], [25.0, 0], [25.35, 0.8], [25.7, 0]], ease.io);
  const lid = kf(t, [[19.7, 1], [20.05, 1.25], [20.7, 1.25], [21.1, 1]]);
  const lean = kf(t, [[14.1, 0.6], [14.6, 1], [26.4, 1]]);

  const tx = jit('b4trx', idx, 0.9);
  const ty = jit('b4try', idx, 0.9);

  return (
    <Stage bg="dark" cam={{x: cx, y: cy, s: cs}}>
      <Cut x={CARD.x} y={CARD.y} z={3} j={0.3} seed="b4card">
        <ClipCard h={CARD.h} seed="b4vid" screen={C.navyDark} play={false} progress={kf(t, [[14.1, 0.34], [26.4, 0.72]], ease.lin)}>
          <g transform={`translate(${tx} ${ty})`}>
            <path d={toD(shown)} fill="none" stroke={C.yellowSoft} strokeWidth={t > T_MORPH + 0.5 ? 9 : 7} strokeLinecap="round" strokeLinejoin="round" />
            <Stroke d={markerLoop(hC[0], hC[1], 74, 108, 'b4h')} color={C.red} w={8} p={hP} />
            <Stroke d={markerLoop(wC[0], wC[1], 86, 108, 'b4w')} color={C.red} w={8} p={wP} />
            <Stroke d={ello} color={C.yellow} w={9} p={prog(t, 23.1, 23.5, ease.o)} />
            <Stroke d={orld} color={C.yellow} w={9} p={prog(t, 23.25, 23.65, ease.o)} />
          </g>
          <Cut x={knob[0]} y={knob[1]} z={2} j={0.5} seed="b4hand">
            <PenHand tilt={tilt} seed="b4ph" />
          </Cut>
        </ClipCard>
      </Cut>
      <Cut x={astra.x} y={astra.y} z={2} j={0.6} seed="b4astra">
        <Astra size={astra.size} look={lookP} lean={lean} nod={nod} lid={lid} seed="b4a" />
      </Cut>
    </Stage>
  );
};
