import React from 'react';
import {Cut} from '../engine/paper';
import {Label, Sheet, type Panel} from '../sheets/kit';
import {C} from '../tokens';
import {LockPhone, lockScreen} from './LockPhone';

const Unlocked: React.FC = () => {
  const s = lockScreen();
  return <rect x={s.x} y={s.y} width={s.w} height={s.h} fill={C.blueLight} />;
};

const Row: React.FC<{y: number; tag: string}> = ({y, tag}) => (
  <g>
    {[
      {x: 760, p: {pressed: null, filled: 0}, l: '키패드'},
      {x: 1040, p: {pressed: '8' as const, filled: 2}, l: "pressed='8' filled=2"},
      {x: 1320, p: {filled: 3, cover: 0.5}, l: 'cover=0.5'},
      {x: 1560, p: {filled: 3, cover: 1}, l: 'cover=1'},
      {x: 1780, p: {keypad: false, children: <Unlocked />}, l: 'keypad=false + children'},
    ].map(({x, p, l}, i) => (
      <g key={i}>
        <Cut x={x} y={y} z={2} j={0} seed={tag + i}>
          <LockPhone h={300} seed={tag + i} {...p} />
        </Cut>
        <Label x={x} y={y + 190} size={18}>
          {l}
        </Label>
      </g>
    ))}
  </g>
);

/** LockPhone 검수: 클로즈업(760), 손에 쥔 크기(300)의 상태들, cream과 kraft */
export const LockPhoneSheet: React.FC = () => {
  const panels: Panel[] = [{bg: 'kraft', x: 620, y: 560, w: 1300, h: 520}];
  return (
    <Sheet title="LockPhone · 잠금 화면 휴대폰" panels={panels}>
      <Cut x={330} y={560} z={2} j={0} seed="big">
        <LockPhone h={760} pressed="1" filled={4} seed="big" />
      </Cut>
      <Label x={330} y={970}>
        h=760 pressed=&apos;1&apos; filled=4
      </Label>
      <Row y={320} tag="c" />
      <Row y={790} tag="k" />
    </Sheet>
  );
};
