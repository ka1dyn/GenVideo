/**
 * 섹션 body4 의 장면 목록 (섹션 에이전트 소유).
 * 시간은 섹션 기준 초 (0 = 섹션 시작). 장면은 빈틈 없이 이어지게 둔다.
 */
import type {SceneDef} from '../../types';
import {Scene01} from './Scene01';
import {Scene02} from './Scene02';
import {Scene03} from './Scene03';
import {Scene04} from './Scene04';

export const SCENES: SceneDef[] = [
  {id: 'body4-01', a: 0, b: 11.2, C: Scene01},
  {id: 'body4-02', a: 11.2, b: 16.0, C: Scene02},
  {id: 'body4-03', a: 16.0, b: 23.6, C: Scene03},
  {id: 'body4-04', a: 23.6, b: 1e9, C: Scene04},
];
