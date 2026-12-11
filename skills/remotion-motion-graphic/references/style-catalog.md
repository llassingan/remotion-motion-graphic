# Style catalog (grammars, not templates)

Ten style **grammars**, one shared `SceneProps` shape (see
`scene-schema.md`). All are 1080×1920, 30 fps, frame-driven. Durations
are defaults; override with `durationSeconds` (`0` = style default in
`StyleShowcase`).

**How to read each entry — design from the grammar, not the demo:**

1. **Grammar** — the reusable visual/motion rules. This is the style.
2. **Design a new scene** — the variation levers you must set per video
   (palette, seed, subject, words) and how to compose when the presets
   don't cover your topic.
3. **Inputs** — the props that drive the levers, with text limits.
4. **Demo illustration** — one concrete scene that shows the grammar.
   It is labelled demo because it is: never ship its background,
   subject, or words.
5. **Limits / do & don't** — what the starter component cannot vary, so
   you know when to compose a new scene from its primitives instead of
   forcing the demo dressing onto an unrelated topic.

| ID | Name | Default | Demo background* |
|---|---|---|---|
| `graph` | Graph | 4.0s | `#ffffff` (or black if `dark`) |
| `minimal` | Minimalistic | 4.2s | `#000000` (or white if `light`) |
| `dan-koe` | Dan Koe | 4.2s | `#000000` (or white if `light`) |
| `kurzgesagt` | Kurzgesagt | 4.0s | `#0d0930` |
| `map-route` | Map route | 4.6s | `#eef0f1` |
| `breakdown` | Breakdown | 4.6s | `#0b0c0e` |
| `low-poly` | Low poly | 4.0s | `#3a2a1f` |
| `minecraft` | Minecraft | 4.2s | `#86b3f5` |
| `stick-figure` | Stick figure | 4.4s | `#ffe9a8` |
| `zach` | Zach 3D | 4.4s | `#e8b47a` |

\* The demo background of the illustration only — every real video picks
its own via `palette` / `background` / `seed` (see each entry).

## graph — hairline chart, count-up number

Best for: growth stats, follower/revenue counters, "0 to X" reveals.

Draws in over ~0.3–3.0s; the big number counts with the line tip, then a
halo ring and dotted drop line land on the baseline.

**Grammar:** one hairline curve, one big number counting in sync with the
tip, thin grid/axis, plain noun as the only label. Nothing else on
screen. Motion *is* the growth story.

**Design a new scene:** the data is the scene — supply real `values`
(oldest first), `labels` per point, `final` when values are in thousands,
`prefix`/`suffix`/`decimals` for formatting. Pick `palette: light|dark`
or any `background`/`foreground` hex from the subject's mood (light/dark
ink is derived from the hex luminance). The demo's white page is one
choice among many — see `graph-alt.json` (deep-green page, yellow ink).

**Inputs:** `label`, `values` (2+, oldest first), `labels` (optional, one
per value, >12 thins out), `final` (count target; use when `values` are
in thousands and `final` is full), `prefix`, `suffix`, `decimals`,
`dark`, `palette` (`light` | `dark`, overrides `dark`),
`background`/`foreground` (optional hex overrides).

**Demo illustration:** "Followers" 1.2K→100K, Jan–Sep, white page.

**Do & don't:** one number, one line; label is a plain noun ("Monthly
revenue"), not a slogan; no callouts or "83x growth" chips; never invent
data — ask for intermediate points or state the curve is illustrative.

## minimal — hairline steps, one hopping dot

Best for: calm habit/progress/compounding ideas.

Outlined steps rise left→right, a solid dot hops up with squash-and-stretch,
then an orbit + ellipse ring draw around it with a spark burst. Steps dim
at the payoff.

**Grammar:** hairline step outline, one solid dot, lowercase plain
captions (setup → turn), silence otherwise. The hop is the metaphor —
calm, effortful, repeatable.

**Design a new scene:** write your own two lines (each <~30 chars,
lowercase, ending with a full stop), choose `steps` 3–7 from the story
(not the demo's 5), and pick `palette` or any hex `background`/
`foreground` (see `minimal-alt.json`: cream page, 4 steps).

**Inputs:** `lines` (1–2), `steps` (3–7), `light` (black on white),
`palette` (`light` | `dark`, overrides `light`), `background`/
`foreground` (optional hex overrides).

**Demo illustration:** "every step feels small. / until you look back.",
black page, 5 steps.

**Do & don't:** quiet and plain — lowercase, no emojis, no bold, no
exclamation marks. Structure copy as setup → turn.

## dan-koe — one dot becomes a branching tree

Best for: one choice/habit branching into many outcomes.

The tree grows level by level from a root dot, tips light up at the
payoff, a pulse ring leaves the root and sparks drift off the crown.

**Grammar:** hairline branching structure grown from one dot, lowercase
captions, payoff = crown lighting up. The *shape* of chance/choice,
drawn deterministically.

**Design a new scene:** `seed` grows a different tree every video —
pick one that is not the demo's, and tune `depth` (6–10; 9 = 256 tips,
~4s) to the story's weight. Light or dark page and any hex colours via
`palette`/`background`/`foreground` (see `dan-koe-alt.json`: pale-green
page, depth 8, seed 9).

