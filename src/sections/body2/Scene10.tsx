import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {ease, kf, prog, useT} from '../../engine/stop';
import {Astra, astraPoint} from '../../episode/Astra';
import {type PinKey} from '../../episode/LockPhone';
import {ThumbHand, thumbTip} from '../../episode/ThumbHand';
import {markerLoop} from '../../engine/rough';
import {Stroke} from '../../engine/paper';
import {C} from '../../tokens';
import {Line} from './common';

const H = 700;
const PC: [number, number] = [820, 500];
const KEYS: PinKey[] = ['5', '2', '8', '6', '9', '3'];
const T0 = 29.78;
const STEP = 0.26;
const AX = 1560;
const AY = 560;

/** 29.31–32.42 내 손도, 이제는 안전하지 않은 걸까요?: 한 손으로 화면을 덮고 엄지로 누른다. 엄지는 그대로 보이고, Astra가 다가와 엄지를 들여다본다. */
export const Scene10: React.FC = () => {
  const {t} = useT();
  const cover = kf(t, [[29.31, 0], [29.72, 1]], ease.o);
  const i = Math.max(0, Math.min(KEYS.length - 1, Math.floor((t - T0 + 0.1) / STEP)));
  const key = KEYS[i];
  const tk = T0 + i * STEP;
  const press = t < T0 - 0.1 ? 0 : kf(t, [[tk - 0.1, 0], [tk, 1], [tk + STEP - 0.1, 1]], ease.o);
  const filled = Math.max(0, Math.min(6, Math.floor((t - T0) / STEP + 0.5)));
  const ax = kf(t, [[30.2, 2350], [30.75, AX]], ease.o);
  const tip = thumbTip(key, H, 1);
  const look: [number, number] = [PC[0] + tip[0] - ax, PC[1] + tip[1] - AY];
  const lean = prog(t, 30.6, 31.0, ease.o);
  const lid = t > 30.75 ? 1.1 : 1;
  const sw = prog(t, 29.31, 32.42);
  const eye = astraPoint('eye', {size: 470, look, lean});
  const eyeW: [number, number] = [ax + eye[0], AY + eye[1]];
  const tipW: [number, number] = [PC[0] + tip[0], PC[1] + tip[1]];
  const gaze = prog(t, 30.7, 31.05, ease.o);
  const ring = prog(t, 30.55, 30.85, ease.o);
  return (
    <Stage bg="dark" cam={{x: 960 + 20 * sw, y: 540, s: 1 + 0.05 * sw}} bgRect={[-300, -200, 2520, 1500]}>
      <Cut x={PC[0]} y={PC[1]} z={0} j={0.3} seed="b211h">
        <ThumbHand pressKey={key} press={press} h={H} cover={cover} phone={{filled}} />
      </Cut>
      <Stroke d={markerLoop(tipW[0], tipW[1], 62, 62, 'b211ring')} color={C.red} w={9} p={ring} />
      <Line pts={[eyeW, tipW]} seed="b211gaze" color={C.red} w={7} p={gaze} dash="16 14" />
      <Cut x={ax} y={AY} z={3} j={0.6} seed="b211a">
        <Astra size={470} look={look} lean={lean} lid={lid} seed="b211astra" />
      </Cut>
    </Stage>
  );
};
