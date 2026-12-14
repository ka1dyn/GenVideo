import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {drop, kf, on, tw, useT, ease} from '../../engine/stop';
import {C} from '../../tokens';
import {Head} from '../../shared/characters/Person';
import {BigHand} from '../../episode/BigHand';
import {CASE_FILE, CaseFile, caseFileEdge} from '../../episode/CaseFile';
import {LAWYER} from './lawyer';

/** ★ 판사의 눈. 판례 6건이 줄지어 놓였다가 쌓이고, 하나씩 들추면 구멍이 통로로 겹쳐 끝의 변호사가 보인다. */
const N = 6;
const CX = 960;
const CY = 440;
const S1 = 1.5;
const RATIO = 0.82;
const sOf = (i: number) => S1 * Math.pow(RATIO, i);
/** 줄 세운 자리 */
const ROW_S = 0.66;
const rowX = (i: number) => 175 + i * 314;
const ROW_Y = 470;
const drop0 = (i: number) => 21.95 + i * 0.18;
const open0 = (i: number) => (i === 0 ? 24.7 : 25.2 + (i - 1) * 0.2);
const OPEN_DUR = 0.2;

export const Scene08: React.FC = () => {
  const {t} = useT();
  const gather = (i: number) => tw(t, 23.65 + i * 0.05, 24.35 + i * 0.05, 0, 1, ease.io);
  const pos = (i: number) => {
    const g = gather(i);
    return {
      x: rowX(i) + (CX - rowX(i)) * g,
      y: ROW_Y + (CY - ROW_Y) * g,
      s: ROW_S + (sOf(i) - ROW_S) * g,
    };
  };
  const openOf = (i: number) => tw(t, open0(i), open0(i) + OPEN_DUR, 0, 1, ease.io);

  // 카메라: 변호사 쪽으로 밀고 들어간다
  const push = tw(t, 26.35, 27.05, 0, 1, ease.io);
  const cam = {x: CX, y: CY, s: 1 + 2.6 * push};

  // 손: 지금 넘기는 서류의 표지 가장자리
  const cur = 0;
  const handIn = tw(t, 24.35, 24.7, 0, 1, ease.o);
  const handOut = tw(t, 24.95, 25.3, 0, 1, ease.i);
  const handActive = t > 24.3 && t < 25.35;

  const gazeUp = tw(t, 26.3, 26.55, 0.9, 0, ease.o);
  const startled = t > 26.45 && t < 27.35;
  const sheepish = t >= 27.35;
  const pop2 = tw(t, 27.35, 27.9, 0, 10, ease.o);

  const files = [];
  for (let i = N - 1; i >= 0; i--) {
    const p = pos(i);
    const o = openOf(i);
    const d = drop(t, drop0(i), 0.27, -50, 2);
    const shown = t >= drop0(i) - 0.05;
    if (!shown) continue;
    const cutBase = {x: p.x, y: p.y + d.dy, s: p.s * d.s, z: 2, j: 0.6, seed: `case${i}`};
    files.push(
      <g key={i} opacity={d.o}>
        <Cut {...cutBase}>
          <CaseFile part="base" open={o} seed={`case${i}`} />
        </Cut>
        {handActive && cur === i ? (
          <HandPair
            i={i}
            p={p}
            o={o}
            enter={handIn}
            exit={handOut}
            cutBase={cutBase}
          />
        ) : (
          <Cut {...cutBase} z={0}>
            <CaseFile part="cover" open={o} seed={`case${i}`} />
          </Cut>
        )}
      </g>,
    );
  }

  return (
    <Stage bg="none" bgRect={[-900, -500, 3800, 2200]} cam={cam}>
      <Bench />
      {/* 통로 끝: 먼 방과 변호사 (서류가 모여 가려진 뒤부터) */}
      {t > 24.3 && (<>
      <Cut x={CX} y={CY} z={0} j={0.3} seed="far">
        <rect x={-110} y={-110} width={220} height={220} fill={C.kraftLight} />
        <rect x={-110} y={50} width={220} height={60} fill={C.kraftDark} />
      </Cut>
      <Cut x={CX} y={CY + 4} s={0.6} z={1} j={0.6} seed="lawyer">
        <path d="M-95,150 Q-90,70 -45,62 L45,62 Q90,70 95,150 Z" fill={LAWYER.top} />
        <path d="M-30,62 L0,110 L30,62 Z" fill={C.white} />
        <path d="M-6,76 L6,76 L9,128 L0,140 L-9,128 Z" fill={C.navyDark} />
        <Head
          uid="intro-lawyer08"
          look={LAWYER}
          eyes={startled ? 'wide' : 'open'}
          mouth={startled ? 'o' : sheepish ? 'wavy' : 'flat'}
          brow={startled ? 7 : sheepish ? 3 : 0}
          browTilt={sheepish ? 16 : startled ? 8 : 0}
          gaze={[0, gazeUp]}
          blush={sheepish ? 0.95 : 0.3}
        />
      </Cut>
      {sheepish && (
        <Cut x={CX + 34} y={CY - 26 + 3 * pop2} s={0.5} z={2} j={0.8} seed="sweat">
          <path d="M0,-22 Q14,0 12,10 Q10,22 0,22 Q-10,22 -12,10 Q-14,0 0,-22 Z" fill={C.blueLight} stroke={C.blueDeep} strokeWidth={2} />
        </Cut>
      )}
      </>)}
      {files}
    </Stage>
  );
};

