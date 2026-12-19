import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {markerLoop} from '../../engine/rough';
import {ease, tw, useT} from '../../engine/stop';
import {ThumbHand, thumbTip} from '../../episode/ThumbHand';
import {C} from '../../tokens';
import {pressSeq} from './parts';

const H = 720;
const HX = 1000;
const HY = 430;
const STARTS = [11.75, 12.2, 12.65, 13.1, 13.55, 14.0, 14.45];

/** 03: 화면 위로 종이가 덮이고 엄지만 남아 계속 누른다 */
export const Scene03: React.FC = () => {
  const {t} = useT();
  const pr = pressSeq(t, STARTS);
  const cover = tw(t, 11.8, 12.6, 0, 1, ease.io);
  const tip = thumbTip(pr.key, H, pr.press);
  const loop = tw(t, 13.1, 13.5, 0, 1, ease.o);
  // 덮고 나서 살짝 다가선다
  const zoom = tw(t, 12.6, 14.6, 1, 1.07);
  return (
    <Stage bg="kraft" cam={{x: HX, y: HY, s: zoom}}>
      <Cut x={HX} y={HY} z={3} j={0.8} seed="hand3">
        <ThumbHand h={H} pressKey={pr.key} press={pr.press} sleeve={C.navy} phone={{cover, coverColor: C.paper, filled: pr.filled}} seed="b1h3" />
      </Cut>
      {/* 엄지가 움직이는 자리를 마커로 두른다 */}
      <g transform={`translate(${HX + tip[0]} ${HY + tip[1]})`}>
        <Stroke d={markerLoop(0, 0, 78, 62, 'thumbloop')} color={C.red} w={10} p={loop} />
      </g>
    </Stage>
  );
};
