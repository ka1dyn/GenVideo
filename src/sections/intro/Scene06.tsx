import React from 'react';
import {Cut, Stage} from '../../engine/paper';
import {roughCircle, roughRect} from '../../engine/rough';
import {kf, pop as popRaw, tw, useT, ease} from '../../engine/stop';
import {AiModel, aiHandAt, aiReach} from '../../episode/AiModel';
import {CaseFile} from '../../episode/CaseFile';
import {CAST, FACE, POSE, blinking} from '../../shared/characters/presets';
import {Person} from '../../shared/characters/Person';
import {C} from '../../tokens';

const R = 300;
const TABLE = {x: 960, y: 730};
const LENS_ON = {x: 960, y: 560};
const AI = {x: 260, y: 850, s: 1.1};

/** 렌즈 안(렌즈 중심 기준 좌표)에만 있는 것들 */
const Seen: React.FC<{t: number}> = ({t: tt}) => {
  const t = tt;
  const pop = (x: number, t0: number) => (x < t0 ? 0 : popRaw(x, t0));
  const ty = TABLE.y - LENS_ON.y;
  return (
    <g>
      {[0, 1, 2, 3].map((i) => (
        <Cut key={i} x={-165 + i * 4} y={ty - 12 - i * 18} r={-5 + i * 3} s={pop(t, 15.3 + i * 0.1)} z={1} j={0.5} seed={'pp' + i}>
          <path d={roughRect(-90, -10, 180, 16, 2, 'pp' + i, 0.6)} fill={C.white} />
        </Cut>
      ))}
      <Cut x={-55} y={ty - 132} s={pop(t, 15.45) * 0.52} z={2} j={0.5} seed="cfa">
        <CaseFile part="all" open={0} seed="six" />
      </Cut>
      <Cut x={150} y={ty - 132} s={pop(t, 15.6) * 0.52} z={2} j={0.5} seed="cfb">
        <CaseFile part="all" open={0} seed="six2" />
      </Cut>
      {[0, 1].map((i) => (
        <Cut key={i} x={190 + i * 5} y={ty - 40 - i * 4} s={pop(t, 15.85 + i * 0.1)} z={1} j={0.5} seed={'bks' + i}>
          <path d={roughRect(-22, -58 + i * 6, 44, 58 - i * 6, 3, 'bks' + i, 1)} fill={i ? C.green : C.orange} />
        </Cut>
      ))}
      <Cut x={-60} y={ty - 150} s={pop(t, 15.75)} z={1} j={0.5} seed="bk">
        <path d={roughRect(-26, -90, 52, 90, 3, 'bk1', 1)} fill={C.mustard} />
        <path d={roughRect(-18, -82, 36, 6, 1, 'bk1b', 0.3)} fill={C.white} />
      </Cut>
    </g>
  );
};

/** 06 환각: AI가 렌즈를 대면 책상 위에 논문과 판례가 가득하고, 렌즈를 치우면 같은 책상이 텅 비어 있다 */
export const Scene06: React.FC = () => {
  const {t, idx} = useT();
  // 렌즈 위치와 크기: 처음엔 AI 쪽에서 올라와 책상 앞에 자리 잡고, 16.9에 치워진다
  const k1 = tw(t, 13.9, 14.5, 0, 1, ease.o);
  const k2 = tw(t, 16.9, 17.5, 0, 1, ease.io);
  const lx = LENS_ON.x + (520 - LENS_ON.x) * k2 - (1 - k1) * 300;
  const ly = LENS_ON.y + (330 - LENS_ON.y) * k2 + (1 - k1) * 120;
  const ls = (0.75 + 0.25 * k1) * (1 - 0.6 * k2);
  const show = t > 13.9;
  const aiPose = aiReach('R', [190 - 120 * k2, -230 + 60 * k2], -1);
  const [hx, hy] = aiHandAt('R', aiPose);
  const hand = {x: AI.x + hx * AI.s, y: AI.y + hy * AI.s};
  const edge = {x: lx - R * ls, y: ly};
  const shrug = t > 17.8;
  const lookDown = t > 16.9;
  return (
    <Stage bg="sky">
      <Cut x={TABLE.x} y={TABLE.y + 16} z={1} j={0.3} seed="tbl">
        <path d={roughRect(-440, -16, 880, 30, 3, 'tt', 1)} fill={C.kraftDark} />
        <path d={roughRect(-410, 14, 30, 150, 2, 'tl1', 1)} fill={C.kraftDark} />
        <path d={roughRect(380, 14, 30, 150, 2, 'tl2', 1)} fill={C.kraftDark} />
      </Cut>
      <Cut x={AI.x} y={AI.y} s={AI.s} seed="ai06">
        <AiModel seed="ai06" {...aiPose} blink={blinking(idx, 6)} gaze={[0.3, 0]} />
      </Cut>
      {show && (
        <>
          <Cut x={(hand.x + edge.x) / 2} y={(hand.y + edge.y) / 2} r={(Math.atan2(edge.y - hand.y, edge.x - hand.x) * 180) / Math.PI} z={2} j={0.4} seed="stick">
            <path d={roughRect(-Math.hypot(edge.x - hand.x, edge.y - hand.y) / 2, -8, Math.hypot(edge.x - hand.x, edge.y - hand.y), 16, 5, 'hd', 1)} fill={C.brassDark} />
          </Cut>
          <Cut x={lx} y={ly} s={ls} z={3} j={0.8} seed="lens">
            <defs>
              <clipPath id="intro06-lens">
                <circle cx={0} cy={0} r={R - 14} />
              </clipPath>
            </defs>
            <g clipPath="url(#intro06-lens)">
              <Seen t={t} />
            </g>
            <path d={`${roughCircle(0, 0, R + 10, 'lensA', 1.5)} ${roughCircle(0, 0, R - 14, 'lensB', 1.2)}`} fill={C.brass} fillRule="evenodd" />
          </Cut>
        </>
      )}
      <Cut x={1660} y={860} seed="wom06">
        <Person
          uid="intro-wom06"
          look={CAST.woman}
          {...POSE.idle}
          {...(shrug ? {armL: 35, armR: 35, elbowL: -100, elbowR: -100} : {})}
          {...(shrug ? FACE.worried : FACE.smile)}
          gaze={[-0.9, lookDown ? 0.3 : 0]}
          blink={blinking(idx, 7)}
        />
      </Cut>
    </Stage>
  );
};
