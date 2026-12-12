/**
 * 섹션 __SID__ 의 장면 목록 (섹션 에이전트 소유).
 * 시간은 섹션 기준 초 (0 = 섹션 시작). 장면은 빈틈 없이 이어지게 둔다.
 * 템플릿 상태에서는 장면 하나가 섹션 전체를 덮는다.
 */
import type {SceneDef} from '../../types';
import {Scene01} from './Scene01';

export const SCENES: SceneDef[] = [{id: '__SID__-01', a: 0, b: 1e9, C: Scene01}];
