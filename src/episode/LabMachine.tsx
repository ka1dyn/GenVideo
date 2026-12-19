import React from 'react';
import {roughCircle, roughPoly, roughRect, type Pt} from '../engine/rough';
import {ease} from '../engine/stop';
import {C} from '../tokens';

// 연구실 전용 AI 기계: 덩치 큰 남색 함, 앞에 엄지 하나만 들어가는 좁은 입구. 눈과 얼굴은 없다.

/** 조립 부품 이름 (붙는 순서) */
export type LabPart = 'base' | 'body' | 'side' | 'gear' | 'top' | 'pipe' | 'port' | 'lamp';

/** 부품마다 붙는 구간: build가 [0]에서 [1]로 갈 때 위에서 내려와 붙는다 (build 0..1 기준) */
export const LAB_STEPS: Record<LabPart, [number, number]> = {
  base: [0, 0.12],
  body: [0.1, 0.3],
  side: [0.28, 0.42],
  gear: [0.4, 0.52],
  top: [0.5, 0.64],
  pipe: [0.62, 0.74],
  port: [0.72, 0.88],
  lamp: [0.86, 0.96],
};

/** build일 때 부품 하나의 진행도 0..1 (0 아직 없음, 1 붙음). 붙는 순간에 소리나 먼지를 맞출 때 쓴다 */
export const labPartAt = (build: number, part: LabPart) => {
  const [a, b] = LAB_STEPS[part];
  return Math.max(0, Math.min(1, (build - a) / (b - a)));
};

/** 엄지 입구(구멍) 가운데. 엄지 끝이 들어가는 자리 */
export const LAB_PORT = {x: -10, y: -250};
/** 엄지 입구 구멍의 폭, 높이 (px) */
export const LAB_PORT_SIZE = {w: 36, h: 58};
/** 깜빡이 램프 가운데 */
export const LAB_LAMP = {x: 82, y: -316};
/** 톱니바퀴 가운데 (오른쪽 옆 상자의 창) */
export const LAB_GEAR = {x: 256, y: -330};
/** 몸통 좌우 끝 x와 기계 꼭대기 y (굴뚝 끝) */
export const LAB_BOX = {left: -246, right: 302, top: -650};

/** 장면이 부품 하나에 더하는 위치, 각도, 불투명도 */
export type LabPartPose = {dx?: number; dy?: number; r?: number; o?: number};

const gearPath = (cx: number, cy: number, rOut: number, rIn: number, n: number): Pt[] => {
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2;
    const w = (Math.PI * 2) / n;
    for (const [k, rr] of [
      [0.0, rIn],
      [0.15, rOut],
      [0.5, rOut],
      [0.65, rIn],
    ] as const) {
      const a = a0 + k * w;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
  }
  return pts;
};

// 부품마다 회전 중심
const PIVOT: Record<LabPart, Pt> = {
  base: [0, -25],
  body: [0, -250],
  side: [256, -320],
  gear: [LAB_GEAR.x, LAB_GEAR.y],
  top: [80, -500],
  pipe: [-150, -560],
  port: [LAB_PORT.x, LAB_PORT.y],
  lamp: [LAB_LAMP.x, LAB_LAMP.y],
};

/**
 * 몇 년 전 연구실에서 한 가지 일(엄지로 누른 숫자 알아맞히기)만을 위해 따로 만든 전용 AI 기계. 덩치 큰 남색 함에 엄지 하나 들어가는 좁은 입구, 옆 상자 창의 톱니바퀴, 굴뚝, 입구 옆 작은 램프. 눈, 얼굴, 글자 없음.
 * 기준점: 바닥 가운데 (0, 0). 폭 약 550px (x -246..302), 높이 약 650px. 좌표: LAB_PORT, LAB_PORT_SIZE, LAB_LAMP, LAB_GEAR, LAB_BOX, LAB_STEPS, labPartAt(build, part).
 * 조립: build 0..1로 부품이 LAB_STEPS 순서대로 위에서 떨어져 붙는다 (떠 있는 동안 높은 그림자). 장면이 직접 움직이려면 drop={0}과 parts로 부품마다 위치를 준다. 옆으로 밀려 나갈 때는 build 1 그대로 Cut을 옮기면 한 덩어리로 간다.
 */
