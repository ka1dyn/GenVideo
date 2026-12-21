/**
 * 섹션 body3 의 장면 목록 (섹션 에이전트 소유).
 * 시간은 섹션 기준 초 (0 = 섹션 시작). 장면은 빈틈 없이 이어지게 둔다.
 */
import type {SceneDef} from '../../types';
import {Scene01} from './Scene01';
import {Scene02} from './Scene02';
import {Scene03} from './Scene03';
import {Scene04} from './Scene04';

export const SCENES: SceneDef[] = [
  {id: 'body3-01', a: 0, b: 10.3, C: Scene01},
  {id: 'body3-02', a: 10.3, b: 15.0, C: Scene02},
  {id: 'body3-03', a: 15.0, b: 24.59, C: Scene03, enter: 'slide'},
  {id: 'body3-04', a: 24.59, b: 1e9, C: Scene04},
];
