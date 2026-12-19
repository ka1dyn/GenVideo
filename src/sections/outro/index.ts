/**
 * 섹션 outro 의 장면 목록 (섹션 에이전트 소유).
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
  {id: 'outro-01', a: 0, b: 2.78, C: Scene01},
  {id: 'outro-02', a: 2.78, b: 4.98, C: Scene02},
  {id: 'outro-03', a: 4.98, b: 9.2, C: Scene03},
  {id: 'outro-04', a: 9.2, b: 12.76, C: Scene04},
  {id: 'outro-05', a: 12.76, b: 15.79, C: Scene05},
  {id: 'outro-06', a: 15.79, b: 17.44, C: Scene06},
  {id: 'outro-07', a: 17.44, b: 19.87, C: Scene07},
  {id: 'outro-08', a: 19.87, b: 24.4, C: Scene08},
  {id: 'outro-09', a: 24.4, b: 29.1, C: Scene09},
  {id: 'outro-10', a: 29.1, b: 1e9, C: Scene10},
];
