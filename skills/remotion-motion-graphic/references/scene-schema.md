# Scene schema (`SceneProps`)

One props shape is shared by all 10 styles (`src/styles/types.ts`, Zod
schema in `src/styles/schema.ts`). A style reads only the fields it needs;
the rest are ignored. Because the Zod schema requires every field, a
`--props` JSON file must include **all 28 fields** — start from
`examples/scene-props/<style>.json` and edit.

## Fields

| Field | Type | Default | Used by |
|---|---|---|---|
| `style` | enum (below) | `graph` | all — selects the scene |
| `lines` | `string[]` | `[]` | minimal, dan-koe, kurzgesagt, low-poly, minecraft, stick-figure, zach, graph (ignored) |
| `durationSeconds` | number | per style | all — `0` = style default, else seconds |
| `label` | string | `Followers` | graph |
| `values` | `number[]` | `[1.2,…,100]` | graph |
| `labels` | `string[]` | `Jan…Sep` | graph |
| `final` | number | `100000` | graph — count target (`<=0` falls back to last value) |
| `prefix` | string | `""` | graph |
| `suffix` | string | `""` | graph |
| `decimals` | number | `0` | graph |
| `dark` | boolean | `false` | graph (white on black) |
| `steps` | number | `5` | minimal (clamped 3–7) |
| `depth` | number | `9` | dan-koe (clamped 6–10) |
| `seed` | number | `5` | dan-koe |
| `light` | boolean | `false` | minimal, dan-koe (black on white) |
| `tag` | string | `They all fit` | kurzgesagt (hero pill) |
| `destination` | string | `Iron Yard Gym` | map-route |
| `minutes` | number | `9` | map-route (ETA countdown) |
| `distance` | number | `2.8` | map-route |
| `unit` | string | `km` | map-route (`km` / `mi`) |
| `accent` | string (hex) | `#2f7cf6` | map-route, breakdown |
| `title` | string | `Phone` | breakdown header |
| `subtitle` | string | `Exploded view` | breakdown header |
| `breakdownLabels` | `[string,string][]` | 6 phone layers | breakdown (top layer first) |
| `sign` | string | `SHIBUYA` | low-poly station sign |
| `prev` | string | `EBISU` | low-poly |
| `next` | string | `HARAJUKU` | low-poly |
| `snow` | boolean | `true` | low-poly (snow after the train) |
| `palette` | string, optional | per style | colour preset (meaning is per-style; see catalog) |
| `subject` | string, optional | per style | subject/build preset (meaning is per-style) |
| `vehicle` | string, optional | `train` | low-poly vehicle (`train` \| `none`) |
| `background` | string, optional | — | hex page colour (flat styles, map-route) |
| `foreground` | string, optional | — | hex ink colour (graph, minimal, dan-koe) |
| `bodies` | array, optional | — | kurzgesagt generic bodies `{label, size, colors[], labelColor?, bands?, rings?}` |
| `routePoints` | array, optional | demo route | map-route `[[x, z], …]` route |
| `mapLabels` | array, optional | demo labels | map-route `[{text, x, z, at?}]` labels |
| `layerColors` | array, optional | — | breakdown per-layer slab colours (6) |

All fields in the second block are optional in the Zod schema: props files
written before they existed (the original 28 fields) remain valid and fall
back to each style's demo defaults. Per-style preset names for `palette`
and `subject` are in `style-catalog.md`. `seed` varies generated scenery
per style: dan-koe tree shape, low-poly ridges/stars/lamp, kurzgesagt
stars, map-route city, minecraft clouds, stick-figure clouds, zach mesas.

## Style IDs

```text
graph | minimal | dan-koe | kurzgesagt | map-route
breakdown | low-poly | minecraft | stick-figure | zach
```

## Duration semantics

- In every per-style composition and in `StyleShowcase`,
  `calculateMetadata` computes
  `durationInFrames = max(1, round(durationSeconds * fps))`.
- `durationSeconds: 0` means "use `STYLE_META[style].duration`". This is
  what makes switching `style` in Studio keep a sensible length.
- A positive `durationSeconds` always wins, even after a style switch.
- `StyleReel` ignores props: it sequences each style at its
  `STYLE_META` duration and totals 1278 frames (42.6s).

## Minimal example (graph)

```json
{
  "style": "graph",
  "lines": [],
  "durationSeconds": 4,
  "label": "Followers",
  "values": [1.2, 2.1, 3.4, 5, 9, 24, 51, 78, 100],
  "labels": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"],
  "final": 100000,
  "prefix": "",
  "suffix": "",
  "decimals": 0,
  "dark": false,
  "steps": 5, "depth": 9, "seed": 5, "light": false,
  "tag": "They all fit",
  "destination": "Iron Yard Gym", "minutes": 9, "distance": 2.8,
  "unit": "km", "accent": "#2f7cf6",
  "title": "Phone", "subtitle": "Exploded view",
  "breakdownLabels": [["Cover glass", "toughened · 0.6 mm"]],
  "sign": "SHIBUYA", "prev": "EBISU", "next": "HARAJUKU", "snow": true
}
```

Prefer the files in `examples/scene-props/` — they are complete and valid.

## Adding a field

1. Add it to `SceneProps` and `DEFAULT_SCENE` in `types.ts`.
2. Add it to the Zod object in `schema.ts`.
3. Use it in the style component(s).
4. Update every file in `examples/scene-props/` (all 28+ fields, all styles).
   Exception: an **optional** generic control (e.g. `palette`) may use
   `.optional()` in the Zod schema — then only the relevant style's example
   needs it, and older props files keep validating. Components must fall
   back to the `DEFAULT_SCENE` value when it is missing.