**Inputs:** `lines` (1–2, same taste rules as `minimal`), `depth` (6–10),
`seed` (changes shape, not size), `light`, `palette` (`light` | `dark`,
overrides `light`), `background`/`foreground` (optional hex overrides).

**Demo illustration:** "one choice. / then the next.", black page.

**Do & don't:** same caption taste as `minimal`. Changing only the words
while keeping the demo seed reuses the demo tree silhouette — change it.

## kurzgesagt — flat-vector space explainer

Best for: science/size/scale facts explained in one shot.

**Grammar:** navy-purple gradient sky with purple haze, twinkling stars
+ 4-point sparkles, flat bodies lit from one side (dark crescent on the
left) with a blurred halo, bright rounded Poppins tags, white caption
low in frame, payoff pulse. Bodies drop in one at a time, top to
bottom, each with its tag.

**Design a new scene:** pass `bodies[]` — your own stacked bodies, each
`{label, size, colors[], labelColor?, bands?, rings?}` where `size` is a
relative diameter (bodies are scaled to fit together, each gets a tag;
`bands: true` for gas-giant stripes, `rings: true` for a ringed body).
Pick `palette` (`space` | `violet` | `teal`) and a fresh `seed` for a
new star field. See `kurzgesagt-alt.json`: four invented worlds, violet
sky. Omitting `bodies` selects the DEMO planet stack (below) — that
fallback exists only for the contact sheet.

**Inputs:** `lines` (1–3 captions at 0.15s / 1.3s / payoff), `tag`
(<~18 chars, hero pill at payoff), `palette`, `seed`, `bodies` (above).

**Demo illustration:** the seven planets, to scale, stacked between
Earth and the Moon at apogee (406,700 km), leaving ~18,600 km spare;
hero tag at the payoff.

**Do & don't:** check every number — this style looks authoritative and
a wrong fact is worse here than anywhere; one idea per shot, no
paragraphs on screen; do not copy Kurzgesagt characters/artwork (style
reference only, not affiliated).

## map-route — isometric city, self-drawing route

Best for: "from A to B" journeys, commutes, deliveries.

**Grammar:** 2.5D isometric city (white blocks, parks, river), a
coloured route that draws itself while the camera follows, a bounce-drop
pin, a countdown ETA card, and a destination card. The route line is the
story; the city is a stage that regenerates per seed.

**Design a new scene:** set `seed` for a new city, draw the actual
journey as `routePoints` (`[[x, z], …]` in grid coords, roughly
x −40…32, z −88…24; the pin/card land on the last point), name real
places in `mapLabels` (`[{text, x, z, at?}]`, `at` = seconds the label
appears), and pick `palette` (`light` | `dark` | `sunset`) or a hex
`background`. See `map-route-alt.json`: dark city, different seed,
route, and labels. Omitting `routePoints`/`mapLabels` falls back to the
DEMO route and labels — never ship that fallback.

**Inputs:** `destination` (card holds ~26 chars), `minutes`, `distance`,
`unit` (`km`/`mi`), `accent` (route/dot/ETA colour; pin stays red),
`seed`, `palette`, `background`, `routePoints`, `mapLabels`.

If only minutes or distance is given, estimate the other (walking ~12
min/km, cycling ~4, driving in town ~2) and say so.

## breakdown — exploded layers with leader labels

Best for: "what's inside" teardowns of flat layered objects.

**Grammar:** six flat slabs lift apart one by one on a studio backdrop;
thin leader lines draw to a right-hand numbered label column (01–06, top
to bottom). Order, numbering, and leader lines carry the explanation.

**Design a new scene:** your object decides the six label pairs
(`["Name", "short note"]`, top layer first), `title`/`subtitle`,
`accent`, studio `palette` (`dark` | `light`), and per-slab
`layerColors` (index-aligned, 6 entries; glass/screen keep their look
unless recoloured). See `breakdown-alt.json`: light studio, backpack
labels, wood-tone slabs.

**Inputs:** `title`, `subtitle` (header, shown uppercase),
`breakdownLabels` (exactly 6; names <~16 chars, notes <~22; empty
strings hide a label), `accent`, `palette`, `layerColors`.

**Demo illustration:** a phone (glass → back glass) on the dark studio.

**Limits:** the slabs are phone-proportioned rectangles in the starter.
For a differently-shaped object, keep the explode + leader-line grammar
and adapt `Breakdown.tsx`'s slab geometry — don't force a round object
into phone slabs silently.

**Do & don't:** short plain labels; notes are facts or one dry joke,
never slogans. Keep the right-hand label column — it is the grammar.

## low-poly — PS1 pixel scene

Best for: true, slightly sad/strange short stories.

