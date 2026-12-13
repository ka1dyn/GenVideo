import {random} from 'remotion';

export type Pt = [number, number];

const f1 = (n: number) => (Math.round(n * 10) / 10).toString();
const r = (seed: string, k: number) => random(`${seed}#${k}`) - 0.5;

/** Closed polygon with slightly wobbly, hand-cut edges (straight segments, sharp-ish corners). */
export const roughPoly = (pts: Pt[], seed: string, amp = 1.1, seg = 16): string => {
  const out: Pt[] = [];
  let k = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    const n = Math.max(1, Math.round(len / seg));
    const nx = -(y1 - y0) / len;
    const ny = (x1 - x0) / len;
    for (let s = 0; s < n; s++) {
      const u = s / n;
      const j = s === 0 ? r(seed, k++) * amp * 0.6 : r(seed, k++) * 2 * amp;
      out.push([x0 + (x1 - x0) * u + nx * j, y0 + (y1 - y0) * u + ny * j]);
    }
  }
  return 'M' + out.map((p) => `${f1(p[0])},${f1(p[1])}`).join('L') + 'Z';
};

/** Smooth closed curve (Catmull-Rom) through points. */
export const smoothClosed = (pts: Pt[]): string => {
  const n = pts.length;
  let d = `M${f1(pts[0][0])},${f1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f1(c1[0])},${f1(c1[1])} ${f1(c2[0])},${f1(c2[1])} ${f1(p2[0])},${f1(p2[1])}`;
  }
  return d + 'Z';
};

/** Smooth open curve (Catmull-Rom) through points. */
export const smoothOpen = (pts: Pt[]): string => {
  const n = pts.length;
  let d = `M${f1(pts[0][0])},${f1(pts[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(n - 1, i + 2)];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f1(c1[0])},${f1(c1[1])} ${f1(c2[0])},${f1(c2[1])} ${f1(p2[0])},${f1(p2[1])}`;
  }
  return d;
};

/** Hand-cut ellipse. */
export const roughEllipse = (cx: number, cy: number, rx: number, ry: number, seed: string, amp = 1.0): string => {
  const per = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  const n = Math.max(14, Math.round(per / 16));
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const j = 1 + (r(seed, i) * 2 * amp) / Math.max(rx, ry);
    pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]);
  }
  return smoothClosed(pts);
};

/** Hand-cut circle. */
export const roughCircle = (cx: number, cy: number, rad: number, seed: string, amp = 1.0) =>
  roughEllipse(cx, cy, rad, rad, seed, amp);

/** Hand-cut rounded rectangle. */
export const roughRect = (x: number, y: number, w: number, h: number, rad: number, seed: string, amp = 1.1): string => {
  const rr = Math.min(rad, w / 2, h / 2);
  const pts: Pt[] = [];
  const corner = (cx: number, cy: number, a0: number) => {
    const steps = rr > 0 ? 4 : 1;
    for (let s = 0; s <= steps - (rr > 0 ? 0 : 1); s++) {
      const a = a0 + (s / steps) * (Math.PI / 2);
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
  };
  corner(x + w - rr, y + rr, -Math.PI / 2);
  corner(x + w - rr, y + h - rr, 0);
  corner(x + rr, y + h - rr, Math.PI / 2);
  corner(x + rr, y + rr, Math.PI);
  return roughPoly(pts, seed, amp, 18);
};

/** Wobbly hand-drawn line through points (for marker strokes). */
export const wobbleLine = (pts: Pt[], seed: string, amp = 1.5, seg = 22): string => {
  const out: Pt[] = [];
  let k = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    const n = Math.max(1, Math.round(len / seg));
    const nx = -(y1 - y0) / len;
    const ny = (x1 - x0) / len;
    for (let s = 0; s < n; s++) {
      const u = s / n;
      const j = r(seed, k++) * 2 * amp;
      out.push([x0 + (x1 - x0) * u + nx * j, y0 + (y1 - y0) * u + ny * j]);
    }
  }
  out.push(pts[pts.length - 1]);
  return smoothOpen(out);
};

/** Hand-drawn loop (annotation circle) that slightly overshoots its start. */
export const markerLoop = (cx: number, cy: number, rx: number, ry: number, seed: string): string => {
  const pts: Pt[] = [];
  const n = 26;
  const a0 = -2.2 + r(seed, 99) * 0.4;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const a = a0 + u * Math.PI * 2.18;
    const grow = 1 + 0.07 * u + r(seed, i) * 0.04;
    pts.push([cx + Math.cos(a) * rx * grow, cy + Math.sin(a) * ry * grow]);
  }
  return smoothOpen(pts);
};
