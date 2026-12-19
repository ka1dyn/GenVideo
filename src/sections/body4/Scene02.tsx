import React from 'react';
import {Stage, Cut, Stroke} from '../../engine/paper';
import {roughCircle, roughPoly, roughRect, wobbleLine, type Pt} from '../../engine/rough';
import {ease, kf, prog, useT} from '../../engine/stop';
import {Pen} from '../../episode/Pen';
import {Person, heightOf, reach} from '../../shared/characters/Person';
import {CAST, FACE, blinking} from '../../shared/characters/presets';
import {C} from '../../tokens';

// 02 (5.3-8.85) 한 사용자가 책상에서 펜으로 쓰고, 거치대 휴대폰이 그 손을 찍는다. "찍었습니다"에 촬영 틀이 딱 맞아 들어온다.

const PX = 880; // 사람 가운데 x
const FOOT = 1100; // 발 y (책상에 가려짐)
const S = 2.6;
const look = CAST.woman;

/** 파인더 모서리 하나 */
const Corner: React.FC<{x: number; y: number; sx: number; sy: number; len?: number}> = ({x, y, sx, sy, len = 46}) => (
  <path d={`M${x} ${y + sy * len} L${x} ${y} L${x + sx * len} ${y}`} fill="none" stroke={C.white} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
);

export const Scene02: React.FC = () => {
  const {t, idx} = useT();
  // 글씨 쓰는 손: 종이 위를 왼쪽에서 오른쪽으로 가며 흔들림
  const u = prog(t, 5.4, 8.6, ease.lin);
  const hx = 1150 + 190 * u + 14 * Math.sin(t * 13);
  const hy = 792 + 10 * Math.sin(t * 17 + 1);
  const arm = reach(look, 'R', [(hx - PX) / S, (hy - FOOT) / S], 1);
  const inkPts: Pt[] = Array.from({length: 60}, (_, i) => {
    const v = i / 59;
    return [1150 + 190 * v + 18 * Math.cos(v * Math.PI * 2 * 9), 812 + 15 * Math.sin(v * Math.PI * 2 * 9)] as Pt;
  });
  const inkD = wobbleLine(inkPts, 'b402i', 1, 12);

  // 촬영 틀: 7.2~7.7에 넓게 있던 틀이 손과 종이 둘레로 오므라든다
  const f = ease.o(prog(t, 7.15, 7.7));
  const fw = 900 - 440 * f;
  const fh = 560 - 290 * f;
  const fcx = 1330 - 90 * f;
  const fcy = 700 + 8 * f;
  const rec = Math.floor(t * 3) % 2 === 0;
  const lens = {x: 395, y: 620};

  return (
    <Stage bg="sky">
      {/* 뒷벽 창 */}
      <Cut x={330} y={290} z={1} j={0.3} seed="b402w">
        <path d={roughRect(-150, -120, 300, 240, 8, 'b402win', 1.2)} fill={C.blueLight} />
        <path d={roughRect(-150, -120, 300, 240, 8, 'b402win2', 1.2)} fill="none" stroke={C.white} strokeWidth={14} />
        <line x1={0} y1={-120} x2={0} y2={120} stroke={C.white} strokeWidth={10} />
        <line x1={-150} y1={0} x2={150} y2={0} stroke={C.white} strokeWidth={10} />
      </Cut>

      {/* 사람 */}
      <Cut x={PX} y={FOOT} s={S} z={1} j={0.4} seed="b402p">
        <Person
          uid="b402-user"
          look={look}
          {...FACE.effort}
          mouth="flat"
          gaze={[0.45, 0.7]}
          blink={blinking(idx, 3)}
          armL={4}
          elbowL={14}
          {...arm}
          handR="fist"
          holdR={<Pen len={170} angle={24} seed="b402pen" />}
          headTilt={4}
        />
      </Cut>

      {/* 책상 */}
      <Cut x={960} y={910} z={3} j={0.2} seed="b402d">
        <path d={roughRect(-1100, -140, 2200, 420, 4, 'b402desk', 1.3)} fill={C.kraft} />
        <path d={roughRect(-1100, -140, 2200, 46, 4, 'b402top', 1.2)} fill={C.kraftLight} />
      </Cut>
      {/* 종이와 쓴 자국 */}
      <Cut x={1260} y={815} r={-1.5} z={2} j={0.3} seed="b402pa">
        <path d={roughPoly([[-260, -26], [260, -26], [290, 44], [-290, 44]], 'b402sheet', 1)} fill={C.paper} />
      </Cut>
      <Stroke d={inkD} color={C.ink2} w={7} p={prog(t, 5.4, 8.6, ease.lin)} />

      {/* 거치대 휴대폰: 렌즈가 손 쪽을 본다 */}
      <Cut x={300} y={690} s={1.35} z={2} j={0.4} seed="b402tri">
        <path d="M0 150 L-60 250 M0 150 L60 250 M0 150 L0 255" stroke={C.grayDark} strokeWidth={10} strokeLinecap="round" />
        <rect x={-14} y={100} width={28} height={60} rx={6} fill={C.grayDark} />
        <g transform="rotate(-10)">
          <path d={roughRect(-62, -150, 124, 250, 18, 'b402ph', 1.2)} fill={C.ink} />
          <path d={roughRect(-52, -140, 104, 230, 12, 'b402pb', 1)} fill={C.grayDark} />
          <path d={roughCircle(24, -108, 22, 'b402ln', 0.6)} fill={C.night} />
          <path d={roughCircle(24, -108, 11, 'b402lm', 0.5)} fill={C.blueDeep} />
          <circle cx={-30} cy={-120} r={8} fill={rec ? C.red : C.redDark} />
        </g>
      </Cut>

      {/* 촬영 틀 */}
      <g opacity={f > 0 || t > 7.0 ? 1 : 0}>
        <Corner x={fcx - fw / 2} y={fcy - fh / 2} sx={1} sy={1} />
        <Corner x={fcx + fw / 2} y={fcy - fh / 2} sx={-1} sy={1} />
        <Corner x={fcx - fw / 2} y={fcy + fh / 2} sx={1} sy={-1} />
        <Corner x={fcx + fw / 2} y={fcy + fh / 2} sx={-1} sy={-1} />
      </g>
    </Stage>
  );
};
