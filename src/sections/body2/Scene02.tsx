import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {markerLoop} from '../../engine/rough';
import {drop, ease, kf, prog, useT} from '../../engine/stop';
import {lockKey, type PinKey} from '../../episode/LockPhone';
import {ThumbHand, thumbTip, thumbWrist} from '../../episode/ThumbHand';
import {C} from '../../tokens';
import {Line, Rect} from './common';

const H = 580;
const PW = 900;
const PH = 680;
const PHONE: [number, number] = [70, -40];

/** 한 칸: 키를 누르는 손과, 손목에서 엄지 끝까지 그은 각도 부채꼴 */
const Half: React.FC<{k: PinKey; x: number; col: string; tPress: number; tWedge: number; tLoop: number; seed: string}> = ({k, x, col, tPress, tWedge, tLoop, seed}) => {
  const {t} = useT();
  const d = drop(t, 2.32 + (x < 900 ? 0 : 0.07), 0.25, -50);
  const press = kf(t, [[tPress - 0.2, 0], [tPress, 1]], ease.o);
  const W: [number, number] = [PHONE[0] + thumbWrist(k, H)[0], PHONE[1] + thumbWrist(k, H)[1]];
  const T: [number, number] = [PHONE[0] + thumbTip(k, H, 1)[0], PHONE[1] + thumbTip(k, H, 1)[1]];
  const th = Math.atan2(T[0] - W[0], W[1] - T[1]); // 위쪽 기준 시계 방향 각
  const R = 300;
  const up: [number, number] = [W[0], W[1] - R];
  const end: [number, number] = [W[0] + R * Math.sin(th), W[1] - R * Math.cos(th)];
  const sector = `M${W[0]} ${W[1]} L${up[0]} ${up[1]} A${R} ${R} 0 0 1 ${end[0]} ${end[1]} Z`;
  const pw = prog(t, tWedge, tWedge + 0.45, ease.o);
  const kk = lockKey(k, H);
  const loop = prog(t, tLoop, tLoop + 0.3, ease.o);
  return (
    <Cut x={x + PW / 2} y={510} z={d.z} s={d.s} o={d.o} j={0.5} seed={seed}>
      <g transform={`translate(0 ${d.dy})`}>
        <Rect w={PW} h={PH} fill={col} seed={seed + 'r'} rad={14} />
        <clipPath id={`b2s02-${seed}`}>
          <rect x={-PW / 2 + 4} y={-PH / 2 + 4} width={PW - 8} height={PH - 8} />
        </clipPath>
        <g clipPath={`url(#b2s02-${seed})`}>
          <g transform={`translate(${PHONE[0]} ${PHONE[1]})`}>
            <ThumbHand pressKey={k} press={press} h={H} seed={seed} />
          </g>
          {pw > 0 && <path d={sector} fill={C.red} fillOpacity={0.45 * Math.min(1, pw * 3)} />}
          <Line pts={[W, up]} seed={seed + 'u'} color={C.ink} w={6} p={pw} dash="16 12" />
          <Line pts={[W, end]} seed={seed + 'e'} color={C.red} w={12} p={pw} />
          <Stroke d={markerLoop(PHONE[0] + kk[0], PHONE[1] + kk[1], 54, 54, seed + 'l')} color={C.red} w={7} p={loop} />
        </g>
      </g>
    </Cut>
  );
};

/** 2.32–5.93 1을 누를 때와 9를 누를 때, 엄지가 꺾이는 각도: 두 칸을 나란히. */
export const Scene02: React.FC = () => (
  <Stage bg="cream">
    <Half k="1" x={30} col={C.blueLight} tPress={2.4} tLoop={2.45} tWedge={4.62} seed="b2a" />
    <Half k="9" x={990} col={C.yellowSoft} tPress={3.3} tLoop={3.35} tWedge={4.78} seed="b2b" />
  </Stage>
);
