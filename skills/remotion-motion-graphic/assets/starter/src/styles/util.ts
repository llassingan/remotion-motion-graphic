export const clamp = (v: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const range = (frame: number, start: number, end: number) =>
  clamp((frame - start) / Math.max(1e-6, end - start));

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInCubic = (t: number) => Math.pow(clamp(t), 3);
export const easeInOutCubic = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeInOutSine = (t: number) =>
  0.5 - 0.5 * Math.cos(Math.PI * clamp(t));
export const easeOutQuint = (t: number) => 1 - Math.pow(1 - clamp(t), 5);
export const easeOutBack = (t: number, s = 1.70158) => {
  const x = clamp(t) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
};

/** True when a `#rrggbb` colour is dark enough to need light ink on top. */
export const isDarkHex = (hex: string): boolean => {
  const m = hex.replace('#', '');
  if (m.length < 6) return false;
  const r = parseInt(m.slice(0, 2), 16);
  const g = parseInt(m.slice(2, 4), 16);
  const b = parseInt(m.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.5;
};

export const mulberry32 = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export type Pt = {x: number; y: number};

/** Catmull-Rom spline through every point, sampled per segment. */
export const catmullRomSamples = (pts: Pt[], perSegment = 24): Pt[] => {
  if (pts.length < 2) return pts;
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < perSegment; s++) {
      const t = s / perSegment;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
      const y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
      out.push({x, y});
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};

const dist = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);

export const polylineLength = (pts: Pt[]) => {
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += dist(pts[i - 1], pts[i]);
  return total;
};

/** Slice a polyline to a fraction of its length, returning the tip. */
export const slicePolyline = (pts: Pt[], progress: number) => {
  const p = clamp(progress);
  if (pts.length === 0) return {points: [] as Pt[], tip: {x: 0, y: 0}};
  if (p <= 0) return {points: [pts[0]], tip: pts[0]};
  const total = polylineLength(pts);
  const target = total * p;
  const out: Pt[] = [pts[0]];
  let walked = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const seg = dist(a, b);
    if (walked + seg >= target) {
      const t = seg === 0 ? 0 : (target - walked) / seg;
      const tip = {x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t)};
      out.push(tip);
      return {points: out, tip};
    }
    walked += seg;
    out.push(b);
  }
  return {points: out, tip: pts[pts.length - 1]};
};

export const toPath = (pts: Pt[]) =>
  pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');

export const iso = (
  x: number,
  z: number,
  y = 0,
  scale = 44,
  ox = 540,
  oy = 1160,
): Pt => ({
  x: ox + (x - z) * scale,
  y: oy + (x + z) * scale * 0.5 - y * scale,
});

export const fmtNumber = (
  value: number,
  decimals: number,
  prefix = '',
  suffix = '',
) =>
  `${prefix}${value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}${suffix}`;
