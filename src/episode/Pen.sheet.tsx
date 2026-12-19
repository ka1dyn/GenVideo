import React from 'react';
import {Cut} from '../engine/paper';
import {Label, Sheet, type Panel} from '../sheets/kit';
import {C} from '../tokens';
import {Pen, PenHand, penHandPoints, penKnob} from './Pen';

const ZOOM_LEN = 4900;

/** 펜 (책상), 펜을 쥔 손 (cream, kraft, dark), 꼭지 확대 */
export const PenSheet: React.FC = () => {
  const panels: Panel[] = [
    {bg: 'kraft', x: 980, y: 110, w: 450, h: 950},
    {bg: 'dark', x: 1450, y: 110, w: 450, h: 950},
  ];
  const zk = penKnob(ZOOM_LEN, 15);
  const hands: [number, number, number, string][] = [
    [720, 230, 20, C.ink2],
    [1170, 230, 8, C.ink2],
    [1640, 230, 32, C.paper],
  ];
  return (
    <Sheet title="Pen · PenHand" panels={panels}>
      <defs>
        <clipPath id="penSheetZoom">
          <rect x={60} y={500} width={520} height={540} />
        </clipPath>
      </defs>
      <Cut x={320} y={260} z={2} j={0} seed="desk">
        <Pen seed="desk" />
      </Cut>
      <Label x={320} y={340}>Pen (len 300, angle 90)</Label>
      <rect x={60} y={500} width={520} height={540} fill={C.kraftLight} />
      <g clipPath="url(#penSheetZoom)">
        <Cut x={320 - zk[0]} y={700 - zk[1]} z={2} j={0} seed="zoom">
          <Pen len={ZOOM_LEN} angle={15} seed="zoom" />
        </Cut>
      </g>
      <Label x={320} y={480}>꼭지 확대 (len 4900)</Label>
      {hands.map(([x, y, tilt, col], i) => {
        const p = penHandPoints(tilt);
        return (
          <g key={i}>
            <Cut x={x} y={y} z={2} j={0} seed={'h' + i}>
              <PenHand tilt={tilt} seed={'h' + i} />
            </Cut>
            <circle cx={x + p.wrist[0]} cy={y + p.wrist[1]} r={6} fill={C.yellow} />
            <circle cx={x + p.tip[0]} cy={y + p.tip[1]} r={6} fill={C.green} />
            <circle cx={x + p.grip[0]} cy={y + p.grip[1]} r={6} fill={C.blueLight} />
            <Label x={x} y={1010} color={col}>
              PenHand tilt {tilt}
            </Label>
          </g>
        );
      })}
      <Cut x={1205} y={940} z={2} j={0} seed="dk">
        <Pen seed="dk" angle={84} />
      </Cut>
      <Cut x={1675} y={940} z={2} j={0} seed="dd">
        <Pen seed="dd" angle={-96} />
      </Cut>
    </Sheet>
  );
};
