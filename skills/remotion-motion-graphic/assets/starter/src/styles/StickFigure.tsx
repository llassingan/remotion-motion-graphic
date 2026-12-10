import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT} from './fonts';
import type {SceneProps} from './types';
import {clamp, easeOutCubic, range} from './util';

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

export const StickFigure: React.FC<SceneProps> = ({lines}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const captions = lines.length > 0 ? lines : ['why did pirates', 'wear eye patches?'];
  const payoff = lines[2] ?? 'to see in the dark.';
  const stage = t < 1.35 ? 0 : t < 2.55 ? 1 : 2;

  const bob = Math.sin(t * 2.4) * 5;
  const raise = easeOutCubic(range(t, 2.35, 2.8));
  const glow = clamp((t - 2.6) / 0.4);

  return (
    <AbsoluteFill style={{backgroundColor: '#ffe9a8', overflow: 'hidden'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="sf-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8fd3f4" />
            <stop offset="0.45" stopColor="#ffe9a8" />
            <stop offset="1" stopColor="#ffc46b" />
          </linearGradient>
          <linearGradient id="sf-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3f9cc9" />
            <stop offset="1" stopColor="#1f6f9c" />
          </linearGradient>
          <linearGradient id="sf-deck" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c98f55" />
            <stop offset="1" stopColor="#8a5a30" />
          </linearGradient>
        </defs>

        <rect width={1080} height={1920} fill="url(#sf-sky)" />

        {/* sun */}
        <circle cx={880} cy={330} r={110} fill="#ffd76b" opacity={0.95} />
        <circle cx={880} cy={330} r={150} fill="#ffd76b" opacity={0.18} />

        {/* clouds */}
        {[
          [120, 260, 1.1],
          [640, 210, 0.8],
          [420, 380, 0.6],
        ].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x + Math.sin(t * 0.2 + i) * 14} ${y}) scale(${s})`}>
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

        {/* glow behind captain */}
        <circle cx={340} cy={1180} r={220} fill="#ffd76b" opacity={0.18 + glow * 0.18} />

        <Stick
          x={330}
          y={1520 + bob}
          scale={1.18}
          hat
          patch
          raise={raise}
          shirt="#1f2a44"
          accent="#ffffff"
        />
        <Stick
          x={720}
          y={1530 - bob}
          scale={0.96}
          flip
          shirt="#c94a3a"
          accent="#f2d14b"
        />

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
