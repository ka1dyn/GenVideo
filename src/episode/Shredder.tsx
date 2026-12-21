import React from 'react';
import {roughCircle, roughPoly, roughRect, type Pt} from '../engine/rough';
import {jit, rnd, useT} from '../engine/stop';
import {C, FONTS} from '../tokens';

// 사무용 종이 파쇄기 (머리 + 받침 기둥 + 뚫린 창이 있는 통), 통 속 조각 더미, 파쇄되는 서류 네 장.

/**
 * 파쇄기 좌표 (Shredder 기준점 = 통 바닥 가운데, s = 1 기준. Cut s로 키우면 같이 곱한다).
 * slot: 투입구 (서류 기준점을 여기에 둔다), w는 투입구 폭.
 * binTop: 통 윗면(테두리) 높이와 폭. pile: 통 속 더미의 바닥 y와 폭 (StripPile을 따로 세워 맞출 때).
 * mouth: 머리 밑 조각이 나오는 입의 y. height: 전체 높이.
 */
export const SHRED = {
  slot: {x: 0, y: -500, w: 290},
  binTop: {y: -210, w: 340},
  pile: {y: -10, w: 300},
  mouth: {y: -362},
  height: 512,
} as const;

/** 조각 띠 흐름 속도 (flow 1당 px) */
const FLOW_PX = 170;

/**
 * 흐름 위치: 시간 t를 방향 구간대로 적분한 값. Shredder의 flow에 그대로 넣는다.
 * turns: [[시작 초, 방향 1 | -1 | 0], ...] 시작 초 순서대로. 첫 구간 이전은 멈춤.
 * 방향이 바뀌어도 값이 이어지므로 조각 띠가 튀지 않는다.
 */
export const shredFlow = (t: number, turns: Array<[number, number]>) => {
  let pos = 0;
  for (let i = 0; i < turns.length; i++) {
    const [t0, d] = turns[i];
    const t1 = i + 1 < turns.length ? turns[i + 1][0] : Infinity;
    if (t <= t0) break;
    pos += d * (Math.min(t, t1) - t0);
  }
  return pos;
};

const STRIP_COLORS = [C.white, C.white, C.paper, C.yellowSoft, C.blueLight, C.white, C.greenLight, C.yellowSoft, C.blueLight, C.red];

/** 더미 높이 / 폭 (fill 1) */
const PILE_H = 1.0;
const stripColor = (key: string) => STRIP_COLORS[Math.floor(rnd(key) * STRIP_COLORS.length)];

/** 살짝 휜 종이 띠 (중심 0,0, 길이 L, 두께 th, 휨 b) */
const band = (L: number, th: number, b: number, seed: string, amp = 0.4) => {
  const n = 5;
  const top: Pt[] = [];
  const bot: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n - 0.5;
    const x = u * L;
    const y = b * (1 - 4 * u * u);
    top.push([x, y - th / 2]);
    bot.push([x, y + th / 2]);
  }
  return roughPoly([...top, ...bot.reverse()], seed, amp, Math.max(6, L / 6));
};

/**
 * 파쇄 조각 더미 (굵은 종이 띠가 수북한 무더기). 파쇄기 없이 단독으로도 쓴다.
 * 기준점: 바닥 가운데 (0, 0). 폭 size px, fill 1일 때 높이 약 size × 1.0. 같은 seed와 size면 Shredder 통 속 더미와 같은 모양 (통 속은 size = SHRED.pile.w).
 */
