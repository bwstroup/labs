/* Pattern Lab number checks. Run: node pattern-lab/tests/check.js  (tools/check_numbers.js runs it too)
   Opens the app in headless Chromium (no taps) and checks:
     1. The words file: every find has an id, title, fact, where and family; ids are unique; every family is known.
     2. Every find's fact, recomputed here independently of the app's code.
     3. The shared pattern engine (shared/patterns/patterns.js): Pascal's triangle, the Sierpinski rule, the chaos game
        and the fractal tree. These are the Fractals checks that used to run in Orbit Lab.
     4. Shape Forge: 400 questions per level, every answer recomputed from the question's own numbers; every name
        question has four different choices, the right one among them and no other choice that is also right.
     5. Pi Vault: every digit of π the vault holds, against π computed here (Machin's formula, whole numbers only).
   Exit code 1 if anything fails. */
const path = require('path');
const { chromium } = require('playwright');
const FILE = 'file://' + path.join(__dirname, '..', 'index.html');
let fails = 0, passes = 0;
const ok = (what, cond, detail = '') => { if (cond) passes++; else { fails++; console.log(`  FAIL ${what}${detail ? ': ' + detail : ''}`); } };

/* π to n digits after the point: Machin, π = 16 atan(1/5) − 4 atan(1/239), in whole numbers scaled by 10^(n+10) */
function piDigits(n) {
  const S = 10n ** BigInt(n + 10);
  const atanInv = x => { let sum = 0n, term = S / x, k = 1n, sign = 1n; const x2 = x * x; while (term) { sum += sign * term / k; term /= x2; k += 2n; sign = -sign; } return sum; };
  const pi = 16n * atanInv(5n) - 4n * atanInv(239n);
  return String(pi).slice(1, n + 1);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(FILE);
  const out = await page.evaluate(() => {
    const P = window.Patterns, D = window.PL_DATA, A = window.__pl, r = {};
    r.data = { n: D.finds.length, ids: D.finds.map(f => f.id), bad: D.finds.filter(f => !f.id || !f.title || !f.fact || !f.where || !D.families.some(x => x.id === f.fam && x.open)).map(f => f.id || '?') };
    /* Pascal */
    r.pascalExact = P.pascal(30).map(row => row.join(',')).join(';');
    let modBad = 0; const ex = P.pascal(40); for (const k of [2, 3, 5]) { const M = P.pascalMod(40, k); for (let a = 0; a < 40; a++) for (let b = 0; b <= a; b++) if (M[a][b] !== ex[a][b] % k) modBad++; }
    r.pascalModBad = modBad;
    const M2 = P.pascalMod(128, 2); r.oddCounts = M2.map(row => row.filter(v => v).length);
    r.lucasBad = 0; for (let n = 0; n < 128; n++) for (let k = 0; k <= n; k++) if ((M2[n][k] === 1) !== ((k & ~n) === 0)) r.lucasBad++;
    /* chaos game: 3 corners, halfway: never in the middle hole, never outside */
    const C3 = P.corners(3), st = { x: 0, y: 0, last: -1 }, rnd = P.rand(12345); let inHole = 0, outside = 0;
    const bary = (x, y) => { const [a, b, c] = C3, d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
      const l1 = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d, l2 = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d; return [l1, l2, 1 - l1 - l2]; };
    for (let i = 0; i < 50000; i++) { P.chaosStep(st, C3, 0.5, 'any', rnd); if (i < 30) continue; const l = bary(st.x, st.y);
      if (l.every(v => v < 0.5 - 1e-6)) inHole++; if (l.some(v => v < -1e-9)) outside++; }
    r.chaos = { inHole, outside };
    const C4 = P.corners(4), s4 = { x: 0, y: 0, last: -1 }, rnd4 = P.rand(7); let repeats = 0, prev = -1;
    for (let i = 0; i < 5000; i++) { const c = P.chaosStep(s4, C4, 0.5, 'nosame', rnd4); if (c === prev) repeats++; prev = c; }
    r.nosameRepeats = repeats;
    /* the square fill find: 4 corners, halfway, any corner: every one of 20 x 20 small squares inside the square gets dots */
    const g4 = P.chaosGame({ corners: 4, jump: 0.5, rule: 'any', seed: 99 }); g4.run(200000);
    const cells = new Set(); for (let i = 0; i < g4.pts.length; i += 2) { const u = (g4.pts[i] + g4.pts[i + 1] + 1) / 2, v = (g4.pts[i] - g4.pts[i + 1] + 1) / 2; /* the 4 corners sit at top, right, bottom, left: turn the square straight */ cells.add(Math.min(19, Math.floor(u * 20)) + ',' + Math.min(19, Math.floor(v * 20))); }
    r.squareCells = cells.size;
    const g = P.chaosGame({ corners: 3, jump: 0.5, rule: 'any', seed: 1 }); g.run(1); g.run(10000); r.gameDots = g.dots;
    /* tree */
    const tr = P.treeSegs(10, 30, 0.7); r.tree = { n: tr.length, top: tr[0].map(v => +v.toFixed(6)).join(','),
      sym: tr.filter(s => s[4] === 9).reduce((a, s) => a + s[2], 0), tipLen: Math.hypot(tr[tr.length - 1][2] - tr[tr.length - 1][0], tr[tr.length - 1][3] - tr[tr.length - 1][1]),
      tips10: tr.filter(s => s[4] === 9).length };
    /* Shape Forge */
    r.shapes = { area: [], vol: [], name: [] };
    for (let L = 0; L < 5; L++) for (let i = 0; i < 400; i++) {
      const a = A.makeArea(L); let want;
      if (a.shape === 'rect') want = a.w * a.h; else if (a.shape === 'L') want = a.W * a.H - a.cw * a.ch; else if (a.shape === 'tri') want = a.b * a.h / 2; else if (a.shape === 'para') want = a.b * a.h;
      else if (a.shape === 'house') want = a.w * a.h1 + a.w * a.h2 / 2; else if (a.shape === 'trap') want = (a.a + a.b) * a.h / 2; else want = Math.round(3.14 * a.r * a.r * 100) / 100;
      if (Math.abs(want - a.ans) > 1e-9 || !(a.ans > 0)) r.shapes.area.push(JSON.stringify(a));
      const v = A.makeVol(L); let vw;
      if (v.shape === 'cubes' || v.shape === 'box') vw = v.l * v.w * v.h; else if (v.shape === 'step') vw = v.l1 * v.w * v.h1 + v.l2 * v.w * v.h2;
      else if (v.shape === 'cyl') vw = Math.round(3.14 * v.r * v.r * v.h * 100) / 100; else if (v.shape === 'cone') vw = Math.round(3.14 * v.r * v.r * v.h / 3 * 100) / 100; else vw = Math.round(4 / 3 * 3.14 * v.r ** 3);
      if (Math.abs(vw - v.ans) > 1e-6 || !(v.ans > 0)) r.shapes.vol.push(JSON.stringify(v));
      const n = A.makeName(L);
      if (n.kind === 'count') { const sh = A.S3D[n.id]; if (sh.F + sh.V - sh.E !== 2 || n.answer !== sh[n.ask === 'faces' ? 'F' : n.ask === 'edges' ? 'E' : 'V']) r.shapes.name.push(n.id); }
      else { const T = n.kind === 'd2' ? A.S2D : A.S3D, also = new Set([n.id, ...(T[n.id].also || [])].map(x => T[x].name));
        if (new Set(n.options).size !== 4 || !n.options.includes(n.answer) || n.options.filter(o => also.has(o)).length !== 1) r.shapes.name.push(n.id + ':' + n.options.join('/')); }
    }
    r.squareAlso = A.S2D.square.also;
    r.pi = A.PI_DIGITS; r.goals = A.PI_GOALS;
    return r;
  });

  /* 1. words */
  ok('6 finds', out.data.n === 6, String(out.data.n));
  ok('find ids unique', new Set(out.data.ids).size === out.data.ids.length);
  ok('every find has a title, fact, where and an open family', !out.data.bad.length, out.data.bad.join(', '));
  /* 2 and 3. the pattern engine and the finds */
  const binom = (n, k) => { let v = 1n; for (let i = 1n; i <= BigInt(k); i++) v = v * (BigInt(n) - i + 1n) / i; return v; };
  const pascalWant = []; for (let n = 0; n < 30; n++) { const row = []; for (let k = 0; k <= n; k++) row.push(String(binom(n, k))); pascalWant.push(row.join(',')); }
  ok("Pascal's triangle: first 30 rows match n-choose-k", out.pascalExact === pascalWant.join(';'));
  ok("Pascal's triangle: the lit/dark patterns (mod 2, 3, 5) match the real numbers", out.pascalModBad === 0, String(out.pascalModBad));
  ok("Pascal's triangle: row n has 2^(number of 1s in n written in binary) odd numbers, to row 127 (why it makes a Sierpinski triangle)", out.oddCounts.every((c, n) => c === 2 ** n.toString(2).split('').filter(d => d === '1').length));
  ok("Pascal's triangle: odd exactly where Lucas's rule says, to row 127 (find: the same triangle in Pascal's triangle)", out.lucasBad === 0, String(out.lucasBad));
  ok('Chaos game: 3 corners, halfway jumps: no dot lands in the middle hole or outside the triangle, 50,000 dots (find: a triangle from random jumps)', out.chaos.inHole === 0 && out.chaos.outside === 0, JSON.stringify(out.chaos));
  ok('Chaos game: "not the same corner twice" never repeats a corner', out.nosameRepeats === 0);
  ok('Chaos game: 4 corners, halfway, any corner: dots reach all 400 small squares of the square (find: a rule with no pattern)', out.squareCells === 400, String(out.squareCells));
  ok('Chaos game: Jump once then + 10,000 counts 10,001 dots', out.gameDots === 10001);
  ok('Fractal tree: 10 levels make 1,023 branches (1 + 2 + 4 + ... + 512)', out.tree.n === 1023, String(out.tree.n));
  ok('Fractal tree: 10 levels have 512 tips (find: the tips double)', out.tree.tips10 === 512);
  ok('Fractal tree: the trunk goes straight up', out.tree.top === '0,0,0,-1,0', out.tree.top);
  ok('Fractal tree: left and right halves are mirror images', Math.abs(out.tree.sym) < 1e-9, String(out.tree.sym));
  ok('Fractal tree: a tip at level 10 is 0.7^9 as long as the trunk', Math.abs(out.tree.tipLen - 0.7 ** 9) < 1e-9);
  ok('Find: a square is also a rectangle, a rhombus, a parallelogram and a kite', ['rectangle', 'rhombus', 'parallelogram', 'kite'].every(x => out.squareAlso.includes(x)), out.squareAlso.join(','));
  /* 4. Shape Forge */
  ok('Shape Forge: 2,000 area answers recomputed', !out.shapes.area.length, out.shapes.area.slice(0, 2).join(' | '));
  ok('Shape Forge: 2,000 volume answers recomputed', !out.shapes.vol.length, out.shapes.vol.slice(0, 2).join(' | '));
  ok('Shape Forge: 2,000 name and count questions: four different choices, exactly one right; faces + vertices − edges = 2', !out.shapes.name.length, out.shapes.name.slice(0, 3).join(' | '));
  /* 5. Pi Vault */
  const want = piDigits(out.pi.length);
  ok(`Pi Vault: all ${out.pi.length} digits match π`, out.pi === want, (() => { for (let i = 0; i < out.pi.length; i++) if (out.pi[i] !== want[i]) return 'first difference at digit ' + (i + 1); return ''; })());
  ok('Pi Vault: every recite goal fits in the vault', out.goals.every(g => g <= out.pi.length));
  const long = piDigits(800); ok('Pi Vault: six 9s start at decimal place 762 (vault fact)', long.slice(761, 767) === '999999' && long.indexOf('999999') === 761);
  ok('no errors on the page', !errors.length, errors.join(' | '));
  await browser.close();
  console.log(`Pattern Lab checks: ${passes} passed, ${fails} failed.`);
  process.exit(fails ? 1 : 0);
})();
