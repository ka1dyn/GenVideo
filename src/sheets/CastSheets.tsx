import React from 'react';
import {Img, staticFile} from 'remotion';
import {ensureFonts} from '../engine/fonts';
import {Cut, Overlays, Stage} from '../engine/paper';
import {StopCtx} from '../engine/stop';
import {Head, Person} from '../shared/characters/Person';
import {CAST, FACE, POSE, type CastName} from '../shared/characters/presets';
import {BG, C, FONTS} from '../tokens';

/** 캐릭터 기준 시트 (정지 화면). npm run stills -- Sheet-Cast 0 */

const STILL = {f: 0, idx: 0, t: 0, ft: 0};

const Title: React.FC<{children: React.ReactNode}> = ({children}) => (
  <text x={60} y={84} fontFamily={FONTS.subtitle} fontWeight={900} fontSize={46} fill={C.ink}>
    {children}
  </text>
);

const Label: React.FC<{x: number; y: number; children: React.ReactNode; color?: string; size?: number}> = ({x, y, children, color = C.ink2, size = 22}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONTS.subtitle} fontWeight={800} fontSize={size} fill={color}>
    {children}
  </text>
);

const Sheet: React.FC<{under?: React.ReactNode; children: React.ReactNode}> = ({under, children}) => {
  ensureFonts();
  return (
    <StopCtx.Provider value={STILL}>
      <Stage bg="cream" under={under}>
        {children}
      </Stage>
      <Overlays idx={0} />
    </StopCtx.Provider>
  );
};

/** 생김새 + 배경별 가독성 */
export const CastSheet: React.FC = () => {
  const panels = [
    ['kraft', 1120, 120],
    ['sky', 1120, 440],
    ['dark', 1120, 760],
  ] as const;
  return (
    <Sheet
      under={panels.map(([bg, x, y]) => (
        <Img key={bg} src={staticFile(BG[bg])} style={{position: 'absolute', left: x, top: y, width: 760, height: 300, objectFit: 'cover'}} />
      ))}
    >
      <Title>CAST · 브랜드 캐릭터</Title>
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
      {panels.map(([bg, x, y]) => (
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
    <Sheet>
      <Title>FACE · 표정</Title>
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
    <Sheet>
      <Title>POSE · 포즈</Title>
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
