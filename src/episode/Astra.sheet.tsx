import React from 'react';
import {Cut} from '../engine/paper';
import {Label, Sheet, type Panel} from '../sheets/kit';
import {C} from '../tokens';
import {Astra, AstraEye} from './Astra';

/** Astra 검수 시트: 전신 상태(cream), kraft와 dark에서의 모습, 눈만 들여다보는 잘린 모습 */
export const AstraSheet: React.FC = () => {
  const panels: Panel[] = [
    {bg: 'kraft', x: 1060, y: 110, w: 400, h: 450},
    {bg: 'dark', x: 1480, y: 110, w: 400, h: 450},
    {bg: 'dark', x: 1060, y: 580, w: 820, h: 280},
  ];
  const s = 0.62;
  const row: [string, React.ComponentProps<typeof Astra>][] = [
    ['gaze [0,0]', {}],
    ['gaze [-1,0.3]', {gaze: [-1, 0.3]}],
    ['gaze [0.8,0.8]', {gaze: [0.8, 0.8]}],
    ['lid 1 (감음)', {lid: 1}],
    ['wide 1 (알아냄)', {wide: 1, gaze: [0.2, 0]}],
  ];
  return (
    <Sheet title="Astra · 이번 실험의 AI" panels={panels}>
      {row.map(([name, p], i) => (
        <g key={name}>
          <Cut x={120 + i * 200} y={560} s={s} z={2} j={0} seed={'a' + i}>
            <Astra seed={'sh' + i} {...p} />
          </Cut>
          <Label x={120 + i * 200} y={600}>
            {name}
          </Label>
        </g>
      ))}
      {/* 눈만 (AstraEye) */}
      <Cut x={200} y={800} s={0.75} z={2} j={0} seed="b0">
        <AstraEye seed="big0" lid={0.5} gaze={[0.5, 0]} />
      </Cut>
      <Label x={200} y={940}>
        lid 0.5 (깜빡임 중간)
      </Label>
      <Cut x={520} y={800} s={0.75} z={2} j={0} seed="b1">
        <AstraEye seed="big1" gaze={[-0.6, -0.6]} wide={0.5} />
      </Cut>
      <Label x={520} y={940}>
        AstraEye (wide 0.5)
      </Label>
      <Cut x={1260} y={545} s={0.7} z={2} j={0} seed="k">
        <Astra seed="kraft" gaze={[0.7, -0.2]} />
      </Cut>
      <Cut x={1680} y={545} s={0.7} z={2} j={0} seed="d">
        <Astra seed="dark" lid={1} />
      </Cut>
      <Label x={1260} y={140} color={C.ink}>
        kraft
      </Label>
      <Label x={1680} y={140} color={C.paper}>
        dark
      </Label>
      {/* 화면 가장자리에서 눈만 들여다봄 (아래 칸 오른쪽 끝에서 잘림) */}
      <svg x={1060} y={580} width={820} height={280} overflow="hidden">
        <Cut x={780} y={681} s={1.4} z={2} j={0} seed="peek">
          <Astra seed="peek" gaze={[-1, -0.1]} />
        </Cut>
        <Cut x={110} y={604} s={1.3} z={2} j={0} seed="peek2">
          <Astra seed="peek2" gaze={[0.4, 1]} wide={1} />
        </Cut>
      </svg>
      <Label x={1470} y={605} color={C.paper}>
        잘린 눈
      </Label>
    </Sheet>
  );
};
