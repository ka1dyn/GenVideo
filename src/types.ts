import type React from 'react';

/**
 * 장면 하나. 시간은 모두 "섹션 기준 초"(섹션 시작 = 0).
 * 장면은 빈틈 없이 이어지게 둔다 (첫 장면 a = 0, 마지막 장면 b ≥ 섹션 길이). 배열 순서 = 쌓는 순서.
 * 섹션 사이 전환은 프레임이 한다 (섹션 처음 0.4초 동안 새 섹션 종이가 통째로 밀려 들어온다).
 */
export type SceneDef = {
  /** `<섹션>-<nn>`, 예: body1-03 */
  id: string;
  a: number;
  b: number;
  C: React.FC;
  /** 앞 장면 위로 종이를 밀어 넣으며 등장 (0.27초, 앞 장면은 그동안 아래에 그대로 깔린다) */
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
