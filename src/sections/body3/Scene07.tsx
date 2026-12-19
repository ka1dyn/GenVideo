import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {roughPoly, roughRect, smoothClosed, type Pt} from '../../engine/rough';
import {ease, kf, tw, useT} from '../../engine/stop';
import {C} from '../../tokens';

/** 07 31.4–35.8 소동이 풍선처럼 부풀었다가 "과장된"에 바람이 빠져 쪼글쪼글해진다 */
const BODY: Pt[] = [
  [0, -230], [90, -215], [160, -150], [185, -50], [160, 70], [90, 160], [20, 215],
  [-20, 215], [-90, 160], [-160, 70], [-185, -50], [-160, -150], [-90, -215],
];
const HUSK: Pt[] = [
  [-110, 10], [-60, -28], [-10, -14], [40, -34], [95, -10], [130, 14], [80, 32], [20, 26], [-40, 38], [-95, 30],
];

const Lock: React.FC<{k?: number}> = ({k = 1}) => (
  <g transform={`scale(${k})`}>
    <path d="M-42 -18 C-42 -92 42 -92 42 -18" fill="none" stroke={C.white} strokeWidth={22} strokeLinecap="round" />
    <path d={roughRect(-66, -24, 132, 104, 16, 's7lock', 1)} fill={C.white} />
    <circle cx={0} cy={22} r={13} fill={C.redDark} />
    <rect x={-5} y={26} width={10} height={32} rx={4} fill={C.redDark} />
  </g>
);

// 풍선이 풀려 날아다니는 경로
const FX = (t: number) => kf(t, [[32.75, 960], [33.0, 1280], [33.3, 640], [33.6, 1120], [34.1, 1040]], ease.o);
const FY = (t: number) => kf(t, [[32.75, 400], [33.0, 290], [33.3, 500], [33.6, 610], [34.1, 770]], ease.o);

export const Scene07: React.FC = () => {
  const {t} = useT();
  const flying = t >= 32.75 && t < 34.1;
  const husk = t >= 34.1;

  const idle = 1.25 * kf(t, [[31.4, 0.92], [32.1, 1.0], [32.7, 1.12]]);
  const sway = Math.sin(t * 3) * 3;

  const fs = kf(t, [[32.75, 1.4], [33.0, 1.1], [33.3, 0.8], [33.6, 0.6], [34.1, 0.4]], ease.o);
  const fr = kf(t, [[32.75, 0], [33.0, 80], [33.3, -110], [33.6, 190], [34.1, 250]], ease.io);
  const squish = 1 + Math.sin(t * 40) * 0.08;

  const cam = husk ? {x: kf(t, [[34.1, 960], [35.8, 1040]]), y: kf(t, [[34.1, 540], [35.8, 690]]), s: kf(t, [[34.1, 1.0], [35.8, 1.35]])} : {};

  return (
    <Stage cam={cam}>
      {/* 풍선 (부풀어 떠 있음) */}
      {!flying && !husk && (
        <Cut x={960} y={400} r={sway} s={idle} z={3} j={1} seed="s7-balloon">
          <Stroke d="M0 215 C-30 300 30 360 -10 470 S20 560 0 620" color={C.grayDark} w={5} />
          <path d={roughPoly([[-16, 210], [16, 210], [0, 240]], 's7knot', 0.8)} fill={C.redDark} />
          <path d={smoothClosed(BODY)} fill={C.red} />
          <path d={smoothClosed([[-110, -150], [-60, -180], [-30, -170], [-85, -100]])} fill={C.orange} />
          <g transform="translate(0 10)">
            <Lock />
          </g>
        </Cut>
      )}

      {/* 풀려 날아다니며 바람이 빠짐 */}
      {flying && (
        <g>
          {[1, 2, 3].map((k) => {
            const tt = t - 0.1 * k;
            if (tt < 32.75) return null;
            return (
              <Cut key={k} x={FX(tt)} y={FY(tt)} s={0.7 - 0.13 * k} z={1} j={0.5} seed={'puff' + k}>
                <path d={roughPoly([[-34, 0], [-16, -26], [18, -26], [38, 0], [18, 26], [-16, 26]], 's7puff' + k, 2)} fill={C.grayLight} />
              </Cut>
            );
          })}
          <Cut x={FX(t)} y={FY(t)} r={fr} s={fs} sx={squish} z={3} j={1} seed="s7-fly">
            <path d={roughPoly([[-16, 210], [16, 210], [0, 240]], 's7knot2', 0.8)} fill={C.redDark} />
            <path d={smoothClosed(BODY)} fill={C.red} />
            <g transform="translate(0 10)">
              <Lock />
            </g>
          </Cut>
        </g>
      )}

      {/* 바람 빠진 껍데기 */}
      {husk && (
        <Cut x={1040} y={760} s={1.35} z={1} j={0.6} seed="s7-husk">
          <path d={smoothClosed(HUSK)} fill={C.red} />
          <path d={roughPoly([[100, 16], [150, 20], [160, 34], [110, 36]], 's7hk', 1)} fill={C.redDark} />
          <g transform="translate(-10 4) rotate(-8)">
            <Lock k={0.3} />
          </g>
          <Stroke d="M-30 -16 L-10 6 M20 -22 L34 -4 M60 -20 L52 0" color={C.redDark} w={5} />
        </Cut>
      )}
    </Stage>
  );
};
