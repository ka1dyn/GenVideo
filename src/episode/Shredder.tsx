import React from 'react';
import {roughCircle, roughPoly, roughRect, type Pt} from '../engine/rough';
import {rnd} from '../engine/stop';
import {C} from '../tokens';
import {STRIP_W} from './ShredStrips';

// 사무실 종이 파쇄기: 위에는 투입구가 난 머리, 아래에는 앞 창으로 속이 보이는 통.

/** 투입구(위 틈) 가운데. 서류는 이 점을 지나 세로로 내려가며 머리 앞판 뒤로 사라진다 */
export const SHRED_SLOT = {x: 0, y: -491};
/** 투입구 틈의 폭 (px). 폭 300px 서류가 들어간다 */
export const SHRED_SLOT_W = 336;
/** 배출구 가운데: 통 앞 창의 위쪽 끝, 머리 밑에서 띠가 내려오는 자리 */
export const SHRED_EXIT = {x: 0, y: -326};
/** 통 앞 창(통 입구). 왼쪽 위 x, y와 크기 w, h. 쌓인 띠는 이 안에만 보인다 */
export const SHRED_BIN = {x: -120, y: -330, w: 240, h: 260};
/** 머리 앞판의 아래 끝 y (머리와 통 사이 틈). layer="front"는 머리와 통 전체를 덮으므로, 그 사이에 둔 서류는 바닥(y 0) 위에 있는 한 투입구 아래로 보이지 않는다 */
export const SHRED_HEAD_BOTTOM = -360;

const BIN_BOTTOM = SHRED_BIN.y + SHRED_BIN.h; // -70
const FULL = 0.85; // 이 fill에서 창이 가득 찬다. 그 위로는 넘친다

/** fill(0..1)일 때 통 안 띠 더미 꼭대기의 y. 떨어지는 띠는 여기까지 내려오면 된다 (0.85 이상이면 창 위끝) */
export const shredLevel = (fill: number) => BIN_BOTTOM - (Math.min(FULL, Math.max(0, fill)) / FULL) * SHRED_BIN.h;

const f1 = (n: number) => Math.round(n * 10) / 10;
const deg = Math.PI / 180;

const centerline = (p0: Pt, ang: number, len: number, bend: number) => {
  const N = 8;
  const mid: {p: Pt; a: number}[] = [];
  let [x, y] = p0;
  let a = ang;
  const ds = len / N;
  for (let k = 0; k <= N; k++) {
    mid.push({p: [x, y], a});
    a += (bend * ds * (0.4 + (1.2 * k) / N)) / len;
    x += Math.cos(a) * ds;
    y += Math.sin(a) * ds;
  }
  return mid;
};

const PAPERS = [C.white, C.white, C.paper, C.white, C.cream];
const ACCENTS = [C.blue, C.red, C.mustard, C.blueLight];

/** 띠 한 가닥 (ShredStrips와 같은 폭, 같은 인쇄 자국) */
const TINTS = [C.blueLight, C.blue, C.red, C.yellowSoft, C.greenLight, C.orange, C.white, C.mustard];
const Strip: React.FC<{p0: Pt; ang: number; len: number; bend: number; seed: string; tint?: boolean}> = ({p0, ang, len, bend, seed, tint}) => {
  const N = 8;
  const hw = STRIP_W / 2;
  const mid = centerline(p0, ang, len, bend);
  const side = (s: number): Pt[] => mid.map(({p, a}) => [p[0] - Math.sin(a) * hw * s, p[1] + Math.cos(a) * hw * s]);
  const fill = tint ? TINTS[Math.floor(rnd(seed + 'f') * TINTS.length)] : PAPERS[Math.floor(rnd(seed + 'f') * PAPERS.length)];
  const mark = rnd(seed + 'mk') < 0.75 ? C.gray : C.grayDark;
  const accent = rnd(seed + 'ac') < 0.12 ? ACCENTS[Math.floor(rnd(seed + 'ak') * ACCENTS.length)] : undefined;
  const marks: React.ReactNode[] = [];
  const gap = 13;
  for (let k = 1; k < len / gap - 1; k++) {
    if (rnd(seed + 'm' + k) < 0.3) continue;
    const u = (k * gap) / len;
    const fi = Math.min(N - 1, Math.floor(u * N));
    const t = u * N - fi;
    const A = mid[fi];
    const B = mid[fi + 1];
    const cx = A.p[0] + (B.p[0] - A.p[0]) * t;
    const cy = A.p[1] + (B.p[1] - A.p[1]) * t;
    const ca = A.a + (B.a - A.a) * t;
    const l0 = -hw * 0.75 + rnd(seed + 'a' + k) * 3;
    const l1 = hw * (0.2 + rnd(seed + 'b' + k) * 0.55);
    const nx = -Math.sin(ca);
    const ny = Math.cos(ca);
    marks.push(<line key={k} x1={f1(cx + nx * l0)} y1={f1(cy + ny * l0)} x2={f1(cx + nx * l1)} y2={f1(cy + ny * l1)} stroke={mark} strokeWidth={3} />);
  }
  let patch: React.ReactNode = null;
  if (accent) {
    const i0 = Math.floor((0.25 + rnd(seed + 'pu') * 0.4) * N);
    const pts = [...side(0.95).slice(i0, i0 + 2), ...side(-0.95).slice(i0, i0 + 2).reverse()];
    patch = <path d={roughPoly(pts, seed + 'patch', 0.3, 30)} fill={accent} />;
  }
  return (
    <g>
      <path d={roughPoly([...side(1), ...side(-1).reverse()], seed, 0.45, 18)} fill={fill} />
      {patch}
      {marks}
    </g>
  );
};