export const StripPile: React.FC<{
  /** 더미 폭 px (150~700) */
  size?: number;
  /** 양 0..1. 0 없음, 1 수북 (통 속이면 통 위로 넘친다). 아래부터 쌓인다 */
  fill?: number;
  /** 모양 seed (Shredder와 같은 seed면 같은 더미) */
  seed?: string;
}> = ({size = 300, fill = 1, seed = 'shred'}) => {
  const w = size;
  const f = Math.max(0, Math.min(1, fill));
  if (f <= 0.001) return null;
  const hMax = w * PILE_H;
  const h = hMax * Math.pow(f, 0.85);
  const th = Math.max(9, Math.min(24, w * 0.042));
  const L = w * 0.24;
  const mound = (u: number) => h * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), 0.5);
  // 바탕 덩어리
  const pts: Pt[] = [[w / 2, 0]];
  for (let i = 0; i <= 16; i++) {
    const u = 1 - (i / 16) * 2;
    pts.push([(u * w) / 2, -mound(u) * 0.9]);
  }
  pts.push([-w / 2, 0]);
  // 띠: 아래(먼저 쌓인 것)부터. 보이는 것은 지금 더미 표면 안쪽
  const N = Math.round(14 + w / 11);
  const strips: Array<{x: number; y: number; r: number; b: number; c: string; k: string; l: number}> = [];
  for (let i = 0; i < N; i++) {
    const k = `${seed}|pile|${i}`;
    const u = (rnd(k + 'u') * 2 - 1) * 0.92;
    const v = 0.25 + rnd(k + 'v') * 0.85;
    const top = mound(u);
    if (top < th * 0.9) continue;
    const y = -Math.min(top - th * 0.3, top * v);
    strips.push({
      x: (u * w) / 2,
      y,
      r: (rnd(k + 'r') - 0.5) * 150,
      b: (rnd(k + 'b') - 0.5) * th * 1.6,
      c: stripColor(k + 'c'),
      k,
      l: L * (0.7 + rnd(k + 'l') * 0.6),
    });
  }
  strips.sort((a, b) => a.y - b.y);
  return (
    <g>
      <path d={roughPoly(pts, seed + 'mound', Math.min(1.2, w / 300))} fill={C.paper} />
      <g filter="url(#sh1)">
        {strips.map((s) => (
          <path
            key={s.k}
            transform={`translate(${s.x.toFixed(1)},${s.y.toFixed(1)}) rotate(${s.r.toFixed(1)})`}
            d={band(s.l, th, s.b, s.k)}
            fill={s.c}
            stroke={C.ink2}
            strokeOpacity={0.18}
            strokeWidth={3}
          />
        ))}
      </g>
    </g>
  );
};

/** 머리 밑에서 통으로 떨어지는(거꾸로면 빨려 오르는) 조각 띠 */
const Stream: React.FC<{flow: number; top: number; bottom: number; amount: number; seed: string}> = ({flow, top, bottom, amount, seed}) => {
  const lanes = 6;
  const span = SHRED.slot.w * 0.82;
  const th = 13;
  const piece = 52;
  const gap = 26;
  const period = piece + gap;
  const shown = Math.round(lanes * Math.max(0, Math.min(1, amount)));
  const out: React.ReactNode[] = [];
  for (let l = 0; l < lanes; l++) {
    if (l >= shown && !(shown > 0 && (l * 7) % lanes < shown)) continue;
    const x = -span / 2 + (span * (l + 0.5)) / lanes;
    const off = flow * FLOW_PX + rnd(`${seed}|lane${l}`) * period;
    const k0 = Math.floor((top - off) / period) - 1;
    const k1 = Math.ceil((bottom - off) / period) + 1;
    for (let k = k0; k <= k1; k++) {
      const a = off + k * period;
      const y0 = Math.max(top, a);
      const y1 = Math.min(bottom, a + piece);
      if (y1 - y0 < 6) continue;
      const key = `${seed}|s${l}|${k}`;
      const sway = (rnd(key + 'w') - 0.5) * 8;
      out.push(
        <path
          key={key}
          d={roughPoly(
            [
              [x - th / 2 + sway * 0.3, y0],
              [x + th / 2 + sway * 0.3, y0],
              [x + th / 2 + sway, y1],
              [x - th / 2 + sway, y1],
            ],
            key,
            0.4,
            10,
          )}
          fill={stripColor(key)}
        />,
      );
    }
  }
  return <g filter="url(#sh1)">{out}</g>;
};