**Grammar:** the *style* is the delivery — rendered at 360×640 and
scaled 3× (crisp pixels), flat layered polygons, dither overlay, a
pixel-font sign, and bold yellow stroke captions. Scenery is
**procedural**: `seed` regenerates ridge silhouettes, stars, and lamp
position, and `palette` picks sky/ridge/platform colours, so two videos
with different seeds never share a background.

**Design a new scene:** pick `seed` and `palette` (`dusk` | `day` |
`night`) first; then set the scene content: `lines` (2 captions: setup
~0.3s, turn ~2.6s), `sign`/`prev`/`next` (pixel font — letters, digits,
spaces, dots, dashes only; ≤10 chars print large), `snow`, and
explicitly choose `subject` (`dog` | `none`) and `vehicle` (`train` |
`none`). `none`/`none` is a legitimate empty-platform scene (see
`low-poly-alt.json`: day palette, no dog, no train). Omitting
`subject`/`vehicle` now means *none* — the dog/train are demo dressing
you opt into, not defaults.

**Inputs:** `lines`, `sign`, `prev`, `next`, `snow`, `seed`, `palette`,
`subject`, `vehicle` (the last four are optional in Zod; older props
files stay valid).

**Demo illustration:** cream dog waiting on a platform while a train
brakes in and pulls away; timeline: dog waits 0–1.2s, train hides him
1.2–2.67s, revealed 2.67s, head turn 3.45–3.95s (partial reel: start
~2.75s). Reuse only when the story is actually about waiting.

## minecraft — voxel build, block by block

Best for: satisfying build-it-block-by-block visuals.

**Grammar:** an isometric voxel build (~165 blocks) assembles itself
with drop-in bounce in build order, windows/details light up, payoff
word slams in. The pleasure is watching order emerge from chaos.

**Design a new scene:** choose the build from your topic:
`subject: cottage | tower | tree`, sky `palette: day | sunset | night`,
fresh `seed` for a new cloud field, and your own `[build line, payoff]`.
See `minecraft-alt.json`: sunset tower. If the topic needs a different
structure (bridge, rocket…), build it with the same block helpers in
`Minecraft.tsx` (`isoPoint`, block map, build order) as a new preset —
the drop-in grammar stays, the silhouette becomes yours.

**Inputs:** `lines` (`[build line, payoff]`; line 1 <~17 chars drops in
letter by letter ~0.3s, line 2 <~9 chars slams in ~2.7s), `subject`,
`palette`, `seed`.

**Demo illustration:** cottage at day, "block by block / home."

**Do & don't:** one satisfying build with one payoff, not a whole
world; all textures/colours procedural — no Mojang assets, logos, or
characters. Not affiliated with Mojang/Microsoft.

## stick-figure — bright cartoon explainer shot

Best for: playful "why did X…?" explainers.

**Grammar:** big-faced stick characters (round head, simple body,
expressive arm raise) on a bright flat stage, three caption stages
(question part 1 → question part 2 → payoff glow). Character *drawing*
is the style; who they are is casting.

**Design a new scene:** cast from `subject` preset (`pirates` demo |
`duo` no hat/patch | `solo` one character), sky/sea `palette: day |
sunset | night`, fresh `seed` clouds, and your own three lines. See
`stick-figure-alt.json`: `duo` at sunset. Omitting `subject` now gives
the neutral `duo`, not the pirates.

**Inputs:** `lines` = `[question part 1, question part 2, payoff]`,
`subject`, `palette`, `seed`.

**Demo illustration:** two pirates on a ship deck — "why did pirates /
wear eye patches? / to see in the dark."

**Limits:** the stage is the starter's deck/sea and the cast is
preset-driven. For a different setting, reuse the `Stick` primitive and
caption staging and redraw the stage — don't put a kitchen-sink story
on a ship deck just because the demo does.

Note: this is a style demo, not the full script → voiceover →
shot-timing engine from the upstream repo.

## zach — cartoon impact shot

Best for: dramatic "what if" impact tests.

**Grammar:** a cartoon subject faces an incoming projectile in
slow motion (ease-in flight, motion lines), then impact: ripple ring,
debris burst, frame shake, projectile stuck in the target. The
*impact beat* is the style — setup, question, hit, payoff.

**Design a new scene:** `lines` = `[setup, question, payoff]`,
`palette: desert | sunset | night`, fresh `seed` for new mesa
silhouettes (see `zach-alt.json`: night desert). The starter's
props-driven variation is palette + scenery + words.

**Inputs:** `lines`, `palette`, `seed`.

**Demo illustration:** explorer with shield vs flying arrow — "could
ancient armour / stop an arrow? / mostly."

**Limits (honest):** the explorer/arrow silhouette is fixed in
`Zach.tsx`. If your topic's subject/prop differ, keep the impact
grammar (slow-in flight → ripple → shake → stuck payoff, same timings)
and redraw the SVG subject/prop — that is composing in the style,
whereas recolouring the demo explorer for an unrelated topic is
template reuse.

Note: style demo only (2D SVG interpretation), not the upstream
three.js engine. Named after the style of short it imitates; not
affiliated with Zack D. Films.
