import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT} from './fonts';
import type {SceneProps} from './types';
import {clamp, easeInCubic, easeOutCubic, lerp, mulberry32, range} from './util';

type ZachPalette = {
  sky: [string, string, string];
  ground: [string, string];
  mesaFar: string;
  mesaNear: string;
  sun: string;
  bg: string;
};

const ZACH_PALETTES: Record<string, ZachPalette> = {
  desert: {
    sky: ['#f7d08a', '#e88a5a', '#b8563f'],
    ground: ['#d9a15f', '#a76f3d'],
    mesaFar: '#b8644a',
    mesaNear: '#cf7a58',
    sun: '#ffe3a3',
    bg: '#e8b47a',
  },
  sunset: {
    sky: ['#2b1b4d', '#b8563f', '#e88a5a'],
    ground: ['#8a5a3d', '#5f3d2a'],
    mesaFar: '#4a2f45',
    mesaNear: '#6b3f4a',
    sun: '#ffb26b',
    bg: '#b8563f',
  },
  night: {
    sky: ['#040814', '#101a33', '#22334e'],
    ground: ['#22334e', '#141c2e'],
    mesaFar: '#18243c',
    mesaNear: '#24334e',
    sun: '#eaf2ff',
    bg: '#101a33',
  },
};

export const Zach: React.FC<SceneProps> = ({lines, palette, seed}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // Neutral placeholders only — real captions come from props (SKILL.md step 4).
  // Note: the explorer/arrow silhouette is fixed demo dressing; the reusable
  // part is the impact motion grammar (see style catalog, zach limits).
  const captions = lines.length > 0 ? lines : ['could this work?', 'let us test it.'];
  const payoff = lines[2] ?? 'yes.';
  const stage = t < 1.4 ? 0 : t < 2.45 ? 1 : 2;

  const impactAt = 2.45;
  const fly = t < 1.7 ? easeInCubic(t / 1.7) * 0.82 : 0.82 + easeOutCubic((t - 1.7) / 0.75) * 0.18;
  const arrowX = lerp(1120, 300, fly);
  const arrowY = lerp(980, 1150, fly);

  const hit = clamp((t - impactAt) / 0.6);
  const shake = t > impactAt ? Math.sin((t - impactAt) * 60) * 12 * Math.exp(-(t - impactAt) * 6) : 0;

  const pal = ZACH_PALETTES[(palette ?? 'desert').toLowerCase()] ?? ZACH_PALETTES.desert;
  const mesas = React.useMemo(() => {
    const rnd = mulberry32(seed ?? 5);
    const t1 = Math.round(740 + rnd() * 180);
    const t2 = Math.round(820 + rnd() * 160);
    const t3 = Math.round(700 + rnd() * 180);
    const t4 = Math.round(790 + rnd() * 150);
    return {
      leftFar: `-40,1180 -40,${t1} 130,${t1} 170,${t1 + 80} 260,${t1 + 80} 290,1180`,
      leftNear: `-40,1180 -40,${t2} 90,${t2} 114,${t2 + 60} 184,${t2 + 60} 210,1180`,
      rightFar: `760,1180 760,${t3} 910,${t3} 940,${t3 + 90} 1030,${t3 + 90} 1060,1180`,
      rightNear: `800,1180 800,${t4} 910,${t4} 934,${t4 + 70} 1000,${t4 + 70} 1024,1180`,
    };
  }, [seed]);

  return (
    <AbsoluteFill style={{backgroundColor: pal.bg, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${shake}px ${shake * 0.6}px)`}}>
        <svg width={1100} height={1940} viewBox="0 0 1100 1940" style={{position: 'absolute', left: -10, top: -10}}>
          <defs>
            <linearGradient id="z-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={pal.sky[0]} />
              <stop offset="0.55" stopColor={pal.sky[1]} />
              <stop offset="1" stopColor={pal.sky[2]} />
            </linearGradient>
            <linearGradient id="z-ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={pal.ground[0]} />
              <stop offset="1" stopColor={pal.ground[1]} />
            </linearGradient>
            <linearGradient id="z-armor" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#dfe3e6" />
              <stop offset="0.45" stopColor="#9aa3aa" />
              <stop offset="1" stopColor="#5d666d" />
            </linearGradient>
            <linearGradient id="z-skin" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffd9b0" />
              <stop offset="1" stopColor="#e0a97c" />
            </linearGradient>
          </defs>

          <rect width={1100} height={1940} fill="url(#z-sky)" />
          <circle cx={860} cy={420} r={150} fill={pal.sun} opacity={0.9} />
          <circle cx={860} cy={420} r={220} fill={pal.sun} opacity={0.18} />

          {/* mesas (seeded silhouettes) */}
          <polygon points={mesas.leftFar} fill={pal.mesaFar} />
          <polygon points={mesas.leftNear} fill={pal.mesaNear} opacity={0.8} />
          <polygon points={mesas.rightFar} fill={pal.mesaFar} />
          <polygon points={mesas.rightNear} fill={pal.mesaNear} opacity={0.85} />

          {/* ground */}
          <rect x={0} y={1160} width={1100} height={780} fill="url(#z-ground)" />
          <path d="M0,1200 Q260,1160 540,1200 T1100,1190 V1240 Q800,1200 540,1240 T0,1230Z" fill={pal.ground[0]} opacity={0.7} />
          {Array.from({length: 10}, (_, i) => (
            <ellipse key={i} cx={80 + i * 110} cy={1300 + (i % 4) * 90} rx={60} ry={12} fill="#8a5a30" opacity={0.16} />
          ))}

          {/* character shadow */}
          <ellipse cx={340} cy={1520} rx={170} ry={34} fill="#000" opacity={0.2} />

          {/* explorer */}
          <g transform="translate(340 1520)">
            {/* legs */}
            <path d="M-48,-210 L-72,0 h58 l22,-180Z" fill="#5d4a3a" stroke="#3d2f24" strokeWidth={7} />
            <path d="M48,-210 L72,0 h-58 l-22,-180Z" fill="#6d5643" stroke="#3d2f24" strokeWidth={7} />
            <ellipse cx={-46} cy={10} rx={52} ry={20} fill="#3b2c21" />
            <ellipse cx={46} cy={10} rx={52} ry={20} fill="#3b2c21" />
            {/* torso armor */}
            <path d="M-96,-470 Q0,-520 96,-470 L78,-190 Q0,-150 -78,-190Z" fill="url(#z-armor)" stroke="#3d444a" strokeWidth={8} />
            <path d="M-86,-440 Q0,-480 86,-440" fill="none" stroke="#eef1f3" strokeWidth={8} opacity={0.6} />
            <path d="M-60,-380 h120 M-56,-300 h112" stroke="#5d666d" strokeWidth={6} opacity={0.5} />
            {/* arms */}
            <path d="M-96,-450 L-150,-300 L-110,-270 L-70,-380Z" fill="url(#z-armor)" stroke="#3d444a" strokeWidth={7} />
            <path d="M96,-450 L150,-300 L110,-270 L70,-380Z" fill="url(#z-armor)" stroke="#3d444a" strokeWidth={7} />
            <circle cx={-132} cy={-280} r={34} fill="url(#z-skin)" stroke="#3d2f24" strokeWidth={6} />
            <circle cx={132} cy={-280} r={34} fill="url(#z-skin)" stroke="#3d2f24" strokeWidth={6} />
            {/* head */}
            <circle cx={0} cy={-580} r={102} fill="url(#z-skin)" stroke="#3d2f24" strokeWidth={8} />
            <path d="M-102,-600 Q0,-720 102,-600 L92,-560 Q0,-620 -92,-560Z" fill="#8a6236" stroke="#3d2f24" strokeWidth={7} />
            <circle cx={-36} cy={-590} r={11} fill="#2a211b" />
            <circle cx={36} cy={-590} r={11} fill="#2a211b" />
            <circle cx={-32} cy={-594} r={3.5} fill="#fff" />
            <circle cx={40} cy={-594} r={3.5} fill="#fff" />
            <path d="M-30,-540 Q0,-516 30,-540" fill="none" stroke="#2a211b" strokeWidth={8} strokeLinecap="round" />
            {/* shield */}
            <path d="M-190,-430 Q-120,-470 -50,-430 L-70,-230 Q-120,-180 -170,-230Z" fill="#c9a24a" stroke="#6d4c2c" strokeWidth={8} />
            <path d="M-170,-410 Q-120,-440 -70,-410" fill="none" stroke="#f2d14b" strokeWidth={8} opacity={0.7} />
          </g>

          {/* speed lines */}
          {t < impactAt && (
            <g opacity={0.5}>
              {[0, 1, 2, 3].map((i) => (
                <line
                  key={i}
                  x1={arrowX + 120 + i * 90}
                  y1={arrowY - 40 + i * 26}
                  x2={arrowX + 260 + i * 90}
                  y2={arrowY - 40 + i * 26}
                  stroke="#fff2d8"
                  strokeWidth={7}
                />
              ))}
            </g>
          )}

          {/* arrow */}
          {t < impactAt + 0.05 && (
            <g transform={`translate(${arrowX} ${arrowY}) rotate(-12)`}>
              <rect x={-180} y={-5} width={190} height={10} fill="#6d4c2c" />
              <polygon points="10,-24 62,0 10,24" fill="#dfe3e6" stroke="#5d666d" strokeWidth={4} />
              <polygon points="-180,-6 -150,-30 -140,-6Z" fill="#c94a3a" />
              <polygon points="-180,6 -150,30 -140,6Z" fill="#f2d14b" />
            </g>
          )}

          {/* impact */}
          {hit > 0 && (
            <g transform="translate(300 1150)">
              <circle r={40 + hit * 240} fill="none" stroke="#ff4d4d" strokeWidth={12 * (1 - hit)} opacity={0.85 * (1 - hit)} />
              <circle r={20 + hit * 150} fill="none" stroke="#ffd76b" strokeWidth={8 * (1 - hit)} opacity={0.8 * (1 - hit)} />
              {Array.from({length: 14}, (_, i) => {
                const a = (i / 14) * Math.PI * 2;
                const d = hit * (140 + (i % 3) * 50);
                return (
                  <circle
                    key={i}
                    cx={Math.cos(a) * d}
                    cy={Math.sin(a) * d}
                    r={8 * (1 - hit) + 2}
                    fill="#f7e7c8"
                    opacity={1 - hit}
                  />
                );
              })}
              <path
                d="M-10,-10 l24,8 l-12,18 l20,10 l-40,26 l8,-24 l-18,-10Z"
                fill="#fff2d8"
                opacity={1 - hit}
              />
            </g>
          )}

          {/* stuck arrow */}
          {hit > 0 && (
            <g
              transform={`translate(${302 + Math.sin(t * 46) * 3 * (1 - hit)} 1150) rotate(-12)`}
              opacity={clamp(hit * 3)}
            >
              <rect x={0} y={-5} width={78} height={10} fill="#6d4c2c" />
              <polygon points="0,-24 -10,0 0,24" fill="#dfe3e6" stroke="#5d666d" strokeWidth={4} />
              <polygon points="78,-6 54,-28 46,-6Z" fill="#c94a3a" />
              <polygon points="78,6 54,28 46,6Z" fill="#f2d14b" />
            </g>
          )}
        </svg>
      </div>

      {[captions[0], captions[1] ?? captions[0], payoff].map((text, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: 0,
            width: 1080,
            top: 1590,
            textAlign: 'center',
            fontFamily: FONT.poppins,
            fontWeight: 600,
            fontSize: 64,
            lineHeight: 1.15,
            color: '#ffffff',
            textShadow:
              '0 3px 0 #3d2f24, 0 0 24px rgba(60,30,20,.35), 0 2px 0 #2b1f18',
            opacity: stage === i ? 1 : 0,
            transform: `translateY(${stage === i ? 0 : 18}px)`,
          }}
        >
          {text}
        </div>
      ))}
    </AbsoluteFill>
  );
};
