/**
 * 섹션 body4 의 장면 목록 (섹션 에이전트 소유).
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
  {id: 'body4-01', a: 0, b: 5.3, C: Scene01},
  {id: 'body4-02', a: 5.3, b: 8.85, C: Scene02},
  {id: 'body4-03', a: 8.85, b: 14.1, C: Scene03},
  {id: 'body4-04', a: 14.1, b: 26.4, C: Scene04},
  {id: 'body4-05', a: 26.4, b: 29.1, C: Scene05},
  {id: 'body4-06', a: 29.1, b: 34.3, C: Scene06},
  {id: 'body4-07', a: 34.3, b: 36.55, C: Scene07},
  {id: 'body4-08', a: 36.55, b: 1e9, C: Scene08},
];
