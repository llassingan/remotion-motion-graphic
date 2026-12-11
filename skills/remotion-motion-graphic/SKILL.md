---
name: remotion-motion-graphic
description: >-
  Create Remotion motion graphics with 10 selectable video styles (graph,
  minimal, dan-koe, kurzgesagt, map-route, breakdown, low-poly, minecraft,
  stick-figure, zach) sharing one SceneProps schema. Use when the user asks
  to make, create, or build a Remotion video / motion graphic / animated
  explainer / chart or stat animation, to render an MP4 from React, or to
  switch/change the video style. Covers style selection, installing the
  starter style system into a project, filling scene props, previewing in
  Studio, checking stills, and rendering. Frame-driven only: never
  setTimeout, Date.now(), Math.random(), or CSS transitions for timing.
metadata:
  version: 1.0.0
  tags: [remotion, motion-graphics, video, animation, explainer, react]
---

# Remotion Motion Graphic Styles

Build vertical (1080×1920, 30 fps) motion graphics in Remotion by picking
one of 10 styles and filling shared `SceneProps`. This skill bundles a
complete starter project in `assets/starter/` — copy it, don't rewrite the
styles from scratch.

## The styles

| ID | Look | Best for |
|---|---|---|
| `graph` | Hairline chart, count-up number | growth stats, "0 to X" reveals |
| `minimal` | Hairline steps, one hopping dot | habits, compounding, calm progress |
| `dan-koe` | One dot becomes a branching tree | choices branching into outcomes |
| `kurzgesagt` | Flat-vector space, planets to scale | science / scale facts |
| `map-route` | Isometric city, self-drawing route | journeys "from A to B" |
| `breakdown` | Exploded layers + leader labels | device/object teardowns |
| `low-poly` | PS1 pixels, yellow captions | short true/strange stories |
| `minecraft` | Voxel cottage builds itself | satisfying build reveals |
| `stick-figure` | Bright cartoon, big-faced people | playful "why did X…?" explainers |
| `zach` | Cartoon impact shot | dramatic "what if" tests |

Full inputs, durations, and taste rules per style:
[references/style-catalog.md](references/style-catalog.md).
Props shape and defaults: [references/scene-schema.md](references/scene-schema.md).

## Workflow

### 1. Choose the style (ask if the brief is ambiguous)

Match the subject to the table above. If the user named a style, use it.
If they gave data, `graph` fits; a route/journey, `map-route`; two quiet
lines of text, `minimal` or `dan-koe`. State the choice in one line before
building. Never invent data for `graph`/`kurzgesagt` — ask for the real
numbers or label the curve illustrative.

### 2. Get the starter into the project

**New/empty project** — copy the whole starter:

```bash
cp -r <skill-dir>/assets/starter/. ./
npm install
```

**Existing Remotion project** — copy only the style system + fonts, then
merge compositions (step 3). Preserve the user's existing `Root.tsx`
compositions; add, don't overwrite:

```bash
mkdir -p src/styles public/fonts
cp <skill-dir>/assets/starter/src/styles/* src/styles/
cp -r <skill-dir>/assets/starter/public/fonts/* public/fonts/
npm install remotion@4.0.549 @remotion/cli@4.0.549 @remotion/fonts@4.0.549 react@19.3.1 react-dom@19.3.1 zod@4.6.7
```

Fonts are required: `src/styles/fonts.ts` loads them from `public/fonts/`
via `staticFile`. Keep `public/fonts/licenses/` with them.

### 3. Register compositions

Copy `assets/starter/src/Root.tsx` + `src/StyleReel.tsx` (new project), or
merge into the existing `Root.tsx` (existing project):

- `StyleShowcase` — one composition, `style` prop switches all 10 styles.
  `durationSeconds: 0` = selected style's default length.
- `StyleReel` — all 10 styles in sequence (~42.6s), for style previews.
- One composition per style ID (`graph`, `minimal`, …) in a
  `Style-Demos` folder.

Import `./styles/fonts` in `Root.tsx` so fonts load for every composition.

### 4. Fill the props

Copy `examples/scene-props/<style>.json` into the project (e.g. `props/`)
and edit. Props files must contain **all 28 required fields**
(Zod-validated; a few generic controls such as `palette` are optional);
unused fields are ignored. Key fields per style are in
`references/scene-schema.md`. Respect per-style text limits — short lines
stay on one line; long lines are the #1 visual bug.

### 5. Preview, check stills, render

```bash
npm run studio   # http://localhost:3000 — select StyleShowcase, switch `style`

npx remotion still <style> out/check.png --frame=<last frame>
npx remotion render StyleShowcase out/demo.mp4 --props=./props/<style>.json
npm run render -- <style> out/<style>.mp4
npm run render -- StyleReel out/style-reel.mp4
```

`--frame` must be `< durationInFrames` (e.g. frame 119 for a 4.0s/30fps
clip). Always eyeball the final-frame still: text on one line, labels
inside the frame, payoff visible.

### 6. Verify

```bash
npx tsc --noEmit
npx remotion compositions
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,nb_frames -of default=nw=1 out/demo.mp4
```

## Non-negotiable rules

From [references/remotion-rules.md](references/remotion-rules.md):

- Frame-driven only: everything derives from `useCurrentFrame()`. No
  `setTimeout`, `Date.now()`, `Math.random()`, CSS transitions/keyframes.
- Seeded randomness only (`mulberry32` in `src/styles/util.ts`).
- Duration via `calculateMetadata`; `durationSeconds: 0` = style default.
- `<Folder>` names: `a-z A-Z 0-9 -` only.
- Keep Remotion packages in lockstep (4.0.549), React 19, `zod` v4.

## Taste (applies to every style)

- Decide the look from the subject; don't default every video to dark
  navy + neon. Each style has its own palette — use it.
- The subject fills the frame. If a still shows more empty background than
  subject, scale up.
- One idea per shot. Short text, plain words, no slogans/chips on screen
  except where a style's grammar calls for tags (`kurzgesagt`).
- Quiet styles (`minimal`, `dan-koe`, `graph`) stay lowercase/plain where
  their catalog entry says so.

## Adding a new style

Follow [references/adding-a-style.md](references/adding-a-style.md):
component → register ID in `types.ts` → `StyleScene` case → demo overrides
→ catalog + example props → still check.

## Credits

Adapted from
[artemnovitckii/claude-animation-skills](https://github.com/artemnovitckii/claude-animation-skills)
(MIT). Fonts are SIL OFL 1.1 (licenses in
`assets/starter/public/fonts/licenses/`). Style names reference visual
styles only; not affiliated with Kurzgesagt, Dan Koe, Mojang/Microsoft,
Zack D. Films, or low-poly shorts.
