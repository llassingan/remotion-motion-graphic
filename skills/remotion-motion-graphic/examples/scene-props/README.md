# Example scene props

One complete, valid props file per style (`<style>.json`, all 28
`SceneProps` fields — the Zod schema requires every field; styles ignore
the ones they don't use).

## Use

Copy into your project, edit the fields your style reads, then:

```bash
npx remotion render StyleShowcase out/demo.mp4 --props=./props/graph.json
npx remotion still StyleShowcase out/check.png --frame=119 --props=./props/graph.json
```

Or paste the JSON into the Studio props panel for `StyleShowcase`.

| File | Style | Edit these fields |
|---|---|---|
| `graph.json` | `graph` | `label`, `values`, `labels`, `final`, `prefix`, `suffix`, `decimals`, `dark` |
| `minimal.json` | `minimal` | `lines` (1–2), `steps`, `light` |
| `dan-koe.json` | `dan-koe` | `lines` (1–2), `depth`, `seed`, `light` |
| `kurzgesagt.json` | `kurzgesagt` | `lines` (1–3), `tag` |
| `map-route.json` | `map-route` | `destination`, `minutes`, `distance`, `unit`, `accent` |
| `breakdown.json` | `breakdown` | `title`, `subtitle`, `breakdownLabels` (6), `accent` |
| `low-poly.json` | `low-poly` | `lines` (2), `sign`, `prev`, `next`, `snow` |
| `minecraft.json` | `minecraft` | `lines` (`[build, payoff]`) |
| `stick-figure.json` | `stick-figure` | `lines` (`[q1, q2, payoff]`) |
| `zach.json` | `zach` | `lines` (`[setup, question, payoff]`) |

Field reference: `../references/scene-schema.md`. Per-style guidance:
`../references/style-catalog.md`.

Note: `durationSeconds: 0` means "use the selected style's default
length". These examples pin each style's default explicitly.
