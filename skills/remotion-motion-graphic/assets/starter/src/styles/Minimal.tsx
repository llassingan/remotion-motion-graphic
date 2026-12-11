import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT} from './fonts';
import type {SceneProps} from './types';
import {clamp, easeOutCubic, isDarkHex, lerp, range} from './util';

export const Minimal: React.FC<SceneProps> = ({lines, steps, light, palette, background, foreground}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const isLight = background ? !isDarkHex(background) : palette === 'light' ? true : palette === 'dark' ? false : light;
  const bg = background || (isLight ? '#ffffff' : '#000000');
  const fg = foreground || (isLight ? '#111111' : '#f4f4f4');
  const soft = isLight ? '#555555' : '#bdbdbd';

  const N = Math.round(clamp(steps, 3, 7));
  const LX = 137;
  const RX = 853;
  const BW = Math.min(116, ((RX - LX) / N) * 0.77);
  const pitch = (RX - LX - BW) / (N - 1);
  const BX = Array.from({length: N}, (_, k) => LX + BW / 2 + k * pitch);
  const TOP = Array.from({length: N}, (_, k) => 1240 - k * (720 / (N - 1)));
  const R = 31;
  const OX = BX[N - 1];
  const OY = TOP[N - 1] - R;

  const STEP = Math.min(0.5, Math.max(0.3, 1.6 / (N - 1)));
  const tp = (0.42 + STEP * (N - 2) + 0.58) * fps;
  const payoff = range(frame, tp, tp + 0.6 * fps);

  const barY = (k: number) => {
    const start = (k === 0 ? 0.18 : 0.42 + STEP * (k - 1)) * fps;
    const p = easeOutCubic(range(frame, start, start + 0.3 * fps));
    return lerp(1960, TOP[k], p);
  };

  let ballX = BX[0];
  let ballY = TOP[0] - R;
  let squashX = 1;
  let squashY = 1;

  if (N > 1) {
    for (let k = 1; k < N; k++) {
      const th = (0.42 + STEP * (k - 1) + 0.2) * fps;
      if (frame >= th) {
        const q = range(frame, th, th + 0.3 * fps);
        ballX = lerp(BX[k - 1], BX[k], q);
        const y0 = TOP[k - 1] - R;
        const y1 = TOP[k] - R;
        const peak = Math.min(y0, y1) - 120;
        if (q < 0.5) {
          ballY = lerp(y0, peak, easeOutCubic(q / 0.5));
        } else {
          ballY = lerp(peak, y1, clamp((q - 0.5) / 0.5) ** 2);
        }
        const land = range(frame, th + 0.3 * fps, th + 0.45 * fps);
        if (land > 0 && land < 1) {
          squashX = 1 + 0.22 * (1 - land);
          squashY = 1 - 0.26 * (1 - land);
        }
      }
    }
  }

  const intro = range(frame, 0, 0.42 * fps);
  const introScale =
    intro < 0.38
      ? lerp(0, 2.1, intro / 0.38)
      : lerp(2.1, 1, easeOutCubic((intro - 0.38) / 0.62));

  // Neutral placeholder only — real captions come from props (SKILL.md step 4).
  const captions = lines.length > 0 ? lines : ['your line here.', 'your payoff here.'];
  const showSecond = frame >= tp;

  const orbitDraw = easeOutCubic(range(frame, tp + 0.05 * fps, tp + 0.6 * fps));
  const ringDraw = easeOutCubic(range(frame, tp + 0.18 * fps, tp + 0.78 * fps));
  const orbitC = 2 * Math.PI * 140;
  const ringC = Math.PI * (3 * (220 + 46) - Math.sqrt((3 * 220 + 46) * (220 + 3 * 46)));

  return (
    <AbsoluteFill style={{backgroundColor: bg}}>
      <div
        style={{
          position: 'absolute',
          left: 100,
          width: 880,
          top: 236,
          textAlign: 'center',
          fontFamily: FONT.poppins,
          fontWeight: 400,
          fontSize: 44,
          lineHeight: 1.2,
          letterSpacing: '-0.005em',
          color: fg,
          visibility: showSecond ? 'hidden' : 'visible',
        }}
      >
        {captions[0]}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 100,
          width: 880,
          top: 236,
          textAlign: 'center',
          fontFamily: FONT.poppins,
          fontWeight: 400,
          fontSize: 44,
          lineHeight: 1.2,
          letterSpacing: '-0.005em',
          color: fg,
          visibility: showSecond ? 'visible' : 'hidden',
        }}
      >
        {captions[1] ?? captions[0]}
      </div>

      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <mask id="orbit-mask" maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
            <circle
              cx={OX}
              cy={OY}
              r={140}
              fill="none"
              stroke="#fff"
              strokeWidth={14}
              strokeDasharray={orbitC}
              strokeDashoffset={orbitC * (1 - orbitDraw)}
            />
          </mask>
          <mask id="ring-mask" maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
            <ellipse
              cx={OX}
              cy={OY}
              rx={220}
              ry={46}
              fill="none"
              stroke="#fff"
              strokeWidth={14}
              strokeDasharray={ringC}
              strokeDashoffset={ringC * (1 - ringDraw)}
            />
          </mask>
        </defs>

        <g fill="none" stroke={fg} strokeWidth={2.6} opacity={frame >= tp ? 0.32 : 1}>
          {Array.from({length: N}, (_, k) => {
            const y = barY(k);
            return (
              <rect
                key={k}
                x={BX[k] - BW / 2}
                y={y}
                width={BW}
                height={1960 - y}
              />
            );
          })}
        </g>

        <circle
          cx={OX}
          cy={OY}
          r={140}
          fill="none"
          stroke={fg}
          strokeWidth={2}
          strokeDasharray="5 9"
          mask="url(#orbit-mask)"
        />
        <ellipse
          cx={OX}
          cy={OY}
          rx={220}
          ry={46}
          fill="none"
          stroke={soft}
          strokeWidth={2}
          mask="url(#ring-mask)"
        />

        {frame >= tp && (
          <circle
            cx={OX}
            cy={OY}
            r={34 + 108 * payoff}
            fill="none"
            stroke={fg}
            strokeWidth={3}
            opacity={0.9 * (1 - payoff)}
          />
        )}

        {Array.from({length: 22}, (_, i) => {
          const a = (i / 22) * Math.PI * 2 + (i % 2) * 0.12;
          const d = 190 + (i % 4) * 34;
          const q = easeOutCubic(range(frame, tp + 0.05 * fps, tp + 0.55 * fps));
          return (
            <circle
              key={i}
              cx={OX + Math.cos(a) * d * q}
              cy={OY + Math.sin(a) * d * q}
              r={i % 3 ? 4 : 6}
              fill={fg}
              opacity={q > 0 ? (i % 3 ? 0.35 : 0.8) : 0}
            />
          );
        })}

        <circle
          cx={ballX}
          cy={ballY}
          r={R}
          fill={fg}
          transform={`translate(${ballX} ${ballY}) scale(${squashX * introScale} ${squashY * introScale}) translate(${-ballX} ${-ballY})`}
        />
      </svg>
    </AbsoluteFill>
  );
};
