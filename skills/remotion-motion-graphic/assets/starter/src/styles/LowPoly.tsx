import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT} from './fonts';
import type {SceneProps} from './types';
import {mulberry32, range} from './util';

const W = 360;
const H = 640;

export const LowPoly: React.FC<SceneProps> = ({lines, sign, prev, next, snow}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const captions = lines.length > 0 ? lines : ['he waited every day', 'for almost 10 years'];
  const showSecond = t >= 2.6;

  const trainT = range(t, 1.2, 2.67);
  const trainX = -320 + trainT * 760;

  const flakes = React.useMemo(() => {
    const rnd = mulberry32(9);
    return Array.from({length: 46}, () => ({
      x: rnd() * W,
      y: rnd() * H,
      speed: 18 + rnd() * 30,
      r: 0.8 + rnd() * 1.4,
    }));
  }, []);

  const snowOn = snow && t >= 2.6;

  return (
    <AbsoluteFill style={{backgroundColor: '#3a2a1f', overflow: 'hidden'}}>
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
              <stop offset="0" stopColor="#241d3b" />
              <stop offset="0.45" stopColor="#6f4b63" />
              <stop offset="1" stopColor="#dfa06b" />
            </linearGradient>
            <linearGradient id="lp-platform" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7d6a58" />
              <stop offset="1" stopColor="#4a3c33" />
            </linearGradient>
            <pattern id="lp-dither" width="2" height="2" patternUnits="userSpaceOnUse">
              <rect width="1" height="1" fill="#000000" />
            </pattern>
          </defs>

          <rect width={W} height={H} fill="url(#lp-sky)" />

          {/* distant ridge */}
          <polygon points="0,300 70,240 120,285 190,225 260,290 320,250 360,285 360,400 0,400" fill="#463a52" />
          <polygon points="0,340 90,300 160,335 240,295 310,340 360,315 360,430 0,430" fill="#5a4a60" />

          {/* lamp glow */}
          <circle cx={70} cy={310} r={42} fill="#ffd9a0" opacity={0.18} />
          <circle cx={70} cy={310} r={8} fill="#ffe6b8" opacity={0.85} />

          {/* platform */}
          <polygon points="0,470 360,470 360,640 0,640" fill="url(#lp-platform)" />
          <polygon points="0,470 360,470 360,480 0,480" fill="#c9a24a" />
          <rect x={0} y={474} width={360} height={4} fill="#e2b84f" />
          {Array.from({length: 18}, (_, i) => (
            <rect key={i} x={8 + i * 20} y={474} width={9} height={4} fill="#8a6a1f" />
          ))}
          <polygon points="0,486 360,486 360,640 0,640" fill="#3d3129" opacity={0.55} />
          <polygon points="0,560 360,560 360,640 0,640" fill="#2c241f" opacity={0.5} />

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

          {/* dog */}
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

          {/* train */}
          {t >= 1.2 && t <= 2.8 && (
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
