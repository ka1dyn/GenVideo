/** 섹션 body1 의 장면 목록 (섹션 에이전트 소유). 시간은 섹션 기준 초. */
import type {SceneDef} from '../../types';
import {Scene01} from './Scene01';
import {Scene02} from './Scene02';
import {Scene03} from './Scene03';
import {Scene04} from './Scene04';
import {Scene05} from './Scene05';
import {Scene06} from './Scene06';
import {Scene07} from './Scene07';

export const SCENES: SceneDef[] = [
  {id: 'body1-01', a: 0, b: 4.0, C: Scene01},
  {id: 'body1-02', a: 4.0, b: 8.8, C: Scene02},
  {id: 'body1-03', a: 8.8, b: 13.1, C: Scene03},
  {id: 'body1-04', a: 13.1, b: 18.4, C: Scene04},
  {id: 'body1-05', a: 18.4, b: 22.2, C: Scene05},
  {id: 'body1-06', a: 22.2, b: 24.1, C: Scene06},
  {id: 'body1-07', a: 24.1, b: 1e9, C: Scene07},
];
