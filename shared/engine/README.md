# Shared study engine

The engine behind the grown-up study apps: Matter and Motion, Code Lab, Life Lab next, and Math Lab later. It draws the home screen, rungs, modules, cards and About screen. Each app keeps only its content, its figures, its models and a small settings file.

- **Version folders.** `v1/` is engine v1. A change that would alter how an existing app looks or works makes a new folder (`v2/`), and apps move over one at a time, each after its own checks pass. An old version moves to `archive/` only when no app uses it. Fixes and additions that change nothing for existing apps go into the current version, with a line in `CHANGELOG.md` and a new release number in `VERSION`.
- **One baton.** The engine has its own row in `BATON.md` ("Shared engine", folder `shared/engine`). Only the holder edits anything here. Code owns every engine change. Chat drafts content, design and plans.
- **No app content here.** Cards, figures, models of one subject and app names live in the app's folder. `python3 tools/check_content.py` enforces this.

## What is in `v1/`

| File | What it does |
|---|---|
| `engine.js` | Shell, card screens, chips, settings, look, saved progress |
| `graph.js` | Graph playground and slider models: controls, live readout, live equation box, dragging |
| `models.js` | Shared maths models, including the general `plot` model and the safe formula reader (`N.compile`) |
| `pad.js` | Apple Pencil pad, with label-the-diagram |
| `tex.js` | Draws equations with KaTeX from `shared/vendor/katex/`, loaded only when a screen needs it |
| `engine.css` | Layout and parts |
| `tokens.css` | The Lab Design Sheet colours, built from `design/tokens.json` by `tools/build_tokens.py`. Never edit by hand. |
| `theme.css` | Maps the sheet's colours onto the engine, and draws the frame: mat, paper, label plate |

## Two ways an app can use it

1. **Older apps (Matter and Motion v3, Code Lab v4).** `index.html` sets `window.MM_APP = {config, topics, store}` and colours its own CSS variables. They draw exactly as they did on engine release 1.1.0. This was checked screen by screen.
2. **Apps with a settings file (from release 1.2.0).** `index.html` sets `window.MM_APP = {settings: "settings.json"}` and loads `engine.css`, `tokens.css` and `theme.css`, then `models.js`, `graph.js`, `pad.js`, `tex.js` and `engine.js`. See `tools/engine-specimen/` for a complete example.

## settings.json

| Field | What it holds |
|---|---|
| `app` | The app's folder name; the first part of every address, e.g. `life-lab` |
| `engine` | The engine version the app was tested with, e.g. `"v1"`. The page refuses to run on a different one. |
| `layout` | `"steps"`: one part of the card per screen, with tabs. On a wide iPad the card's model or figure stays on the left. |
| `blocks` | Block order. Default: `interactive, idea, mechanism, try, mission, threads, reading` |
| `blockNames` | Tab and heading names, e.g. `{"figure": "See", "interactive": "Play"}` |
| `look.accent1`, `look.accent2` | Two colour names from `design/tokens.json`, e.g. `patina` and `copper` |
| `look.titleFont` | `{family, css}`: the app's own title face and, if it needs one, a stylesheet link |
| `look.ground` | Optional own ground colours: `{"mat": {"day": "#…", "dusk": "#…"}, "paper": {…}}` |
| `scripts` | The app's own model and generator files, loaded before the cards draw. Since 1.4.0 each loads as `file.js?v=<version>-<date>` from `window.APP_VERSION`, so phones never run a saved older copy |
| `credits` | A JSON list `[{what, credit, license, url}]`, shown on the About screen |
| `backButton` | `true`: after you tap a chip to another card or module, a "Back to …" button at the top of every screen returns you to where you were, until you use it or go Home (release 1.3.0) |
| `config`, `topics` | Optional; default `content/app.json` and `content/topics/` |
| `root` | Optional path from the app to the top of the site; default `../` |

Progress is saved on the device under `labs:<app>:engine-v1:`. Day, Dusk or "match this device" is chosen on the About screen and kept for every app.

## content/app.json

`title`, `subtitle`, `about` (paragraphs), `levels` (optional names for L1 to L3), `rungs` `[{id, name, modules}]`, an optional `side` column, and `modules`:

