import React from 'react';
import {Cut} from '../engine/paper';
import {Label, Sheet} from '../sheets/kit';
import {C} from '../tokens';
import {TripodCamera, camLens} from './TripodCamera';

/** 삼각대 카메라: 녹화 전, 녹화 중, 렌즈 까딱 (밝은 배경과 어두운 배경) */
export const TripodCameraSheet: React.FC = () => {
  const base = 960;
  const items: {x: number; rec: number; tilt: number; label: string; dark?: boolean}[] = [
    {x: 260, rec: 0, tilt: 0, label: '녹화 전 · rec 0'},
    {x: 720, rec: 1, tilt: 0, label: '녹화 중 · rec 1'},
    {x: 1220, rec: 1, tilt: 8, label: 'tilt 8 (렌즈 위)', dark: true},
    {x: 1660, rec: 0, tilt: -8, label: 'tilt -8 · rec 0', dark: true},
  ];
  return (
    <Sheet title="TripodCamera" panels={[{bg: 'dark', x: 980, y: 0, w: 940, h: 1080}]}>
      {items.map((it) => {
        const l = camLens(it.tilt);
        return (
          <React.Fragment key={it.x}>
            <Cut x={it.x} y={base} z={2} j={0} seed={'s' + it.x}>
              <TripodCamera seed={'s' + it.x} rec={it.rec} tilt={it.tilt} />
              <circle cx={l.x} cy={l.y} r={4} fill={C.yellow} />
            </Cut>
            <Label x={it.x} y={base + 44} color={it.dark ? C.paper : C.ink2}>
              {it.label}
            </Label>
          </React.Fragment>
        );
      })}
      <Label x={490} y={360} color={C.ink2}>노란 점: camLens(tilt)</Label>
    </Sheet>
  );
};
