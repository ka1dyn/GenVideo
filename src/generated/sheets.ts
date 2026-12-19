/**
 * 자동 생성 파일: scripts/sync.mjs가 *.sheet.tsx 파일에서 만든다. 직접 수정하지 않는다.
 */
import type {FC} from 'react';
import {CastSheet as S0_CastSheet, FaceSheet as S0_FaceSheet, PoseSheet as S0_PoseSheet, LookSheet as S0_LookSheet} from '../shared/characters/Cast.sheet';

/** 검수 시트 (Root의 Sheets 폴더). 보기: npm run stills -- <id> 0 */
export const SHEETS: {id: string; C: FC; file: string}[] = [
  {id: "Sheet-Cast", C: S0_CastSheet, file: "src/shared/characters/Cast.sheet.tsx"},
  {id: "Sheet-Face", C: S0_FaceSheet, file: "src/shared/characters/Cast.sheet.tsx"},
  {id: "Sheet-Pose", C: S0_PoseSheet, file: "src/shared/characters/Cast.sheet.tsx"},
  {id: "Sheet-Look", C: S0_LookSheet, file: "src/shared/characters/Cast.sheet.tsx"},
];
