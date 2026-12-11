import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT} from './fonts';
import type {SceneProps} from './types';
import {clamp, easeOutCubic, mulberry32, range} from './util';

const Stick: React.FC<{
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  hat?: boolean;
  patch?: boolean;
  raise?: number;
  shirt: string;
  accent: string;
}> = ({x, y, scale = 1, flip = false, hat, patch, raise = 0, shirt, accent}) => {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <ellipse cx={0} cy={10} rx={90} ry={18} fill="#000" opacity={0.16} />
      {/* legs */}
      <line x1={-18} y1={-150} x2={-46} y2={0} stroke="#1b1b1b" strokeWidth={18} strokeLinecap="round" />
      <line x1={18} y1={-150} x2={46} y2={0} stroke="#1b1b1b" strokeWidth={18} strokeLinecap="round" />
      <ellipse cx={-52} cy={4} rx={26} ry={12} fill="#1b1b1b" />
      <ellipse cx={52} cy={4} rx={26} ry={12} fill="#1b1b1b" />
      {/* body */}
      <rect x={-52} y={-305} width={104} height={165} rx={28} fill={shirt} stroke="#1b1b1b" strokeWidth={7} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={-52} y={-290 + i * 40} width={104} height={16} fill={accent} opacity={0.9} />
      ))}
      {/* arms */}
      <line x1={-48} y1={-285} x2={-118} y2={-205} stroke="#1b1b1b" strokeWidth={17} strokeLinecap="round" />
      <line
        x1={48}
        y1={-285}
        x2={48 + (40 - 48) * raise + 70 * (1 - raise)}
        y2={-205 - 140 * raise}
        stroke="#1b1b1b"
        strokeWidth={17}
        strokeLinecap="round"
      />
      <circle cx={-122} cy={-200} r={17} fill="#ffe0bd" stroke="#1b1b1b" strokeWidth={5} />
      <circle
        cx={48 + (40 - 48) * raise + 70 * (1 - raise)}
        cy={-205 - 140 * raise}
        r={17}
        fill="#ffe0bd"
        stroke="#1b1b1b"
        strokeWidth={5}
      />
      {/* neck + head */}
      <rect x={-16} y={-330} width={32} height={32} fill="#ffe0bd" stroke="#1b1b1b" strokeWidth={5} />
      <circle cx={0} cy={-420} r={88} fill="#ffe0bd" stroke="#1b1b1b" strokeWidth={7} />
      {/* ears */}
      <circle cx={-86} cy={-420} r={16} fill="#ffe0bd" stroke="#1b1b1b" strokeWidth={5} />
      <circle cx={86} cy={-420} r={16} fill="#ffe0bd" stroke="#1b1b1b" strokeWidth={5} />
      {/* eyes */}
      <circle cx={-32} cy={-438} r={10} fill="#1b1b1b" />
      <circle cx={32} cy={-438} r={10} fill="#1b1b1b" />
      <circle cx={-29} cy={-441} r={3} fill="#ffffff" />
      <circle cx={35} cy={-441} r={3} fill="#ffffff" />
      {/* brows */}
      <line x1={-52} y1={-468} x2={-16} y2={-462} stroke="#1b1b1b" strokeWidth={7} strokeLinecap="round" />
      <line x1={16} y1={-462} x2={52} y2={-468} stroke="#1b1b1b" strokeWidth={7} strokeLinecap="round" />
      {/* mouth */}
      <path d="M-24,-390 Q0,-370 24,-390" fill="none" stroke="#1b1b1b" strokeWidth={7} strokeLinecap="round" />
      {/* hat */}
      {hat && (
        <>
          <path d="M-130,-470 Q-90,-540 0,-540 Q90,-540 130,-470 Q60,-492 0,-492 Q-60,-492 -130,-470Z" fill="#15161a" stroke="#1b1b1b" strokeWidth={6} />
          <rect x={-70} y={-492} width={140} height={22} rx={6} fill="#2a2b31" />
          <circle cx={0} cy={-520} r={10} fill="#f2d14b" />
        </>
      )}
      {/* eye patch */}
      {patch && (
        <g opacity={1 - raise} transform={`translate(${raise * 30} ${-raise * 58}) rotate(${raise * 12})`}>
          <rect x={-58} y={-458} width={52} height={42} rx={8} fill="#111111" />
          <line x1={-58} y1={-448} x2={-84} y2={-500} stroke="#111111" strokeWidth={6} />
          <line x1={-10} y1={-450} x2={30} y2={-492} stroke="#111111" strokeWidth={6} />
        </g>
      )}
      {/* revealed eye */}
      {patch && raise > 0.5 && (
        <g opacity={clamp((raise - 0.5) * 2)}>
          <circle cx={-32} cy={-438} r={12} fill="#ffffff" stroke="#1b1b1b" strokeWidth={4} />
          <circle cx={-30} cy={-438} r={5} fill="#1b1b1b" />
          <circle cx={-42} cy={-452} r={3} fill="#f2d14b" />
        </g>
      )}
    </g>
  );
};

