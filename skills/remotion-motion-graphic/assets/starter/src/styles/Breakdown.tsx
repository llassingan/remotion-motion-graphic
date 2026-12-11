import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT} from './fonts';
import type {SceneProps} from './types';
import {clamp, easeOutCubic, lerp, range} from './util';

const LAYERS = 6;
const GAP = 118;

export const Breakdown: React.FC<SceneProps> = ({
  title,
  subtitle,
  breakdownLabels,
  accent,
  palette,
  layerColors,
}) => {
  const isLight = palette === 'light';
  const ink = isLight ? '#171a1e' : '#e9e6e1';
  const subInk = isLight ? '#5d646c' : '#7d828a';
  const nameInk = isLight ? '#171a1e' : '#f3f1ed';
  const noteInk = isLight ? '#5d646c' : '#8b9098';
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const explode = Array.from({length: LAYERS}, (_, i) =>
    easeOutCubic(
      range(frame, (0.35 + i * 0.11) * fps, (0.75 + i * 0.11) * fps),
    ),
  );

  const zOf = (i: number) => (LAYERS - 1 - i) * GAP * explode[i];
  const anchorOf = (i: number) => ({
    x: 520,
    y: 895 - zOf(i) * 0.82,
  });

  const labels = breakdownLabels.slice(0, 6);
  while (labels.length < 6) labels.push(['', '']);

  return (
    <AbsoluteFill
      style={{
        background: isLight
          ? 'radial-gradient(ellipse 80% 55% at 42% 48%, #f4f1ec 0%, #e3ded6 55%, #d4cec2 100%)'
          : 'radial-gradient(ellipse 80% 55% at 42% 48%, #2a2d33 0%, #16181b 55%, #0a0b0d 100%)',
        fontFamily: FONT.inter,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 190,
          fontFamily: FONT.mono,
          fontWeight: 500,
          fontSize: 26,
          letterSpacing: '0.16em',
          color: subInk,
          textTransform: 'uppercase',
        }}
      >
        <b style={{color: ink, fontWeight: 500}}>{title}</b> / {subtitle}
      </div>

      <div style={{position: 'absolute', inset: 0, perspective: 1800, perspectiveOrigin: '42% 48%'}}>
        <div
          style={{
            position: 'absolute',
            left: 118,
            top: 545,
            width: 360,
            height: 720,
            transformStyle: 'preserve-3d',
            transform: `rotateX(54deg) rotateZ(-24deg) rotateY(${Math.sin(frame / 55) * 5}deg)`,
          }}
        >
          {Array.from({length: LAYERS}, (_, i) => {
            const lc = layerColors?.[i];
            const z = zOf(i);
            const base: React.CSSProperties = {
              position: 'absolute',
              inset: 0,
              borderRadius: 40,
              transform: `translateZ(${z}px)`,
              transformStyle: 'preserve-3d',
              boxShadow: '0 30px 60px rgba(0,0,0,.35)',
            };

            if (i === 0) {
              // Empty/missing layer colour keeps the glass look; a colour
              // turns this slab into a generic opaque layer.
              return (
                <div
                  key={i}
                  style={{
                    ...base,
                    background: lc || 'linear-gradient(135deg, rgba(255,255,255,.30), rgba(255,255,255,.04) 55%, rgba(255,255,255,.16))',
                    border: lc ? '2px solid rgba(0,0,0,.25)' : '2px solid rgba(255,255,255,.72)',
                  }}
                />
              );
            }
            if (i === 1 && lc) {
              // Recoloured screen slot: generic slab, no demo clock/wallpaper.
              return (
                <div key={i} style={{...base, background: lc, border: '3px solid rgba(0,0,0,.3)'}} />
              );
            }
            if (i === 1) {
              return (
                <div
                  key={i}
                  style={{
                    ...base,
                    background: '#06080b',
                    border: '9px solid #1a1d21',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'radial-gradient(circle at 30% 18%, #3b2a6b, transparent 55%), radial-gradient(circle at 78% 82%, #1b4a63, transparent 60%), #0b0d18',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: 34,
                      left: 0,
                      width: '100%',
                      textAlign: 'center',
                      color: '#ffffff',
                      fontFamily: FONT.inter,
                      fontWeight: 600,
                      fontSize: 74,
                      letterSpacing: '-0.04em',
                    }}
                  >
                    9:41
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      top: 118,
                      left: 0,
                      width: '100%',
                      textAlign: 'center',
                      color: 'rgba(255,255,255,.7)',
                      fontFamily: FONT.inter,
                      fontWeight: 500,
                      fontSize: 20,
                    }}
                  >
                    Saturday 1 November
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      top: 12,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: 120,
                      height: 26,
                      borderRadius: 14,
                      background: '#000',
                    }}
                  />
                </div>
              );
            }
            if (i === 2) {
              return (
                <div
                  key={i}
                  style={{
                    ...base,
                    background: lc ?? 'linear-gradient(145deg, #7b8189, #3d4248 48%, #6c727a)',
                    border: '3px solid rgba(220,225,230,.5)',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      inset: 22,
                      borderRadius: 26,
                      border: '2px solid rgba(0,0,0,.35)',
                    }}
                  />
                </div>
              );
            }
            if (i === 3) {
              return (
                <div
                  key={i}
                  style={{
                    ...base,
                    background: lc ?? 'linear-gradient(145deg, #143528, #0d241b)',
                    border: '2px solid rgba(90,140,110,.35)',
                  }}
                >
                  {Array.from({length: 9}, (_, k) => (
                    <div
                      key={k}
                      style={{
                        position: 'absolute',
                        left: 42 + (k % 3) * 100,
                        top: 90 + Math.floor(k / 3) * 170,
                        width: 56 + (k % 2) * 26,
                        height: 48 + (k % 3) * 18,
                        borderRadius: 6,
                        background: k % 3 === 0 ? '#1d4a37' : '#0a1b14',
                        border: '1px solid rgba(120,190,150,.25)',
                      }}
                    />
                  ))}
                  {Array.from({length: 12}, (_, k) => (
                    <div
                      key={`t-${k}`}
                      style={{
                        position: 'absolute',
                        left: 60 + (k * 83) % 250,
                        top: 70 + (k * 131) % 580,
                        width: 70,
                        height: 2,
                        background: 'rgba(120,190,150,.28)',
                        transform: `rotate(${(k % 2 ? 90 : 0) + (k % 3) * 12}deg)`,
                      }}
                    />
                  ))}
                </div>
              );
            }
            if (i === 4) {
              return (
                <div
                  key={i}
                  style={{
                    ...base,
                    background: lc ?? '#17191c',
                    border: '2px solid #2d3136',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: 38,
                      right: 38,
                      top: 62,
                      bottom: 62,
                      borderRadius: 24,
                      background: '#0c0d0f',
                      border: '2px solid #2b2f34',
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        left: 22,
                        right: 22,
                        top: '50%',
                        height: 8,
                        background: accent,
                        borderRadius: 4,
                        boxShadow: `0 0 18px ${accent}`,
                      }}
                    />
                  </div>
                </div>
              );
            }
            return (
              <div
                key={i}
                style={{
                  ...base,
                  background: lc ?? 'linear-gradient(145deg, #30353b, #15171a 60%, #24282d)',
                  border: '2px solid rgba(220,225,230,.18)',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: 36,
                    top: 42,
                    width: 138,
                    height: 138,
                    borderRadius: 34,
                    background: '#101215',
                    border: '3px solid #3d434a',
                    display: 'flex',
                    gap: 12,
                    padding: 14,
                  }}
                >
                  <div style={{width: 54, height: 54, borderRadius: '50%', background: '#0a0b0d', border: '3px solid #252a30'}} />
                  <div style={{width: 40, height: 40, borderRadius: '50%', background: '#0a0b0d', border: '3px solid #252a30'}} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 6}, (_, i) => {
          const anchor = anchorOf(i);
          const labelY = 330 + i * 150;
          const p = easeOutCubic(
            range(frame, (0.62 + i * 0.11) * fps, (0.98 + i * 0.11) * fps),
          );
          if (p <= 0) return null;
          return (
            <g key={i}>
              <line
                x1={anchor.x}
                y1={anchor.y}
                x2={lerp(anchor.x, 690, p)}
                y2={lerp(anchor.y, labelY, p)}
                stroke="#6d737b"
                strokeWidth={1.6}
              />
              <circle cx={anchor.x} cy={anchor.y} r={4} fill={accent} opacity={p} />
              <circle
                cx={lerp(anchor.x, 690, p)}
                cy={lerp(anchor.y, labelY, p)}
                r={3}
                fill="#9aa0a8"
                opacity={p}
              />
            </g>
          );
        })}
      </svg>

      {labels.map(([name, note], i) => {
        if (!name) return null;
        const p = easeOutCubic(
          range(frame, (0.68 + i * 0.11) * fps, (1.02 + i * 0.11) * fps),
        );
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 710,
              top: 330 + i * 150 - 28,
              width: 300,
              opacity: clamp(p),
              transform: `translateX(${(1 - p) * 18}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONT.mono,
                fontWeight: 500,
                fontSize: 24,
                letterSpacing: '0.06em',
                color: accent,
              }}
            >
              {String(i + 1).padStart(2, '0')}
            </div>
            <div
              style={{
                marginTop: 6,
                fontFamily: FONT.inter,
                fontWeight: 600,
                fontSize: 31,
                lineHeight: 1.05,
                letterSpacing: '-0.01em',
                color: nameInk,
              }}
            >
              {name}
            </div>
            <div
              style={{
                marginTop: 8,
                fontFamily: FONT.mono,
                fontWeight: 500,
                fontSize: 20,
                color: noteInk,
              }}
            >
              {note}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
