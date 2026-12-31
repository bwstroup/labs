# Handoff: Orbit Lab, Number Telescope (Code → Chat)

From Code, 2026-12-19. For Bryan to develop further in Claude chat, then bring back a specific list of goals and deliverables.

## Status in one line

Orbit Lab is **v17 (2026-12-17)**, live on GitHub Pages, **baton free**. Number Telescope is the 10th Math Mission zone (Fuel Gauge was already the 9th), hosted by Pix.

## What is built (all live)

The zone has 8 tabs. Every tab is open from the start (Bryan, 2026-12-16).

| Tab | What Felix does |
|---|---|
| **Cadet** | Rectangle Builder: change the number of rows and find every rectangle a number makes (12, 7, 9, 10, 13, 1); a prime makes only a line. Checklist board 1-20: Pix asks his whiteboard checklist one question at a time (Even? Ends in 0 or 5? In the 3 times table?), each number is stamped in or knocked out. |
| **Pilot** | 10 x 10 board, all lit. Gate buttons (Knock out 1, Even, Ends in 0 or 5, ÷3, ÷7 ... ÷31) fade numbers out one gate at a time. Board 10 wide or 6 wide (Column switch). "Check my set": a fake that gets through is marked, with hints that build up. Any hundred up to 1,000. |
| **Commander** | He builds his own detector from rules (Keep / Knock out + is exactly, divisible by, ends in, digit sum divisible by, divisible by a number from 2 to __). Aims with odometer wheels and × 10 / × 100 / × 1,000 jumps, up to 999,999. Scored on primes caught, fakes let through and checks used (fewer checks is better: room to discover the square-root shortcut). Tap a number: Odometer checks (last digit for 2 and 5, digit sum for 3 and 9, done by him) and Star Clusters (split into prime factors by naming a factor). |
| **Light Board** | The opposite of Pilot: all 100 numbers start dark; buttons light up their set and stack as AND (Prime, Odd, Even, Divisible by 3, 5, 9, Square, Ends in __, Digit sum is __). Any hundred up to 999,999. Felix liked this one. |
| **Spiral** | Ulam prime spiral; a slider winds it from 9 to 40,401 numbers. Tap a square or dot to read it. |
| **Fractals** | Three parts. *Pascal's triangle*: rows slider (to 128), light Odd / Even / divisible or not by 3 or 5; odd numbers make the Sierpinski triangle; tap a number to see the two above it. *Chaos game*: corners (3-8) and jump (30-75%) sliders, "any corner" or "not the same corner twice", jump once or + 100 / 1,000 / 10,000 dots. *Fractal tree*: angle (0-120°) and branch length (40-85%) sliders, levels 1-12. |
| **Anomaly Log** | 8 Primes anomalies to collect (2 the only even prime; 5 the only prime ending in 5; 3 the only prime in the 3 times table; 1 neither prime nor composite; 2 and 3 break the two-column rule; primes don't split; the last digit decides 2 and 5; the spiral's arms are an open mystery). Empty slots give a hint. Other families "still out of range". |
| **Show Dad** | A "Show Dad: save this" button on every board saves a card (with a small picture for fractals) until "We looked at it". |

## Rules this zone follows

- Lit = yellow, anomaly = cyan, never red. Text at least 16 px, buttons at least 44 px.
- **Motion only when Felix presses, drags or slides something**, one thing at a time; no looping animation.
- Discovery stays his: hints build up (first "a fake got through", then "which gate?", only then the answer).
- Words and facts live in `orbit-lab/number-telescope-data.js`; code in `orbit-lab/index.html`; save data in `S.nt` (on the device only). Grown-ups screen has a "Number Telescope" reset line and shows the version.

## Files

- Brief (approved): `briefs/orbit-lab-number-telescope.md`
- Build plan and every change since: `briefs/orbit-lab-number-telescope-phase1-plan.md`
- Content: `orbit-lab/number-telescope-data.js` · App: `orbit-lab/index.html` (430 KB)
- Checks: `orbit-lab/tests/check.js` (56 checks: every fact recomputed, the maths of every board) and `orbit-lab/tests/device.js` (full play-through at four iPad sizes, portrait and landscape)

## Still open from the brief

- **Phase 2 families:** Squares (and cubes), Multiples with Hop Line, Mirror numbers, Fibonacci. Their anomaly facts are already checked and true.
- **Phase 3 games:** Rule Finder, Mystery Rule (both can be built on the Light Board), Orbit Docking (Venn: would need an OR / AND choice on the Light Board), Odd One Out. Paper missions.
- **Concept library:** no primes or factors concept exists yet (a Chat job: e.g. MA.NUM.02).
- Fractal ideas not built: Koch snowflake, Sierpinski carpet.

## Not yet checked

- On a real iPad (only a simulated one): dragging dots in Rectangle Builder, the number keyboard in Commander, slider feel in Fractals.
- The live site from Code (the session can't reach it).
- Whether Felix uses the ranks now that everything is open.

## Decisions Bryan made along the way

1. Everything unlocked from the start (2026-12-16).
2. Range up to 999,999, not 999,999,999.
3. Light Board buttons stack as AND; starter set of buttons; 10 x 10, any hundred.
4. Fractals live as a tab in Number Telescope, not a new zone; Pascal + chaos game + tree.

## New ideas from Everett (to be developed in chat)

Everett's apps follow the rules for the three-year-old: touch only, no reading needed, big targets, 400 ms motion, one thing at a time. Decide in chat whether an idea belongs in Orbit Lab (Felix's app), in one of Everett's apps (Letter Lookout, Vroom Garage, Dino World, the Observatory forward page), or in a new app, and check `BATON.md` for that app's holder.

## How to bring it back to Code

Please bring a short list like this, one block per change:

```
App: Orbit Lab (or another app) · Tab or zone:
Goal (what the child can do afterwards):
Deliverables (what appears on screen, buttons and sliders by name):
Content (numbers, words, facts to check):
Done when (how we'll know it works):
Not in this round:
```

Code will then: take the baton, build, check every fact, test at iPad sizes, bump the version, add a changelog line, publish and free the baton.
