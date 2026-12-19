import React from 'react';
import {Cut} from '../engine/paper';
import {Label, Sheet, type Panel} from '../sheets/kit';
import {C} from '../tokens';
import {DogPhoto} from './DogPhoto';
import {Shredded, type StripOffset} from './ShredStrips';

const scatter = (i: number, n: number): StripOffset => {
  const u = i / (n - 1) - 0.5;
  return {x: u * 150 + Math.sin(i * 2.3) * 24, y: Math.cos(i * 1.7) * 24, r: Math.sin(i * 3.1) * 40 + u * 30};
};
const half = (i: number, n: number): StripOffset => (i < n / 2 ? {} : {x: 30 + (i - n / 2) * 8, y: (i % 3) * 22 - 22, r: (i % 2 ? 1 : -1) * 10});

/** 강아지 사진: 꼬리 각도, cream·kraft·책상 위, 파쇄 띠 상태 */
export const DogPhotoSheet: React.FC = () => {
  const panels: Panel[] = [{bg: 'kraft', x: 1000, y: 120, w: 880, h: 470}];
  return (
    <Sheet title="DogPhoto · 강아지 사진" panels={panels}>
      {[0, 30, 65].map((a, i) => (
        <g key={a}>
          <Cut x={70 + i * 310} y={150} z={2} j={0} seed={'t' + i}>
            <DogPhoto tail={a} />
          </Cut>
          <Label x={220 + i * 310} y={570}>
            tail {a}
          </Label>
        </g>
      ))}
      <Cut x={1080} y={160} r={-4} z={2} j={0} seed="k">
        <DogPhoto />
      </Cut>
      <Cut x={1500} y={390} s={0.5} z={2} j={0} seed="k2">
        <g transform="translate(-150 -195)">
          <DogPhoto />
        </g>
      </Cut>
      <Label x={1600} y={560}>kraft · 0.5배</Label>
      <rect x={40} y={610} width={1840} height={440} fill={C.kraftDark} />
      <Cut x={260} y={830} z={2} j={0} seed="s0">
        <Shredded uid="dog-s0" w={300} h={390}>
          <DogPhoto />
        </Shredded>
      </Cut>
      <Cut x={720} y={830} z={2} j={0} seed="s1">
        <Shredded uid="dog-s1" w={300} h={390} offsets={half}>
          <DogPhoto />
        </Shredded>
      </Cut>
      <Cut x={1320} y={830} z={2} j={0} seed="s2">
        <Shredded uid="dog-s2" w={300} h={390} offsets={scatter}>
          <DogPhoto />
        </Shredded>
      </Cut>
      <Label x={1650} y={1040} color={C.paper}>
        책상 위: 맞춰짐 · 반쯤 · 흩어짐
      </Label>
    </Sheet>
  );
};
