/**
 * 채널 디자인 토큰 (main 소유).
 * 3-A 테스트용 팔레트다. 4단계에서 실제 영상을 만들어 보고 다시 정한다.
 * 장면·소품·캐릭터의 색은 모두 여기서 가져온다 (hex를 직접 쓰지 않는다).
 */
export const C = {
  // 종이와 바탕
  cream: '#f1e8d6',
  paper: '#f7f2e6',
  white: '#fbf8f1',
  kraft: '#c99c63',
  kraftLight: '#e2c597',
  kraftDark: '#9c7242',
  // 잉크와 회색
  ink: '#1d1f25',
  ink2: '#3a3e48',
  grayDark: '#5f636c',
  gray: '#9a9ca2',
  grayLight: '#cfcdc6',
  night: '#08080a',
  // 강조색. 역할: 빨강 = 경고·주석, 노랑 = 강조·빛, 파랑 = 기술·차분, 초록 = 승인·자연
  red: '#e2432f',
  redDark: '#b2321f',
  orange: '#ee8a35',
  yellow: '#ffd21f',
  yellowSoft: '#f6de86',
  blue: '#2f6fb5',
  blueLight: '#9fc4e4',
  blueDeep: '#1f3c66',
  green: '#4c9a57',
  greenLight: '#a8cf8e',
  teal: '#2a9188',
  brass: '#c9a23a',
  brassDark: '#8a6a1c',
  // 사람 (캐릭터 전용)
  skin: '#f3cba8',
  skinShade: '#e0aa86',
  skin2: '#c98d64',
  skin2Shade: '#a97250',
  blush: '#ee8e78',
  hairDark: '#29211f',
  hairBrown: '#5b3626',
  navy: '#2b3a5a',
  navyDark: '#1f2a42',
  mustard: '#dfa43a',
  mustardDark: '#b98326',
  slate: '#4a4e58',
  denim: '#34466b',
  shoeBrown: '#5a3a27',
  shoeRed: '#86332c',
} as const;
export type ColorToken = keyof typeof C;

/** 종이 조각이 책상에서 떠 있는 높이 (<Cut z>) */
export const Z = {none: 0, glued: 1, resting: 2, lifted: 3, held: 4} as const;

/** 포즈마다의 흔들림 (<Cut j>) */
export const J = {locked: 0, prop: 0.3, moving: 1} as const;

/** 1080p 기준 선 두께(px) */
export const LINE = {thin: 2, outline: 3, string: 5, marker: 7, markerBold: 14, highlighter: 34} as const;

/**
 * 화면 배치.
 * - subtitleTop 아래(자막 띠)에는 중요한 것을 두지 않는다.
 * - tag 영역(왼쪽 위)은 섹션 태그 자리라 비워 둔다.
 */
export const LAYOUT = {
  w: 1920,
  h: 1080,
  subtitleTop: 860,
  subtitleBaseline: 1002,
  margin: 80,
  tag: {x: 0, y: 0, w: 720, h: 150},
} as const;

/** 화면에 쓰는 폰트 (public/fonts, engine/fonts.ts에서 로드) */
export const FONTS = {subtitle: 'Pretendard', label: 'BebasNeue', stamp: 'Anton', typewriter: 'SpecialElite'} as const;

/**
 * 배경 종이 (public/tex). 이 목록 밖의 배경은 쓰지 않는다.
 * 섹션이 아니라 장면이 고른다: <Stage bg="...">. 생략하면 BASE_BG. 설명은 생김새일 뿐 쓰임새를 정하지 않는다 (docs/style.md '배경').
 */
export const BG = {
  /** 크림색 종이 (채널 기본) */
  cream: 'tex/paper_cream.jpg',
  /** 갈색 크라프트지 */
  kraft: 'tex/paper_kraft.jpg',
  /** 하늘색 종이 */
  sky: 'tex/paper_sky.jpg',
  /** 코르크판 */
  cork: 'tex/cork.jpg',
  /** 파란 모눈 설계도 */
  blueprint: 'tex/blueprint.jpg',
  /** 어두운 종이 */
  dark: 'tex/paper_dark.jpg',
  /** dark를 가로로 넓게 (카메라 이동용) */
  darkWide: 'tex/paper_dark_wide.jpg',
} as const;
export type BgName = keyof typeof BG;

/** 채널 기본 배경 (<Stage>에서 bg를 생략하면 이것) */
export const BASE_BG: BgName = 'cream';

/** <Stage>가 제공하는 공용 SVG def id. 섹션 전용 id에는 섹션 접두사를 붙인다. */
export const SHARED_DEF_IDS = ['sh1', 'sh2', 'sh3', 'sh4', 'glow', 'glowS', 'halftone', 'halftoneDark', 'hazard', 'corrugate'] as const;
