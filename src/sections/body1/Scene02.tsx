import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughRect} from '../../engine/rough';
import {drop, ease, kf, pop, tw, useT} from '../../engine/stop';
import {Person} from '../../shared/characters/Person';
import {FACE, POSE} from '../../shared/characters/presets';
import {ThumbHand} from '../../episode/ThumbHand';
import {TripodCamera} from '../../episode/TripodCamera';
import {C} from '../../tokens';
import {pressSeq, STARTUP_LOOK} from './parts';

const FLOOR = 830;
const STARTS = [8.75, 9.2, 9.65, 10.1, 10.55, 11.0];

/** 02: 작은 사무실 구석. 삼각대 카메라가 손을 찍는다. 이 시점엔 키패드가 다 보인다 */
export const Scene02: React.FC = () => {
  const {t} = useT();
  const pr = pressSeq(t, STARTS);
  const person = pop(t, 6.4);
  const cam = drop(t, 7.0, 0.3, -70);
  const rec = t >= 9.95 ? 1 : 0;
  // 렌즈가 손 쪽으로 살짝 까딱
  const tilt = t < 7.4 ? 0 : 2 * Math.sin(t * 2.2);
  const handUp = tw(t, 8.0, 8.55, 1000, 0, ease.o);
  const point = t >= 10.0;

  return (
    <Stage>
      {/* 창문 */}
      <Cut x={1620} y={330} z={1} j={0.3} seed="win">
        <path d={roughRect(-170, -160, 340, 320, 8, 'winf', 1.4)} fill={C.white} />
        <path d={roughRect(-150, -140, 300, 280, 6, 'winp', 1.2)} fill={C.blueLight} />
        <rect x={-5} y={-140} width={10} height={280} fill={C.white} />
        <rect x={-150} y={-5} width={300} height={10} fill={C.white} />
      </Cut>
      {/* 바닥 */}
      <Cut x={960} y={FLOOR + 130} z={1} j={0.2} seed="floor">
        <path d={roughRect(-1100, -130, 2200, 330, 4, 'floorp', 1.8)} fill={C.kraftLight} />
        <rect x={-1100} y={-130} width={2200} height={10} fill={C.kraft} />
      </Cut>

      {/* 스타트업 사람 */}
      <Cut x={300} y={FLOOR} s={1.2 * person} z={2} j={0.8} seed="startup">
        <Person
          uid="b1-startup"
          look={STARTUP_LOOK}
          {...(point ? POSE.point : POSE.present)}
          {...(point ? FACE.smile : FACE.talk)}
          turn={0.5}
          gaze={[0.9, 0.1]}
        />
      </Cut>

      {/* 삼각대 카메라 */}
      <Cut x={720} y={FLOOR + cam.dy} s={cam.s} o={cam.o} z={cam.z} j={0.5} seed="tripod">
        <TripodCamera rec={rec} tilt={tilt} seed="b1cam" />
      </Cut>

      {/* 키패드를 누르는 손 */}
      <Cut x={1330} y={470 + handUp} z={3} j={0.8} seed="hand2">
        <ThumbHand h={400} pressKey={pr.key} press={pr.press} sleeve={C.navy} phone={{filled: pr.filled}} seed="b1h2" />
      </Cut>
    </Stage>
  );
};
