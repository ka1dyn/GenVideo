import React from 'react';
import {tw, useT, ease} from '../../engine/stop';
import {PileWorld, END_CAM} from './PileWorld';

/** 11 당당하게 틀리는 걸까: 10에서 이어져 카메라가 AI의 얼굴로 들어가 05와 같은 크기와 자리에 멈춘다 */
export const Scene11: React.FC = () => {
  const {t} = useT();
  const k = tw(t, 32.95, 34.2, 0, 1, ease.io);
  const cam = {
    x: 960 + (END_CAM.x - 960) * k,
    y: 540 + (END_CAM.y - 540) * k,
    s: Math.exp(Math.log(END_CAM.s) * k),
  };
  return <PileWorld cam={cam} />;
};
