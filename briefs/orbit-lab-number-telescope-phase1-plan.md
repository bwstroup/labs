# Number Telescope, Phase 1: build plan

Code, 2026-12-15. Builds Phase 1 of `orbit-lab-number-telescope.md` inside `orbit-lab/index.html` (v13 → v14).

## Decisions from "Left to the builder"

| Question | Decision | Why |
|---|---|---|
| Name | Keep **Number Telescope** | The Observatory is about the night sky; this one aims at numbers. No word is shared, and the cards look different. |
| Host | **Pix (PX-314)**, the station robot | Pix runs checklists and keeps logs, which is what the sieve and the Anomaly Log are. Pix only hosted Pi Vault. Lines are plain, no beep-boop puns in teaching lines. |
| Colours | Card: pale star yellow `#FFE27A` with a cyan ring. On the board, two accents only: **yellow = lit (still in the set)**, **cyan = anomaly**. Knocked-out numbers dim to the panel colour. Nothing is ever red. | Orbit Lab's own palette; yellow already means "star" in the app. |
| Orb art | The plain orb (`moon`), no doodle | A lit-board doodle on the map would show the answer before he finds it. |
| Concept library | **Not in Phase 1.** No prime or factor concept exists in `shared/concepts/ma`. | Writing a new concept (for example MA.NUM.02 primes and factors) is library work for Chat. Proposed as a next step. |
| Level dial | Hidden in this zone. The zone has its own tabs: Cadet, Pilot, Commander, Spiral, Log, Show Dad. | Ranks are earned in order; a free 4-to-6★ dial would skip them. Same approach as Planet Files hiding the dial. |
| Save state | `S.nt` (shape below) | Inside `S` as the brief asks. |
| Grown-ups reset | New line "Number Telescope", off by default | It is long-term progress, like the Fact Trainer. |
| Content | Anomaly facts, lesson numbers and Pix's lines in `orbit-lab/number-telescope-data.js`, separate from code | Repo rule: content in data files. Loaded with a plain script tag, so no extra failure path. |
| Window shape | Every telescope window is a hundred-chart: 100k+1 to 100k+100 (1-100, 101-200, ...). The last window stops at 999,999,999. | Matches the paper hundred chart he knows; "ends in 0" and "ends in 5" are whole columns. |
| Big numbers on the board | Cells show only the digits that change; the Odometer above shows the full number. | 9-digit numbers do not fit a 10-wide board at a readable size (16 px minimum). |

### Gate parts, scoring and unlocks

- **Pilot gates** (ready-made, sieve style: a gate knocks out the multiples of its number, but never the number itself): Knock out 1, Even, Ends in 0 or 5, ÷3, ÷7, ÷11, ÷13, and for windows past 100: ÷17, ÷19, ÷23, ÷29, ÷31. Gates run in the order he turns them on (numbered badges); the readout shows how many each gate knocked out, so order changes the counts but not the result.
- **Commander parts** (he builds every rule; first rule that matches decides; a number no rule catches stays lit):
  `Keep` or `Knock out` + one of: `is exactly __`, `divisible by __`, `ends in __`, `digit sum is a multiple of __`, `divisible by any number from 2 to __` (the sweep, up to 99,999).
- **Scoring (Commander):** members caught out of members in the window, fakes let through, and **checks used** (one per rule tested per number; a sweep counts each division). Perfect = every member lit and no fakes. Best (fewest checks) is kept per window size, so a too-long sweep works but scores worse: that is where he can find that stopping at the square root is enough. The app never says "square root".
- **Unlocks:** Cadet is open. Pilot opens after the Cadet sieve (1-20). Other hundreds open in Pilot after he clears 1-100. Commander opens after 3 Pilot clears. Primes count as cleared, and the **Prime Spiral** opens, after one perfect Commander fire on a window above 100.
- **Stars:** Rectangle lesson 2, sieve 3, Pilot clear 2, Commander perfect 3, each anomaly claimed 1.

## What gets built

1. **Lit board** (shared by every rank): grid that fills its panel width (and height in landscape), 10 or 6 wide. Gates fade knocked-out numbers one gate at a time (280 ms, ease-out). Readout: rules in order, set listing (or count when over 30), member count.
2. **Cadet**
   - *Rectangle Builder*: N dots; he sets the number of rows (drag the handle or press − / +) and the dots reflow. Whole rectangles are recorded (1 × 12, 2 × 6, 3 × 4). He says when he has them all, then sorts the number: prime (only a line) or not. Numbers: 12, 7, 9, 10, 13, 1. Anomaly: 1 is a single dot.
   - *Whiteboard sieve 1-20*: count up from 1; Pix asks his checklist one question at a time (Even? Ends in 0 or 5? In the 3 times table?), he answers, the number is stamped in or knocked out. 2, 3 and 5 turn up as anomalies naturally.
