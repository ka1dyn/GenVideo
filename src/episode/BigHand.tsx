import React from "react";
import { roughEllipse, roughPoly, type Pt } from "../engine/rough";
import { C } from "../tokens";

/** 손 모양: grip 종이 가장자리를 쥔 손, pinch 가는 실을 엄지와 검지로 집은 손 */
export type BigHandPose = "grip" | "pinch";
/** 그릴 조각: back 소매·손바닥·네 손가락, front 엄지, all 둘 다 */
export type BigHandPart = "all" | "front" | "back";

/** 얹을 자리. BigHand 기준 좌표 (r = 0, side right일 때. 손을 돌리면 같이 돌리고, left면 x 부호를 바꾼다) */
export const BIG_HAND = {
  /** grip: 종이 가장자리가 지나갈 y. 종이는 이 선에서 위(-y)로 뻗는다 */
  edgeY: 34,
  /** grip: 가장자리를 둘 수 있는 y 범위 [얕게, 깊게] */
  edgeRange: [12, 56],
  /** pinch: 손끝 아래 실 꼬리가 엄지 뒤에서 다시 보이는 점 */
  tail: [9, 44],
  /** 소매 끝 y. 여기가 화면 밖이어야 한다 */
  armEnd: 940,
} as const;

type Knot = [x: number, y: number, width: number];

/** 가운데 선(마디)과 폭으로 손가락 윤곽을 만든다. 끝은 둥글다. */
const finger = (knots: Knot[]): Pt[] => {
  const line: Knot[] = [];
  const at = (i: number) => knots[Math.max(0, Math.min(knots.length - 1, i))];
  for (let i = 0; i < knots.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 0; s < 5; s++) {
      const u = s / 5;
      const mix = (k: 0 | 1 | 2) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * u +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u);
      line.push([mix(0), mix(1), mix(2)]);
    }
  }
  line.push(knots[knots.length - 1]);
  const dir = line.map((_, i) => {
    const p = line[Math.max(0, i - 1)];
    const q = line[Math.min(line.length - 1, i + 1)];
    return Math.atan2(q[1] - p[1], q[0] - p[0]);
  });
  const cap = ([x, y, w]: Knot, from: number): Pt[] =>
    Array.from({ length: 9 }, (_, k) => {
      const a = from + (k / 8) * Math.PI;
      return [x + (Math.cos(a) * w) / 2, y + (Math.sin(a) * w) / 2];
    });
  const last = line.length - 1;
  const edge = (i: number, sign: 1 | -1): Pt => [
    line[i][0] + (Math.cos(dir[i] + (sign * Math.PI) / 2) * line[i][2]) / 2,
    line[i][1] + (Math.sin(dir[i] + (sign * Math.PI) / 2) * line[i][2]) / 2,
  ];
  const inner = line.map((_, i) => i).slice(1, last);
  return [
    ...cap(line[0], dir[0] + Math.PI / 2),
    ...inner.map((i) => edge(i, -1)),
    ...cap(line[last], dir[last] - Math.PI / 2),
    ...inner.reverse().map((i) => edge(i, 1)),
  ];
};

type Shape = {
  palm: Pt[];
  under: Knot[][];
  over: Knot[][];
  thumb: Knot[];
  nail: { x: number; y: number; r: number };
};

const SHAPE: Record<BigHandPose, Shape> = {
  grip: {
    palm: [
      [-66, 118],
      [-67, 140],
      [-61, 170],
      [-47, 200],
      [-43, 240],
      [43, 240],
      [48, 200],
      [64, 170],
      [70, 138],
      [64, 112],
      [33, 108],
      [0, 106],
      [-34, 110],
    ],
    under: [
      [
        [-50, 134, 33],
        [-51, 70, 34],
        [-53, 14, 30],
      ],
      [
        [-17, 130, 35],
        [-19, 50, 35],
        [-22, -32, 30],
      ],
      [
        [17, 130, 35],
        [17, 50, 36],
        [13, -46, 31],
      ],
      [
        [51, 134, 34],
        [53, 50, 34],
        [48, -24, 29],
      ],
    ],
    over: [],
    thumb: [
      [40, 166, 62],
      [62, 116, 52],
      [44, 52, 44],
      [4, 0, 38],
    ],
    nail: { x: 5, y: -2, r: -44 },
  },
  pinch: {
    palm: [
      [-74, 112],
      [-78, 138],
      [-68, 170],
      [-48, 200],
      [-43, 240],
      [43, 240],
      [47, 200],
      [60, 168],
      [52, 128],
      [38, 114],
      [20, 106],
      [0, 104],
    ],
    under: [
      [
        [8, 126, 36],
        [-22, 72, 36],
        [-21, 28, 33],
        [-4, -8, 27],
      ],
    ],
    over: [
      [
        [-68, 112, 30],
        [-62, 148, 27],
      ],
      [
        [-41, 98, 33],
        [-37, 146, 29],
      ],
      [
        [-11, 92, 34],
        [-9, 142, 30],
      ],
    ],
    thumb: [
      [38, 166, 58],
      [58, 112, 48],
      [48, 54, 40],
      [12, 3, 34],
    ],
    nail: { x: 13, y: 3, r: -42 },
  },
};