const HandPair: React.FC<{
  i: number;
  p: {x: number; y: number; s: number};
  o: number;
  enter: number;
  exit: number;
  cutBase: {x: number; y: number; s: number; z: number; j: number; seed: string};
}> = ({i, p, o, enter, exit, cutBase}) => {
  const e = caseFileEdge(o);
  const hx = p.x + (e.x - 30) * p.s;
  const hy = p.y + 200 * p.s;
  // 팔 방향(오른쪽 아래)으로 들어오고 나간다. 팔은 늘 화면 밖까지 이어진다
  const ARM = 65;
  const dx = Math.sin((ARM * Math.PI) / 180);
  const dy = Math.cos((ARM * Math.PI) / 180);
  const away = (1 - enter + exit) * 650;
  const x = hx + dx * away;
  const yy = hy + dy * away;
  const hand = {seed: `hand${i}`, pose: 'grip' as const, r: -ARM, sleeve: C.ink2, sleeveDark: C.ink};
  return (
    <g>
      <Cut x={x} y={yy} z={3} j={0} seed={`hand${i}`}>
        <BigHand {...hand} part="back" />
      </Cut>
      <Cut {...cutBase} z={0}>
        <CaseFile part="cover" open={o} seed={`case${i}`} />
      </Cut>
      <Cut x={x} y={yy} z={0} j={0} seed={`hand${i}`}>
        <BigHand {...hand} part="front" />
      </Cut>
    </g>
  );
};

/** 판사석: 나무 법대 위, 작은 나무망치와 받침. 글자 없이 판사가 앉은 자리라는 것만 전한다. */
const Bench: React.FC = () => (
  <g>
    <rect x={-900} y={-500} width={3800} height={2200} fill={C.kraftDark} />
    {[120, 300, 480, 660, 840, 1020].map((y, i) => (
      <path key={y} d={`M-900,${y} Q300,${y + 6 - i} 1000,${y - 3} T2900,${y + 2}`} fill="none" stroke={C.shoeBrown} strokeWidth={3} opacity={0.5} />
    ))}
    <Cut x={300} y={790} z={1} j={0.3} seed="blk">
      <rect x={-80} y={-14} width={160} height={34} rx={6} fill={C.shoeBrown} />
      <rect x={-60} y={-30} width={120} height={20} rx={5} fill={C.kraft} />
    </Cut>
    <Cut x={330} y={712} r={-28} z={2} j={0.5} seed="gav">
      <rect x={-8} y={-10} width={16} height={110} rx={6} fill={C.kraft} />
      <rect x={-52} y={-52} width={104} height={50} rx={10} fill={C.shoeBrown} />
      <rect x={-52} y={-40} width={104} height={8} fill={C.brass} />
    </Cut>
  </g>
);
