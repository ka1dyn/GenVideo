import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {BASE_BG, BG, C, type BgName} from '../tokens';
import {roughCircle, roughPoly, Pt} from './rough';
import {jit, rnd, useT} from './stop';

/** Shared SVG definitions: paper drop shadows at four heights above the table, glow, patterns. */
export const Defs: React.FC = () => (
  <defs>
    <filter id="sh1" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="2.5" dy="4" stdDeviation="2.4" floodColor="#1c1208" floodOpacity="0.34" />
    </filter>
    <filter id="sh2" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="5" dy="8" stdDeviation="5" floodColor="#1c1208" floodOpacity="0.34" />
    </filter>
    <filter id="sh3" x="-40%" y="-40%" width="180%" height="180%">
      <feDropShadow dx="10" dy="16" stdDeviation="9" floodColor="#1c1208" floodOpacity="0.3" />
    </filter>
    <filter id="sh4" x="-50%" y="-50%" width="200%" height="200%">
      <feDropShadow dx="20" dy="30" stdDeviation="16" floodColor="#1c1208" floodOpacity="0.26" />
    </filter>
    <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="14" />
    </filter>
    <filter id="glowS" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="5" />
    </filter>
    <pattern id="halftone" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
      <circle cx="6" cy="6" r="2.6" fill="#ffffff" opacity="0.22" />
    </pattern>
    <pattern id="halftoneDark" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
      <circle cx="5" cy="5" r="2.1" fill="#000000" opacity="0.18" />
    </pattern>
    <pattern id="hazard" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="40" height="40" fill={C.red} />
      <rect width="20" height="40" fill={C.white} />
    </pattern>
    <pattern id="corrugate" width="9" height="9" patternUnits="userSpaceOnUse">
      <rect width="9" height="9" fill="none" />
      <line x1="0" y1="0" x2="0" y2="9" stroke="#000" strokeOpacity="0.06" strokeWidth="3" />
    </pattern>
  </defs>
);

type CutProps = {
  x?: number;
  y?: number;
  r?: number;
  s?: number;
  sx?: number;
  sy?: number;
  /** shadow height 0..4 */
  z?: number;
  /** wobble amount (1 = animated piece, 0.3 = glued-down prop, 0 = locked) */
  j?: number;
  seed?: string;
  o?: number;
  children: React.ReactNode;
};

/** 종이 조각: (x, y)에 놓고 r도 돌리고 s배. z 그림자 높이 0..4 (1 붙음, 2 놓임, 3 떠 있음, 4 손에 들림), j 떨림 (1 움직이는 조각, 0.3 붙은 소품, 0 고정) */
export const Cut: React.FC<CutProps> = ({x = 0, y = 0, r = 0, s = 1, sx = 1, sy = 1, z = 2, j = 1, seed = 'c', o = 1, children}) => {
  const {idx} = useT();
  if (o <= 0.001) return null;
  const jx = jit(seed + 'x', idx, 1.2 * j);
  const jy = jit(seed + 'y', idx, 1.2 * j);
  const jr = jit(seed + 'r', idx, 0.5 * j);
  const inner = (
    <g transform={`translate(${x + jx} ${y + jy}) rotate(${r + jr}) scale(${s * sx} ${s * sy})`} opacity={o}>
      {children}
    </g>
  );
  const zz = Math.max(0, Math.min(4, Math.round(z)));
  return zz > 0 ? <g filter={`url(#sh${zz})`}>{inner}</g> : inner;
};

/** Marker / highlighter stroke drawn on progressively (p: 0..1). */
export const Stroke: React.FC<{
  d: string;
  color?: string;
  w?: number;
  p?: number;
  o?: number;
  cap?: 'round' | 'butt' | 'square';
  blend?: boolean;
  dash?: string;
}> = ({d, color = C.red, w = 7, p = 1, o = 1, cap = 'round', blend = false, dash}) => {
  if (p <= 0.002) return null;
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap={cap}
      strokeLinejoin="round"
      pathLength={dash ? undefined : 1}
      strokeDasharray={dash ?? '1 1'}
      strokeDashoffset={dash ? 0 : 1 - Math.min(1, p)}
      opacity={o}
      style={blend ? {mixBlendMode: 'multiply'} : undefined}
    />
  );
};

