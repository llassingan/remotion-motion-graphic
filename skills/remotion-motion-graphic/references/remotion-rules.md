# Remotion rules for this style system

Hard rules learned from building and rendering these styles. Follow them in
every style, including new ones.

## Frame-driven only

Every frame is a pure function of `useCurrentFrame()`. Never use:

- `setTimeout` / `setInterval` / `Date.now()` / `performance.now()`
- CSS `@keyframes`, CSS `transition`, or requestAnimationFrame timing
- `Math.random()` during render (use the seeded `mulberry32` in `util.ts`)
- mutable state that depends on render order (`useRef` counters, module
  globals mutated per render)

The renderer snapshots discrete frames; wall-clock animation flickers,
freezes, or renders non-deterministically. Scrolling/twinkling must be a
function of `frame` (e.g. `Math.sin(frame / 11 + phase)`).

## Timing

- Convert seconds to frames once: `const t = frame / fps`, or use
  `range(frame, startSec * fps, endSec * fps)` from `util.ts`.
- `range()` clamps 0–1; easing helpers (`easeOutCubic`, `easeInOutSine`,
  `easeOutBack`, …) also clamp. Compose: `ease(range(...))`.
- A still's `--frame` must be **less than** `durationInFrames`. E.g. a 4.0s
  @30fps composition has frames 0–119; `--frame=120` errors.
- Duration comes from `calculateMetadata`: `durationSeconds > 0` wins,
  `0` falls back to `STYLE_META[style].duration`.

## Compositions

- Register `StyleShowcase` (switchable), `StyleReel` (all styles), and one
  composition per style ID. Composition IDs here use hyphens (`dan-koe`).
- `<Folder name>` may only contain `a-z A-Z 0-9 -`. `"Style demos"` fails;
  `"Style-Demos"` works.
- Pass `schema={sceneSchema}` and `defaultProps` so Studio shows a props
  panel. Per-style defaults come from `styleDefaults(id, OVERRIDES[id])`.

## Fonts

- Fonts load from `public/fonts/` via `@remotion/fonts` `loadFont()` +
  `staticFile('fonts/<file>.woff2')` (see `src/styles/fonts.ts`). Import
  that module in `Root.tsx` so every composition waits for fonts
  (`delayRender` is handled inside `loadFont`).
- Keep the OFL license files in `public/fonts/licenses/` when copying.
- Families: Inter (500/600/700), Inter Tight (700/800), Poppins
  (400/500/600), JetBrains Mono (500), Pixelify Sans (700). Use the `FONT`
  map instead of raw family strings.

## Deterministic random

Use `mulberry32(seed)` from `util.ts` inside `useMemo`. The same seed must
produce the same stars, buildings, tree, or flakes on every render, on
every machine. Never seed from the clock.

## SVG geometry

- Compute geometry in plain numbers (points, lengths), then slice with
  `slicePolyline()` / `catmullRomSamples()` from `util.ts` for draw-on
  effects. Avoid `getTotalLength()` / `getPointAtLength()` — layout APIs
  are not reliable during server rendering.
- Masks with animated dash offsets work; keep mask region = full canvas
  (`x=0 y=0 width=1080 height=1920`) or the payoff ring clips.
- Keep text inside the 1080×1920 frame; check final-frame stills, not just
  mid-animation frames.

## Dependencies (pinned)

```text
remotion / @remotion/cli / @remotion/fonts  4.0.549
react / react-dom                            19.3.1
zod                                          4.6.7
typescript                                   5.9.3
```

Remotion 4.0.549 works with React 19. Upgrade all `@remotion/*` together
(`npx remotion upgrade`) and keep `zod` v4 (`schema` prop, `z.enum(...)`).

## Verification

```bash
npx tsc --noEmit
npx remotion compositions          # all IDs + durations listed
npx remotion still <id> out/check.png --frame=<last frame>   # final frame
npx remotion render <id> out/clip.mp4
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,nb_frames -of default=nw=1 out/clip.mp4
```

Check the final frame of every style: text on one line, labels inside the
frame, nothing clipped by the canvas edge.
