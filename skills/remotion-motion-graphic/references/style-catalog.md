# Style catalog

Ten styles, one shared `SceneProps` shape (see `scene-schema.md`). All are
1080×1920, 30 fps, frame-driven. Durations are defaults; override with
`durationSeconds` (`0` = style default in `StyleShowcase`).

| ID | Name | Default | Background |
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

## graph — hairline chart, count-up number

Best for: growth stats, follower/revenue counters, "0 to X" reveals.

Draws in over ~0.3–3.0s; the big number counts with the line tip, then a
halo ring and dotted drop line land on the baseline.

Inputs: `label`, `values` (2+, oldest first), `labels` (optional, one per
value, >12 thins out), `final` (count target; use when `values` are in
thousands and `final` is full), `prefix`, `suffix`, `decimals`, `dark`,
`palette` (`light` | `dark`, overrides `dark`), `background`/`foreground`
(optional hex overrides for any background colour).

Taste rules:
- One number, one line. Label is a plain noun ("Followers", "Monthly
  revenue"), not a slogan.
- No callouts, no "83x growth" chips, no marketing words on the graphic.
- Never invent data. If only start/end are given, ask for the points in
  between or state that the curve is illustrative.

## minimal — hairline steps, one hopping dot

Best for: calm habit/progress/compounding ideas.

Outlined steps rise left→right, a solid dot hops up with squash-and-stretch,
then an orbit + ellipse ring draw around it with a spark burst. Steps dim
at the payoff.

Inputs: `lines` (1–2, each <~30 chars, lowercase, ending with a full stop),
`steps` (3–7), `light` (black on white), `palette` (`light` | `dark`,
overrides `light`), `background`/`foreground` (optional hex overrides).

Taste: quiet and plain. Lowercase, no emojis, no bold, no exclamation marks.
Structure copy as setup → turn ("every step feels small." / "until you look
back.").

## dan-koe — one dot becomes a branching tree

Best for: one choice/habit branching into many outcomes.

Inputs: `lines` (1–2, same taste rules as `minimal`), `depth` (6–10; 9 =
256 tips, ~4s), `seed` (changes shape, not size), `light`, `palette`
(`light` | `dark`, overrides `light`), `background`/`foreground` (optional
hex overrides).

The tree grows level by level from a root dot, tips light up at the payoff,
a pulse ring leaves the root and sparks drift off the crown.

## kurzgesagt — flat-vector space explainer

Best for: science/size/scale facts explained in one shot.

Built-in demo scene (when `bodies` is omitted): the seven planets, to
scale, stacked between Earth and the Moon at apogee (406,700 km), leaving
~18,600 km spare. Planets drop in one at a time with bright label tags; a
hero tag pops at the payoff.

Inputs: `lines` (1–3 captions at 0.15s / 1.3s / payoff), `tag` (<~18 chars),
`palette` (`space` default | `violet` | `teal`), `seed` (star field), and
optionally `bodies` — your own stacked bodies, each
`{label, size, colors[], labelColor?, bands?, rings?}` (`size` = relative
diameter; bodies are scaled to fit together and each gets a label tag).
With `bodies` set, the Earth/Moon/gap demo dressing is hidden.

Taste rules:
- Check every number. This style looks authoritative; a wrong fact is
  worse here than anywhere.
- One idea per shot. No paragraphs on screen.
- Do not copy Kurzgesagt characters/artwork; this is a style reference only,
  not affiliated with them.
- Visual grammar for new scenes: navy-purple gradient, purple haze,
  twinkling stars + 4-point sparkles, flat bodies lit from one side (dark
  crescent on the left), blurred halo, bright rounded Poppins tags, white
  caption low in frame, payoff pulse.

## map-route — isometric city, self-drawing route

Best for: "from A to B" journeys, commutes, deliveries.

2.5D SVG scene: white city blocks, parks, river, a coloured route that
draws itself while the camera follows, a bounce-drop pin, a countdown ETA
card, and a destination card.

Inputs: `destination` (card holds ~26 chars), `minutes`, `distance`,
`unit` (`km`/`mi`), `accent` (route/dot/ETA colour; pin stays red),
`seed` (city layout; demo uses 7), `palette` (`light` default | `dark` |
`sunset`), `background` (optional hex page colour), `routePoints`
(optional `[[x, z], …]` route in grid coords; destination pin/card move to
the last point), `mapLabels` (optional `[{text, x, z, at?}]` street labels;
demo labels are the default).

If only minutes or distance is given, estimate the other (walking ~12
min/km, cycling ~4, driving in town ~2) and say so.

## breakdown — exploded layers with leader labels

Best for: "what's inside" teardowns of flat layered objects (phone default).

CSS-3D layered phone on a dark studio backdrop: glass, screen, frame,
board, battery, back lift apart one by one; thin leader lines draw to a
right-hand numbered label column (01–06, top to bottom).

Inputs: `title`, `subtitle` (header, shown uppercase), `breakdownLabels`
(exactly the 6 layers, top first, each `["Name", "short note"]`; names
<~16 chars, notes <~22; empty strings hide a label), `accent`, `palette`
(`dark` default studio | `light` studio), `layerColors` (optional per-layer
slab colours, index-aligned with the 6 layers; glass/screen keep their
look unless recoloured).

Taste: short plain labels. Notes are facts or one dry joke, never slogans.
Keep the dark backdrop and right-hand label column.

## low-poly — PS1 pixel scene

Best for: true, slightly sad/strange short stories.

The *style* is the delivery, not one scene: rendered at 360×640 and scaled
3× (crisp pixels), flat layered polygons, dither overlay, a pixel-font sign,
and bold yellow stroke captions. The backdrop is **procedural**: `seed`
regenerates the ridge silhouettes, stars, and lamp position, and `palette`
picks the sky/ridge/platform colours — so two videos with different seeds
never share a background.

Inputs: `lines` (2 captions: setup ~0.3s, turn ~2.6s; lowercase, no full
stops), `sign`, `prev`, `next` (sign; pixel font — letters, digits, spaces,
dots, dashes only; ≤10 chars print large), `snow` (snow after the turn),
`seed` (background variation; also used by `dan-koe`), `palette`
(`dusk` default | `day` | `night`; unknown values fall back to `dusk`),
`subject` (`dog` default | `none`), `vehicle` (`train` default | `none`).
`palette`/`subject`/`vehicle` are optional — older props files without them
stay valid and get the demo defaults.

Demo variant: `palette: "dusk"`, `subject: "dog"`, `vehicle: "train"`,
`snow: true` is the cream dog waiting on a platform while a train brakes in
and pulls away (as on the style sheet). For a fresh scene, change `seed` /
`palette` and set `subject`/`vehicle` to `"none"` as needed — do not reuse
the Shibuya dog unless the story is about waiting.

Timeline (demo variant): dog waits 0–1.2s, train hides him 1.2–2.67s,
revealed 2.67s, head turn 3.45–3.95s. For a partial reel, start around 2.75s.

## minecraft — voxel cottage build

Best for: satisfying build-it-block-by-block visuals.

A build (~165 blocks) builds itself with drop-in bounce, chimney/smoke on
the cottage, windows light up warm, and the payoff word slams in.

Inputs: `lines` (`[build line, payoff]`; line 1 <~17 chars drops in letter
by letter ~0.3s, line 2 <~9 chars slams in ~2.7s), `subject` (build preset:
`cottage` default demo | `tower` | `tree`), `palette` (`day` default |
`sunset` | `night` sky/hills), `seed` (cloud field).

Taste: one satisfying build with one payoff, not a whole world. All
textures/colours are procedural; do not use Mojang assets, logos, or
characters. Not affiliated with Mojang/Microsoft.

## stick-figure — bright cartoon explainer shot

Best for: playful "why did X…?" explainers.

Demo scene (pirate eye-patch payoff): two big-faced stick characters on a
ship deck, three caption stages. The character drawing is the reusable
style; cast/sky vary by props.

Inputs: `lines` = `[question part 1, question part 2, payoff]`, `subject`
(character preset: `pirates` default demo | `duo` (no hat/patch) | `solo`
(one character)), `palette` (`day` default | `sunset` | `night` sea/sky),
`seed` (cloud field).

Note: this is a style demo, not the full script → voiceover → shot-timing
engine from the upstream repo.

## zach — cartoon impact shot

Best for: dramatic "what if" impact tests.

Demo scene (arrow vs armour): a cartoon explorer faces a flying arrow;
slow-motion flight, impact ripple, shake, and a stuck arrow. Palette and
mesa silhouettes vary; the impact motion grammar is the reusable style.

Inputs: `lines` = `[setup, question, payoff]`, `palette` (`desert` default
| `sunset` | `night`), `seed` (mesa silhouettes).

Note: style demo only (2D SVG interpretation), not the upstream three.js
engine. Named after the style of short it imitates; not affiliated with
Zack D. Films.
