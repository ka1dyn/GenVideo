import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useT} from './engine/stop';
import {FONTS, LAYOUT} from './tokens';
import type {SubCue} from './types';

const HIGHLIGHT = '#FFD21F';

const parse = (text: string) => {
  const parts: {s: string; hl: boolean}[] = [];
  const re = /\*\*(.+?)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push({s: text.slice(last, m.index), hl: false});
    parts.push({s: m[1], hl: true});
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({s: text.slice(last), hl: false});
  return parts;
};

/**
 * 자막 (잠금). 흔들리지 않고, 애니메이션처럼 끊기지 않는 정확한 시간(ft)을 쓴다.
 * cues와 ft는 모두 섹션 기준 초.
 */
export const Subtitles: React.FC<{cues: SubCue[]}> = ({cues}) => {
  const {ft} = useT();
  const cue = cues.find((c) => ft >= c.a && ft < c.b);
  if (!cue) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg
        width={LAYOUT.w}
        height={LAYOUT.h}
        style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0px 4px 6px rgba(0,0,0,0.5))'}}
      >
        {/* 외곽선 층을 먼저, 글자 층을 위에 따로 그린다. 한 text에서 paintOrder로 그리면
            tspan(강조)마다 외곽선→글자를 따로 칠해서, 뒤 tspan의 외곽선이 앞 글자를 덮는다 (AI가 → I와 가가 붙어 보임). */}
        {(['stroke', 'fill'] as const).map((layer) => (
          <text
            key={layer}
            x={LAYOUT.w / 2}
            y={LAYOUT.subtitleBaseline}
            textAnchor="middle"
            fontFamily={FONTS.subtitle}
            fontWeight={800}
            fontSize={56}
            letterSpacing={-1}
            stroke={layer === 'stroke' ? '#111114' : 'none'}
            strokeWidth={layer === 'stroke' ? 11 : 0}
            strokeLinejoin="round"
            fill={layer === 'stroke' ? '#111114' : '#ffffff'}
          >
            {parse(cue.text).map((p, i) => (
              <tspan key={i} fill={layer === 'stroke' ? undefined : p.hl ? HIGHLIGHT : '#ffffff'}>
                {p.s}
              </tspan>
            ))}
          </text>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
