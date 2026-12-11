---
name: remotion-motion-graphic
description: >-
  Create Remotion motion graphics with 10 selectable video styles (graph,
  minimal, dan-koe, kurzgesagt, map-route, breakdown, low-poly, minecraft,
  stick-figure, zach) sharing one SceneProps schema. Use when the user asks
  to make, create, or build a Remotion video / motion graphic / animated
  explainer / chart or stat animation, to render an MP4 from React, or to
  switch/change the video style. Covers choosing a style grammar, designing
  a new scene in that style (palette, seed, subject, captions — never the
  demo scene), installing the starter style system into a project, filling
  scene props from your own design, previewing in Studio, checking stills,
  and rendering. Frame-driven only: never setTimeout, Date.now(),
  Math.random(), or CSS transitions for timing.
metadata:
  version: 1.1.0
  tags: [remotion, motion-graphics, video, animation, explainer, react]
---

# Remotion Motion Graphic Styles

Build vertical (1080×1920, 30 fps) motion graphics in Remotion by picking
one of 10 **style grammars** and designing a new scene in it. This skill
bundles a complete starter project in `assets/starter/` — copy it, don't
rewrite the styles from scratch.

> **A style is a grammar, not a template.** The grammar is the reusable
> part: palette logic, motif, motion timing, caption voice. The demo
> scenes in this skill (the Shibuya dog, the planet stack, the pirate
> payoff, the contact sheet) are *illustrations of the grammar* — never
> shipping material, never defaults. Every real video gets its own
> background, subject, and words. If your finished still could be mistaken
> for `docs/style-sheet.jpg`, redesign it (step 7).

## The styles

| ID | Grammar (the reusable part) | Best for | Vary every video |
|---|---|---|---|
| `graph` | Hairline chart, count-up number | growth stats, "0 to X" reveals | data, label, palette/bg |
| `minimal` | Hairline steps, one hopping dot | habits, compounding, calm progress | lines, steps, palette/bg |
| `dan-koe` | One dot becomes a branching tree | choices branching into outcomes | lines, seed, depth, palette |
| `kurzgesagt` | Flat-vector space, bodies to scale | science / scale facts | `bodies[]`, palette, seed, tag |
| `map-route` | Isometric city, self-drawing route | journeys "from A to B" | seed, `routePoints`, `mapLabels`, palette |
| `breakdown` | Exploded layers + leader labels | device/object teardowns | labels, `layerColors`, palette |
| `low-poly` | PS1 pixels, yellow captions | short true/strange stories | seed, palette, subject, vehicle, sign |
| `minecraft` | Voxel build, block by block | satisfying build reveals | subject preset, palette, seed, lines |
| `stick-figure` | Bright cartoon, big-faced people | playful "why did X…?" explainers | cast preset, palette, seed, lines |
| `zach` | Cartoon impact shot, slow-mo hit | dramatic "what if" tests | palette, seed, lines |

Full grammar, inputs, and design checklists per style:
[references/style-catalog.md](references/style-catalog.md).
Props shape and defaults: [references/scene-schema.md](references/scene-schema.md).

## What is demo material (never ship as-is)

- `docs/style-sheet.jpg` and the `StyleReel` composition — a contact sheet
  showing each grammar once.
- Per-style compositions in `Root.tsx` (`Style-Demos` folder) and their
  `OVERRIDES` — preview illustrations with demo captions.
- `examples/scene-props/<style>.json` — the **demo illustration** props.
  `<style>-alt.json` is a second, visibly different illustration. Both
  exist to show the *shape* of valid props and two different looks.
- Demo-only branches inside components, clearly commented `DEMO`:
  kurzgesagt planet stack (when `bodies` is omitted), map-route default
  route/labels (when `routePoints`/`mapLabels` are omitted).
- Neutral placeholders in `DEFAULT_SCENE` and fallback captions
  ("Your metric", "your line here.") — valid but empty on purpose, so an
  unfinished scene is obviously unfinished.

Copy the **structure** of an example props file. Never copy its values
into a real video.

## Workflow

### 1. Write the brief first (one idea, real facts)

Before touching any style: one sentence of story, the payoff word/line,
and the real data. `graph`/`kurzgesagt`/`map-route` numbers must come
from the user or a source — never invent data; if only endpoints are
known, ask for the points in between or label the curve illustrative.

### 2. Choose the style grammar (ask if the brief is ambiguous)

Match the subject to the table above. If the user named a style, use it.
If they gave data, `graph` fits; a route/journey, `map-route`; two quiet
lines of text, `minimal` or `dan-koe`. State the choice in one line
before building.

### 3. Read the style's catalog entry and design the scene

Open the style's section in `references/style-catalog.md` and design
*before* writing props. For every video, decide explicitly:

- **Palette/background** — which preset, or `background`/`foreground` hex?
  Derive it from the subject/mood; don't default every video to the
  style's demo colour (and don't default everything to dark navy + neon).
- **Background/scenery** — pick a `seed` that is not the demo's (seeds
  regenerate low-poly ridges, map cities, zach mesas, kurz stars,
  minecraft/stick clouds, dan-koe tree shape). Changing the seed changes
  the background; reusing the demo seed reuses ours.
