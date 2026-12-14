import React from 'react';
import {Cut} from '../engine/paper';
import {roughRect} from '../engine/rough';
import {Label, Sheet} from '../sheets/kit';
import {C} from '../tokens';
import {AiModel, aiReach} from './AiModel';
import {DontKnowBubble} from './DontKnowBubble';

const PLANES = [C.teal, C.blue, C.orange, C.gray] as const;

/** 화면 속 크기 그대로: 크림 배경의 상태들, 중간 밝기 색면, 이 말을 버리고 드는 AI의 손 */
export const DontKnowBubbleSheet: React.FC = () => (
  <Sheet title="DontKnowBubble">
    <Cut x={260} y={215} j={0} z={3}>
      <DontKnowBubble />
    </Cut>
    <Cut x={620} y={215} j={0} z={3}>
      <DontKnowBubble state="half" />
    </Cut>
    <Cut x={850} y={215} j={0} z={3}>
      <DontKnowBubble state="ball" />
    </Cut>
    <Label x={260} y={385}>flat</Label>
    <Label x={620} y={385}>half</Label>
    <Label x={850} y={385}>ball</Label>
    <Cut x={150} y={1030} z={2} j={0} seed="a">
      <AiModel
        {...aiReach('R', [190, -300])}
        face="dunno"
        boil={0}
        holdR={
          <g transform="translate(120 -90)">
            <DontKnowBubble tail="right" />
          </g>
        }
      />
    </Cut>
    <Cut x={830} y={1030} z={2} j={0} seed="b">
      <AiModel {...aiReach('L', [-165, -150])} seed="ai2" boil={0} holdL={<DontKnowBubble state="ball" />} />
    </Cut>
    {PLANES.map((c, i) => (
      <g key={c}>
        <path d={roughRect(980, 130 + i * 225, 900, 215, 0, 'plane' + i, 1)} fill={c} />
        <Cut x={1190} y={225 + i * 225} s={0.8} j={0} z={3}>
          <DontKnowBubble tail={i % 2 ? 'right' : 'left'} />
        </Cut>
        <Cut x={1500} y={237 + i * 225} s={0.8} j={0} z={3}>
          <DontKnowBubble state="half" tail={i % 2 ? 'right' : 'left'} />
        </Cut>
        <Cut x={1740} y={237 + i * 225} j={0} z={3}>
          <DontKnowBubble state="ball" tail={i % 2 ? 'right' : 'left'} />
        </Cut>
      </g>
    ))}
  </Sheet>
);
