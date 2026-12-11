import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT} from './fonts';
import type {SceneProps} from './types';
import {clamp, easeOutBack, mulberry32, range} from './util';

const Y0 = 390;
const Y1 = 1360;
const T0 = 0.45;
const STEP = 0.29;

const RAW = [
  ['Mercury', 4879, ['#bdb6cf', '#8a82a3'], '#6b6a8f'],
  ['Venus', 12104, ['#ffd98a', '#e9a45a'], '#e9a45a'],
  ['Mars', 6779, ['#ff7a5c', '#c4433b'], '#ff5a4d'],
  ['Jupiter', 139820, ['#f7cf9b', '#e39b67', '#f8e6c4', '#c97c58'], '#f08a4b'],
  ['Saturn', 116460, ['#f7dfa6', '#e3b871', '#f8ecc8'], '#e9b44c'],
  ['Uranus', 50724, ['#9ff0ee', '#62cfd8'], '#2fc6c9'],
  ['Neptune', 49244, ['#6d93ff', '#3d5fe0'], '#4a6bff'],
] as const;

type Planet = {
  name: string;
  r: number;
  cy: number;
  cols: string[];
  labelColor: string;
  side: number;
  time: number;
  bands: boolean;
  rings: boolean;
  blobs: {dx: number; dy: number; rx: number; ry: number}[];
};

const PlanetSvg: React.FC<{
  id: string;
  cx: number;
  cy: number;
  r: number;
  cols: string[];
  bands: boolean;
  rings: boolean;
  earth?: boolean;
  blobs: {dx: number; dy: number; rx: number; ry: number}[];
}> = ({id, cx, cy, r, cols, bands, rings, earth, blobs}) => {
  const clip = `clip-${id}`;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r * 1.12} fill={cols[0]} opacity={0.5} filter="url(#ks-glow)" />
      {rings && (
        <ellipse
          cx={cx}
          cy={cy}
          rx={r * 2.15}
          ry={r * 0.42}
          fill="none"
          stroke="#e7c98d"
          strokeWidth={r * 0.2}
          opacity={0.85}
          transform={`rotate(-14 ${cx} ${cy})`}
        />
      )}
      <defs>
        <clipPath id={clip}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <circle cx={cx} cy={cy} r={r} fill={cols[0]} />
        {bands
          ? Array.from({length: 7}, (_, k) => {
              const yy = cy - r + ((k + 0.5) * (2 * r)) / 7;
              return (
                <rect
                  key={k}
                  x={cx - r}
                  y={yy - r * 0.06 - (k % 2) * r * 0.03}
                  width={2 * r}
                  height={r * (0.1 + (k % 3) * 0.05)}
                  fill={cols[1 + (k % (cols.length - 1))]}
                  opacity={0.8}
                />
              );
            })
          : blobs.map((b, k) => (
              <ellipse
                key={k}
                cx={cx + b.dx * r}
                cy={cy + b.dy * r}
                rx={b.rx * r}
                ry={b.ry * r}
                fill={cols[1] ?? cols[0]}
                opacity={0.75}
              />
            ))}
        {earth &&
          [
            [-0.3, -0.2, 0.5, 0.35],
            [0.35, 0.25, 0.4, 0.3],
            [0.1, -0.55, 0.3, 0.18],
          ].map(([dx, dy, a, b], k) => (
            <ellipse
              key={`e-${k}`}
              cx={cx + dx * r}
              cy={cy + dy * r}
              rx={a * r}
              ry={b * r}
              fill="#3fd28f"
            />
          ))}
        <ellipse
          cx={cx - r * 0.55}
          cy={cy}
          rx={r * 1.02}
          ry={r * 1.25}
          fill="#1c1653"
          opacity={0.78}
        />
        <circle
          cx={cx + r * 0.35}
          cy={cy - r * 0.38}
          r={r * 0.22}
          fill="#ffffff"
          opacity={0.16}
          filter="url(#ks-soft)"
        />
      </g>
      {rings && (
        <path
          d={`M${cx - r * 2.15},${cy} A${r * 2.15},${r * 0.42} 0 0 0 ${cx + r * 2.15},${cy}`}
          fill="none"
          stroke="#f3dca7"
          strokeWidth={r * 0.2}
          opacity={0.95}
          transform={`rotate(-14 ${cx} ${cy})`}
        />
      )}
    </g>
  );
};

type KsPalette = {stops: [string, string, string]; haze: string; base: string};

