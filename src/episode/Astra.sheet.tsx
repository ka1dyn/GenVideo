import React from 'react';
import {Cut} from '../engine/paper';
import {roughRect} from '../engine/rough';
import {Label, Sheet, type Panel} from '../sheets/kit';
import {C} from '../tokens';
import {Astra, AstraEye, LID, astraPoint, type AstraPose} from './Astra';

const Dot: React.FC<{at: [number, number]; from: [number, number]}> = ({at, from}) => (
  <g>
    <line x1={from[0]} y1={from[1]} x2={at[0]} y2={at[1]} stroke={C.red} strokeWidth={4} strokeDasharray="10 10" strokeLinecap="round" />
    <circle cx={at[0]} cy={at[1]} r={9} fill={C.red} />
  </g>
);

const Chip: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <path d={roughRect(x - 24, y - 12, 48, 24, 4, `chip${x}${y}`, 0.4)} fill={C.yellow} transform={`rotate(${r} ${x} ${y})`} filter="url(#sh1)" />
);

/** Astra 상태와 배경별 가독성 */
export const AstraSheet: React.FC = () => {
  const panels: Panel[] = [{bg: 'dark', x: 40, y: 600, w: 640, h: 460}];
  const look: AstraPose = {look: [230, 120], lean: 1};
  const lookTilt: AstraPose = {look: [-200, 150], lean: 0.6, size: 320};
  return (
    <Sheet title="Astra · 이번 영상의 AI" panels={panels}>
      {/* 윗줄: cream, 키 380 */}
      <Cut x={190} y={330} z={2} j={0} seed="a0">
        <Astra />
      </Cut>
      <Cut x={520} y={330} z={2} j={0} seed="a1">
        <Astra {...look} />
        <Dot at={look.look!} from={astraPoint('eye', look)} />
      </Cut>
      <Cut x={1030} y={330} z={2} j={0} seed="a2">
        <Astra
          lid={LID.closed}
          ear={1}
          stash={
            <g>
              <Chip x={-14} y={-6} r={-12} />
              <Chip x={16} y={-14} r={10} />
              <Chip x={0} y={-26} r={-4} />
            </g>
          }
        />
      </Cut>
      <Cut x={1440} y={330} z={2} j={0} seed="a3">
        <Astra lid={LID.squint} tilt={-14} />
      </Cut>
      <Cut x={1750} y={330} z={2} j={0} seed="a4">
        <Astra lid={LID.wide} nod={-0.6} size={300} />
      </Cut>
      <Label x={190} y={560}>기본</Label>
      <Label x={560} y={560}>들여다봄 (look, lean)</Label>
      <Label x={1030} y={560}>감고 듣기 (lid 0, ear 1, stash)</Label>
      <Label x={1440} y={560}>머뭇 (lid 0.3, tilt)</Label>
      <Label x={1750} y={560}>크게 뜸 (lid 1.25)</Label>

      {/* dark */}
      <Cut x={250} y={810} z={2} j={0} seed="d0">
        <Astra {...lookTilt} />
        <Dot at={lookTilt.look!} from={astraPoint('eye', lookTilt)} />
      </Cut>
      <Cut x={530} y={810} z={2} j={0} seed="d1">
        <Astra size={300} lid={LID.closed} ear={0.6} />
      </Cut>
      <Label x={620} y={636} color={C.paper}>dark</Label>

      {/* kraftDark */}
      <path d={roughRect(700, 600, 520, 460, 6, 'kd', 1)} fill={C.kraftDark} />
      <Cut x={850} y={820} z={2} j={0} seed="k0">
        <Astra size={340} lid={LID.squint} tilt={10} />
      </Cut>
      <Cut x={1090} y={820} z={2} j={0} seed="k1">
        <Astra size={300} ear={1} look={[-120, -20]} />
      </Cut>
      <Label x={1160} y={636} color={C.paper}>kraftDark</Label>

      {/* 앱 화면 안 120px */}
      <path d={roughRect(1260, 640, 200, 360, 28, 'ph', 0.6)} fill={C.ink} />
      <path d={roughRect(1274, 670, 172, 300, 12, 'phs', 0.4)} fill={C.paper} />
      <Cut x={1360} y={800} z={1} j={0} seed="p0">
        <Astra size={120} look={[0, 90]} lean={0.5} />
      </Cut>
      <Label x={1360} y={1030}>120px</Label>

      {/* 눈 클로즈업 */}
      <Cut x={1700} y={820} z={2} j={0} seed="e0">
        <path d={roughRect(-200, -200, 400, 400, 30, 'eb', 1)} fill={C.teal} />
        <AstraEye r={170} look={[-400, 200]} lid={LID.open} />
      </Cut>
      <Label x={1700} y={1050}>AstraEye r=170</Label>
    </Sheet>
  );
};
