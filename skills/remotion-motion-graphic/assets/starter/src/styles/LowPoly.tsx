import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT} from './fonts';
import type {SceneProps} from './types';
import {mulberry32, range} from './util';

const W = 360;
const H = 640;

// The STYLE is the pixel canvas (360x640 scaled 3x), flat polygon layers,
// dither overlay and yellow stroke captions. The station/dog/train below are
// one demo scene ("waiting dog"): palette, seed, subject and vehicle vary it.
type LpPalette = {
  sky: [string, string, string];
  ridgeFar: string;
  ridgeNear: string;
  platformTop: string;
  platformBottom: string;
  shadeA: string;
  shadeB: string;
  edge: string;
  edgeDark: string;
  lamp: string;
  star: string;
  starOpacity: number;
};

const PALETTES: Record<string, LpPalette> = {
  dusk: {
    sky: ['#241d3b', '#6f4b63', '#dfa06b'],
    ridgeFar: '#463a52',
    ridgeNear: '#5a4a60',
    platformTop: '#7d6a58',
    platformBottom: '#4a3c33',
    shadeA: '#3d3129',
    shadeB: '#2c241f',
    edge: '#e2b84f',
    edgeDark: '#8a6a1f',
    lamp: '#ffd9a0',
    star: '#f1eee5',
    starOpacity: 0.7,
  },
  day: {
    sky: ['#3f83cc', '#79aede', '#cfe9f8'],
    ridgeFar: '#5f7f9f',
    ridgeNear: '#77936b',
    platformTop: '#8d7c68',
    platformBottom: '#5f5145',
    shadeA: '#4c4036',
    shadeB: '#3a312a',
    edge: '#e2b84f',
    edgeDark: '#8a6a1f',
    lamp: '#fff0a8',
    star: '#ffffff',
    starOpacity: 0,
  },
  night: {
    sky: ['#040814', '#0e1830', '#22334e'],
    ridgeFar: '#18243c',
    ridgeNear: '#24334e',
    platformTop: '#41495e',
    platformBottom: '#252a37',
    shadeA: '#1b2029',
    shadeB: '#14171f',
    edge: '#c9a24a',
    edgeDark: '#7a6224',
    lamp: '#ffe6b8',
    star: '#eaf2ff',
    starOpacity: 0.9,
  },
};

const ridgePoints = (
  rnd: () => number,
  xs: number[],
  minY: number,
  maxY: number,
  bottom: number,
) =>
  `${xs.map((x) => `${x},${Math.round(minY + rnd() * (maxY - minY))}`).join(' ')} ${W},${bottom} 0,${bottom}`;