type Spec = {p0: Pt; ang: number; len: number; bend: number; seed: string; at: number};

/** 창 안에 쌓이는 띠. at이 fill 이하인 것만 보인다 (순서가 고정이라 fill이 올라도 놓인 띠는 그대로) */
const inside = (seed: string): Spec[] => {
  const out: Spec[] = [];
  const n = 64;
  for (let i = 0; i < n; i++) {
    const k = `${seed}in${i}`;
    const at = ((i + 0.6) / n) * FULL;
    const cy = shredLevel(at) + 8 + rnd(k + 'y') * 10;
    const cx = SHRED_BIN.x - 20 + rnd(k + 'x') * (SHRED_BIN.w + 40);
    const len = 90 + rnd(k + 'l') * 90;
    const a = (rnd(k + 'a') - 0.5) * 140 * deg + (rnd(k + 's') < 0.5 ? 0 : Math.PI);
    const ang = Math.atan2(Math.sin(a) * 0.55, Math.cos(a));
    const bend = (rnd(k + 'b') - 0.5) * 3;
    out.push({p0: [cx - (Math.cos(ang) * len) / 2, cy - (Math.sin(ang) * len) / 2], ang, len, bend, seed: k, at});
  }
  return out;
};

/** 넘친 띠: 창 아래 턱 너머로 흘러내리는 것과 머리와 통 사이 틈으로 삐져나온 것 */
const spill = (seed: string): Spec[] => {
  const out: Spec[] = [];
  // 창 턱 너머로 늘어지는 띠
  const front = 11;
  for (let i = 0; i < front; i++) {
    const k = `${seed}sp${i}`;
    const u = (i + 0.5) / front - 0.5;
    const x0 = u * SHRED_BIN.w * 0.95 + (rnd(k + 'x') - 0.5) * 14;
    const y0 = BIN_BOTTOM - 40 - rnd(k + 'y') * 120;
    const ang = 90 * deg + u * 70 * deg + (rnd(k + 'a') - 0.5) * 20 * deg;
    out.push({p0: [x0, y0], ang, len: 90 + rnd(k + 'l') * 70 + (1 - Math.abs(u)) * 20, bend: (u >= 0 ? -1 : 1) * (0.3 + rnd(k + 'b') * 0.5), seed: k, at: FULL + 0.01 + rnd(k + 't') * (1 - FULL - 0.02)});
  }
  // 머리와 통 사이 틈, 양옆으로 삐져나온 띠
  for (let i = 0; i < 6; i++) {
    const k = `${seed}sd${i}`;
    const s = i % 2 ? 1 : -1;
    const x0 = s * (110 + rnd(k + 'x') * 50);
    const y0 = SHRED_HEAD_BOTTOM + 4;
    const ang = s > 0 ? (5 + rnd(k + 'a') * 35) * deg : (175 - rnd(k + 'a') * 35) * deg;
    out.push({p0: [x0, y0], ang, len: 55 + rnd(k + 'l') * 55, bend: s * (0.6 + rnd(k + 'b') * 0.9), seed: k, at: FULL + 0.03 + (i / 6) * (1 - FULL - 0.04)});
  }
  // 창 위쪽으로 소복이 비어져 나온 띠 끝
  for (let i = 0; i < 7; i++) {
    const k = `${seed}tp${i}`;
    const x0 = SHRED_BIN.x + 20 + ((i + rnd(k + 'x')) / 7) * (SHRED_BIN.w - 40);
    const ang = -90 * deg + (rnd(k + 'a') - 0.5) * 100 * deg;
    out.push({p0: [x0, SHRED_BIN.y + 50], ang, len: 50 + rnd(k + 'l') * 30, bend: (rnd(k + 'b') - 0.5) * 2, seed: k, at: FULL + 0.02 + rnd(k + 't') * (1 - FULL - 0.03)});
  }
  return out.sort((a, b) => a.at - b.at);
};