export const LabMachine: React.FC<{
  /** 조립 진행도 0..1. 0 아무것도 없음, 1 다 만들어짐. 부품이 붙는 구간은 LAB_STEPS */
  build?: number;
  /** 부품이 떨어지기 시작하는 높이 (px, 붙는 자리 위로). 0이면 자동 낙하 없이 제자리에 나타난다 */
  drop?: number;
  /** 부품마다 장면이 더하는 위치(dx, dy px), 각도(r 도, 부품 가운데 기준), 불투명도(o 0..1). 보이는지는 여전히 build가 정한다 */
  parts?: Partial<Record<LabPart, LabPartPose>>;
  /** 엄지 입구 옆 램프가 켜졌나. 깜빡임은 장면이 이 값을 껐다 켜서 준다 */
  lamp?: boolean;
  /** 톱니바퀴 회전 각도 (도). 돌릴 때 장면이 늘린다 */
  gear?: number;
  /** 도형 seed. 같은 seed면 늘 같은 모양 */
  seed?: string;
}> = ({build = 1, drop = 220, parts = {}, lamp = false, gear = 0, seed = 'lab'}) => {
  const s = seed;
  const P = LAB_PORT;
  const PS = LAB_PORT_SIZE;
  const L = LAB_LAMP;
  const G = LAB_GEAR;

  const draw: Record<LabPart, React.ReactNode> = {
    base: (
      <g>
        {/* 바퀴 넷 (앞에서 둘이 보인다) */}
        {[-190, -70, 70, 190].map((x, i) => (
          <g key={i}>
            <path d={roughRect(x - 10, -36, 20, 18, 3, s + 'cast' + i, 0.3)} fill={C.grayDark} />
            <path d={roughCircle(x, -16, 16, s + 'wh' + i, 0.4)} fill={C.ink} />
            <path d={roughCircle(x - 3, -19, 5, s + 'whc' + i, 0.3)} fill={C.gray} />
          </g>
        ))}
        {/* 받침판 */}
        <path d={roughRect(-246, -66, 492, 34, 5, s + 'plinth', 0.9)} fill={C.ink2} />
        <path d={roughRect(-238, -64, 476, 8, 3, s + 'plinthHi', 0.4)} fill={C.grayDark} />
      </g>
    ),
    body: (
      <g>
        {/* 몸통 함 */}
        <path d={roughPoly([[-228, -456], [228, -456], [232, -60], [-232, -60]], s + 'body', 1.1)} fill={C.navy} />
        {/* 왼쪽 위 빛 받는 모서리 */}
        <path d={roughRect(-224, -452, 448, 12, 4, s + 'bodyHi', 0.5)} fill={C.denim} />
        {/* 아래 문짝: 경첩과 손잡이 */}
        <g filter="url(#sh1)">
          <path d={roughRect(-196, -170, 392, 92, 6, s + 'door', 0.7)} fill={C.navyDark} />
          <path d={roughRect(-60, -132, 120, 16, 7, s + 'handle', 0.4)} fill={C.gray} />
          <path d={roughRect(-210, -160, 18, 26, 3, s + 'hinge1', 0.3)} fill={C.gray} />
          <path d={roughRect(-210, -116, 18, 26, 3, s + 'hinge2', 0.3)} fill={C.gray} />
        </g>
        {/* 왼쪽 환기구 */}
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={roughRect(-196, -392 + i * 26, 82, 12, 5, s + 'vent' + i, 0.3)} fill={C.navyDark} />
        ))}
        {/* 모서리 리벳 */}
        {(
          [
            [-210, -438],
            [210, -438],
            [-210, -194],
            [210, -194],
          ] as Pt[]
        ).map(([x, y], i) => (
          <path key={i} d={roughCircle(x, y, 6, s + 'rv' + i, 0.3)} fill={C.gray} />
        ))}
      </g>
    ),
    side: (
      <g>
        {/* 오른쪽 옆 상자 (톱니 창) */}
        <path d={roughRect(212, -420, 90, 200, 8, s + 'side', 0.8)} fill={C.slate} />
        <path d={roughCircle(G.x, G.y, 36, s + 'win', 0.5)} fill={C.night} />
        {/* 옆 상자에서 굴러 나온 굵은 전선 다발 */}
        <path d={roughRect(232, -226, 14, 166, 6, s + 'wire1', 0.4)} fill={C.ink} />
        <path d={roughRect(252, -226, 14, 166, 6, s + 'wire2', 0.4)} fill={C.redDark} />
      </g>
    ),
    gear: (
      <g filter="url(#sh1)">
        <g transform={`rotate(${gear} ${G.x} ${G.y})`}>
          <path d={roughPoly(gearPath(G.x, G.y, 31, 23, 9), s + 'gear', 0.4, 8)} fill={C.mustard} />
          <path d={roughCircle(G.x, G.y, 10, s + 'hub', 0.3)} fill={C.mustardDark} />
          <path d={roughRect(G.x - 3, G.y - 21, 6, 10, 2, s + 'mark', 0.2)} fill={C.mustardDark} />
        </g>
        <path d={roughCircle(G.x, G.y, 5, s + 'axle', 0.2)} fill={C.ink} />
      </g>
    ),
    top: (
      <g>
        {/* 윗상자 */}
        <path d={roughRect(-40, -548, 240, 96, 8, s + 'top', 0.9)} fill={C.grayLight} />
        <path d={roughRect(-34, -546, 228, 8, 3, s + 'topHi', 0.4)} fill={C.white} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={roughRect(-16 + i * 34, -522, 14, 50, 6, s + 'slot' + i, 0.3)} fill={C.grayDark} />
        ))}
      </g>
    ),
    pipe: (
      <g>
        {/* 굴뚝 */}
        <path d={roughRect(-176, -622, 52, 170, 6, s + 'pipe', 0.7)} fill={C.grayDark} />
        <path d={roughRect(-196, -650, 92, 34, 6, s + 'cap', 0.6)} fill={C.ink2} />
        <path d={roughRect(-176, -566, 52, 12, 3, s + 'band1', 0.3)} fill={C.ink2} />
        <path d={roughRect(-176, -510, 52, 12, 3, s + 'band2', 0.3)} fill={C.ink2} />
      </g>
    ),
    port: (
      <g filter="url(#sh1)">
        {/* 엄지 입구: 볼트 박힌 세로 판, 엄지 모양 홈, 그 안의 좁은 구멍, 아래 손 받침 */}
        <path d={roughRect(P.x - 58, P.y - 86, 116, 170, 12, s + 'plate', 0.6)} fill={C.mustard} />
        {(
          [
            [-44, -72],
            [44, -72],
            [-44, 70],
            [44, 70],
          ] as Pt[]
        ).map(([x, y], i) => (
          <path key={i} d={roughCircle(P.x + x, P.y + y, 5.5, s + 'pb' + i, 0.3)} fill={C.mustardDark} />
        ))}
        <path d={roughRect(P.x - 31, P.y - 58, 62, 112, 31, s + 'groove', 0.5)} fill={C.ink2} />
        <path d={roughRect(P.x - PS.w / 2, P.y - PS.h / 2, PS.w, PS.h, PS.w / 2, s + 'hole', 0.4)} fill={C.night} />
        <path d={roughRect(P.x - 70, P.y + 80, 140, 18, 5, s + 'rest', 0.5)} fill={C.grayLight} />
      </g>
    ),
    lamp: (
      <g filter="url(#sh1)">
        <path d={roughCircle(L.x, L.y, 17, s + 'lampR', 0.4)} fill={C.ink} />
        <path d={roughCircle(L.x, L.y, 11, s + 'lamp', 0.4)} fill={lamp ? C.red : C.redDark} />
        {lamp && <path d={roughCircle(L.x - 3, L.y - 4, 4, s + 'lampH', 0.3)} fill={C.yellowSoft} />}
        {lamp && <circle cx={L.x} cy={L.y} r={24} fill="none" stroke={C.red} strokeWidth={4} opacity={0.5} />}
      </g>
    ),
  };

  // 뒤에서 앞 순서로 그린다 (굴뚝과 윗상자는 몸통 뒤)
  const order: LabPart[] = ['pipe', 'top', 'body', 'side', 'gear', 'base', 'port', 'lamp'];

  return (
    <g>
      {order.map((k) => {
        const u = labPartAt(build, k);
        if (u <= 0) return null;
        const q = parts[k] ?? {};
        const fall = drop > 0 && u < 1 ? -drop * (1 - ease.i2(u)) : 0;
        const air = u < 1 && drop > 0;
        const dx = q.dx ?? 0;
        const dy = (q.dy ?? 0) + fall;
        const o = (q.o ?? 1) * Math.min(1, drop > 0 ? u * 4 : 1);
        const [px, py] = PIVOT[k];
        return (
          <g key={k} transform={`translate(${dx.toFixed(1)} ${dy.toFixed(1)}) rotate(${q.r ?? 0} ${px} ${py})`} opacity={o} filter={air ? 'url(#sh2)' : undefined}>
            {draw[k]}
          </g>
        );
      })}
    </g>
  );
};
