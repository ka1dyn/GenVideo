import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {roughRect} from '../../engine/rough';
import {kf, rnd, tw, useT, ease} from '../../engine/stop';
import {CAST, FACE, POSE, blinking, reach} from '../../shared/characters/presets';
import {Person} from '../../shared/characters/Person';
import {C} from '../../tokens';

const COLORS = [C.blueDeep, C.mustard, C.green, C.slate, C.orange, C.teal, C.navy, C.brassDark];
const GAP = {row: 0, x: 1120};

/** 서가 한 칸. 책등 사이에 GAP 자리만 비어 있다 */
const Shelf: React.FC = () => (
  <g>
    <Cut x={960} y={723} s={1.35} z={1} j={0.2} seed="shelf">
      <path d={roughRect(-560, -310, 1120, 620, 6, 'frame', 1.5)} fill={C.kraftDark} />
      <path d={roughRect(-545, -296, 1090, 592, 4, 'back', 1)} fill={C.shoeBrown} />
      {[0, 1].map((r) => {
        const y = -300 + r * 300;
        return <path key={r} d={roughRect(-540, y + 270, 1080, 22, 3, 'plank' + r, 1)} fill={C.shoeBrown} />;
      })}
      {[0, 1].map((r) =>
        Array.from({length: 22}).map((_, i) => {
          const x = -530 + i * 48;
          const gx = GAP.x - 1120;
          if (r === GAP.row && x > gx - 112 && x < gx + 108) return null;
          const h = 190 + rnd(`h${r}${i}`) * 60;
          const w = 32 + rnd(`w${r}${i}`) * 10;
          const lean = r === GAP.row && x === gx - 78 ? 0 : 0;
          return (
            <path
              key={`${r}-${i}`}
              d={roughRect(x, -300 + r * 300 + 270 - h, w, h, 3, `b${r}${i}`, 1)}
              fill={COLORS[Math.floor(rnd(`c${r}${i}`) * COLORS.length)]}
              transform={`rotate(${lean})`}
            />
          );
        }),
      )}
    </Cut>
  </g>
);

/** 03 없는 논문: 참고문헌을 들고 서가에서 책을 찾는데, 그 자리만 비어 있다 */
export const Scene03: React.FC = () => {
  const {t, idx} = useT();
  const hold = tw(t, 6.0, 6.5, 0, 1, ease.o);
  const stretch = tw(t, 6.6, 7.1, 0, 1, ease.o);
  const rt = reach('R', [(880 - 700) / 1.15, (520 - 1130) / 1.15], 1);
  const list = (
    <g transform="translate(0,-90)">
      <path d={roughRect(-70, -120, 140, 190, 3, 'list', 0.8)} fill={C.white} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={roughRect(-50, -96 + i * 34, 100 - (i % 2) * 20, 9, 2, 'ln' + i, 0.4)} fill={C.ink2} />
      ))}
      <path d={roughRect(-52, -26, 104, 14, 2, 'hl', 0.4)} fill={C.yellow} opacity={0.9} />
    </g>
  );
  return (
    <Stage bg="kraft">
      <Shelf />
      <Cut x={700} y={1130} s={1.15} seed="wom03">
        <Person
          uid="intro-wom03"
          look={CAST.woman}
          {...POSE.hold}
          armR={stretch > 0 ? rt.armR : 8}
          elbowR={stretch > 0 ? (rt.elbowR as number) : 100}
          handR="point"
          eyes="open"
          mouth={stretch > 0.8 ? 'o' : 'smile'}
          brow={stretch > 0.8 ? 6 : 0}
          browTilt={stretch > 0.8 ? 10 : 0}
          gaze={stretch > 0 ? [0.9, -0.5] : [0.3, -0.2]}
          blink={blinking(idx, 2)}
          holdL={list}
        />
      </Cut>
    </Stage>
  );
};
