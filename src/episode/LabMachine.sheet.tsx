import React from 'react';
import {Cut} from '../engine/paper';
import {Label, Sheet} from '../sheets/kit';
import {C} from '../tokens';
import {LabMachine} from './LabMachine';

/** 연구실 전용 AI 기계: 다 만든 모습(크림, 크라프트), 조립 진행, 밀려 나가는 중 */
export const LabMachineSheet: React.FC = () => {
  const small = 0.36;
  const steps = [0.08, 0.25, 0.47, 0.68, 0.8, 0.92];
  return (
    <Sheet title="LabMachine" panels={[{bg: 'kraft', x: 640, y: 120, w: 620, h: 960}]}>
      <Cut x={330} y={810} z={2} j={0} seed="a">
        <LabMachine seed="a" lamp gear={0} />
      </Cut>
      <Label x={330} y={850}>build 1 · lamp 켜짐</Label>

      <Cut x={940} y={810} z={2} j={0} seed="b">
        <LabMachine seed="b" lamp={false} gear={20} />
      </Cut>
      <Label x={940} y={850} color={C.ink}>크라프트 위 · lamp 꺼짐 · gear 20</Label>

      {steps.map((b, i) => {
        const x = 1400 + (i % 3) * 205;
        const y = 350 + Math.floor(i / 3) * 370;
        return (
          <React.Fragment key={b}>
            <Cut x={x} y={y} z={2} j={0} seed={'s' + i}>
              <g transform={`scale(${small})`}>
                <LabMachine seed={'s' + i} build={b} />
              </g>
            </Cut>
            <Label x={x} y={y + 30} size={18}>
              build {b}
            </Label>
          </React.Fragment>
        );
      })}
      {/* 밀려 나가는 중: 한 덩어리로 기울어 미끄러진다 */}
      <Cut x={1500} y={1000} r={-5} z={2} j={0} seed="c">
        <g transform={`scale(${small})`}>
          <LabMachine seed="c" lamp gear={40} />
        </g>
      </Cut>
      <Label x={1760} y={990} size={18}>
        밀려 나가는 중 (Cut r -5)
      </Label>
    </Sheet>
  );
};
