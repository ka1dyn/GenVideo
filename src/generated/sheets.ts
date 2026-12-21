/**
 * 자동 생성 파일: scripts/sync.mjs가 *.sheet.tsx 파일에서 만든다. 직접 수정하지 않는다.
 */
import type {FC} from 'react';
import {CastSheet as S0_CastSheet, FaceSheet as S0_FaceSheet, PoseSheet as S0_PoseSheet, LookSheet as S0_LookSheet} from '../shared/characters/Cast.sheet';
import {AstraSheet as S1_AstraSheet} from '../episode/Astra.sheet';
import {ClipSheet as S2_ClipSheet} from '../episode/Clip.sheet';
import {LockPhoneSheet as S3_LockPhoneSheet} from '../episode/LockPhone.sheet';
import {PenHandSheet as S4_PenHandSheet} from '../episode/PenHand.sheet';
import {ShredderSheet as S5_ShredderSheet} from '../episode/Shredder.sheet';
import {ThumbHandSheet as S6_ThumbHandSheet} from '../episode/ThumbHand.sheet';

/** 검수 시트 (Root의 Sheets 폴더). 보기: npm run stills -- <id> 0 */
export const SHEETS: {id: string; C: FC; file: string}[] = [
  {id: "Sheet-Cast", C: S0_CastSheet, file: "src/shared/characters/Cast.sheet.tsx"},
  {id: "Sheet-Face", C: S0_FaceSheet, file: "src/shared/characters/Cast.sheet.tsx"},
  {id: "Sheet-Pose", C: S0_PoseSheet, file: "src/shared/characters/Cast.sheet.tsx"},
  {id: "Sheet-Look", C: S0_LookSheet, file: "src/shared/characters/Cast.sheet.tsx"},
  {id: "Sheet-Astra", C: S1_AstraSheet, file: "src/episode/Astra.sheet.tsx"},
  {id: "Sheet-Clip", C: S2_ClipSheet, file: "src/episode/Clip.sheet.tsx"},
  {id: "Sheet-LockPhone", C: S3_LockPhoneSheet, file: "src/episode/LockPhone.sheet.tsx"},
  {id: "Sheet-PenHand", C: S4_PenHandSheet, file: "src/episode/PenHand.sheet.tsx"},
  {id: "Sheet-Shredder", C: S5_ShredderSheet, file: "src/episode/Shredder.sheet.tsx"},
  {id: "Sheet-ThumbHand", C: S6_ThumbHandSheet, file: "src/episode/ThumbHand.sheet.tsx"},
];
