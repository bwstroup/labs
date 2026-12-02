# Bryan's family apps: rules for Claude Code

Read this before changing anything. Bryan is not a programmer. Explain in plain language and lead with the answer.

## Who owns what

- This repository is the one current copy of every app in it. Whatever is on GitHub Pages is the latest. A chat artifact is a working draft until it is synced here.
- Bryan also works on apps in Claude chat. Both sides may work on any app. There is no owner; there is a baton. Only the side holding an app's baton edits it.
- The baton is recorded per app in `BATON.md`: app, holder (Code, Chat or free), version, date. Check it before editing. If Chat holds it, stop and ask Bryan.
- Rule of thumb per change: design and quick visual changes start in chat. Multi-file work, assets, testing and publishing happen here. Every finished change ends up here.
- Home Command Center and Off My Mind hold private family data. Do not put their data in this repository.

## Before you change an app

1. Check `BATON.md` and the app's `CHANGELOG.md`. Take the baton by writing "Code" and today's date.
2. Save the current working version (a commit) before editing.
3. Change only what was asked.

## When Bryan brings an artifact version from chat

1. Compare its version stamp with the repository's. If the repository is newer, merge; never overwrite newer work.
2. Commit it with a note like "artifact version of <date>".
3. Run the checks, bump the stamp, and set the baton to free.

## After you change an app

1. Run the app's playtest or checks if it has them. Report failures plainly.
2. Bump the version stamp shown on the grown-ups screen: version number and date.
3. Add one line to `CHANGELOG.md`: date, "Code", what changed.
4. Commit with a message that says what changed and why.
5. Set the app's baton in `BATON.md` back to free.

## Design: follow the Lab Design Sheet

The design master is Bryan's Lab Design Sheet, kept in Claude chat. Its values are copied to `design/tokens.json` with a version number. If that file is missing or looks out of date, ask Bryan for the current one. Do not invent values.

- **Frame:** museum mat and label. Square corners, a thin ink line, a small label plate under the picture.
- **Color:** patina green, copper and dusk purple on warm paper. At most two accents per screen. No loud primary pairings. Wrong answers are never red.
- **Type:** Atkinson Hyperlegible for reading, 18px body, never under 16px for a child. Each Lab keeps its own title font.
- **Rewards:** small mosaic tiles. No confetti, fireworks or bouncing stars.
- **Motion:** one thing moves at a time. 240 to 320ms, ease-out, no bounce. 400ms and touch-only in apps for the three-year-old. No looping animation while someone reads.
- **Voice:** plain and exact first, then dry. Wordplay only in names and hidden details. No groan-worthy puns. A wrong answer is never the joke.
- Each Lab keeps its own world, crew, title font and two accents. Do not make the Labs look alike.

## Quality rules

- Right first time. If something is unclear, ask before building.
- No ambiguity: every control says what it does.
- Keep content (questions, facts, images, credits) in data files, separate from code.
- Every image needs its credit line. Art by Danielle is credited "DS · BWS" and keeps her signature.
- Apps must work on iPad Safari. Touch targets at least 44px.
- Never delete files without asking. Move them to an `archive/` folder instead.

## When finished

Give Bryan: what changed, what was checked, what was not checked, and the one next step.
