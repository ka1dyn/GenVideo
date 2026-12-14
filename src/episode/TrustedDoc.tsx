import React from 'react';
import {roughCircle, roughPoly, roughRect, type Pt} from '../engine/rough';
import {C} from '../tokens';

export type TrustedDocState = 'closed' | 'open' | 'hung';

/**
 * 얹을 자리와 크기. TrustedDoc 기준 좌표(px). thread 실 끝을 둘 자리 [0, -306] (hung의 고리 위쪽),
 * closed 닫힌 문서의 폭과 높이 (hung은 여기에 고리가 위로 36 더 나온다), open 펼친 문서의 폭과 높이
 */
export const TRUSTED_DOC: {thread: Pt; closed: Pt; open: Pt} = {thread: [0, -306], closed: [220, 280], open: [360, 272]};

// ---- 닫힌 문서: 앞표지가 왼쪽 아래, 뒤표지가 오른쪽 위로 밀려 두께가 보인다 ----
const FW = 186;
const FH = 258;
const FX = -110;
const DX = 34;
const DY = -22;
const SPINE = 24;

/** 인장: 톱니 둘레의 놋쇠 종이에 체크 하나 */
const Seal: React.FC<{x: number; y: number; s?: number; seed: string}> = ({x, y, s = 1, seed}) => {
  const teeth = 14;
  const edge: Pt[] = Array.from({length: teeth * 2}, (_, i) => {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rad = (i % 2 ? 42 : 49) * s;
    return [x + Math.cos(a) * rad, y + Math.sin(a) * rad];
  });
  const check: Pt[] = [[-23, 1], [-14, -8], [-5, 2], [15, -19], [24, -10], [-5, 20]];
  return (
    <g>
      <path d={roughPoly(edge, seed + 'edge', 0.4, 30)} fill={C.brass} filter="url(#sh1)" />
      <path d={roughCircle(x, y, 34 * s, seed + 'in', 0.5)} fill={C.yellowSoft} />
      <path d={roughPoly(check.map(([a, b]): Pt => [x + a * s, y + b * s]), seed + 'check', 0.3)} fill={C.shoeBrown} />
    </g>
  );
};

const Closed: React.FC<{seed: string; hung: boolean}> = ({seed, hung}) => {
  const right = FX + FW;
  const pages: Pt[] = [[FX + 8, -FH + 6], [FX + DX + 2, -FH + DY + 9], [right + DX - 9, -FH + DY + 9], [right + DX - 9, DY - 8], [right - 6, -8], [right - 6, -FH + 6]];
  const leaf = (u: number) => `M${FX + 8 + DX * u},${-FH + DY * u}H${right + DX * u}V${-8 + DY * u}`;
  return (
    <g>
      <path d={roughRect(FX + DX, -FH + DY, FW, FH, 7, seed + 'backcover', 0.7)} fill={C.shoeBrown} />
      <path d={roughPoly(pages, seed + 'pages', 0.5)} fill={C.paper} />
      <path d={leaf(0.27) + leaf(0.52)} fill="none" stroke={C.gray} strokeWidth={3} />
      {hung ? <path d={roughCircle(0, -294, 22, seed + 'ring', 0.4) + roughCircle(0, -294, 11, seed + 'hole', 0.3)} fillRule="evenodd" fill={C.brass} filter="url(#sh1)" /> : null}
      <g filter="url(#sh1)">
        <path d={roughRect(FX, -FH, FW, FH, 7, seed + 'cover', 0.7)} fill={C.shoeBrown} />
      </g>
      <path d={roughPoly([[FX, -FH + 2], [FX + SPINE, -FH + 2], [FX + SPINE, -2], [FX, -2]], seed + 'spine', 0.5)} fill={C.hairDark} />
      {hung ? <path d={roughPoly([[-11, -284], [11, -284], [12, -FH], [12, 1], [-12, 1], [-12, -FH]], seed + 'strap', 0.4)} fill={C.kraft} filter="url(#sh1)" /> : null}
      <Seal x={0} y={-FH / 2} seed={seed + 'seal'} />
    </g>
  );
};

