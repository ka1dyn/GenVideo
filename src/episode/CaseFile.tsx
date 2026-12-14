import React from 'react';
import {roughCircle, roughEllipse, roughPoly, roughRect, type Pt} from '../engine/rough';
import {C} from '../tokens';

/** 그릴 조각: base 속 쪽과 뒤판(구멍이 뚫린 쪽), cover 겉표지, all 둘 다 */
export type CaseFilePart = 'all' | 'base' | 'cover';

/** CaseFile 자리. 모두 CaseFile 기준 px (Cut의 s로 줄이면 같이 줄어든다) */
export const CASE_FILE = {
  /** 닫힌 서류의 폭과 높이 (x -190..190, y -250..250) */
  w: 380,
  h: 500,
  /** 속 쪽 구멍: 중심과, 뒤가 온전히 보이는 지름. 둘레의 종이 단면은 이 바깥으로 지름 약 330까지 */
  hole: {x: 0, y: 0, d: 298},
  /** 겉표지가 접히는 왼쪽 경첩의 x */
  hingeX: -190,
  /** 겉표지 폭 (경첩에서 자유 가장자리까지) */
  coverW: 372,
  /** 자유 가장자리의 x: 닫혔을 때(open 0)와 활짝 넘어갔을 때(open 1). 그 사이는 caseFileEdge(open) */
  edgeClosedX: 182,
  edgeOpenX: -562,
  /** 자유 가장자리의 위아래 y (open 0과 1일 때. 펼치는 중에는 조금 길어진다) */
  edgeY: [-250, 250],
} as const;

const {w: W, h: H, hole, hingeX, coverW} = CASE_FILE;
/** 세워진 겉표지의 앞쪽 끝이 가까워 보여 길어지는 비율 */
const NEAR = 0.1;

/** 겉표지 자유 가장자리(손이 쥘 곳)의 자리 {x, top, bottom}. open은 CaseFile과 같은 값. CaseFile 기준 px */
export const caseFileEdge = (open: number) => {
  const a = Math.min(1, Math.max(0, open)) * Math.PI;
  const half = (H / 2) * (1 + NEAR * Math.sin(a));
  return {x: hingeX + coverW * Math.cos(a), top: -half, bottom: half};
};

// ---- 속 쪽 ----
/** 구멍 둘레의 종이 단면: 뒤판에서 맨 위 쪽까지 한 겹씩 바깥으로 벌어진다 */
const R = hole.d / 2;
const RING = {board: R + 2, low: R + 6, mid: R + 10.5, page: R + 15};
const PAGE = {x0: -180, x1: 187, y: 241};
const TEXT = {x0: -160, x1: 164};
const ROW_H = 10;
const ROW_STEP = 23;
const WORDS = [
  [8, 5, 10, 6, 7],
  [6, 9, 4, 8, 5],
  [9, 6, 5, 10],
  [5, 8, 7, 4, 9],
  [7, 10, 5, 6],
];

/** 낱말 조각 한 줄 */
const row = (ratios: number[], x0: number, x1: number, y: number, seed: string) => {
  const gap = 9;
  const unit = (x1 - x0 - gap * (ratios.length - 1)) / ratios.reduce((a, b) => a + b, 0);
  let x = x0;
  return ratios
    .map((r, i) => {
      const d = roughRect(x, y, r * unit, ROW_H, 3, `${seed}w${i}`, 0.4);
      x += r * unit + gap;
      return d;
    })
    .join('');
};