3. **Pilot**: gate buttons, Column switch (10 wide / 6 wide), aim at other hundreds, "Check my set". A fake that gets through is marked; hints fade: first "a fake got through", then "which gate would catch 49?", only then the missing gate. Anomaly in 6 wide: 2 and 3.
4. **Commander**: detector builder, Odometer aim (one wheel per digit, ▲ ▼, zoom × 10, × 1,000, × 1,000,000, Random), Fire, score. Tap a number for a closer look: **Odometer checks** (last digit for 2 and 5, digit sum for 3 and 9, which he does himself) and **Star Clusters** (he names a factor to split by; primes do not split).
5. **Prime Spiral**: canvas, 1 at the centre; a slider sets how far out it winds (the only motion). Tap a dot to read its number. Anomaly appears once 1,000+ numbers show.
6. **Anomaly Log**: Primes family, 8 slots, empty ones show a hint of where to look. One line says other families are still out of range.
7. **Show Dad**: a button on every board saves a card (window, gates or detector, lit count, a small board picture, a reason he picks). The Show Dad tab lists cards; "We looked at it" removes one.

### Primes anomalies (8 slots)

2 is the only even prime · 5 is the only prime ending in 5 · 3 is the only prime in the 3 times table · 1 is neither prime nor composite · 2 and 3 break the two-column rule · primes don't split · the last digit decides 2 and 5 alone · the spiral's arms are an open mystery.

## `S.nt` shape

```
{ v:1, tab, rect:bool, sieve:bool,
  pilot:{ clears:[window starts], aim, cols:10|6, gates:[ids] },
  cmd:{ aim, rules:[{act,part,n}], fires, best:{digits:checks}, perfect:[window starts] },
  spiral:bool, spiralN, log:{anomalyId:'YYYY-MM-DD'}, dad:[{d, why, kind, start, cols, lit:[...], rules:'text', n}] }
```

## Checks

- `orbit-lab/tests/check.js` (picked up by `tools/check_numbers.js`): every anomaly fact recomputed by brute force (to 10,000,000 for the prime facts, to 200 for the 6-column fact), prime test against a sieve up to 2,000,000 and at spot values near 999,999,999, the Pilot and Commander engines on sample windows, and the data file well formed.
- `orbit-lab/tests/device.js`: iPad portrait (820 × 1180, 1024 × 1366) and landscape (1180 × 820, 1366 × 1024): every tab opens with no errors, the board fills its box, no target under 44 px, no text under 16 px, timing of a Commander fire at 999,999,9xx and of the spiral at full size.
- Report index.html size before and after.

## Not in Phase 1

Squares, Multiples, Mirror numbers, Fibonacci, Hop Line, the games, paper missions (Phase 2 and 3). Their anomaly facts are still checked now, as asked.

## Changes after Bryan's feedback (2026-12-16, v15)

- **Everything is unlocked from the start.** Ranks still record progress (the map badge), but no tab is locked and Pilot can aim at any hundred to 1,000 straight away.
- **Range cut to 999,999** (was 999,999,999). Odometer has 6 wheels; jumps are × 10, × 100, × 1,000; the sweep part goes up to 9,999.
- **New Light Board tab**, the opposite of the gate boards: every number starts dark; buttons light up their set. Buttons stack as AND (Prime, then Odd lights only the odd primes). Buttons: Prime, Odd, Even, Divisible by 3, 5, 9, Square, Ends in (digit), Digit sum is (1 to 54). 10 x 10 board, aimable at any hundred up to 999,999. When Prime plus a "never prime" button leaves one number lit (2, 3 or 5), it shows as an anomaly. Not in the original brief; the closest planned items were the Phase 3 games Rule Finder and Mystery Rule, which can be built on this board.

## Fractals tab (2026-12-17, v16)

Bryan asked for fractals after Felix enjoyed the Light Board and the Spiral (the Sierpinski triangle; the TI calculator program). New Fractals tab, two parts:
- **Pascal's triangle**: rows slider (1 to 128) and − / + row; pick one set to light (Odd, Even, divisible or not divisible by 3, by 5). Odd lit gives the Sierpinski triangle. With 16 rows or fewer the numbers show, and tapping one shows the two numbers above it that add up to it.
- **Chaos game**: corners slider (3 to 8), jump slider (30% to 75% of the way), corner rule (any corner, or not the same corner twice), Jump once (shows the jump as a dashed line), + 100 / 1,000 / 10,000 dots, Clear. 3 corners at 50% gives the Sierpinski triangle; 4 corners at 50% just fills the square, until he picks "not the same corner twice".
- Show Dad cards now carry a small picture of the fractal.
- **Fractal tree** (2026-12-17, v17): third part of the Fractals tab. Sliders for branch angle (0° to 120°) and how long each new branch is (40% to 85% of the one before), plus − / + level (1 to 12). The readout counts branches and tips (tips double each level).
