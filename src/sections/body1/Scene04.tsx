import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {ease, kf, tw, useT} from '../../engine/stop';
import {Astra, astraPoint} from '../../episode/Astra';
import {ClipCard} from '../../episode/ClipCard';
import {thumbTip} from '../../episode/ThumbHand';
import {C} from '../../tokens';
import {ClipThumb} from './parts';

const AX = 1390;
const AY = 470;
const SIZE = 520;
const CARD_H = 360;
const CARD_Y = 520;
const CARD_X = 560;
const K = CARD_H / 230;

/** 04: 가려진 손 영상 카드를 AI 앞으로 밀어 주면 AI가 카드 속 엄지를 들여다본다 */
export const Scene04: React.FC = () => {
  const {t} = useT();
  const cx = tw(t, 14.85, 15.75, -330, CARD_X, ease.o);
  const cr = tw(t, 14.85, 15.75, -10, -2, ease.o);
  const arrived = tw(t, 15.7, 16.2, 0, 1, ease.io);
  const nod = kf(t, [[17.05, 0], [17.2, 0.9], [17.5, 0]], ease.o);
  // 카드 속 엄지 끝 (카드 가운데 기준 → 화면 좌표)
  const tip = thumbTip('2', 150 * K, 1);
  const target: [number, number] = [CARD_X + 12 * K + tip[0], CARD_Y - 4 * K + tip[1]];
  const look: [number, number] = [
    (CARD_X - AX) * (1 - arrived) + (target[0] - AX) * arrived,
    (CARD_Y - AY) * (1 - arrived) + (target[1] - AY) * arrived,
  ];
  const pose = {size: SIZE, look, lean: arrived * 0.8, nod};
  const eye = astraPoint('eye', pose);
  const ex = AX + eye[0];
  const ey = AY + eye[1];
  const lineP = tw(t, 16.2, 16.6, 0, 1, ease.o);
  const lx = ex + (target[0] - ex) * lineP;
  const ly = ey + (target[1] - ey) * lineP;
  return (
    <Stage bg="sky">
      <Cut x={cx} y={CARD_Y} r={cr} z={3} j={0.8} seed="clip4">
        <ClipCard h={CARD_H} seed="c4" progress={0.45} boil={0.5}>
          <ClipThumb k={K} pressKey="2" seed="c4" />
        </ClipCard>
      </Cut>
      <Cut x={AX} y={AY} z={3} j={0.8} seed="astra4">
        <Astra {...pose} tilt={arrived * 4} seed="b4a" />
      </Cut>
      {lineP > 0.01 ? <path d={`M ${ex} ${ey} L ${lx} ${ly}`} stroke={C.red} strokeWidth={6} strokeDasharray="16 14" strokeLinecap="round" fill="none" /> : null}
    </Stage>
  );
};