const Base: React.FC<{seed: string}> = ({seed}) => {
  // 한 번에 뚫은 구멍이라 겹마다 같은 seed를 쓴다: 단면의 폭이 고르게 남는다
  const torn = (r: number) => roughEllipse(hole.x, hole.y, r, r, seed + 'hole', 1.8);
  const pageHole = torn(RING.page);
  const sheet = (id: string, k: number) => roughRect(PAGE.x0, -PAGE.y - k, PAGE.x1 - PAGE.x0 - k, PAGE.y * 2 + k * 3, 0, seed + id, 0.9);
  const page = sheet('page', 0) + pageHole;
  const clip = `casefile-${seed.replace(/[^\w가-힣-]/g, '_')}`;
  const rows = Array.from({length: 18}, (_, i) => {
    const y = -186 + i * ROW_STEP;
    // 구멍이 가장 넓은 높이의 줄은 부스러기만 남으니 뺀다
    return Math.abs(y + ROW_H / 2) < 62 ? '' : row(WORDS[i % WORDS.length], TEXT.x0, i === 17 ? 70 : TEXT.x1, y, `${seed}r${i}`);
  });
  return (
    <g>
      <clipPath id={clip}>
        <path d={page} clipRule="evenodd" />
      </clipPath>
      <path d={roughRect(-W / 2, -H / 2, W, H, 8, seed + 'board', 1) + torn(RING.board)} fillRule="evenodd" fill={C.blueDeep} />
      <path d={sheet('low', 2) + torn(RING.low)} fillRule="evenodd" fill={C.paper} filter="url(#sh1)" />
      <path d={sheet('mid', 1) + torn(RING.mid)} fillRule="evenodd" fill={C.grayLight} filter="url(#sh1)" />
      <path d={page} fillRule="evenodd" fill={C.white} filter="url(#sh1)" />
      <g clipPath={`url(#${clip})`}>
        <path d={roughRect(-84, -222, 172, 17, 3, seed + 'title', 0.5)} fill={C.ink2} />
        <path d={rows.join('')} fill={C.slate} />
      </g>
    </g>
  );
};

// ---- 겉표지 ----
const rect = (x: number, y: number, w: number, h: number): Pt[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

const Cover: React.FC<{seed: string; open: number}> = ({seed, open}) => {
  const a = open * Math.PI;
  // 옆으로 서도 판지 두께만큼은 남긴다 (폭이 0이면 필터가 조각을 통째로 지운다)
  const turn = Math.cos(a);
  const edgeOn = Math.abs(turn) < 0.012;
  const cos = edgeOn ? 0.012 : turn;
  const lift = Math.abs(turn) < 0.1 ? undefined : open > 0.02 && open < 0.98 ? 'url(#sh2)' : 'url(#sh1)';
  const near = NEAR * Math.sin(a);
  // 표지 위의 점(u: 경첩에서 잰 거리)을 펼친 각도만큼 좁히고, 앞쪽 끝은 조금 키운다
  const fold = (d: string) =>
    d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, u, y) => `${(hingeX + Number(u) * cos).toFixed(1)},${(Number(y) * (1 + (near * Number(u)) / coverW)).toFixed(1)}`);
  const poly = (pts: Pt[], id: string, amp = 0.5) => fold(roughPoly(pts, seed + id, amp));
  const face = fold(roughRect(0, -H / 2, coverW, H, 8, seed + 'cover', 1));
  const bar = (x: number, y: number, w: number, h: number, id: string) => poly(rect(x, y, w, h), id, 0.5);
  const cx = 204;
  const pan = (x: number, id: string) =>
    poly(
      [
        [x - 37, -56],
        [x + 37, -56],
        [x + 27, -40],
        [x + 12, -33],
        [x - 12, -33],
        [x - 27, -40],
      ],
      id,
      0.4,
    );
  return (
    <g filter={lift}>
      {/* 판지 두께. 정확히 옆으로 섰을 때(open 0.5)에도 얇은 선으로 남는다 */}
      <path d={face} fill={C.blueDeep} stroke={C.blueDeep} strokeWidth={4} strokeLinejoin="round" />
      {edgeOn ? null : cos >= 0 ? (
        <g>
          <path d={face} fill={C.blue} />
          <path d={bar(0, -H / 2, 36, H, 'spine')} fill={C.blueDeep} />
          {/* 저울: 법원 서류의 표지 장식 */}
          <path
            d={fold(`M${cx - 72},-146L${cx - 106},-56M${cx - 72},-146L${cx - 38},-56M${cx + 72},-146L${cx + 38},-56M${cx + 72},-146L${cx + 106},-56`)}
            fill="none"
            stroke={C.brass}
            strokeWidth={3}
          />
          <g fill={C.brass}>
            <path d={bar(cx - 80, -152, 160, 11, 'beam')} />
            <path d={bar(cx - 6, -164, 12, 152, 'post')} />
            <path d={fold(roughCircle(cx, -170, 13, seed + 'knob', 0.4))} />
            <path d={bar(cx - 46, -18, 92, 14, 'foot')} />
            <path d={pan(cx - 72, 'panL')} />
            <path d={pan(cx + 72, 'panR')} />
          </g>
          <path d={bar(cx - 122, 54, 244, 138, 'label')} fill={C.white} filter="url(#sh1)" />
          <path d={bar(cx - 72, 78, 144, 17, 'l0')} fill={C.ink2} />
          <path d={bar(cx - 98, 116, 196, 10, 'l1') + bar(cx - 98, 138, 196, 10, 'l2') + bar(cx - 98, 160, 196, 10, 'l3')} fill={C.slate} />
        </g>
      ) : (
        <g>
          <path d={face} fill={C.blue} />
          <path d={bar(6, -236, coverW - 20, 472, 'lining')} fill={C.blueLight} />
        </g>
      )}
    </g>
  );
};

