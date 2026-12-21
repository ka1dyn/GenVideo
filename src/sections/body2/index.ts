/**
 * 섹션 body2 의 장면 목록 (섹션 에이전트 소유).
 * 시간은 섹션 기준 초 (0 = 섹션 시작). 장면은 빈틈 없이 이어지게 둔다.
 */
import type {SceneDef} from '../../types';
import {Scene01} from './Scene01';
import {Scene02} from './Scene02';
import {Scene03} from './Scene03';
import {Scene04} from './Scene04';
import {Scene05} from './Scene05';

export const SCENES: SceneDef[] = [
  {id: 'body2-01', a: 0, b: 14.33, C: Scene01},
  {id: 'body2-02', a: 14.33, b: 19.6, C: Scene02, enter: 'slide'},
  {id: 'body2-03', a: 19.6, b: 30.2, C: Scene03, enter: 'slide'},
  {id: 'body2-04', a: 30.2, b: 33.69, C: Scene04},
  {id: 'body2-05', a: 33.69, b: 1e9, C: Scene05, enter: 'slide'},
];
