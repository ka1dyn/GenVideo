import React from 'react';
import {Cut, Stage, Stroke, Tape} from '../../engine/paper';
import {roughRect} from '../../engine/rough';
import {ease, kf, on, pop, prog, tw, useT} from '../../engine/stop';
import {C, FONTS} from '../../tokens';
import {Clip} from '../../episode/Clip';
import {PenHand} from '../../episode/PenHand';
import {HELLO, HELLO_W, Hello, helloX} from './Hello';
import {BEAT, BEAT0, CLIP, HS, TIP_Y, X0, dipAt, leanAt, penAt, tipX} from './pen';

// 04 ★ (24.59–끝): AI가 받은 영상에는 손과 펜 윗부분뿐. 그 박자로 글자를 읽어 내고, 카메라가 틀 아래로 내려가 숨은 종이를 보여 준다.

const NOTE = {x: 960, y: 315, w: 1080, h: 300};
const NOTE_BASE = NOTE.y + 95; // 쪽지 글자 baseline
const NOTE_X0 = NOTE.x - HELLO_W / 2;

const T_REVEAL = 32.4;

export const Scene04: React.FC = () => {
  const {t} = useT();
  const cam = {
    x: 960,
    y: tw(t, T_REVEAL, T_REVEAL + 1.0, 500, 775, ease.io),
    s: tw(t, T_REVEAL, T_REVEAL + 1.0, 1, 0.74, ease.io),
  };
  // 종이의 글자와 펜 끝은 자막 띠(화면 y 860) 위로 올라온 뒤에야 나타난다
  const inkOn = 540 + (TIP_Y + 14 - cam.y) * cam.s <= 846;

  const dip = dipAt(t);
  const lean = leanAt(t);
  const tx = tipX(t);

  // 펜 윗부분이 지나간 자취 (최근 0.8초)
  const trail: string[] = [];
  if (t > 26.0 && t < 29.0) {
    for (let k = 12; k >= 0; k--) {
      const tt = t - k * 0.065;
      const top = penAt(dipAt(tt), leanAt(tt)).top;
      trail.push(`${(tipX(tt) - CLIP.x + top[0] * HS).toFixed(1)} ${(TIP_Y - CLIP.y + top[1] * HS - 24).toFixed(1)}`);
    }
  }

  const letterAi = (i: number) => {
    const b = BEAT0 + i * BEAT;
    return prog(t, b - 0.12, b + 0.1, ease.o);
  };
  const letterPaper = (i: number) => prog(tx, X0 + helloX(i), X0 + helloX(i) + HELLO[i].adv);

  return (
    <Stage bg="kraft" bgRect={[-900, -500, 3800, 2600]} cam={cam}>
      {/* 숨은 종이와 그 위에서 쓰는 손: 영상 틀 아래에 놓여 있고 틀이 위를 가린다 */}
      {on(t, T_REVEAL - 0.15) && (
        <g>
          <Cut x={960} y={TIP_Y - 20 + (1 - prog(t, T_REVEAL - 0.15, T_REVEAL + 0.2, ease.o)) * 90} r={0.8} z={1} j={0.5} seed="b3paper">
            <path d={roughRect(-520, -190, 1040, 380, 6, 'b3pp', 1.2)} fill={C.white} />
          </Cut>
          {inkOn && (
            <g transform={`translate(${X0} ${TIP_Y})`}>
              <Hello letterP={letterPaper} />
            </g>
          )}
          {inkOn && (
            <Cut x={tx} y={TIP_Y} s={HS} z={2} j={0.6} seed="b3hand2">
              <PenHand dip={dip} lean={lean} seed="b3ph2" />
            </Cut>
          )}
        </g>
      )}

      {/* AI가 받은 영상: 창 안에는 손과 펜 윗부분만 */}
      <Cut x={CLIP.x} y={CLIP.y} z={2} j={0.4} seed="b3clipc">
        <Clip w={CLIP.w} ratio={CLIP.ratio} uid="b3clip" back={C.kraftDark}>
          <Cut x={tx - CLIP.x} y={TIP_Y - CLIP.y} s={HS} z={0} j={0.6} seed="b3hand1">
            <PenHand dip={dip} lean={lean} seed="b3ph1" />
          </Cut>
          {trail.length > 1 && <path d={'M ' + trail.join(' L ')} fill="none" stroke={C.red} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
        </Clip>
      </Cut>

      {/* AI가 읽어 낸 글자: 영상 위에 붙은 쪽지 */}
      {on(t, 28.85) && (
        <Cut x={NOTE.x} y={NOTE.y + (1 - prog(t, 28.85, 29.1, ease.o)) * -60} r={-1.2} z={prog(t, 28.85, 29.1) < 1 ? 4 : 3} j={0.5} seed="b3note">
          <path d={roughRect(-NOTE.w / 2, -NOTE.h / 2, NOTE.w, NOTE.h, 6, 'b3np', 1.2)} fill={C.yellowSoft} />
          <g transform={`translate(${NOTE_X0 - NOTE.x} ${NOTE_BASE - NOTE.y})`}>
            <Hello letterP={letterAi} />
            {/* 대문자와 소문자 높이 안내선 */}
            <Stroke d={`M -30 -160 L ${HELLO_W + 20} -160`} color={C.red} w={4} p={prog(t, 31.45, 31.8, ease.o)} dash="14 12" />
            <Stroke d={`M -30 -74 L ${HELLO_W + 20} -74`} color={C.red} w={4} p={prog(t, 31.6, 31.95, ease.o)} dash="14 12" />
          </g>
        </Cut>
      )}

      {/* 둘이 함께 보일 때의 꼬리표 */}
      {on(t, T_REVEAL + 1.0) && (
        <>
          <Cut x={700} y={NOTE.y - NOTE.h / 2 - 4} r={-2} s={pop(t, T_REVEAL + 1.0)} z={3} j={0.5} seed="b3tab1">
            <rect x={-250} y={-38} width={500} height={76} rx={6} fill={C.ink} />
            <text y={19} textAnchor="middle" fontFamily={FONTS.subtitle} fontWeight={800} fontSize={52} fill={C.white}>
              AI가 읽은 글자
            </text>
          </Cut>
          <Cut x={700} y={TIP_Y + 100} r={1.5} s={pop(t, T_REVEAL + 1.3)} z={3} j={0.5} seed="b3tab2">
            <rect x={-190} y={-38} width={380} height={76} rx={6} fill={C.ink} />
            <text y={19} textAnchor="middle" fontFamily={FONTS.subtitle} fontWeight={800} fontSize={52} fill={C.white}>
              실제 종이
            </text>
          </Cut>
        </>
      )}
    </Stage>
  );
};
