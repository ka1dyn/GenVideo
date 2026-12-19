import React from 'react';
import {Cut, PushPin, Stage, Stroke} from '../../engine/paper';
import {markerLoop} from '../../engine/rough';
import {drop, ease, kf, prog, tw, useT} from '../../engine/stop';
import {ClipCard, clipWidth} from '../../episode/ClipCard';
import type {PinKey} from '../../episode/LockPhone';
import {ThumbHand} from '../../episode/ThumbHand';
import {C} from '../../tokens';

const KEYS: PinKey[] = ['3', '7', '1', '9', '4', '6'];
export const CARD_H = 640;

/** 영상 창 안: 완전히 덮인 휴대폰과 엄지 (04, 05에서 같이 쓴다) */
export const ClipThumb: React.FC<{t: number; t0: number; period?: number; boil?: number}> = ({t, t0, period = 0.5, boil}) => {
  const n = Math.max(0, Math.floor((t - t0) / period));
  const u = ((t - t0) % period + period) % period / period;
  const press = u < 0.5 ? Math.sin((u / 0.5) * Math.PI * 0.5) : Math.max(0, 1 - (u - 0.5) / 0.3);
  return <ThumbHand h={310} pressKey={KEYS[n % KEYS.length]} press={press} cover={1} boil={boil} seed="clip" phone={{seed: 'clip'}} />;
};

/** 04 코르크 판 위의 영상 창: 완전히 가렸는데도 */
export const Scene04: React.FC = () => {
  const {t} = useT();
  const d = drop(t, 7.35, 0.3, -90, 2);
  const s = tw(t, 7.45, 9.85, 1, 1.12, ease.io);
  const w = clipWidth(CARD_H);
  const cx = 960;
  const cy = 470;
  const loop = markerLoop(cx + 16, cy + 6, 250, 262, 'in4-loop');
  return (
    <Stage bg="cork" cam={{x: 960, y: 500, s}}>
      <Cut x={cx} y={cy + d.dy} s={d.s} z={d.z} j={0.5} seed="clip4" o={d.o}>
        <ClipCard h={CARD_H} seed="in4" screen={C.slate} progress={kf(t, [[7.45, 0.3], [9.85, 0.42]])} boil={0.6}>
          <ClipThumb t={t} t0={7.7} />
        </ClipCard>
      </Cut>
      {t > 7.6 && (
        <>
          <PushPin x={cx - w / 2 + 14} y={cy - CARD_H / 2 + 14} seed="in4p1" />
          <PushPin x={cx + w / 2 - 14} y={cy - CARD_H / 2 + 14} seed="in4p2" color={C.blue} />
        </>
      )}
      <Stroke d={loop} color={C.red} w={11} p={prog(t, 8.78, 9.35, ease.io)} />
    </Stage>
  );
};
