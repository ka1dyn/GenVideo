import React from 'react';
import {Stage, Cut, Stroke} from '../../engine/paper';
import {roughRect, wobbleLine, type Pt} from '../../engine/rough';
import {drop, ease, kf, pop, prog, useT} from '../../engine/stop';
import {Astra} from '../../episode/Astra';
import {Pen} from '../../episode/Pen';
import {VergeTester} from '../../episode/VergeTester';
import {blinking} from '../../shared/characters/presets';
import {C} from '../../tokens';
import {PhoneTripod, helloWorld} from './parts';

// 06 (29.1-34.3) 책상 높이에서: 기자가 펜 든 손을 거치대 앞에 내밀고, Astra가 읽어 낸 답 카드를 내민다. 기자가 놀란다.

const HW = helloWorld();
const CARD = {x: 1010, y: 285};

export const Scene06: React.FC = () => {
  const {t, idx} = useT();
  const surprised = t >= 32.3;
  const wig = Math.sin(t * 9) * 7;
  // 답 카드: Astra 쪽에서 앞으로 나와 자리에 선다
  const cardIn = prog(t, 31.55, 32.0, ease.o);
  const cx = kf(t, [[31.55, 1450], [32.0, CARD.x]], ease.o);
  const cy = kf(t, [[31.55, 470], [32.0, CARD.y]], ease.o);
  const cs = 0.85 * (0.25 + 0.75 * cardIn) * (t > 32.0 ? 1 + 0.04 * Math.sin((t - 32) * 7) * Math.exp(-(t - 32) * 1.5) : 1);
  const check = ease.o(prog(t, 32.65, 32.95));
  const d = drop(t, 29.12, 0.27, -40, 2);
  const penDrop = pop(t, 32.3);
  const lookTarget: [number, number] = t < 31.6 ? [-560, 80] : [CARD.x - 1560, CARD.y - 470];
  const lettersD = wobbleLine(HW.pts.map(([x, y]) => [x * 0.38, (y - 40) * 0.38] as Pt), 'b406l', 0.8, 10);

  return (
    <Stage bg="cream">
      <Cut x={430} y={1080 + d.dy} s={2.25} z={1} j={0.5} seed="b406t" o={d.o}>
        {surprised ? (
          <VergeTester uid="b406v" state="surprised" blink={blinking(idx, 2)} />
        ) : (
          <VergeTester uid="b406v" state="offer" pen={<Pen len={150} angle={10 + wig} seed="b406pen" />} gaze={[0.9, 0.1]} blink={blinking(idx, 2)} />
        )}
      </Cut>
      <Cut x={960} y={910} z={3} j={0.2} seed="b406d">
        <path d={roughRect(-1100, -140, 2200, 420, 4, 'b406desk', 1.3)} fill={C.kraft} />
        <path d={roughRect(-1100, -140, 2200, 46, 4, 'b406top', 1.2)} fill={C.kraftLight} />
      </Cut>
      {surprised ? (
        <Cut x={760} y={800} r={-8} s={penDrop} z={2} j={0.4} seed="b406dp">
          <Pen len={220} angle={96} seed="b406p2" />
        </Cut>
      ) : null}
      <Cut x={1010} y={690} s={1.2} sx={-1} z={2} j={0.4} seed="b406tri">
        <PhoneTripod rec seed="b406pt" />
      </Cut>
      <Cut x={1560} y={470} z={2} j={0.6} seed="b406a">
        <Astra size={430} look={lookTarget} lean={t > 29.9 ? 1 : 0.3} lid={t > 32.3 ? 1.25 : t > 31.4 ? 1 : 0.7} seed="b406as" />
      </Cut>
      {cardIn > 0 ? (
        <Cut x={cx} y={cy} r={-5} s={cs} z={3} j={0.5} seed="b406c">
          <path d={roughRect(-190, -190, 380, 380, 14, 'b406card', 1.4)} fill={C.paper} />
          <path d={wobbleLine(HW.pts.map(([x, y]) => [x * 0.38, (y - 40) * 0.38] as Pt), 'b406l', 0.8, 10)} fill="none" stroke={C.ink2} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" transform="translate(0 -10)" />
          <Stroke d="M60 90 L90 125 L150 55" color={C.green} w={20} p={check} />
        </Cut>
      ) : null}
    </Stage>
  );
};
