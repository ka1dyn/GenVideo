import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {Shredded, stripX, shredCount} from '../../episode/ShredStrips';
import {Shredder} from '../../episode/Shredder';
import {Astra} from '../../episode/Astra';
import {Person} from '../../shared/characters/Person';
import {CAST, FACE, POSE, blinking} from '../../shared/characters/presets';
import {ease, kf, prog, rnd, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {DH, DW, DocPaper} from './parts';

// 08 ★ (23.04-33.01) 그런데 AI는 이걸 겨우 20분 만에 원래대로 맞춰 냈습니다. 파쇄기에 넣었으니 안전하다고 믿었던 서류도, 이제는 안심할 수 없다는 뜻이죠
const DS = 0.9;
const DX = [330, 640, 950, 1260];
const DY = 330;
const HEAP = {x: 770, y: 640};
const TS = [24.7, 25.1, 25.5, 25.85]; // 한 장씩 띠가 날기 시작하는 때
const STAG = 0.02;
const FLY = 0.28;
const N = shredCount(DW);
const TL = TS.map((s) => s + (N - 1) * STAG + FLY); // 완성 시각 (청구서 25.26 ... 강아지 26.41)
const AX = 1560;
const AY = 560;
const FX = -230; // 파쇄기
const WX = 20; // 사용자
const FLOOR = 700;

const offsetOf = (t: number, d: number) => (i: number) => {
  const hx = HEAP.x + (rnd(`b58h${d}-${i}x`) * 2 - 1) * 430;
  const hy = HEAP.y + (rnd(`b58h${d}-${i}y`) * 2 - 1) * 100;
  const homeX = DX[d] + DS * stripX(i, DW);
  const ox = (hx - homeX) / DS;
  const oy = (hy - DY) / DS;
  const r0 = (rnd(`b58r${d}-${i}`) - 0.5) * 170;
  const t0 = TS[d] + i * STAG;
  const u = prog(t, t0, t0 + FLY, ease.io);
  if (u >= 1) return {};
  const lift = Math.sin(u * Math.PI) * 130;
  return {x: ox * (1 - u), y: oy * (1 - u) - lift, r: r0 * (1 - u), z: (u > 0 ? 2 : 1) as 1 | 2};
};

export const Scene08: React.FC = () => {
  const {t, idx} = useT();
  const cam = {
    x: kf(t, [[23.04, 1000], [24.4, 1000], [25.3, 900], [27.7, 900], [29.3, 640], [30.5, 640], [31.7, 545]], ease.io),
    y: kf(t, [[23.04, 640], [24.4, 640], [25.3, 410], [27.7, 410], [29.3, 480], [30.5, 480], [31.7, 470]], ease.io),
    s: kf(t, [[23.04, 1.4], [24.4, 1.45], [25.3, 1.0], [27.7, 1.0], [29.3, 0.8], [30.5, 0.8], [31.7, 1.05]], ease.io),
  };
  // Astra: 어느 서류가 맞춰지고 있는지, 그리고 마지막엔 훑어본다
  const cur = t < TS[0] ? -1 : t < TS[1] ? 0 : t < TS[2] ? 1 : t < TS[3] ? 2 : 3;
  const aim = kf(t, [[26.7, 0], [27.7, 3]], ease.io);
  const tx = cur < 0 ? HEAP.x : t < 26.7 ? DX[cur] : DX[0] + (DX[3] - DX[0]) * (aim / 3);
  const ty = cur < 0 ? HEAP.y : DY;
  const ay = kf(t, [[23.1, 1050], [23.5, AY]], ease.back);
  const tailT = Math.max(0, t - TL[3]);
  const tail = t > TL[3] ? 30 + 26 * Math.sin(tailT * 18) : 25;
  const wom = t >= 27.7;
  const react = t > 30.55;
  const hop = react ? kf(t, [[30.55, 0], [30.65, -22], [30.85, 0]], ease.o) : 0;
  const bursts = TL.map((tl, d) => {
    const u = prog(t, tl, tl + 0.22);
    if (u <= 0 || u >= 1) return null;
    const rr = 150 + 80 * u;
    return (
      <g key={d} transform={`translate(${DX[d]} ${DY})`}>
        {[-1, 1].map((sx) =>
          [-1, 1].map((sy) => (
            <line key={`${sx}${sy}`} x1={sx * (rr * 0.95)} y1={sy * (rr * 1.2)} x2={sx * (rr * 1.3)} y2={sy * (rr * 1.55)} stroke={C.yellow} strokeWidth={9} strokeLinecap="round" />
          )),
        )}
      </g>
    );
  });
  return (
    <Stage bg="cream" cam={cam} bgRect={[-1400, -800, 4400, 2600]}>
      {[0, 1, 2, 3].map((d) => {
        const hop2 = t >= TL[d] ? kf(t, [[TL[d], 0], [TL[d] + 0.07, -14], [TL[d] + 0.2, 0]], ease.o) : 0;
        return (
          <Cut key={d} x={DX[d]} y={DY + hop2} s={DS} z={t >= TL[d] ? 2 : 0} j={t >= TL[d] ? 0.5 : 0.2} seed={'b58d' + d}>
            <Shredded uid={`b58s${d}-${Math.round(t * 100)}`} w={DW} h={DH} seed={'b58c' + d} boil={0.6} offsets={offsetOf(t, d)}>
              <DocPaper k={d} tail={tail} />
            </Shredded>
          </Cut>
        );
      })}
      {bursts}
      <Cut x={FX} y={FLOOR} s={0.7} z={2} j={0.4} seed="b5sh8">
        <Shredder tint fill={1} seed="b5shr8" />
      </Cut>
      {wom && (
        <Cut x={WX} y={FLOOR + hop} s={1.3} z={2} seed="b5w8">
          <Person
            uid="b58w"
            look={CAST.woman}
            {...POSE.hips}
            {...(react ? {armL: 80, elbowL: 40, armR: 80, elbowR: 40, handL: 'open' as const, handR: 'open' as const} : {})}
            {...(react ? (t > 30.9 ? FACE.panic : FACE.surprised) : FACE.smug)}
            blink={react ? false : blinking(idx, 7)}
            turn={react ? 0.8 : -0.5}
            lean={react ? 6 : -3}
            boil={1}
          />
        </Cut>
      )}
      <Cut x={AX} y={ay} z={3} seed="b5astra8">
        <Astra size={380} look={[tx - AX, ty - ay]} lean={0.4} lid={t > 26.4 && t < 27.6 ? 1.25 : 1} tilt={cur >= 0 && t < TL[3] ? 4 : 0} seed="b5a8" />
      </Cut>
    </Stage>
  );
};
