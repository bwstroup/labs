# Shared pattern engine (PAT-01)

`patterns.js` holds the maths and the drawing of the fractals and patterns once, for every app that shows them.
It knows nothing about any app: no words, no saving, no sound. An app passes plain settings and its own colours.

Used by: Pattern Lab (Felix). Planned: Everett's pattern makers.

| Function | Settings | What it gives back |
|---|---|---|
| `pascal(rows)`, `pascalMod(rows, k)` | rows, divide-by number | the rows (exact, or as remainders) |
| `PASCAL_SETS` | | Odd, Even, divisible or not by 3 and by 5 |
| `drawPascal(canvas, {rows, set, width, colors, numbers})` | `colors`: lit, dark, litText, darkText, font, ground | how many lit, and where each number sits (`pascalAt` turns a tap into a row and place) |
| `corners(n)`, `chaosStep(...)`, `rand(seed)` | corners, jump, rule `any` or `nosame` | one jump of the chaos game |
| `chaosGame({corners, jump, rule, seed})` then `.run(n)` | | the dots so far |
| `drawChaos(canvas, game, {width, colors})` | `colors`: dot, corner, guide, ring, ground | |
| `treeSegs(levels, angle, shrink)` | levels, angle in degrees, shrink 0 to 1 | the branches |
| `drawTree(canvas, {levels, angle, shrink, width, height, colors, thick})` | `colors`: branch, tip, ground | branches and tips |

Checked by `pattern-lab/tests/check.js` (every number in Pascal's triangle, the Sierpinski rule, the chaos game, the tree).
When you change this file, run that check and the device test of every app that uses it.