const CUFF: Pt[] = [
  [-62, 206],
  [62, 206],
  [65, 250],
  [-65, 250],
];
const SLEEVE: Pt[] = [
  [-64, 240],
  [64, 240],
  [88, BIG_HAND.armEnd],
  [-88, BIG_HAND.armEnd],
];

/**
 * 화면 밖에서 들어와 물건을 다루는 큰 손 하나 (손목과 긴 소매까지).
 * 기준점: 쥐는 점(엄지 끝)이 (0, 0). r = 0이면 팔은 아래(+y)로 뻗고 손끝은 위를 향한다. 손 길이 약 260, 소매는 y 206~940, 폭 130~176.
 * 종이나 실을 사이에 끼우려면 part="back", 물건, part="front" 차례로 그린다. 두 조각은 x, y, r, pose, side, seed를 똑같이 주고,
 * Cut으로 감쌀 때도 같은 seed와 j를 줘야 함께 떨린다. 엄지 그림자는 안에 있으니 front의 Cut은 z={0}.
 * 자리는 BIG_HAND의 좌표. 종이 가장자리는 팔과 수직에서 30도 안쪽으로 둔다.
 */
export const BigHand: React.FC<{
  seed: string;
  /** grip 종이 가장자리 쥐기, pinch 실 집기 */
  pose?: BigHandPose;
  /** 물건 뒤(back)와 앞(front)으로 나누어 그리기 */
  part?: BigHandPart;
  /** right는 손바닥이 보이는 오른손 (팔이 아래일 때 엄지가 화면 오른쪽), left는 뒤집은 왼손 */
  side?: "right" | "left";
  /** 손 전체 회전(도), 쥐는 점이 축. -90이면 팔이 화면 오른쪽, 90이면 왼쪽, 180이면 위로 뻗는다. Cut의 r로 돌리면 안쪽 그림자까지 돌아가니 여기로 돌린다 */
  r?: number;
  /** 피부색 */
  skin?: string;
  /** 피부의 진한 색 (손가락 사이) */
  skinShade?: string;
  /** 소매 색 */
  sleeve?: string;
  /** 소매 끝단 색 */
  sleeveDark?: string;
}> = ({
  seed,
  pose = "grip",
  part = "all",
  side = "right",
  r = 0,
  skin = C.skin,
  skinShade = C.skinShade,
  sleeve = C.navy,
  sleeveDark = C.navyDark,
}) => {
  const { palm, under, over, thumb, nail } = SHAPE[pose];
  const m = side === "left" ? -1 : 1;
  // 좌우는 점을 뒤집고 회전은 필터 안쪽에서 한다: 빛이 늘 왼쪽 위에서 온다
  const cut = (pts: Pt[], id: string, amp: number, seg?: number) =>
    roughPoly(
      pts.map(([x, y]): Pt => [x * m, y]),
      `${seed}${pose}${id}`,
      amp,
      seg,
    );
  const piece = (
    pts: Pt[],
    id: string,
    fill: string,
    amp = 0.6,
    stroke?: string,
    seg?: number,
  ) => (
    <g key={id} filter="url(#sh1)">
      <path
        transform={`rotate(${r})`}
        d={cut(pts, id, amp, seg)}
        fill={fill}
        stroke={stroke}
        strokeWidth={stroke ? 3 : undefined}
        strokeLinejoin="round"
      />
    </g>
  );
  return (
    <g>
      {part !== "front" ? (
        <g>
          {under.map((k, i) => piece(finger(k), "u" + i, skin, 0.6, skinShade))}
          <path
            transform={`rotate(${r})`}
            d={cut(palm, "palm", 0.8)}
            fill={skin}
          />
          {over.map((k, i) => piece(finger(k), "o" + i, skin, 0.6, skinShade))}
          {piece(SLEEVE, "sleeve", sleeve, 1.2, undefined, 70)}
          {piece(CUFF, "cuff", sleeveDark, 0.8, undefined, 40)}
        </g>
      ) : null}
      {part !== "back" ? (
        <g>
          {piece(finger(thumb), "thumb", skin)}
          {/* 엄지 뿌리의 그림자를 덮어 손바닥에서 이어져 나오게 한다 */}
          <path
            transform={`rotate(${r})`}
            d={roughEllipse(21 * m, 172, 36, 32, seed + "root", 0.4)}
            fill={skin}
          />
          <g
            transform={`rotate(${r}) translate(${nail.x * m} ${nail.y}) rotate(${nail.r * m})`}
          >
            <path
              d={roughEllipse(0, 0, 9, 12, seed + "nail", 0.4)}
              fill={C.white}
              opacity={0.5}
            />
          </g>
        </g>
      ) : null}
    </g>
  );
};