type SfPalette = {sky: [string, string, string]; sea: [string, string]; deck: [string, string]; bg: string; sun: string};

const SF_PALETTES: Record<string, SfPalette> = {
  day: {
    sky: ['#8fd3f4', '#ffe9a8', '#ffc46b'],
    sea: ['#3f9cc9', '#1f6f9c'],
    deck: ['#c98f55', '#8a5a30'],
    bg: '#ffe9a8',
    sun: '#ffd76b',
  },
  sunset: {
    sky: ['#3b2a63', '#e88a5a', '#f7b267'],
    sea: ['#274b73', '#16283f'],
    deck: ['#8a5a38', '#5f3d24'],
    bg: '#e88a5a',
    sun: '#ffb26b',
  },
  night: {
    sky: ['#050914', '#101a33', '#22334e'],
    sea: ['#16283f', '#0c1626'],
    deck: ['#4a3524', '#33241a'],
    bg: '#101a33',
    sun: '#eaf2ff',
  },
};

type CharCfg = {
  x: number;
  y: number;
  bob: number;
  scale?: number;
  flip?: boolean;
  hat?: boolean;
  patch?: boolean;
  raiseArm?: boolean;
  shirt: string;
  accent: string;
};

// Character presets — the demo is "pirates"; the Stick primitive is the style.
const CHAR_PRESETS: Record<string, CharCfg[]> = {
  pirates: [
    {x: 330, y: 1520, bob: 1, scale: 1.18, hat: true, patch: true, raiseArm: true, shirt: '#1f2a44', accent: '#ffffff'},
    {x: 720, y: 1530, bob: -1, scale: 0.96, flip: true, shirt: '#c94a3a', accent: '#f2d14b'},
  ],
  duo: [
    {x: 330, y: 1520, bob: 1, scale: 1.18, raiseArm: true, shirt: '#2f7cf6', accent: '#ffffff'},
    {x: 720, y: 1530, bob: -1, scale: 0.96, flip: true, shirt: '#e8604c', accent: '#f2d14b'},
  ],
  solo: [{x: 540, y: 1560, bob: 1, scale: 1.25, raiseArm: true, shirt: '#2f7cf6', accent: '#ffffff'}],
};

