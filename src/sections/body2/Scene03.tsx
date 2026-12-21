import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {roughRect, type Pt} from '../../engine/rough';
import {ease, kf, on, pop, prog, tw, useT} from '../../engine/stop';
import {C, FONTS} from '../../tokens';
import {Person, type Look} from '../../shared/characters/Person';
import {blinking, CAST, FACE, POSE} from '../../shared/characters/presets';
import {Astra, ASTRA} from '../../episode/Astra';
import {Clip, clipHeight} from '../../episode/Clip';
import {LockPhone} from '../../episode/LockPhone';
import {ThumbHand, thumbAt} from '../../episode/ThumbHand';
import {aim, Dot, lineD} from './marks';

/** 03 (19.6–30.2) IT 매체가 같은 실험을 다시 했다: 가림 종이 위 AI의 추정이 흩어져 키패드가 그려지지 않는다 */

const REPORTER: Look = {
  ...CAST.man,
  hairStyle: 'bowl',
  hair: C.ink2,
  glasses: 'square',
  outfit: 'shirt',
  top: C.blue,
  topDark: C.blueDeep,
  inner: C.white,
  pants: C.navy,
  shoes: C.ink2,
};

const CLIP_W = 1000;
const CX = 960;
const CY = 480;
const PS = 0.62; // 클립 안 휴대폰 배율
const PHX = -70; // 클립 안 휴대폰 가운데 (Clip 기준)
const AX = 1690;
const AY = 930;
const AS = 0.85;
const RX = 260;
const RY = 1010;
const RS = 1.45;

// 클립 안 엄지: 여섯 번 누르다가 오른쪽 아래로 물러난다
const KEYS_SEQ = [4, 2, 8, 5, 0, 6];
const T0 = 19.95;
const DT = 0.52;
type Ev = {t: number; tip: Pt; press?: boolean};
const EV: Ev[] = [
  {t: 19.6, tip: aim(5)},
  ...KEYS_SEQ.map((k, i) => ({t: T0 + DT * i, tip: aim(k), press: true})),
  {t: 23.3, tip: [420, 520] as Pt},
];
const sp = (e: Ev): [number, number] => [e.t - (e.press ? 0.16 : 0.1), e.t + (e.press ? 0.14 : 0.3)];
const TX: [number, number][] = EV.flatMap((e) => [[sp(e)[0], e.tip[0]], [sp(e)[1], e.tip[0]]] as [number, number][]);
const TY: [number, number][] = EV.flatMap((e) => [[sp(e)[0], e.tip[1]], [sp(e)[1], e.tip[1]]] as [number, number][]);
const PR: [number, number][] = EV.flatMap((e) =>
  e.press ? ([[sp(e)[0], 0], [e.t, 1], [sp(e)[1], 0]] as [number, number][]) : ([[sp(e)[0], 0], [sp(e)[1], 0]] as [number, number][]),
);

// AI가 찍은 점: 가림 종이 위 (LockPhone 좌표), 키패드 모양이 되지 않게 흩어져 있다
const GUESS: {t: number; at: Pt; gaze: Pt}[] = [
  {t: 26.95, at: [-96, -214], gaze: [-0.9, -0.6]},
  {t: 27.17, at: [104, 64], gaze: [-0.75, 0.1]},
  {t: 27.39, at: [-24, 252], gaze: [-0.85, 0.7]},
  {t: 27.61, at: [112, -150], gaze: [-0.8, -0.5]},
  {t: 27.83, at: [-100, 20], gaze: [-0.95, 0.0]},
  {t: 28.05, at: [30, -80], gaze: [-0.8, -0.2]},
];

