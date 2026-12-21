import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {ease, kf, tw, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {Person, reach, type Look} from '../../shared/characters/Person';
import {blinking, CAST, FACE, POSE} from '../../shared/characters/presets';
import {LockPhone} from '../../episode/LockPhone';
import {CoverHand} from '../../episode/ThumbHand';

/** 01 (0–7.2) 습관: 폰 잠금을 풀 때 남의 시선이 기웃거리고, 손으로 감싸면 물러난다. */

const ME = CAST.man;
// 기웃거리는 남들: 같은 그림체에 머리와 옷만 바꾼 두 사람
const PEEK_L: Look = {...ME, hairStyle: 'bun', hair: C.hairBrown, skin: C.skin2, skinShade: C.skin2Shade, top: C.mustard, topDark: C.mustardDark, pants: C.denim, shoes: C.ink2};
const PEEK_R: Look = {...CAST.woman, hairStyle: 'curly', hair: C.ink, skin: C.skin, skinShade: C.skinShade, top: C.blue, topDark: C.blueDeep, stripes: undefined, clip: undefined, bottom: 'pants', pants: C.navy};

const S = 2.9; // '나'의 배율
const FEET: [number, number] = [900, 1200];
const PHONE_LOCAL: [number, number] = [34, -164]; // 폰을 쥔 손 (Person 기준)
const phoneScreen = (): [number, number] => [FEET[0] + PHONE_LOCAL[0] * S, FEET[1] + PHONE_LOCAL[1] * S];

export const Scene01: React.FC = () => {
  const {t, idx} = useT();
  const [px, py] = phoneScreen();

  // 내 왼손이 폰을 덮으러 온다 (4.0 "손으로"에 닿는다). Person 기준 좌표
  const cover = tw(t, 3.5, 4.0, 0, 1, ease.o);
  const handAt: [number, number] = [-50 + (PHONE_LOCAL[0] + 50 + 2) * cover, -96 + (PHONE_LOCAL[1] + 96 + 4) * cover];
  const handR = 8 + 20 * cover;

  // 폰 숫자 입력 중
  const filled = Math.round(kf(t, [[1.9, 0], [2.2, 1], [2.55, 2], [2.9, 3], [3.2, 4], [3.5, 5], [3.8, 6]], ease.lin));

  // 남의 눈: 들어왔다가 가림에 머쓱해져 물러난다
  const inL = tw(t, 0.95, 1.4, -230, 80, ease.o);
  const outL = tw(t, 4.55, 5.25, 0, -300, ease.i);
  const inR = tw(t, 1.45, 1.9, 2150, 1830, ease.o);
  const outR = tw(t, 4.7, 5.4, 0, 330, ease.i);
  const rebuffed = t > 4.3;
  const shy = t > 4.3 ? FACE.awkward : FACE.neutral;

  // 나: 처음엔 폰만 보다가, 가린 뒤 시청자를 본다
  const lookViewer = t > 5.35;
  const meFace = lookViewer ? FACE.smug : t > 3.8 ? FACE.serious : FACE.neutral;
  const meGaze: [number, number] = lookViewer ? [0, 0] : [0.15, 0.9];

  const armL = reach(ME, 'L', handAt, 1);

  return (
    <Stage>
      {/* 기웃 왼쪽 */}
      <Cut x={inL + outL} y={1200} s={2.6} z={2} seed="pkl">
        <Person
          uid="i1-pl"
          look={PEEK_L}
          {...POSE.idle}
          {...(rebuffed ? FACE.blank : FACE.neutral)}
          eyes={rebuffed ? 'blank' : 'wide'}
          mouth="flat"
          gaze={[0.9, -0.1]}
          lean={rebuffed ? -4 : 11}
          turn={0.9}
          blink={blinking(idx, 2)}
        />
      </Cut>
      {/* 기웃 오른쪽 */}
      <Cut x={inR + outR} y={1200} s={2.6} z={2} seed="pkr">
        <Person
          uid="i1-pr"
          look={PEEK_R}
          {...POSE.idle}
          {...(rebuffed ? shy : FACE.neutral)}
          eyes="open"
          gaze={[-0.9, -0.1]}
          lean={rebuffed ? 4 : -11}
          turn={-0.9}
          blink={blinking(idx, 3)}
        />
      </Cut>

      {/* 나 */}
      <Cut x={FEET[0]} y={FEET[1]} s={S} z={2} seed="me">
        <Person
          uid="i1-me"
          look={ME}
          {...POSE.idle}
          {...reach(ME, 'R', PHONE_LOCAL, 1)}
          {...(t > 3.4 ? armL : {})}
          {...meFace}
          headTilt={lookViewer ? tw(t, 5.35, 6.0, 0, 7, ease.o) : 0}
          gaze={meGaze}
          blink={blinking(idx, 1)}
          holdR={
            <g transform={`scale(0.13) rotate(-4)`}>
              <LockPhone filled={filled} seed="i1p" />
            </g>
          }
        />
        {/* 내 손: 손목에서 잘라 내 팔 끝에 붙인다 */}
        {t > 3.4 ? (
          <g transform={`translate(${handAt[0]} ${handAt[1]}) rotate(${handR}) scale(0.135)`}>
            <clipPath id="i1-hclip">
              <rect x={-200} y={-420} width={400} height={590} />
            </clipPath>
            <g clipPath="url(#i1-hclip)">
              <CoverHand seed="i1ch" />
            </g>
          </g>
        ) : null}
      </Cut>
    </Stage>
  );
};