export const StickFigure: React.FC<SceneProps> = ({lines, palette, subject, seed}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // Neutral placeholders only — real captions come from props (SKILL.md step 4).
  const captions = lines.length > 0 ? lines : ['your question here', 'goes here?'];
  const payoff = lines[2] ?? 'your payoff.';
  const stage = t < 1.35 ? 0 : t < 2.55 ? 1 : 2;

  const bob = Math.sin(t * 2.4) * 5;
  const raise = easeOutCubic(range(t, 2.35, 2.8));
  const glow = clamp((t - 2.6) / 0.4);

  const pal = SF_PALETTES[(palette ?? 'day').toLowerCase()] ?? SF_PALETTES.day;
  // No cast forced when omitted: neutral `duo` (pirates is demo-only dressing).
  const chars = CHAR_PRESETS[subject ?? 'duo'] ?? CHAR_PRESETS.duo;
  const clouds = React.useMemo(() => {
    const rnd = mulberry32(seed ?? 5);
    return Array.from({length: 3}, () => ({x: 80 + rnd() * 760, y: 210 + rnd() * 180, s: 0.6 + rnd() * 0.6}));
  }, [seed]);

  return (
    <AbsoluteFill style={{backgroundColor: pal.bg, overflow: 'hidden'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="sf-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={pal.sky[0]} />
            <stop offset="0.45" stopColor={pal.sky[1]} />
            <stop offset="1" stopColor={pal.sky[2]} />
          </linearGradient>
          <linearGradient id="sf-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={pal.sea[0]} />
            <stop offset="1" stopColor={pal.sea[1]} />
          </linearGradient>
          <linearGradient id="sf-deck" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={pal.deck[0]} />
            <stop offset="1" stopColor={pal.deck[1]} />
          </linearGradient>
        </defs>

        <rect width={1080} height={1920} fill="url(#sf-sky)" />

        {/* sun */}
        <circle cx={880} cy={330} r={110} fill={pal.sun} opacity={0.95} />
        <circle cx={880} cy={330} r={150} fill={pal.sun} opacity={0.18} />

        {/* clouds (seeded) */}
        {clouds.map((c, i) => (
          <g key={i} transform={`translate(${c.x + Math.sin(t * 0.2 + i) * 14} ${c.y}) scale(${c.s})`}>
            <ellipse cx={0} cy={0} rx={110} ry={46} fill="#ffffff" opacity={0.9} />
            <ellipse cx={-70} cy={14} rx={70} ry={36} fill="#ffffff" opacity={0.9} />
            <ellipse cx={80} cy={18} rx={80} ry={34} fill="#ffffff" opacity={0.9} />
          </g>
        ))}

        {/* sea */}
        <rect x={0} y={1120} width={1080} height={180} fill="url(#sf-sea)" />
        {Array.from({length: 7}, (_, i) => (
          <path
            key={i}
            d={`M${-40 + i * 190},${1160 + (i % 3) * 34} q40,-16 80,0 t80,0`}
            fill="none"
            stroke="#bfe6f5"
            strokeWidth={5}
            opacity={0.5}
          />
        ))}

        {/* island */}
        <path d="M720,1120 Q820,1050 930,1080 Q1010,1100 1080,1120Z" fill="#6a9e57" />
        <path d="M760,1120 Q840,1082 930,1096 Q1000,1108 1060,1120Z" fill="#7fb768" />

        {/* deck */}
        <rect x={0} y={1290} width={1080} height={630} fill="url(#sf-deck)" />
        {Array.from({length: 9}, (_, i) => (
          <line key={i} x1={0} y1={1310 + i * 70} x2={1080} y2={1310 + i * 70} stroke="#6f4524" strokeWidth={4} opacity={0.5} />
        ))}
        <rect x={0} y={1290} width={1080} height={24} fill="#e2b374" />

        {/* mast */}
        <rect x={940} y={780} width={34} height={620} fill="#7a4d28" />
        <path d="M958,800 Q760,980 620,1220" fill="none" stroke="#e8d7b8" strokeWidth={8} opacity={0.7} />

        {/* glow behind the raising character */}
        {chars[0]?.raiseArm && (
          <circle cx={chars[0].x + 10} cy={1180} r={220} fill={pal.sun} opacity={0.18 + glow * 0.18} />
        )}

        {chars.map((c, i) => (
          <Stick
            key={i}
            x={c.x}
            y={c.y + bob * c.bob}
            scale={c.scale}
            flip={c.flip}
            hat={c.hat}
            patch={c.patch}
            raise={c.raiseArm ? raise : 0}
            shirt={c.shirt}
            accent={c.accent}
          />
        ))}

        {/* captions */}
        {[captions[0], captions[1] ?? captions[0], payoff].map((text, i) => (
          <text
            key={i}
            x={540}
            y={300}
            textAnchor="middle"
            fill="#ffffff"
            opacity={stage === i ? 1 : 0}
            style={{
              fontFamily: FONT.poppins,
              fontWeight: 700,
              fontSize: i === 2 ? 78 : 72,
              letterSpacing: '-0.01em',
              paintOrder: 'stroke',
              stroke: '#1b1b1b',
              strokeWidth: 18,
              strokeLinejoin: 'round',
            }}
          >
            {text}
          </text>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
