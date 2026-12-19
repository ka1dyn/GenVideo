import React from 'react';
import {roughPoly, roughRect, type Pt} from '../../engine/rough';
import {Cut} from '../../engine/paper';
import {rnd} from '../../engine/stop';
import {C} from '../../tokens';
import {CAST} from '../../shared/characters/presets';
import type {Look} from '../../shared/characters/Person';
import {BillSheet} from '../../episode/BillSheet';
import {TaxSheet} from '../../episode/TaxSheet';
import {FakeIdSheet} from '../../episode/FakeIdSheet';
import {DogPhoto} from '../../episode/DogPhoto';
import {Shredded, stripX} from '../../episode/ShredStrips';

/** 문서 크기 (네 장 공통) */
export const DW = 300;
export const DH = 390;

/** 문서 번호: 0 청구서, 1 세금 서류, 2 가짜 신분증, 3 강아지 사진 */
export const DocPaper: React.FC<{k: number; tail?: number}> = ({k, tail = 25}) => {
  if (k === 0) return <BillSheet seed="b5bill" />;
  if (k === 1) return <TaxSheet seed="b5tax" />;
  if (k === 2) return <FakeIdSheet seed="b5id" />;
  return <DogPhoto seed="b5dog" tail={tail} />;
};

/** 08 시작과 같은 더미: 네 문서의 띠가 흩어진 모습. 기준점은 더미 가운데 (세계 좌표 그대로, 배율 1) */
export const DOC_X = [330, 640, 950, 1260];
export const DOC_Y = 330;
export const DOC_S = 0.9;
export const HEAP = {x: 770, y: 640};
export const heapOffset = (d: number, i: number) => {
  const hx = HEAP.x + (rnd(`b58h${d}-${i}x`) * 2 - 1) * 430;
  const hy = HEAP.y + (rnd(`b58h${d}-${i}y`) * 2 - 1) * 100;
  const homeX = DOC_X[d] + DOC_S * stripX(i, DW);
  return {x: (hx - homeX) / DOC_S, y: (hy - DOC_Y) / DOC_S, r: (rnd(`b58r${d}-${i}`) - 0.5) * 170};
};
export const HeapDocs: React.FC<{uid: string; boil?: number}> = ({uid, boil = 0.4}) => (
  <g transform={`translate(${-HEAP.x} ${-HEAP.y})`}>
    {[0, 1, 2, 3].map((d) => (
      <Cut key={d} x={DOC_X[d]} y={DOC_Y} s={DOC_S} z={0} j={0.2} seed={'b58d' + d}>
        <Shredded uid={`${uid}-${d}`} w={DW} h={DH} seed={'b58c' + d} boil={boil} offsets={(i) => ({...heapOffset(d, i), z: 1 as const})}>
          <DocPaper k={d} />
        </Shredded>
      </Cut>
    ))}
  </g>
);

/** 띠로 찍은 사진: 흰 인화지 안에 흩어진 띠 더미. 기준점은 사진 가운데 */
export const PILE_PHOTO = {w: 940, h: 500, iw: 880, ih: 440};
export const PHOTO_HEAP_S = 0.74;
export const PilePhoto: React.FC<{uid?: string}> = ({uid = 'b5ph'}) => {
  const {w, h, iw, ih} = PILE_PHOTO;
  return (
    <g>
      <path d={roughRect(-w / 2, -h / 2, w, h, 6, 'b5photo', 1)} fill={C.white} stroke={C.grayLight} strokeWidth={3} />
      <clipPath id={`${uid}-clip`}>
        <rect x={-iw / 2} y={-ih / 2} width={iw} height={ih} />
      </clipPath>
      <rect x={-iw / 2} y={-ih / 2} width={iw} height={ih} fill={C.cream} />
      <g clipPath={`url(#${uid}-clip)`}>
        <g transform={`scale(${PHOTO_HEAP_S})`}>
          <HeapDocs uid={uid} boil={0} />
        </g>
      </g>
    </g>
  );
};

/** 엑스트라 Look (CAST 체형을 물려받는다) */
export const LOOKS: Record<string, Look> = {
  officer: {...CAST.man, hairStyle: 'slick', outfit: 'coat', top: C.navy, topDark: C.navyDark, inner: C.white, pants: C.navyDark, shoes: C.ink, glasses: 'square'},
  a: {...CAST.man, hairStyle: 'bowl', outfit: 'hoodie', top: C.mustard, topDark: C.mustardDark, pants: C.slate, hair: C.hairBrown},
  b: {...CAST.woman, hairStyle: 'bun', outfit: 'sweater', top: C.red, topDark: C.redDark, stripes: undefined, clip: undefined, bottom: 'pants', pants: C.denim, hair: C.hairDark},
  c: {...CAST.man, hairStyle: 'curly', outfit: 'vest', top: C.blueLight, topDark: C.blue, pants: C.ink2, glasses: 'round'},
  d: {...CAST.woman, hairStyle: 'bob', outfit: 'shirt', top: C.greenLight, topDark: C.green, stripes: undefined, clip: undefined, bottom: 'pants', pants: C.grayDark, hair: C.hairDark},
  e: {...CAST.man, hairStyle: 'spiky', outfit: 'overalls', top: C.orange, topDark: C.red, pants: C.navy, hair: C.hairBrown},
};

