import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {roughRect} from '../../engine/rough';
import {ease, kf, on, pop, tw, useT} from '../../engine/stop';
import {thumbAt} from '../../episode/ThumbHand';
import {C, FONTS} from '../../tokens';
import {Shot, tapState} from './Shot';

const WX = 200;
const WY = 165;
const WW = 1520;
const WH = 690;
const PX = 960;
const PY = 505;
const PS = 0.98;

/** 02 (6.0–13.3) 촬영 화면 속: 덮인 휴대폰과 엄지만 보이고, 엄지가 여섯 번 누른다 */
export const Scene02: React.FC = () => {
  const {t} = useT();

  // 엄지: 처음엔 쉬며 조금 움직이고, 10.0부터 여섯 번 누른다
  const idle: [number, number] = [-6 + 26 * Math.sin(t * 1.5), 46 + 34 * Math.sin(t * 1.1 + 1)];
  const tap = tapState(t, 10.0, [7, 3, 9, 1, 8, 4], 0.28, 6, 5);
  const taps = t >= 10.0;
  const target: [number, number] = taps ? tap.target : idle;
  const press = taps ? tap.press : 0;
  const tip = thumbAt(target).tip;
  const fx = PX + tip[0] * PS;
  const fy = PY + tip[1] * PS;

  // 초점 사각형: "엄지만"(9.02) 전에 엄지 끝에 잡히고, "찍었습니다"(11.74)에 조여 잠긴다
  const fOn = on(t, 8.8);
  const fSize = kf(t, [[8.8, 230], [9.1, 150], [11.5, 150], [11.7, 112]], ease.o) * (fOn ? 1 : 0);
  const fs = fSize / 2;
  const corner = (sx: number, sy: number) => `M ${sx * fs},${sy * (fs - 34)} L ${sx * fs},${sy * fs} L ${sx * (fs - 34)},${sy * fs}`;

  // 뷰파인더 모서리 괄호는 찍기 시작할 때 한 번 조여진다
  const pinch = kf(t, [[6.1, 40], [6.4, 0], [11.5, 0], [11.7, 16], [11.95, 0]], ease.o);
  const br = (x: number, y: number, sx: number, sy: number) => `M ${x},${y + sy * 52} L ${x},${y} L ${x + sx * 52},${y}`;
  const recOn = t > 6.3 && Math.floor(t / 0.5) % 2 === 0;

  const win = roughRect(WX, WY, WW, WH, 6, 'b1vf', 1);

  return (
    <Stage bg="kraft">
      <defs>
        <clipPath id="b1-vf">
          <rect x={WX} y={WY} width={WW} height={WH} />
        </clipPath>
      </defs>
      {/* 촬영 화면 */}
      <Cut z={2} j={0.4} seed="b1win">
        <path d={win} fill={C.grayLight} />
      </Cut>

      <g clipPath="url(#b1-vf)">
        <Shot target={target} press={press} s={PS} x={PX} y={PY} seed="b1s2" />
      </g>

      {/* 초점 사각형 */}
      {fOn && (
        <Cut x={fx} y={fy} z={3} j={1} seed="b1focus">
          {[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sy], i) => (
            <Stroke key={i} d={corner(sx, sy)} color={C.yellow} w={10} cap="square" />
          ))}
        </Cut>
      )}

      {/* 모서리 괄호와 REC */}
      <g>
        <Stroke d={br(WX + 22 + pinch, WY + 22 + pinch, 1, 1)} color={C.ink} w={9} cap="square" />
        <Stroke d={br(WX + WW - 22 - pinch, WY + 22 + pinch, -1, 1)} color={C.ink} w={9} cap="square" />
        <Stroke d={br(WX + 22 + pinch, WY + WH - 22 - pinch, 1, -1)} color={C.ink} w={9} cap="square" />
        <Stroke d={br(WX + WW - 22 - pinch, WY + WH - 22 - pinch, -1, -1)} color={C.ink} w={9} cap="square" />
      </g>
      {t > 6.3 && (
        <Cut x={WX + 110} y={WY + 76} s={pop(t, 6.3)} z={1} j={0.3} seed="b1rec">
          {recOn && <circle cx={0} cy={0} r={20} fill={C.red} />}
          <text x={36} y={15} fontFamily={FONTS.stamp} fontSize={44} fill={C.ink}>
            REC
          </text>
        </Cut>
      )}
    </Stage>
  );
};
