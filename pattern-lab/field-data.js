/* Pattern Lab words and finds. Code lives in index.html; every sentence the app says lives here.
   Checked by tests/check.js: every find has an id, title, fact, where and family; every fact is recomputed there. */
window.PL_DATA = {
  host: {
    name: 'Dr. Phyllis Taxis',
    role: 'Field naturalist',
    bio: 'Runs the field station. Measures everything twice, then draws it in her notebook. Her name is a pattern too: phyllotaxis is the way leaves are arranged round a stem.',
    cheer: ['Noted.', 'That checks out.', 'Exactly right.', 'Measured and confirmed.', 'Good eye.', 'Clean work.'],
    hint: ['Look at the sides and corners again.', 'Measure twice, answer once.', 'Go one step at a time.'],
    enc: ['Not yet. Look again.', 'Close. Check it once more.', 'Field notes get corrected all the time. Try again.'],
    greet: ['Welcome to the field station, Felix. Pick a station.', 'Morning, Felix. Where shall we measure today?', 'The notebook is open. Choose a station.'],
    pascal: 'Pascal\'s triangle: every number is the two numbers above it added together. Light up the odd ones, then add rows. What shape appears?',
    chaos: 'The chaos game. Start in the middle. Each jump picks a corner at random and goes part of the way there, leaving a dot. Press Jump once to watch one jump.',
    tree: 'A fractal tree. The trunk splits into two branches, and every branch splits the same way. Slide the angle and the length, and add levels.',
    koch: 'The Koch snowflake. Start with a triangle. At every level, each side gets a bump: its middle third becomes two sides of a smaller triangle. Add levels and watch the edge and the area.',
    carpet: 'The Sierpinski carpet. Cut a square into 9 and take out the middle one. Then do the same to each square that is left. Add levels and count.',
    seeds: 'Seeds grow out from the middle of a flower head. Each new seed turns a little from the one before. Slide the turn and watch how the seeds pack.',
    spirals: 'Count the lit spirals round the edge and type how many. Then count the ones going the other way.',
    shelf: 'The solid shelf. Pick a solid, spin it, and count its faces, vertices and edges. Watch the last column of the table.',
    platonic: 'A Platonic solid: every face is the same regular shape, and the same number of faces meet at every corner. There are only five.',
    notebook: 'Your Field Notebook. Empty pages are finds still out there.',
    dad: 'Cards you saved to show Dad.'
  },
  /* where the moved zones used space words, the field station uses its own; the numbers and the maths are the same */
  areaPrompt: { rect: 'This garden bed is drawn on 1-meter squares. What is its area?', L: 'An L-shaped vegetable patch. What is its area?', tri: 'A triangular field of wildflowers. What is its area?',
    para: 'A slanted greenhouse panel. What is its area?', house: 'The front wall of the field hut: a rectangle with a triangle roof. What is its area?', trap: 'A trapezoid-shaped window. What is its area?', circle: 'A round pond. What is its area? Use 3.14 for π.' },
  volPrompt: { cubes: 'This stack is built from 1-meter cube hay bales. How many cubes? That is its volume in cubic meters.', box: 'A storage shed shaped like a box. What is its volume?',
    step: 'Two wood piles joined together. What is the total volume?', cyl: 'A round water tank shaped like a cylinder. What is its volume? Use 3.14 for π.',
    sphere: 'A giant round boulder, a sphere. What is its volume? Use 3.14 for π and round to the nearest whole number.', cone: 'A cone-shaped pile of sand. What is its volume? Use 3.14 for π.' },
  piFacts: [
    'π is how far around a circle is, divided by how far across it is. It\'s the same number for every circle.',
    'π never ends and never repeats.',
    'Pi Day is March 14, because 3/14 looks like 3.14.',
    'Over 2,000 years ago, Archimedes proved π is a little more than 3 10/71 and a little less than 3 1/7.',
    'Six 9s in a row show up in π, starting at decimal place 762.'
  ],
  families: [
    { id: 'frac', name: 'Fractals', open: true },
    { id: 'shape', name: 'Shapes and π', open: true },
    { id: 'nature', name: 'Nature patterns', open: true }
  ],
  finds: [
    { id: 'f-sierp-chaos', fam: 'frac', title: 'A triangle from random jumps', fact: 'With 3 corners and jumps halfway, random dots build the Sierpinski triangle: triangles with triangle-shaped holes, all the way down.', where: 'Chaos game: 3 corners, jumps 50%, any corner, 1,000 dots or more.' },
    { id: 'f-sierp-pascal', fam: 'frac', title: 'The same triangle in Pascal\'s triangle', fact: 'Light up the odd numbers in Pascal\'s triangle and the Sierpinski triangle appears again, from adding instead of jumping.', where: 'Pascal\'s triangle: odd numbers lit, 16 rows or more.' },
    { id: 'f-square-fill', fam: 'frac', title: 'A rule with no pattern', fact: 'Four corners and jumps halfway just fill the square with dots. Not every rule makes a pattern.', where: 'Chaos game: 4 corners, jumps 50%, any corner, 1,000 dots or more.' },
    { id: 'f-tree-double', fam: 'frac', title: 'The tips double', fact: 'Each new level splits every tip in two, so the tips double: 1, 2, 4, 8 ... A tree with 10 levels has 512 tips.', where: 'Fractal tree: 10 levels or more.' },
    { id: 'f-square-rect', fam: 'shape', title: 'A square has many names', fact: 'A square is also a rectangle, a rhombus, a parallelogram and a kite: it has everything each of them needs.', where: 'Shape Forge, Name it: name a square.' },
    { id: 'f-pi-forever', fam: 'shape', title: 'There is always another digit', fact: 'π never ends and never repeats, so there is always another digit to learn.', where: 'Pi Vault: reach your recite goal.' },
    { id: 'f-koch-edge', fam: 'frac', title: 'An edge that keeps growing', fact: 'Every level makes the snowflake\'s edge 4/3 as long, so it grows forever. But the snowflake never leaves the circle round the first triangle: its area stays under 1.6 times the triangle\'s.', where: 'Koch snowflake: level 4 or more.' },
    { id: 'f-carpet-holes', fam: 'frac', title: 'Eight left, every time', fact: 'Each level cuts every square into 9 and takes out the middle, so 8 are left: 1, 8, 64, 512 squares. The holes go 1, 9, 73: each time, 8 times the holes before, plus 1.', where: 'Sierpinski carpet: level 3 or more.' },
    { id: 'f-euler', fam: 'shape', title: 'Faces + vertices − edges = 2', fact: 'For every solid with flat faces and no holes, faces + vertices − edges = 2. A cube: 6 + 8 − 12 = 2. This is Euler\'s formula.', where: 'Shape Forge, Solid shelf: count 5 solids.' },
    { id: 'f-platonic', fam: 'shape', title: 'Only five', fact: 'There are only five Platonic solids: the tetrahedron, cube, octahedron, dodecahedron and icosahedron. At each corner the face angles must add up to less than 360°, or the corner lies flat. Only five ways work: 3, 4 or 5 triangles, 3 squares, or 3 pentagons.', where: 'Shape Forge, Solid shelf: count all five Platonic solids.' },
    { id: 'f-fib-spirals', fam: 'nature', title: 'Spirals in Fibonacci numbers', fact: 'The spirals going each way come in next-door Fibonacci numbers, like 8 and 13 on this pine cone or 21 and 34 on this sunflower. Each Fibonacci number is the two before it added: 1, 1, 2, 3, 5, 8, 13, 21, 34, 55.', where: 'Nature Patterns, Count the spirals: count both ways on one specimen.' },
    { id: 'f-golden', fam: 'nature', title: 'The golden angle leaves no gaps', fact: 'Turn about 137.5° between seeds, the golden angle, and the seeds never line up in rows, so they fill the flower head evenly with no gaps.', where: 'Nature Patterns, Seed spiral: the golden angle with 300 seeds or more.' },
    { id: 'f-spokes', fam: 'nature', title: 'A simple turn leaves gaps', fact: 'Turn a simple fraction of a circle each time, like 3/8 (135°), and every 8th seed lands on the same line: straight arms with empty gaps between.', where: 'Nature Patterns, Seed spiral: a simple fraction of a turn (try 135°) with 100 seeds or more.' }
  ],
  /* Count the spirals: seeds drawn with the golden angle (Vogel's model). n seeds; a and b are the two spiral families,
     checked in tests/check.js (seeds k +- a and k +- b are among each seed's 3 nearest neighbours in the counting band). */
  specimens: [
    { id: 'cone', name: 'Pine cone', look: 'cone', n: 44, a: 8, b: 13, note: 'The bottom of a pine cone. Each scale is a seed spot.' },
    { id: 'sun21', name: 'Sunflower, small head', look: 'sun', n: 220, a: 21, b: 34, note: 'A small sunflower head. Each dot is a seed.' },
    { id: 'sun34', name: 'Sunflower, big head', look: 'sun', n: 400, a: 34, b: 55, note: 'A bigger sunflower head. More seeds, more spirals.' }
  ],
  fibonacci: [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144],
  showDadReasons: ['Look at this pattern', 'I made a find', 'I beat my record', 'I have a question']
};
