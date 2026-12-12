import type React from 'react';

/**
 * 장면 하나. 시간은 모두 "섹션 기준 초"(섹션 시작 = 0).
 * a가 음수이면 앞 섹션 끝과 겹쳐서 시작한다(예: 밀어 넣기 전환).
 */
export type SceneDef = {
  /** `<섹션>-<nn>`, 예: body1-03 */
  id: string;
  a: number;
  b: number;
  C: React.FC;
  /** 앞 장면 위로 종이를 밀어 넣으며 등장 (0.27초) */
  enter?: 'slide';
};

/** 자막 한 줄. 시간은 섹션 기준 초. `**강조**`는 노란색. */
export type SubCue = {a: number; b: number; text: string};

/** 섹션의 위치. scripts/subs.py가 섹션 wav를 이어 붙이며 계산한다. */
export type SectionTiming = {
  id: string;
  /** 영상 전체에서 섹션이 시작하는 초 */
  a: number;
  /** 섹션 길이(초). 다음 섹션 시작까지의 간격 포함 */
  dur: number;
};