/**
 * 사무실용 종이 파쇄기 (상표, 글자 없음): 위 머리에 넓은 투입구와 덮개, 오른쪽 작은 불빛, 아래 통의 앞 창으로 쌓인 띠가 보인다.
 * 기준점: 바닥 가운데 (0, 0). 폭 약 400px(머리), 높이 약 520px (덮개를 세우면 약 535px). 좌표: SHRED_SLOT, SHRED_EXIT, SHRED_BIN, shredLevel(fill).
 * 서류가 투입구로 들어가는 장면은 <Shredder layer="back"/> → 서류 → <Shredder layer="front"/> 순서로 겹치면 서류가 머리 앞판 뒤로 사라진다.
 */
export const Shredder: React.FC<{
  /** 작동 중인가: 불빛이 초록으로 켜지고, 열린 투입구 속 칼날 틈이 주황으로 빛난다 */
  on?: boolean;
  /** 투입구 덮개가 젖혀진 각도 (도). 0 닫힘, 60 반쯤, 90~100 활짝 (서류가 들어갈 때) */
  lid?: number;
  /** 통에 띠가 찬 정도 0..1. 0 빈 통, 0.85 창이 가득, 1 창 턱과 옆 틈으로 소복이 넘침 */
  fill?: number;
  /** 그릴 층. all 전체, back 투입구 뒤쪽(윗면 뒤 절반, 틈, 덮개), front 나머지(앞판, 통). 서류를 투입구에 넣을 때 둘 사이에 서류를 둔다 */
  layer?: 'all' | 'back' | 'front';
  /** 도형 seed. 같은 seed면 늘 같은 모양 */
  seed?: string;
  /** 통 속 띠를 서류 색(파랑, 빨강, 노랑, 초록 …)으로 칠한다. 기본은 흰 띠 */
  tint?: boolean;
}> = ({on = false, lid = 0, fill = 0, layer = 'all', seed = 'shredder', tint = false}) => {
  const s = seed;
  const fl = Math.max(0, Math.min(1, fill));
  const showBack = layer !== 'front';
  const showFront = layer !== 'back';
  const slotY0 = SHRED_SLOT.y - 6;
  const slotY1 = SHRED_SLOT.y + 6;
  const hx = SHRED_SLOT_W / 2;
  // 덮개 앞 가장자리 y: 닫히면 틈 앞쪽(slotY1+2), 세우면 경첩 위로
  const a = Math.max(0, Math.min(110, lid)) * deg;
  const hinge = slotY0 - 2;
  const fd = 38;
  const edge = hinge + fd * 0.35 * Math.cos(a) - fd * Math.sin(a);
  const under = edge < hinge; // 세워져 아랫면이 보인다
  const level = shredLevel(fl);
  const ins = inside(s).filter((q) => q.at <= fl);
  const sp = spill(s).filter((q) => q.at <= fl);
  const clipId = `shredbin-${s.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
  const teeth = Array.from({length: 22}, (_, i) => -hx + 8 + (i * (SHRED_SLOT_W - 16)) / 21);

  const back = (
    <g>
      {/* 윗면 (빛을 받아 밝은 회색) */}
      <path d={roughPoly([[-200, -470], [-186, -514], [186, -514], [200, -470]], s + 'top', 1)} fill={C.gray} />
      {/* 투입구 틈 */}
      <path d={roughRect(-hx, slotY0, SHRED_SLOT_W, slotY1 - slotY0, 3, s + 'slot', 0.4)} fill={on ? C.orange : C.night} />
      {/* 칼날: 틈 속의 이 */}
      {teeth.map((x, i) => (
        <path key={i} d={`M${f1(x - 6)},${slotY1}L${f1(x)},${slotY0 + 3}L${f1(x + 6)},${slotY1}Z`} fill={on ? C.redDark : C.ink2} />
      ))}
      {/* 덮개 */}
      <g filter="url(#sh1)">
        <path
          d={roughPoly(
            [
              [-hx - 6, hinge],
              [hx + 6, hinge],
              [hx + 6 - (under ? 0 : 2), edge],
              [-hx - 6 + (under ? 0 : 2), edge],
            ],
            s + 'lid',
            0.5,
            24,
          )}
          fill={under ? C.ink2 : C.grayLight}
        />
      </g>
    </g>
  );

  const front = (
    <g>
      {/* 통 */}
      <path d={roughPoly([[-176, -372], [176, -372], [162, 0], [-162, 0]], s + 'bin', 1)} fill={C.grayDark} />
      <path d={roughRect(-168, -16, 336, 16, 4, s + 'foot', 0.6)} fill={C.ink2} />
      {/* 통 앞 창: 속은 어둡고 띠가 쌓인다 */}
      <defs>
        <clipPath id={clipId}>
          <path d={roughRect(SHRED_BIN.x, SHRED_BIN.y, SHRED_BIN.w, SHRED_BIN.h, 18, s + 'win', 0.6)} />
        </clipPath>
      </defs>
      <path d={roughRect(SHRED_BIN.x - 6, SHRED_BIN.y - 2, SHRED_BIN.w + 12, SHRED_BIN.h + 8, 22, s + 'rim', 0.6)} fill={C.ink} />
      <g clipPath={`url(#${clipId})`}>
        <rect x={SHRED_BIN.x - 10} y={SHRED_BIN.y - 10} width={SHRED_BIN.w + 20} height={SHRED_BIN.h + 20} fill={C.ink} />
        {/* 배출구: 머리 밑 칼날 줄 */}
        <rect x={SHRED_BIN.x - 10} y={SHRED_BIN.y - 10} width={SHRED_BIN.w + 20} height={24} fill={C.night} />
        {Array.from({length: 16}, (_, i) => {
          const x = SHRED_BIN.x + 4 + (i * (SHRED_BIN.w - 8)) / 15;
          return <path key={i} d={`M${f1(x - 6)},${SHRED_BIN.y + 13}L${f1(x)},${SHRED_BIN.y + 22}L${f1(x + 6)},${SHRED_BIN.y + 13}Z`} fill={C.grayDark} />;
        })}
        {fl > 0.01 && (
          <path
            d={roughPoly(
              [
                [SHRED_BIN.x - 10, BIN_BOTTOM + 10],
                ...Array.from({length: 9}, (_, i): Pt => [SHRED_BIN.x - 10 + (i * (SHRED_BIN.w + 20)) / 8, level + 14 + Math.sin(i * 1.9) * 6]),
                [SHRED_BIN.x + SHRED_BIN.w + 10, BIN_BOTTOM + 10],
              ],
              s + 'core',
              1,
              20,
            )}
            fill={C.grayLight}
          />
        )}
        <g filter="url(#sh1)">
          {ins.map((q) => (
            <Strip key={q.seed} {...q} tint={tint} />
          ))}
        </g>
      </g>
      {/* 머리 앞판 (통 위에 살짝 떠 있다) */}
      <g filter="url(#sh1)">
        <path d={roughRect(-200, -472, 400, 116, 10, s + 'head', 1)} fill={C.ink2} />
        <path d={roughRect(-192, -470, 384, 9, 3, s + 'bevel', 0.5)} fill={C.grayDark} />
        {/* 윗면 앞 절반 (투입구 앞 턱) */}
        <path d={roughPoly([[-200, -470], [-197, slotY1 + 1], [197, slotY1 + 1], [200, -470]], s + 'lip', 0.5)} fill={C.gray} />
        {/* 불빛 */}
        <path d={roughCircle(156, -414, 15, s + 'lampR', 0.4)} fill={C.ink} />
        <path d={roughCircle(156, -414, 10, s + 'lamp', 0.4)} fill={on ? C.green : C.grayDark} />
        {on && <path d={roughCircle(152, -418, 4, s + 'lampH', 0.3)} fill={C.greenLight} />}
      </g>
      {/* 넘친 띠 */}
      {sp.length > 0 && (
        <g filter="url(#sh1)">
          {sp.map((q) => (
            <Strip key={q.seed} {...q} tint={tint} />
          ))}
        </g>
      )}
    </g>
  );

  return (
    <g>
      {showBack && back}
      {showFront && front}
    </g>
  );
};
