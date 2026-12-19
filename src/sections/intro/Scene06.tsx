import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughCircle} from '../../engine/rough';
import {drop, ease, kf, pop, prog, rnd, tw, useT} from '../../engine/stop';
import {ClipCard} from '../../episode/ClipCard';
import {Pen} from '../../episode/Pen';
import {ShredStrips} from '../../episode/ShredStrips';
import {ThumbHand} from '../../episode/ThumbHand';
import {C} from '../../tokens';
import {MiniClip} from './common';

const COLS = 11;
const ROWS = 7;
const DX = 224;
const DY = 182;
const CARD_H = 150;
const PHONE_X = -44;
const DOTS_X = 42;
const dotX = (i: number) => DOTS_X + (i - 2.5) * 15.5;
const DIM = 'in6-dim';

/**
 * 06 한 호흡 (12.2~끝): 영상 창이 복제돼 벽을 메우고, 카메라가 그중 한 편으로 곧장 파고든다.
 * 재생 막대가 끝까지 달리고, 동그라미가 도드라진 뒤 휴대폰과 동그라미가 영상 밖으로 떨어지며 뒤에 숨어 있던 손, 펜, 파쇄 띠가 드러난다.
 */
export const Scene06: React.FC = () => {
  const {t} = useT();
  const hero = drop(t, 12.2, 0.32, 300, 2);
  const s = t < 15.9 ? tw(t, 13.05, 14.75, 2.4, 1, ease.io) : tw(t, 15.9, 19.4, 1, 6.6, ease.io);
  const progress = kf(t, [[16.6, 0.42], [18.9, 1]], ease.io);

  // 점 동그라미: 17.0부터 하나씩, 20.04 "비밀번호가"에 도드라지고, 20.5부터 휴대폰과 함께 떨어진다
  const emph = tw(t, 20.0, 20.25, 0, 1, ease.back) * (1 - prog(t, 20.45, 20.5));
  const fall = (lag: number) => prog(t, 20.5 + lag, 20.95 + lag, ease.i);
  const out = t >= 20.5; // 영상 밖으로 나간 뒤에는 카드 바깥에 그린다

  // 숨어 있던 것: 20.2부터 아래 가장자리에서 삐죽, 20.6부터 올라온다
  const rise = t < 20.2 ? 90 : t < 20.45 ? tw(t, 20.2, 20.45, 90, 62, ease.o) : tw(t, 20.6, 21.1, 62, 0, ease.o);

  const phone = (
    <ThumbHand h={90} pressKey="7" press={Math.abs(Math.sin(t * 6))} cover={1} seed="clip" phone={{seed: 'clip'}} />
  );
  const dot = (i: number, dy = 0, k = 1) => (
    <Cut key={i} x={dotX(i)} y={dy} s={k} z={0} j={0.2} seed={'d6' + i}>
      <path d={roughCircle(0, 0, 6.5, 'in6d' + i, 0.4)} fill={C.white} stroke={C.ink2} strokeWidth={1.4} />
    </Cut>
  );

  const cells: React.ReactNode[] = [];
  const maxRing = t > 17.6 ? 1 : 9;
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const dx = i - 5;
      const dy = j - 3;
      if (dx === 0 && dy === 0) continue;
      const x = 960 + dx * DX;
      const y = 540 + dy * DY;
      if (y < 270 && x < 820) continue; // 태그 자리
      const ring = Math.max(Math.abs(dx), Math.abs(dy));
      if (ring > maxRing) continue;
      const t0 = 13.1 + ring * 0.17 + rnd('w6' + i + '_' + j) * 0.1;
      if (t < t0) continue;
      const wave = t > 14.88 && t < 15.7 ? Math.sin((t - 14.88) * 6 - i * 0.55) * (t < 15.4 ? 7 : 3) : 0;
      cells.push(
        <Cut key={i + '_' + j} x={x} y={y + wave} s={Math.max(0.01, pop(t, t0))} z={2} j={0.6} seed={'c6' + i + j}>
          <MiniClip h={CARD_H} seed={'w6' + ((i * 7 + j * 3) % 9)} pick={i * 3 + j} />
        </Cut>,
      );
    }
  }

  return (
    <Stage bg="blueprint" cam={{x: 960, y: 543, s}} bgRect={[-600, -400, 3200, 1900]}>
      <defs>
        <filter id={DIM} x="-20%" y="-20%" width="140%" height="140%">
          <feColorMatrix type="matrix" values="0.88 0 0 0 0  0 0.88 0 0 0  0 0 0.92 0 0.02  0 0 0 1 0" />
        </filter>
        <clipPath id="in6-phclip">
          <rect x={-50} y={-49} width={80} height={98} />
        </clipPath>
      </defs>
      {cells}
      <Cut x={960} y={540 + hero.dy} s={hero.s} z={hero.z} o={hero.o} j={t > 15.9 ? 0.2 : 0.6} seed="hero6">
        <ClipCard h={CARD_H} seed="in4" screen={C.slate} progress={progress} boil={0.4}>
          {/* 뒤에 숨어 있던 것: 어둡게 */}
          <g filter={`url(#${DIM})`}>
            <Cut x={-66} y={rise - 14} z={0} j={0.3} seed="h6">
              <ThumbHand h={66} pressKey="5" press={0.7} seed="in6h" boil={0.8} />
            </Cut>
            <Cut x={6} y={rise - 6} r={18} z={0} j={0.3} seed="p6">
              <Pen len={84} angle={90} seed="in6pen" />
            </Cut>
            <Cut x={70} y={rise - 10} s={0.4} z={0} j={0.3} seed="s6">
              <ShredStrips kind="handful" seed="in6s" boil={0.6} />
            </Cut>
          </g>
          {!out && (
            <>
              <Cut x={PHONE_X} y={0} z={0} j={0.2} seed="ph6">
                {phone}
              </Cut>
              {[0, 1, 2, 3, 4, 5].map((i) => (t >= 17.0 + i * 0.12 ? dot(i, -Math.sin(prog(t, 20.04 + i * 0.07, 20.04 + i * 0.07 + 0.3) * Math.PI) * 6, pop(t, 17.0 + i * 0.12) * (1 + 0.35 * emph)) : null))}
            </>
          )}
        </ClipCard>
      </Cut>
      {/* 영상 밖으로 떨어져 나가는 휴대폰과 동그라미 */}
      {out && (
        <>
          <Cut x={960 + PHONE_X + 14 * fall(0)} y={540 + 190 * fall(0)} r={12 * fall(0)} z={3} j={0.2} seed="phf">
            <g clipPath="url(#in6-phclip)">{phone}</g>
          </Cut>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Cut key={i} x={960 + dotX(i) + (i - 2.5) * 10 * fall(i * 0.03)} y={540 + 190 * fall(i * 0.03)} s={1.35} z={3} j={0.2} seed={'df' + i}>
              <path d={roughCircle(0, 0, 6.5, 'in6d' + i, 0.4)} fill={C.white} stroke={C.ink2} strokeWidth={1.4} />
            </Cut>
          ))}
        </>
      )}
    </Stage>
  );
};
