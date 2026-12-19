import React from 'react';
import {Cut} from '../../engine/paper';
import {Label, Sheet, type Panel} from '../../sheets/kit';
import {C} from '../../tokens';
import {Head, Person, heightOf, type HairStyle, type Look, type Outfit} from './Person';
import {CAST, FACE, POSE, type CastName} from './presets';

// 브랜드 캐릭터 검수 시트: Sheet-Cast, Sheet-Face, Sheet-Pose, Sheet-Look. 그림체가 바뀌어도 맞게 키와 머리 크기로 배율을 정한다.

const PAIR: Look[] = [CAST.man, CAST.woman];
/** 두 사람 중 큰 쪽이 h가 되는 배율 */
const tall = (h: number) => h / Math.max(...PAIR.map(heightOf));

/** 생김새 + 배경별 가독성 */
export const CastSheet: React.FC = () => {
  const panels: Panel[] = (['kraft', 'sky', 'dark'] as const).map((bg, i) => ({bg, x: 1120, y: 120 + i * 320, w: 760, h: 300}));
  const big = Math.min(tall(760), 1.6);
  const small = tall(250);
  return (
    <Sheet title="CAST · 브랜드 캐릭터" panels={panels}>
      <Cut x={300} y={960} s={big} z={2} j={0} seed="m">
        <Person uid="sheet-man" look={CAST.man} {...POSE.idle} {...FACE.smile} boil={0} />
      </Cut>
      <Cut x={760} y={960} s={big} z={2} j={0} seed="w">
        <Person uid="sheet-woman" look={CAST.woman} {...POSE.idle} {...FACE.smile} boil={0} />
      </Cut>
      <Label x={300} y={1030} size={28}>
        CAST.man
      </Label>
      <Label x={760} y={1030} size={28}>
        CAST.woman
      </Label>
      {panels.map(({bg, x, y}) => (
        <g key={bg}>
          <Cut x={x + 230} y={y + 288} s={small} z={2} j={0} seed={bg + 'm'}>
            <Person uid={'sheet-man-' + bg} look={CAST.man} {...POSE.present} {...FACE.talk} boil={0} />
          </Cut>
          <Cut x={x + 470} y={y + 288} s={small} z={2} j={0} seed={bg + 'w'}>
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
  const gap = Math.min(180, 1780 / names.length);
  return (
    <Sheet title="FACE · 표정">
      {rows.map((who, r) => {
        const b = CAST[who].build;
        const s = (gap * 0.4) / Math.max(b.headW, b.headH * 0.92);
        return names.map((n, i) => (
          <Cut key={who + n} x={70 + gap / 2 + i * gap} y={360 + r * 300} s={s} z={2} j={0} seed={who + n}>
            <Head uid={`sheet-${who}-f${i}`} look={CAST[who]} {...FACE[n]} boil={0} />
          </Cut>
        ));
      })}
      {names.map((n, i) => (
        <Label key={n} x={70 + gap / 2 + i * gap} y={880} size={gap < 140 ? 20 : 26}>
          {n}
        </Label>
      ))}
    </Sheet>
  );
};

/** 포즈 (POSE). 같은 뼈대라 칸마다 한 명씩 번갈아 보여 준다. */
export const PoseSheet: React.FC = () => {
  const names = Object.keys(POSE) as (keyof typeof POSE)[];
  const s = tall(340);
  return (
    <Sheet title="POSE · 포즈">
      {names.map((n, i) => {
        const who: CastName = i % 2 ? 'woman' : 'man';
        const x = 200 + (i % 5) * 380;
        const y = 500 + Math.floor(i / 5) * 470;
        return (
          <g key={n}>
            <Cut x={x} y={y} s={s} z={2} j={0} seed={who + n}>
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

const HAIRS: HairStyle[] = ['cap', 'side', 'slick', 'bowl', 'bob', 'bun', 'tuft', 'pigtails', 'pony', 'spiky', 'long', 'curly', 'twinbuns'];
const OUTFITS: Outfit[] = ['tee', 'shirt', 'coat', 'hoodie', 'vest', 'overalls', 'sweater', 'turtle', 'dress'];

/** 고를 수 있는 머리 모양, 안경, 옷 (그림체는 CAST와 같다). 옷은 모양만 보이게 회색으로 */
export const LookSheet: React.FC = () => {
  const heads: [string, Look][] = [
    ...HAIRS.map((h): [string, Look] => [h, {...CAST.man, hairStyle: h}]),
    ['glasses: round', {...CAST.man, hairStyle: 'cap', glasses: 'round'}],
    ['glasses: square', {...CAST.man, hairStyle: 'cap', glasses: 'square'}],
  ];
  const hg = 1780 / heads.length;
  const b = CAST.man.build;
  const hs = (hg * 0.36) / Math.max(b.headW, b.headH * 0.92);
  const og = 1780 / OUTFITS.length;
  const os = tall(330);
  return (
    <Sheet title="LOOK · 머리 모양과 옷">
      {heads.map(([name, look], i) => (
        <g key={name}>
          <Cut x={70 + hg / 2 + i * hg} y={290} s={hs} z={2} j={0} seed={'h' + name}>
            <Head uid={'sheet-look-h' + i} look={look} {...FACE.smile} boil={0} />
          </Cut>
          {name.split(': ').map((line, k) => (
            <Label key={k} x={70 + hg / 2 + i * hg} y={400 + k * 26} size={22}>
              {line}
            </Label>
          ))}
        </g>
      ))}
      {OUTFITS.map((o, i) => (
        <g key={o}>
          <Cut x={70 + og / 2 + i * og} y={890} s={os} z={2} j={0} seed={'o' + o}>
            <Person uid={'sheet-look-o' + i} look={{...CAST.man, outfit: o, top: C.gray, topDark: C.grayDark, inner: C.white}} {...POSE.idle} {...FACE.smile} boil={0} />
          </Cut>
          <Label x={70 + og / 2 + i * og} y={950} size={24}>
            {o}
          </Label>
        </g>
      ))}
    </Sheet>
  );
};
