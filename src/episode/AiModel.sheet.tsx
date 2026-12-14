import React from 'react';
import {Cut} from '../engine/paper';
import {roughPoly, roughRect} from '../engine/rough';
import {CAST, FACE, POSE} from '../shared/characters/presets';
import {Person} from '../shared/characters/Person';
import {Label, Sheet, type Panel} from '../sheets/kit';
import {C} from '../tokens';
import {AiModel, aiFaceAt, aiHandAt, aiReach, type AiPose} from './AiModel';

// AiModel 검수 시트. 손에 든 것은 자리를 보는 빈 종이다.

const panels: Panel[] = [
  {bg: 'kraft', x: 1000, y: 0, w: 920, h: 570},
  {bg: 'sky', x: 0, y: 570, w: 960, h: 510},
  {bg: 'dark', x: 960, y: 570, w: 960, h: 510},
];

const page = <path d={roughRect(-10, -120, 120, 150, 2, 'page', 0.8)} fill={C.white} />;
const doc = <path d={roughRect(-8, -60, 136, 110, 2, 'doc', 0.8)} fill={C.white} />;
const pen = <path d={roughPoly([[-4, 40], [-9, 24], [-9, -50], [9, -50], [9, 24], [4, 40]], 'pen', 0.4)} fill={C.red} transform="rotate(30)" />;
const ball = <path d={roughPoly([[-30, -6], [-18, -28], [8, -32], [30, -14], [28, 14], [6, 30], [-20, 24]], 'ball', 2)} fill={C.white} />;

const give: AiPose = aiReach('R', [200, -180], -1);
const draw: AiPose = {...aiReach('R', [150, -130], -1), headTilt: 5};
const read: AiPose = {...aiReach('L', [-62, -140]), ...aiReach('R', [62, -140])};
const toss: AiPose = {armR: 140, elbowR: -20, lean: -6};

const shrug: AiPose = {armL: 38, armR: 38, elbowL: -70, elbowR: -70};

const Dots: React.FC<{pose: AiPose}> = ({pose}) => (
  <g fill="none" stroke={C.red} strokeWidth={3}>
    {[aiFaceAt(pose), aiHandAt('L', pose), aiHandAt('R', pose)].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={5} />
    ))}
  </g>
);

/** 화면 속 크기(1배): 두 얼굴, 배경, 팔 자세, 좌표, Person과의 비교 */
export const AiModelSheet: React.FC = () => (
  <Sheet title="AiModel" panels={panels}>
    <Cut x={400} y={562} j={0}>
      <AiModel seed="a" boil={0} />
    </Cut>
    <Cut x={620} y={562} s={0.98} j={0}>
      <Person uid="cmp" look={CAST.woman} {...POSE.idle} {...FACE.smile} boil={0} />
    </Cut>
    <Cut x={850} y={562} j={0}>
      <AiModel seed="b" boil={0} face="dunno" />
    </Cut>
    <Cut x={1180} y={562} j={0}>
      <AiModel seed="c" boil={0} {...give} holdR={page} />
    </Cut>
    <Cut x={1680} y={562} j={0}>
      <AiModel seed="d" boil={0} {...draw} gaze={[0.8, 1]} holdR={pen} />
    </Cut>
    <Cut x={230} y={1070} j={0}>
      <AiModel seed="e" boil={0} {...read} gaze={[0, 1]} holdL={doc} />
    </Cut>
    <Cut x={680} y={1070} j={0}>
      <AiModel seed="f" boil={0} {...toss} gaze={[1, -1]} holdR={ball} />
      <Dots pose={toss} />
    </Cut>
    <Cut x={1250} y={1070} j={0}>
      <AiModel seed="g" boil={0} face="dunno" {...shrug} />
    </Cut>
    <Cut x={1700} y={1070} j={0}>
      <AiModel seed="h" boil={0} blink headTilt={-8} />
    </Cut>
    <Label x={235} y={160}>sure</Label>
    <Label x={775} y={50}>dunno</Label>
    <Label x={400} y={630}>aiFaceAt, aiHandAt</Label>
    <Label x={1080} y={630} color={C.paper}>dunno</Label>
    <Label x={1840} y={630} color={C.paper}>blink</Label>
  </Sheet>
);