/** 긴 탁자: 윗면 두께와 다리. 기준점은 윗면 왼쪽 위 */
export const Table: React.FC<{w: number; top?: number; legH?: number}> = ({w, top = 40, legH = 260}) => (
  <g>
    <path d={roughRect(30, top, 26, legH, 3, 'b5leg1', 0.8)} fill={C.kraftDark} />
    <path d={roughRect(w - 56, top, 26, legH, 3, 'b5leg2', 0.8)} fill={C.kraftDark} />
    <path d={roughRect(10, top - 4, w - 20, 120, 3, 'b5apron', 0.8)} fill={C.kraftDark} stroke={C.ink2} strokeWidth={3} />
    <path d={roughRect(0, 0, w, top, 4, 'b5top', 1)} fill={C.kraft} stroke={C.kraftDark} strokeWidth={4} />
    <path d={roughRect(8, 8, w - 16, 10, 3, 'b5topl', 0.6)} fill={C.kraftLight} />
  </g>
);

const TINTS = [C.blueLight, C.blue, C.red, C.yellowSoft, C.greenLight, C.orange, C.white, C.mustard];

/** 낱개로 날아다니는 띠 (인쇄 자국이 있는 흰 종이 띠). 기준점은 가운데 */
export const LooseStrip: React.FC<{len?: number; seed: string}> = ({len = 120, seed}) => {
  const marks: React.ReactNode[] = [];
  for (let k = 1; k < len / 13 - 1; k++) {
    if (rnd(seed + 'm' + k) < 0.3) continue;
    marks.push(<line key={k} x1={-7} y1={-len / 2 + k * 13} x2={-7 + 4 + rnd(seed + 'q' + k) * 8} y2={-len / 2 + k * 13} stroke={C.gray} strokeWidth={3} />);
  }
  const pts: Pt[] = [[-10, -len / 2], [10, -len / 2], [10, len / 2], [-10, len / 2]];
  return (
    <g>
      <path d={roughPoly(pts, seed, 0.5, 8)} fill={TINTS[Math.floor(rnd(seed + 'tn') * TINTS.length)]} />
      {marks}
    </g>
  );
};

export const Strip1: React.FC<{x: number; y: number; r: number; len?: number; seed: string; z?: number}> = ({x, y, r, len = 120, seed, z = 1}) => (
  <Cut x={x} y={y} r={r} z={z} j={0.3} seed={seed}>
    <LooseStrip len={len} seed={seed} />
  </Cut>
);

/** 창: 기준점은 왼쪽 위. 해/달이 창 안에서 가로로 지나간다 (p 0..1) */
export const WIN = {w: 440, h: 300};
export const Window: React.FC<{night?: boolean; p?: number}> = ({night = false, p = 0.5}) => {
  const {w, h} = WIN;
  const cx = 60 + (w - 120) * p;
  const cy = h * 0.62 - Math.sin(p * Math.PI) * h * 0.36;
  return (
    <g>
      <path d={roughRect(-14, -14, w + 28, h + 28, 4, 'b5win', 1)} fill={C.kraftLight} stroke={C.kraftDark} strokeWidth={4} />
      <clipPath id="b5-win-clip">
        <rect x={0} y={0} width={w} height={h} />
      </clipPath>
      <rect x={0} y={0} width={w} height={h} fill={night ? C.navyDark : C.blueLight} />
      <g clipPath="url(#b5-win-clip)">
        {night ? (
          <g>
            <path d={roughPoly(Array.from({length: 16}, (_, i): Pt => [cx + Math.cos((i / 16) * 6.283) * 44, cy + Math.sin((i / 16) * 6.283) * 44]), 'b5moon', 0.8, 4)} fill={C.yellowSoft} />
            <path d={roughPoly(Array.from({length: 16}, (_, i): Pt => [cx + 20 + Math.cos((i / 16) * 6.283) * 38, cy - 8 + Math.sin((i / 16) * 6.283) * 38]), 'b5moon2', 0.8, 4)} fill={C.navyDark} />
            {[[60, 50], [150, 90], [330, 40], [390, 120], [250, 70]].map(([x, y], i) => (
              <rect key={i} x={x} y={y} width={8} height={8} fill={C.yellowSoft} transform={`rotate(45 ${x + 4} ${y + 4})`} />
            ))}
          </g>
        ) : (
          <g>
            <path d={roughPoly(Array.from({length: 20}, (_, i): Pt => [cx + Math.cos((i / 20) * 6.283) * (i % 2 ? 40 : 56), cy + Math.sin((i / 20) * 6.283) * (i % 2 ? 40 : 56)]), 'b5sun', 0.8, 4)} fill={C.yellow} />
            <path d={roughPoly(Array.from({length: 16}, (_, i): Pt => [cx + Math.cos((i / 16) * 6.283) * 34, cy + Math.sin((i / 16) * 6.283) * 34]), 'b5sun2', 0.6, 4)} fill={C.orange} />
          </g>
        )}
      </g>
      <line x1={w / 2} y1={0} x2={w / 2} y2={h} stroke={C.kraftDark} strokeWidth={8} />
      <line x1={0} y1={h / 2} x2={w} y2={h / 2} stroke={C.kraftDark} strokeWidth={8} />
    </g>
  );
};

/** 양동이: 기준점은 손잡이(왼쪽 테두리). 몸통은 오른쪽으로 놓인다. 입구는 (100, -40) */
export const Bucket: React.FC = () => (
  <g>
    <path d={roughPoly([[0, -40], [100, -40], [88, 80], [12, 80]], 'b5buck', 1, 8)} fill={C.kraftDark} stroke={C.ink} strokeWidth={4} />
    <path d={roughRect(-4, -48, 112, 14, 3, 'b5rim', 0.6)} fill={C.brass} stroke={C.brassDark} strokeWidth={3} />
    <path d="M 14 20 L 86 20" stroke={C.kraft} strokeWidth={6} />
  </g>
);
