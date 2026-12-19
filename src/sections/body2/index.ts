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
import {Scene06} from './Scene06';
import {Scene07} from './Scene07';
import {Scene08} from './Scene08';
import {Scene09} from './Scene09';
import {Scene10} from './Scene10';

export const SCENES: SceneDef[] = [
  {id: 'body2-01', a: 0, b: 2.32, C: Scene01},
  {id: 'body2-02', a: 2.32, b: 5.93, C: Scene02},
  {id: 'body2-03', a: 5.93, b: 8.04, C: Scene03},
  {id: 'body2-04', a: 8.04, b: 13.31, C: Scene04},
  {id: 'body2-05', a: 13.31, b: 17.08, C: Scene05},
  {id: 'body2-06', a: 17.08, b: 21.16, C: Scene06},
  {id: 'body2-07', a: 21.16, b: 24.13, C: Scene07},
  {id: 'body2-08', a: 24.13, b: 27.23, C: Scene08},
  {id: 'body2-09', a: 27.23, b: 29.31, C: Scene09},
  {id: 'body2-10', a: 29.31, b: 1e9, C: Scene10},
];
