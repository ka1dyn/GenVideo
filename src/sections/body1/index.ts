/**
 * 섹션 body1 의 장면 목록 (섹션 에이전트 소유).
 * 시간은 섹션 기준 초 (0 = 섹션 시작). 장면은 빈틈 없이 이어지게 둔다.
 */
import type {SceneDef} from '../../types';
import {Scene01} from './Scene01';
import {Scene02} from './Scene02';
import {Scene03} from './Scene03';
import {Scene04} from './Scene04';
import {Scene05} from './Scene05';

export const SCENES: SceneDef[] = [
  {id: 'body1-01', a: 0, b: 6.0, C: Scene01},
  {id: 'body1-02', a: 6.0, b: 13.3, C: Scene02},
  {id: 'body1-03', a: 13.3, b: 19.99, C: Scene03},
  {id: 'body1-04', a: 19.99, b: 25.25, C: Scene04},
  {id: 'body1-05', a: 25.25, b: 1e9, C: Scene05},
];
