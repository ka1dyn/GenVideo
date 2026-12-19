import React from 'react';
import {Cut} from '../engine/paper';
import {Label, Sheet, type Panel} from '../sheets/kit';
import {C} from '../tokens';
import {thumbWrist, ThumbHand} from './ThumbHand';
import type {PinKey} from './LockPhone';

/** ThumbHand 검수: 키별 엄지와 손목, 누름 전후, 물러난 크기, 덮는 손. cream과 kraft */
export const ThumbHandSheet: React.FC = () => {
  const panels: Panel[] = [{bg: 'kraft', x: 1340, y: 0, w: 580, h: 1080}];
  const keys: PinKey[] = ['1', '7', '5', '0', '9'];
  return (
    <Sheet title="ThumbHand · 엄지로 누르는 손" panels={panels}>
      {keys.map((key, i) => {
        const x = 170 + i * 240;
        return (
          <g key={key}>
            <Cut x={x} y={330} z={2} j={0} seed={'k' + key}>
              <ThumbHand h={300} pressKey={key} seed={'k' + key} phone={{filled: 2}} />
            </Cut>
            <Label x={x} y={150}>
              {`pressKey='${key}'`}
            </Label>
          </g>
        );
      })}
      {(['1', '9'] as PinKey[]).map((key, i) => {
        const x = 200 + i * 300;
        const h = 180;
        const [wx, wy] = thumbWrist(key, h);
        return (
          <g key={key}>
            <Cut x={x} y={720} z={2} j={0} seed={'w' + key}>
              <ThumbHand h={h} pressKey={key} seed={'w' + key} sleeve={C.navy} />
            </Cut>
            <circle cx={x + wx} cy={720 + wy} r={7} fill={C.red} />
            <Label x={x} y={1050}>
              {`'${key}' 물러남 · 빨강 thumbWrist`}
            </Label>
          </g>
        );
      })}
      <Cut x={1000} y={760} z={2} j={0} seed="p0">
        <ThumbHand h={240} pressKey="6" press={0} seed="p0" />
      </Cut>
      <Label x={1000} y={1050}>
        {`'6' press=0`}
      </Label>
      <Cut x={1620} y={440} z={2} j={0} seed="cv">
        <ThumbHand h={440} pressKey="7" cover={1} seed="cv" phone={{filled: 4}} />
      </Cut>
      <Label x={1620} y={1050}>
        cover=1
      </Label>
    </Sheet>
  );
};
