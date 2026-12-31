/* Orbit Lab: Big Numbers (Number Telescope, Explore). Content only; the code is in big-numbers.js.
   Facts above 999,999 from Bryan's Claude Doc "Number facts for Felix: 0 to 100 and beyond" (2026-12-19).
   Every maths claim is worked out again in tests/check.js (Big Numbers section). World facts are marked w:1 there with their source.
   A number is written as v (its digits) or pow [base, exponent, minus]. */
window.BN_DATA = {
  intro: 'Big Numbers. Climb the ladder from a million to the biggest prime anyone has found, double rice across a chessboard, name the zeros, and slide up the powers of ten.',
  parts: [['ladder', 'Ladder'], ['rice', 'Rice on the chessboard'], ['zeros', 'Name the zeros'], ['sand', "Archimedes' sand"]],
  pix: {
    ladder: 'Each rung is a real number with a story. Tap one to see its card. "Counting to it" means saying one number every second, without stopping.',
    rice: 'An old story from India: the inventor of chess asks the king for 1 grain of rice on the first square, 2 on the second, 4 on the third, doubling every time. The king laughs. Tap the squares to see who wins.',
    zeros: 'Big numbers are mostly zeros. The commas split them into groups of three, so you can count groups instead of zeros.',
    sand: 'Archimedes wanted to count the grains of sand it would take to fill the universe. Every step up this slider is ten times bigger than the one before: one more zero.'
  },
  ladder: [
    { v: '1000000', name: 'a million', factors: '2⁶ × 5⁶', fact: 'A cube 100 × 100 × 100 holds a million little cubes.' },
    { v: '3628800', factors: '2⁸ × 3⁴ × 5² × 7', fact: '10 × 9 × 8 × ... × 1: the number of ways to line up 10 things.' },
    { v: '12345679', factors: '37 × 333,667', fact: 'Times 9 makes 111,111,111. The 8 is missing on purpose.' },
    { v: '16777216', factors: '2²⁴', fact: '2²⁴: the number of colours in 24-bit colour, the kind most screens use.' },
    { v: '31536000', factors: '2⁷ × 3³ × 5³ × 73', fact: 'The number of seconds in a 365-day year.' },
    { v: '73939133', factors: null, fact: 'Chop digits off the right one at a time and every piece is prime: 7, 73, 739, 7,393 ... It is the biggest number that does this.' },
    { v: '111111111', factors: '3² × 37 × 333,667', fact: 'Times itself: 12,345,678,987,654,321.' },
    { v: '299792458', factors: '2 × 7 × 73 × 293,339', fact: 'The speed of light in metres per second, exactly.' },
    { v: '381654729', factors: '3² × 19 × 557 × 4,007', fact: 'Uses 1 to 9 once each. Its first 2 digits divide by 2, its first 3 by 3, and so on all the way to 9.' },
    { v: '1000000000', name: 'a billion', factors: '2⁹ × 5⁹', fact: 'A thousand millions.' },
    { v: '1234567891', factors: null, fact: 'Count 1 to 9, add another 1, and you get a prime.' },
    { v: '2147483647', factors: null, fact: '2³¹ − 1: a prime that Euler proved by hand in 1772. For years it was the biggest whole number many computer programs could store.' },
    { v: '3816547290', factors: '2 × 3² × 5 × 19 × 557 × 4,007', fact: 'Uses 0 to 9 once each. Its first 2 digits divide by 2, its first 3 by 3 ... its first 10 by 10. It is the only number that does.' },
    { v: '4294967296', factors: '2³²', fact: '2³²: the grains of rice on square 33 of the chessboard.' },
    { v: '6210001000', factors: '2³ × 5³ × 7 × 887,143', fact: 'It describes itself: six 0s, two 1s, one 2, no 3s, no 4s, no 5s, one 6, no 7s, no 8s, no 9s.' },
    { v: '8000000000', name: 'eight billion', factors: '2¹² × 5⁹', fact: 'More than 8 billion people live on Earth. The count passed 8 billion in November 2022.' },
    { v: '9814072356', factors: '2² × 3² × 11² × 19² × 79²', fact: 'The biggest square that uses each digit 0 to 9 once: 99,066 × 99,066.' },
    { v: '1000000000000', name: 'a trillion', factors: '2¹² × 5¹²', fact: '999,999,999,999 + 1, straight off Felix’s whiteboard.' },
    { v: '1000000000000000', name: 'a quadrillion', factors: '2¹⁵ × 5¹⁵', fact: 'A thousand trillions.' },
    { v: '1111111111111111111', factors: null, fact: 'Nineteen 1s, and it is prime.' },
    { v: '18446744073709551615', factors: '3 × 5 × 17 × 257 × 641 × 65,537 × 6,700,417', fact: '2⁶⁴ − 1: every grain of rice on the whole chessboard.' },
    { pow: [10, 63, 0], factors: '2⁶³ × 5⁶³', fact: 'Archimedes worked out that fewer than this many grains of sand would fill the universe, as the Greeks pictured it.' },
    { pow: [10, 100, 0], name: 'a googol', factors: '2¹⁰⁰ × 5¹⁰⁰', fact: '1 and 100 zeros. More than the roughly 10⁸⁰ atoms in the whole observable universe.' },
    { pow: [10, 303, 0], name: 'a centillion', factors: '2³⁰³ × 5³⁰³', fact: '1 and 303 zeros, on Felix’s whiteboard.' },
    { pow: [2, 136279841, 1], prime: true, fact: 'The biggest prime anyone has found: 41,024,320 digits long, found in October 2024.' }
  ],
  /* short-scale names, as used in the US and the UK today */
  names: [['million', 6], ['billion', 9], ['trillion', 12], ['quadrillion', 15], ['quintillion', 18], ['sextillion', 21], ['septillion', 24], ['octillion', 27], ['nonillion', 30], ['decillion', 33], ['googol', 100], ['centillion', 303]],
  zeros: {
    rounds: 8,
    hintName: 'Count the groups of three zeros after the 1. Each group adds a new name: thousand, million, billion, trillion ...',
    hintZeros: 'Count the groups of 000 and times by 3. Add any zeros in the first group, before the first comma.'
  },
  rice: {
    grainMg: 25,
    harvestTonnes: 800000000,
    note: 'A grain of rice weighs about 25 milligrams. The world grows about 800 million tonnes of rice a year.',
    twist: 'Each square holds one more grain than all the squares before it put together.'
  },
  /* powers of ten: landmarks are estimates, so they say "about" */
  sand: [
    { k: 0, s: 'One grain', text: 'One grain of sand.' },
    { k: 10, s: 'People on Earth', text: 'About as many people as live on Earth: more than 8 × 10⁹.' },
    { k: 11, s: 'Stars in our galaxy', text: 'About as many stars as in our galaxy, the Milky Way: 100 billion to 400 billion.' },
    { k: 19, s: 'Sand on all beaches', text: 'About as many grains of sand as on all of Earth’s beaches. One estimate is 7.5 × 10¹⁸.' },
    { k: 23, s: 'Stars in the universe', text: 'About as many stars as in the whole observable universe. Estimates run from 10²² to 10²⁴.' },
    { k: 28, s: 'Atoms in you', text: 'About as many atoms as in a grown-up’s body: about 7 × 10²⁷.' },
    { k: 50, s: 'Atoms in Earth', text: 'About as many atoms as in the whole Earth: about 1.3 × 10⁵⁰.' },
    { k: 63, s: 'Archimedes’ sand', text: 'Archimedes’ grains of sand to fill the universe, as the Greeks pictured it.' },
    { k: 80, s: 'Atoms in the universe', text: 'About as many atoms as in the whole observable universe.' },
    { k: 100, s: 'A googol', text: 'A googol. Nothing we know of comes in this many.' }
  ]
};
