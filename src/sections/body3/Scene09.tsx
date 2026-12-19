import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {roughRect} from '../../engine/rough';
import {ease, kf, tw, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {Person} from '../../shared/characters/Person';
import {CAST, FACE, blinking, stride} from '../../shared/characters/presets';
import {Astra} from '../../episode/Astra';
import {Pen} from '../../episode/Pen';

/** 09 38.7–41.21 사람들이 천으로 싼 물건을 AI에게 밀어 넣는다. 한쪽에 펜 꼭지가 삐져나온다 */
const AX = 960;
const AY = 430;
const AS = 500;
const WS = 1.7;
const FY = 870;
const W_END = 430;
const M_END = 1490;

/** 천에 싼 띠 묶음 */
const Bundle: React.FC = () => (
  <g>
    <path d={roughRect(-70, -85, 140, 170, 26, 's9b', 1.6)} fill={C.kraftLight} />
    <path d={roughRect(-70, -85, 140, 60, 26, 's9b2', 1.6)} fill={C.kraft} />
    <Stroke d="M-70 10 L70 14" color={C.brassDark} w={9} />
    <Stroke d="M-8 -90 C-30 -120 -50 -100 -34 -86 M8 -90 C30 -120 50 -100 34 -86" color={C.brassDark} w={7} />
  </g>
);

/** 천에 싼 길쭉한 것: 한쪽 끝에서 펜 꼭지가 삐져나온다 */
const PenWrap: React.FC = () => {
  const L = 330;
  const top = -L / 2 + 140;
  return (
    <g>
      <Pen len={L} angle={0} seed="s9pen" />
      <path d={roughRect(-46, top, 92, L - 130, 18, 's9w', 1.6)} fill={C.paper} />
      <path d={roughRect(-46, top, 92, 34, 14, 's9w2', 1.2)} fill={C.grayLight} />
      <Stroke d={`M-46 ${top + 70} L46 ${top + 74}`} color={C.brassDark} w={9} />
    </g>
  );
};

export const Scene09: React.FC = () => {
  const {t, idx} = useT();
  const wx = kf(t, [[38.7, -140], [39.6, W_END]], ease.o);
  const mx = kf(t, [[38.7, 2060], [39.6, M_END]], ease.o);
  const walking = t < 39.6;
  const gait = walking ? stride(t, 38.7, 39.6, 4) : {};
  const legs = {legL: gait.legL, legR: gait.legR, bob: gait.bob};
  const pen = t >= 40.0;
  const cam = {
    x: kf(t, [[40.0, 960], [41.2, 1060]]),
    y: kf(t, [[40.0, 540], [41.2, 560]]),
    s: kf(t, [[40.0, 1.0], [41.2, 1.12]]),
  };
  // Astra: 처음엔 둘을 번갈아 보고, 끝에서 펜 꼭지를 본다
  const lookTarget: [number, number] = pen ? [M_END - 120 - AX, FY - 500 - AY] : t < 39.4 ? [-300, 100] : [300, 100];

  return (
    <Stage cam={cam}>
      <Cut x={AX} y={AY} z={2} j={1} seed="s9-astra">
        <Astra
          size={AS}
          look={lookTarget}
          lean={pen ? 0.6 : 0.2}
          lid={t < 39.5 ? 1.1 : 1.25}
          tilt={pen ? kf(t, [[40.0, 0], [40.5, 7], [41.2, 5]]) : 0}
        />
      </Cut>

      <Cut x={wx} y={FY} s={WS} z={2} j={1} seed="s9-woman">
        <Person
          uid="s9w"
          look={CAST.woman}
          armL={8}
          elbowL={12}
          armR={44}
          elbowR={-46}
          {...FACE.smile}
          turn={0.4}
          gaze={[0.8, 0]}
          blink={blinking(idx, 1)}
          {...legs}
          holdR={<g transform="scale(0.55)"><Bundle /></g>}
        />
      </Cut>
      <Cut x={mx} y={FY} s={WS} z={2} j={1} seed="s9-man">
        <Person
          uid="s9m"
          look={CAST.man}
          armR={8}
          elbowR={12}
          armL={44}
          elbowL={-46}
          {...FACE.smile}
          turn={-0.4}
          gaze={[-0.8, 0]}
          blink={blinking(idx, 3)}
          {...legs}
          holdL={<g transform="scale(0.72)"><PenWrap /></g>}
        />
      </Cut>
    </Stage>
  );
};
