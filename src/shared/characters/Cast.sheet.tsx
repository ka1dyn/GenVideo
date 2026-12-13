import React from 'react';
import {Cut} from '../../engine/paper';
import {Label, Sheet, type Panel} from '../../sheets/kit';
import {C} from '../../tokens';
import {Head, Person} from './Person';
import {CAST, FACE, POSE, type CastName} from './presets';

// 브랜드 캐릭터 검수 시트: Sheet-Cast, Sheet-Face, Sheet-Pose

/** 생김새 + 배경별 가독성 */
export const CastSheet: React.FC = () => {
  const panels: Panel[] = (['kraft', 'sky', 'dark'] as const).map((bg, i) => ({bg, x: 1120, y: 120 + i * 320, w: 760, h: 300}));
  return (
    <Sheet title="CAST · 브랜드 캐릭터" panels={panels}>
      <Cut x={300} y={940} z={2} j={0} seed="m">
        <Person uid="sheet-man" look={CAST.man} {...POSE.idle} {...FACE.smile} boil={0} />
      </Cut>
      <Cut x={760} y={940} z={2} j={0} seed="w">
        <Person uid="sheet-woman" look={CAST.woman} {...POSE.idle} {...FACE.smile} boil={0} />
      </Cut>
      <Label x={300} y={1010} size={28}>
        CAST.man
      </Label>
      <Label x={760} y={1010} size={28}>
        CAST.woman
      </Label>
      {panels.map(({bg, x, y}) => (
        <g key={bg}>
          <Cut x={x + 230} y={y + 288} s={0.47} z={2} j={0} seed={bg + 'm'}>
            <Person uid={'sheet-man-' + bg} look={CAST.man} {...POSE.present} {...FACE.talk} boil={0} />
          </Cut>
          <Cut x={x + 470} y={y + 288} s={0.47} z={2} j={0} seed={bg + 'w'}>
            <Person uid={'sheet-woman-' + bg} look={CAST.woman} {...POSE.point} {...FACE.smile} boil={0} />
          </Cut>
          <Label x={x + 680} y={y + 40} color={bg === 'dark' ? C.paper : C.ink2}>
            {bg}
          </Label>
        </g>
      ))}
    </Sheet>
  );
};

/** 표정 (FACE) */
export const FaceSheet: React.FC = () => {
  const names = Object.keys(FACE) as (keyof typeof FACE)[];
  const rows: CastName[] = ['man', 'woman'];
  return (
    <Sheet title="FACE · 표정">
      {rows.map((who, r) =>
        names.map((n, i) => (
          <Cut key={who + n} x={150 + i * 180} y={330 + r * 330} s={1.25} z={2} j={0} seed={who + n}>
            <Head uid={`sheet-${who}-f${i}`} look={CAST[who]} {...FACE[n]} />
          </Cut>
        )),
      )}
      {names.map((n, i) => (
        <Label key={n} x={150 + i * 180} y={880} size={26}>
          {n}
        </Label>
      ))}
    </Sheet>
  );
};

/** 포즈 (POSE). 같은 뼈대라 칸마다 한 명씩 번갈아 보여 준다. */
export const PoseSheet: React.FC = () => {
  const names = Object.keys(POSE) as (keyof typeof POSE)[];
  return (
    <Sheet title="POSE · 포즈">
      {names.map((n, i) => {
        const who: CastName = i % 2 ? 'woman' : 'man';
        const x = 200 + (i % 5) * 380;
        const y = 500 + Math.floor(i / 5) * 470;
        return (
          <g key={n}>
            <Cut x={x} y={y} s={0.66} z={2} j={0} seed={who + n}>
              <Person uid={`sheet-${who}-p${i}`} look={CAST[who]} {...POSE[n]} {...FACE.smile} boil={0} />
            </Cut>
            <Label x={x} y={y + 40} size={26}>
              {n}
            </Label>
          </g>
        );
      })}
    </Sheet>
  );
};
