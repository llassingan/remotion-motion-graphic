# remotion-motion-graphic-skills

A Remotion motion-graphic **style system** packaged as an installable agent
skill. Pick one of 10 style *grammars* (palette logic, motif, motion,
caption voice), design a new scene in it — your own background, subject,
and words — preview in Remotion Studio, render MP4. The bundled demo
scenes and contact sheet illustrate each grammar once; they are never
templates to ship. Works with Claude Code, Codex, Cursor,
OpenCode, and 40+ agents that support the
[Agent Skills](https://agentskills.io) format.

![10 styles contact sheet](docs/style-sheet.jpg)

> **Bahasa Indonesia (ringkas):** Repo ini berisi skill Remotion dengan 10
> gaya video yang bisa dipilih (`graph`, `minimal`, `dan-koe`, `kurzgesagt`,
> `map-route`, `breakdown`, `low-poly`, `minecraft`, `stick-figure`, `zach`).
> Install skill-nya, lalu minta agent membuat video — agent akan menyalin
> starter project, merancang scene-nya sendiri dalam grammar gaya yang
> dipilih (bukan meniru scene demo), preview, dan render MP4.
> Semua gaya 1080×1920, 30 fps, frame-driven.

> **Porting:** Isi repo ini di-porting dari
> [artemnovitckii/claude-animation-skills](https://github.com/artemnovitckii/claude-animation-skills/tree/main),
> lalu diadaptasi untuk Remotion.

## Styles

| ID | Look | Best for |
|---|---|---|
| `graph` | Hairline chart, count-up number | growth stats, "0 to X" |
| `minimal` | Hairline steps, one hopping dot | habits, compounding |
| `dan-koe` | One dot becomes a branching tree | choices → outcomes |
| `kurzgesagt` | Flat-vector space, planets to scale | science facts |
| `map-route` | Isometric city, self-drawing route | journeys "A to B" |
| `breakdown` | Exploded layers + leader labels | teardowns |
| `low-poly` | PS1 pixels, yellow captions | short stories |
| `minecraft` | Voxel cottage builds itself | build reveals |
| `stick-figure` | Bright cartoon explainer shot | "why did X…?" |
| `zach` | Cartoon impact shot | "what if" tests |

All styles share one `SceneProps` shape, so switching style never rewires
your video. Details: [`skills/remotion-motion-graphic/references/style-catalog.md`](skills/remotion-motion-graphic/references/style-catalog.md).

## Install the skill

### skills CLI (recommended)

```bash
# from any project — installs into that project only
npx skills add <your-github-username>/remotion-motion-graphic-skills

# one skill, one agent
npx skills add <your-github-username>/remotion-motion-graphic-skills \
  -s remotion-motion-graphic -a opencode

# global (all your projects)
npx skills add <your-github-username>/remotion-motion-graphic-skills -g
```

### Claude Code plugin

```text
/plugin marketplace add <your-github-username>/remotion-motion-graphic-skills
/plugin install remotion-motion-graphic@remotion-motion-graphic-skills
```

### Manual

Copy `skills/remotion-motion-graphic/` into your agent's skill directory
(e.g. `.agents/skills/` in a project, or `~/.config/opencode/skills/`):

```bash
cp -r skills/remotion-motion-graphic .agents/skills/
```

## Use it

With the skill installed, ask your agent e.g.:

```text
Make a Remotion video in the kurzgesagt style: "Could every planet fit
between Earth and the Moon?" — At its farthest, yes.
```

```text
Use the graph style: Followers 1.2K … 100K over Jan–Sep, final 100000.
```

The agent will copy `assets/starter/` into your project, register the
compositions, design the scene from the style's catalog grammar (own
seed/palette/subject/words — example props in `examples/scene-props/`
show field structure and two possible looks, not values to copy),
preview stills, and render. Humans can do the same by hand — see
[`skills/remotion-motion-graphic/SKILL.md`](skills/remotion-motion-graphic/SKILL.md).

## Use the starter without the skill

```bash
cp -r skills/remotion-motion-graphic/assets/starter/* .
npm install
npm run studio          # pick StyleShowcase, switch the `style` prop
npm run render -- graph out/graph.mp4
npm run render -- StyleReel out/style-reel.mp4
```

Requires Node 18+, Remotion 4.0.549, React 19, zod v4 (pinned in the
starter's `package.json`).

## Repo layout

```text
.
├── README.md                      ← you are here
├── LICENSE                        ← MIT (+ font/upstream notes)
├── .claude-plugin/                ← Claude Code marketplace + plugin manifests
├── docs/
│   └── style-sheet.jpg            ← 10-style contact sheet (above)
└── skills/
    └── remotion-motion-graphic/   ← the skill (single source of truth)
        ├── SKILL.md               ← agent instructions
        ├── references/
        │   ├── style-catalog.md       per-style grammars + design checklists
        │   ├── scene-schema.md        SceneProps fields/defaults/durations
        │   ├── remotion-rules.md      frame-driven rules, fonts, checks
        │   └── adding-a-style.md      how to add style #11
        ├── assets/starter/        ← copyable Remotion project (src/styles/*)
        │   └── public/fonts/          OFL fonts + licenses
        └── examples/scene-props/  ← two illustration props JSONs per style (demo + alt)
```

## Publishing this repo to GitHub (maintainer)

```bash
cd remotion-motion-graphic-skills
git init -b main
git add .
git commit -m "Remotion motion graphic styles skill: 10 selectable styles"
gh repo create remotion-motion-graphic-skills --public --source . --push
# or: git remote add origin https://github.com/<you>/remotion-motion-graphic-skills.git && git push -u origin main
```

Then replace every `<your-github-username>` above with your GitHub handle
(in the install commands) and push an update.

## Credits & license

- Code/docs: MIT — see [LICENSE](LICENSE). Please keep the upstream
  attribution below when redistributing.
- Adapted from
  [artemnovitckii/claude-animation-skills](https://github.com/artemnovitckii/claude-animation-skills)
  (MIT): the 8 "quick" styles follow its templates closely; `map-route`,
  `breakdown`, `low-poly`, and `minecraft` are fast 2.5D SVG/CSS
  interpretations (not three.js), and `stick-figure`/`zach` are single-shot
  style demos, not the upstream script→voiceover engines.
- Fonts (Inter, Inter Tight, Poppins, JetBrains Mono, Pixelify Sans) are
  SIL OFL 1.1; licenses in `assets/starter/public/fonts/licenses/`.
- Style names (Kurzgesagt, Dan Koe, Minecraft, Zach D. Films, low-poly
  shorts) refer to visual styles only. Not affiliated with or endorsed by
  those creators/companies.
