# Handoff: Pattern Lab round 2, nature patterns, snowflake, carpet and solids (Code → Chat)

From Code, 2026-12-20. Built from Bryan's picks in Code on 2026-12-20: all four ideas the brief `briefs/pattern-lab-split.md` had parked (nature patterns, Koch snowflake, Sierpinski carpet, 3-D solids). The Field Notebook's "next field season" family opens with them.

## Status in one line

**Pattern Lab v2** (WGT-146) is built, checked and pushed to the branch `claude/jolly-ramanujan-zi6gh0`. It goes live on GitHub Pages once that branch is merged. **The baton is free.** No other app changed. The launchers changed only where they list Pattern Lab's version.

## What is built

| App | Part | What the child can do |
|---|---|---|
| **Pattern Lab** (Felix) | Nature Patterns (new, station 4) | Two parts. **Seed spiral:** seeds grow out from the middle, each turned a little from the one before. A **Turn between seeds** slider (100° to 160°), **− 0.1°** and **+ 0.1°** buttons, a **Seeds** slider (1 to 600), **+ 1 seed**, and four **Try a turn** buttons: 1/3 turn (120°), 2/5 turn (144°), 3/8 turn (135°), Golden angle (137.5°). The newest seed is copper. It says what the turn is: "exactly 3/8 of a turn, so every 8th seed lands on the same line: 8 straight arms with gaps between", "Not a simple fraction of a turn, so the arms bend into spirals", or the golden angle, which "never lines up into rows, so the seeds spread out with no gaps". **Count the spirals:** three specimens drawn from the same seed rule: a **pine cone** (8 and 13), a **small sunflower head** (21 and 34) and a **big sunflower head** (34 and 55). Pick **Clockwise** or **Counterclockwise spirals**. The spirals going that way are lit, one shade of green then the other, and a copper one marks where to start. He counts round the rim and types the number on the keypad. Tapping a spiral ticks it off (and tapping again unticks it) so he can keep his place. When he has counted both ways, a **Fibonacci strip** (1, 1, 2, 3, 5, 8 … 144) lights his two numbers. |
| | Fractals | Two more parts: **Koch snowflake** (levels 0 to 6) shows the sides, each side's length (27 cm down to 1/27 cm), the whole edge (81, 108, 144, 192, 256 … cm) and the area as a multiple of the first triangle, inside a dashed circle the snowflake never leaves. **Sierpinski carpet** (levels 0 to 5) shows squares left (1, 8, 64, 512 …), holes (1, 9, 73, 585, 4,681) and the part of the square left. |
| | Shape Forge | A fourth tab, **Solid shelf**: 11 solids (cube, rectangular, triangular, pentagonal and hexagonal prisms, triangular and square pyramids, and the Platonic solids: tetrahedron, octahedron, dodecahedron, icosahedron, with the cube), the Platonic ones marked ★. Spin the solid and type its faces, then vertices, then edges. A table collects every solid counted, and its last column, faces + vertices − edges, is always 2. |
| | Field Notebook | The **Nature patterns** family is open. 13 finds now (7 new): *An edge that keeps growing* (Koch, level 4), *Eight left, every time* (carpet, level 3), *Faces + vertices − edges = 2* (5 solids counted), *Only five* (all five Platonic solids), *Spirals in Fibonacci numbers* (both ways on one specimen), *The golden angle leaves no gaps* (300 seeds or more), *A simple turn leaves gaps* (a simple fraction such as 135°, 100 seeds or more). |
| | Rewards | 1 mosaic tile for each spiral family counted, each new solid counted and each find logged. |

**Design choice:** I first planned "tap each spiral to mark it". On the big sunflower the seeds are only about 10 px apart, far under the 44 px touch rule, so instead the app lights the spirals and he counts and types. The tick is only a helper; a slightly wrong tap does no harm.

## Rules these follow

- Lab Design Sheet (`design/tokens.json`): square frames, patina and copper, wrong never red (a wiggle and "Not yet"), text at least 16 px, targets at least 44 px, mosaic tiles, nothing loops while he reads (the solids turn slowly only until he touches them, as before).
- Content in data files: host lines, specimens (seeds and spiral numbers), the Fibonacci list and every find are in `pattern-lab/field-data.js`.
- The maths lives once in the shared pattern engine (`shared/patterns/patterns.js`, now v2): snowflake, carpet, seed positions, simple-fraction test, spiral bands.

