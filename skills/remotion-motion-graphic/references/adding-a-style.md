# Adding a style

A style is one component accepting `SceneProps`, registered in four places.
Keep the shared props shape; add a field only if no existing field fits
(see `scene-schema.md`).

## 1. Create the component

`src/styles/MyStyle.tsx`:

```tsx
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT} from './fonts';
import type {SceneProps} from './types';
import {range} from './util';

export const MyStyle: React.FC<SceneProps> = ({lines}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const intro = range(frame, 0, 0.5 * fps);

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <div style={{opacity: intro, fontFamily: FONT.poppins}}>
        {lines[0] ?? 'hello.'}
      </div>
    </AbsoluteFill>
  );
};
```

Rules: everything derived from `frame`; seeded randomness only; text kept
inside 1080×1920 (see `remotion-rules.md`).

## 2. Register the ID

In `src/styles/types.ts`:

- Add `'my-style'` to `STYLE_IDS` (order = `StyleReel` order).
- Add an entry to `STYLE_META`:
  `{name, blurb, duration, background}`.

If the style needs a new prop, also add it to `SceneProps`,
`DEFAULT_SCENE`, and the Zod schema in `src/styles/schema.ts`, plus every
file in `examples/scene-props/`.

## 3. Wire the switch

In `src/styles/StyleScene.tsx`:

```tsx
import {MyStyle} from './MyStyle';
// …
case 'my-style':
  return <MyStyle {...props} />;
```

## 4. Add demo content

- `src/Root.tsx`: add an `OVERRIDES` entry so the per-style composition and
  folder demo show real content:
  `'my-style': {lines: ['…']}`.
- `src/StyleReel.tsx`: same override pattern (the reel reuses the same demo
  content per style).

The per-style `<Composition>` and folder entry are generated from
`STYLE_IDS`, so no other `Root.tsx` change is needed. `StyleShowcase`
duration automatically falls back to `STYLE_META['my-style'].duration`
when `durationSeconds` is `0`.

## 5. Document + example

- `references/style-catalog.md`: add a section (look, best for, inputs,
  taste rules).
- `examples/scene-props/my-style.json`: a complete valid props file
  (copy the closest style's file and edit).

## 6. Verify

```bash
npx tsc --noEmit
npx remotion compositions
npx remotion still my-style out/my-style.png --frame=<last frame>
npx remotion still StyleShowcase out/showcase.png --frame=<last frame> --props=props/my-style.json
npx remotion render my-style out/my-style.mp4
```

Look at the still. Text on one line, subject fills the frame, nothing
clipped, final frame shows the payoff.