export const LowPoly: React.FC<SceneProps> = ({lines, sign, prev, next, snow, seed, palette, subject, vehicle}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const pal = PALETTES[(palette ?? 'dusk').toLowerCase()] ?? PALETTES.dusk;
  // No preset is forced when omitted: an empty platform is the neutral
  // start. Choose subject/vehicle per video (demo uses dog + train via
  // explicit OVERRIDES in Root.tsx — see SKILL.md).
  const showSubject = subject === 'dog';
  const showVehicle = vehicle === 'train';

  // Neutral placeholder only — real captions come from props (SKILL.md step 4).
  const captions = lines.length > 0 ? lines : ['your caption here', 'and then this'];
  const showSecond = t >= 2.6;

  const trainT = range(t, 1.2, 2.67);
  const trainX = -320 + trainT * 760;

  // Seeded background: ridge silhouettes, stars and lamp position vary per
  // video, so two renders with different `seed` never share a backdrop.
  const scene = React.useMemo(() => {
    const rnd = mulberry32(seed ?? 5);
    return {
      ridgeFar: ridgePoints(rnd, [0, 55, 110, 165, 220, 275, 320, 360], 225, 305, 405),
      ridgeNear: ridgePoints(rnd, [0, 70, 140, 210, 280, 360], 295, 345, 472),
      stars: Array.from({length: 42}, () => ({
        x: rnd() * W,
        y: rnd() * 270,
        s: 1 + rnd() * 2,
        o: 0.25 + rnd() * 0.75,
      })),
      lampX: 50 + rnd() * 260,
      lampY: 295 + rnd() * 35,
    };
  }, [seed]);

  const flakes = React.useMemo(() => {
    const rnd = mulberry32((seed ?? 5) + 9000);
    return Array.from({length: 46}, () => ({
      x: rnd() * W,
      y: rnd() * H,
      speed: 18 + rnd() * 30,
      r: 0.8 + rnd() * 1.4,
    }));
  }, [seed]);

  const snowOn = snow && t >= 2.6;

  return (
    <AbsoluteFill style={{backgroundColor: pal.platformBottom, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: W,
          height: H,
          transform: 'scale(3)',
          transformOrigin: 'top left',
          imageRendering: 'pixelated',
        }}
      >
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} shapeRendering="crispEdges">
          <defs>
            <linearGradient id="lp-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={pal.sky[0]} />
              <stop offset="0.45" stopColor={pal.sky[1]} />
              <stop offset="1" stopColor={pal.sky[2]} />
            </linearGradient>
            <linearGradient id="lp-platform" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={pal.platformTop} />
              <stop offset="1" stopColor={pal.platformBottom} />
            </linearGradient>
            <pattern id="lp-dither" width="2" height="2" patternUnits="userSpaceOnUse">
              <rect width="1" height="1" fill="#000000" />
            </pattern>
          </defs>

          <rect width={W} height={H} fill="url(#lp-sky)" />

          {/* seeded stars (pixel squares; invisible in the day palette) */}
          {pal.starOpacity > 0 &&
            scene.stars.map((s, i) => (
              <rect key={i} x={s.x} y={s.y} width={s.s} height={s.s} fill={pal.star} opacity={s.o * pal.starOpacity} />
            ))}

          {/* seeded distant ridges */}
          <polygon points={scene.ridgeFar} fill={pal.ridgeFar} />
          <polygon points={scene.ridgeNear} fill={pal.ridgeNear} />

          {/* lamp glow (seeded position) */}
          <circle cx={scene.lampX} cy={scene.lampY} r={42} fill={pal.lamp} opacity={0.18} />
          <circle cx={scene.lampX} cy={scene.lampY} r={8} fill={pal.lamp} opacity={0.85} />

          {/* platform */}
          <polygon points="0,470 360,470 360,640 0,640" fill="url(#lp-platform)" />
          <polygon points="0,470 360,470 360,480 0,480" fill={pal.edgeDark} />
          <rect x={0} y={474} width={360} height={4} fill={pal.edge} />
          {Array.from({length: 18}, (_, i) => (
            <rect key={i} x={8 + i * 20} y={474} width={9} height={4} fill={pal.edgeDark} />
          ))}
          <polygon points="0,486 360,486 360,640 0,640" fill={pal.shadeA} opacity={0.55} />
          <polygon points="0,560 360,560 360,640 0,640" fill={pal.shadeB} opacity={0.5} />

          {/* station sign */}
          <g transform="translate(28 58)">
            <rect x={0} y={0} width={170} height={62} rx={2} fill="#15161a" stroke="#d9d4c6" strokeWidth={2} />
            <text
              x={85}
              y={27}
              textAnchor="middle"
              fill="#f1eee5"
              style={{fontFamily: FONT.pixel, fontWeight: 700, fontSize: 17, letterSpacing: 1}}
            >
              {sign}
            </text>
            <text
              x={8}
              y={50}
              fill="#b9b3a6"
              style={{fontFamily: FONT.pixel, fontWeight: 700, fontSize: 9}}
            >
              {prev}
            </text>
            <text
              x={162}
              y={50}
              textAnchor="end"
              fill="#b9b3a6"
              style={{fontFamily: FONT.pixel, fontWeight: 700, fontSize: 9}}
            >
              {next}
            </text>
            <polygon points="82,40 88,40 85,46" fill="#f1eee5" />
            <polygon points="82,54 88,54 85,48" fill="#f1eee5" />
          </g>

          {/* subject — demo variant "dog"; subject="none" renders the bare scene */}
          {showSubject && (
          <g transform="translate(200 425)">
            {/* shadow */}
            <ellipse cx={16} cy={62} rx={34} ry={7} fill="#000" opacity={0.25} />
            {/* tail */}
            <polygon points="34,26 48,18 44,34 36,38" fill="#d9c9a8" />
            {/* body */}
            <polygon points="6,20 34,20 40,40 34,58 4,58 -2,40" fill="#e8dcc0" />
            <polygon points="6,20 20,20 22,58 4,58 -2,40" fill="#f1e6cc" opacity={0.7} />
            {/* front legs */}
            <rect x={6} y={50} width={8} height={16} fill="#d9c9a8" />
            <rect x={26} y={50} width={8} height={16} fill="#d9c9a8" />
            {/* head */}
            <polygon points="18,-14 44,-12 48,8 40,22 18,22 12,6" fill="#efe2c4" />
            {/* ears */}
            <polygon points="17,-14 24,-30 30,-12" fill="#cdbb97" />
            <polygon points="40,-12 50,-28 47,-8" fill="#cdbb97" />
            {/* muzzle */}
            <polygon points="30,8 48,8 46,20 32,20" fill="#f7efd9" />
            {/* nose + eye */}
            <rect x={45} y={10} width={4} height={4} fill="#231f1c" />
            <rect x={28} y={1} width={4} height={4} fill="#231f1c" />
            {/* snow cap */}
            {snowOn && (
              <>
                <polygon points="18,-14 44,-12 42,-8 20,-10" fill="#ffffff" opacity={0.95} />
                <polygon points="17,-14 24,-30 27,-20 21,-16" fill="#ffffff" opacity={0.95} />
              </>
            )}
          </g>
          )}

          {/* vehicle — demo variant "train"; vehicle="none" hides it */}
          {showVehicle && t >= 1.2 && t <= 2.8 && (
            <g transform={`translate(${trainX} 300)`}>
              <rect x={0} y={0} width={330} height={170} rx={6} fill="#23262c" />
              <rect x={0} y={10} width={330} height={24} fill="#3a3e46" />
              <rect x={0} y={132} width={330} height={12} fill="#c9a24a" />
              {Array.from({length: 6}, (_, i) => (
                <rect
                  key={i}
                  x={18 + i * 50}
                  y={48}
                  width={34}
                  height={42}
                  rx={2}
                  fill={i % 2 ? '#8fb6c9' : '#a9c7d6'}
                  opacity={0.9}
                />
              ))}
              <rect x={0} y={104} width={330} height={18} fill="#1a1c21" />
              <circle cx={60} cy={170} r={10} fill="#111" />
              <circle cx={270} cy={170} r={10} fill="#111" />
            </g>
          )}

          {/* snow */}
          {snowOn &&
            flakes.map((f, i) => {
              const y = (f.y + (t - 2.6) * f.speed) % H;
              return (
                <rect
                  key={i}
                  x={f.x}
                  y={y}
                  width={f.r * 2}
                  height={f.r * 2}
                  fill="#ffffff"
                  opacity={0.85}
                />
              );
            })}
          {snowOn && <rect x={0} y={630} width={360} height={10} fill="#ffffff" opacity={0.85} />}

          {/* captions */}
          <text
            x={180}
            y={400}
            textAnchor="middle"
            fill="#fff21a"
            opacity={t >= 0.3 && !showSecond ? 1 : 0}
            style={{
              fontFamily: FONT.inter,
              fontWeight: 700,
              fontSize: 17,
              letterSpacing: 0.8,
              paintOrder: 'stroke',
              stroke: '#000000',
              strokeWidth: 3.6,
              strokeLinejoin: 'round',
            }}
          >
            {captions[0]}
          </text>
          <text
            x={180}
            y={400}
            textAnchor="middle"
            fill="#fff21a"
            opacity={showSecond ? 1 : 0}
            style={{
              fontFamily: FONT.inter,
              fontWeight: 700,
              fontSize: 17,
              letterSpacing: 0.8,
              paintOrder: 'stroke',
              stroke: '#000000',
              strokeWidth: 3.6,
              strokeLinejoin: 'round',
            }}
          >
            {captions[1] ?? captions[0]}
          </text>

          {/* dither/scanline */}
          <rect width={W} height={H} fill="url(#lp-dither)" opacity={0.06} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};
