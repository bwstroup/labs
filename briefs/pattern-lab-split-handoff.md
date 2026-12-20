# Handoff: Pattern Lab split, Orbit Lab clean-up, Everett's Number Lot (Code → Chat)

From Code, 2026-12-20. Built from the approved brief `briefs/pattern-lab-split.md` (Chat, 2026-12-19, "Option 2 agreed").

## Status in one line

**Pattern Lab v1** (new, WGT-145), **Orbit Lab v18** and **Vroom Garage v5** are built, checked and pushed to the branch `claude/jolly-ramanujan-zi6gh0`. They go live on GitHub Pages once that branch is merged. **All batons are free.** Launchers are v8.

## What is built

| App | Part | What the child can do |
|---|---|---|
| **Pattern Lab** (Felix, new) | Home | A naturalist's field station hosted by **Dr. Phyllis Taxis** (field naturalist; her name comes from *phyllotaxis*, the leaf-spiral pattern). Five stations in museum-mat frames with label plates: Shape Forge, Pi Vault, Fractals, Field Notebook, Show Dad. Lab Design Sheet look: warm paper, patina green and copper, square corners, Atkinson Hyperlegible 18 px, IM Fell English title, mosaic-tile rewards. |
| | Shape Forge | Moved in unchanged: name 2-D and 3-D shapes, area, volume, the π calculator, five levels. Word problems are set at the field station (round water tank, sand pile, hay bales). |
| | Pi Vault | Moved in unchanged: learn three digits at a time, recite from memory, five goals up to 100 digits. |
| | Fractals | Moved in unchanged: Pascal's triangle, the chaos game, the fractal tree. Now drawn by the shared pattern engine `shared/patterns/` (plain settings in, picture out), so other Labs can reuse it. |
| | Field Notebook | Like the Anomaly Log: 6 finds in two families (Fractals; Shapes and π) and a closed "next field season" family. Every find is a checked fact (Sierpinski triangle from the chaos game and from Pascal's odd numbers, four corners fill the square, 512 tips at 10 levels, a square is also a rectangle, rhombus, parallelogram and kite, π never ends or repeats). |
| | Show Dad | Save a card from any station; "We looked at it" clears it. |
| | Moving in | On first open it copies, once, his Shape Forge and Pi Vault levels and progress, the calculator switch, sound, his fractal settings and his fractal Show Dad cards from Orbit Lab, and says what it brought over. Pattern Lab's tiles start at 0; Orbit keeps its stars and rank. |
| **Orbit Lab** (Felix) | Star map | Shape Forge and Pi Vault are gone. A small dashed card, "Moved to Pattern Lab", with an **Open Pattern Lab** button stands where each was. The π calculator went too (only Shape Forge used it). |
| | Number Telescope | Tabs grouped **Hunt** (Cadet, Pilot, Commander), **Explore** (Light Board, Spiral, and a "Fractals moved to Pattern Lab" card with its button), **Collect** (Anomaly Log, Show Dad). An old save that was on the Fractals tab opens the Light Board. |
| | Light Board | New **Palindrome** button. Stacks as AND with the others, any hundred up to 999,999. Example: Prime AND Palindrome on 101–200 lights 101, 131, 151, 181, 191. |
| | Smaller | The Number Telescope and the five Space Science zones now load from their own files only when opened. `index.html` is **209 KB, down from 440 KB**. |
| **Vroom Garage** (Everett) | Number Lot (new room, 10th tile) | Every number starts dark on an asphalt parking tile. Picture buttons (no words): **Odd** (dots with one left over), **Even** (dots in pairs), **count by 2s, 5s, 10s** (hops over 2 4 6 / 5 10 15 / 10 20 30) and **My number** (an orange tile with a tap ring). Odd and Even light their numbers in one 400 ms fade. Counting lights one tile at a time and says each number. My number: tap any number, it glows orange and is said. Tapping any number always says it. Tap a lit button again to turn it off. Levels **1–20** (one big page), **1–200** and **1–2,000** (50 a page, big arrows). |

**Placement choice:** the number board went into **Vroom Garage**, not a new app (fewer apps, and Vroom's look is already numbered parking tiles). "Where Is It?" became a single tile so the 10 home tiles leave no hole.

**Voice:** **recorded clips are available, not device speech.** 117 new Kokoro clips (voice af_heart, the same as the rest of Vroom Garage): the 7 instructions ("Tap a button to light up the numbers. Tap a number to hear it.", "Odd numbers.", "Count by twos." ...) and the number parts one to ninety-nine, one hundred to nine hundred, one thousand and two thousand. Any number to 2,000 is said with at most three clips joined (1,234 = "one thousand" + "two hundred" + "thirty-four"), American style without "and". No robot voice anywhere. The clips (1 MB) load only when the room opens.

## Rules these follow

- **Pattern Lab:** Lab Design Sheet (`design/tokens.json`): square frames, two accents (patina, copper), wrong never red, text at least 16 px, targets at least 44 px, mosaic tiles, no looping motion while reading.
- **Orbit Lab:** keeps its own look; nothing changed in the zones that stayed.
- **Number Lot:** Everett's rules: touch only, no reading needed, targets at least 60 px, 400 ms ease-out, one thing moves at a time, nothing red. Numbers follow the Grown-ups voice switch only for instructions; the number voice always plays (it is the content).
- Content in data files: `pattern-lab/field-data.js`, `orbit-lab/number-telescope-data.js`, `vroom-garage/number-lot-voice-script.json`.

## Files

- Brief: `briefs/pattern-lab-split.md` · this handoff: `briefs/pattern-lab-split-handoff.md`
- Pattern Lab: `pattern-lab/index.html` (94 KB), `field-data.js`, `host.js` (Dr. Taxis portrait), `apple-touch-icon.png`, `view.json`, `CHANGELOG.md`, `tests/check.js` (24 checks), `tests/device.js`
- Shared pattern engine: `shared/patterns/patterns.js`, `shared/patterns/README.md`
- Orbit Lab: `orbit-lab/index.html` (209 KB), new `number-telescope.js` (55 KB) and `space-zones.js` (112 KB), `tests/check.js` (57 checks), `tests/device.js`
- Vroom Garage: `vroom-garage/number-lot.js`, `number-lot-voice.json`, `number-lot-voice-script.json`, new `tests/check.js` (12 checks) and `tests/device.js`
- Also changed: `BATON.md`, `REGISTER.md`, `README.md`, `launcher/build_launchers.py` (Pattern Lab button on Felix's page, after Orbit Lab), `felix/index.html`, `everett/index.html`

## What was checked

- **Every number check in the repository: 511 passed, 0 failed** (`tools/check_numbers.js`), including Pattern Lab 24, Orbit Lab 57, Vroom Garage 12. Content checks pass (`tools/check_content.py`).
- Pattern Lab: Pascal's triangle against n-choose-k, chaos game (no dot in the hole, 10,001 dots), the tree (1,023 branches, 512 tips), Shape Forge answers, 200 digits of π against Machin's formula, the six 9s at place 762.
- Orbit Lab: Palindrome against a separate check on every number from 1 to 999,999 (1,998 palindromes); nothing in any file points at a removed zone; index.html under 240 KB.
- Vroom Garage: every number from 1 to 2,000 is said with the right words (checked against a separate number-to-words), every clip decodes and has a sensible length, every set on every page of every level.
- **Played with taps at four iPad sizes** (820 × 1180, 1180 × 820, 1024 × 1366, 1366 × 1024): Pattern Lab (carry-over from an Orbit save, every station), Orbit Lab (full Number Telescope run, Palindrome, tab groups, moved cards and their buttons, all five Space Science zones loading on demand), Number Lot (all three levels, paging, every button). All pass.
- Smoke test of the whole site at iPad size: front page, both launchers and all 22 apps load (local copy).

## Not yet checked

- A real iPad and Safari (only Chromium at iPad sizes). Especially: how the joined number clips sound ("one thousand" + "two hundred" + "thirty-four"), and the Number Lot's counting pace for Everett.
- Sound and voice by ear: the clips were checked by length, not listened to.
- The live site (this session can't reach it, and the branch is not merged yet).
- Dr. Taxis's portrait had its own checklist review but not the independent second-reviewer pass from the character-drawing process. Worth a look by eye.
- Small labels (13–15 px) inside the space zones' pictures (Solar System Tour, Seasons, Stars, Mission Control). They were there before and are unchanged; the iPad test lists them instead of failing.

## Found, not fixed (outside this brief)

- Dino World asks for five pictures that are not in the repository (`img/era-triassic.webp`, `era-jurassic`, `era-cretaceous`, `era-ice`, `dig-site.webp`). The app still opens.

## Decisions Code made (please confirm or change in chat)

1. Pattern Lab's code is **WGT-145**, the next free number in the Systems Binder register. **Add it to the Systems Binder.**
2. Host: Dr. Phyllis Taxis, field naturalist; the notebook is the "Field Notebook".
3. Palindrome counts 1 to 9 as palindromes (a one-digit number reads the same both ways).
4. Number Lot pages hold 50 numbers (5 across in portrait, 10 across in landscape) so every tile is big enough for Everett. 1–2,000 is 40 pages.
5. Number Lot buttons light one set at a time (no AND for Everett).
6. Fractal Show Dad cards in Orbit Lab: until Pattern Lab is opened they show "now live in Pattern Lab"; after that they leave Orbit's pile.

## How to bring it back to Code

Please bring a short list like this, one block per change:

```
App: Pattern Lab / Orbit Lab / Vroom Garage (or another app) · Zone, station or room:
Goal (what the child can do afterwards):
Deliverables (what appears on screen, buttons and sliders by name):
Content (numbers, words, facts to check):
Done when (how we'll know it works):
Not in this round:
```

Code will then: take the baton, build, check every fact, test at iPad sizes, bump the version, add a changelog line, publish and free the baton.

Ideas already parked by the brief: nature patterns, Koch snowflake, Sierpinski carpet and 3-D solids in Pattern Lab; Number Facts and Big Numbers in Orbit Lab; pattern makers for Everett.
