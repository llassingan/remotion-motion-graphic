import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT} from './fonts';
import type {SceneProps} from './types';
import {
  catmullRomSamples,
  easeInOutCubic,
  easeOutCubic,
  fmtNumber,
  isDarkHex,
  range,
  slicePolyline,
  type Pt,
} from './util';

export const Graph: React.FC<SceneProps> = ({
  label,
  values,
  labels,
  final,
  prefix,
  suffix,
  decimals,
  dark,
  palette,
  background,
  foreground,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const isDark = background
    ? isDarkHex(background)
    : palette === 'dark'
      ? true
      : palette === 'light'
        ? false
        : dark;
  const bg = background || (isDark ? '#000000' : '#ffffff');
  const fg = foreground || (isDark ? '#ffffff' : '#000000');
  const mute = isDark ? '#8a8a8a' : '#8c8c8c';
  const axis = isDark ? '#707070' : '#a3a3a3';
  const grid = isDark ? '#262626' : '#e6e6e6';

  const X0 = 120;
  const X1 = 940;
  const Y0 = 1330;
  const Y1 = 770;

  const V = values.length >= 2 ? values : [0, 1];
  const vmax = Math.max(...V) || 1;
  const last = V[V.length - 1] || 1;
  const target = final > 0 ? final : last;
  const scale = target / last;

  const points: Pt[] = V.map((v, i) => [
    X0 + (i * (X1 - X0)) / (V.length - 1),
    Y0 - (v / vmax) * (Y0 - Y1),
  ]).map(([x, y]) => ({x, y}));

  const samples = catmullRomSamples(points, 26);

  const draw = easeInOutCubic(
    range(frame, 0.3 * fps, 3.0 * fps),
  );
  const {points: drawn, tip} = slicePolyline(samples, draw);

  const valueAtTip =
    draw <= 0
      ? 0
      : Math.max(0, ((Y0 - tip.y) / (Y0 - Y1)) * vmax);
  const shown =
    draw >= 1
      ? target
      : Math.round(valueAtTip * scale * 10 ** decimals) / 10 ** decimals;

  const emWidth = (s: string) =>
    [...s].reduce((acc, ch) => {
      if (/[0-9]/.test(ch)) return acc + 0.56;
      if (/[,.]/.test(ch)) return acc + 0.24;
      if (ch === ' ') return acc + 0.25;
      if (/[A-Z$€£%+]/.test(ch)) return acc + 0.62;
      return acc + 0.54;
    }, 0);
  const numberSize = Math.min(
    180,
    850 / Math.max(1, emWidth(fmtNumber(target, decimals, prefix, suffix))),
  );

  const gridDraw = easeOutCubic(range(frame, 0, 0.45 * fps));
  const te = 3.0 * fps;
  const halo = range(frame, te, te + 0.7 * fps);
  const drop = range(frame, te + 0.05 * fps, te + 0.5 * fps);

  return (
    <AbsoluteFill style={{backgroundColor: bg, color: fg}}>
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 330,
          fontFamily: FONT.inter,
          fontWeight: 500,
          fontSize: 34,
          color: mute,
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 114,
          top: 382,
          fontFamily: FONT.interTight,
          fontWeight: 700,
          fontSize: numberSize,
          lineHeight: 1,
          letterSpacing: '-0.05em',
          fontVariantNumeric: 'tabular-nums',
          whiteSpace: 'nowrap',
        }}
      >
        {fmtNumber(shown, decimals, prefix, suffix)}
      </div>

      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {[Y0, 1050, Y1].map((y, i) => (
          <line
            key={y}
            x1={X0}
            y1={y}
            x2={X0 + (X1 - X0) * gridDraw}
            y2={y}
            stroke={i === 0 ? fg : grid}
            strokeWidth={2}
          />
        ))}

        {labels.map((m, i) => {
          const every = Math.ceil(labels.length / 12);
          if (i >= V.length || i % every !== 0) return null;
          const opacity = range(frame, 0.1 * fps + i * 0.03 * fps, 0.4 * fps + i * 0.03 * fps);
          return (
            <text
              key={`${m}-${i}`}
              x={X0 + (i * (X1 - X0)) / (V.length - 1)}
              y={1388}
              textAnchor="middle"
              fill={axis}
              opacity={opacity}
              style={{fontFamily: FONT.inter, fontWeight: 500, fontSize: 26}}
            >
              {m}
            </text>
          );
        })}

        {draw > 0 &&
          (() => {
            const end = points[points.length - 1];
            return (
              <line
                x1={end.x}
                y1={end.y + 22}
                x2={end.x}
                y2={end.y + 22 + (Y0 - end.y - 22) * drop}
                stroke={fg}
                strokeWidth={2}
                strokeDasharray="3 9"
                opacity={drop > 0 ? 1 : 0}
              />
            );
          })()}

        {drawn.length > 1 && (
          <polyline
            points={drawn.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke={fg}
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {draw > 0 && (
          <>
            <circle
              cx={tip.x}
              cy={tip.y}
              r={13 + 47 * halo}
              fill={fg}
              opacity={0.18 * (1 - halo)}
            />
            <circle cx={tip.x} cy={tip.y} r={13} fill={fg} stroke={bg} strokeWidth={5} />
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};
