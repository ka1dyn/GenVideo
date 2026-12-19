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
import {Scene06} from './Scene06';
import {Scene07} from './Scene07';

export const SCENES: SceneDef[] = [
  {id: 'body1-01', a: 0, b: 6.3, C: Scene01},
  {id: 'body1-02', a: 6.3, b: 11.6, C: Scene02},
  {id: 'body1-03', a: 11.6, b: 14.8, C: Scene03},
  {id: 'body1-04', a: 14.8, b: 18.5, C: Scene04},
  {id: 'body1-05', a: 18.5, b: 21.2, C: Scene05},
  {id: 'body1-06', a: 21.2, b: 26.3, C: Scene06},
  {id: 'body1-07', a: 26.3, b: 1e9, C: Scene07},
];
