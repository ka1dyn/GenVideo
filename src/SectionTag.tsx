import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cut, Defs, Tape} from './engine/paper';
import {roughRect} from './engine/rough';
import {drop, useT} from './engine/stop';
import {C, FONTS, LAYOUT} from './tokens';

/** 글자 폭 어림(em): 한글 1, 영문·숫자 0.6, 공백 0.3, 기타 0.45 */
const em = (s: string) => [...s].reduce((w, ch) => w + (ch === ' ' ? 0.3 : /[A-Za-z0-9]/.test(ch) ? 0.6 : ch.charCodeAt(0) >= 0x1100 ? 1 : 0.45), 0);

const X = 64;
const Y = 50;

/**
 * 섹션 태그 (프레임 소유, 잠금). 왼쪽 위에 번호 칩 + 소제목 종이 띠.
 * 글은 production/episode.md 섹션 표의 '태그' 칸. t0(섹션 기준 초)에 내려놓이고 섹션 끝까지 붙어 있다.
 * 장면은 LAYOUT.tag 영역을 비워 둔다.
 */
export const SectionTag: React.FC<{n: number; text: string; t0: number; seed: string}> = ({n, text, t0, seed}) => {
  const {t} = useT();
  if (!text) return null;
  const strip = drop(t, t0, 0.27, -26, 1);
  const chip = drop(t, t0 + 0.13, 0.27, -26, 2);
  const maxText = LAYOUT.tag.w - X - 90;
  const size = Math.min(36, maxText / Math.max(1, em(text)));
  const w = Math.round(em(text) * size) + 62;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={LAYOUT.w} height={LAYOUT.h} viewBox={`0 0 ${LAYOUT.w} ${LAYOUT.h}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <Defs />
        <Cut x={X + 30} y={Y + 32 + strip.dy} r={-1.2} s={strip.s} z={strip.z} o={strip.o} j={0.3} seed={seed + '-tag'}>
          <path d={roughRect(0, -29, w, 58, 4, seed + '-tag', 0.8)} fill={C.paper} />
          <text x={40} y={size * 0.36} fontFamily={FONTS.subtitle} fontWeight={800} fontSize={size} letterSpacing={-0.5} fill={C.ink}>
            {text}
          </text>
        </Cut>
        {strip.o > 0 ? <Tape x={X + 30 + w - 6} y={Y + 8 + strip.dy} w={64} h={24} r={38} seed={seed + '-tape'} /> : null}
        <Cut x={X + 16} y={Y + 32 + chip.dy} r={-5} s={chip.s} z={chip.z} o={chip.o} j={0.3} seed={seed + '-chip'}>
          <path d={roughRect(-31, -31, 62, 62, 6, seed + '-chip', 0.7)} fill={C.red} />
          <text x={0} y={17} textAnchor="middle" fontFamily={FONTS.label} fontSize={50} fill={C.white}>
            {n}
          </text>
        </Cut>
      </svg>
    </AbsoluteFill>
  );
};
