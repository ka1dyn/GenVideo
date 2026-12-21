import React from 'react';
import {Cut, PushPin, Stage, Stroke} from '../../engine/paper';
import {markerLoop, roughRect} from '../../engine/rough';
import {drop, on, pop, prog, useT} from '../../engine/stop';
import {Clip, clipWindow} from '../../episode/Clip';
import {DOTS} from '../../episode/LockPhone';
import {ASTRA_COLOR} from '../../episode/Astra';
import {C} from '../../tokens';
import {Shot, tapState} from './Shot';
import {CLIP_RATIO} from './Scene03';

const XS = [0, 1, 2, 3, 4].map((i) => 220 + 370 * i);
const CY = 425;
const SY = 730;
const CW = 330;
const BACKS = [C.blueLight, C.yellowSoft, C.greenLight, C.blush, C.grayLight];
const TILT = [-3, 2, -2, 3, -1];
const KEYSETS = [[3, 7, 5, 9], [1, 8, 2, 6], [9, 4, 7, 3], [5, 2, 8, 1], [7, 9, 3, 4]];
const PHONE_X = [-6, 18, -22, 10, -12];
const PHONE_R = [-7, 5, 0, -4, 8];
const HIT = [true, true, false, true, true];
const HIT_T = [23.15, 23.4, 23.65, 23.85, 24.1];

/** 04 (19.99–25.25) 영상 다섯 편, 각각에 Astra의 답 쪽지, 네 번은 동그라미 */
export const Scene04: React.FC = () => {
  const {t} = useT();
  const win = clipWindow(CW, CLIP_RATIO);
  const dotsW = 1.3;

  return (
    <Stage bg="cork">
      {XS.map((x, i) => {
        const t0 = 19.95 + 0.24 * i;
        const d = drop(t, t0, 0.27, -50);
        const ts = 21.45 + 0.17 * i;
        const ds = drop(t, ts, 0.27, -70);
        const tap = tapState(t, t0 + 0.2, KEYSETS[i], 0.3, 99, 5);
        const m = HIT_T[i];
        const mp = prog(t, m, m + 0.2);
        const slip = roughRect(-150, -62, 300, 124, 8, 'b1sl' + i, 1.2);
        return (
          <g key={i}>
            <Cut x={x} y={CY + d.dy} r={TILT[i]} s={d.s} z={d.z} o={d.o} j={1} seed={'b1c4' + i}>
              <Clip w={CW} ratio={CLIP_RATIO} uid={'b1c4' + i} back={BACKS[i]} seed={'b1clip' + i}>
                <Shot target={tap.target} press={tap.press} s={0.42} x={PHONE_X[i]} y={win.y + win.h / 2 - 20} r={PHONE_R[i]} seed={'b1s4' + i} />
              </Clip>
            </Cut>
            {on(t, t0 + 0.2) && <PushPin x={x} y={CY - 178} color={C.red} seed={'b1pin' + i} s={0.9} />}
            {on(t, ts) && (
              <>
                <Stroke d={`M ${x},${CY + 178} L ${x},${SY - 60}`} color={C.ink2} w={4} p={prog(t, ts + 0.1, ts + 0.3)} />
                <Cut x={x} y={SY + ds.dy} r={-TILT[i] * 0.6} s={ds.s} z={ds.z} o={ds.o} j={1} seed={'b1slip' + i}>
                  <path d={slip} fill={ASTRA_COLOR} />
                  {DOTS.map(([dx], k) => (
                    <circle key={k} cx={dx * dotsW} cy={0} r={13} fill={C.white} />
                  ))}
                </Cut>
              </>
            )}
            {mp > 0 && HIT[i] && (
              <Stroke d={markerLoop(x, SY, 176, 86, 'b1ok' + i)} color={C.green} w={13} p={mp} />
            )}
            {mp > 0 && !HIT[i] && (
              <>
                <Stroke d={`M ${x - 120},${SY - 70} L ${x + 120},${SY + 70}`} color={C.red} w={16} p={Math.min(1, mp * 2)} />
                <Stroke d={`M ${x + 120},${SY - 70} L ${x - 120},${SY + 70}`} color={C.red} w={16} p={Math.max(0, mp * 2 - 1)} />
              </>
            )}
          </g>
        );
      })}
    </Stage>
  );
};