## Files

- This handoff: `briefs/pattern-lab-round2-handoff.md`
- Pattern Lab: `pattern-lab/index.html` (119 KB, was 94 KB), `field-data.js`, `CHANGELOG.md`, `tests/check.js` (65 checks, was 24), `tests/device.js`
- Shared pattern engine: `shared/patterns/patterns.js` (17 KB, v2), `shared/patterns/README.md`
- Also changed: `BATON.md` (Pattern Lab v2, free), `REGISTER.md`, `felix/index.html` and `everett/index.html` (version list only)

## What was checked

- **Pattern Lab: 65 checks pass** (`pattern-lab/tests/check.js`). The new ones work every number out a second way, not from the app's own sums:
  - Koch: sides, edge and area **measured from the drawn points** to level 7; area always under 1.6 times the triangle; no point outside the circle.
  - Carpet: holes and the part left **measured from the drawn holes**; holes go 1, 9, 73 (8 times the last, plus 1).
  - Seeds: the golden angle is 360 × (1 − 1/φ); 135° puts 600 seeds on exactly 8 arms; the golden angle puts no two on the same arm; the biggest empty spot is over 3 times wider at 135° than at the golden angle.
  - Specimens: in each counting band every seed's three nearest neighbours include the two families (8 and 13, 21 and 34, 34 and 55), the band holds exactly that many spirals, the numbers are next-door Fibonacci numbers, and "clockwise" is right as drawn on screen.
  - Solids: faces, vertices and edges **counted from each 3-D model** match the table for all 11; F + V − E = 2; each Platonic solid has one face shape, equal edges and the same number of faces at every corner; and only five face-and-corner combinations fit under 360°.
- **Every number check in the repository passes** (`tools/check_numbers.js`: 511 passed, 0 failed) and the content checks pass (`tools/check_content.py`).
- **Played with taps at four iPad sizes** (820 × 1180, 1180 × 820, 1024 × 1366, 1366 × 1024), on top of last round's whole run: Koch to level 4 and carpet to level 3 with their finds; seed spiral at the golden angle and 135°, + 0.1°, + 1 seed; counting the pine cone both ways with one wrong try and a tick; the big sunflower; the five Platonic solids on the shelf; notebook counts (Fractals 5 of 6, Nature 3 of 3). All pass. No errors, no sideways scrolling, every target at least 44 px, no text under 16 px.
- The tests found and I fixed one bug: **+ 0.1°** moved a whole degree.

## Not yet checked

- A real iPad and Safari (only Chromium at iPad sizes).
- Whether 55 spirals on the big sunflower is too many for Felix; it's there as the hard one.
- The live site, until the branch is merged.
- In iPad landscape the spiral picture and the keypad don't fit on one screen, so he scrolls between them (same as Shape Forge's spinning solids).

## Decisions Code made (please confirm or change in chat)

1. Nature Patterns is a new station (4), not a tab in Fractals: it has its own two parts and three specimens. Field Notebook and Show Dad move to stations 5 and 6.
2. Counting is typed, with taps as a helper (see the design choice above).
3. The specimens are drawn from the seed rule, not photos, so no picture credits are needed and every spiral count is exact. The notebook's words say "like 8 and 13 on this pine cone", not "every pine cone".
4. The Koch snowflake starts with 27 cm sides so the edge is a whole number of centimetres up to level 4.
5. The 3-D solids went into Shape Forge as a **Solid shelf** tab, as offered. The old Name it, Area and Volume tabs are unchanged.
6. Felix's launcher card still reads "Shapes, the digits of pi and fractals at a field station". I left it alone; say if you want "… and nature's spirals" added.

## How to bring it back to Code

Please bring a short list like this, one block per change:

```
App: Pattern Lab (or another app) · Zone, station or room:
Goal (what the child can do afterwards):
Deliverables (what appears on screen, buttons and sliders by name):
Content (numbers, words, facts to check):
Done when (how we'll know it works):
Not in this round:
```

Code will then: take the baton, build, check every fact, test at iPad sizes, bump the version, add a changelog line, publish and free the baton.

Ideas still parked: Number Facts and Big Numbers in Orbit Lab; pattern makers for Everett (the shared engine is ready for them); more nature patterns (leaf spirals up a stem, shells, a pineapple's three spiral families).
