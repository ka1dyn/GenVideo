import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {smoothOpen, type Pt} from '../../engine/rough';
import {ease, kf, prog, tw, useT} from '../../engine/stop';
import {ANSWER_SHEET_THREADS, AnswerSheet} from '../../episode/AnswerSheet';
import {BigHand} from '../../episode/BigHand';
import {TrustedDoc} from '../../episode/TrustedDoc';
import {C, LINE} from '../../tokens';

/**
 * ★ 07: 답변 종이의 문장마다 실이 늘어져 있다.
 * 22.7 종이 도착 / 23.3 손1이 이미 실을 집음 / 23.5~24.95 당김, 24.06 "출처를"에 문서가 이미 화면 안
 * 24.4 손2 입장 / 25.04 "더" 가볍게 딸려 옴 / 25.5 손이 놓고 나감 / 25.6~26.3 카메라가 빈 실 끝으로 / 끝까지 정지
 */
const SHEET = {x: 960, y: 270, s: 0.7};
const THREAD = C.blue;
const BOTTOM = 1180;
const DOC_I = 2;
const EMPTY_I = 3;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** 풀린 실 끝: 길이와 굽기가 제각각인 가는 가닥들 */
const FRAY = [
  'M0,0 C-6,18 -22,30 -30,58',
  'M0,0 C4,22 -2,44 8,82',
  'M0,0 C10,16 28,24 34,46',
  'M0,0 C-10,12 -34,14 -52,30',
  'M0,0 C14,8 38,6 60,16',
  'M0,0 C-2,14 12,30 4,52',
  'M0,0 C6,10 18,40 30,70',
];

const dirOf = (r: number): Pt => [-Math.sin((r * Math.PI) / 180), Math.cos((r * Math.PI) / 180)];

