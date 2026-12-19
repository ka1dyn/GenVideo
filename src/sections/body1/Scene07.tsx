import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {ease, tw, useT} from '../../engine/stop';
import {Astra, astraPoint} from '../../episode/Astra';
import {thumbTip, ThumbHand} from '../../episode/ThumbHand';
import {C} from '../../tokens';
import {BigQ, pressSeq} from './parts';

const AX = 560;
const AY = 480;
const SIZE = 720;
const PX = 1380;
const PY = 450;
const PH = 480;
const STARTS = [26.45, 26.9, 27.35, 27.8, 28.25, 28.7, 29.15, 29.6];

/** 08: 가려진 화면은 읽을 수 없는데 AI의 시선은 화면 옆의 엄지로 간다. 물음표 하나로 끝 */
export const Scene07: React.FC = () => {
  const {t} = useT();
  const pr = pressSeq(t, STARTS);
  const tip = thumbTip(pr.key, PH, pr.press);
  const thumb: [number, number] = [PX + tip[0], PY + tip[1]];
  const screen: [number, number] = [PX, PY - 20];
  // 처음엔 가려진 화면을 겨누다가 "무엇을 보고"에서 엄지로 옮겨 간다
  const toThumb = tw(t, 27.65, 28.1, 0, 1, ease.io);
  const target: [number, number] = [screen[0] + (thumb[0] - screen[0]) * toThumb, screen[1] + (thumb[1] - screen[1]) * toThumb];
  const look: [number, number] = [target[0] - AX, target[1] - AY];
  const pose = {size: SIZE, look, lean: 0.7};
  const eye = astraPoint('eye', pose);
  const ex = AX + eye[0];
  const ey = AY + eye[1];
  const lineP = tw(t, 26.3, 26.75, 0, 1, ease.o);
  const lx = ex + (target[0] - ex) * lineP;
  const ly = ey + (target[1] - ey) * lineP;
  return (
    <Stage bg="dark">
      <Cut x={PX} y={PY} z={3} j={0.8} seed="hand8">
        <ThumbHand h={PH} pressKey={pr.key} press={pr.press} sleeve={C.navy} phone={{cover: 1, coverColor: C.paper}} seed="b1h8" />
      </Cut>
      <Cut x={AX} y={AY} z={3} j={0.8} seed="astra8">
        <Astra {...pose} seed="b8a" />
      </Cut>
      {lineP > 0.01 ? <path d={`M ${ex} ${ey} L ${lx} ${ly}`} stroke={C.red} strokeWidth={7} strokeDasharray="18 14" strokeLinecap="round" fill="none" /> : null}
      {t > 28.75 ? <BigQ x={1740} y={420 + tw(t, 28.75, 28.95, 40, 0, ease.o)} s={tw(t, 28.75, 28.9, 0.4, 1, ease.back)} r={8} seed="end" /> : null}
    </Stage>
  );
};
