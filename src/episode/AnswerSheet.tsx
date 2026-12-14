import React from 'react';
import {roughCircle, roughPoly, roughRect, type Pt} from '../engine/rough';
import {C} from '../tokens';

/** AnswerSheet 크기(px). 꼬리는 왼쪽으로 tail만큼 더 나간다. 왼쪽 끝 x = -w/2 - tail */
export const ANSWER_SHEET_SIZE = {w: 480, h: 640, tail: 46} as const;

const {w: W, h: H, tail: TAIL} = ANSWER_SHEET_SIZE;
/** 뒤판이 흰 종이 둘레로 보이는 폭 */
const RIM = 10;

// ---- 글줄 ----
const X0 = -184;
const X1 = 184;
const LINE_H = 13;
const LINE_STEP = 28;
const WORD_GAP = 10;
const TOP = -264;
const PITCH = 115;
const DOT = 8;

/** 문장마다 세 줄의 낱말 비율과 마침표 x. 마침표 x는 실끼리 겹치지 않게 75px씩 벌렸다 */
const SENTENCES: {lines: number[][]; dot: number}[] = [
  {lines: [[5, 9, 4, 8, 6], [8, 5, 10, 6], [7, 4, 9, 6]], dot: 96},
  {lines: [[8, 4, 7, 10], [6, 9, 4, 5, 7], [5, 8]], dot: -54},
  {lines: [[4, 10, 6, 8], [9, 5, 7, 4, 6], [6, 9, 5, 8]], dot: 171},
  {lines: [[10, 5, 8, 6], [5, 8, 4, 9, 5], [7]], dot: -129},
  {lines: [[6, 9, 4, 7, 5], [9, 6, 10, 5], [8, 4, 7]], dot: 21},
];

/**
 * AnswerSheet에서 문장마다 실을 맬 자리 [x, y] 5개. 마침표 중심이고 AnswerSheet 기준 좌표다.
 * 순서는 위 문장부터: [96, -201], [-54, -86], [171, 29], [-129, 144], [21, 259].
 */
export const ANSWER_SHEET_THREADS: readonly Pt[] = SENTENCES.map(({dot}, i) => [dot, Math.round(TOP + PITCH * i + LINE_STEP * 2 + LINE_H / 2)]);

/** 왼쪽 위에 꼬리가 달린 둥근 종이의 윤곽. inset만큼 안으로 줄인다 */
const outline = (inset: number): Pt[] => {
  const x = W / 2 - inset;
  const y = H / 2 - inset;
  const rad = 40 - inset;
  const corner = (cx: number, cy: number, a0: number): Pt[] =>
    [0, 1, 2, 3, 4, 5].map((k) => {
      const a = ((a0 + k * 18) * Math.PI) / 180;
      return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad];
    });
  const ty = -H / 2 + 62;
  return [
    ...corner(-x + rad, -y + rad, 180),
    ...corner(x - rad, -y + rad, 270),
    ...corner(x - rad, y - rad, 0),
    ...corner(-x + rad, y - rad, 90),
    [-x, ty + 76 - inset * 1.1],
    [-W / 2 - TAIL + inset * 2.2, ty + inset * 0.5],
    [-x, ty + inset * 0.2],
  ];
};

/** 낱말 조각 한 줄: x0에서 x1까지 비율대로 채운다 */
const words = (ratios: number[], x0: number, x1: number, y: number, seed: string) => {
  const unit = (x1 - x0 - WORD_GAP * (ratios.length - 1)) / ratios.reduce((a, b) => a + b, 0);
  let x = x0;
  return ratios
    .map((r, i) => {
      const d = roughRect(x, y, r * unit, LINE_H, 4, `${seed}w${i}`, 0.5);
      x += r * unit + WORD_GAP;
      return d;
    })
    .join('');
};

/**
 * AI 챗봇이 써 준 답변 종이 한 장 (정면). 말풍선 꼬리가 달린 흰 종이에 문장 다섯 개가 반듯하게 적혀 있다.
 * 기준점: 종이 한가운데 (0, 0). 폭 480(x -240..240), 높이 640(y -320..320), 꼬리는 왼쪽 위로 x -286까지.
 * 크기는 장면이 Cut의 s로 바꾼다. 손에 들린 높이 220은 s = 0.34.
 * 실을 맬 자리: ANSWER_SHEET_THREADS (같은 파일에서 import). 문장마다 마침표 하나, 위에서부터
 * [96, -201], [-54, -86], [171, 29], [-129, 144], [21, 259]. x가 75씩 벌어져 있어 곧게 늘어뜨린 실은 서로 겹치지 않고, 종이 아래 끝은 y 320이다.
 */
export const AnswerSheet: React.FC<{
  /** 오린 가장자리의 모양을 정하는 고정 문자열. 여러 장이면 다르게 */
  seed?: string;
}> = ({seed = 'answer'}) => (
  <g>
    <path d={roughPoly(outline(0), seed + 'back', 1, 40)} fill={C.blue} />
    <path d={roughPoly(outline(RIM), seed + 'sheet', 1, 40)} fill={C.white} filter="url(#sh1)" />
    {SENTENCES.map(({lines, dot}, i) => {
      const s = `${seed}s${i}`;
      const rows = lines.map((l, k) => words(l, X0, k < 2 ? X1 : dot - DOT - 7, TOP + PITCH * i + LINE_STEP * k, `${s}l${k}`));
      return <path key={i} fill={C.slate} d={rows.join('') + roughCircle(...ANSWER_SHEET_THREADS[i], DOT, s + 'dot', 0.4)} />;
    })}
  </g>
);
