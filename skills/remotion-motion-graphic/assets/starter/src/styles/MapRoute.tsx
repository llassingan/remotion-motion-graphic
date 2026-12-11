import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT} from './fonts';
import type {SceneProps} from './types';
import {
  clamp,
  easeInOutSine,
  easeOutBack,
  easeOutCubic,
  lerp,
  mulberry32,
  range,
  slicePolyline,
  type Pt,
} from './util';

const S = 7;
const OX = 540;
const OY = 1320;

const proj = (x: number, z: number, y = 0): Pt => ({
  x: OX + (x - z) * S,
  y: OY + (x + z) * S * 0.52 - y * S,
});

type Building = {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  kind: 'block' | 'park';
  tone: number;
};

const ROUTE: [number, number][] = [
  [-24, 16],
  [-24, 0],
  [-8, 0],
  [-8, -16],
  [8, -16],
  [8, -32],
];

type MrPalette = {
  bg: string;
  park: [string, string];
  blockL: [string, string];
  blockR: [string, string];
  top: string;
  topStroke: string;
  river: [string, string];
  shine: string;
  label: string;
  labelStroke: string;
};

const MR_PALETTES: Record<string, MrPalette> = {
  light: {
    bg: '#eef0f1',
    park: ['#9fc98a', '#b2d69c'],
    blockL: ['#d9dde0', '#d2d7da'],
    blockR: ['#eef1f2', '#e6eaec'],
    top: '#ffffff',
    topStroke: '#dfe4e7',
    river: ['#bcd8ea', '#9cc4de'],
    shine: '#d8ebf5',
    label: '#77797c',
    labelStroke: '#ffffff',
  },
  dark: {
    bg: '#0e1420',
    park: ['#2e5d3a', '#3a6b46'],
    blockL: ['#2a3446', '#232c3d'],
    blockR: ['#3a465c', '#323e52'],
    top: '#46536b',
    topStroke: '#57657f',
    river: ['#14425e', '#0e3249'],
    shine: '#1d5a7a',
    label: '#aab6c8',
    labelStroke: '#0e1420',
  },
  sunset: {
    bg: '#f7e3c8',
    park: ['#c98a5a', '#b57a4d'],
    blockL: ['#e8c9a8', '#dfbd97'],
    blockR: ['#f7e3c8', '#efdcbc'],
    top: '#fff3df',
    topStroke: '#e8c9a8',
    river: ['#e88a5a', '#c96a4a'],
    shine: '#f7b267',
    label: '#7a5a44',
    labelStroke: '#f7e3c8',
  },
};

