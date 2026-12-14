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
import {Scene11} from './Scene11';

/** 장면 경계는 words.md의 단어 시각. 05와 06 사이 무음(12.28–13.44)은 05가 덮는다. */
export const SCENES: SceneDef[] = [
  {id: 'intro-01', a: 0, b: 3.43, C: Scene01},
  {id: 'intro-02', a: 3.43, b: 6.01, C: Scene02},
  {id: 'intro-03', a: 6.01, b: 8.31, C: Scene03},
  {id: 'intro-04', a: 8.31, b: 10.14, C: Scene04},
  {id: 'intro-05', a: 10.14, b: 13.44, C: Scene05},
  {id: 'intro-06', a: 13.44, b: 19.19, C: Scene06},
  {id: 'intro-07', a: 19.19, b: 21.85, C: Scene07},
  {id: 'intro-08', a: 21.85, b: 28.15, C: Scene08},
  {id: 'intro-09', a: 28.15, b: 30.16, C: Scene09},
  {id: 'intro-10', a: 30.16, b: 32.89, C: Scene10},
  {id: 'intro-11', a: 32.89, b: 1e9, C: Scene11},
];
