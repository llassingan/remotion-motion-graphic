import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT} from './fonts';
import type {SceneProps} from './types';
import {clamp, easeOutCubic, isDarkHex, mulberry32, range} from './util';

type Seg = {
  x: number;
  y: number;
  ang: number;
  len: number;
  d: number;
  parent: number | null;
};

export const DanKoe: React.FC<SceneProps> = ({lines, depth, seed, light, palette, background, foreground}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const isLight = background ? !isDarkHex(background) : palette === 'light' ? true : palette === 'dark' ? false : light;
  const bg = background || (isLight ? '#ffffff' : '#000000');
  const fg = foreground || (isLight ? '#111111' : '#f2f2f2');
  const dot = foreground || (isLight ? '#000000' : '#ffffff');

  const DEPTH = Math.round(clamp(depth, 6, 10));
  const T0 = 0.3;
  const STEP = 0.25;
  const GROW = 0.27;
  const TP = T0 + (DEPTH - 1) * STEP + GROW;

  const {segs, sparks} = useMemo(() => {
    const rnd = mulberry32(seed);
    const out: Seg[] = [];
    const grow = (
      x: number,
      y: number,
      ang: number,
      len: number,
      d: number,
      parent: number | null,
    ) => {
      const idx = out.length;
      out.push({x, y, ang, len, d, parent});
      if (d >= DEPTH - 1) return;
      const ex = x + Math.cos(ang) * len;
      const ey = y + Math.sin(ang) * len;
      for (const side of [-1, 1]) {
        grow(
          ex,
          ey,
          ang + side * (0.27 + rnd() * 0.17) + (rnd() - 0.5) * 0.1,
          len * (0.72 + rnd() * 0.06),
          d + 1,
          idx,
        );
      }
    };
    grow(540, 1400, -Math.PI / 2, 228, 0, null);

    const sp: {a: number; d: number; r: number}[] = [];
    for (let i = 0; i < 40; i++) {
      sp.push({
        a: rnd() * Math.PI * 2,
        d: 90 + rnd() * 240,
        r: rnd() < 0.3 ? 5 : 3,
      });
    }
    return {segs: out, sparks: sp};
  }, [DEPTH, seed]);

  const t = frame / fps;
  const dt = t - TP;
  const sway =
    dt > 0
      ? Math.sin(dt * 2.4) * 0.045 * Math.exp(-dt * 0.6) * clamp(dt * 3)
      : 0;

  const pos: {x: number; y: number}[] = [];
  const tips: {x: number; y: number; d: number}[] = [];
  segs.forEach((s, i) => {
    const k = easeOutCubic(
      range(frame, (T0 + s.d * STEP) * fps, (T0 + s.d * STEP + GROW) * fps),
    );
    if (k <= 0) {
      pos[i] = {x: s.x, y: s.y};
      return;
    }
    const base = s.parent === null ? {x: s.x, y: s.y} : pos[s.parent];
    const a = s.ang + sway * s.d * 0.35;
    const ex = base.x + Math.cos(a) * s.len * k;
    const ey = base.y + Math.sin(a) * s.len * k;
    pos[i] = {x: ex, y: ey};
    if (k < 1 || s.d === DEPTH - 1) tips.push({x: ex, y: ey, d: s.d});
  });

  // Neutral placeholder only — real captions come from props (SKILL.md step 4).
  const captions = lines.length > 0 ? lines : ['your line here.', 'your payoff here.'];
  const showSecond = frame >= TP * fps;

  return (
    <AbsoluteFill style={{backgroundColor: bg}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: 1080,
          top: 236,
          textAlign: 'center',
          fontFamily: FONT.poppins,
          fontWeight: 400,
          fontSize: 44,
          lineHeight: 1.2,
          color: fg,
          visibility: showSecond ? 'hidden' : 'visible',
        }}
      >
        {captions[0]}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: 1080,
          top: 236,
          textAlign: 'center',
          fontFamily: FONT.poppins,
          fontWeight: 400,
          fontSize: 44,
          lineHeight: 1.2,
          color: fg,
          visibility: showSecond ? 'visible' : 'hidden',
        }}
      >
        {captions[1] ?? captions[0]}
      </div>

      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {segs.map((s, i) => {
          const k = easeOutCubic(
            range(frame, (T0 + s.d * STEP) * fps, (T0 + s.d * STEP + GROW) * fps),
          );
          if (k <= 0) return null;
          const base = s.parent === null ? {x: s.x, y: s.y} : pos[s.parent];
          const end = pos[i];
          const alpha = dt > 0 ? 1 - 0.5 * easeOutCubic(range(dt, 0.1, 0.7)) : 1;
          return (
            <line
              key={i}
              x1={base.x}
              y1={base.y}
              x2={end.x}
              y2={end.y}
              stroke={fg}
              strokeWidth={Math.max(1, 3.2 - s.d * 0.28)}
              strokeLinecap="round"
              opacity={alpha}
            />
          );
        })}

        {frame < T0 * fps && (
          <circle
            cx={540}
            cy={1400}
            r={16 * easeOutCubic(range(frame, 0, 0.2 * fps))}
            fill={dot}
          />
        )}

        {tips.map((tip, i) => {
          let r = Math.max(2.2, 16 * Math.pow(0.74, tip.d));
          if (dt > 0) r *= 1 + 1.4 * Math.exp(-dt * 5) * clamp(dt * 14);
          return <circle key={i} cx={tip.x} cy={tip.y} r={r} fill={dot} />;
        })}

        {dt > 0 &&
          (() => {
            const q = easeOutCubic(range(dt, 0, 0.8));
            return (
              <circle
                cx={540}
                cy={1400}
                r={20 + q * 260}
                fill="none"
                stroke={dot}
                strokeWidth={3}
                opacity={0.8 * (1 - q)}
              />
            );
          })()}

        {dt > 0 &&
          sparks.map((s, i) => {
            const e = easeOutCubic(range(dt, 0, 0.9));
            return (
              <circle
                key={`sp-${i}`}
                cx={540 + Math.cos(s.a) * s.d * 1.7 * e}
                cy={760 + Math.sin(s.a) * s.d * e - dt * 40}
                r={s.r}
                fill={dot}
                opacity={clamp(dt * 6) * (1 - 0.6 * clamp((dt - 0.5) / 0.8))}
              />
            );
          })}
      </svg>
    </AbsoluteFill>
  );
};