/** 회전 표시: 돌아가는 톱니 원판과 방향 화살표 */
const Dial: React.FC<{x: number; y: number; r: number; angle: number; dir: number; run: boolean; seed: string}> = ({x, y, r, angle, dir, run, seed}) => {
  const teeth = 8;
  const gear: Pt[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.78;
    gear.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    const a2 = ((i + 0.5) / (teeth * 2)) * Math.PI * 2;
    gear.push([Math.cos(a2) * rr, Math.sin(a2) * rr]);
  }
  // 화살표: 원판 둘레를 도는 굵은 호 + 삼각 머리
  const R = r * 1.42;
  const a0 = -150;
  const a1 = 120;
  const arcPts: Pt[] = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const a = ((a0 + ((a1 - a0) * i) / steps) * Math.PI) / 180;
    arcPts.push([Math.cos(a) * R, Math.sin(a) * R]);
  }
  const arcD = 'M' + arcPts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L');
  const tipA = ((dir >= 0 ? a1 : a0) * Math.PI) / 180;
  const tx = Math.cos(tipA) * R;
  const ty = Math.sin(tipA) * R;
  // 진행 방향 접선 (시계 방향이면 +90도)
  const s = dir >= 0 ? 1 : -1;
  const dx = -Math.sin(tipA) * s;
  const dy = Math.cos(tipA) * s;
  const nx = -dy;
  const ny = dx;
  const hl = r * 0.62;
  const hw = r * 0.5;
  const head: Pt[] = [
    [tx + dx * hl, ty + dy * hl],
    [tx + nx * hw, ty + ny * hw],
    [tx - nx * hw, ty - ny * hw],
  ];
  const col = dir >= 0 ? C.green : C.red;
  return (
    <g transform={`translate(${x},${y})`}>
      {run && (
        <g filter="url(#sh1)">
          <path d={arcD} fill="none" stroke={col} strokeWidth={r * 0.32} strokeLinecap="round" />
          <path d={roughPoly(head, seed + 'ah', 0.4, 8)} fill={col} />
        </g>
      )}
      <g filter="url(#sh1)" transform={`rotate(${angle.toFixed(1)})`}>
        <path d={roughPoly(gear, seed + 'g', 0.4, 6)} fill={C.yellow} />
        <path d={roughCircle(0, 0, r * 0.28, seed + 'gc', 0.4)} fill={C.slate} />
        <path d={roughRect(-r * 0.09, -r * 0.7, r * 0.18, r * 0.45, 2, seed + 'gm', 0.3)} fill={C.slate} />
      </g>
    </g>
  );
};

/**
 * 사무용 종이 파쇄기: 위 머리(투입구, 회전 표시 톱니), 받침 기둥, 앞에 창이 뚫린 통과 통 속 조각 더미.
 * 기준점: 통 바닥 가운데 (0, 0). 높이 약 512px, 폭 약 380px (s = 1). 좌표(SHRED): 투입구 slot (0, -500) 폭 290, 통 윗면 binTop y -210 폭 340, 더미 바닥 pile y -10 폭 300, 조각 나오는 입 mouth y -362.
 * 서류는 ShredDoc을 SHRED.slot (x, y)에 세우고 Shredder 위에 그린다. 조각 흐름의 위치는 flow (shredFlow(t, turns))로 정한다.
 */
