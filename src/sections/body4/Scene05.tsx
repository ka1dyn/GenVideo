import React from 'react';
import {Stage, Cut} from '../../engine/paper';
import {drop, ease, kf, prog, useT} from '../../engine/stop';
import {LockPhone} from '../../episode/LockPhone';
import {Pen} from '../../episode/Pen';
import {VergeTester} from '../../episode/VergeTester';
import {blinking} from '../../shared/characters/presets';

// 05 (26.4-29.1) 더 버지 기자 혼자. 비밀번호 쪽을 곁눈질하다 "더 버지도"에 정면을 보고 팔짱을 풀어 펜을 집어 든다.

export const Scene05: React.FC = () => {
  const {t, idx} = useT();
  const pick = t >= 28.15;
  // 휴대폰은 옆에 놓여 있다가 펜이 나오며 아래로 빠진다
  const d = drop(t, 26.45, 0.27, -50, 2);
  const out = ease.i(prog(t, 28.3, 28.85));
  const shake = t > 28.15 ? Math.sin((t - 28.15) * 22) * (t < 28.5 ? 1.2 : 0.3) : 0;
  return (
    <Stage bg="sky">
      <Cut x={1480 - 60 * out} y={600 + d.dy + 700 * out} r={8 + out * 40} s={d.s} z={d.z} o={d.o} seed="b405phone">
        <LockPhone h={620} filled={3} seed="b405lp" />
      </Cut>
      <Cut x={720 + 40 * (pick ? 1 : 0)} y={1220} s={2.7} z={1} j={0.5} seed="b405t">
        {pick ? (
          <VergeTester
            uid="b405v"
            state="offer"
            pen={<Pen len={150} angle={8 + shake} seed="b405pen" />}
            gaze={[0.1, 0]}
            blink={blinking(idx, 1)}
          />
        ) : (
          <VergeTester uid="b405v" state="wait" turn={0.6} gaze={[0.9, 0.35]} blink={blinking(idx, 1)} />
        )}
      </Cut>
    </Stage>
  );
};
