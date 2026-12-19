/**
 * 자동 생성 파일: scripts/subs.py가 덮어쓴다. 직접 수정하지 않는다.
 * 섹션 id → 그 섹션의 장면 목록 (src/sections/<id>/index.ts). 폴더가 없는 섹션은 빠진다.
 */
import type {SceneDef} from '../types';
import {SCENES as S_intro} from '../sections/intro';
import {SCENES as S_body1} from '../sections/body1';
import {SCENES as S_body2} from '../sections/body2';
import {SCENES as S_body3} from '../sections/body3';
import {SCENES as S_body4} from '../sections/body4';
import {SCENES as S_body5} from '../sections/body5';
import {SCENES as S_outro} from '../sections/outro';

export const SCENES: Record<string, SceneDef[]> = {intro: S_intro, body1: S_body1, body2: S_body2, body3: S_body3, body4: S_body4, body5: S_body5, outro: S_outro};
