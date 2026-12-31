# Setup, phase 1: build brief

Date: 2026-12-30. From: Claude chat. Approved by Bryan the same day ("Start build"). App number: **not given yet**. Numbers are Bryan's to give; when he does, add it to `BATON.md`, add `setup/view.json`, and rename this file to match.

**Learner:** Bryan, a competent novice at DIY. Phone in the garage, iPad for study.
**I can:** pick and size a fastener for a real job, and spot which setup principle a job breaks.

## What was asked for

1. A new app in `setup/`, on shared engine v1, set up the way `life-lab/` is. The engine is not edited.
2. `finder.js`, the fastener finder, and `content/fasteners.json`, which holds every size, load and rule with its source. No numbers in `finder.js`.
3. Two cards: `f1-finder` and `s1-setup`, the second built on Bryan's seven principles.
4. The home screen opens the finder in one tap, and `setup/#/c/f1-finder` opens it directly.
5. Links to Engineering Lab lessons `me4` and `s11`.

## Finder rules

- Safety is the first question. A stop shows no fastener and no size.
- Screw length = top piece + layers between + depth in the base. Depth is the larger of 7 shank diameters and 2 top-piece thicknesses.
- Show the size that works and offer one size up.
- Show planning loads, never breaking loads, and name the safety factor.
- No source, no number: say "not checked".
- What Bryan owns is a tick list on his device. No inventory in this repository.

## Must hold

- Shelf: ¾ in board over ½ in drywall into a stud gives at least a #8 and 2¾ in, with the sum shown.
- Coat hooks on ½ in drywall, no stud: a toggle, 60 lb or less each.
- TV mount and deck ledger: stop.
- Treated lumber: hot-dip galvanized, stainless, or a coating whose box names treated lumber.
- Garage bench leg: bolt and lock nut.

These are in `setup/tests/check.js`.

## Decided while building

- The one-tap button is added by `setup/finder.js` to Setup's own home screen, so the engine stayed as it is.
- Lag screws in softwood get 11 shank diameters of depth, and 7 in hardwood, because the Wood Handbook says so.
- Wood screws show "load: not checked". The Handbook gives test loads and no safe working number.
- Block uses the maker's figures for lightweight block, the weaker kind.
- One safety line was added to principle 2 on the bench: gloves come off near a spinning bit (Massachusetts Department of Labor Standards). It sits outside Bryan's quoted words.

## Later phases, not started

Lessons 3 to 5 (drill control, holes, length and girth) with timed revisits; lessons 6 to 8 (walls, bolts, concrete and metal); then maybe saws and measuring, which need their own safety lesson first.
