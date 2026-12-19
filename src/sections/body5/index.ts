/**
 * 섹션 body5 의 장면 목록 (섹션 에이전트 소유).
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
import {Scene08} from './Scene08';

export const SCENES: SceneDef[] = [
  {id: 'body5-01', a: 0, b: 2.99, C: Scene01},
  {id: 'body5-02', a: 2.99, b: 6.9, C: Scene02},
  {id: 'body5-03', a: 6.9, b: 11.85, C: Scene03},
  {id: 'body5-04', a: 11.85, b: 14.1, C: Scene04},
  {id: 'body5-05', a: 14.1, b: 16.14, C: Scene05},
  {id: 'body5-06', a: 16.14, b: 19.52, C: Scene06},
  {id: 'body5-07', a: 19.52, b: 23.04, C: Scene07},
  {id: 'body5-08', a: 23.04, b: 1e9, C: Scene08},
];
