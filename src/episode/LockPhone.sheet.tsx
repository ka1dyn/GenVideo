import React from 'react';
import {Cut} from '../engine/paper';
import {Label, Sheet, type Panel} from '../sheets/kit';
import {LockPhone} from './LockPhone';

/** LockPhone: 클로즈업 상태들 + 작은 크기 (cream, kraft, paper) */
export const LockPhoneSheet: React.FC = () => {
  const panels: Panel[] = [{bg: 'kraft', x: 1240, y: 130, w: 640, h: 380}];
  const s = 0.8;
  return (
    <Sheet title="LockPhone · 잠금 화면 휴대폰" panels={panels}>
      <Cut x={170} y={480} s={s} z={2} j={0} seed="a">
        <LockPhone filled={0} />
      </Cut>
      <Label x={170} y={790}>filled 0</Label>
      <Cut x={460} y={480} s={s} z={2} j={0} seed="b">
        <LockPhone filled={4} />
      </Cut>
      <Label x={460} y={790}>filled 4</Label>
      <Cut x={750} y={480} s={s} z={2} j={0} seed="c">
        <LockPhone cover />
      </Cut>
      <Label x={750} y={790}>cover</Label>
      <Cut x={1060} y={560} s={s} z={2} j={0} seed="d">
        <LockPhone filled={6} cover coverY={-300} coverR={-7} />
      </Cut>
      <Label x={1060} y={860}>coverY -300 · coverR -7</Label>
      {/* 작은 크기 */}
      <Cut x={1340} y={330} s={0.36} z={2} j={0} seed="e">
        <LockPhone filled={3} />
      </Cut>
      <Cut x={1480} y={330} s={0.36} z={2} j={0} seed="f">
        <LockPhone cover />
      </Cut>
      <Cut x={1600} y={330} s={0.19} z={2} j={0} seed="g">
        <LockPhone filled={2} />
      </Cut>
      <Cut x={1700} y={330} s={0.19} z={2} j={0} seed="h">
        <LockPhone cover />
      </Cut>
      <Label x={1560} y={490}>kraft · 240px, 125px</Label>
      <Cut x={1420} y={800} s={0.36} z={2} j={0} seed="i">
        <LockPhone filled={5} />
      </Cut>
      <Cut x={1580} y={800} s={0.19} z={2} j={0} seed="j">
        <LockPhone cover />
      </Cut>
      <Label x={1500} y={960}>cream · 240px, 125px</Label>
    </Sheet>
  );
};
