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
    { id: 'nature', name: 'Nature patterns', open: false, note: 'The next field season. Leaves, shells and spirals are still out of range.' }
  ],
  finds: [
    { id: 'f-sierp-chaos', fam: 'frac', title: 'A triangle from random jumps', fact: 'With 3 corners and jumps halfway, random dots build the Sierpinski triangle: triangles with triangle-shaped holes, all the way down.', where: 'Chaos game: 3 corners, jumps 50%, any corner, 1,000 dots or more.' },
    { id: 'f-sierp-pascal', fam: 'frac', title: 'The same triangle in Pascal\'s triangle', fact: 'Light up the odd numbers in Pascal\'s triangle and the Sierpinski triangle appears again, from adding instead of jumping.', where: 'Pascal\'s triangle: odd numbers lit, 16 rows or more.' },
    { id: 'f-square-fill', fam: 'frac', title: 'A rule with no pattern', fact: 'Four corners and jumps halfway just fill the square with dots. Not every rule makes a pattern.', where: 'Chaos game: 4 corners, jumps 50%, any corner, 1,000 dots or more.' },
    { id: 'f-tree-double', fam: 'frac', title: 'The tips double', fact: 'Each new level splits every tip in two, so the tips double: 1, 2, 4, 8 ... A tree with 10 levels has 512 tips.', where: 'Fractal tree: 10 levels or more.' },
    { id: 'f-square-rect', fam: 'shape', title: 'A square has many names', fact: 'A square is also a rectangle, a rhombus, a parallelogram and a kite: it has everything each of them needs.', where: 'Shape Forge, Name it: name a square.' },
    { id: 'f-pi-forever', fam: 'shape', title: 'There is always another digit', fact: 'π never ends and never repeats, so there is always another digit to learn.', where: 'Pi Vault: reach your recite goal.' }
  ],
  showDadReasons: ['Look at this pattern', 'I made a find', 'I beat my record', 'I have a question']
};
