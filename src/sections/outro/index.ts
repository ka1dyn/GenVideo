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
import {Scene07} from './Scene07';

export const SCENES: SceneDef[] = [
  {id: 'outro-01', a: 0, b: 2.39, C: Scene01},
  {id: 'outro-02', a: 2.39, b: 6.71, C: Scene02},
  {id: 'outro-03', a: 6.71, b: 9.42, C: Scene03},
  {id: 'outro-04', a: 9.42, b: 14.45, C: Scene04},
  {id: 'outro-05', a: 14.45, b: 22.69, C: Scene05},
  {id: 'outro-07', a: 22.69, b: 1e9, C: Scene07},
];
