import React from 'react';
import {Cut, Stage, Tape} from '../../engine/paper';
import {ease, drop, rnd, tw, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {roughPoly, roughRect} from '../../engine/rough';
import {Head, type Look} from '../../shared/characters/Person';
import {blinking, CAST, FACE} from '../../shared/characters/presets';
import {Clip} from '../../episode/Clip';
import {LockPhone} from '../../episode/LockPhone';
import {ThumbHand} from '../../episode/ThumbHand';

/** 03 (12.3–19.09) 400만 조회와 '시작에 불과': 무대 위 영상 카드를 객석이 순식간에 채우고, 커튼이 열리며 가려진 더 큰 것이 조명 속에 놓인다. */

const HAIRS = ['cap', 'side', 'slick', 'bowl', 'bob', 'bun', 'tuft', 'pigtails', 'pony', 'spiky', 'long', 'curly', 'twinbuns'] as const;
const HAIR_C = [C.hairDark, C.hairBrown, C.ink, C.mustardDark, C.hairBrown, C.ink2];
const SKINS: [string, string][] = [
  [C.skin, C.skinShade],
  [C.skin2, C.skin2Shade],
  [C.skin, C.skinShade],
];

const lookOf = (i: number): Look => {
  const base = i % 2 ? CAST.woman : CAST.man;
  const [skin, skinShade] = SKINS[Math.floor(rnd('i3sk' + i) * SKINS.length)];
  return {
    ...base,
    hairStyle: HAIRS[Math.floor(rnd('i3hs' + i) * HAIRS.length)],
    hair: HAIR_C[Math.floor(rnd('i3hc' + i) * HAIR_C.length)],
    skin,
    skinShade,
    clip: undefined,
    glasses: rnd('i3gl' + i) < 0.18 ? 'round' : undefined,
  };
};

type Fan = {x: number; y: number; s: number; look: Look; ta: number; row: number; k: number};
const ROWS = [
  {y: 640, s: 1.2, gap: 112, off: 30},
  {y: 718, s: 1.4, gap: 128, off: 70},
  {y: 796, s: 1.6, gap: 146, off: 20},
];
const FANS: Fan[] = (() => {
  const list: Fan[] = [];
  ROWS.forEach((row, r) => {
    for (let x = -60 + row.off; x < 2000; x += row.gap) {
      list.push({x: x + (rnd('i3x' + r + x) - 0.5) * 20, y: row.y + (rnd('i3y' + r + x) - 0.5) * 12, s: row.s, look: lookOf(list.length), ta: 0, row: r, k: list.length});
    }
  });
  // 등장 순서: 앞줄부터 섞어 점점 빨라지게
  const order = list.map((f, i) => ({i, v: rnd('i3o' + i) - 0.3 * f.row})).sort((a, b) => a.v - b.v);
  order.forEach((o, rank) => {
    list[o.i].ta = 13.3 + 2.2 * Math.sqrt(rank / list.length);
  });
  return list;
})();

const CARD_W = 460;
const ROD = 175; // 커튼 봉 높이
const LEDGE = 848; // 객석 앞 가림판 윗선 (그 아래는 자막 자리라 민무늬)
const CENTER_X = 960;

/** 세로 주름이 진 커튼 한 폭. 기준: 봉에 걸린 가장자리 위쪽 모서리 (0, 0), 폭 w 가 +x 로 */
const Curtain: React.FC<{w: number; seed: string}> = ({w, seed}) => {
  const n = 8;
  const sw = w / n;
  return (
    <g>
      {Array.from({length: n}, (_, i) => (
        <path key={i} d={roughRect(i * sw, 0, sw + 4, 720, 4, seed + i, 0.8)} fill={i % 2 ? C.redDark : C.red} />
      ))}
    </g>
  );
};

export const Scene03: React.FC = () => {
  const {t, idx} = useT();

  const card = drop(t, 12.3, 0.22, -260, 2);
  // 16.5 "그런데": 커튼이 열리고, 카드는 옆으로 비키고, 가려진 큰 것이 조명 속에 놓인다
  const open = tw(t, 16.45, 17.15, 0, 1, ease.io);
  const curtainSx = 1 - 0.78 * open;
  const cardSlide = tw(t, 16.9, 17.35, 0, 1, ease.io);
  const spot = tw(t, 17.0, 17.3, 0, 1, ease.o);
  const parcel = drop(t, 17.3, 0.25, -320, 2);
  const reacted = t > 16.45;
  const push = tw(t, 17.3, 19.09, 1, 1.05, ease.io);

  return (
    <Stage bg="dark" bgRect={[-600, -300, 3200, 1800]} cam={{s: push, y: 540 + (push - 1) * 0}}>
      {/* 무대 안쪽 (커튼이 열리면 보인다) */}
      <path d={roughRect(-40, ROD, 2000, LEDGE - ROD + 40, 4, 'i3back', 0.6)} fill={C.navyDark} />
      {spot > 0 ? (
        <Cut x={CENTER_X} y={ROD} sy={spot} z={0} j={0.3} seed="i3spot">
          <path d={roughPoly([[-70, 0], [70, 0], [380, 700], [-380, 700]], 'i3cone', 1)} fill={C.yellowSoft} />
        </Cut>
      ) : null}

      {/* 가려진 큰 것: 종이로 싸서 테이프로 붙였다 */}
      {t > 17.25 ? (
        <Cut x={CENTER_X} y={420 + parcel.dy} s={parcel.s} o={parcel.o} z={parcel.z} seed="i3parcel">
          <path d={roughRect(-190, -230, 380, 460, 10, 'i3pc', 1)} fill={C.paper} />
          <Tape x={-190} y={-230} w={120} h={34} r={-35} seed="i3t1" />
          <Tape x={190} y={-230} w={120} h={34} r={35} seed="i3t2" />
          <Tape x={0} y={20} w={400} h={36} r={0} seed="i3t3" />
        </Cut>
      ) : null}

      {/* 커튼 */}
      <Cut x={0} y={ROD} sx={curtainSx} z={1} j={0.3} seed="i3cl">
        <Curtain w={CENTER_X + 6} seed="i3cl" />
      </Cut>
      <Cut x={1920} y={ROD} sx={curtainSx} z={1} j={0.3} seed="i3cr">
        <g transform="scale(-1 1)">
          <Curtain w={CENTER_X + 6} seed="i3cr" />
        </g>
      </Cut>
      <Cut x={960} y={ROD - 10} z={2} j={0.3} seed="i3rod">
        <path d={roughRect(-1000, -12, 2000, 24, 6, 'i3rod', 0.8)} fill={C.brassDark} />
      </Cut>

      {/* 올라온 영상 카드: 무대 위 */}
      <Cut x={960 - cardSlide * 430} y={360 + card.dy} s={card.s * (1 - cardSlide * 0.3)} o={card.o} z={card.z} seed="i3card">
        <Clip w={CARD_W} uid="i3card" seed="i3c">
          <g transform="translate(-40 6) scale(0.36)">
            <ThumbHand target={5} press={0} seed="i3th">
              <LockPhone cover seed="i3lp" />
            </ThumbHand>
          </g>
        </Clip>
      </Cut>

      {/* 객석: 뒷줄부터 그려 앞줄이 덮는다. 모두 위(카드)를 올려다본다 */}
      {FANS.slice()
        .sort((a, b) => a.row - b.row)
        .map((f) => {
          if (t < f.ta) return null;
          const rise = tw(t, f.ta, f.ta + 0.22, 150, 0, ease.back);
          const toCx = Math.max(-1, Math.min(1, (CENTER_X - f.x) / 800));
          const mood = reacted ? (f.k % 3 === 0 ? FACE.worried : FACE.surprised) : f.k % 3 === 0 ? FACE.happy : f.k % 3 === 1 ? FACE.smile : FACE.surprised;
          return (
            <Cut key={f.k} x={f.x} y={f.y + rise} s={f.s} r={-toCx * 8} z={1} j={0.6} seed={'i3f' + f.k}>
              <Head
                uid={'i3h' + f.k}
                look={f.look}
                {...mood}
                brow={6}
                gaze={[toCx, -1]}
                turn={toCx * 0.5}
                blink={blinking(idx, f.k)}
              />
            </Cut>
          );
        })}

      {/* 객석 앞 가림판: 자막 자리는 민무늬 */}
      <Cut x={960} y={LEDGE} z={2} j={0.3} seed="i3ledge">
        <path d={roughRect(-1000, 0, 2000, 400, 6, 'i3ledge', 0.8)} fill={C.kraftDark} />
      </Cut>
    </Stage>
  );
};
