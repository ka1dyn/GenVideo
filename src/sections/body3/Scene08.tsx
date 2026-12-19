import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {markerLoop, roughRect, wobbleLine} from '../../engine/rough';
import {drop, ease, tw, useT} from '../../engine/stop';
import {C} from '../../tokens';
import {Astra} from '../../episode/Astra';
import {LockPhone} from '../../episode/LockPhone';
import {ThumbHand} from '../../episode/ThumbHand';

/** 08 35.8–38.7 같은 주: 한 주 칸에 비밀번호 실험 말고도 낯선 쪽지들이 하나씩 떨어진다 */
const CW = 220;
const GAP = 24;
const X0 = 118 + CW / 2;
const CY = 590;
const cx = (i: number) => X0 + i * (CW + GAP);
const DROPS = [36.6, 37.0, 37.4, 37.75, 38.1];
const SLIP = [C.yellowSoft, C.blueLight, C.kraftLight, C.paper, C.blush];

const Doodle: React.FC<{i: number}> = ({i}) => {
  const c = C.ink2;
  switch (i) {
    case 0:
      return <Stroke d={wobbleLine([[-62, -50], [-30, -20], [-10, -52], [14, -18], [34, -50], [60, -22]], 'd0', 3)} color={c} w={8} />;
    case 1:
      return (
        <g>
          {[-48, -16, 16, 48].map((x, k) => (
            <rect key={k} x={x - 7} y={-60 + (k % 2) * 8} width={14} height={120 - (k % 2) * 8} fill={c} />
          ))}
        </g>
      );
    case 2:
      return (
        <g fill="none" stroke={c} strokeWidth={8}>
          <circle r={54} />
          <circle r={28} />
        </g>
      );
    case 3:
      return (
        <g fill={c}>
          {[-40, 0, 40].flatMap((x) => [-40, 0, 40].map((y) => <circle key={x + '_' + y} cx={x} cy={y} r={9} />))}
        </g>
      );
    default:
      return <Stroke d="M-60 40 L-30 -40 L0 40 L30 -40 L60 40" color={c} w={9} />;
  }
};

export const Scene08: React.FC = () => {
  const {t} = useT();
  const cellsIn = (i: number) => drop(t, 35.85 + i * 0.04, 0.25, -40, 1);
  const marks = tw(t, 36.0, 36.5, 0, 1, ease.o);
  // Astra는 마지막으로 떨어진 쪽지를 내려다본다
  let last = -1;
  DROPS.forEach((T, i) => {
    if (t >= T) last = i;
  });
  const lookX = last < 0 ? cx(1) : cx(last + 2);

  return (
    <Stage bg="kraft" bgRect={[-300, -200, 2600, 1500]}>
      {/* 한 주 칸 */}
      {Array.from({length: 7}, (_, i) => {
        const d = cellsIn(i);
        return (
          <Cut key={i} x={cx(i)} y={CY + d.dy} z={d.z} o={d.o} s={d.s} j={0.5} seed={'s8c' + i}>
            <path d={roughRect(-CW / 2, -175, CW, 350, 10, 's8cell' + i, 1.3)} fill={C.cream} />
            <path d={roughRect(-CW / 2, -175, CW, 54, 10, 's8head' + i, 1.1)} fill={C.slate} />
          </Cut>
        );
      })}

      {/* 비밀번호 실험이 있던 칸 (다른 표시: 마커로 두른다) */}
      <Cut x={cx(0)} y={CY + 30} z={2} j={0.5} seed="s8-p0">
        <ThumbHand h={190} pressKey="7" press={0.5} phone={{cover: 1}} sleeve={C.navy} />
      </Cut>
      <Cut x={cx(1)} y={CY + 30} z={2} j={0.5} seed="s8-p1">
        <LockPhone h={200} cover={0.9} seed="s8l" />
      </Cut>
      <Stroke d={markerLoop((cx(0) + cx(1)) / 2, CY, 290, 215, 's8loop')} color={C.blueDeep} w={11} p={marks} />

      {/* 떨어지는 낯선 쪽지 */}
      {DROPS.map((T, i) => {
        if (t < T - 0.05) return null;
        const d = drop(t, T, 0.28, -160, 2);
        return (
          <Cut key={i} x={cx(i + 2)} y={CY + 40 + d.dy} r={(i % 2 ? 4 : -5) + (d.dy / 40)} s={d.s} z={d.z} o={d.o} j={0.8} seed={'s8s' + i}>
            <path d={roughRect(-82, -105, 164, 210, 8, 's8slip' + i, 1.4)} fill={SLIP[i]} />
            <Doodle i={i} />
          </Cut>
        );
      })}

      {/* 내려다보는 AI */}
      <Cut x={960} y={225} z={3} j={1} seed="s8-astra">
        <Astra size={270} look={[lookX - 960, 360]} lean={0.3} lid={1.2} />
      </Cut>
    </Stage>
  );
};
