import React from 'react';
import {Stage, Cut, Stroke} from '../../engine/paper';
import {markerLoop} from '../../engine/rough';
import {ease, kf, prog, useT} from '../../engine/stop';
import {Astra} from '../../episode/Astra';
import {LOCK, lockKey, type PinKey} from '../../episode/LockPhone';
import {ThumbHand} from '../../episode/ThumbHand';
import {C} from '../../tokens';

// 07 (34.3-36.55) 키패드 확대: 엄지가 누르는 동안 Astra는 실눈으로 후보를 찍었다 지웠다 한다. 엄지는 어설프게 읽힌다.

const PH = {x: 640, y: 470, h: 600, s: 1.3};
const SEQ: PinKey[] = ['4', '9', '2', '7', '5', '1'];
const CAND: PinKey[] = ['7', '2', '9', '4', '8', '3'];

export const Scene07: React.FC = () => {
  const {t} = useT();
  const step = Math.max(0, Math.min(SEQ.length - 1, Math.floor((t - 34.35) / 0.38)));
  const ph = ((t - 34.35) % 0.38) / 0.38;
  const press = t < 34.35 ? 0 : ph < 0.5 ? ease.io(ph / 0.5) : ease.io(1 - (ph - 0.5) / 0.5) * 0.9;
  const R = LOCK.keyR * PH.s * 1.12;

  return (
    <Stage bg="kraft">
      <Cut x={PH.x} y={PH.y} s={PH.s} z={2} j={0.4} seed="b407th">
        <ThumbHand pressKey={SEQ[step]} press={press} h={PH.h} seed="b407h" />
      </Cut>
      {/* 후보 동그라미: 하나가 정해지지 못하고 키 사이를 옮겨 다닌다 */}
      {CAND.map((k, i) => {
        const cyc = 1.25;
        const ph2 = (((t - 34.45 + i * 0.37) % cyc) + cyc) % cyc;
        const p = ph2 < 0.22 ? ease.o(ph2 / 0.22) : ph2 < 0.7 ? 1 : Math.max(0, 1 - (ph2 - 0.7) / 0.25);
        const [kx, ky] = lockKey(k, PH.h);
        return <Stroke key={k} d={markerLoop(PH.x + kx * PH.s, PH.y + ky * PH.s, R, R, 'b407c' + k)} color={C.yellow} w={9} p={t > 34.4 ? p : 0} />;
      })}
      <Cut x={1500} y={500} z={2} j={0.6} seed="b407a">
        <Astra size={430} look={[-860, -30]} lean={1} lid={kf(t, [[34.3, 0.35], [36.5, 0.3]])} tilt={kf(t, [[34.3, 4], [35.2, -9], [36.0, 8], [36.5, -6]], ease.io)} seed="b407as" />
      </Cut>
    </Stage>
  );
};
