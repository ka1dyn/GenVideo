import React from 'react';
import {Stage, Cut, Stroke, Tape} from '../../engine/paper';
import {roughRect, markerLoop} from '../../engine/rough';
import {useT, tw, kf, drop, prog, ease} from '../../engine/stop';
import {C} from '../../tokens';
import {LockPhone, DOTS} from '../../episode/LockPhone';

const PX = 1000;
const PY = 440;

/** "맞혔다는 이야기": 휴대폰 잠금 화면 위에 붙인 쪽지에 여섯 점이 꽉 차 있다. "아직 과장"에 쪽지가 뜯겨 나가고, 아래의 진짜 동그라미는 비어 있다. */
export const Scene01: React.FC = () => {
  const {t} = useT();
  const cam = {x: tw(t, 0, 2.7, 960, 1000), y: tw(t, 0, 2.7, 540, 480), s: tw(t, 0, 2.7, 1, 1.1)};
  const [dx, dy] = [0, DOTS[0][1]];
  const noteDrop = drop(t, 0.1, 0.3, -160, 2);
  // 뜯겨 나가는 쪽지
  const peel = t >= 2.7;
  const nx = kf(t, [[2.7, PX], [3.0, PX - 70], [3.5, 520]]);
  const ny = kf(t, [[2.7, PY + dy], [3.0, PY + dy - 70], [3.5, 650]], ease.io);
  const nr = kf(t, [[2.7, -1.5], [3.0, 14], [3.5, -14]]);
  const ns = kf(t, [[2.7, 1], [3.0, 1.2], [3.5, 1]]);
  const nz = t < 2.7 ? noteDrop.z : t < 3.35 ? 4 : 2;
  const noteX = peel ? nx : PX;
  const noteY = peel ? ny : PY + dy + noteDrop.dy;
  const noteS = peel ? ns : noteDrop.s;
  const noteR = peel ? nr : -1.5;
  return (
    <Stage cam={cam}>
      <Cut x={PX} y={PY} z={2} j={0.6} seed="outro-phone">
        <LockPhone seed="o1" />
      </Cut>
      <Cut x={noteX} y={noteY} r={noteR} s={noteS} z={nz} o={noteDrop.o} j={0.8} seed="outro-note">
        <path d={roughRect(-132, -42, 264, 84, 4, 'note', 1)} fill={C.yellowSoft} stroke={C.mustardDark} strokeWidth={2.5} />
        {DOTS.map(([x], i) => (
          <circle key={i} cx={x} cy={0} r={13} fill={C.ink} />
        ))}
        <g opacity={peel ? 0 : 1}>
          <Tape x={-70} y={-44} w={90} h={28} r={-6} seed="nt1" />
          <Tape x={78} y={-44} w={90} h={28} r={5} seed="nt2" />
        </g>
      </Cut>
      <Stroke d={markerLoop(PX, PY + dy, 138, 40, 'o1ring')} color={C.red} w={7} p={prog(t, 3.5, 4.0, ease.io)} />
    </Stage>
  );
};
