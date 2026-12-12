/**
 * 자동 생성 파일: scripts/subs.py가 덮어쓴다. 직접 수정하지 않는다.
 * main 브랜치에서는 비어 있다 (에피소드가 없음).
 */
import type {SectionTiming, SubCue} from '../types';

/** public/ 안의 이어 붙인 내레이션 파일, 없으면 null */
export const NARRATION: string | null = null;

/** 재생 순서대로 */
export const SECTIONS: SectionTiming[] = [];

/** 섹션 id → 자막 (섹션 기준 초) */
export const SUBS: Record<string, SubCue[]> = {};
