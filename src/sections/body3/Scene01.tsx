import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {roughPoly, roughRect, type Pt} from '../../engine/rough';
import {ease, kf, pop, tw, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {Person} from '../../shared/characters/Person';
import {CAST, FACE, POSE, blinking} from '../../shared/characters/presets';

/**
 * 01 0.0–4.0 "아직 겁먹을 단계는 아닙니다": 경고 눈금판 바늘이 빨간 칸 끝에서 맨 아래 첫 칸으로 내려앉는다.
 */
const CX = 1130;
const CY = 770;
const R = 480;
const BANDS: [number, number, string][] = [
  [-90, -45, C.blueLight],
  [-45, 0, C.yellow],
  [0, 45, C.orange],
  [45, 90, C.red],
];

const polar = (deg: number, r: number): Pt => [Math.sin((deg * Math.PI) / 180) * r, -Math.cos((deg * Math.PI) / 180) * r];
const sector = (a0: number, a1: number, r0: number, r1: number): Pt[] => {
  const pts: Pt[] = [];
  const n = 8;
  for (let i = 0; i <= n; i++) pts.push(polar(a0 + ((a1 - a0) * i) / n, r1));
  for (let i = n; i >= 0; i--) pts.push(polar(a0 + ((a1 - a0) * i) / n, r0));
  return pts;
};

export const Scene01: React.FC = () => {
  const {t, idx} = useT();

  // 바늘: 빨간 칸에서 떨다가 "말하면"(0.88) 즈음 털썩
  const shake = t < 0.85 ? Math.sin(t * 70) * 3 : 0;
  const needle = t < 0.85 ? 74 + shake : kf(t, [[0.85, 74], [1.45, -76], [1.65, -66], [1.9, -72]], ease.o);
  const relief = t > 1.35;
  const sweat = relief ? 0 : 1;

  return (
    <Stage>
      {/* 눈금판 */}
      <Cut x={CX} y={CY} z={2} j={0.4} seed="s1-dial">
        <path d={roughRect(-R - 60, -40, 2 * R + 120, 130, 30, 's1-base', 1)} fill={C.kraftDark} />
      </Cut>
      {BANDS.map(([a0, a1, col], i) => (
        <Cut key={i} x={CX} y={CY} z={1} j={0.4} seed={'s1-b' + i}>
          <path d={roughPoly(sector(a0 + 1.5, a1 - 1.5, 280, R), 's1-band' + i, 1.4)} fill={col} />
        </Cut>
      ))}
      {/* 눈금 톱니 */}
      {Array.from({length: 17}, (_, i) => {
        const a = -88 + i * 11;
        const [x0, y0] = polar(a, R + 6);
        const [x1, y1] = polar(a, R + 26);
        return <Stroke key={i} d={`M${CX + x0} ${CY + y0} L${CX + x1} ${CY + y1}`} color={C.ink2} w={7} />;
      })}
      {/* "아직": 첫 칸 위에 아직 남은 칸을 마커 괄호로 */}
      <Stroke
        d={`M${CX + polar(-40, R + 60)[0]} ${CY + polar(-40, R + 60)[1]} Q${CX} ${CY - R - 130} ${CX + polar(80, R + 60)[0]} ${CY + polar(80, R + 60)[1]}`}
        color={C.ink2}
        w={11}
        p={tw(t, 1.7, 2.3, 0, 1, ease.o)}
        dash="3 26"
      />
      {/* 바늘 */}
      <Cut x={CX} y={CY} r={needle} z={3} j={0.8} seed="s1-needle">
        <path d={roughPoly([[-16, 0], [0, -R + 30], [16, 0], [0, 30]], 's1-n', 1.2)} fill={C.ink} />
      </Cut>
      <Cut x={CX} y={CY} z={4} j={0.4} seed="s1-hub">
        <circle r={34} fill={C.ink2} />
        <circle r={12} fill={C.kraftLight} />
      </Cut>

      {/* 사람: 굳은 어깨가 풀리며 숨을 내쉰다 */}
      <Cut x={290} y={850} s={1.55} z={2} j={1} seed="s1-man">
        <Person
          uid="s1-man"
          look={CAST.man}
          {...(relief ? POSE.idle : {armL: 36, armR: 36, elbowL: 70, elbowR: 70, handL: 'fist', handR: 'fist'})}
          {...(relief ? FACE.pleased : FACE.worried)}
          sweat={sweat}
          blink={blinking(idx, 3)}
          bob={relief ? 0 : -4}
        />
      </Cut>
      {/* 한숨 */}
      {t > 1.5 &&
        [0, 1, 2].map((i) => {
          const u = tw(t, 1.5 + i * 0.18, 2.3 + i * 0.18, 0, 1, ease.o);
          return (
            <Cut key={i} x={400 + u * 110} y={470 - u * 20 + i * 14} s={0.6 + 0.5 * u} z={3} j={0.5} seed={'s1-puff' + i} o={u > 0 && u < 1 ? 1 : 0}>
              <path d={roughPoly([[-30, 0], [-14, -20], [14, -20], [32, 0], [14, 20], [-14, 20]], 's1-puff' + i, 2)} fill={C.white} />
            </Cut>
          );
        })}
    </Stage>
  );
};