export const Scene07: React.FC = () => {
  const {t} = useT();

  const arrive = tw(t, 22.72, 23.0, -60, 0, ease.o);
  const u1 = prog(t, 23.5, 24.95, ease.io); // 문서 당김 (느리고 버겁게)
  const sag = u1 * 14;
  const sheetY = SHEET.y + (t < 22.72 ? -400 : arrive) + sag;
  const sheetR =
    u1 * 2.2 + (t > 24.95 ? Math.sin((t - 24.95) * 7) * 0.7 * Math.exp(-(t - 24.95) * 1.6) : 0);
  const sheetIn = t >= 22.72;

  const rad = (sheetR * Math.PI) / 180;
  const A: Pt[] = ANSWER_SHEET_THREADS.map(([x, y]) => {
    const px = x * SHEET.s;
    const py = y * SHEET.s;
    return [SHEET.x + px * Math.cos(rad) - py * Math.sin(rad), sheetY + px * Math.sin(rad) + py * Math.cos(rad)];
  });

  const sway = (i: number, y: number, a0: number, amp = 8) =>
    Math.sin(i * 1.7 + t * 1.6 + (y - a0) / 170) * amp * Math.min(1, (y - a0) / 260);
  const baseX = (i: number, y: number) => {
    const [ax, ay] = A[i];
    return ax + (i === 0 ? 1.8 : 3.4) * (ax - 960) * ((y - ay) / (BOTTOM - ay));
  };
  const hang = (i: number): Pt[] => {
    const [, ay] = A[i];
    return Array.from({length: 13}, (_, s) => {
      const y = ay + ((BOTTOM - ay) * s) / 12;
      return [baseX(i, y) + sway(i, y, ay), y] as Pt;
    });
  };

  // ---- 손1 (문서): 팽팽하게, 버겁게
  const r1 = -40;
  const P1base: Pt = [baseX(DOC_I, 480), 480];
  const arr1 = prog(t, 22.85, 23.3, ease.o);
  const trem = t > 23.5 && t < 25.1 ? Math.sin(t * 38) * 2.6 * Math.min(1, u1 * 3) : 0;
  const P1: Pt = [P1base[0] + u1 * 95 + trem, P1base[1] + u1 * 40 + trem * 0.6];
  const dir1 = dirOf(r1);
  const off1 = (1 - arr1) * 860;
  const H1: Pt = [P1[0] + dir1[0] * off1, P1[1] + dir1[1] * off1];
  const docTieY = kf(t, [[0, 1150], [23.5, 1150], [24.0, 800], [24.95, 575]], ease.lin);
  const swing = t > 24.95 ? Math.sin((t - 24.95) * 6.2) * 6 * Math.exp(-(t - 24.95) * 1.3) : 0;
  const tie: Pt = [baseX(DOC_I, docTieY) * (1 - u1) + (P1[0] + 10) * u1 + swing * 1.2, docTieY];

  const docPath = (() => {
    const [ax, ay] = A[DOC_I];
    const taut = u1;
    const up: Pt[] = Array.from({length: 7}, (_, s) => {
      const u = s / 6;
      const y = ay + (P1[1] - ay) * u;
      const x0 = baseX(DOC_I, y) * (1 - taut) + (ax + (P1[0] - ax) * u) * taut;
      return [x0 + sway(DOC_I, y, ay) * (1 - taut), y] as Pt;
    });
    const down: Pt[] = Array.from({length: 7}, (_, s) => {
      const u = (s + 1) / 7;
      const y = P1[1] + (tie[1] - P1[1]) * u;
      const x0 = P1[0] + (tie[0] - P1[0]) * u;
      return [x0 + sway(DOC_I, y, ay) * (1 - taut), y] as Pt;
    });
    return smoothOpen([...up, ...down]);
  })();

  // ---- 손2 (빈 실): 가볍게 딸려 와 늘어지고, 손은 놓고 나간다
  const r2 = 30;
  const arr2 = prog(t, 24.35, 24.9, ease.o);
  const u2 = prog(t, 25.04, 25.36, ease.back);
  const [, ay3] = A[EMPTY_I];
  const fr = [0, 0.09, (520 - ay3) / (BOTTOM - ay3), 0.32, 0.5, 0.75, 1];
  const pre: Pt[] = fr.map((f) => {
    const y = ay3 + (BOTTOM - ay3) * f;
    return [baseX(EMPTY_I, y) + sway(EMPTY_I, y, ay3), y] as Pt;
  });
  const wag = t > 25.2 ? Math.sin((t - 25.2) * 8) * 10 * Math.exp(-(t - 25.2) * 2.4) : 0;
  const fin: Pt[] = [
    A[EMPTY_I],
    [A[EMPTY_I][0] - 40, A[EMPTY_I][1] + 90],
    [690, 520],
    [560, 585],
    [470, 650],
    [415, 690 + wag * 0.4],
    [350 + wag, 725],
  ];
  const pts: Pt[] = pre.map((p, k) => [lerp(p[0], fin[k][0], u2), lerp(p[1], fin[k][1], u2)] as Pt);
  const P2 = pts[2];
  const endPt = pts[6];
  const rel = prog(t, 25.5, 26.0, ease.i);
  const dir2 = dirOf(r2);
  const off2 = (1 - arr2) * 860 + rel * 900;
  const H2: Pt = [P2[0] + dir2[0] * off2, P2[1] + dir2[1] * off2];
  const emptyPath = smoothOpen(pts);

  const th = (d: string, k: string) => (
    <Cut z={1} j={0.3} seed={k}>
      <path d={d} fill="none" stroke={THREAD} strokeWidth={LINE.string} strokeLinecap="round" />
    </Cut>
  );
  const hand = (side: 'right' | 'left', pos: Pt, r: number, part: 'back' | 'front', seed: string) => (
    <Cut x={pos[0]} y={pos[1]} z={part === 'back' ? 3 : 0} j={1} seed={seed}>
      <BigHand seed={seed} pose="pinch" part={part} side={side} r={r} sleeve={C.mustard} sleeveDark={C.mustardDark} />
    </Cut>
  );

  const cp = prog(t, 25.6, 26.3, ease.io);
  const cam = {x: lerp(960, 580, cp), y: lerp(540, 590, cp), s: lerp(1, 1.7, cp)};
  const showHand2 = arr2 > 0 && rel < 1;

  return (
    <Stage bg="cream" cam={cam} bgRect={[-1000, -600, 4000, 2800]}>
      {sheetIn && (
        <>
          <Cut x={SHEET.x} y={sheetY} r={sheetR} s={SHEET.s} z={2} j={0.6} seed="ans">
            <AnswerSheet />
          </Cut>
          {[0, 1, 4].map((i) => th(smoothOpen(hang(i)), `th${i}`))}

          {showHand2 && hand('left', H2, r2, 'back', 'h2')}
          {th(emptyPath, 'th3')}
          {showHand2 && hand('left', H2, r2, 'front', 'h2')}
          {u2 > 0.5 && (
            <Cut x={endPt[0]} y={endPt[1]} r={-15} z={1} j={0.5} seed="fray">
              {FRAY.map((d, k) => (
                <path key={k} d={d} stroke={THREAD} strokeWidth={k % 3 === 0 ? 4 : 2.5} strokeLinecap="round" fill="none" />
              ))}
            </Cut>
          )}

          {arr1 > 0 && hand('right', H1, r1, 'back', 'h1')}
          {th(docPath, 'th2')}
          {docTieY < 1100 && (
            <Cut x={tie[0]} y={tie[1]} r={swing} s={0.85} z={3} j={0.6} seed="doc">
              <g transform="translate(0 306)">
                <TrustedDoc state="hung" seed="doc" />
              </g>
            </Cut>
          )}
          {arr1 > 0 && hand('right', H1, r1, 'front', 'h1')}
        </>
      )}
    </Stage>
  );
};