export const Scene03: React.FC = () => {
  const {t, idx} = useT();

  // 카메라: 처음엔 셋이 다 보이고, AI가 나오는 24.2부터 클립과 Astra 쪽으로 밀려 들어간다
  const k = prog(t, 24.0, 25.8, ease.io);
  const cam = {x: 960 + 220 * k, y: 500 + 10 * k, s: 1 + 0.22 * k};

  // 클립 안 엄지
  const tip: Pt = [kf(t, TX, ease.io), kf(t, TY, ease.io)];
  const press = kf(t, PR, ease.io);

  // Astra 눈: 클립을 보다가 24.3에 크게 뜨고, 25.9부터 위아래를 오가며 머뭇거리고, 점을 찍을 때마다 그 자리를 본다
  const wide = t > 24.25 && t < 25.9 ? 1 : 0;
  let gaze: Pt = [-0.85, -0.1];
  if (t >= 25.9 && t < 26.9) {
    const ph = Math.floor((t - 25.9) / 0.22) % 2;
    gaze = ph ? [-0.9, 0.6] : [-0.9, -0.6];
  } else if (t >= 26.9) {
    const g = [...GUESS].reverse().find((q) => t >= q.t - 0.1);
    gaze = g ? g.gaze : [-0.9, 0];
  }
  const failed = t >= 28.35;
  if (failed) gaze = [-0.4, 0.75];
  const hop = kf(t, [[24.2, 0], [24.3, -22], [24.5, 0]], ease.o);

  // 기자: 자랑스럽게 가리키다가 결과가 나오자 으쓱
  const repFace = t < 28.4 ? FACE.talk : FACE.smug;
  const repPose = t < 28.4 ? POSE.present : POSE.shrug;
  const mouth = t < 28.4 ? (Math.floor(idx / 2) % 2 ? 'open' : 'flat') : undefined;

  const dots = GUESS.map((g, i) => {
    const s = on(t, g.t) ? pop(t, g.t) : 0;
    return {g, s, i};
  });

  const xP = prog(t, 28.35, 28.55, ease.o);
  const xP2 = prog(t, 28.55, 28.75, ease.o);
  const ell = [25.95, 26.17, 26.39].map((a) => on(t, a, 27.0));

  const winH = clipHeight(CLIP_W) / 2;

  return (
    <Stage bg="kraft" bgRect={[-600, -400, 3200, 2000]} cam={cam}>
      {/* 기자 */}
      <Cut x={RX} y={RY} s={RS} z={2} seed="b2rep">
        <Person
          uid="b2-rep"
          look={REPORTER}
          {...POSE.idle}
          {...repPose}
          {...repFace}
          {...(mouth ? {mouth} : {})}
          turn={0.5}
          gaze={[0.6, -0.1]}
          blink={blinking(idx, 5)}
        />
        {/* 이름표 */}
        <g transform="translate(0 -158)">
          <path d={roughRect(-44, -17, 88, 34, 3, 'b2tag', 0.8)} fill={C.paper} stroke={C.ink2} strokeWidth={2} />
          <text x={0} y={7} textAnchor="middle" fontFamily={FONTS.subtitle} fontSize={20} fill={C.ink}>
            IT 매체
          </text>
        </g>
      </Cut>

      {/* 실험 영상 */}
      <Cut x={CX} y={CY} z={2} j={0.4} seed="b2clip">
        <Clip w={CLIP_W} uid="b2c3" seed="b2cl">
          <g transform={`translate(${PHX} 0) scale(${PS})`}>
            <ThumbHand target={tip} press={press} seed="b2th">
              <LockPhone
                cover
                seed="b2lp"
                onPaper={
                  <g>
                    {dots.map(({g, s, i}) => (s > 0 ? <Dot key={i} x={g.at[0]} y={g.at[1]} s={s * 1.9} /> : null))}
                  </g>
                }
              />
            </ThumbHand>
          </g>
        </Clip>
        {/* 실패: 큰 마커 가위표 */}
        <Stroke d={lineD([CLIP_W * -0.3, -winH * 0.7], [CLIP_W * 0.1, winH * 0.7], 'x1', 3)} w={26} p={xP} />
        <Stroke d={lineD([CLIP_W * 0.1, -winH * 0.7], [CLIP_W * -0.3, winH * 0.7], 'x2', 3)} w={26} p={xP2} />
      </Cut>

      {/* Astra */}
      <Cut x={AX} y={AY + hop} s={AS} z={2} seed="b2astra">
        <Astra seed="b2a" gaze={gaze} wide={wide} lid={failed ? 0.35 : 0} />
      </Cut>
      {/* 머뭇거리는 점점점 */}
      {ell.map((o, i) =>
        o ? <circle key={i} cx={AX + 110 + i * 34} cy={AY + ASTRA.top[1] * AS + 10} r={10} fill={C.ink2} /> : null,
      )}
    </Stage>
  );
};
