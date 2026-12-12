/**
 * 채널 디자인 토큰 (main 소유).
 * 색은 아직 확정 전이다. 아래 C는 엔진이 쓰는 최소 임시 팔레트이며, 3~4단계에서 다시 정한다.
 */

/** 임시 팔레트 (engine/paper.tsx가 red, white를 사용) */
export const C = {
  cream: '#f1e8d6',
  paper: '#f7f2e6',
  white: '#fbf8f1',
  ink: '#1d1f25',
  night: '#08080a',
  red: '#e2432f',
  yellow: '#ffd21f',
  kraft: '#c99c63',
} as const;
export type ColorToken = keyof typeof C;

/** 종이 조각이 책상에서 떠 있는 높이 (<Cut z>) */
export const Z = {none: 0, glued: 1, resting: 2, lifted: 3, held: 4} as const;

/** 포즈마다의 흔들림 (<Cut j>) */
export const J = {locked: 0, prop: 0.3, moving: 1} as const;

/** 1080p 기준 선 두께(px) */
export const LINE = {thin: 2, outline: 3, string: 5, marker: 7, markerBold: 14, highlighter: 34} as const;

/** 화면 배치. subtitleTop 아래에는 중요한 것을 두지 않는다. */
export const LAYOUT = {w: 1920, h: 1080, subtitleTop: 860, subtitleBaseline: 1002, margin: 80} as const;

/** 화면에 쓰는 폰트 (public/fonts, engine/fonts.ts에서 로드) */
export const FONTS = {subtitle: 'Pretendard', label: 'BebasNeue', stamp: 'Anton', typewriter: 'SpecialElite'} as const;

/** 배경 종이 텍스처 (public/tex) */
export const BG = {
  cream: 'tex/paper_cream.jpg',
  kraft: 'tex/paper_kraft.jpg',
  dark: 'tex/paper_dark.jpg',
  darkWide: 'tex/paper_dark_wide.jpg',
  blueprint: 'tex/blueprint.jpg',
  sky: 'tex/paper_sky.jpg',
  cork: 'tex/cork.jpg',
} as const;

/** <Stage>가 제공하는 공용 SVG def id. 섹션 전용 id에는 섹션 접두사를 붙인다. */
export const SHARED_DEF_IDS = ['sh1', 'sh2', 'sh3', 'sh4', 'glow', 'glowS', 'halftone', 'halftoneDark', 'hazard', 'corrugate'] as const;