export const Shredder: React.FC<{
  /** 통 속 더미 양 0..1 (1이면 통 위로 수북하게 넘친다) */
  pile?: number;
  /** 가동 중: 머리가 떨리고 방향 화살표가 켜지고 조각 띠가 흐른다 */
  run?: boolean;
  /** 회전 방향: 1 정방향(파쇄, 띠가 아래로, 초록 시계 방향 화살표), -1 거꾸로(띠가 투입구로 빨려 오름, 빨강 반시계 화살표) */
  dir?: 1 | -1;
  /** 흐름 위치 (초 단위로 적분된 값). shredFlow(t, [[t0, 1], [t1, -1]])를 넣는다. 톱니 각도와 띠 위치가 이것으로 정해진다 */
  flow?: number;
  /** 떨어지는 띠의 양 0..1 (기본: run이면 1). 서류가 다 들어간 뒤 흐름을 줄일 때 */
  stream?: number;
  /** 가동 떨림 px (기본 2.5) */
  shake?: number;
  /** 모양 seed. 통 속 더미도 이 seed를 쓴다 */
  seed?: string;
}> = ({pile = 0, run = false, dir = 1, flow = 0, stream, shake = 2.5, seed = 'shred'}) => {
  const {idx} = useT();
  const amt = stream ?? (run ? 1 : 0);
  const sx = run ? jit(seed + 'shx', idx, shake) : 0;
  const sy = run ? jit(seed + 'shy', idx, shake * 0.6) : 0;

  const HW = 380; // 머리 폭
  const headTop = -486; // 앞면 위
  const headBot = SHRED.mouth.y;
  const slotY = SHRED.slot.y;
  const BW = SHRED.binTop.w;
  const binTop = SHRED.binTop.y;
  const binBot = 0;

  // 더미 윗면 (띠가 떨어져 닿는 곳)
  const pileTop = SHRED.pile.y - SHRED.pile.w * PILE_H * Math.pow(Math.max(0, Math.min(1, pile)), 0.85) * 0.75;
  const streamBottom = Math.min(-40, pileTop);

  // 통 앞판 (가운데 창이 뚫린 틀)
  const winX = -BW / 2 + 34;
  const winW = BW - 68;
  const winY = binTop + 34;
  const winH = -winY - 30;
  const overId = `shredder-over-${seed.replace(/[^A-Za-z0-9_-]/g, '')}`;
  const frame =
    roughRect(-BW / 2 - 6, binTop, BW + 12, -binTop, 10, seed + 'bf', 1) + roughRect(winX, winY, winW, winH, 8, seed + 'bw', 0.7);

  return (
    <g>
      {/* 받침 기둥 (통 뒤) */}
      <path d={roughRect(-BW / 2 + 22, headBot - 10, 28, binTop - headBot + 30, 4, seed + 'p1', 0.5)} fill={C.ink2} />
      <path d={roughRect(BW / 2 - 50, headBot - 10, 28, binTop - headBot + 30, 4, seed + 'p2', 0.5)} fill={C.ink2} />
      {/* 통 안쪽 */}
      <path d={roughRect(-BW / 2 + 4, binTop - 14, BW - 8, -binTop + 10, 8, seed + 'bi', 0.8)} fill={C.ink2} />
      <path d={roughEllipseLike(BW, binTop, seed)} fill={C.grayDark} />
      {/* 더미 */}
      <g transform={`translate(0,${SHRED.pile.y})`}>
        <StripPile size={SHRED.pile.w} fill={pile} seed={seed} />
      </g>
      {/* 떨어지는 띠 */}
      {amt > 0 && (
        <g transform={`translate(${sx * 0.5},0)`}>
          <Stream flow={flow} top={headBot + 6} bottom={streamBottom} amount={amt} seed={seed} />
        </g>
      )}
      {/* 통 앞판 */}
      <g filter="url(#sh1)">
        <path d={frame} fill={C.grayDark} fillRule="evenodd" />
        <path d={roughRect(-BW / 2 - 6, binTop - 4, BW + 12, 18, 6, seed + 'br', 0.6)} fill={C.slate} />
      </g>
      {/* 통 위로 넘친 더미: 테두리 위를 덮는다 */}
      {pile > 0.6 && (
        <g>
          <defs>
            <clipPath id={overId}>
              <rect x={-BW} y={-SHRED.height} width={BW * 2} height={SHRED.height + binTop + 12} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${overId})`} transform={`translate(0,${SHRED.pile.y})`}>
            <StripPile size={SHRED.pile.w} fill={pile} seed={seed} />
          </g>
        </g>
      )}
      {/* 머리 */}
      <g transform={`translate(${sx.toFixed(1)},${sy.toFixed(1)})`}>
        <g filter="url(#sh2)">
          {/* 윗면 */}
          <path
            d={roughPoly(
              [
                [-HW / 2 + 16, slotY - 12],
                [HW / 2 - 16, slotY - 12],
                [HW / 2, headTop + 4],
                [-HW / 2, headTop + 4],
              ],
              seed + 'ht',
              0.6,
            )}
            fill={C.gray}
          />
          {/* 앞면 */}
          <path d={roughRect(-HW / 2, headTop, HW, headBot - headTop, 14, seed + 'hf', 1)} fill={C.slate} />
        </g>
        {/* 투입구 */}
        <path d={roughRect(-SHRED.slot.w / 2, slotY - 4, SHRED.slot.w, 9, 4, seed + 'sl', 0.4)} fill={C.ink} />
        {/* 앞면 띠 */}
        <path d={roughRect(-HW / 2 + 14, headTop + 14, HW - 28, 10, 4, seed + 'hl', 0.4)} fill={C.ink2} />
        {/* 회전 표시 */}
        <Dial x={HW / 2 - 70} y={(headTop + headBot) / 2 + 8} r={26} angle={flow * 140} dir={dir} run={run} seed={seed + 'dial'} />
        {/* 입 (조각이 나오는 곳) */}
        <path d={roughRect(-SHRED.slot.w / 2 - 6, headBot - 16, SHRED.slot.w + 12, 18, 5, seed + 'mo', 0.4)} fill={C.ink} />
        <path d={teethPath(SHRED.slot.w, headBot - 2)} fill={C.grayLight} />
      </g>
    </g>
  );
};

/** 통 테두리 안쪽 그늘 */
const roughEllipseLike = (BW: number, binTop: number, seed: string) =>
  roughRect(-BW / 2 + 10, binTop - 6, BW - 20, 26, 10, seed + 'rim', 0.5);

/** 입 아래 칼날 이빨 */
const teethPath = (w: number, y: number) => {
  const n = 12;
  let d = `M${-w / 2},${y - 8}`;
  for (let i = 0; i <= n; i++) {
    const x = -w / 2 + (w * i) / n;
    d += `L${x.toFixed(1)},${(y - 8).toFixed(1)}`;
    if (i < n) d += `L${(x + w / n / 2).toFixed(1)},${(y + 2).toFixed(1)}`;
  }
  d += `L${w / 2},${y - 8}Z`;
  return d;
};

/** 서류 종류: bill 청구서, tax 세금 서류, id 가짜 신분증, dog 강아지 사진 */
export type DocKind = 'bill' | 'tax' | 'id' | 'dog';

/** 서류 높이 (폭 w 기준). 종류마다 비율이 다르다 */
export const docHeight = (kind: DocKind, w = 230) => w * {bill: 1.32, tax: 1.32, id: 0.66, dog: 1.12}[kind];

/**
 * 파쇄기에 들어가는 서류 한 장 (청구서, 세금 서류, 가짜 신분증, 강아지 사진). 투입구에 선 채 아래부터 먹힌다.
 * 기준점: 서류 아래 가운데 (0, 0) = 투입구에 꽂히는 자리. 폭 w px, 높이 docHeight(kind, w). Shredder 위에 놓을 때는 (SHRED.slot.x, SHRED.slot.y)에 둔다.
 * cut 만큼 아래로 내려가 y > 0 부분이 잘린다. 같은 화면에 같은 kind가 둘이면 seed를 다르게.
 */
export const ShredDoc: React.FC<{
  /** 종류 */
  kind: DocKind;
  /** 투입구 안으로 들어간 비율 0..1 (0 서류 전체가 투입구 위, 1 전부 들어감). 거꾸로 나올 때는 1에서 0으로 */
  cut?: number;
  /** 폭 px (200~260이 파쇄기와 맞는 크기, 투입구 폭 SHRED.slot.w보다 작게) */
  w?: number;
  /** 모양 seed (잘림 영역 id에도 쓰인다) */
  seed?: string;
}> = ({kind, cut = 0, w = 230, seed = 'doc'}) => {
  const H = docHeight(kind, w);
  const c = Math.max(0, Math.min(1, cut));
  if (c >= 0.999) return null;
  const id = `shreddoc-${kind}-${seed.replace(/[^A-Za-z0-9_-]/g, '')}`;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <rect x={-w} y={-H * 2} width={w * 2} height={H * 2} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(0,${(c * H).toFixed(1)})`}>
          <g transform={`translate(${-w / 2},${-H})`}>
            <DocFace kind={kind} w={w} h={H} seed={seed} />
          </g>
        </g>
      </g>
    </g>
  );
};