/**
 * 법원에 낸 판례 서류철 한 부 (정면). 닫으면 저울이 그려진 번듯한 파란 표지, 표지를 열면 속 쪽 한가운데가 둥글게 뚫려 뒤가 보인다.
 * 기준점: 닫힌 서류의 한가운데 (0, 0) = 구멍 중심. 폭 380(x -190..190), 높이 500(y -250..250). 활짝 열면 표지가 왼쪽으로 x -562까지 나간다.
 * 자리는 CASE_FILE: 구멍 중심 (0, 0), 뒤가 보이는 지름 298, 경첩 x -190, 표지의 자유 가장자리 x 182(닫힘) / -562(열림), y -250..250.
 * 펼치는 중의 자유 가장자리는 caseFileEdge(open) → {x, top, bottom}. BigHand의 쥐는 점은 여기서 서류 안쪽으로 화면 30px쯤 들어간 곳에 둔다.
 * 여러 부를 겹쳐 통로로 만들려면 중심을 맞추고 뒤로 갈수록 s를 줄인다. 앞 구멍이 뒤 서류의 폭을 다 담는 비율은 0.78이고, 이보다 크면 뒤 서류의 좌우가 가려진다.
 * 손을 사이에 끼우려면 part="base", BigHand back, part="cover", BigHand front 차례로 그린다. 두 조각은 open과 seed를 똑같이 주고,
 * Cut도 x, y, s, seed, j를 똑같이 준다. 표지 그림자는 안에 있으니 cover의 Cut은 z={0}.
 * part="base"만 그리면 open이 0이어도 구멍이 보인다. 닫힌 모습은 "all"이나 cover까지 함께 그린다.
 */
export const CaseFile: React.FC<{
  /** 오린 가장자리의 모양을 정하는 고정 문자열. 여러 부면 다르게 */
  seed?: string;
  /** 표지를 펼친 정도 0..1 (0 닫힘, 0.5 옆으로 서서 선만 보임, 1 왼쪽으로 활짝). 0.5부터 표지 안쪽 면이 보인다 */
  open?: number;
  /** 속 쪽(base)과 겉표지(cover)를 나누어 그리기 */
  part?: CaseFilePart;
}> = ({seed = 'case', open = 0, part = 'all'}) => (
  <g>
    {part !== 'cover' ? <Base seed={seed} /> : null}
    {part !== 'base' ? <Cover seed={seed} open={Math.min(1, Math.max(0, open))} /> : null}
  </g>
);