- **Subject** — what is in the frame, from the user's topic: kurzgesagt
  `bodies[]`, map-route `routePoints` + `mapLabels`, minecraft `subject`
  preset, stick-figure cast preset, low-poly `subject`/`vehicle`,
  breakdown labels/`layerColors`, graph data. If the topic needs a
  subject the presets don't cover, compose a new scene from the style's
  primitives (catalog shows how) instead of forcing the demo subject.
- **Captions** — write the user's actual lines within the style's text
  limits (`scene-schema.md`). Short lines stay on one line; long lines
  are the #1 visual bug.

### 4. Fill the props from your design

Copy `examples/scene-props/<style>.json` into the project (e.g. `props/`)
for its **field structure only**, then replace every value your style
reads with your step-3 design. Props files must contain **all 28 required
fields** (Zod-validated; generic controls such as `palette`, `subject`,
`bodies` are optional); unused fields are ignored. Key fields per style
are in `references/scene-schema.md`; the second example
(`<style>-alt.json`) shows how different the same grammar can look —
use it as a design reference, not a starting value set.

Rules that keep scenes yours:

- Never leave demo values in fields your style reads (sign, destination,
  tag, lines, title…). If a value came from the example file, replace it.
- For `kurzgesagt` always pass `bodies[]` (omitting it falls back to the
  demo planet stack). For `map-route` always pass `routePoints` and
  `mapLabels` (omitting them falls back to the demo route/labels).
- For `low-poly` decide `subject`/`vehicle` explicitly (`none` is a valid
  choice — the Shibuya dog is demo dressing, not the style).
- Pick `seed`/`palette` fresh per video unless the user asks to match a
  previous video.

### 5. Get the starter into the project

**New/empty project** — copy the whole starter:

```bash
cp -r <skill-dir>/assets/starter/. ./
npm install
```

**Existing Remotion project** — copy only the style system + fonts, then
merge compositions (step 6). Preserve the user's existing `Root.tsx`
compositions; add, don't overwrite:

```bash
mkdir -p src/styles public/fonts
cp <skill-dir>/assets/starter/src/styles/* src/styles/
cp -r <skill-dir>/assets/starter/public/fonts/* public/fonts/
npm install remotion@4.0.549 @remotion/cli@4.0.549 react@19.3.1 react-dom@19.3.1 zod@4.6.7
```

Fonts are required: `src/styles/fonts.ts` loads them from `public/fonts/`
via `staticFile`. Keep `public/fonts/licenses/` with them.

### 6. Register compositions

Copy `assets/starter/src/Root.tsx` + `src/StyleReel.tsx` (new project), or
merge into the existing `Root.tsx` (existing project):

- `StyleShowcase` — one composition, `style` prop switches all 10 styles.
  `durationSeconds: 0` = selected style's default length. This is the
  composition real videos render from, with your props file.
- `StyleReel` — all 10 demo illustrations in sequence (~42.6s), for
  previewing grammars only. Never render a user's video from it.
- One composition per style ID (`graph`, `minimal`, …) in a
  `Style-Demos` folder — grammar previews with demo content.

Import `./styles/fonts` in `Root.tsx` so fonts load for every composition.

### 7. Preview, check stills, pass the anti-template check

```bash
npm run studio   # http://localhost:3000 — select StyleShowcase, switch `style`

npx remotion still <style> out/check.png --frame=<last frame>
npx remotion render StyleShowcase out/demo.mp4 --props=./props/<style>.json
npm run render -- <style> out/<style>.mp4
```

`--frame` must be `< durationInFrames` (e.g. frame 119 for a 4.0s/30fps
clip). Always eyeball the final-frame still: text on one line, labels
inside the frame, payoff visible.

Then the anti-template check — compare your still against
`docs/style-sheet.jpg` and ask:

- Same background/scenery as the sheet? → change `seed` (and palette).
- Same colours as the sheet when the subject suggests otherwise? →
  change `palette` or set `background`/`foreground`.
- Same subject or words as a demo (dog, planets, pirates, arrow,
  Shibuya, "home.")? → redesign the subject/captions from the brief.
- Could this still be in the sheet without anyone noticing? → it is a
  template copy; go back to step 3.

### 8. Verify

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

- Decide the look from the subject; each style is a grammar with its own
  palette logic — use the variation levers in the catalog entry.
- The subject fills the frame. If a still shows more empty background
  than subject, scale up.
- One idea per shot. Short text, plain words, no slogans/chips on screen
  except where a style's grammar calls for tags (`kurzgesagt`).
- Quiet styles (`minimal`, `dan-koe`, `graph`) stay lowercase/plain where
  their catalog entry says so.
- Two videos in the same style should not be interchangeable: different
  seed, palette, subject, and words — same grammar.

## Adding a new style

Follow [references/adding-a-style.md](references/adding-a-style.md):
component → register ID in `types.ts` → `StyleScene` case → demo
illustration overrides (labelled demo, never a shipping default) →
catalog grammar entry + two example props files → still check.

## Credits

Adapted from
[artemnovitckii/claude-animation-skills](https://github.com/artemnovitckii/claude-animation-skills)
(MIT). Fonts are SIL OFL 1.1 (licenses in
`assets/starter/public/fonts/licenses/`). Style names reference visual
styles only; not affiliated with Kurzgesagt, Dan Koe, Mojang/Microsoft,
Zack D. Films, or low-poly shorts.
