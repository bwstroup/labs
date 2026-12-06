# Update for the Matter and Motion Code session

Date: 2026-12-06. From: the Code session that did steps 1 and 2 of Chat's "Study apps: shared engine plan" (Dec 6). For: the Code session that builds Matter and Motion Stage 1 (step 3 of that plan).

## In one line

The engine you built is now engine v1 at `shared/engine/v1/`, with the plan's new parts added. Matter and Motion v3 runs on it unchanged. Step 3 can start, once the branch below is merged and Bryan confirms the look.

## Where the work is

- **Branch:** everything is on `claude/life-lab-stage1-brief-usnvgw` in `bwstroup/labs`. It is **not on main yet**. Bryan decides whether to merge it (by pull request). Start step 3 from main after that merge, or from this branch if Bryan says so. Do not start from an older main: the engine folder has moved.
- **Batons:** Shared engine v3, Matter and Motion v3 and Code Lab v4 are all **free**, dated 2026-12-06. Take Matter and Motion's baton before editing it. Take the Shared engine's baton too for any change inside `shared/`.

## What changed since your last session

1. **Step 1, design tokens.** `design/tokens.json` (Lab Design Sheet v1) and `design/README.md` are merged, with their values unchanged.
2. **Engine moved.** `shared/study/` is now `shared/engine/v1/`, with no code changes in the move. `shared/CHANGELOG.md` and `shared/VERSION` are now `shared/engine/CHANGELOG.md` and `shared/engine/VERSION` (release 1.2.0). The `BATON.md` row "Shared engine" now has folder `shared/engine`. Matter and Motion's `index.html` and `tests/check.js` point at the new path.
3. **Engine release 1.2.0 adds**, all optional:
   - **A settings file:** `window.MM_APP = {settings: "settings.json"}`. It gives the engine version check, two accents and a title font from the design sheet, ground colours, block order and block names.
   - **One part per screen:** `"layout": "steps"` shows one part of the card per screen, with tabs. On a wide iPad the model stays on the left.
   - **The design-sheet look:** `tokens.css`, generated from `design/tokens.json` by `tools/build_tokens.py`, plus `theme.css` for the mat, paper and label plate, and Day / Dusk / match-the-device on the About screen.
   - **KaTeX equations** from `shared/vendor/katex/`: `{tex, caption}` in equation boxes, and `scene.tex` for live equations.
   - **The address book:** `shared/content/index.json`, built by `tools/build_index.py`, with addresses `app/module/card`. Chips to other apps work, and a chip whose card has no address yet shows as "coming".
   - **Link-out modules:** `"elsewhere": {app, note, topics}`. Module notices: `"notice"`.
   - **The general `plot` model:** a formula as data (`N.compile`, safe), sliders, tangent and area.
   - **Models that draw their own picture:** `scene.svg` and `viewBox`. Also log-scale sliders, and number-answer practice from a generator.
   - **Label-the-diagram** on the Pencil pad. **Pictures** with credit lines, and a credits list.
   - **Progress** is saved under `labs:<app>:engine-v1:` for apps with settings.
   - Every field is listed in `shared/engine/README.md`. `tools/engine-specimen/` is a working example of every part.
4. **Older apps are unchanged.** Matter and Motion v3 and Code Lab v4 still use the inline `MM_APP` and draw exactly as on 1.1.0. This was checked on 162 screens at iPhone and iPad size, old engine against new.
5. **Checkers in `tools/`:** run all three after any change.
   - `python3 tools/check_content.py`: card format, captions, credits, chips, the address book being up to date, and no app content inside `shared/engine/`.
   - `node tools/check_numbers.js`: each model's `checks` (`[what, got, want, tolerance]`), every card's model, generators, every TeX equation through KaTeX, and each app's own `tests/check.js`.
   - `node tools/device_test.js [folder]`: iPhone and iPad sizes, every card within three taps, no screen over 1.5 screens tall (enforced only for `"layout": "steps"`), 44px targets, and no page errors.

## Step 3 as Chat's plan sets it (Dec 6 plan wins over the Dec 4 brief)

1. **Look.** Bryan picks from `matter-and-motion/look-options.html` first. Your Dec 5 changelog says Option A (patina and copper) was chosen. Bryan has been asked to confirm that, so ask him if it is still open. Then use design-sheet colours through `settings.json` (`accent1: "patina"`, `accent2: "copper"`) and `tokens.css` + `theme.css`, instead of the candidate colours inlined in `index.html`.
2. **Move Matter and Motion onto the settings file and `"layout": "steps"`.** Today its cards are one long page: up to 3.8 screens on iPhone (`m2-fourier`). The device test reports this as information until the app uses steps; after that it is a failure.
3. **Pilot P1 Mechanics and least action, six cards, starting level L2:** Newton; conservation and Noether; least action; Lagrangian; orbits; oscillators and resonance. The orbit simulator and oscillator models belong in Matter and Motion's own folder (a file in `settings.scripts`), not in the engine.
4. **M1 to M5 become link-out modules to Math Lab** (`"elsewhere"`). Math Lab is the master for all mathematics. Until it moves into the repo, its cards go in `shared/content/index.json` under `outside`, as `{url, title, app}`. Ask Bryan for the artifact links. Until then those chips show as "coming".
5. **The seven M2 Calculus cards** need a decision from Bryan or Chat. The plan makes M2 a link-out, but these cards already exist. Do not delete them (CLAUDE.md: move to `archive/`, and ask first). Their graph models (`wheel-sine`, `secant-limit`, `tangent`, `area`, `taylor-sin`, `fourier-square`, `bent-path`) still sit in the engine's `models.js`. If they retire, removing them is an engine change, made under the engine's baton, with Code Lab's checks rerun.
6. **Every other module** shows the empty-module screen.
7. **Number checks before publishing**, as model `checks`:
   - 1 kg on a spring of k = 4π² N/m has a period of 1 s.
   - A 1 m pendulum at g = 9.81 m/s² has a small-angle period of about 2.006 s.
   - A circular orbit at 1 AU around the Sun has a speed of about 29.8 km/s.
8. **When finished:** bump the version, add a changelog line, run `python3 tools/build_index.py` and `python3 tools/sync_versions.py`, set the baton free, and give Bryan a plain iPhone and iPad test list.

## Good to know

- **Engine changes** need the "Shared engine" baton. Never copy the engine into the app. A change that would alter how an existing app looks makes `shared/engine/v2/`.
- **The device test** caught a real bug in label dragging; it is fixed in 1.2.0. Run it before telling Bryan anything works.
- **Code Lab** has about 75 touch targets under 44px inside its own labs (folder rows and similar). They were there before today and are not in step 3; they're reported so Bryan can schedule them.
- **Life Lab** has no baton row yet. It is step 4, after Matter and Motion, on the same engine v1.
- Never use the word "taster".
