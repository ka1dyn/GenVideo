import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {roughCircle, roughRect} from '../../engine/rough';
import {ease, kf, prog, tw, useT} from '../../engine/stop';
import {Person, reach, type Look} from '../../shared/characters/Person';
import {CAST, FACE, POSE} from '../../shared/characters/presets';
import {C, FONTS} from '../../tokens';
import {StripPile} from '../../episode/Shredder';

// 03 대회장: 한 줄로 앉아 조각을 맞추는 사람들 + 책상 앞을 따라 풀려 나가는 시간 띠.
// 00 = 섹션 기준 16.0초. 카메라는 천천히 오른쪽으로 훑다가 "600시간"(20.80)에 띠 머리를 따라 달린다.

const DESK_Y = 740; // 책상 윗면
const STEP_X = 430; // 사람 간격
const N = 14;
const TAPE_Y = DESK_Y + 34;
const TAPE_H = 58;
const TAPE_X0 = 320; // 띠가 처음 놓인 왼쪽 끝 (시계 옆)
const TAPE_SHORT = 1450; // 풀리기 전 띠 끝

const SHIRTS: [string, string][] = [
  [C.blue, C.blueDeep],
  [C.mustard, C.mustardDark],
  [C.green, C.slate],
  [C.red, C.redDark],
  [C.navy, C.navyDark],
  [C.kraftLight, C.kraft],
  [C.white, C.grayLight],
];
const HAIRS = [C.hairDark, C.hairBrown, C.ink2, C.hairBrown, C.hairDark];
const STYLES = ['bowl', 'bun', 'spiky', 'curly', 'slick', 'side', 'long', 'tuft', 'cap'] as const;
const OUTFITS = ['hoodie', 'vest', 'sweater', 'shirt', 'tee'] as const;

const lookOf = (i: number): Look => {
  const [top, topDark] = SHIRTS[(i * 3 + 1) % SHIRTS.length];
  return {
    ...CAST.man,
    hair: HAIRS[(i * 2) % HAIRS.length],
    hairStyle: STYLES[(i * 5 + 2) % STYLES.length],
    outfit: OUTFITS[(i * 3) % OUTFITS.length],
    top,
    topDark,
    inner: top,
    glasses: i % 4 === 1 ? 'round' : undefined,
    pants: C.ink2,
    shoes: C.ink,
  };
};

const px = (i: number) => 380 + i * STEP_X;

const Tweezers: React.FC = () => (
  <g>
    <path d="M0,0 L14,-26 L18,-24 L4,2 Z" fill={C.gray} stroke={C.ink2} strokeWidth={1.5} />
    <path d="M-2,2 L8,-28 L12,-26 L2,4 Z" fill={C.grayLight} stroke={C.ink2} strokeWidth={1.5} />
  </g>
);

