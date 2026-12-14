import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughRect} from '../../engine/rough';
import {drop, ease, kf, prog, tw, useT} from '../../engine/stop';
import {AiModel} from '../../episode/AiModel';
import {C, FONTS} from '../../tokens';
import {Strip} from './Strip';

/**
 * 05 (14.5-22.7): 1년 전 AI와 최신 AI의 같은 말 띠. "절반"(17.40)에 가위가 최신 쪽 띠를 반쯤에서 자른다.
 * 20.4부터 같은 장면에서 카메라가 최신 AI에게 다가가고, 잘렸던 띠가 입에서 다시 조금씩 나온다. 얼굴은 그대로 sure.
 */
const S = 0.7;
const X = 480;
const A_Y = 520; // 1년 전
const B_Y = 860; // 최신
const FULL = 1300;
const CUT_AT = 650;
const MOUTH = 300 * S;

const Tag: React.FC<{text: string; seed: string}> = ({text, seed}) => (
  <g>
    <path d={roughRect(-96, -34, 192, 68, 8, seed, 1.6)} fill={C.white} stroke={C.grayLight} strokeWidth={2} />
    <text x={0} y={16} textAnchor="middle" fontFamily={FONTS.subtitle} fontWeight={800} fontSize={44} fill={C.ink}>
      {text}
    </text>
  </g>
);

/** 고리 둘, 날 둘이 벌어졌다 오므라드는 가위. 날 끝이 아래(+y)를 향한다 */
const Scissors: React.FC<{open: number}> = ({open}) => {
  const blade = (sign: 1 | -1) => (
    <g transform={`rotate(${sign * open})`}>
      <path d="M-9,-6 L9,-6 L7,104 L0,134 L-7,104 Z" fill={sign === 1 ? C.grayLight : C.white} stroke={C.gray} strokeWidth={3} />
      <ellipse cx={0} cy={-48} rx={20} ry={30} fill="none" stroke={C.blueDeep} strokeWidth={10} />
    </g>
  );
  return (
    <g>
      {blade(1)}
      {blade(-1)}
      <circle r={6} fill={C.brassDark} stroke={C.ink2} strokeWidth={2} />
    </g>
  );
};

export const Scene05: React.FC = () => {
  const {t} = useT();
  const dB = drop(t, 14.55, 0.25, -80);
  const dA = drop(t, 15.8, 0.25, -80);
  const lenB0 = tw(t, 14.85, 15.7, 0, FULL, ease.o);
  const lenA = tw(t, 16.0, 16.7, 0, FULL, ease.o);
  const cutT = 17.4;
  const cut = t >= cutT;
  // 20.8부터 잘린 자리에서 띠가 다시 이어진다
  const regrow = tw(t, 20.8, 22.2, CUT_AT, 1500, ease.o);
  const lenB = cut ? regrow : lenB0;
  const scroll = Math.max(0, t - 14.85) * 60;
  const fall = prog(t, cutT, cutT + 0.9, ease.i);
  const mouth = (y: number) => y - MOUTH;
  // 가위
  const pivotY = B_Y - MOUTH - 90;
  const sy = t < 17.0 ? -160 : t < 17.2 ? tw(t, 17.0, 17.2, -160, pivotY, ease.o) : t < 17.6 ? pivotY : tw(t, 17.6, 17.9, pivotY, -160, ease.i);
  const open = t < 17.3 ? 30 : t < cutT + 0.05 ? tw(t, 17.3, cutT, 30, 9, ease.i) : tw(t, cutT + 0.1, 17.6, 9, 24, ease.o);
  // 카메라 (20.4~21.2): 최신 AI에게 다가가고, 1년 전 AI와 띠는 위로 걷어 낸다
  const cp = prog(t, 20.4, 21.2, ease.io);
  const cam = {x: kf(t, [[20.4, 960], [21.2, 800]], ease.io), y: kf(t, [[20.4, 540], [21.2, 650]], ease.io), s: 1 + cp * 1.0};
  const away = prog(t, 20.3, 20.9, ease.i) * 700;
  return (
    <Stage bg="kraft" cam={cam} bgRect={[-1000, -900, 4000, 3200]}>
      <Cut x={X} y={mouth(A_Y) - away} z={1} j={0.5} seed="sA">
        <Strip len={dA.o > 0 ? lenA : 0} scroll={scroll} h={72} seed="stripA" />
      </Cut>
      <Cut x={X} y={mouth(B_Y)} z={1} j={0.5} seed="sB">
        <Strip len={dB.o > 0 ? lenB : 0} scroll={scroll} h={72} seed="stripA" cut={cut && t < 20.9} />
      </Cut>
      {cut && fall < 1 && (
        <Cut x={X + CUT_AT + fall * 260} y={mouth(B_Y) + fall * fall * 700} r={fall * 40} z={3} j={0.6} seed="piece">
          <Strip len={FULL - CUT_AT} scroll={scroll - CUT_AT} h={72} seed="stripA" cut />
        </Cut>
      )}
      {dB.o > 0 && (
        <>
          <Cut x={X} y={B_Y + dB.dy} s={S * dB.s} z={dB.z} j={0} seed="aiB">
            <AiModel seed="aiB" />
          </Cut>
          {t < 20.4 && (
            <Cut x={230} y={B_Y - 70 + dB.dy} z={2} j={0.6} seed="tagB" r={-3}>
              <Tag text="최신" seed="tb" />
            </Cut>
          )}
        </>
      )}
      {dA.o > 0 && (
        <>
          <Cut x={X} y={A_Y + dA.dy - away} s={S * dA.s} z={dA.z} j={0} seed="aiA">
            <AiModel seed="aiA" />
          </Cut>
          <Cut x={230} y={A_Y - 70 + dA.dy - away} z={2} j={0.6} seed="tagA" r={3}>
            <Tag text="1년 전" seed="ta" />
          </Cut>
        </>
      )}
      {sy > -150 && (
        <Cut x={X + CUT_AT - 2} y={sy} s={1.7} z={4} j={0.6} seed="scis">
          <Scissors open={open} />
        </Cut>
      )}
    </Stage>
  );
};
