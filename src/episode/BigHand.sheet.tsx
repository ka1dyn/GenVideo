import React from "react";
import { Cut } from "../engine/paper";
import { roughRect } from "../engine/rough";
import { Label, Sheet } from "../sheets/kit";
import { C } from "../tokens";
import { BIG_HAND, BigHand, type BigHandPose } from "./BigHand";

type Hand = Omit<React.ComponentProps<typeof BigHand>, "part" | "pose">;

/** 물건을 사이에 끼운 손 (장면에서 쓰는 차례 그대로) */
const Held: React.FC<
  Hand & { x: number; y: number; pose: BigHandPose; children: React.ReactNode }
> = ({ x, y, children, ...hand }) => (
  <g>
    <Cut x={x} y={y} z={3} j={0} seed={hand.seed}>
      <BigHand {...hand} part="back" />
    </Cut>
    {children}
    <Cut x={x} y={y} z={0} j={0} seed={hand.seed}>
      <BigHand {...hand} part="front" />
    </Cut>
  </g>
);

const Thread: React.FC<{ x: number; y: number; from: number; m: 1 | -1 }> = ({
  x,
  y,
  from,
  m,
}) => (
  <Cut x={x} y={y} z={1} j={0}>
    <path
      d={`M0,${from} L0,0 Q${6 * m},24 ${BIG_HAND.tail[0] * m},${BIG_HAND.tail[1]} T${4 * m},130`}
      fill="none"
      stroke={C.red}
      strokeWidth={5}
      strokeLinecap="round"
    />
  </Cut>
);

const judge = { sleeve: C.ink2, sleeveDark: C.ink };
const viewer = { sleeve: C.teal, sleeveDark: C.blueDeep };

/** 쥔 손과 집은 손, 좌우, 피부색, 두 배경 */
export const BigHandSheet: React.FC = () => (
  <Sheet title="BigHand">
    <rect x={0} y={560} width={1920} height={520} fill={C.shoeBrown} />
    {/* 소매가 옆 칸으로 넘어가지 않게 자른다 */}
    {[0, 560].map((oy) => (
      <clipPath key={oy} id={"bighand-grip-" + oy}>
        <rect x={0} y={oy} width={1110} height={560} />
      </clipPath>
    ))}
    {[0, 560].map((oy) => (
      <clipPath key={oy} id={"bighand-pinch-" + oy}>
        <rect x={1110} y={oy} width={810} height={560} />
      </clipPath>
    ))}
    {[0, 560].map((oy, i) => {
      const tone = i ? { skin: C.skin2, skinShade: C.skin2Shade } : {};
      const ink = i ? C.paper : C.ink2;
      const left = {
        ...judge,
        ...tone,
        seed: "jl" + i,
        side: "left",
        r: 62,
      } as const;
      const right = {
        ...judge,
        ...tone,
        seed: "jr" + i,
        side: "right",
        r: -62,
      } as const;
      const y = oy + 250;
      return (
        <g key={oy}>
          <g clipPath={`url(#bighand-grip-${oy})`}>
            <Cut x={420} y={y} z={3} j={0} seed={left.seed}>
              <BigHand {...left} part="back" />
            </Cut>
            <Cut x={780} y={y} z={3} j={0} seed={right.seed}>
              <BigHand {...right} part="back" />
            </Cut>
            <Cut x={600} y={y - 30} z={2} j={0}>
              <path
                d={roughRect(
                  -180 - BIG_HAND.edgeY,
                  -150,
                  360 + 2 * BIG_HAND.edgeY,
                  300,
                  0,
                  "p" + i,
                  1,
                )}
                fill={C.white}
              />
            </Cut>
            <Cut x={420} y={y} z={0} j={0} seed={left.seed}>
              <BigHand {...left} part="front" />
            </Cut>
            <Cut x={780} y={y} z={0} j={0} seed={right.seed}>
              <BigHand {...right} part="front" />
            </Cut>
          </g>
          <g clipPath={`url(#bighand-pinch-${oy})`}>
            {(["right", "left"] as const).map((side, k) => (
              <Held
                key={side}
                seed={"v" + i + k}
                pose="pinch"
                side={side}
                x={1300 + k * 360}
                y={y - 40}
                {...viewer}
                {...tone}
              >
                <Thread
                  x={1300 + k * 360}
                  y={y - 40}
                  from={-120}
                  m={k ? -1 : 1}
                />
              </Held>
            ))}
          </g>
          <Label x={600} y={oy + 50} color={ink}>
            grip
          </Label>
          <Label x={1480} y={oy + 50} color={ink}>
            pinch
          </Label>
        </g>
      );
    })}
  </Sheet>
);
