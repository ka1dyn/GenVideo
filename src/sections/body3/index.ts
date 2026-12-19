/**
 * 섹션 body3 의 장면 목록 (섹션 에이전트 소유).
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
import {Scene09} from './Scene09';

export const SCENES: SceneDef[] = [
  {id: 'body3-01', a: 0, b: 4.0, C: Scene01},
  {id: 'body3-02', a: 4.0, b: 10.2, C: Scene02},
  {id: 'body3-03', a: 10.2, b: 13.3, C: Scene03},
  {id: 'body3-04', a: 13.3, b: 15.9, C: Scene04},
  {id: 'body3-05', a: 15.9, b: 22.41, C: Scene05},
  {id: 'body3-06', a: 22.41, b: 31.4, C: Scene06},
  {id: 'body3-07', a: 31.4, b: 35.8, C: Scene07},
  {id: 'body3-08', a: 35.8, b: 38.7, C: Scene08},
  {id: 'body3-09', a: 38.7, b: 1e9, C: Scene09},
];
