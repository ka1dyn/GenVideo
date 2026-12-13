import {createContext, useContext} from 'react';
import {BASE_BG, type BgName} from '../tokens';

/** 지금 그리는 섹션의 정보. 프레임(Video.tsx)이 넣어 준다. */
export type SectionInfo = {
  id: string;
  /** 섹션 기본 배경 (episode.md 섹션 표) */
  bg: BgName;
  /** 왼쪽 위 태그 글 (비어 있으면 태그 없음) */
  tag: string;
  /** 태그 번호 (태그가 있는 섹션만 1부터) */
  n: number;
  /** 섹션 길이(초) */
  dur: number;
};

/** 프레임이 섹션마다 넣어 준다 */
export const SectionCtx = createContext<SectionInfo>({id: '', bg: BASE_BG, tag: '', n: 0, dur: 0});
/** 지금 섹션의 id, 기본 배경, 태그, 길이 */
export const useSection = () => useContext(SectionCtx);