export const MapRoute: React.FC<SceneProps> = ({
  destination,
  minutes,
  distance,
  unit,
  accent,
  seed,
  palette,
  background,
  routePoints,
  mapLabels,
}) => {
  const pal = MR_PALETTES[(palette ?? 'light').toLowerCase()] ?? MR_PALETTES.light;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const buildings = useMemo(() => {
    const rnd = mulberry32(seed ?? 7);
    const out: Building[] = [];
    for (let x = -40; x <= 32; x += 8) {
      for (let z = -88; z <= 24; z += 8) {
        if (x > 16 && x < 30) continue; // river
        const bx = x + 1.4;
        const bz = z + 1.4;
        const park = rnd() < 0.16;
        out.push({
          x: bx,
          z: bz,
          w: 5.2,
          d: 5.2,
          h: park ? 0.4 : 2 + rnd() * 6,
          kind: park ? 'park' : 'block',
          tone: rnd(),
        });
      }
    }
    return out.sort((a, b) => a.x + a.z - (b.x + b.z));
  }, [seed]);

  // DEMO FALLBACK ONLY: ROUTE below is the demo route. Real videos must
  // pass `routePoints` (and usually `mapLabels`) — SKILL.md step 4.
  const routeData = routePoints && routePoints.length >= 2 ? routePoints : ROUTE;
  const routePts = routeData.map(([x, z]) => proj(x, z));
  const drawP = easeInOutSine(range(frame, 0.35 * fps, 3.15 * fps));
  const {points: drawn, tip} = slicePolyline(routePts, drawP);

  const camP = easeInOutSine(range(frame, 0, 3.4 * fps));
  const start = routePts[0];
  const end = routePts[routePts.length - 1];
  const camX = lerp(start.x, end.x, camP);
  const camY = lerp(start.y, end.y, camP) - 150;
  const zoomIn = lerp(1.42, 1.06, camP);
  const zoom = frame < 3.4 * fps
    ? zoomIn
    : lerp(1.06, 0.9, easeOutCubic(range(frame, 3.4 * fps, 4.4 * fps)));

  const screen = (p: Pt): Pt => ({
    x: 540 + (p.x - camX) * zoom,
    y: 960 + (p.y - camY) * zoom,
  });

  const dest = proj(routeData[routeData.length - 1][0], routeData[routeData.length - 1][1]);
  const destScreen = screen(dest);

  const pinDrop = range(frame, 3.15 * fps, 3.45 * fps);
  const pinY = lerp(-90, 0, easeOutBack(pinDrop, 1.8));
  const pinScale = lerp(0.6, 1, easeOutCubic(pinDrop));

  const arrived = frame >= 3.45 * fps;
  const minutesLeft = arrived
    ? 0
    : Math.max(1, Math.round(minutes * (1 - drawP)));
  const kmLeft = Math.max(0, distance * (1 - drawP));

  const cardPop = easeOutBack(range(frame, 3.5 * fps, 3.85 * fps), 2.2);

  const labels: {x: number; z: number; text: string; at: number}[] =
    mapLabels && mapLabels.length > 0
      ? mapLabels.map((l, i) => ({x: l.x, z: l.z, text: l.text, at: l.at ?? 0.2 + i * 0.3}))
      : // DEMO FALLBACK ONLY — pass `mapLabels` for real videos.
        [
          {x: -30, z: 12, text: 'North Quay', at: 0.2},
          {x: -34, z: -46, text: 'Botanic Gardens', at: 0.5},
          {x: -4, z: -6, text: 'Market Hall', at: 0.8},
          {x: 24, z: -20, text: 'Elm Park', at: 1.1},
          {x: 22, z: 12, text: 'The Canal', at: 1.4},
        ];

  return (
    <AbsoluteFill style={{backgroundColor: background || pal.bg, fontFamily: FONT.inter}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="mr-river" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={pal.river[0]} />
            <stop offset="1" stopColor={pal.river[1]} />
          </linearGradient>
        </defs>

        <g transform={`translate(540 960) scale(${zoom}) translate(${-camX} ${-camY})`}>
          {/* river */}
          <polygon
            points={[
              proj(16, -88),
              proj(30, -88),
              proj(30, 24),
              proj(16, 24),
            ]
              .map((p) => `${p.x},${p.y}`)
              .join(' ')}
            fill="url(#mr-river)"
          />
          <polygon
            points={[
              proj(17.5, -88),
              proj(18.5, -88),
              proj(18.5, 24),
              proj(17.5, 24),
            ]
              .map((p) => `${p.x},${p.y}`)
              .join(' ')}
            fill={pal.shine}
            opacity={0.7}
          />

          {/* city blocks */}
          {buildings.map((b, i) => {
            const top = [
              proj(b.x, b.z, b.h),
              proj(b.x + b.w, b.z, b.h),
              proj(b.x + b.w, b.z + b.d, b.h),
              proj(b.x, b.z + b.d, b.h),
            ];
            if (b.kind === 'park') {
              return (
                <polygon
                  key={i}
                  points={top.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill={b.tone > 0.5 ? pal.park[0] : pal.park[1]}
                  opacity={0.95}
                />
              );
            }
            const left = [
              proj(b.x, b.z, b.h),
              proj(b.x, b.z + b.d, b.h),
              proj(b.x, b.z + b.d, 0),
              proj(b.x, b.z, 0),
            ];
            const right = [
              proj(b.x + b.w, b.z, b.h),
              proj(b.x + b.w, b.z + b.d, b.h),
              proj(b.x + b.w, b.z + b.d, 0),
              proj(b.x + b.w, b.z, 0),
            ];
            return (
              <g key={i}>
                <polygon
                  points={left.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill={b.tone > 0.5 ? pal.blockL[0] : pal.blockL[1]}
                />
                <polygon
                  points={right.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill={b.tone > 0.5 ? pal.blockR[0] : pal.blockR[1]}
                />
                <polygon
                  points={top.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill={pal.top}
                  stroke={pal.topStroke}
                  strokeWidth={1}
                />
              </g>
            );
          })}

          {/* street labels */}
          {labels.map((l) => {
            const p = proj(l.x, l.z);
            const o = range(frame, l.at * fps, (l.at + 0.35) * fps);
            return (
              <text
                key={l.text}
                x={p.x}
                y={p.y}
                textAnchor="middle"
                fill={pal.label}
                opacity={o}
                style={{
                  fontFamily: FONT.inter,
                  fontWeight: 600,
                  fontSize: 27,
                  paintOrder: 'stroke',
                  stroke: pal.labelStroke,
                  strokeWidth: 6,
                  letterSpacing: '0.01em',
                }}
              >
                {l.text}
              </text>
            );
          })}

          {/* route */}
          {drawn.length > 1 && (
            <polyline
              points={drawn.map((p) => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke={accent}
              strokeWidth={13}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {drawP > 0 && drawP < 1 && (
            <circle cx={tip.x} cy={tip.y} r={13} fill={accent} stroke="#ffffff" strokeWidth={5} />
          )}

          {/* destination pin */}
          {pinDrop > 0 && (
            <g
              transform={`translate(${dest.x} ${dest.y + pinY}) scale(${pinScale})`}
              opacity={pinDrop}
            >
              <ellipse cx={0} cy={6} rx={24} ry={8} fill="#000" opacity={0.12} />
              <path d="M0,0 C-30,-30 -34,-58 -34,-74 A34,34 0 1,1 34,-74 C34,-58 30,-30 0,0Z" fill="#e8453c" />
              <circle cx={0} cy={-74} r={15} fill="#ffffff" />
            </g>
          )}
        </g>
      </svg>

      {/* ETA card */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 250,
          background: '#ffffff',
          borderRadius: 28,
          padding: '20px 28px',
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          boxShadow: '0 10px 30px rgba(30,40,60,.14)',
        }}
      >
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: 18,
            background: accent,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <svg width={34} height={34} viewBox="0 0 24 24">
            <path d="M12 2.5 20 21l-8-4-8 4z" fill="#fff" />
          </svg>
        </div>
        <div>
          <div
            style={{
              fontFamily: FONT.inter,
              fontWeight: 700,
              fontSize: 34,
              lineHeight: 1,
              color: '#16181b',
            }}
          >
            {arrived ? 'Arrived' : `${minutesLeft} min`}
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: FONT.inter,
              fontWeight: 500,
              fontSize: 25,
              lineHeight: 1,
              color: '#6b6f75',
            }}
          >
            {arrived ? 'You are here' : `${kmLeft.toFixed(1)} ${unit} left`}
          </div>
        </div>
      </div>

      {/* destination card */}
      <div
        style={{
          position: 'absolute',
          left: clamp(destScreen.x, 170, 900),
          top: destScreen.y - 110,
          transform: `translate(-50%, -100%) scale(${cardPop})`,
          transformOrigin: '50% 100%',
          background: '#ffffff',
          borderRadius: 26,
          padding: '22px 30px 24px',
          boxShadow: '0 14px 40px rgba(30,40,60,.18), 0 2px 6px rgba(30,40,60,.08)',
          opacity: cardPop > 0 ? 1 : 0,
          whiteSpace: 'nowrap',
        }}
      >
        <div
          style={{
            fontFamily: FONT.inter,
            fontWeight: 700,
            fontSize: 38,
            lineHeight: 1,
            color: '#16181b',
          }}
        >
          {destination}
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginTop: 12,
            fontFamily: FONT.inter,
            fontWeight: 500,
            fontSize: 28,
            lineHeight: 1,
            color: '#6b6f75',
          }}
        >
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: '50%',
              background: accent,
              display: 'inline-block',
            }}
          />
          {`${distance} ${unit} · ${minutes} min`}
        </div>
      </div>
    </AbsoluteFill>
  );
};