/** Torn strip of masking tape (semi-transparent). */
export const Tape: React.FC<{x: number; y: number; w?: number; h?: number; r?: number; seed: string; color?: string; o?: number}> = ({
  x,
  y,
  w = 130,
  h = 36,
  r = 0,
  seed,
  color = 'rgba(234,218,172,0.9)',
  o = 1,
}) => {
  const pts: Pt[] = [];
  const teeth = 6;
  for (let i = 0; i <= teeth; i++) pts.push([-w / 2 + (i % 2 ? 5 : 0) + (rnd(seed + 'l' + i) - 0.5) * 4, -h / 2 + (h * i) / teeth]);
  for (let i = teeth; i >= 0; i--) pts.push([w / 2 - (i % 2 ? 5 : 0) + (rnd(seed + 'r' + i) - 0.5) * 4, -h / 2 + (h * i) / teeth]);
  return (
    <Cut x={x} y={y} r={r} z={1} j={0.35} seed={seed} o={o}>
      <path d={roughPoly(pts, seed, 0.6, 30)} fill={color} />
      <line x1={-w / 2 + 8} y1={-h / 2 + 7} x2={w / 2 - 8} y2={-h / 2 + 7} stroke="#fff" strokeOpacity={0.25} strokeWidth={2} />
    </Cut>
  );
};

/** Push-pin seen from above. */
export const PushPin: React.FC<{x: number; y: number; color?: string; seed: string; s?: number}> = ({x, y, color = C.red, seed, s = 1}) => (
  <Cut x={x} y={y} s={s} z={2} j={0.3} seed={seed}>
    <path d={roughCircle(0, 0, 15, seed, 0.6)} fill={color} />
    <circle cx={0} cy={0} r={15} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={2} />
    <circle cx={-5} cy={-5} r={5} fill="#fff" opacity={0.55} />
  </Cut>
);

/** Camera + background: everything inside moves together. */
export type Cam = {x?: number; y?: number; s?: number; r?: number};

/**
 * 장면의 바탕: 배경 종이 + 카메라. 장면마다 하나로 전체를 감싼다.
 * cam {x, y, s, r}: (x, y)를 화면 가운데에 두고 s배 확대, r도 회전. under: SVG 아래에 깔 HTML (TexImg 등)
 */
export const Stage: React.FC<{
  /** 배경 종이 (tokens BG의 이름). 장면마다 고른다. 생략하면 채널 기본(cream), 'none'이면 배경 없음 */
  bg?: BgName | 'none';
  /** 배경 종이를 깔 자리 [x, y, 폭, 높이]. 기본은 화면보다 조금 크다. 카메라가 멀리 가거나 물러나면(s < 1) 화면을 다 덮게 넓힌다 */
  bgRect?: [number, number, number, number];
  cam?: Cam;
  under?: React.ReactNode;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({bg = BASE_BG, bgRect = [-240, -135, 2400, 1350], cam = {}, under, children, style}) => {
  const src = bg === 'none' ? null : BG[bg];
  const {x = 960, y = 540, s = 1, r = 0} = cam;
  const tf = `translate(960px,540px) rotate(${r}deg) scale(${s}) translate(${-x}px,${-y}px)`;
  return (
    <AbsoluteFill style={{overflow: 'hidden', ...style}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: tf}}>
        {src ? (
          <Img
            src={staticFile(src)}
            style={{position: 'absolute', left: bgRect[0], top: bgRect[1], width: bgRect[2], height: bgRect[3], maxWidth: 'none'}}
          />
        ) : null}
        {under}
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <Defs />
          {children}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

/** Absolutely placed textured image inside a Stage. */
export const TexImg: React.FC<{src: string; x: number; y: number; w: number; h: number; r?: number}> = ({src, x, y, w, h, r = 0}) => (
  <Img
    src={staticFile(src)}
    style={{position: 'absolute', left: x, top: y, width: w, height: h, maxWidth: 'none', objectFit: 'cover', transform: `rotate(${r}deg)`}}
  />
);

/** Film look on top of the whole frame: paper fibre, warm grade, vignette, exposure flicker, grain. */
export const Overlays: React.FC<{idx: number; dark?: number}> = ({idx, dark = 0}) => {
  const flick = 0.01 + 0.035 * rnd('flick' + idx);
  return (
    <>
      <AbsoluteFill style={{mixBlendMode: 'soft-light', opacity: 0.6}}>
        <Img src={staticFile('tex/paper_overlay.jpg')} style={{width: 1920, height: 1080}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#ffb468', mixBlendMode: 'soft-light', opacity: 0.12}} />
      <AbsoluteFill
        style={{background: 'radial-gradient(ellipse 72% 68% at 50% 46%, rgba(0,0,0,0) 52%, rgba(18,10,2,0.48) 100%)'}}
      />
      <AbsoluteFill style={{background: '#000', opacity: flick + dark}} />
      <AbsoluteFill style={{mixBlendMode: 'overlay', opacity: 0.22}}>
        <Img src={staticFile(`tex/grain${idx % 6}.png`)} style={{width: 1920, height: 1080}} />
      </AbsoluteFill>
    </>
  );
};