| Module field | What it does |
|---|---|
| `title`, `start` | Title and starting level |
| `intro` | One line under the title |
| `cards` | Card ids in order. A module with none shows "Coming in a later stage". |
| `notice` | One fixed line on the module and on each of its cards, e.g. "Education, not medical advice" |
| `elsewhere` | A link-out module: `{app, note, topics: [{id, label}]}`. Its screen lists its topics as chips to the app that owns them. |

## Card blocks (one JSON file per card)

`id`, `module`, `title`, `level` (one of L1, L2, L3), `prereqs` (chips, never locks), then any of these blocks. A card may leave any block out.

| Block | Fields |
|---|---|
| `predict` | `{q, opts, a, why}`: a guess before the model, not scored |
| `interactive` | A tool: `{tool: "graph", model, caption, eqCaption, goal?, …model settings}`, or an app tool registered in `window.MMTools` |
| `figure` | A picture `{src, alt, caption, credit}`, or a still tool like `interactive` |
| `idea` | Two lines |
| `mechanism` | `text`, `equation` or `equations` (each `{tex, caption}` for KaTeX, or the older `{html, caption}` and `{code, caption}`), optional `figure`, optional `after` text |
| `try` | `{q, a}` or a list of them; answers sit behind a reveal |
| `practice` | `{need, bank: [{q, opts, a, why}]}` or `{need, generator}`. A generator may also ask for a number: `{q, answer, tol, unit, why}`. |
| `mission` | `{task, solution?, answer?, pad?}`. For label-the-diagram add `figure: {src, alt, aspect}` and `labels: [{text, x, y}]` (x and y as fractions of the figure). On iPhone the mission shows as text and says it is best done on the iPad. |
| `extend` | `{text, links}` |
| `threads` | Chips `{id, label}` |
| `reading` | `[{cite, note?, url?}]` |

**Rules the checker enforces:**
- Every equation has a plain-words caption.
- Every picture has alt text. Every figure and answer figure has a caption and a credit line.
- The word "taster" never appears.

**Pictures.** Hand-built SVG figures are placed inline, so they can use the theme's colours (`var(--ink)`, `var(--a1)` and so on, each with a plain fallback colour) and follow Day and Dusk.

## Addresses and the address book

Every card has a stable address: `app/module/card`, e.g. `matter-and-motion/M2/m2-derivative`. A chip's `id` can be:
- **An address.** It opens the card, in this app or in another one.
- **A short id.** Older apps use these for their own cards.

`shared/content/index.json` maps every address to its file, or, under `outside`, to an outside link (Math Lab's artifact until it moves in). `python3 tools/build_index.py` rebuilds it; edit only `outside` by hand. A chip whose card has no address yet shows as "coming" and does not link.

## Models

A model is `{init(cfg), controls(cfg), scene(cfg, state), drag(cfg, state, x, y), checks}`.
- **Controls** are sliders (with `scale: "log"` and `unit` if wanted) or choice buttons.
- **`scene`** returns either a graph (`x`, `y`, `curves`, `lines`, `dots`, `area`) or its own picture (`svg` and `viewBox`). It also returns a `readout` and the live equation as `tex`.
- **`checks`** lists known values, each `[what, got, want, tolerance]`. `node tools/check_numbers.js` runs them before publishing.

An app adds its own models to `MMModels.MODELS` in a file named in `settings.scripts`. The general `plot` model needs no code: `{"model": "plot", "f": "a*x^2", "params": [...], "tangent": true, "area": {"from": 0}, "tex": "y = {a}x^2"}`.

## Checks to run after any engine change

```
python3 tools/check_content.py   # content, captions, credits, chips, address book, no app content in the engine
node tools/check_numbers.js      # known values, models, generators, every equation through KaTeX, each app's own tests
node tools/device_test.js        # iPhone and iPad sizes: three taps, no long scrolling, 44px targets, no page errors
```

## Fresh files after an update

Phones keep saved copies of scripts and style sheets for a while. So that an update is seen at once:
- `python3 tools/sync_versions.py` puts `?v=` on every local script and style sheet in an engine app's `index.html`: engine files get the release in `shared/engine/VERSION`, the app's own files get its version and date from `BATON.md`.
- The engine loads `settings.scripts` with the app's version in the address (1.4.0).
- Content files (settings, app.json, cards, the address book) are always fetched with `no-cache`.

Run `sync_versions.py` after every version bump, as the hand-back steps already say.