/** 서류 그림 (왼쪽 위 0,0 기준, w × h) */
const DocFace: React.FC<{kind: DocKind; w: number; h: number; seed: string}> = ({kind, w, h, seed}) => {
  const sd = seed + kind;
  const bar = (x: number, y: number, bw: number, k: string, color: string = C.grayLight) => (
    <path d={roughRect(x, y, bw, w * 0.035, 3, sd + k, 0.3)} fill={color} />
  );
  if (kind === 'bill') {
    return (
      <g>
        <path d={roughRect(0, 0, w, h, 4, sd + 'p', 0.9)} fill={C.white} />
        <text x={w / 2} y={h * 0.17} textAnchor="middle" fontFamily={FONTS.subtitle} fontWeight={900} fontSize={w * 0.17} fill={C.ink}>
          청구서
        </text>
        {bar(w * 0.14, h * 0.27, w * 0.72, 'l1')}
        {bar(w * 0.14, h * 0.34, w * 0.5, 'l2')}
        {/* 큰 금액 칸 */}
        <path d={roughRect(w * 0.1, h * 0.46, w * 0.8, h * 0.3, 6, sd + 'box', 0.6)} fill={C.red} />
        <path d={roughRect(w * 0.16, h * 0.5, w * 0.68, h * 0.22, 4, sd + 'boxi', 0.5)} fill={C.white} />
        <path d={roughRect(w * 0.24, h * 0.565, w * 0.52, h * 0.09, 4, sd + 'amt', 0.5)} fill={C.ink} />
        {bar(w * 0.14, h * 0.85, w * 0.6, 'l3')}
      </g>
    );
  }
  if (kind === 'tax') {
    const gx = w * 0.12;
    const gy = h * 0.3;
    const gw = w * 0.76;
    const gh = h * 0.42;
    const cells: React.ReactNode[] = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 2; c++) {
        const cw = c === 0 ? gw * 0.38 : gw * 0.62;
        const cx = c === 0 ? gx : gx + gw * 0.38;
        cells.push(
          <path
            key={`${r}-${c}`}
            d={roughRect(cx + 3, gy + (gh / 4) * r + 3, cw - 6, gh / 4 - 6, 2, `${sd}c${r}${c}`, 0.3)}
            fill={c === 0 ? C.blueLight : C.white}
          />,
        );
      }
    }
    const sx = w * 0.72;
    const sy = h * 0.85;
    const sr = w * 0.13;
    return (
      <g>
        <path d={roughRect(0, 0, w, h, 4, sd + 'p', 0.9)} fill={C.paper} />
        <path d={roughRect(0, 0, w, h * 0.06, 3, sd + 'top', 0.6)} fill={C.blue} />
        <text x={w / 2} y={h * 0.2} textAnchor="middle" fontFamily={FONTS.subtitle} fontWeight={900} fontSize={w * 0.14} fill={C.ink}>
          세금 서류
        </text>
        <path d={roughRect(gx, gy, gw, gh, 3, sd + 'grid', 0.5)} fill={C.blueDeep} />
        {cells}
        {/* 도장 */}
        <g transform={`rotate(-14 ${sx} ${sy})`} opacity={0.9}>
          <path d={roughCircle(sx, sy, sr, sd + 's1', 0.5)} fill="none" stroke={C.red} strokeWidth={Math.max(4, w * 0.022)} />
          <path d={roughCircle(sx, sy, sr * 0.5, sd + 's2', 0.4)} fill={C.red} />
        </g>
      </g>
    );
  }
  if (kind === 'id') {
    const pw = w * 0.34;
    const ph = h * 0.68;
    const px = w * 0.08;
    const py = h * 0.18;
    const cx = px + pw / 2;
    return (
      <g>
        <path d={roughRect(0, 0, w, h, w * 0.06, sd + 'p', 0.8)} fill={C.blueLight} />
        <path d={roughRect(0, 0, w, h * 0.12, w * 0.04, sd + 'band', 0.5)} fill={C.blue} />
        {/* 사진 칸 + 머리 실루엣 */}
        <path d={roughRect(px, py, pw, ph, 4, sd + 'ph', 0.5)} fill={C.white} />
        <path d={roughCircle(cx, py + ph * 0.4, pw * 0.22, sd + 'hd', 0.4)} fill={C.grayDark} />
        <path
          d={roughPoly(
            [
              [px + pw * 0.12, py + ph],
              [px + pw * 0.2, py + ph * 0.72],
              [px + pw * 0.8, py + ph * 0.72],
              [px + pw * 0.88, py + ph],
            ],
            sd + 'sh',
            0.4,
            8,
          )}
          fill={C.grayDark}
        />
        {/* 가짜 도장 */}
        <g transform={`rotate(-12 ${w * 0.7} ${h * 0.56})`} filter="url(#sh1)">
          <path d={roughRect(w * 0.47, h * 0.36, w * 0.46, h * 0.4, 6, sd + 'st', 0.5)} fill={C.white} stroke={C.red} strokeWidth={Math.max(5, w * 0.025)} />
          <text
            x={w * 0.7}
            y={h * 0.56 + w * 0.06}
            textAnchor="middle"
            fontFamily={FONTS.subtitle}
            fontWeight={900}
            fontSize={w * 0.16}
            fill={C.red}
          >
            가짜
          </text>
        </g>
      </g>
    );
  }
  // dog: 흰 테두리 사진 + 강아지 얼굴
  const b = w * 0.07;
  const ix = b;
  const iy = b;
  const iw = w - b * 2;
  const ih = h - b * 3.2;
  const cx = w / 2;
  const cy = iy + ih * 0.56;
  const r = iw * 0.27;
  return (
    <g>
      <path d={roughRect(0, 0, w, h, 4, sd + 'p', 0.8)} fill={C.white} />
      <path d={roughRect(ix, iy, iw, ih, 3, sd + 'win', 0.5)} fill={C.greenLight} />
      {/* 귀 */}
      <path
        d={roughPoly(
          [
            [cx - r * 0.75, cy - r * 0.7],
            [cx - r * 1.35, cy - r * 0.35],
            [cx - r * 1.25, cy + r * 0.55],
            [cx - r * 0.85, cy + r * 0.3],
          ],
          sd + 'el',
          0.4,
          8,
        )}
        fill={C.hairBrown}
      />
      <path
        d={roughPoly(
          [
            [cx + r * 0.75, cy - r * 0.7],
            [cx + r * 1.35, cy - r * 0.35],
            [cx + r * 1.25, cy + r * 0.55],
            [cx + r * 0.85, cy + r * 0.3],
          ],
          sd + 'er',
          0.4,
          8,
        )}
        fill={C.hairBrown}
      />
      {/* 얼굴 */}
      <path d={roughCircle(cx, cy, r, sd + 'f', 0.5)} fill={C.kraft} />
      <path d={roughCircle(cx, cy + r * 0.42, r * 0.5, sd + 'mz', 0.4)} fill={C.kraftLight} />
      <path d={roughCircle(cx - r * 0.38, cy - r * 0.12, r * 0.12, sd + 'e1', 0.2)} fill={C.ink} />
      <path d={roughCircle(cx + r * 0.38, cy - r * 0.12, r * 0.12, sd + 'e2', 0.2)} fill={C.ink} />
      <path d={roughPoly([[cx - r * 0.18, cy + r * 0.22], [cx + r * 0.18, cy + r * 0.22], [cx, cy + r * 0.42]], sd + 'n', 0.2, 6)} fill={C.ink} />
      <path d={roughRect(cx - r * 0.1, cy + r * 0.55, r * 0.2, r * 0.3, r * 0.1, sd + 't', 0.2)} fill={C.red} />
    </g>
  );
};
