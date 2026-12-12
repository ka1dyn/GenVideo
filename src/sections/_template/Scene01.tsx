import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughRect} from '../../engine/rough';
import {drop, useT} from '../../engine/stop';
import {BG, C, FONTS} from '../../tokens';

/** 임시 장면: 섹션 에이전트가 교체한다. 시간 t는 섹션 기준 초. */
export const Scene01: React.FC = () => {
  const {t} = useT();
  const d = drop(t, 0.2);
  return (
    <Stage bg={BG.kraft}>
      <Cut x={960} y={480 + d.dy} s={d.s} z={d.z} o={d.o} seed="__SID__-01-card">
        <path d={roughRect(-360, -120, 720, 240, 16, '__SID__-01-card')} fill={C.paper} />
        <text x={0} y={30} textAnchor="middle" fontFamily={FONTS.label} fontSize={110} fill={C.ink}>
          __SID__
        </text>
      </Cut>
    </Stage>
  );
};
