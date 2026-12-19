/**
 * 섹션 intro 의 장면 목록 (섹션 에이전트 소유).
 * 시간은 섹션 기준 초 (0 = 섹션 시작). 장면은 빈틈 없이 이어지게 둔다.
 * 06은 12.2초부터 섹션 끝까지 컷 없이 한 호흡이다.
 */
import type {SceneDef} from '../../types';
import {Scene01} from './Scene01';
import {Scene02} from './Scene02';
import {Scene03} from './Scene03';
import {Scene04} from './Scene04';
import {Scene05} from './Scene05';
import {Scene06} from './Scene06';

export const SCENES: SceneDef[] = [
  {id: 'intro-01', a: 0, b: 1.55, C: Scene01},
  {id: 'intro-02', a: 1.55, b: 3.85, C: Scene02},
  {id: 'intro-03', a: 3.85, b: 7.45, C: Scene03},
  {id: 'intro-04', a: 7.45, b: 9.85, C: Scene04},
  {id: 'intro-05', a: 9.85, b: 12.2, C: Scene05},
  {id: 'intro-06', a: 12.2, b: 1e9, C: Scene06},
];
