# Life Lab: what it needs from the shared engine

Date: 2026-12-05. From: Claude Code. For: Claude chat, to merge with the other Labs' lists into one plan for a shared folder.

This is not a build brief. It lists what Life Lab needs. It splits those needs into parts every study app can share and parts only Life Lab uses. Nothing has been built yet. Matter and Motion has only its look-options page, which is on its own branch.

## In one line

Life Lab needs the same parts as Matter and Motion: the shell, the card, the chips, the slider model, the equation box, the figure frame, the Pencil pad, rewards, themes and the checking tools. Only the biology content, figures and one model formula belong to Life Lab.

## 1. Shared: the shell (how you get around)

- **Home → rung → module → card.** Every card is reachable in three taps from home. Every module opens from any rung.
- **One card per screen.** You move between cards by tapping Back and Next, not by scrolling. This is the main lesson from the Science Ladder.
- **Empty-module screen.** It shows the module title, its starting level and "Coming in a later stage". Life Lab needs this for 11 of its 12 modules in Stage 1.
- **Module notice.** A fixed line set per module in the data, never in code. Life Lab uses it for "Education, not medical advice" on Human anatomy and physiology and on Immunology.
- **Two layouts.** iPhone (portrait, one column) and the large iPad (figure beside text where it fits). Touch targets at least 44px.
- **Grown-ups screen** with the version stamp from `tools/sync_versions.py`.
- **Saved progress** on the device: cards seen, try-its answered, tiles earned.

## 2. Shared: the card

The same order on every card in every study app:

1. Interactive model or figure
2. The idea in two lines
3. Mechanism, with every equation in its own captioned box
4. Try-it, with the answer behind a reveal
5. Apple Pencil mission
6. Threads (chips to other cards)
7. Reading

**Level tag:** each concept gets one tag: L1 orientation, L2 mechanics or L3 rigor and frontier.

The engine draws the card. The card's content lives in a data file.

## 3. Shared: the content format

- **One file per topic**, with a stable ID that never changes, for example `life-lab/B3/diffusion-and-cell-size`.
- **Other apps read the same file.** Stage 0 chose Option A: the Science Ladder links to Life Lab's topic files instead of keeping its own copies. So the format and the addresses must work from another app, not only inside Life Lab.
- **Fields a card needs:** id, module, level, title, figure, idea, mechanism, equations (each with a caption), try-its (question and answer), mission (text and answer figure), threads, prerequisites, reading, credits.

## 4. Shared: chips (links between cards)

- **Prerequisite chips (soft gates).** They link to the card you may need first. They never lock anything.
- **Thread chips.** These are either live or "coming". Life Lab seeds four: diffusion, entropy and energy, feedback, and scaling laws.
- **Link-out chips to another app.** Life Lab needs these from day one: psychology and sociology live in the Science Ladder, and B8 links to the action potential card there. This needs one address scheme across all the Labs: app / module / card.

## 5. Shared: the slider model

- **A general widget:** sliders and a choice list, with live readouts. The model itself is a small formula in the app's data.
- **Number checks are part of the model.** Each model ships its known-value tests, and a shared script runs them before publishing.
  - Life Lab's example: at r = 10 µm, the surface-to-volume ratio is 0.3 per µm. With D = 1000 µm²/s, the 1D diffusion time is 0.05 s.

## 6. Shared: the equation box

- One boxed style with a caption under it.
- **Decision needed:** how to draw the maths (KaTeX, built-in browser maths, or hand-set). It should be decided once, for every app.

## 7. Shared: the figure frame and credits

- An SVG figure in the museum mat-and-label frame, with a caption and credit line.
- **A credits list per app**, plus a Credits screen. Every Wikimedia Commons image records its author, license and credit line. Danielle's art is credited "DS · BWS".

## 8. Shared: the Apple Pencil pad

- A drawing pad that answers to the Pencil (pressure, ignoring the palm). It has a Clear button, and a Check button that shows the answer figure beside or over the drawing.
- **On iPhone:** the mission shows as text, with "Best done on the iPad".
- **Life Lab's extra mode:** "label the diagram". It shows a blank figure, he writes or places the labels, then checks. Physics may only need "draw it", so chat should decide whether this mode goes in the shared engine. Life Lab's view: yes.

## 9. Shared: look, rewards and motion

- Paper theme and Slate dark mode, using the values from `design/tokens.json`. Those values are on an unmerged branch and need merging first.
- **Each app sets only its own parts:** accent pair, title font and ground colours, in a small settings file. The engine reads them.
- Atkinson Hyperlegible, body at least 16px, no dashed borders.
- Mosaic tiles for rewards only. Quiet motion, 240 to 320ms, one thing moving at a time.

## 10. Shared: checking tools (in `tools/`)

1. **Content checker.** It confirms that every card has a figure, a level tag, captioned equations and credits. It also confirms that every chip points at a card that exists or is marked "coming", and every ID is unique.
2. **Number checker.** It runs every model's known-value tests.
3. **Device test.** It opens the app at iPhone and iPad size. It checks that each card fits on one screen without long scrolling, and that every card is within three taps of home.
4. **Version script.** It works with `tools/sync_versions.py`, so each app keeps its own `index.html` stamp.

## Only Life Lab

- The 4 rungs, 12 modules and 91 topics, as data
- The 8 Cell biology (B3) cards
- Hand-built SVGs of the cell and organelles
- The diffusion and cell-size formula
- The biology mission answer figures

## Questions for chat to settle across all the Labs

1. **Folder name and shape.** For example `shared/engine/` for code and `shared/tools/` for the checkers. Should the engine get its own row in `BATON.md` and its own changelog, so only one side edits it at a time?
2. **Chat drafts versus shared files.** A chat artifact is one file and cannot load `../shared/`. Pick one way of working:
   - A small Code step bundles the engine into one file for chat.
   - Or chat drafts content data only, and Code owns all engine changes.
3. **Engine versions.** Do apps always use the newest engine, or does each app name the engine version it was tested with?
4. **Maths drawing:** KaTeX, built-in browser maths, or hand-set.
5. **Where the Science Ladder lives.** It is not in the labs repo, but Option A has it reading Life Lab's topic files, so it needs a home in the repo or a stable link.
6. **Label-the-diagram:** does it go in the shared Pencil pad?
