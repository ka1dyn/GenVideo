import React from 'react';
import {Stage} from '../../engine/paper';
import {useT} from '../../engine/stop';
import {C, FONTS} from '../../tokens';

/** 빈 장면: 섹션 에이전트가 통째로 바꾼다. 글자는 파이프라인 확인용이다. t는 섹션 기준 초. */
export const Scene01: React.FC = () => {
  const {t} = useT();
  return (
    <Stage>
      <text x={960} y={560} textAnchor="middle" fontFamily={FONTS.label} fontSize={64} fill={C.gray}>
        {`__SID__ ${t.toFixed(1)}`}
      </text>
    </Stage>
  );
};
