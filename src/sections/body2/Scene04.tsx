import React from 'react';
import {Cut, Stage, Stroke} from '../../engine/paper';
import {markerLoop, roughCircle} from '../../engine/rough';
import {arc, drop, ease, kf, pop, prog, useT} from '../../engine/stop';
import {lockDot, lockKey, LOCK, PIN_KEYS, type PinKey} from '../../episode/LockPhone';
import {ThumbHand} from '../../episode/ThumbHand';
import {C, FONTS} from '../../tokens';
import {camAt03, HAND_C, HAND_H, WristMarks} from './Scene03';

type Round = {key: PinKey; start: number; press: number; removals: [number, PinKey[]][]; show: number; tile: [number, number]};

const ORDER0: PinKey[] = ['0', '9', '3', '6', '2', '8', '7', '1', '5'];
/** 첫 자리: 천천히, 말에 맞춰 후보가 하나씩 꺼져 나간다 */
const R0: Round = {
  key: '4',
  start: 8.04,
  press: 8.45,
  removals: [
    [8.62, ['0', '9', '3']],
    [9.0, ['6', '2']],
    [9.4, ['8', '7']],
    [9.8, ['1']],
    [10.2, ['5']],
  ],
  show: 10.22,
  tile: [10.52, 10.98],
};
/** 나머지 다섯 자리: 같은 과정이 빠르게 */
const KEYS_REST: PinKey[] = ['1', '7', '9', '2', '3'];
const ROUNDS: Round[] = [
  R0,
  ...KEYS_REST.map((key, i): Round => {
    const rs = 11.02 + 0.42 * i;
    const others = PIN_KEYS.filter((k) => k !== key);
    return {
      key,
      start: rs,
      press: rs + 0.02,
      removals: [
        [rs + 0.02, others.slice(0, 3)],
        [rs + 0.06, others.slice(3, 6)],
        [rs + 0.1, others.slice(6)],
      ],
      show: rs + 0.1,
      tile: [rs + 0.24, rs + 0.42],
    };
  }),
];
const rOf = (t: number) => {
  let r = 0;
  ROUNDS.forEach((R, i) => {
    if (i > 0 && t >= R.start) r = i;
  });
  return r;
};

/** 8.04–13.31 작은 차이를 쌓아 가면 어떤 숫자를 눌렀는지 거꾸로 추정할 수 있습니다: 03의 손에서 이어져, 후보 키가 하나씩 꺼지고 남은 하나가 비밀번호 칸으로 들어간다. */
export const Scene04: React.FC = () => {
  const {t} = useT();
  const r = rOf(t);
  const R = ROUNDS[r];
  const filled = ROUNDS.filter((x) => t >= x.tile[1]).length;
  const pressK = r === 0 && t < R0.press ? '9' : R.key;
  const press = r === 0 && t < R0.press ? 1 : kf(t, [[R.press - 0.1, 0.2], [R.press + 0.04, 1]], ease.o);
  const g = prog(t, 8.04, 8.55, ease.io);
  const c3 = camAt03(8.04);
  const z = prog(t, 12.3, 12.95, ease.io);
  const cam = {
    x: c3.x + (1000 - c3.x) * g,
    y: (c3.y + (400 - c3.y) * g) * (1 - z) + 250 * z,
    s: (c3.s + (1.12 - c3.s) * g) * (1 - z) + 2.2 * z,
  };
  const k6 = HAND_H / LOCK.h;
  // 후보 표시(고리)와 꺼진 키(덮개): 폰 화면 위, 손 아래
  const overlay = (
    <>
      {PIN_KEYS.map((k, i) => {
        const [x, y] = lockKey(k);
        const capT = R.removals.find(([, ks]) => ks.includes(k))?.[0];
        const ringIn = r === 0 ? 8.2 + i * 0.03 : R.start;
        const isTarget = k === R.key;
        const capped = capT !== undefined && t >= capT;
        const d = capT !== undefined ? drop(t, capT, 0.12, -60) : null;
        const pulse = isTarget && r === 0 && t > 10.25 ? pop(t, 10.25) : 1;
        return (
          <g key={k}>
            {t >= ringIn && !capped && (
              <Cut x={x} y={y} s={r === 0 && t < ringIn + 0.2 ? pop(t, ringIn) : pulse} z={0} j={0.5} seed={`b204r${k}`}>
                <path d={roughCircle(0, 0, LOCK.keyR + 7, 'b204rg' + k, 1.2)} fill="none" stroke={C.yellow} strokeWidth={8} />
              </Cut>
            )}
            {capped && d && (
              <Cut x={x} y={y + d.dy} s={d.s} z={d.z} j={0.5} seed={`b204c${k}`}>
                <path d={roughCircle(0, 0, LOCK.keyR + 3, 'b204cp' + k, 1.2)} fill={C.ink2} />
              </Cut>
            )}
          </g>
        );
      })}
    </>
  );
  // 남은 키: 엄지 위로 큼직한 타일로 튀어 오르고, 타일이 비밀번호 동그라미로 날아간다
  const [ta, tb] = R.tile;
  const showing = t >= R.show && t < ta;
  const flying = t >= ta && t < tb;
  const from = lockKey(R.key, HAND_H);
  const to = lockDot(r, HAND_H);
  const u = prog(t, ta, tb, ease.io);
  const [fx, fy] = arc(u, HAND_C[0] + from[0], HAND_C[1] + from[1] - 40 * (1 - u), HAND_C[0] + to[0], HAND_C[1] + to[1], 70);
  const tileAt = (x: number, y: number, sc: number, key: string) => (
    <Cut x={x} y={y} s={sc} z={3} j={0.6} seed={key}>
      <path d={roughCircle(0, 0, LOCK.keyR + 2, key + 'c', 1.2)} fill={C.white} stroke={C.ink} strokeWidth={4} />
      <text y={18} textAnchor="middle" fontFamily={FONTS.stamp} fontSize={52} fill={C.ink}>{R.key}</text>
    </Cut>
  );
  return (
    <Stage bg="kraft" cam={cam} bgRect={[-480, -270, 2880, 1620]}>
      <Cut x={HAND_C[0]} y={HAND_C[1]} z={0} j={0.3} seed="b203">
        <ThumbHand pressKey={pressK} press={press} h={HAND_H} phone={{filled, children: overlay}} />
      </Cut>
      {t < 8.3 && <WristMarks t={8.0} />}
      <Stroke d={markerLoop(HAND_C[0], HAND_C[1] + lockDot(0, HAND_H)[1], 150, 40, 'b204loop')} color={C.red} w={9} p={prog(t, 13.02, 13.24, ease.o)} />
      {showing && tileAt(HAND_C[0] + from[0], HAND_C[1] + from[1] - 40, k6 * (r === 0 ? 1.7 : 1.5) * pop(t, R.show), `b204s${r}`)}
      {flying && tileAt(fx, fy, (1.5 - 0.7 * u) * k6, `b204t${r}`)}
    </Stage>
  );
};
