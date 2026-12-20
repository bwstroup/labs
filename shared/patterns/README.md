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
| `kochPoints(level)`, `kochStats(level, side)` | level 0 is a triangle with sides 1 | the snowflake's edge points; sides, side length, whole edge, area as a multiple of the triangle |
| `drawKoch(canvas, {level, width, colors})` | `colors`: fill, edge, ring, ground | the snowflake inside a dashed circle round the first triangle |
| `carpetHoles(level)`, `carpetStats(level)` | | the holes in a unit square; squares left, holes, part left |
| `drawCarpet(canvas, {level, width, colors})` | `colors`: fill, hole, ground | |
| `GOLDEN_ANGLE`, `seeds(n, turn)`, `turnFraction(turn, maxQ)` | turn in degrees | seed positions (Vogel's model, y up); the fraction of a turn if it is a simple one |
| `spiralBand(n, turn, a, b)` | the two spiral families | the first seed of the band where both families are seen, and which way each turns |
| `drawSeeds(canvas, {n, turn, width, colors, color(k), size, fill, before(g, pts)})`, `seedAt(geo, x, y, from)` | `colors`: seed, ground | seed positions on the canvas; which seed a tap hits |

Version 2 (2026-12-20) added the Koch snowflake, the Sierpinski carpet and seed spirals.

Checked by `pattern-lab/tests/check.js` (every number in Pascal's triangle, the Sierpinski rule, the chaos game, the tree, the snowflake, the carpet and the seed spirals).
When you change this file, run that check and the device test of every app that uses it.
