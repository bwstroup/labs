/* Pattern Lab number checks. Run: node pattern-lab/tests/check.js  (tools/check_numbers.js runs it too)
   Opens the app in headless Chromium (no taps) and checks:
     1. The words file: every find has an id, title, fact, where and family; ids are unique; every family is known.
     2. Every find's fact, recomputed here independently of the app's code.
     3. The shared pattern engine (shared/patterns/patterns.js): Pascal's triangle, the Sierpinski rule, the chaos game
        and the fractal tree. These are the Fractals checks that used to run in Orbit Lab.
     4. Shape Forge: 400 questions per level, every answer recomputed from the question's own numbers; every name
        question has four different choices, the right one among them and no other choice that is also right.
     5. Pi Vault: every digit of π the vault holds, against π computed here (Machin's formula, whole numbers only).
     6. Round 2: the Koch snowflake and Sierpinski carpet (measured from the drawings' own points and holes), the seed
        spirals (golden angle, straight arms, gaps, the specimens' spiral families) and the solid shelf (every solid's
        faces, vertices and edges counted from its 3-D model; the Platonic solids are regular; only five can exist).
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
    /* ---- round 2 ---- */
    const R2 = r.r2 = {};
    /* Koch: measured from the points, not from kochStats */
    R2.koch = []; for (let l = 0; l <= 7; l++) { const Pt = P.kochPoints(l); let per = 0, area = 0, far = 0;
      for (let i = 0; i < Pt.length; i++) { const [x1, y1] = Pt[i], [x2, y2] = Pt[(i + 1) % Pt.length]; per += Math.hypot(x2 - x1, y2 - y1); area += x1 * y2 - x2 * y1; far = Math.max(far, Math.hypot(x1, y1)); }
      const K = P.kochStats(l, 1), tri = Math.sqrt(3) / 4; R2.koch.push({ l, n: Pt.length, per, area: Math.abs(area) / 2 / tri, far, K }); }
    R2.kochSide = [0, 1, 2, 3, 4, 5, 6].map(A.kochSide);
    /* carpet: the holes' own sizes */
    R2.carpet = []; for (let l = 0; l <= 5; l++) { const Hs = P.carpetHoles(l); const cut = Hs.reduce((a, h) => a + h[2] * h[2], 0); const key = new Set(Hs.map(h => h.map(v => v.toFixed(9)).join(',')));
      R2.carpet.push({ l, holes: Hs.length, distinct: key.size, left: 1 - cut, K: P.carpetStats(l) }); }
    /* seeds */
    R2.golden = P.GOLDEN_ANGLE; R2.tf = [135, 120, 144, 150, 108, 160, 137.5, 137.6, P.GOLDEN_ANGLE].map(t => P.turnFraction(t, 12));
    const rays = (n, t) => new Set(P.seeds(n, t).map(([x, y]) => (((Math.round(Math.atan2(y, x) * 180 / Math.PI * 1e4) / 1e4) % 360 + 360) % 360).toFixed(4))).size;
    R2.rays135 = rays(600, 135); R2.raysGold = rays(600, P.GOLDEN_ANGLE);
    /* the biggest empty spot among 400 seeds: how far a point inside the head can be from its nearest seed */
    const gap = t => { const S = P.seeds(400, t), Rm = Math.sqrt(400) * 0.9; let worst = 0;
      for (let gx = -Rm; gx <= Rm; gx += 0.25) for (let gy = -Rm; gy <= Rm; gy += 0.25) { if (Math.hypot(gx, gy) > Rm || Math.hypot(gx, gy) < 3) continue; let b = 1e9; for (const [x, y] of S) b = Math.min(b, (x - gx) ** 2 + (y - gy) ** 2); worst = Math.max(worst, Math.sqrt(b)); }
      return worst; };
    R2.gapGold = gap(P.GOLDEN_ANGLE); R2.gap135 = gap(135);
    R2.spec = D.specimens.map(sp => { const B = P.spiralBand(sp.n, P.GOLDEN_ANGLE, sp.a, sp.b), S = P.seeds(sp.n, P.GOLDEN_ANGLE); let bad = 0;
      for (let k = B.start; k <= sp.n; k++) { const d = []; for (let j = 1; j <= sp.n; j++) if (j !== k) d.push([(S[j - 1][0] - S[k - 1][0]) ** 2 + (S[j - 1][1] - S[k - 1][1]) ** 2, Math.abs(j - k)]);
        d.sort((x, y) => x[0] - y[0]); const n3 = d.slice(0, 3).map(x => x[1]); if (!n3.includes(sp.a) || !n3.includes(sp.b)) bad++; }
      const res = m => { const s = new Set(); for (let k = B.start; k <= sp.n; k++) s.add(k % m); return s.size; };
      /* clockwise as seen on screen (y down): seed k+m is clockwise from seed k */
      const cwScreen = m => { const k = B.start, a = S[k - 1], b = S[k + m - 1], ax = a[0], ay = -a[1], bx = b[0], by = -b[1]; return ax * by - ay * bx > 0; };
      const ord = A.bandFor(sp).order;
      return { id: sp.id, a: sp.a, b: sp.b, start: B.start, band: sp.n - B.start + 1, bad, resA: res(sp.a), resB: res(sp.b), cwA: B.cw[sp.a] === cwScreen(sp.a), cwB: B.cw[sp.b] === cwScreen(sp.b), differ: B.cw[sp.a] !== B.cw[sp.b],
        order: Object.keys(ord[sp.a]).length === sp.a && Object.keys(ord[sp.b]).length === sp.b }; });
    R2.fib = D.fibonacci;
    /* solids: count from the 3-D models */
    R2.solids = A.SHELF.map(id => { const m = A.prepMesh(A.solidMesh(id, '#888888')), used = new Set(); m.f.forEach(f => f.i.forEach(i => used.add(i)));
      const sizes = new Set(m.f.map(f => f.i.length)), lens = []; m.adj.forEach((fs, k) => { const [a, b] = k.split('-').map(Number); lens.push(Math.hypot(...[0, 1, 2].map(i => m.v[a][i] - m.v[b][i]))); });
      const deg = {}; m.adj.forEach((fs, k) => k.split('-').forEach(v => deg[v] = (deg[v] || 0) + 1));
      const two = [...m.adj.values()].every(fs => fs.length === 2);
      return { id, F: m.f.length, E: m.adj.size, V: used.size, want: A.S3D[id], plat: !!A.S3D[id].plat, sizes: [...sizes], lenSpread: Math.max(...lens) - Math.min(...lens), degs: [...new Set(Object.values(deg))], two }; });
    R2.platonic = A.PLATONIC;
    r.pi = A.PI_DIGITS; r.goals = A.PI_GOALS;
    return r;
  });

  /* 1. words */
  ok('13 finds', out.data.n === 13, String(out.data.n));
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
  /* 6. round 2 */
  const R2 = out.r2, close = (a, b, e = 1e-9) => Math.abs(a - b) < e;
  ok('Koch: level n has 3 x 4^n sides, measured from the points, to level 7', R2.koch.every(k => k.n === 3 * 4 ** k.l && k.K.sides === k.n));
  ok('Koch: the edge measured from the points is 3 x (4/3)^n, to level 7 (find: each level 4/3 as long)', R2.koch.every(k => close(k.per, 3 * (4 / 3) ** k.l, 1e-6) && close(k.per, k.K.perimeter, 1e-6)));
  ok('Koch: the area measured from the points matches 1 + 3/5 (1 - (4/9)^n) times the triangle, to level 7', R2.koch.every(k => close(k.area, k.K.area, 1e-9)), R2.koch.map(k => k.area.toFixed(6)).join(','));
  ok('Koch: area always under 1.6 times the triangle, and no point outside the circle round the first triangle (find)', R2.koch.every(k => k.area < 1.6 && k.far <= 1 / Math.sqrt(3) + 1e-12));
  ok('Koch: with 27 cm sides the edge is 81, 108, 144, 192, 256 cm at levels 0 to 4', [81, 108, 144, 192, 256].every((v, l) => close(3 * 27 * (4 / 3) ** l, v, 1e-9)));
  ok('Koch: side lengths read 27, 9, 3, 1, 1/3, 1/9, 1/27 cm', R2.kochSide.join(',') === '27 cm,9 cm,3 cm,1 cm,1/3 cm,1/9 cm,1/27 cm', R2.kochSide.join(','));
  ok('Carpet: holes 0, 1, 9, 73, 585, 4,681, all different (find: 1, 9, 73)', R2.carpet.map(c => c.holes).join(',') === '0,1,9,73,585,4681' && R2.carpet.every(c => c.distinct === c.holes && c.K.holes === c.holes));
  ok('Carpet: holes are 8 times the holes before, plus 1 (find)', R2.carpet.slice(1).every((c, i) => c.holes === 8 * R2.carpet[i].holes + 1));
  ok('Carpet: the part left, measured from the holes, is (8/9)^n; squares left 1, 8, 64, 512 (find)', R2.carpet.every(c => close(c.left, (8 / 9) ** c.l, 1e-9) && c.K.squares === 8 ** c.l) && [1, 8, 64, 512].every((v, l) => 8 ** l === v));
  const phi = (1 + Math.sqrt(5)) / 2;
  ok('Seeds: the golden angle is 360 x (1 - 1/φ) = 137.5077...°', close(R2.golden, 360 * (1 - 1 / phi), 1e-9) && R2.golden.toFixed(1) === '137.5');
  ok('Seeds: 135° is 3/8 of a turn, 120° 1/3, 144° 2/5, 150° 5/12, 108° 3/10, 160° 4/9; 137.5°, 137.6° and the golden angle are not simple fractions',
    JSON.stringify(R2.tf) === JSON.stringify([{ p: 3, q: 8 }, { p: 1, q: 3 }, { p: 2, q: 5 }, { p: 5, q: 12 }, { p: 3, q: 10 }, { p: 4, q: 9 }, null, null, null]), JSON.stringify(R2.tf));
  ok('Seeds: at 135° 600 seeds lie on exactly 8 straight arms (find: a simple turn)', R2.rays135 === 8, String(R2.rays135));
  ok('Seeds: at the golden angle no two of 600 seeds line up on the same arm (find)', R2.raysGold === 600, String(R2.raysGold));
  ok('Seeds: no gaps at the golden angle (no spot farther from a seed than the spacing between seeds, √π) but gaps over 3 times as wide at 135° (find)', R2.gapGold < Math.sqrt(Math.PI) && R2.gap135 > 3 * R2.gapGold, `${R2.gapGold.toFixed(2)} vs ${R2.gap135.toFixed(2)}`);
  ok('Fibonacci list: 1, 1, then each the two before added', R2.fib.length >= 11 && R2.fib[0] === 1 && R2.fib[1] === 1 && R2.fib.slice(2).every((v, i) => v === R2.fib[i] + R2.fib[i + 1]));
  for (const sp of R2.spec) {
    ok(`${sp.id}: ${sp.a} and ${sp.b} are next-door Fibonacci numbers`, R2.fib.some((v, i) => v === sp.a && R2.fib[i + 1] === sp.b));
    ok(`${sp.id}: in the counting band (${sp.band} seeds) every seed has neighbours ${sp.a} and ${sp.b} apart among its 3 nearest`, sp.start > 0 && sp.bad === 0 && sp.band >= 2 * sp.b, `start ${sp.start}, bad ${sp.bad}`);
    ok(`${sp.id}: the band holds exactly ${sp.a} and ${sp.b} spirals, and every one has its place round the rim`, sp.resA === sp.a && sp.resB === sp.b && sp.order);
    ok(`${sp.id}: clockwise and counterclockwise are right as drawn, and the two families turn opposite ways`, sp.cwA && sp.cwB && sp.differ);
  }
  for (const so of R2.solids) ok(`Solid shelf: ${so.want.name}: ${so.want.F} faces, ${so.want.V} vertices, ${so.want.E} edges, counted from its 3-D model; F + V − E = 2`,
    so.F === so.want.F && so.V === so.want.V && so.E === so.want.E && so.F + so.V - so.E === 2 && so.two, JSON.stringify({ F: so.F, V: so.V, E: so.E }));
  const plats = R2.solids.filter(x => x.plat);
  ok('Solid shelf: the five marked Platonic are exactly the tetrahedron, cube, octahedron, dodecahedron and icosahedron', plats.map(x => x.id).sort().join() === ['cube', 'dodeca', 'icosa', 'octa', 'tetra'].join() && R2.platonic.slice().sort().join() === plats.map(x => x.id).sort().join());
  ok('Solid shelf: each Platonic solid has one face shape, all edges equal and the same number of faces at every corner', plats.every(x => x.sizes.length === 1 && x.lenSpread < 1e-9 && x.degs.length === 1), JSON.stringify(plats.map(x => [x.id, x.sizes, x.lenSpread.toExponential(1), x.degs])));
  const combos = []; for (let p = 3; p <= 12; p++) for (let q = 3; q <= 12; q++) if (q * (180 - 360 / p) < 360 - 1e-9) combos.push(p + ',' + q);
  ok('Find: only five ways to meet at a corner with angles under 360°: 3, 4 or 5 triangles, 3 squares, 3 pentagons, one for each Platonic solid',
    combos.join(' ') === '3,3 3,4 3,5 4,3 5,3' && plats.map(x => x.sizes[0] + ',' + x.degs[0]).sort().join(' ') === combos.join(' '), combos.join(' '));
  ok('no errors on the page', !errors.length, errors.join(' | '));
  await browser.close();
  console.log(`Pattern Lab checks: ${passes} passed, ${fails} failed.`);
  process.exit(fails ? 1 : 0);
})();
