import React from 'react';
import {Cut} from '../../engine/paper';
import {roughPoly, roughRect} from '../../engine/rough';
import {C} from '../../tokens';

/** 책상: 윗면 띠와 앞판. 캐릭터는 윗면 뒤에 서고 앞판이 발을 가린다. 그릴 때는 캐릭터 뒤에 y 윗면, 앞에 앞판. */
export const DeskFront: React.FC<{y?: number; seed?: string}> = ({y = 735, seed = 'desk'}) => (
  <g>
    <Cut x={960} y={y} z={2} j={0.3} seed={seed + 'a'}>
      <path d={roughRect(-1000, -36, 2000, 40, 4, seed + 't', 1.2)} fill={C.kraftLight} />
    </Cut>
    <Cut x={960} y={y + 100} z={2} j={0.3} seed={seed + 'b'}>
      <path d={roughRect(-1000, -50, 2000, 300, 4, seed + 'f', 1.5)} fill={C.kraftDark} />
    </Cut>
  </g>
);

/** 노트북 뒷면 (쓰는 사람 쪽을 향한 화면). 기준점: 바닥 가운데. */
export const LaptopBack: React.FC<{seed?: string}> = ({seed = 'lap'}) => (
  <g>
    <path d={roughRect(-130, -190, 260, 175, 8, seed + 'l', 1.2)} fill={C.grayLight} />
    <circle cx={0} cy={-102} r={14} fill={C.gray} />
    <path d={roughPoly([[-150, -15], [150, -15], [168, 6], [-168, 6]], seed + 'b', 1)} fill={C.gray} />
  </g>
);

/** 법원 건물 정면: 삼각 지붕, 기둥 네 개, 계단. 기준점: 바닥 가운데, 폭 약 760. */
export const CourtBuilding: React.FC<{seed?: string}> = ({seed = 'court'}) => (
  <g>
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={roughRect(-300 + i * 200 - 28, -430, 56, 380, 6, seed + 'c' + i, 1.5)} fill={C.white} />
    ))}
    <path d={roughRect(-360, -470, 720, 44, 6, seed + 'bar', 1.2)} fill={C.paper} />
    <path d={roughPoly([[-390, -470], [0, -640], [390, -470]], seed + 'roof', 1.5)} fill={C.kraftLight} />
    <circle cx={0} cy={-530} r={26} fill={C.brass} />
    <path d={roughRect(-330, -50, 660, 24, 3, seed + 's1', 1.2)} fill={C.grayLight} />
    <path d={roughRect(-370, -26, 740, 26, 3, seed + 's2', 1.2)} fill={C.gray} />
  </g>
);
