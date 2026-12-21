import React from 'react';
import {Cut} from '../engine/paper';
import {roughEllipse, roughRect} from '../engine/rough';
import {Label, Sheet, type Panel} from '../sheets/kit';
import {C} from '../tokens';
import {Clip, clipWindow} from './Clip';

// 검수용 내용물: 창 밖으로 일부러 삐져나오게 그려 잘림을 확인한다.
const Filler: React.FC<{w: number; ratio?: number; color: string; seed: string}> = ({w, ratio, color, seed}) => {
  const win = clipWindow(w, ratio);
  return (
    <g>
      <path d={roughRect(win.x - w * 0.1, win.y + win.h * 0.55, win.w * 0.7, win.h * 0.7, 8, seed + 'a', 1)} fill={C.kraftDark} />
      <path d={roughEllipse(win.x + win.w * 0.78, win.y + win.h * 0.85, win.w * 0.3, win.h * 0.5, seed + 'b', 1)} fill={color} />
    </g>
  );
};

/** Clip: 작게 다섯 장(cream), 중간(kraft, dark) */
export const ClipSheet: React.FC = () => {
  const panels: Panel[] = [
    {bg: 'kraft', x: 60, y: 470, w: 880, h: 560},
    {bg: 'dark', x: 980, y: 470, w: 880, h: 560},
  ];
  const kinds = ['video', 'photo', 'empty', 'video', 'photo'] as const;
  const colors = [C.blue, C.red, C.green, C.mustard, C.teal];
  return (
    <Sheet title="Clip · 영상, 사진, 빈 틀" panels={panels}>
      {kinds.map((k, i) => {
        const x = 240 + i * 360;
        return (
          <g key={i}>
            <Cut x={x} y={270} r={(i - 2) * 2} z={2} j={0} seed={'s' + i}>
              <Clip uid={'sheet-s' + i} w={280} kind={k} seed={'s' + i}>
                <Filler w={280} color={colors[i]} seed={'f' + i} />
              </Clip>
            </Cut>
            <Label x={x} y={400}>
              {k} · 280
            </Label>
          </g>
        );
      })}
      <Cut x={500} y={730} r={-2} z={2} j={0} seed="m1">
        <Clip uid="sheet-m1" w={600} kind="video" seed="m1">
          <Filler w={600} color={C.blue} seed="fm1" />
        </Clip>
      </Cut>
      <Label x={500} y={1010}>
        video · 600 · kraft
      </Label>
      <Cut x={1420} y={730} r={1.5} z={2} j={0} seed="m2">
        <Clip uid="sheet-m2" w={600} kind="photo" seed="m2">
          <Filler w={600} color={C.yellow} seed="fm2" />
        </Clip>
      </Cut>
      <Label x={1420} y={1010} color={C.paper}>
        photo · 600 · dark
      </Label>
    </Sheet>
  );
};