// ---- 펼친 문서 ----
/** 한 쪽의 윤곽 (오른쪽). 안쪽은 골로 내려앉고 바깥으로 평평하다. out만큼 바깥과 아래로 넓힌다 */
const page = (side: 1 | -1, out: number): Pt[] =>
  ([[0, -248], [22, -260], [60, -264], [160 + out, -258], [160 + out, -18 + out], [60, -22 + out], [22, -18 + out], [0, -8 + out]] as Pt[]).map(([x, y]) => [x * side, y]);

/** 글줄마다 [시작 x, 끝 x]. 왼쪽 쪽은 길이만 쓴다 */
const LINES: [number, number][] = [[34, 142], [34, 130], [34, 142], [34, 136], [34, 142], [34, 104]];

const Open: React.FC<{seed: string}> = ({seed}) => {
  const [w, h] = TRUSTED_DOC.open;
  const rows = (side: 1 | -1, n: number) =>
    LINES.slice(0, n)
      .map(([a, b], i) => roughRect(side > 0 ? a : -142, -232 + i * 34, b - a, 12, 4, `${seed}t${side}${i}`, 0.5))
      .join('');
  return (
    <g>
      <path d={roughRect(-w / 2, -h, w, h, 7, seed + 'cover', 0.8)} fill={C.shoeBrown} />
      {([-1, 1] as const).map((s) => (
        <g key={s}>
          <path d={roughPoly(page(s, 10), `${seed}p${s}`, 0.5)} fill={C.gray} />
          <path d={roughPoly(page(s, 6), `${seed}q${s}`, 0.5)} fill={C.paper} />
          <path d={roughPoly(page(s, 3), `${seed}r${s}`, 0.5)} fill={C.gray} />
          <path d={roughPoly(page(s, 0), `${seed}s${s}`, 0.5)} fill={C.white} />
        </g>
      ))}
      <path d={roughPoly([[0, -248], [12, -254], [10, -14], [0, -8]], seed + 'gutter', 0.3)} fill={C.grayLight} />
      <path d={rows(-1, 6) + rows(1, 3)} fill={C.slate} />
      <Seal x={92} y={-80} s={0.92} seed={seed + 'seal'} />
    </g>
  );
};

/**
 * 믿을 만한 문서(진짜 출처): 갈색 가죽 표지에 놋쇠 인장이 붙은 두꺼운 제본 문서. 정면.
 * 기준점: 문서 바닥 가운데 (0, 0), 세 상태 모두 같은 자리. closed 폭 220(x -110..110), 높이 280. open 폭 360(x -180..180), 높이 272. hung은 closed에 띠와 고리가 더해져 높이 316.
 * 실을 매는 점(hung): [0, -306] = TRUSTED_DOC.thread (같은 파일에서 import). 고리 위쪽이다. 실은 장면이 문서 뒤에 그려 여기서 끝낸다.
 * 실에 매달려 흔들리게 하려면 이 점을 축으로 돌린다.
 * AiModel이 들 때는 s 0.6이 맞다. holdL이나 holdR 안에서 <g transform="translate(x y) scale(0.6)">로 감싼다 (1배로 펼치면 AiModel의 입과 몸을 가린다).
 */
export const TrustedDoc: React.FC<{
  /** closed 덮인 채 놓임, open 펼쳐 읽음 (쪽이 화면을 본다), hung 덮인 채 위쪽 고리에 매달림 */
  state?: TrustedDocState;
  /** 오린 가장자리의 모양을 정하는 고정 문자열. 같은 문서면 상태가 바뀌어도 같게 */
  seed?: string;
}> = ({state = 'closed', seed = 'trusted'}) => (state === 'open' ? <Open seed={seed + 'open'} /> : <Closed seed={seed} hung={state === 'hung'} />);
