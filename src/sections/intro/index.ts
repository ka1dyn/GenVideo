/**
 * 섹션 intro 의 장면 목록 (섹션 에이전트 소유).
 * 시간은 섹션 기준 초 (0 = 섹션 시작). 장면은 빈틈 없이 이어지게 둔다.
 */
import type {SceneDef} from '../../types';
import {Scene01} from './Scene01';
import {Scene02} from './Scene02';
import {Scene03} from './Scene03';

export const SCENES: SceneDef[] = [
  {id: 'intro-01', a: 0, b: 7.2, C: Scene01},
  {id: 'intro-02', a: 7.2, b: 12.3, C: Scene02},
  {id: 'intro-03', a: 12.3, b: 1e9, C: Scene03},
];
