# Pattern Lab split (brief for Code)

From Chat, 2026-12-19. Approved by Bryan ("Option 2 agreed").

## Why

Orbit Lab (v17, 440 KB) has become two labs in one: 10 math zones and 5 space science zones. Space suits number work (telescopes, huge distances, star counts), but it doesn't suit fractals, geometry and nature patterns. Bryan's principle for that work is "math is our description of nature, not nature itself", so it needs an Earth/nature home. Goal: fewer labs to maintain, each with an honest theme, all fast on the iPad.

The decision:
- **Orbit Lab keeps numbers and space**: Flashcard Run, Pattern Nebula, Fuel Depot, Fuel Gauge, Number Ops, Shortcut Station, Observatory, Number Telescope (minus Fractals), the 5 Space Science zones, and later Number Facts and Big Numbers.
- **New Pattern Lab (Felix) takes shapes, fractals and nature patterns**: Shape Forge, Pi Vault, the Fractals tab (Pascal's triangle, chaos game, fractal tree), then the nature patterns.
- **One shared pattern engine** draws the fractals and patterns for both Pattern Lab and a later Everett app, so the fractal code is kept once.

Consolidation is the goal; Pattern Lab is the one new Felix lab. A later candidate to fold into Orbit Lab: Data Lab (pure math). Leave Money Lab and Logic Lab alone.

---

App: Pattern Lab (new, Felix) · whole app
Goal: Felix explores shapes, fractals and patterns, and sees the rules people use to describe them.
Deliverables:
- New folder `pattern-lab/`, a new WGT code from the register, a row in BATON.md and REGISTER.md, a button on Felix's launcher page.
- Move in, unchanged in how they play: Shape Forge, Pi Vault, and the Fractals tab's three parts (Pascal's triangle, chaos game, fractal tree), with their Show Dad cards.
- Theme (Chat's proposal, Bryan may change): a naturalist's field station. A host character, a "Field Notebook" for saved finds (works like the Anomaly Log). Lab Design Sheet tokens.
- His saved progress for Shape Forge, Pi Vault and Fractals carries over (same site, so the saved data can be read and copied once).
- Pattern drawing code goes into a shared module (e.g. `shared/patterns/`) that takes plain settings (angle, length, levels, colours, corners, jump) so another app can use it with a different look.
Content: no new facts this round.
Done when: everything that worked in Orbit Lab works in Pattern Lab at iPad sizes, progress carried over, existing checks for those parts pass in the new place.
Not in this round: nature patterns, Koch snowflake, Sierpinski carpet, 3D solids (next round, after Bryan picks the first set).

---

App: Orbit Lab · Shape Forge, Pi Vault, Number Telescope
Goal: Orbit Lab is numbers and space only, and Number Telescope is easier to find his way around.
Deliverables:
- Remove Shape Forge, Pi Vault and the Fractals tab. Where each was, a small card: "Moved to Pattern Lab" with a button that opens it.
- Keep the π calculator wherever another Orbit Lab zone still uses it (Shape Forge had it; check for other callers).
- Number Telescope tabs grouped into three: **Hunt** (Cadet, Pilot, Commander), **Explore** (Light Board, Spiral), **Collect** (Anomaly Log, Show Dad).
- Light Board: new **Palindrome** button (reads the same both ways: 11, 22 ... 99, 101, 111 ...), stacking as AND like the others, in any hundred up to 999,999.
- Split Orbit Lab's big zones into their own files that load only when the zone opens, the way `number-telescope-data.js` already works. Start with the Space Science zones and Number Telescope.
Content: palindrome check is computed; add it to `tests/check.js`.
Done when: Orbit Lab is smaller than now, opens and plays the same at iPad sizes, every check passes, nothing points at a removed zone.
Not in this round: Number Facts tab and Big Numbers zone (Bryan is still deciding how they look; the facts list is in Claude Docs, "Number facts for Felix").

---

App: Everett's apps · number board (new)
Goal: Everett taps through a light-up number board at his level.
Deliverables:
- The Light Board idea at Everett's rules (touch only, no reading needed, big targets, 400 ms motion, one thing at a time).
- Three levels: **Beginner 1-20, Intermediate 1-200, Advanced 1-2,000** (he already reads and says 116). Bigger boards show one page of numbers at a time with big arrows.
- Chat's proposal for buttons, picture-led: Odd, Even, count by 2s, 5s, 10s, and "my number" (tap one to make it glow and hear it said).
- Placement: Code checks Everett's apps and BATON.md and proposes where it lives (Bryan's preference is fewer apps; a new "Pattern Garden" app could hold this board now and Everett's pattern makers later, using the shared pattern engine).
Content: numbers spoken aloud need voice clips or speech; Code says which is available.
Done when: all three levels work at iPad sizes and a 4-year-old can play without reading.
Not in this round: Everett's pattern makers (spirals, fractals, shapes with sliders and colours); they come after the shared engine exists.
