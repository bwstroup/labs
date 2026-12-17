/* Number Telescope content (Orbit Lab, WGT-109). Words and facts live here; the code is in index.html.
   Every fact below is checked by orbit-lab/tests/check.js before it ships. Change a fact, run the check. */
window.NT_DATA = {
  families: [
    { id: 'primes', name: 'Primes', open: true },
    { id: 'later', name: 'Still out of range', open: false,
      note: 'Squares, Multiples, Mirror numbers and Fibonacci are still out of the telescope\'s range. More anomalies are out there.' }
  ],

  /* The anomaly slots in the Log. "where" is the hint an empty slot shows. */
  anomalies: [
    { id: 'p-two', fam: 'primes', title: '2 is the only even prime',
      fact: 'Every other even number has 2 as a factor, so it makes more than one rectangle. 2 makes only one: a line of 2 dots.',
      where: 'Watch what Even does to 2.' },
    { id: 'p-five', fam: 'primes', title: '5 is the only prime that ends in 5',
      fact: 'Every number that ends in 0 or 5 can be split into fives. 5 itself is just one five, so it stays prime.',
      where: 'Watch the numbers that end in 5.' },
    { id: 'p-three', fam: 'primes', title: '3 is the only prime in the 3 times table',
      fact: '6, 9, 12 and the rest of the 3 times table can all be split into threes. 3 is just one three.',
      where: 'Watch the 3 times table.' },
    { id: 'p-one', fam: 'primes', title: '1 is neither prime nor composite',
      fact: 'A prime makes exactly one rectangle, a line of 2 or more dots. A composite makes more than one. 1 is a single dot, so it is neither.',
      where: 'Try to build a rectangle out of 1.' },
    { id: 'p-cols', fam: 'primes', title: '2 and 3 break the two-column rule',
      fact: 'On a board 6 wide, every prime after 3 lands in just two columns. 2 and 3 are the only primes outside them.',
      where: 'Switch the board to 6 wide.' },
    { id: 'p-split', fam: 'primes', title: 'Primes don\'t split',
      fact: 'Every number above 1 splits into a recipe of primes, and each number has only one recipe. A prime is its own recipe: it cannot split.',
      where: 'Try to split a star cluster all the way down.' },
    { id: 'p-last', fam: 'primes', title: 'The last digit decides 2 and 5 alone',
      fact: 'To test 2 or 5 you only need the last digit, however big the number is. To test 3 or 9 you need every digit: add them up.',
      where: 'Use the Odometer on a big number.' },
    { id: 'p-spiral', fam: 'primes', title: 'The spiral\'s arms: an open mystery',
      fact: 'Stanislaw Ulam found these diagonal arms in 1963, doodling during a long talk. Some diagonals are crowded with primes and others are nearly empty. Mathematicians have a good guess why, but nobody has proved it yet.',
      where: 'Wind the Prime Spiral far out.' }
  ],

  /* Cadet, Rectangle Builder: the numbers, in order, and what Pix says. */
  rectNumbers: [12, 7, 9, 10, 13, 1],
  rectIntro: {
    12: 'Here are 12 dots. Change the number of rows and find every rectangle 12 can make.',
    7: 'Now 7 dots. Find every rectangle 7 can make.',
    9: '9 dots. Find every rectangle. Look closely at the shape of one of them.',
    10: '10 dots. Find every rectangle, then decide: prime or not prime?',
    13: '13 dots. Find every rectangle, then decide.',
    1: 'Last one: 1 dot. How many rectangles can it make?'
  },
  rectAfter: {
    12: '12 makes lots of rectangles. Numbers like that are called composite.',
    7: '7 only makes a line. A number whose only rectangle is a line is called prime.',
    9: '3 rows of 3 is a square. 9 is a square number, and it is not prime.'
  },

  /* Cadet, whiteboard sieve: Felix's own checklist, asked one question at a time. */
  sieveTo: 20,
  sieveQuestions: [
    { id: 'even', ask: n => `Is ${n} even?`, test: n => n % 2 === 0, base: 2,
      out: n => `${n} is even, so 2 is a factor. Knocked out.`,
      why: n => `${n} ÷ 2 = ${n / 2}, so ${n} is even.`, whyNot: n => `${n} ends in ${n % 10}, so it is odd.` },
    { id: 'five', ask: n => `Does ${n} end in 0 or 5?`, test: n => n % 5 === 0, base: 5,
      out: n => `${n} ends in ${n % 10}, so 5 is a factor. Knocked out.`,
      why: n => `Look at the last digit: ${n % 10}.`, whyNot: n => `Look at the last digit: ${n % 10}.` },
    { id: 'three', ask: n => `Is ${n} in the 3 times table?`, test: n => n % 3 === 0, base: 3,
      out: n => `3 × ${n / 3} = ${n}. Knocked out.`,
      why: n => `3 × ${n / 3} = ${n}.`, whyNot: n => `3 × ${Math.floor(n / 3)} = ${3 * Math.floor(n / 3)}, and 3 × ${Math.floor(n / 3) + 1} = ${3 * Math.floor(n / 3) + 3}. ${n} is in between.` }
  ],

  /* Pix's lines for this zone: plain first. */
  pix: {
    cadet: 'Cadet lessons. First find out what a prime is with dots, then run the checklist on the board.',
    pilot: 'Turn on gates to knock numbers out. When only primes are lit, press Check my set.',
    cmd: 'No ready-made gates here. Build your own detector, aim the telescope, then fire.',
    spiral: 'The numbers wind out from 1 in the middle. Primes are lit. Drag the slider to wind it further.',
    light: 'Every number starts dark. Press a button to light up the numbers in its set. Press more buttons, and a number has to fit all of them.',
    pascal: 'Pascal\'s triangle: every number is the two numbers above it added together. Light up the odd ones, then add rows. What shape appears?',
    chaos: 'The chaos game. Start in the middle. Each jump picks a corner at random and goes part of the way there, leaving a dot. Press Jump once to watch one jump.',
    tree: 'A fractal tree. The trunk splits into two branches, and every branch splits the same way. Slide the angle and the length, and add levels.',
    log: 'Your Anomaly Log. Empty slots are anomalies still out there.',
    dad: 'Cards you saved to show Dad.',
    lockedPilot: 'Pilot opens after the Cadet checklist board.',
    lockedCmd: 'Commander opens after 3 Pilot boards are cleared.',
    lockedSpiral: 'The Spiral opens when you clear Primes: one perfect Commander fire on a window above 100.',
    fakeFirst: n => `${n} got through, but it is a fake: it makes more than one rectangle.`,
    fakeSecond: n => `${n} is still lit. Which gate would knock it out? Try one.`,
    fakeThird: (n, g) => `Add the ${g} gate: it catches ${n}.`,
    clear: 'Only primes are lit. Board cleared.',
    perfect: 'Every prime caught, and no fakes. Perfect detector.'
  },

  showDadReasons: ['Look at this pattern', 'I found an anomaly', 'I beat my record', 'I have a question']
};
