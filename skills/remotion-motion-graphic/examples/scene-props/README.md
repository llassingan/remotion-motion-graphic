# Example scene props

Two complete, valid props files per style (all 28 required `SceneProps`
fields — the Zod schema requires every field; styles ignore the ones
they don't use; the generic controls in the last table column are
optional):

- `<style>.json` — the **demo illustration**: the look on
  `docs/style-sheet.jpg`. A reference for the grammar, nothing more.
- `<style>-alt.json` — a **second illustration**: same grammar,
  different palette/background, seed, subject, and words. Proof that
  one style does not mean one background — and a design reference for
  how much room the grammar leaves you.

**Both files are illustrations, not starting points.** Copy a file for
its field *structure* only, then replace every value your style reads
with your own design (`SKILL.md` steps 3–4). Shipping an example's
sign/destination/lines/palette unchanged ships someone else's demo.

## Use

```bash
npx remotion render StyleShowcase out/demo.mp4 --props=./props/<your-style>.json
npx remotion still StyleShowcase out/check.png --frame=119 --props=./props/<your-style>.json
```

Or paste the JSON into the Studio props panel for `StyleShowcase`.

| File | Style | Fields your style reads (design these per video) |
|---|---|---|
| `graph.json` / `graph-alt.json` | `graph` | `label`, `values`, `labels`, `final`, `prefix`, `suffix`, `decimals`, `dark`, `palette`, `background`, `foreground` |
| `minimal.json` / `minimal-alt.json` | `minimal` | `lines` (1–2), `steps`, `light`, `palette`, `background`, `foreground` |
| `dan-koe.json` / `dan-koe-alt.json` | `dan-koe` | `lines` (1–2), `depth`, `seed`, `light`, `palette`, `background`, `foreground` |
| `kurzgesagt.json` / `kurzgesagt-alt.json` | `kurzgesagt` | `lines` (1–3), `tag`, `palette`, `seed`, `bodies` (alt file shows generic bodies; base file is the demo planet stack) |
| `map-route.json` / `map-route-alt.json` | `map-route` | `destination`, `minutes`, `distance`, `unit`, `accent`, `seed`, `palette`, `background`, `routePoints`, `mapLabels` |
| `breakdown.json` / `breakdown-alt.json` | `breakdown` | `title`, `subtitle`, `breakdownLabels` (6), `accent`, `palette`, `layerColors` |
| `low-poly.json` / `low-poly-alt.json` | `low-poly` | `lines` (2), `sign`, `prev`, `next`, `snow`, `seed`, `palette`, `subject`, `vehicle` |
| `minecraft.json` / `minecraft-alt.json` | `minecraft` | `lines` (`[build, payoff]`), `subject`, `palette`, `seed` |
| `stick-figure.json` / `stick-figure-alt.json` | `stick-figure` | `lines` (`[q1, q2, payoff]`), `subject`, `palette`, `seed` |
| `zach.json` / `zach-alt.json` | `zach` | `lines` (`[setup, question, payoff]`), `palette`, `seed` |

Field reference: `../../references/scene-schema.md`. Per-style grammar
and design checklists: `../../references/style-catalog.md`.

Note: `durationSeconds: 0` means "use the selected style's default
length". These examples pin each style's default explicitly.