export const Scene03: React.FC = () => {
  const {t, idx} = useT();
  const T0 = 16.0;

  // 카메라: 천천히 훑고(~20.6), 600시간에 띠 머리를 쫓는다
  const pull = prog(t, 20.7, 23.2, ease.io);
  const tapeEnd = TAPE_SHORT + pull * 4900;
  const camX = t < 20.7 ? kf(t, [[T0, 820], [20.7, 1250]], ease.io) : 1250 + pull * 3900;
  const camS = tw(t, 20.6, 22.4, 1.15, 0.95, ease.io);
  const camY = 565;

  const visible = (x: number) => Math.abs(x - camX) < 1300 / camS;

  const people = Array.from({length: N}, (_, i) => i);

  return (
    <Stage bg="cream" bgRect={[-400, -200, 9200, 1500]} cam={{x: camX, y: camY, s: camS}}>
      {/* 책상 */}
      <Cut x={0} y={0} z={1} j={0.2} seed="desk">
        <rect x={-600} y={DESK_Y} width={9200} height={130} fill={C.kraftLight} stroke={C.kraftDark} strokeWidth={3} />
        <rect x={-600} y={DESK_Y} width={9200} height={16} fill={C.kraft} />
      </Cut>

      {/* 사람들과 조각 */}
      {people.map((i) => {
        const x = px(i);
        if (!visible(x)) return null;
        const look = lookOf(i);
        const seedn = i * 13 + 3;
        const dip = Math.sin(t * (5 + (i % 3)) + i * 1.7);
        const SC = 1.2;
        const pileX = 96; // 사람 앞 조각 자리 (Person 기준)
        const hand = reach(look, 'R', [pileX + dip * 7, -96 + (dip > 0.4 ? -16 : 0)], 1);
        const lastOne = i === 4;
        return (
          <g key={i}>
            <Cut x={x} y={DESK_Y + 74} s={SC} z={2} j={1} seed={`p${i}`}>
              <Person
                uid={`b4-c${i}`}
                look={look}
                {...POSE.idle}
                {...hand}
                sit
                {...(lastOne ? FACE.effort : FACE.neutral)}
                eyes="open"
                gaze={[0.6, 0.9]}
                turn={0.1}
                lean={6}
                holdR={<Tweezers />}
                boil={1}
              />
            </Cut>
            {/* 책상 위 조각 더미 */}
            <g transform={`translate(${x + pileX * SC + 4},${DESK_Y + 4})`}>
              <StripPile size={120} fill={1} seed={`pile${i}`} />
            </g>
          </g>
        );
      })}

      {/* 책상 앞 면 가리개: 앉은 다리가 책상 아래로 가려지게 */}
      <Cut x={0} y={0} z={0} j={0.2} seed="deskfront">
        <rect x={-600} y={DESK_Y + 16} width={9200} height={114} fill={C.kraftLight} stroke={C.kraftDark} strokeWidth={3} />
        {Array.from({length: 40}, (_, k) => (
          <rect key={k} x={-300 + k * 380} y={DESK_Y + 16} width={10} height={114} fill={C.kraftDark} opacity={0.35} />
        ))}
      </Cut>

      {/* 시간 띠: 책상 앞 가장자리에 놓였다가 오른쪽으로 풀려 나간다 */}
      <TimeTape end={tapeEnd} />

      {/* 시계 (띠 왼쪽 끝) */}
      <Clock t={t} />

      {/* 대회 팻말 */}
      <Cut x={640} y={330} z={3} j={0.4} seed="banner">
        <path d={roughRect(-230, -62, 460, 124, 6, 'bn7')} fill={C.paper} stroke={C.ink2} strokeWidth={4} />
        <text x={0} y={22} textAnchor="middle" fontFamily={FONTS.subtitle} fontSize={62} fontWeight={900} fill={C.ink}>
          국방부 대회
        </text>
        <path d="M-190,-62 L-190,-120 M190,-62 L190,-120" stroke={C.gray} strokeWidth={5} strokeLinecap="round" />
      </Cut>
    </Stage>
  );
};

/** 눈금 있는 시간 띠 */
const TimeTape: React.FC<{end: number}> = ({end}) => {
  const len = end - TAPE_X0;
  const ticks: React.ReactNode[] = [];
  for (let x = 0; x <= len; x += 46) {
    const big = (x / 46) % 5 === 0;
    ticks.push(<line key={x} x1={TAPE_X0 + x} x2={TAPE_X0 + x} y1={TAPE_Y + (big ? 6 : 14)} y2={TAPE_Y + TAPE_H - 6} stroke={C.ink2} strokeWidth={big ? 4 : 2.5} />);
  }
  return (
    <Cut x={0} y={0} z={2} j={0.3} seed="tape">
      <rect x={TAPE_X0} y={TAPE_Y} width={len} height={TAPE_H} fill={C.yellowSoft} stroke={C.ink2} strokeWidth={3} />
      {ticks}
    </Cut>
  );
};

const Clock: React.FC<{t: number}> = ({t}) => {
  const a = t * 2.5;
  return (
    <Cut x={TAPE_X0 - 6} y={TAPE_Y + TAPE_H / 2} z={3} j={0.8} seed="clock">
      <path d={roughCircle(0, 0, 70, 'ck3')} fill={C.white} stroke={C.ink2} strokeWidth={6} />
      <line x1={0} y1={0} x2={Math.sin(a) * 38} y2={-Math.cos(a) * 38} stroke={C.red} strokeWidth={6} strokeLinecap="round" />
      <line x1={0} y1={0} x2={Math.sin(a / 12) * 26} y2={-Math.cos(a / 12) * 26} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
    </Cut>
  );
};
