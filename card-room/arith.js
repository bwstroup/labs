'use strict';
/* Card Room: decks worked out by the app itself, not stored as files.
   Arithmetic facts (typed answers). Every card is exact by construction. */
(function () {
  const G = (window.FC_GEN = window.FC_GEN || []);

  function deck(id, name, blurb, cards) {
    return { id, tile: 'math', name, blurb, sources: ['Worked out by the app'], generated: true, levels: LEVELS, cards };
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
  // Levels (Bryan, December 2026): facts to 10, facts with an 11 or 12, then two-digit problems.
  const LEVELS = ['Facts to 10', 'Facts with 11 and 12', 'Two-digit'];
  const big = (list, of) => list.forEach(c => (c.lv = of(c.id).some(n => n > 10) ? 2 : 1));
  const nums = id => id.split('-').slice(1).map(Number);
  big(add, nums); big(sub, id => { const [t, b] = nums(id); return [b, t - b]; }); big(mul, nums); big(div, id => { const [t, a] = nums(id); return [a, t / a]; });
  // Level 2 shows sums and products both ways round, so there are enough for a full round.
  [[add, '+'], [mul, '×']].forEach(([list, sign]) => list.filter(c => c.lv === 2).forEach(c => {
    const [a, b] = nums(c.id); if (a === b) return;
    const other = c.front.startsWith(a + ' ') ? [b, a] : [a, b];
    list.push(Object.assign({}, c, { id: c.id.replace(/-(\d+)-(\d+)$/, '-$2-$1'), front: `${other[0]} ${sign} ${other[1]}`, rank: c.rank + 0.5 }));
  }));
  // Level 3: 100 two-digit problems each, always the same ones, so each can come back on its schedule.
  let seed = 20261229;
  const pick = (lo, hi) => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return lo + (seed >>> 8) % (hi - lo + 1); };
  const hard = (list, make) => { const seen = new Set(); let n = 0; while (n < 100) { const c = make(n); if (!c || seen.has(c.id)) continue; seen.add(c.id); list.push(Object.assign(c, { input: 'number', lv: 3, rank: 1000 + n })); n++; } };
  hard(add, () => { const a = pick(13, 98), b = pick(13, 98); return { id: `add-${a}-${b}`, front: `${a} + ${b}`, back: String(a + b), from: 'Two-digit addition' }; });
  hard(sub, () => { const b = pick(13, 89), a = pick(13, 98); return a - b < 6 ? null : { id: `sub2-${a}-${b}`, front: `${a} − ${b}`, back: String(a - b), from: 'Two-digit subtraction' }; });
  // Multiplication: half two-digit by one-digit, then two-digit by two-digit.
  hard(mul, n => { const a = pick(13, n < 50 ? 98 : 35), b = n < 50 ? pick(3, 9) : pick(13, 25); return { id: `mul-${a}-${b}`, front: `${a} × ${b}`, back: String(a * b), from: 'Two-digit multiplication' }; });
  hard(div, () => { const a = pick(3, 9), q = pick(13, 98); return { id: `div2-${a * q}-${a}`, front: `${a * q} ÷ ${a}`, back: String(q), from: 'Two-digit division' }; });
  const byRank = (p, q) => p.rank - q.rank || (p.id < q.id ? -1 : 1);
  [add, sub, mul, div].forEach(list => list.sort(byRank));

  G.push(
    deck('math-add', 'Addition', 'A timed round. Type each answer.', add),
    deck('math-sub', 'Subtraction', 'A timed round. Type each answer.', sub),
    deck('math-mul', 'Multiplication', 'A timed round. Type each answer.', mul),
    deck('math-div', 'Division', 'A timed round. Type each answer.', div)
  );
})();
