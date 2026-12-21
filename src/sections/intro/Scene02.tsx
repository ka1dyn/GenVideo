import React from 'react';
import {Cut, Stage, Tape} from '../../engine/paper';
import {roughCircle, roughRect} from '../../engine/rough';
import {ease, kf, pop, tw, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {AstraEye} from '../../episode/Astra';
import {LockPhone} from '../../episode/LockPhone';
import {CoverHand, ThumbHand} from '../../episode/ThumbHand';

/** 02 (7.2–12.3) 실험: 가림 종이가 폰을 완전히 덮고, AI의 눈이 가림 종이를 응시하며 비밀번호 여섯 칸이 채워진다. */

const PX = 640;
const PY = 500;
const GAP = 64; // 비밀번호 띠 동그라미 간격

export const Scene02: React.FC = () => {
  const {t, idx} = useT();

  // 손으로 감싼 상태에서 시작해 물러나고, 종이가 위에서 철썩 덮는다
  const handOut = tw(t, 7.95, 8.35, 0, 1, ease.i);
  const sheetOn = t > 8.28;
  const sheetY = kf(t, [[8.28, -820], [8.52, 0], [8.6, -14], [8.68, 0]], ease.o);

  // AI의 눈
  const eyeX = tw(t, 9.8, 10.2, 2150, 1700, ease.o);
  const blink = Math.abs(t - 11.0) < 0.04 ? 1 : 0;
  const wide = tw(t, 12.0, 12.2, 0, 1, ease.o);

  // 비밀번호 띠
  const stripIn = tw(t, 10.45, 10.75, 0, 1, ease.o);
  const filledAt = (i: number) => 11.15 + i * 0.15;

  return (
    <Stage bg="kraft">
      {/* 폰과 손 */}
      <Cut x={PX} y={PY} z={2} j={0.3} seed="i2ph">
        <ThumbHand target={5} press={0} seed="i2th">
          <LockPhone cover={sheetOn} coverY={sheetY} filled={4} seed="i2lp" />
        </ThumbHand>
      </Cut>
      {/* 감싼 손 */}
      {handOut < 1 ? (
        <Cut x={PX - 20 - handOut * 420} y={PY + 70 + handOut * 220} r={4 + handOut * 20} z={3} seed="i2ch">
          <CoverHand seed="i2c" />
        </Cut>
      ) : null}

      {/* 비밀번호 띠 */}
      {stripIn > 0 ? (
        <Cut x={1300} y={230 + (1 - stripIn) * -70} r={-3} s={0.6 + stripIn * 0.4} z={3} seed="i2strip">
          <path d={roughRect(-300, -62, 600, 124, 14, 'i2st', 1)} fill={C.white} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const x = (i - 2.5) * GAP * 1.4;
            const f = tw(t, filledAt(i), filledAt(i) + 0.1, 0, 1, ease.o);
            return (
              <g key={i} transform={`translate(${x} 0)`}>
                <path d={roughCircle(0, 0, 26, 'i2o' + i, 0.8)} fill="none" stroke={C.ink} strokeWidth={5} />
                {f > 0 ? <path d={roughCircle(0, 0, 21 * (0.3 + 0.7 * pop(t, filledAt(i))), 'i2f' + i, 0.8)} fill={C.ink} /> : null}
              </g>
            );
          })}
          <Tape x={-250} y={-62} w={90} h={30} r={-12} seed="i2tp" />
        </Cut>
      ) : null}

      {/* AI의 눈: 오른쪽 가장자리에서 가림 종이를 본다 */}
      <Cut x={eyeX} y={520} r={-6} s={2.1} z={2} seed="i2eye">
        <AstraEye seed="i2e" gaze={[-0.95, 0.15]} lid={blink} wide={wide} />
      </Cut>
    </Stage>
  );
};