const KS_PALETTES: Record<string, KsPalette> = {
  space: {stops: ['#140c3f', '#0c0830', '#26103f'], haze: '#3a1f86', base: '#0d0930'},
  violet: {stops: ['#2b1055', '#1b0830', '#3b0f4f'], haze: '#7b2ff7', base: '#1b0830'},
  teal: {stops: ['#04242e', '#062f3a', '#0a2e3d'], haze: '#0e7490', base: '#062f3a'},
};

export const Kurzgesagt: React.FC<SceneProps> = ({lines, tag, seed, palette, bodies}) => {
  const pal = KS_PALETTES[(palette ?? 'space').toLowerCase()] ?? KS_PALETTES.space;
  const demoScene = !bodies || bodies.length === 0;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const {rE, rM, planets, endY} = useMemo(() => {
    const rnd = mulberry32(seed ?? 11);
    // DEMO MODE ONLY (no `bodies`): the 7 planets stacked Earth->Moon to scale.
    // Real videos must pass `bodies` (SKILL.md step 4, style catalog).
    // Generic mode: caller-supplied bodies scaled to fit the same stack.
    const src = demoScene
      ? RAW.map(([name, diameter, cols, labelColor]) => ({
          name,
          diameter,
          cols: [...cols],
          labelColor,
          bands: cols.length > 2,
          rings: name === 'Saturn',
        }))
      : bodies!.map((b) => ({
          name: b.label,
          diameter: b.size,
          cols: b.colors.length > 0 ? b.colors : ['#cccccc'],
          labelColor: b.labelColor ?? b.colors[0] ?? '#cccccc',
          bands: b.bands ?? b.colors.length > 2,
          rings: b.rings ?? false,
        }));
    const total = src.reduce((s, b) => s + b.diameter, 0) || 1;
    const KM = demoScene ? (Y1 - Y0) / 406700 : ((Y1 - Y0) * 0.92) / total;
    const earthR = demoScene ? 6371 * KM : 0;
    const moonR = demoScene ? 1737 * KM : 0;
    let y = demoScene ? Y0 + earthR : Y0 + ((Y1 - Y0 - total * KM) / 2);
    const list: Planet[] = src.map((b, i) => {
      const r = (b.diameter / 2) * KM;
      const cy = y + r;
      y += 2 * r;
      return {
        name: b.name,
        r,
        cy,
        cols: b.cols,
        labelColor: b.labelColor,
        side: i % 2 ? 1 : -1,
        time: T0 + i * STEP,
        bands: b.bands,
        rings: b.rings,
        blobs: Array.from({length: 5}, () => ({
          dx: (rnd() - 0.3) * 1.2,
          dy: (rnd() - 0.5) * 1.4,
          rx: 0.18 + rnd() * 0.2,
          ry: 0.1 + rnd() * 0.12,
        })),
      };
    });
    return {rE: earthR, rM: moonR, planets: list, endY: y};
  }, [seed, bodies, demoScene]);

  const stars = useMemo(() => {
    const rnd = mulberry32(seed ?? 11);
    const dots = Array.from({length: 170}, (_, i) => ({
      x: rnd() * 1080,
      y: rnd() * 1920,
      r: rnd() < 0.85 ? 1 + rnd() * 2.2 : 3 + rnd() * 1.5,
      color: rnd() < 0.6 ? '#6f5fd6' : '#d9d2ff',
      opacity: 0.35 + rnd() * 0.6,
      phase: rnd() * Math.PI * 2,
      kind: i % 4 === 0 ? 'twinkle' : 'still',
    }));
    const sparkles = Array.from({length: 14}, () => ({
      x: rnd() * 1080,
      y: rnd() * 1920,
      s: 6 + rnd() * 7,
      phase: rnd() * Math.PI * 2,
    }));
    return {dots, sparkles};
  }, [seed]);

  const t = frame / fps;
  const tp = T0 + Math.max(0, planets.length - 1) * STEP + 0.34;
  // Neutral placeholder only — real captions come from props (SKILL.md step 4).
  const captions = lines.length > 0 ? lines : ['Your caption here', 'and then this.', 'Your payoff.'];
  const captionAt = (i: number) => {
    if (i === 0) return t >= 0.15 && t < 1.3;
    if (i === 1) return t >= 1.3 && t < tp;
    return t >= tp;
  };

  const popAt = (at: number) =>
    easeOutBack(range(frame, at * fps, (at + 0.28) * fps), 2.2);

  const gy0 = endY + 3;
  const gy1 = Y1 - rM - 3;

  return (
    <AbsoluteFill style={{backgroundColor: pal.base}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="ks-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={pal.stops[0]} />
            <stop offset="0.55" stopColor={pal.stops[1]} />
            <stop offset="1" stopColor={pal.stops[2]} />
          </linearGradient>
          <radialGradient id="ks-haze" cx="0.5" cy="0.55" r="0.6">
            <stop offset="0" stopColor={pal.haze} stopOpacity="0.45" />
            <stop offset="1" stopColor="#3a1f86" stopOpacity="0" />
          </radialGradient>
          <filter id="ks-glow" x="-1" y="-1" width="3" height="3">
            <feGaussianBlur stdDeviation="18" />
          </filter>
          <filter id="ks-soft" x="-1" y="-1" width="3" height="3">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <rect width={1080} height={1920} fill="url(#ks-bg)" />
        <rect width={1080} height={1920} fill="url(#ks-haze)" />

        {stars.dots.map((s, i) => {
          const tw =
            s.kind === 'twinkle'
              ? 0.55 + 0.45 * Math.sin(frame / 11 + s.phase)
              : 1;
          return (
            <circle
              key={i}
              cx={s.x}
              cy={s.y}
              r={s.r}
              fill={s.color}
              opacity={s.opacity * tw}
            />
          );
        })}
        {stars.sparkles.map((s, i) => {
          const o = 0.3 + 0.4 * Math.abs(Math.sin(frame / 13 + s.phase));
          return (
            <path
              key={`sp-${i}`}
              d={`M${s.x},${s.y - s.s} Q${s.x},${s.y} ${s.x + s.s},${s.y} Q${s.x},${s.y} ${s.x},${s.y + s.s} Q${s.x},${s.y} ${s.x - s.s},${s.y} Q${s.x},${s.y} ${s.x},${s.y - s.s}Z`}
              fill="#b9aaff"
              opacity={o}
            />
          );
        })}

        <g transform={`translate(0 ${14 - 24 * clamp(t / 4)})`}>
          <line
            x1={540}
            y1={Y0}
            x2={540}
            y2={Y1}
            stroke="#8d7dff"
            strokeWidth={3}
            strokeDasharray="6 12"
            opacity={t >= 0.2 ? 0.75 : 0}
          />

          {demoScene && (
          <>
          <PlanetSvg
            id="earth"
            cx={540}
            cy={Y0}
            r={rE}
            cols={['#3aa0ff', '#2b7fe0']}
            bands={false}
            rings={false}
            earth
            blobs={[]}
          />
          <PlanetSvg
            id="moon"
            cx={540}
            cy={Y1}
            r={rM}
            cols={['#ddd7f0', '#b5adcf']}
            bands={false}
            rings={false}
            blobs={[]}
          />
          </>
          )}

          {planets.map((p) => {
            const q = 1 - popAt(p.time);
            const side = p.side;
            return (
              <g
                key={p.name}
                transform={`translate(${side * 760 * q} 0) rotate(${side * 40 * q} 540 ${p.cy})`}
              >
                <PlanetSvg
                  id={p.name}
                  cx={540}
                  cy={p.cy}
                  r={p.r}
                  cols={p.cols}
                  bands={p.bands}
                  rings={p.rings}
                  blobs={p.blobs}
                />
              </g>
            );
          })}

          {demoScene && (
          <path
            d={`M478,${gy0} h-16 V${gy1} h16`}
            fill="none"
            stroke="#3cf2a0"
            strokeWidth={5}
            strokeLinecap="round"
            opacity={t >= tp ? 1 : 0}
          />
          )}
        </g>
      </svg>

      {[
        {text: 'Earth', x: 580, y: Y0, color: '#2f8cff', side: 'right' as const, at: 0.2},
        {text: 'Moon, 406,700 km away', x: 580, y: Y1, color: '#8d7dff', side: 'right' as const, at: 0.25},
      ].map((tagData) => {
        if (!demoScene) return null;
        const p = popAt(tagData.at);
        return (
          <div
            key={tagData.text}
            style={{
              position: 'absolute',
              left: tagData.x,
              top: tagData.y,
              background: tagData.color,
              color: '#ffffff',
              fontFamily: FONT.poppins,
              fontWeight: 600,
              fontSize: 27,
              lineHeight: 1,
              padding: '8px 18px 10px',
              borderRadius: 12,
              whiteSpace: 'nowrap',
              transform: `translate(0, -50%) scale(${p})`,
              transformOrigin: '0 50%',
              visibility: p > 0 ? 'visible' : 'hidden',
            }}
          >
            {tagData.text}
          </div>
        );
      })}

      {(() => {
        const big = planets[3];
        if (!demoScene || !big) return null;
        const p = popAt(big.time + 0.2);
        return (
          <div
            style={{
              position: 'absolute',
              left: 540 + Math.max(big.r, 10) + 26,
              top: big.cy,
              background: big.labelColor,
              color: '#ffffff',
              fontFamily: FONT.poppins,
              fontWeight: 600,
              fontSize: 27,
              lineHeight: 1,
              padding: '8px 18px 10px',
              borderRadius: 12,
              whiteSpace: 'nowrap',
              transform: `translate(0, -50%) scale(${p})`,
              transformOrigin: '0 50%',
            }}
          >
            {big.name}
          </div>
        );
      })()}
      {(() => {
        const saturn = planets[4];
        if (!demoScene || !saturn) return null;
        const p = popAt(saturn.time + 0.2);
        return (
          <div
            style={{
              position: 'absolute',
              left: 540 - saturn.r - 26,
              top: saturn.cy,
              background: saturn.labelColor,
              color: '#ffffff',
              fontFamily: FONT.poppins,
              fontWeight: 600,
              fontSize: 27,
              lineHeight: 1,
              padding: '8px 18px 10px',
              borderRadius: 12,
              whiteSpace: 'nowrap',
              transform: `translate(-100%, -50%) scale(${p})`,
              transformOrigin: '100% 50%',
            }}
          >
            {saturn.name}
          </div>
        );
      })()}
      {(() => {
        if (!demoScene) return null;
        const p = popAt(T0 + 2 * STEP + 0.2);
        return (
          <div
            style={{
              position: 'absolute',
              left: 540 - 40,
              top: Y0 + rE + 30,
              background: '#7d7aa8',
              color: '#ffffff',
              fontFamily: FONT.poppins,
              fontWeight: 600,
              fontSize: 27,
              lineHeight: 1,
              padding: '8px 18px 10px',
              borderRadius: 12,
              whiteSpace: 'nowrap',
              transform: `translate(-100%, -50%) scale(${p})`,
              transformOrigin: '100% 50%',
            }}
          >
            Mercury, Venus, Mars
          </div>
        );
      })()}

      {(() => {
        if (!demoScene) return null;
        const p = popAt(tp + 0.08);
        return (
          <div
            style={{
              position: 'absolute',
              left: 446,
              top: (gy0 + gy1) / 2,
              background: '#3cf2a0',
              color: '#0d2a1e',
              fontFamily: FONT.poppins,
              fontWeight: 600,
              fontSize: 27,
              lineHeight: 1,
              padding: '8px 18px 10px',
              borderRadius: 12,
              whiteSpace: 'nowrap',
              transform: `translate(-100%, -50%) scale(${p})`,
              transformOrigin: '100% 50%',
            }}
          >
            18,600 km spare
          </div>
        );
      })()}

      {!demoScene &&
        planets.map((p) => {
          const lp = popAt(p.time + 0.2);
          const right = p.side > 0;
          return (
            <div
              key={p.name}
              style={{
                position: 'absolute',
                left: right ? Math.min(540 + p.r + 26, 880) : Math.max(540 - p.r - 26, 200),
                top: p.cy,
                background: p.labelColor,
                color: '#ffffff',
                fontFamily: FONT.poppins,
                fontWeight: 600,
                fontSize: 27,
                lineHeight: 1,
                padding: '8px 18px 10px',
                borderRadius: 12,
                whiteSpace: 'nowrap',
                transform: `translate(${right ? '0' : '-100%'}, -50%) scale(${lp})`,
                transformOrigin: right ? '0 50%' : '100% 50%',
                visibility: lp > 0 ? 'visible' : 'hidden',
              }}
            >
              {p.name}
            </div>
          );
        })}

      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 250,
          background: '#ff3d6e',
          color: '#ffffff',
          fontFamily: FONT.poppins,
          fontWeight: 600,
          fontSize: 36,
          lineHeight: 1,
          padding: '14px 26px 16px',
          borderRadius: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          whiteSpace: 'nowrap',
          transform: `translate(-50%, 0) scale(${popAt(tp + 0.05)}) rotate(-3deg)`,
          transformOrigin: '50% 50%',
        }}
      >
        <span
          style={{
            display: 'inline-grid',
            placeItems: 'center',
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: '#ffc93b',
            color: '#2a1250',
            fontWeight: 700,
            fontSize: 28,
          }}
        >
          ✓
        </span>
        {tag}
      </div>

      {captions.slice(0, 3).map((line, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: 0,
            width: 1080,
            top: 1408,
            textAlign: 'center',
            fontFamily: FONT.poppins,
            fontWeight: 500,
            fontSize: 46,
            lineHeight: 1.2,
            color: '#ffffff',
            textShadow: '0 2px 14px rgba(10,5,40,.6)',
            visibility: captionAt(i) ? 'visible' : 'hidden',
          }}
        >
          {line}
        </div>
      ))}
    </AbsoluteFill>
  );
};
