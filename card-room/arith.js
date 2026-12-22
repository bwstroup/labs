'use strict';
/* Card Room: decks worked out by the app itself, not stored as files.
   Arithmetic facts (typed answers). Every card is exact by construction. */
(function () {
  const G = (window.FC_GEN = window.FC_GEN || []);
  const ORDER_NOTE = 'Easiest facts come first; new ones arrive a few at a time.';

  function deck(id, name, blurb, cards) {
    return { id, tile: 'math', name, blurb, sources: ['Worked out by the app'], generated: true, cards };
  }

  // Addition: a + b with 1 ≤ a ≤ b ≤ 12, shown both ways round.
  const add = [];
  for (let a = 1; a <= 12; a++) for (let b = a; b <= 12; b++) {
    const flip = (a * 7 + b * 3) % 2 === 1;
    const [x, y] = flip ? [b, a] : [a, b];
    add.push({ id: `add-${a}-${b}`, front: `${x} + ${y}`, back: String(a + b), input: 'number', from: 'Addition facts', rank: a + b });
  }
  // Subtraction: (a + b) − b for 1 ≤ a, b ≤ 12.
  const sub = [];
  for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12; b++) {
    sub.push({ id: `sub-${a + b}-${b}`, front: `${a + b} − ${b}`, back: String(a), input: 'number', from: 'Subtraction facts', rank: a + b });
  }
  // Multiplication: a × b with 2 ≤ a ≤ b ≤ 12.
  const mul = [];
  for (let a = 2; a <= 12; a++) for (let b = a; b <= 12; b++) {
    const flip = (a + b) % 2 === 1;
    const [x, y] = flip ? [b, a] : [a, b];
    mul.push({ id: `mul-${a}-${b}`, front: `${x} × ${y}`, back: String(a * b), input: 'number', from: 'Multiplication facts', rank: a * b });
  }
  // Division: (a × b) ÷ a for 2 ≤ a, b ≤ 12.
  const div = [];
  for (let a = 2; a <= 12; a++) for (let b = 2; b <= 12; b++) {
    div.push({ id: `div-${a * b}-${a}`, front: `${a * b} ÷ ${a}`, back: String(b), input: 'number', from: 'Division facts', rank: a * b });
  }
  const byRank = (p, q) => p.rank - q.rank || (p.id < q.id ? -1 : 1);
  [add, sub, mul, div].forEach(list => list.sort(byRank));

  G.push(
    deck('math-add', 'Addition', 'Addition facts to 12 + 12. Type the answer. ' + ORDER_NOTE, add),
    deck('math-sub', 'Subtraction', 'Subtraction facts up to 24 − 12. Type the answer.', sub),
    deck('math-mul', 'Multiplication', 'Times tables from 2 × 2 to 12 × 12. Type the answer.', mul),
    deck('math-div', 'Division', 'Division facts up to 144 ÷ 12. Type the answer.', div)
  );
})();
