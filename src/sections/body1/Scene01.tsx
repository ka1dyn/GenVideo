import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {roughCircle, roughPoly, roughRect, type Pt} from '../../engine/rough';
import {ease, kf, tw, useT} from '../../engine/stop';
import {Astra} from '../../episode/Astra';
import {C} from '../../tokens';

const AX = 960;
const AY = 500;
const REVEAL = 3.2;

/** 걷히는 종이 천: 위가 뾰족한 종 모양, 접힌 주름 선 */
const Cloth: React.FC = () => {
  const pts: Pt[] = [
    [0, -262],
    [70, -236],
    [128, -170],
    [168, -70],
    [196, 50],
    [226, 150],
    [250, 250],
    [150, 262],
    [60, 248],
    [-40, 264],
    [-150, 250],
    [-250, 262],
    [-226, 150],
    [-196, 50],
    [-168, -70],
    [-128, -170],
    [-70, -236],
  ];
  return (
    <g>
      <path d={roughPoly(pts, 'cloth', 1.6)} fill={C.red} />
      <Stroke d="M -30 -230 C -50 -120 -70 40 -96 240" color={C.redDark} w={6} />
      <Stroke d="M 40 -226 C 62 -100 84 60 110 244" color={C.redDark} w={6} />
      <Stroke d="M -108 -150 C -150 -20 -170 120 -200 230" color={C.redDark} w={5} />
    </g>
  );
};

/** 01: 무대 위 덮인 천이 걷히며 이번 달 나온 AI가 이 이야기의 주인공으로 드러난다 */
export const Scene01: React.FC = () => {
  const {t} = useT();
  const lifted = t >= REVEAL;
  const up = tw(t, REVEAL, REVEAL + 0.5, 0, 1, ease.i);
  const clothY = AY + up * -950;
  const clothX = AX + up * 220;
  const clothR = up * 22;
  // 천 속의 무언가가 꿈틀: 부풀었다 가라앉는다
  const squirm = t < REVEAL ? 1 + 0.025 * Math.sin(t * 7.5) + 0.02 * Math.sin(t * 3.1) : 1;
  const wig = t < REVEAL ? 1.8 * Math.sin(t * 5.3) : 0;
  const lid = kf(t, [[REVEAL + 0.1, 0.3], [REVEAL + 0.4, 1.25], [REVEAL + 0.8, 1], [5.4, 1], [5.45, 0.1], [5.53, 1]]);
  const look: Pt | undefined =
    t < REVEAL + 0.5 ? [-10, 10] : t < 3.9 ? [-420, -60] : t < 4.35 ? [420, -60] : t < 4.5 ? [60, 400] : undefined;
  const bump = kf(t, [[4.68, 1], [4.78, 1.07], [4.95, 1]], ease.o);
  const burst = t - (REVEAL + 0.15);

  return (
    <Stage>
      {/* 무대 뒤 둥근 조명 종이와 받침대 */}
      <Cut x={AX} y={AY - 20} z={1} j={0.3} seed="spot">
        <path d={roughCircle(0, 0, 400, 'spotc', 2.2)} fill={C.yellowSoft} />
      </Cut>
      <Cut x={AX} y={790} z={2} j={0.4} seed="plat">
        <path d={roughRect(-420, -34, 840, 68, 10, 'plat', 1.6)} fill={C.kraft} />
        <path d={roughRect(-420, -34, 840, 20, 8, 'platt', 1.2)} fill={C.kraftLight} />
      </Cut>

      {lifted ? (
        <Cut x={AX} y={AY} s={bump} z={3} j={0.8} seed="astra1">
          <Astra size={470} look={look} lid={lid} tilt={t >= REVEAL + 0.5 && t < 4.5 ? 4 : 0} lean={look ? 0.4 : 0} seed="b1a" />
        </Cut>
      ) : null}

      {/* 천 */}
      {up < 1 ? (
        <Cut x={clothX} y={clothY} r={clothR + wig} sx={squirm} sy={squirm} z={up > 0 ? 4 : 3} j={1} seed="clothc">
          <Cloth />
        </Cut>
      ) : null}

      {/* 드러나는 순간 튀는 노란 조각 */}
      {burst > 0 && burst < 0.7
        ? Array.from({length: 8}).map((_, i) => {
            const a = (i / 8) * Math.PI * 2 + 0.3;
            const d = tw(burst, 0, 0.5, 250, 520, ease.o);
            const sc = tw(burst, 0.2, 0.7, 1, 0.1);
            return (
              <Cut key={i} x={AX + Math.cos(a) * d * 1.15} y={AY - 40 + Math.sin(a) * d * 0.9} r={i * 40} s={sc} z={3} seed={'sp' + i}>
                <path
                  d={roughPoly([[0, -26], [8, -8], [26, 0], [8, 8], [0, 26], [-8, 8], [-26, 0], [-8, -8]], 'spk' + i, 1.2)}
                  fill={i % 2 ? C.yellow : C.orange}
                />
              </Cut>
            );
          })
        : null}
    </Stage>
  );
};
