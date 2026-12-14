import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughRect} from '../../engine/rough';
import {kf, pop, tw, useT, ease} from '../../engine/stop';
import {CAST, FACE, POSE, stride} from '../../shared/characters/presets';
import {Person} from '../../shared/characters/Person';
import {CaseFile} from '../../episode/CaseFile';
import {C} from '../../tokens';
import {LAWYER} from './lawyer';
import {CourtBuilding} from './parts';

const Flag: React.FC = () => (
  <g>
    <rect x={-3} y={-330} width={6} height={330} fill={C.grayDark} />
    <path d={roughRect(3, -330, 170, 105, 2, 'flag', 1)} fill={C.white} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={roughRect(3, -322 + i * 28, 170, 12, 1, 'fs' + i, 0.5)} fill={C.redDark} />
    ))}
    <path d={roughRect(3, -330, 72, 62, 1, 'cant', 0.6)} fill={C.navy} />
    {[0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={20 + c * 20} cy={-312 + r * 18} r={3.5} fill={C.white} />),
    )}
  </g>
);

/** 07 2023년 미국 변호사: 법원 앞에 도착해 가방에서 서류를 꺼낸다 */
export const Scene07: React.FC = () => {
  const {t} = useT();
  const x = kf(t, [[19.2, 230], [21.0, 790]], ease.lin);
  const walking = t < 21.05;
  const tieBob = 0;
  const out = tw(t, 21.15, 21.5, 0, 1, ease.o);
  const doc = <g transform="translate(0,-90) scale(0.3)"><CaseFile part="all" open={0} seed="six" /></g>;
  const bag = (
    <g>
      <path d={roughRect(-62, -34, 124, 92, 8, 'bag', 1)} fill={C.shoeBrown} />
      <path d={roughRect(-22, -52, 44, 22, 8, 'bagh', 0.8)} fill="none" stroke={C.ink2} strokeWidth={7} />
    </g>
  );
  return (
    <Stage bg="cream">
      <Cut x={1380} y={850} s={1.1} z={1} j={0.2} seed="court07">
        <CourtBuilding />
      </Cut>
      <Cut x={850} y={850} z={1} j={0.2} seed="flag07">
        <Flag />
      </Cut>
      <Cut x={x} y={850} s={0.95} seed="law07">
        <Person
          uid="intro-law07"
          look={LAWYER}
          {...POSE.idle}
          {...FACE.neutral}
          {...(walking ? stride(t, 19.2, 21.0, 7) : {})}
          armL={walking ? 18 : 18}
          elbowL={walking ? 20 : 20}
          holdL={bag}
          {...(out > 0 ? {armR: 100 + 20 * out, elbowR: -40} : {})}
          holdR={out > 0 ? doc : undefined}
          mouth="flat"
          eyes="open"
        />
      </Cut>
      <Cut x={x} y={850 + tieBob} s={0.95} seed="tie07">
        <path d="M-9,-412 L9,-412 L12,-350 L0,-332 L-12,-350 Z" fill={C.navyDark} />
      </Cut>
    </Stage>
  );
};
