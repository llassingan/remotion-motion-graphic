# Remotion motion-graphic starter

A minimal Remotion project with 10 selectable motion-graphic styles:

`graph` · `minimal` · `dan-koe` · `kurzgesagt` · `map-route` · `breakdown` · `low-poly` · `minecraft` · `stick-figure` · `zach`

All compositions are 1080×1920, 30 fps, and frame-driven.

## Quick start

```bash
npm install
npm run studio
```

Open Remotion Studio, select **StyleShowcase**, and switch the `style`
prop in the props panel. Set `durationSeconds` to `0` to use the selected
style's default length, or a number to force a length in seconds.

## Render

```bash
# One style, via its own composition
npm run render -- graph out/graph.mp4

# One style, via the switchable composition + props file
npx remotion render StyleShowcase out/demo.mp4 --props=./props/kurzgesagt.json

# All 10 styles in sequence (~42.6s)
npm run render -- StyleReel out/style-reel.mp4

# Check a single frame (frame must be < durationInFrames)
npx remotion still minecraft out/check.png --frame=100
```

## Props

Every style shares one props shape (`SceneProps` in `src/styles/types.ts`,
validated by `src/styles/schema.ts`). Props files must include **all**
fields; unused fields are ignored by styles that do not need them. Copy a
file from the skill's `examples/scene-props/` and edit it.

## Layout

```text
src/
  index.ts            registerRoot
  Root.tsx            StyleShowcase + StyleReel + one composition per style
  StyleReel.tsx       all styles in one Series
  styles/
    types.ts          StyleId, SceneProps, STYLE_META, defaults
    schema.ts         zod schema (Studio props validation)
    fonts.ts          local font loading (@remotion/fonts)
    util.ts           easing, seeded random, polyline slicing, formatting
    StyleScene.tsx    style switch (<StyleScene style="graph" ... />)
    Graph.tsx Minimal.tsx DanKoe.tsx Kurzgesagt.tsx MapRoute.tsx
    Breakdown.tsx LowPoly.tsx Minecraft.tsx StickFigure.tsx Zach.tsx
public/fonts/         OFL fonts + licenses/
```

## Rules

- Derive everything from `useCurrentFrame()`. No `setTimeout`,
  `Date.now()`, `Math.random()`, CSS transitions, or `@keyframes` for timing.
- Randomness must be seeded (see `mulberry32` in `src/styles/util.ts`).
- Folder names in `<Folder>` may only contain `a-z A-Z 0-9 -`.
- A still's `--frame` must be less than the composition's frame count.
