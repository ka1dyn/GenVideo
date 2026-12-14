/**
 * 자동 생성 파일: scripts/sync.mjs가 *.sheet.tsx 파일에서 만든다. 직접 수정하지 않는다.
 */
import type {FC} from 'react';
import {CastSheet as S0_CastSheet, FaceSheet as S0_FaceSheet, PoseSheet as S0_PoseSheet} from '../shared/characters/Cast.sheet';
import {AiModelSheet as S1_AiModelSheet} from '../episode/AiModel.sheet';
import {AnswerSheetSheet as S2_AnswerSheetSheet} from '../episode/AnswerSheet.sheet';
import {BigHandSheet as S3_BigHandSheet} from '../episode/BigHand.sheet';
import {CaseFileSheet as S4_CaseFileSheet} from '../episode/CaseFile.sheet';
import {DontKnowBubbleSheet as S5_DontKnowBubbleSheet} from '../episode/DontKnowBubble.sheet';
import {FoldedCreatureSheet as S6_FoldedCreatureSheet} from '../episode/FoldedCreature.sheet';
import {SentencePileSheet as S7_SentencePileSheet} from '../episode/SentencePile.sheet';
import {TrustedDocSheet as S8_TrustedDocSheet} from '../episode/TrustedDoc.sheet';

/** 검수 시트 (Root의 Sheets 폴더). 보기: npm run stills -- <id> 0 */
export const SHEETS: {id: string; C: FC; file: string}[] = [
  {id: "Sheet-Cast", C: S0_CastSheet, file: "src/shared/characters/Cast.sheet.tsx"},
  {id: "Sheet-Face", C: S0_FaceSheet, file: "src/shared/characters/Cast.sheet.tsx"},
  {id: "Sheet-Pose", C: S0_PoseSheet, file: "src/shared/characters/Cast.sheet.tsx"},
  {id: "Sheet-AiModel", C: S1_AiModelSheet, file: "src/episode/AiModel.sheet.tsx"},
  {id: "Sheet-AnswerSheet", C: S2_AnswerSheetSheet, file: "src/episode/AnswerSheet.sheet.tsx"},
  {id: "Sheet-BigHand", C: S3_BigHandSheet, file: "src/episode/BigHand.sheet.tsx"},
  {id: "Sheet-CaseFile", C: S4_CaseFileSheet, file: "src/episode/CaseFile.sheet.tsx"},
  {id: "Sheet-DontKnowBubble", C: S5_DontKnowBubbleSheet, file: "src/episode/DontKnowBubble.sheet.tsx"},
  {id: "Sheet-FoldedCreature", C: S6_FoldedCreatureSheet, file: "src/episode/FoldedCreature.sheet.tsx"},
  {id: "Sheet-SentencePile", C: S7_SentencePileSheet, file: "src/episode/SentencePile.sheet.tsx"},
  {id: "Sheet-TrustedDoc", C: S8_TrustedDocSheet, file: "src/episode/TrustedDoc.sheet.tsx"},
];
