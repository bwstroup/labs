/* Orbit Lab number checks: Number Telescope, Light Board and the split. Run: node orbit-lab/tests/check.js  (tools/check_numbers.js runs it too)
   Opens the app in headless Chromium (no taps) and checks:
     1. The content file: every anomaly has an id, title, fact and hint; ids are unique.
     2. Every anomaly fact in the brief, recomputed here by brute force (independent of the app's code), including the
        Phase 2 facts (squares and cubes, mirror primes, Fibonacci) so they are known good before they ship.
     3. The app's prime test against a sieve up to 2,000,000, and against a separate test at spot values up to 999,999,999.
     4. The checklist board (Cadet): Felix's three questions stamp in exactly the primes from 2 to 20.
     5. Pilot gates and the Commander detector on sample windows, including the top window, and the window labels.
     6. The spiral puts 1 to 40,401 on distinct squares, in the right order.
     7. The Light Board's Palindrome button, against a separate string check, on every number to 999,999.
     8. The split: the Number Telescope and space zones load from their own files, and nothing points at the zones that
        moved to Pattern Lab (Shape Forge, Pi Vault, Fractals).
     9. Stardust: the two counts add to 100 at every slider value, the ending is 54 and 46, the shares nearest the middle
        are the ones that stay, and the followed speck keeps the same share throughout. All ten stars: the shares each one
        keeps, worked out again from the published formulas; and the five records, against Star Maker's numbers.
   Exit code 1 if anything fails. */
const path = require('path');
const { chromium } = require('playwright');
const FILE = 'file://' + path.join(__dirname, '..', 'index.html');
let fails = 0, passes = 0;
const ok = (what, cond, detail = '') => { if (cond) passes++; else { fails++; console.log(`  FAIL ${what}${detail ? ': ' + detail : ''}`); } };

/* ---- independent helpers (not the app's code) ---- */
function sieve(N) { const s = new Uint8Array(N + 1).fill(1); s[0] = s[1] = 0; for (let i = 2; i * i <= N; i++) if (s[i]) for (let j = i * i; j <= N; j += i) s[j] = 0; return s; }
function mulmod(a, b, m) { return Number((BigInt(a) * BigInt(b)) % BigInt(m)); }
function powmod(a, e, m) { let r = 1; a %= m; while (e > 0) { if (e & 1) r = mulmod(r, a, m); a = mulmod(a, a, m); e = Math.floor(e / 2); } return r; }
function mr(n) { if (n < 2) return false; for (const p of [2, 3, 5, 7, 11, 13]) { if (n % p === 0) return n === p; } let d = n - 1, s = 0; while (d % 2 === 0) { d /= 2; s++; }
  for (const a of [2, 7, 61]) { let x = powmod(a, d, n); if (x === 1 || x === n - 1) continue; let comp = true; for (let r = 1; r < s; r++) { x = mulmod(x, x, n); if (x === n - 1) { comp = false; break; } } if (comp) return false; } return true; }

(async () => {
  /* 2. the facts, brute force */
  const N = 10000000, P = sieve(N);
  const primes = []; for (let i = 2; i <= N; i++) if (P[i]) primes.push(i);
  ok('2 is the only even prime (to 10,000,000)', JSON.stringify(primes.filter(p => p % 2 === 0)) === '[2]');
  ok('5 is the only prime ending in 5 (to 10,000,000)', JSON.stringify(primes.filter(p => p % 10 === 5)) === '[5]');
  ok('3 is the only prime multiple of 3 (to 10,000,000)', JSON.stringify(primes.filter(p => p % 3 === 0)) === '[3]');
  ok('1 is not prime', !P[1]);
  ok('every prime after 3 sits in the two 6-wide columns (to 10,000,000)', primes.every(p => p <= 3 || p % 6 === 1 || p % 6 === 5));
  ok('2 and 3 are outside the two columns', [2, 3].every(p => p % 6 !== 1 && p % 6 !== 5));
  let lastDigitOk = true, digitSumOk = true;
  for (let n = 1; n <= 1000000; n++) { const l = n % 10, ds = String(n).split('').reduce((a, c) => a + +c, 0);
    if ((n % 2 === 0) !== (l % 2 === 0) || (n % 5 === 0) !== (l % 5 === 0)) lastDigitOk = false;
    if ((n % 3 === 0) !== (ds % 3 === 0) || (n % 9 === 0) !== (ds % 9 === 0)) digitSumOk = false; }
  ok('last digit decides 2 and 5 (to 1,000,000)', lastDigitOk);
  ok('digit sum decides 3 and 9 (to 1,000,000)', digitSumOk);
  const sixth = []; for (let k = 1; k <= 1000; k++) { const c = k ** 3, r = Math.round(Math.sqrt(c)); if (r * r === c) sixth.push(c); }
  ok('1 is both a square and a cube; 64 is the next', sixth[0] === 1 && sixth[1] === 64, sixth.slice(0, 3).join(', '));
  const evenMirror = primes.filter(p => { const s = String(p); return s.length % 2 === 0 && s === [...s].reverse().join(''); });
  ok('11 is the only mirror prime with an even number of digits (to 10,000,000)', JSON.stringify(evenMirror) === '[11]');
  let pal11 = true; for (const L of [2, 4, 6, 8, 10]) { const h = L / 2; for (let a = 10 ** (h - 1); a < 10 ** h; a += (h > 3 ? 7 : 1)) { const x = BigInt(String(a) + [...String(a)].reverse().join('')); if (x % 11n !== 0n) pal11 = false; } }
  ok('every mirror number with an even number of digits divides by 11 (the reason)', pal11);
  const fib = [1n, 1n]; while (fib.length < 300) fib.push(fib[fib.length - 1] + fib[fib.length - 2]);
  const isSq = x => { if (x < 0n) return false; let r = BigInt(Math.floor(Math.sqrt(Number(x)))); while (r * r > x) r--; while ((r + 1n) * (r + 1n) <= x) r++; return r * r === x; };
  ok('1 appears twice in the Fibonacci sequence', fib.filter(x => x === 1n).length === 2);
  ok('144 is the only Fibonacci square above 1 (first 60 terms checked exactly)', JSON.stringify(fib.slice(0, 60).filter(isSq).map(String)) === '["1","1","144"]');

  /* the app */
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(FILE);
  await page.evaluate(async () => { for (const f of NT_FILES) await loadPart(f); for (const f of SPACE_FILES) await loadPart(f); });
  const out = await page.evaluate(() => {
    const T = window.__nt, D = window.NT_DATA, r = {};
    /* Number Facts: the card's kind words, factors and divisors for 0 to 3,000 and every number with a fun fact */
    const nfNums = [...new Set([...Array.from({ length: 3001 }, (_, i) => i), ...T.nfFactList()])];
    /* Big Numbers: what the page shows for every rung, every rice square, the names and the sand stops */
    { const B = window.__bn, BD = window.BN_DATA;
      r.bn = { data: BD, rungs: BD.ladder.map(it => ({ label: B.bnLabel(it), str: B.bnStr(it), digits: B.bnDigits(it), prime: B.bnPrime(it), even: B.bnEven(it), ds: B.bnDigitSum(it), kinds: B.bnKinds(it), count: B.bnCount(it) })),
        rice: Array.from({ length: 64 }, (_, j) => { const q = B.bnRiceSquare(j + 1); return { on: q.on.toString(), sofar: q.sofar.toString(), before: q.before.toString(), w: q.weight }; }),
        rounds: Array.from({ length: 30 }, () => { const R = B.bnZeroRound(); return R.qs.map(q => ({ ...q, ch: B.bnZeroChoices(q) })); }),
        sand: Array.from({ length: 101 }, (_, k) => { const x = B.bnSandAt(k); return { at: x.at && x.at.k, below: x.below && x.below.k, above: x.above && x.above.k }; }) }; }
    r.nf = { facts: window.NF_DATA.facts, list: T.nfFactList(), rows: nfNums.map(n => ({ n, kinds: T.nfKinds(n), f: n > 1 ? T.nfFactors(n) : [], d: T.nfDivs(n) })) };
    r.data = D ? { n: D.anomalies.length, ids: D.anomalies.map(a => a.id), bad: D.anomalies.filter(a => !a.id || !a.title || !a.fact || !a.where || !a.fam).map(a => a.id || '?'),
      rect: D.rectNumbers, sieveTo: D.sieveTo, qs: D.sieveQuestions.length } : null;
    const sp = []; for (let n = 0; n <= 2000000; n++) if (T.ntIsPrime(n)) sp.push(n);
    r.primeCount = sp.length; r.primeSum = sp.reduce((a, b) => a + b, 0);
    const spots = []; for (let n = 999000; n <= 999999; n++) if (T.ntIsPrime(n)) spots.push(n);
    r.topPrimes = spots;
    r.sf = [91, 49, 1001, 999999, 999983, 2, 97].map(n => [n, T.ntSmallestFactor(n)]);
    // Cadet checklist
    const stamped = []; for (let n = 2; n <= D.sieveTo; n++) { let out = false, anom = false;
      for (const q of D.sieveQuestions) { if (q.test(n)) { if (n === q.base) anom = true; else out = true; break; } } if (!out) stamped.push(n); }
    r.stamped = stamped;
    r.sieveText = []; for (let n = 2; n <= 20; n++) for (const q of D.sieveQuestions) for (const t of [q.ask(n), q.why(n), q.whyNot(n)]) if (/undefined|NaN|\.\d/.test(t) && !(q.test(n) ? t === q.whyNot(n) : t === q.why(n))) r.sieveText.push(t);
    // Pilot
    const nums = []; for (let n = 1; n <= 100; n++) nums.push(n);
    const lit = ids => { const R = T.ntPilotRun(nums, ids); return nums.filter(n => !R.fate.has(n)); };
    r.pilotThree = lit(['g2', 'g5', 'g3']).filter(n => !T.ntIsPrime(n));
    r.pilotFull = lit(['one', 'g2', 'g5', 'g3', 'g7']);
    r.pilotOrder = [T.ntPilotRun(nums, ['g2', 'g3']).counts, T.ntPilotRun(nums, ['g3', 'g2']).counts];
    // Commander
    const det = [{ act: 'out', part: 'exact', n: 1 }, { act: 'keep', part: 'exact', n: 2 }, { act: 'keep', part: 'exact', n: 3 }, { act: 'keep', part: 'exact', n: 5 }, { act: 'keep', part: 'exact', n: 7 }, { act: 'out', part: 'sweep', n: 10 }];
    const F = T.ntFire(nums, det), Sc = T.ntScore(nums, F.lit); r.cmd100 = { caught: Sc.caught, members: Sc.members, fakes: Sc.fakes.length, checks: F.checks };
    const W = T.ntWin(9999), top = []; for (let n = W.a; n <= W.b; n++) top.push(n);
    let t0 = performance.now(); const F2 = T.ntFire(top, [{ act: 'out', part: 'sweep', n: 999 }]); r.topMs = performance.now() - t0;
    const S2 = T.ntScore(top, F2.lit); r.top = { a: W.a, b: W.b, n: top.length, caught: S2.caught, members: S2.members, fakes: S2.fakes.length, checks: F2.checks };
    const F3 = T.ntFire(top, [{ act: 'out', part: 'sweep', n: 9999 }]); r.topLong = T.ntScore(top, F3.lit).fakes.length === 0 && F3.checks > F2.checks;
    const W4 = T.ntWin(1); const w4 = []; for (let n = W4.a; n <= W4.b; n++) w4.push(n);
    r.short = T.ntScore(w4, T.ntFire(w4, [{ act: 'out', part: 'sweep', n: 7 }]).lit).fakes; // 101-200 needs 11 and 13
    r.parts = T.ntFire([12, 25, 30, 99], [{ act: 'keep', part: 'ends', n: 5 }, { act: 'out', part: 'dsum', n: 3 }]).lit;
    r.ruleOk = [T.ntRuleOk({ act: 'out', part: 'sweep', n: 1 }), T.ntRuleOk({ act: 'out', part: 'sweep', n: 10000 }), T.ntRuleOk({ act: 'out', part: 'div', n: 0 }), T.ntRuleOk({ act: 'out', part: 'ends', n: 0 }), T.ntRuleOk({ act: 'out', part: 'div', n: NaN })];
    r.tails = [[0], [9], [1000], [9999], [7382], [999]].map(([k]) => { const w = T.ntWin(k); return [w.a, w.b, T.ntTail(w), T.ntLabel(w.a, T.ntTail(w)), T.ntLabel(w.b, T.ntTail(w))]; });
    // Light Board (AND)
    const LB = { ends: 7, dsum: 9 }, LS = on => T.ntLightSet(nums, on, LB);
    r.light = { pe: LS(['prime', 'even']), po: LS(['prime', 'odd']).length, d3sq: LS(['d3', 'sq']), p7: LS(['prime', 'ends']), ds9: LS(['dsum']).length, none: LS([]).length };
    // Palindrome (any hundred to 999,999)
    r.pal = { small: T.ntLightSet(nums, ['pal'], LB), all: [] };
    const big = []; for (let n = 1; n <= 999999; n++) big.push(n);
    r.pal.all = T.ntLightSet(big, ['pal'], LB);
    const w2 = []; for (let n = 101; n <= 200; n++) w2.push(n); r.pal.primes = T.ntLightSet(w2, ['prime', 'pal'], LB);
    const wt = T.ntWin(9999), tw = []; for (let n = wt.a; n <= wt.b; n++) tw.push(n); r.pal.top = T.ntLightSet(tw, ['pal'], LB);
    r.pal.label = T.NT_LIGHTS.find(f => f.id === 'pal').label(LB);
    // the split
    r.split = { zones: Object.keys(ZONES).filter(id => ZONES[id].moved), startNT: typeof startNT, startSolar: typeof startSolar,
      gone: ['startShapes', 'startPi', 'calcBox', 'ntFracView', 'ntPascal', 'PI_DIGITS'].filter(n => { try { return typeof eval(n) !== 'undefined'; } catch (e) { return false; } }),
      tabs: NT_TABS.map(t => t[0]), groups: NT_GROUPS.map(g => g[0] + ':' + g[1].join(',')) };
    // Spiral
    const NS = 201 * 201, Z = T.ntSpiral(NS), seen = new Set(); let dup = 0, far = 0;
    for (let n = 1; n <= NS; n++) { const k = Z.xs[n] + ',' + Z.ys[n]; if (seen.has(k)) dup++; seen.add(k); if (Math.abs(Z.xs[n]) > 100 || Math.abs(Z.ys[n]) > 100) far++; }
    let steps = 0; for (let n = 2; n <= NS; n++) if (Math.abs(Z.xs[n] - Z.xs[n - 1]) + Math.abs(Z.ys[n] - Z.ys[n - 1]) !== 1) steps++;
    r.spiral = { dup, far, steps, first: [1, 2, 3, 4, 5, 9, 10].map(n => [Z.xs[n], Z.ys[n]]) };
    const sv = T.ntSieve(NS); let sm = 0; for (let n = 0; n <= NS; n++) if (!!sv[n] !== T.ntIsPrime(n)) sm++; r.sieveMismatch = sm;
    return r;
  });

  /* 1. data */
  ok('content file loaded', !!out.data);
  if (out.data) {
    ok('8 Primes anomalies', out.data.n === 8, String(out.data.n));
    ok('anomaly ids unique', new Set(out.data.ids).size === out.data.ids.length);
    ok('every anomaly has a title, fact, hint and family', !out.data.bad.length, out.data.bad.join(', '));
    ok('Rectangle Builder numbers include a prime, a composite, a square and 1', ['12', '7', '9', '1'].every(n => out.data.rect.includes(+n)));
  }
  /* 3. prime test */
  const want = primes.filter(p => p <= 2000000);
  ok('prime test matches the sieve to 2,000,000', out.primeCount === want.length && out.primeSum === want.reduce((a, b) => a + b, 0), `${out.primeCount} vs ${want.length}`);
  const topWant = []; for (let n = 999000; n <= 999999; n++) if (mr(n)) topWant.push(n);
  ok('prime test matches a separate test from 999,000 to 999,999', JSON.stringify(out.topPrimes) === JSON.stringify(topWant), `${out.topPrimes.length} vs ${topWant.length}`);
  ok('999,983 is prime (the largest below 1,000,000)', out.topPrimes[out.topPrimes.length - 1] === 999983);
  ok('smallest factors', JSON.stringify(out.sf) === JSON.stringify([[91, 7], [49, 7], [1001, 7], [999999, 3], [999983, 999983], [2, 2], [97, 97]]), JSON.stringify(out.sf));
  ok('spiral sieve agrees with the prime test', out.sieveMismatch === 0);
  /* 4. Cadet checklist */
  ok('checklist stamps in exactly the primes 2 to 20', JSON.stringify(out.stamped) === JSON.stringify([2, 3, 5, 7, 11, 13, 17, 19]), out.stamped.join(','));
  ok('checklist sentences are whole', !out.sieveText.length, out.sieveText.slice(0, 3).join(' | '));
  /* 5. Pilot and Commander */
  ok('Pilot: Even, 0/5 and ÷3 let fakes through, including 49 and 91', out.pilotThree.includes(49) && out.pilotThree.includes(91) && out.pilotThree.includes(1), out.pilotThree.join(','));
  ok('Pilot: adding Knock out 1 and ÷7 leaves exactly the 25 primes to 100', JSON.stringify(out.pilotFull) === JSON.stringify(want.filter(p => p <= 100)));
  ok('Pilot: order changes the counts', out.pilotOrder[0].join() === '49,16' && out.pilotOrder[1].join() === '32,33', JSON.stringify(out.pilotOrder));
  ok('Commander: keep 2, 3, 5, 7 + sweep to 10 is perfect on 1-100', out.cmd100.caught === 25 && out.cmd100.members === 25 && out.cmd100.fakes === 0, JSON.stringify(out.cmd100));
  ok('Commander: top window is 999,901 to 999,999 (99 numbers)', out.top.a === 999901 && out.top.b === 999999 && out.top.n === 99);
  ok('Commander: sweep to 999 is perfect on the top window', out.top.caught === out.top.members && out.top.fakes === 0, JSON.stringify(out.top));
  ok('Commander: a longer sweep is still perfect but uses more checks', out.topLong);
  ok('Commander: a sweep to 7 lets fakes through on 101-200 (121, 143, 169, 187)', JSON.stringify(out.short) === '[121,143,169,187]', JSON.stringify(out.short));
  ok('Commander: keep "ends in 5" before "digit sum ÷3" keeps 15-style numbers', JSON.stringify(out.parts) === '[25]', JSON.stringify(out.parts));
  ok('Commander: rules with bad numbers are refused', JSON.stringify(out.ruleOk) === '[false,false,false,true,false]', JSON.stringify(out.ruleOk));
  ok('Commander fire on the top window is fast (under 150 ms here)', out.topMs < 150, out.topMs.toFixed(1) + ' ms');
  const tails = out.tails.map(t => t.join(' '));
  ok('window labels', JSON.stringify(out.tails) === JSON.stringify([[1, 100, 0, '1', '100'], [901, 1000, 0, '901', '1,000'], [100001, 100100, 3, '001', '100'], [999901, 999999, 3, '901', '999'], [738201, 738300, 3, '201', '300'], [99901, 100000, -1, '99901', '100000']]), tails.join(' | '));
  ok('Light Board: Prime AND Even lights only 2', JSON.stringify(out.light.pe) === '[2]');
  ok('Light Board: Prime AND Odd lights 24 numbers in 1-100', out.light.po === 24);
  ok('Light Board: Divisible by 3 AND Square lights 9, 36, 81', JSON.stringify(out.light.d3sq) === '[9,36,81]');
  ok('Light Board: Prime AND Ends in 7', JSON.stringify(out.light.p7) === '[7,17,37,47,67,97]', JSON.stringify(out.light.p7));
  ok('Light Board: Digit sum is 9 lights 10 numbers in 1-100', out.light.ds9 === 10);
  ok('Light Board: no buttons, all dark', out.light.none === 0);
  /* 7. palindromes, checked by reversing the digits as text */
  const isPal = n => { const t = String(n); return t === t.split('').reverse().join(''); };
  const palWant = []; for (let n = 1; n <= 999999; n++) if (isPal(n)) palWant.push(n);
  ok('Palindrome: the button is labelled Palindrome', out.pal.label === 'Palindrome');
  ok('Palindrome: 1 to 100 lights 1-9 and 11, 22, ... 99 (18 numbers)', JSON.stringify(out.pal.small) === JSON.stringify(palWant.filter(n => n <= 100)) && out.pal.small.length === 18, out.pal.small.join(','));
  ok('Palindrome: every number from 1 to 999,999 matches a separate check (1,998 palindromes)', JSON.stringify(out.pal.all) === JSON.stringify(palWant) && palWant.length === 1998, `${out.pal.all.length} vs ${palWant.length}`);
  ok('Palindrome AND Prime on 101-200 lights 101, 131, 151, 181, 191', JSON.stringify(out.pal.primes) === JSON.stringify(palWant.filter(n => n >= 101 && n <= 200 && P[n])) && out.pal.primes.join() === '101,131,151,181,191', out.pal.primes.join(','));
  ok('Palindrome on the top window 999,901-999,999 lights only 999,999', JSON.stringify(out.pal.top) === '[999999]', JSON.stringify(out.pal.top));
  /* 8. the split */
  ok('the Number Telescope and the space zones load from their own files', out.split.startNT === 'function' && out.split.startSolar === 'function');
  ok('Shape Forge and Pi Vault show as moved cards on the star map', JSON.stringify(out.split.zones) === '["shapes","pi"]', JSON.stringify(out.split.zones));
  ok('no code left from the moved zones', !out.split.gone.length, out.split.gone.join(', '));
  ok('Number Telescope tabs: Hunt, Explore (with Number Facts and Big Numbers), Collect, and no Fractals tab', JSON.stringify(out.split.groups) === JSON.stringify(['Hunt:cadet,pilot,cmd', 'Explore:light,spiral,facts,big', 'Collect:log,dad']) && !out.split.tabs.includes('frac'), JSON.stringify(out.split.groups));
  const fs = require('fs'), dir = path.join(__dirname, '..');
  const files = ['index.html', 'number-telescope.js', 'space-zones.js', 'number-telescope-data.js'].map(f => [f, fs.readFileSync(path.join(dir, f), 'utf8')]);
  const left = files.flatMap(([f, t]) => ['startShapes', 'startPi', 'calcBox', 'ntFracView', 'ntPascal', 'PI_GOALS', "'frac'"].filter(w => t.includes(w)).map(w => f + ': ' + w));
  ok('no file points at a removed zone', !left.length, left.join(', '));
  ok('index.html is under 240 KB (was 440 KB)', fs.statSync(path.join(dir, 'index.html')).size < 240000, String(fs.statSync(path.join(dir, 'index.html')).size));
  /* 6. spiral */
  ok('spiral: 40,401 numbers on distinct squares, each one step from the last', out.spiral.dup === 0 && out.spiral.far === 0 && out.spiral.steps === 0, JSON.stringify(out.spiral));
  ok('spiral: 1 in the middle, 2 to its right, 3 above 2, 9 on the corner', JSON.stringify(out.spiral.first) === JSON.stringify([[0, 0], [1, 0], [1, -1], [0, -1], [-1, -1], [1, 1], [2, 1]]), JSON.stringify(out.spiral.first));
  /* 8. Big Numbers: every claim worked out again here, in BigInt, apart from the page */
  { const bn = out.bn, L = bn.data.ladder, big = it => it.v ? BigInt(it.v) : BigInt(it.pow[0]) ** BigInt(it.pow[1]) - BigInt(it.pow[2]);
    const mp = (b, e, m) => { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; };
    const isP = n => { if (n < 2n) return false; for (let p = 2n; p < 2000n && p * p <= n; p++) if (n % p === 0n) return false; if (n < 4000000n) return true;
      let d = n - 1n, r = 0; while (!(d & 1n)) { d >>= 1n; r++; } outer: for (const a of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]) { let x = mp(a, d, n); if (x === 1n || x === n - 1n) continue; for (let i = 1; i < r; i++) { x = x * x % n; if (x === n - 1n) continue outer; } return false; } return true; };
    const unsup = t => t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^' + [...m].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''));
    const small = L.filter(it => it.v || it.pow[1] * Math.log10(it.pow[0]) <= 400);
    const bad = [];
    /* the ladder climbs */
    for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; const la = a.v ? Math.log10(+a.v) : a.pow[1] * Math.log10(a.pow[0]), lb = b.v ? Math.log10(+b.v) : b.pow[1] * Math.log10(b.pow[0]); if (!(lb > la)) bad.push(`ladder order at ${i}`); }
    if (!(L[0].v && +L[0].v > 999999)) bad.push('the ladder should start above 999,999');
    /* digits, written out, even/odd, digit sum, prime */
    L.forEach((it, i) => { const R = bn.rungs[i];
      if (it.v || it.pow[1] * Math.log10(it.pow[0]) <= 400) { const v = big(it), s = v.toString();
        if (R.str !== s) bad.push(`${R.label}: written out`); if (R.digits !== s.length) bad.push(`${R.label}: digits ${R.digits}`);
        if (R.ds !== [...s].reduce((a, d) => a + +d, 0)) bad.push(`${R.label}: digit sum`); if (R.even !== (v % 2n === 0n)) bad.push(`${R.label}: even/odd`);
        const p = s.length <= 25 ? isP(v) : false; if (R.prime !== p) bad.push(`${R.label}: prime ${R.prime} vs ${p}`);
        if (it.factors) { const fs = unsup(it.factors).replace(/,/g, '').split(' × ').map(t => { const [b, e] = t.split('^'); return [BigInt(b), BigInt(e || 1)]; });
          if (fs.reduce((a, [b, e]) => a * b ** e, 1n) !== v || !fs.every(([b]) => isP(b))) bad.push(`${R.label}: factors ${it.factors}`); }
        else if (!p) bad.push(`${R.label}: a number that is not prime needs its factors`);
      } else { /* 2^136279841 − 1 */ if (R.digits !== Math.floor(it.pow[1] * Math.log10(2)) + 1 || R.digits !== 41024320) bad.push(`${R.label}: digits ${R.digits}`); if (R.prime !== true) bad.push(`${R.label}: should be marked prime`); }
      if (!R.kinds.includes(R.even ? 'even' : 'odd')) bad.push(`${R.label}: kind words`); });
    ok(`Big Numbers: ${L.length} rungs, smallest first, each card's digits, factors, digit sum, even/odd and prime worked out again in BigInt`, !bad.length, bad.slice(0, 5).join(' | '));
    /* the maths in the fun facts */
    const V = Object.fromEntries(small.map(it => [it.v || it.pow.join(','), big(it)]));
    const poly = s => [...s].every((_, i) => BigInt(s.slice(0, i + 1)) % BigInt(i + 1) === 0n);
    let rtp = [2n, 3n, 5n, 7n], allR = [...rtp]; while (rtp.length) { rtp = rtp.flatMap(c => [1n, 3n, 7n, 9n].map(d => c * 10n + d).filter(isP)); allR.push(...rtp); }
    let bigPanSq = 0n; for (let r = 99380n; r > 31622n; r--) { const q = (r * r).toString(); if ([...q].sort().join('') === '0123456789') { bigPanSq = r * r; break; } }
    const desc = s => [...s].every((c, i) => [...s].filter(x => +x === i).length === +c);
    const claims = [
      ['1,000,000 = 100³', V['1000000'] === 100n ** 3n],
      ['3,628,800 = 10 × 9 × ... × 1', V['3628800'] === [...Array(10)].reduce((a, _, i) => a * BigInt(i + 1), 1n)],
      ['12,345,679 × 9 = 111,111,111', V['12345679'] * 9n === 111111111n],
      ['16,777,216 = 2²⁴', V['16777216'] === 2n ** 24n],
      ['31,536,000 = seconds in 365 days', V['31536000'] === 365n * 24n * 3600n],
      ['73,939,133: every right-chop is prime, and it is the biggest such number', isP(73939133n) && [7n, 73n, 739n, 7393n, 73939n, 739391n, 7393913n].every(isP) && allR.reduce((a, b) => a > b ? a : b) === 73939133n],
      ['111,111,111² = 12,345,678,987,654,321', V['111111111'] ** 2n === 12345678987654321n],
      ['381,654,729 uses 1 to 9 once and is polydivisible', [...'381654729'].sort().join('') === '123456789' && poly('381654729')],
      ['1,000,000,000 = a thousand millions', V['1000000000'] === 1000n * 1000000n],
      ['1,234,567,891 is prime', isP(1234567891n)],
      ['2,147,483,647 = 2³¹ − 1, prime', V['2147483647'] === 2n ** 31n - 1n && isP(2147483647n)],
      ['3,816,547,290 uses 0 to 9 once, polydivisible, and the only one', [...'3816547290'].sort().join('') === '0123456789' && poly('3816547290') && (() => { let n = 0; const go = (s, left) => { if (!left.length) { n++; return; } for (const d of left) { const t = s + d; if (t[0] === '0') continue; if (BigInt(t) % BigInt(t.length) === 0n) go(t, left.filter(x => x !== d)); } }; go('', [...'0123456789']); return n === 1; })()],
      ['4,294,967,296 = 2³², the grains on square 33', V['4294967296'] === 2n ** 32n && bn.rice[32].on === '4294967296'],
      ['6,210,001,000 describes itself', desc('6210001000')],
      ['9,814,072,356 = 99,066², the biggest 0-to-9 square', V['9814072356'] === 99066n ** 2n && bigPanSq === 9814072356n],
      ['1,000,000,000,000 = 999,999,999,999 + 1', V['1000000000000'] === 999999999999n + 1n],
      ['1,000,000,000,000,000 = a thousand trillions', V['1000000000000000'] === 1000n * 10n ** 12n],
      ['nineteen 1s, prime', V['1111111111111111111'] === (10n ** 19n - 1n) / 9n && isP(V['1111111111111111111'])],
      ['2⁶⁴ − 1 = every grain on the board', V['18446744073709551615'] === 2n ** 64n - 1n && bn.rice[63].sofar === V['18446744073709551615'].toString()],
      ['a googol has 100 zeros, more than 10⁸⁰', bn.rungs[22].str === '1' + '0'.repeat(100)],
      ['a centillion has 303 zeros', bn.rungs[23].str === '1' + '0'.repeat(303)],
      ['2¹³⁶²⁷⁹⁸⁴¹ − 1 has 41,024,320 digits', Math.floor(136279841 * Math.log10(2)) + 1 === 41024320],
      ['Counting to a billion takes about 32 years', bn.rungs[9].count === 'about 32 years'],
      ['Counting to a million takes about 12 days', bn.rungs[0].count === 'about 12 days'],
    ];
    const badC = claims.filter(c => c[1] !== true).map(c => c[0]);
    ok(`Big Numbers: ${claims.length} maths claims in the fun facts worked out again here`, !badC.length, badC.join(' | '));
    ok('Big Numbers: the world facts are listed here with their source (people 8 billion: UN, Nov 2022; speed of light: SI definition, 1983; Euler 1772; Archimedes, The Sand Reckoner; biggest prime: GIMPS, Oct 2024)', ['8000000000', '299792458', '2147483647'].every(v => L.some(it => it.v === v)) && L.some(it => it.pow && it.pow[1] === 63) && L.some(it => it.pow && it.pow[1] === 136279841));
    /* rice on the chessboard */
    const badR = [];
    bn.rice.forEach((q, j) => { const k = BigInt(j + 1); if (q.on !== (2n ** (k - 1n)).toString() || q.sofar !== (2n ** k - 1n).toString() || BigInt(q.before) + 1n !== BigInt(q.on)) badR.push(`square ${j + 1}`); });
    const W = k => bn.rice[k - 1].w;
    if (W(8)[1] !== 'a pinch') badR.push('square 8 should be a pinch: ' + W(8));
    if (!/^about 1\.6 bags/.test(W(16)[1])) badR.push('square 16 should be a small bag: ' + W(16));
    if (W(32)[0] !== '110 tonnes' || !/^about 4\.3 big trucks/.test(W(32)[1])) badR.push('square 32: ' + W(32));
    if (W(64)[1] !== 'about 600 years of the whole world’s rice harvest') badR.push('square 64: ' + W(64));
    if ((2 ** 64 - 1) * 25e-9 / 7e8 < 500 || (2 ** 64 - 1) * 25e-9 / 9e8 < 500) badR.push('the whole board should be over 500 years of harvest even if the harvest is 700 to 900 million tonnes');
    ok('Rice on the chessboard: all 64 squares double, each holds one more than all before, and the weights match the doc (a pinch, a small bag, a few truckloads, hundreds of years of harvest)', !badR.length, badR.join(' | '));
    /* name the zeros */
    const N = bn.data.names, badZ = [];
    if (JSON.stringify(N.map(n => n[1])) !== JSON.stringify([6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 100, 303])) badZ.push('names and zeros');
    for (const R of bn.rounds) { if (R.length !== bn.data.zeros.rounds) badZ.push('round length');
      for (const q of R) { const right = q.type === 'name' ? q.ch.filter(c => c === q.name) : q.ch.filter(c => +c === q.z);
        if (right.length !== 1 || new Set(q.ch).size !== q.ch.length || q.ch.length !== 4) badZ.push(`${q.name} ${q.type}: ${q.ch}`);
        if (q.type === 'zeros' && q.ch.some(c => +c <= 0)) badZ.push('zero choices must be positive'); } }
    ok('Name the zeros: 12 short-scale names with the right zeros; 30 rounds of 8, each with 4 different answers and exactly one right', !badZ.length, badZ.slice(0, 4).join(' | '));
    /* sand */
    const S = bn.data.sand, badS = [];
    if (S[0].k !== 0 || S[S.length - 1].k !== 100 || S.some((x, i) => i && x.k <= S[i - 1].k)) badS.push('landmarks out of order');
    bn.sand.forEach((x, k) => { const at = S.find(y => y.k === k); if ((at ? at.k : null) !== x.at) badS.push(`at ${k}`); if (!at && (x.below == null || x.below >= k)) badS.push(`below ${k}`); });
    ok("Archimedes' sand: 10 landmarks from 10⁰ to 10¹⁰⁰ in order; every step from 0 to 100 shows its landmark or the ones either side", !badS.length, badS.slice(0, 4).join(' | '));
  }
  /* 7. Number Facts */
  { const NC = require('./number-facts-checks.js'), C = NC.CHECKS, nf = out.nf, nums = Object.keys(nf.facts).map(Number);
    ok(`Number Facts: ${nums.length} fun facts, every one for a number from 0 to 999,999`, nums.length >= 140 && nums.every(n => Number.isInteger(n) && n >= 0 && n <= 999999), String(nums.length));
    const missing = nums.filter(n => !C[n]); ok('Number Facts: every fun fact has its checks listed (tests/number-facts-checks.js)', !missing.length, missing.join(', '));
    const extra = Object.keys(C).map(Number).filter(n => !(n in nf.facts)); ok('Number Facts: no checks left over for a fact that was removed', !extra.length, extra.join(', '));
    let claims = 0, world = 0; const bad = [];
    for (const n of nums) for (const c of C[n] || []) { if (c[0] === 'world') { world++; continue; } claims++; let v = false; try { v = c[1](); } catch (e) { v = false; } if (v !== true) bad.push(`${n}: ${c[0]}`); }
    ok(`Number Facts: ${claims} maths claims worked out again here, all true (${world} world facts checked by hand, listed in the checks file)`, !bad.length, bad.join(' | '));
    const kindBad = [];
    for (const r of nf.rows) { const n = r.n, K = new Set(r.kinds), want = [];
      if (n === 0) continue;
      want.push(n % 2 ? 'odd' : 'even');
      if (n === 1) want.push('neither prime nor composite'); else if (NC.isPrime(n)) { want.push('prime'); if (NC.isPrime(n - 2) || NC.isPrime(n + 2)) want.push('twin prime'); } else want.push('composite');
      if (NC.isSq(n)) want.push('square'); if (NC.isCube(n)) want.push('cube'); if (NC.isTri(n)) want.push('triangular'); if (NC.isFib(n)) want.push('Fibonacci');
      if (n > 1 && Number.isInteger(Math.log2(n))) want.push('power of 2'); const ps = n > 1 ? NC.sum(NC.proper(n)) : 0; if (n > 1 && ps === n) want.push('perfect'); if (ps > n) want.push('abundant'); if (NC.pal(n)) want.push('palindrome');
      if (want.length !== K.size || !want.every(w => K.has(w))) kindBad.push(`${n}: ${r.kinds.join('/')} vs ${want.join('/')}`);
      if (n > 1 && (r.f.reduce((a, b) => a * b, 1) !== n || !r.f.every(NC.isPrime))) kindBad.push(`${n}: factors ${r.f.join('×')}`);
      const dv = NC.divisors(n); if (r.d.count !== dv.length || r.d.sum !== NC.sum(dv)) kindBad.push(`${n}: divisors ${r.d.count}/${r.d.sum}`); }
    ok(`Number Facts: the card's kind words, prime factors and divisor count are right for ${nf.rows.length} numbers (0 to 3,000 and every fun-fact number)`, !kindBad.length, kindBad.slice(0, 4).join(' | '));
  }
  /* 9. Stardust */
  { const sd = await page.evaluate(async () => {
      await loadPart('stardust-data.js'); await loadPart('stardust.js');
      const r = { sums: [], back: 0, before: [], end: sdCounts(3), names: [0, 1, 2, 3].map(i => sdStop4(sdStar(4), i)[0]).join(), sun: [0, 1, 2, 3].map(i => sdStop4(sdStar(4), i)[1]) };
      let last = 0; for (let v = 0; v <= 1000; v++) { const t = v / 1000 * 3, c = sdCounts(t); if (c.stayed + c.away !== 100) r.sums.push(v); if (c.away < last) r.back++; last = c.away; if (t <= 2 && c.away) r.before.push(v); }
      const P = sdBuild(20000), R = (i, o) => Math.hypot(P[i * 12 + o], P[i * 12 + o + 1], P[i * 12 + o + 2]);
      r.bytes = P.byteLength; r.bad = P.some(x => !Number.isFinite(x)); r.same = sdBuild(20000).every((x, i) => x === P[i]);
      r.inStar = 0; r.outStar = 9; r.dwarf = 0; r.shell = 9; r.off = 0;
      for (let i = 0; i < 20000; i++) { const stays = i % 100 < 54;
        if (stays) { r.inStar = Math.max(r.inStar, R(i, 3)); r.dwarf = Math.max(r.dwarf, R(i, 9)); } else { r.outStar = Math.min(r.outStar, R(i, 3)); r.shell = Math.min(r.shell, Math.hypot(P[i * 12 + 9], P[i * 12 + 10])); }
        for (let o = 0; o < 12; o += 3) if (Math.abs(P[i * 12 + o]) > 1.5 || Math.abs(P[i * 12 + o + 1]) > 1) r.off++; }
      // every first 5,000, 10,000 and 20,000 hold each share equally
      r.even = SD_STEPS.every(n => { const c = Array(100).fill(0); for (let i = 0; i < n; i++) c[i % 100]++; return c.every(x => x === n / 100); });
      // following: a speck is found again at its own place, and a drop to fewer specks keeps its share and its path
      r.lost = []; for (const i of [3, 153, 9954, 17321, 19999]) { const path = [0, .7, 1.4, 2.2, 2.9, 3].map(t => sdPlace(P, i, t).join()); const q = sdNearest(P, 20000, 0, ...sdPlace(P, i, 0)); if (q !== i) r.lost.push('find ' + i);
        for (const lim of [10000, 5000, 100]) { const Q = P.slice(), j = sdKeep(Q, i, lim); if (j >= lim || j % 100 !== i % 100 || [0, .7, 1.4, 2.2, 2.9, 3].map(t => sdPlace(Q, j, t).join()).join() !== path.join()) r.lost.push(`${i} to ${lim}`); } }
      // no jump at the stops, and no color clue before the ending
      r.jump = 0; for (let i = 0; i < 20000; i += 37) for (const t of [1, 2]) { const a = sdPlace(P, i, t - 1e-6), b = sdPlace(P, i, t); r.jump = Math.max(r.jump, Math.hypot(a[0] - b[0], a[1] - b[1])); }
      r.clue = [0, 1, 2, 2.5, 2.8].filter(t => sdColor(true, t).join() !== sdColor(false, t).join()); r.endColors = sdColor(true, 3).join() !== sdColor(false, 3).join();
      // all ten stars
      r.ten = STARS.map((s, k) => { const K = sdStar(k), Q = sdBuild(5000, K), e = sdCounts(3, K.stay); let bad = 0, seen = 0, inn = 0, out = 9;
        for (let v = 0; v <= 300; v++) { const c = sdCounts(v / 100, K.stay); if (c.stayed + c.away !== 100 || c.away < seen || (v <= 200 && c.away)) bad++; seen = c.away; }
        for (let i = 0; i < 5000; i++) { const a = Math.hypot(Q[i * 12 + 3], Q[i * 12 + 4], Q[i * 12 + 5]); if (i % 100 < K.stay) inn = Math.max(inn, a); else out = Math.min(out, a);
          for (let o = 0; o < 12; o += 3) if (!(Math.abs(Q[i * 12 + o]) <= 1.5 && Math.abs(Q[i * 12 + o + 1]) <= 1)) bad++; }
        const clue = [0, 1, 2, 2.8].some(t => sdColor(true, t, K).join() !== sdColor(false, t, K).join());
        return { m: s.m, end: s.end, keeps: e.stayed, away: e.away, bad, order: inn <= out, clue, kind: K.kind, says: [0, 1, 2, 3].map(i => sdStop4(K, i)[1]) }; });
      const life = { 'trillions of years': 1e13, 'hundreds of billions of years': 3e11 }, years = t => life[t] || (([, n, u]) => n * { million: 1e6, billion: 1e9 }[u])(t.match(/about (\d+) (million|billion) years/));
      const val = { life: s => years(s.life), temp: s => s.temp, wide: s => s.r };
      r.hunts = SD_DATA.hunts.map((h, n) => { const a = STARS.map(val[h.fact]), want = [1, 3].includes(n) ? Math.min(...a) : Math.max(...a); return a[h.best] === want && a.filter(x => x === want).length === 1; });
      return r; });
    { const by = m => sd.ten.find(s => s.m === m), near = (m, final) => Math.abs(by(m).keeps - 100 * final / m) <= 1;
      ok('Stardust: ten stars, counts always add to 100, everything inside the picture, no color clue early', sd.ten.length === 10 && sd.ten.every(s => !s.bad && s.order && !s.clue && s.keeps + s.away === 100), JSON.stringify(sd.ten.filter(s => s.bad || !s.order || s.clue).map(s => s.m)));
      ok('Stardust: 0.8, 2 and 5 Suns keep what the measured white dwarf formula says', near(.8, .08 * .8 + .489) && near(2, .08 * 2 + .489) && near(5, .107 * 5 + .471), sd.ten.map(s => s.keeps).join());
      ok('Stardust: the Sun keeps 54 and 10 Suns keeps 14 (a 1.4-Sun neutron star)', by(1).keeps === 54 && near(10, 1.4));
      const bh = m => { const c = -2.024 + .413 * m, x = m - 21.872, a = 16.28 + .00694 * x - .05973 * x * x + .003112 * x ** 3; return .9 * c + .1 * a; };
      ok('Stardust: 25 and 40 Suns match the published black hole formula', near(25, bh(25)) && near(40, bh(40)));
      ok('Stardust: 0.1, 0.3 and 0.5 Suns match the star-life model (0.097, 0.254, 0.361 Suns left)', near(.1, .097) && near(.3, .254) && near(.5, .361));
      ok('Stardust: endings match Star Maker, small stars never swell, 25 Suns says "probably"', sd.ten.every(s => /supernova/i.test(s.says[3]) === (s.end !== 'wd') && /hardly/.test(s.says[2]) === (s.m < .5)) && /Probably a black hole/.test(by(25).says[3]) && !/Probably/.test(by(40).says[3]));
      ok('Stardust: all five records have one right star, by Star Maker\'s numbers', sd.hunts.length === 5 && sd.hunts.every(Boolean), sd.hunts.join());
    }
    ok('Stardust: Stayed and Drifted away add to 100 at every slider value (0 to 100% in tenths)', !sd.sums.length, sd.sums.slice(0, 5).join());
    ok('Stardust: the ending is 54 stayed and 46 drifted', sd.end.stayed === 54 && sd.end.away === 46, JSON.stringify(sd.end));
    ok('Stardust: nothing drifts before the red giant, and the drifted count never goes down as time runs forward', !sd.before.length && !sd.back);
    ok('Stardust: four stops in order', sd.names === 'Cloud,Star,Red giant,Ending', sd.names);
    ok('Stardust: the 54 shares that stay are the ones nearest the middle of the star', sd.inStar <= sd.outStar, `${sd.inStar} vs ${sd.outStar}`);
    ok('Stardust: small white dwarf, clear gap, loose shell, all inside the picture', sd.dwarf < .1 && sd.shell > .4 && sd.off === 0 && !sd.bad, `${sd.dwarf} ${sd.shell} ${sd.off}`);
    ok('Stardust: 20,000, 10,000 and 5,000 specks all hold every share equally', sd.even);
    ok('Stardust: the followed speck keeps the same share and path, also when fewer specks are drawn', !sd.lost.length, sd.lost.join(', '));
    ok('Stardust: specks do not jump at the stops, and the scene is the same every time', sd.jump < 1e-4 && sd.same, String(sd.jump));
    ok('Stardust: no color clue until the ending', !sd.clue.length && sd.endColors, sd.clue.join());
    ok('Stardust: about 1 MB of positions, stardust.js under 40 KB', sd.bytes <= 1048576 && fs.statSync(path.join(dir, 'stardust.js')).size < 40960, String(sd.bytes));
  }
  /* 9b. Big Bang */
  { const bb = await page.evaluate(async () => {
      await loadPart('big-bang-data.js'); await loadPart('big-bang.js'); const D = BB_DATA, P = bbBuild(20000), r = { nan: P.some(x => !Number.isFinite(x)), same: bbBuild(20000).every((x, i) => x === P[i]), toward: 0, far: 0, size: 0, ratio: 0, mid: 0, jump: 0, find: 0, gap: 0 };
      const len = p => Math.hypot(...p), riders = [5, 1234, 7777, 15003, 19999], T = Array.from({ length: 81 }, (_, i) => i / 20);
      for (const v of riders) { for (const t of T) r.mid = Math.max(r.mid, len(bbPlace(P, v, t, v)));
        for (let i = 0; i < 20000; i += 17) { if (i === v) continue; const d = T.map(t => len(bbPlace(P, i, t, v)));
          for (let k = 1; k <= 40; k++) if (d[k] <= d[k - 1]) r.toward++;                       // before anything gathers, everything moves away
          if (d[0] > .6) { r.far++; if (d[80] <= d[0] * 1.3) r.near = (r.near || 0) + 1; }          // the faraway ones always end farther
          r.ratio = Math.max(r.ratio, Math.abs(d[40] / d[0] - 1.7)); }                               // all by the same factor
        for (const t of [1, 2, 3]) for (let i = 0; i < 20000; i += 97) { const a = bbPlace(P, i, t - 1e-6, v), b = bbPlace(P, i, t, v); r.jump = Math.max(r.jump, Math.hypot(a[0] - b[0], a[1] - b[1])); } }
      for (const t of [0, 2, 4]) for (const i of [11, 4040, 19000]) { const p = bbPlace(P, i, t, 5); if (len(bbPlace(P, bbNearest(P, 20000, t, 5, ...p), t, 5).map((x, k) => x - p[k])) > 1e-9) r.find++; }
      // no edge: every part of the picture has specks in it until they gather, whoever he rides; and there are galaxies in view now
      for (const v of [-1, ...riders]) for (const t of [0, 1, 2]) { const c = Array(24).fill(0); for (let i = 0; i < 5000; i++) { const p = bbPlace(P, i, t, v), x = Math.floor((p[0] + 1.5) * 2), y = Math.floor((p[1] + 1) * 2); if (x >= 0 && x < 6 && y >= 0 && y < 4) c[y * 6 + x]++; } if (c.some(n => n < 8)) r.gap++; }
      const he = D.helium, h = D.shares - he; r.weight = 4 * he / (4 * he + h); r.he = P.length / 12 && Array.from({ length: 20000 }, (_, i) => bbHelium(i)).filter(Boolean).length / 200;
      r.inside = 0; for (let i = 0; i < 20000; i++) r.inside = Math.max(r.inside, Math.hypot(P[i * 12 + 6], P[i * 12 + 7]));
      r.stops = D.stops.map(s => s.stretch); r.K = D.stops.length; return r; });
    ok('Big Bang: from any speck, every other speck moves away until gas starts to gather', !bb.toward && !bb.nan, String(bb.toward));
    ok('Big Bang: every distance stretches by the same factor, so no speck is special', bb.ratio < 1e-4, String(bb.ratio));
    ok('Big Bang: from any speck, every faraway speck ends farther off', bb.far > 1000 && !bb.near, `${bb.near} of ${bb.far}`);
    ok('Big Bang: the ridden speck stays in the middle, nothing jumps, a tap finds the right speck, same picture every time', bb.mid < 1e-9 && bb.jump < 1e-4 && !bb.find && bb.same, JSON.stringify(bb));
    ok('Big Bang: no edge or gap in view, even with 5,000 specks', !bb.gap, String(bb.gap));
    ok('Big Bang: 8 heliums in 100 make about a quarter of the weight', bb.he === 8 && Math.abs(bb.weight - .247) < .015, String(bb.weight));
    ok('Big Bang: galaxies stay their own size, smaller than the space between them', bb.inside < .2, String(bb.inside));
  }
  /* 9c. Black hole, supernova, nebula */
  { const e = await page.evaluate(async () => {
      await loadPart('star-ends-data.js'); await loadPart('star-ends.js'); const r = {}, D = SE_DATA, V = D.hole.speeds;
      r.star = V.map(v => seThrow(v, 'star').end).join(); r.hole = V.map(v => seThrow(v, 'hole').end).join();
      // Kepler: the farthest point of each loop is R s2/(2-s2), and a loop takes T/(2-s2)^1.5
      r.off = 0; for (const v of [60, 80, 100, 120]) { const s2 = (v / 100) ** 2, f = seThrow(v, 'hole'), far = Math.max(...f.pts.map(p => Math.hypot(p[1], p[2]))), near = Math.min(...f.pts.map(p => Math.hypot(p[1], p[2]))), other = SE_R * s2 / (2 - s2); r.off = Math.max(r.off, Math.abs(far - Math.max(SE_R, other)), Math.abs(near - Math.min(SE_R, other)), Math.abs(f.pts.at(-1)[0] / (SE_T / (2 - s2) ** 1.5) - 1)); }
      const N = seNovaBuild(9000); r.kinds = [0, 1, 2, 3, 4].map(k => N.kind.filter(x => x === k).length); r.layers = 0; r.nan = N.P.some(x => !Number.isFinite(x)); r.jump = 0; r.back = 0; r.fe = 0; r.place = 0;
      for (let i = 0; i < 9000; i++) { const a = seNovaAt(N, i, 0), d = Math.hypot(...a), k = N.kind[i]; if (d < SE_LAYER[k] - 1e-6 || d > SE_LAYER[k + 1] + 1e-6) r.layers++;
        for (const t of [1, 2, 3]) { const p = seNovaAt(N, i, t - 1e-7), q = seNovaAt(N, i, t); r.jump = Math.max(r.jump, Math.hypot(p[0] - q[0], p[1] - q[1])); }
        if (!k && Math.hypot(...seNovaAt(N, i, 3)) > .05) r.back++; if (k) { const p = seNovaAt(N, i, 4); if ((k > 2) !== (p[0] < 0)) r.place++; } }
      r.clump = 0; r.out = 0; r.close = 0; for (let s = 1; s <= 60; s++) { const c = seCloud(9000, s), n = c.L.map(l => { let m = 0; for (let i = 0; i < 9000; i++) if (Math.hypot(c.P[i * 6] - l.x, c.P[i * 6 + 1] - l.y) < .16) m++; return m; });
        if (Math.min(n[0], n[1], n[2]) < 1.6 * Math.max(...n.slice(3))) r.clump++; if (c.L.some(l => Math.abs(l.x) > 1.3 || Math.abs(l.y) > .75)) r.out++; for (let i = 0; i < 7; i++) for (let j = 0; j < i; j++) if (Math.hypot(c.L[i].x - c.L[j].x, c.L[i].y - c.L[j].y) < .45) r.close++; }
      return r; });
    ok('Black hole: same pull, smaller target. The star catches 0 to 80, the black hole only 0 and 20, and 160 gets away from both', e.star === 'in,in,in,in,in,loop,loop,far,away' && e.hole === 'in,in,loop,loop,loop,loop,loop,far,away', e.star + ' / ' + e.hole);
    ok('Black hole: thrown specks follow the true ellipse and take the true time', e.off < .01, String(e.off));
    ok('Supernova: five layers in order, core stays, nothing jumps, light stuff to the sun and heavy stuff to the planet', !e.layers && !e.nan && !e.back && !e.place && e.jump < 1e-4 && e.kinds.every(n => n > 500), JSON.stringify(e));
    ok('Nebula: in 60 clouds, the three star clumps are plainly the thickest, in view and apart', !e.clump && !e.out && !e.close, `${e.clump} ${e.out} ${e.close}`);
  }
  /* 9d. Pond: measured in the water itself */
  { const w = await page.evaluate(async () => { for (const f of WAVES_FILES) await loadPart(f); const r = {};
      let q = pdPool(); q.pebble(0, 0); r.sum = Math.abs(q.u.reduce((a, b) => a + b, 0)) / q.u.reduce((a, b) => a + Math.abs(b), 0);
      const best = [[0, 0], [0, 0]]; r.round = 0; for (let i = 0; i < 200; i++) { q.step(); [.4, .8].forEach((x, k) => { const h = -q.height(x, 0); if (h > best[k][0]) best[k] = [h, q.t]; }); if (i === 100) { const e = 1 / 128, a = q.height(.5 + e, e); r.round = Math.abs(a - q.height(e, .5 + e)) + Math.abs(a - q.height(-.5 - e, -e)); } }
      r.speed = .4 / (best[1][1] - best[0][1]); while (!q.still() && q.t < 40) q.step(); r.still = q.t;
      // two rings pass through each other: two at once is exactly one plus the other
      const A = pdPool(), B = pdPool(), C = pdPool(); A.pebble(-.7, 0); B.pebble(.7, 0); C.pebble(-.7, 0); C.pebble(.7, 0); for (let i = 0; i < 300; i++) for (const p of [A, B, C]) p.step(); r.pass = 0; for (let k = 0; k < C.u.length; k++) r.pass = Math.max(r.pass, Math.abs(C.u[k] - A.u[k] - B.u[k]));
      q = pdPool(); q.dip = true; for (let i = 0; i < 600; i++) q.step(); r.quiet = r.loud = r.nq = r.nl = r.share = r.n = 0;
      for (let x = -1.1; x <= 1.1; x += .05) for (let y = -.7; y <= .7; y += .05) { const a = Math.hypot(x + .35, y), c = Math.hypot(x - .35, y); if (Math.min(a, c) < .2) continue; const d = Math.abs(a - c) / PD_LONG, f = Math.abs(d - Math.round(d)), b = pdBusy(q, x, y); r.n++; if (b <= .38) r.share++; if (f > .47) { r.nq++; if (b <= .38) r.quiet++; } if (f < .05 && d < 1.5) { r.nl++; if (b > .38) r.loud++; } }
      r.share /= r.n; for (let i = 0; i < 6000; i++) q.step(); r.max = Math.max(...q.u); q = pdPool(); q.edges(true); q.dip = true; for (let i = 0; i < 6000; i++) q.step(); r.wall = Math.max(...q.u);
      r.tap = 0; for (const [x, y] of [[0, 0], [1.4, .9], [-1.4, -.9], [.3, -.6]]) { const p = pdUnder(...pdSeen(x, y, 0)); r.tap = Math.max(r.tap, Math.hypot(p[0] - x, p[1] - y)); } return r; });
    ok('Pond: rings are round, travel at the set speed, and the water comes to rest', w.round < 1e-3 && Math.abs(w.speed - .6) < .04 && w.sum < .01 && w.still < 12, JSON.stringify(w));
    ok('Pond: two rings pass through each other and come out unchanged', w.pass < 1e-5, String(w.pass));
    ok('Pond: spots half a wave out of step are quiet, spots in step are not', w.quiet === w.nq && w.loud === w.nl && w.nq > 20 && w.nl > 20, `${w.quiet}/${w.nq} ${w.loud}/${w.nl}`);
    ok('Pond: quiet spots are findable but not everywhere, and the water never runs away', w.share > .12 && w.share < .3 && w.max < .15 && w.wall < .5, `${w.share} ${w.max} ${w.wall}`);
    ok('Pond: a tap lands where the finger is', w.tap < 1e-9, String(w.tap));
  }
  /* 9e. Dust Log */
  { const d = await page.evaluate(async () => { await loadPart('dust-log-data.js'); await loadPart('dust-log.js'); const D = DUST_LOG, P = D.from.map(f => f[0]); return { n: D.specks.length, ids: new Set(D.specks.map(s => s.id)).size, ok: D.specks.every(s => P.includes(s.from) && s.story && s.find && s.sign), bang: D.specks.filter(s => s.from === 'bang').map(s => s.id).join(), crash: D.specks.filter(s => s.from === 'crash').map(s => s.id).join() }; });
    ok('Dust Log: six specks, and only hydrogen is from the Big Bang', d.n === 6 && d.ids === 6 && d.ok && d.bang === 'hydrogen' && d.crash === 'gold', JSON.stringify(d)); }
  /* 10. Two Waves */
  { const tw = await page.evaluate(async () => {
      await loadPart('two-waves-data.js'); await loadPart('two-waves.js'); const D = TW_DATA, r = { sum: 0, height: 0, one: [] };
      const W = (two, slide, long = 1, dir = 'same') => ({ two, slide, long, dir });
      for (const two of [0, 6, 10]) for (let s = 0; s <= 100; s++) { const w = W(two, s / 100); r.height = Math.max(r.height, Math.abs(twHeight(w) - twTallest(w, 0)));
        for (const x of [.1, 2.7, 5.9]) { const v = twAt(w, x, 1.3), a = 10 * Math.sin(2 * Math.PI * (x - .65)), b = two * Math.sin(2 * Math.PI * (x - .65 - s / 100)); r.sum = Math.max(r.sum, Math.abs(v[0] - a), Math.abs(v[1] - b), Math.abs(v[2] - a - b)); } }
      // every place on the slider that is accepted gives the height the job asks for, every other place does not
      const want = [h => h > 19.95, h => h < .7, h => Math.abs(h - 10) < 1, h => h < 4.1];
      r.jobs = D.tasks.map((T, n) => { let bad = 0, hit = 0; for (let s = 0; s <= 100; s++) { const ok = twSlid(T, s / 100); if (ok) hit++; if (ok !== want[n](twHeight(W(T.two, s / 100)))) bad++; } return { bad, hit, best: twHeight(W(T.two, T.show)), start: T.from != null && twSlid(T, T.from) }; });
      const T = D.tries.map(q => q.set), still = [], moves = []; for (let t = 0; t < 8; t += .1) { still.push(Math.abs(twAt(T[0], 0, t)[2] - 0) + Math.abs(twAt(T[0], 2.5, t)[2])); moves.push(Math.abs(twAt(T[0], .25, t)[2])); }
      r.still = Math.max(...still); r.moves = Math.max(...moves); r.flat = Math.max(...[0, 1, 2.3, 7].map(t => twTallest(T[2], t)));
      const env = []; for (let k = 0; k < 6; k++) { let m = 0; for (let i = 0; i <= 200; i++) m = Math.max(m, Math.abs(twAt(T[1], k + i / 200, 0)[2])); env.push(m); } r.beat = [Math.max(...env), Math.min(...env)];
      return r; });
    ok('Two Waves: the yellow wave is always the plain sum of the other two', tw.sum < 1e-9, String(tw.sum));
    ok('Two Waves: the height shown matches the tallest point of the added wave', tw.height < .01, String(tw.height));
    ok('Two Waves: each job accepts exactly the slides that give its height', tw.jobs.every(j => !j.bad && j.hit && !j.start), JSON.stringify(tw.jobs));
    ok('Two Waves: the four jobs come to 20, 0, 10 and 4', tw.jobs.map(j => j.best.toFixed(3)).join() === '20.000,0.000,10.000,4.000');
    ok('Two Waves: Still points stand still while others swing 20 high; Silence stays flat; Loud and soft swells and fades', tw.still < 1e-9 && tw.moves > 19.9 && tw.flat < 1e-9 && tw.beat[0] > 19 && tw.beat[1] < 11, JSON.stringify(tw));
  }
  /* 11. Hear it: the real sound, worked out without a speaker and measured */
  { const h = await page.evaluate(async () => {
      await loadPart('two-waves-sound.js'); const R = 44100;
      const play = async o => { const c = new OfflineAudioContext(2, R * 3, R), v = twVoice(c, c.destination, o); v.key(1); const b = (await c.startRendering()).getChannelData(0);
        const rms = (a, z) => { let q = 0; for (let i = a * R | 0; i < (z * R | 0); i++) q += b[i] * b[i]; return Math.sqrt(q / ((z - a) * R)); };
        let up = 0, peak = 0; for (let i = R; i < 2 * R; i++) { if (b[i - 1] < 0 && b[i] >= 0) up++; } for (const x of b) peak = Math.max(peak, Math.abs(x));
        const env = []; for (let t = 1; t < 2.99; t += .02) env.push(rms(t, t + .02)); const top = Math.max(...env), low = Math.min(...env); let dips = 0, was = false; for (const e of env) { const d = e < top * .5; if (d && !was) dips++; was = d; }
        return { loud: rms(1, 2), up, peak, dips, low: low / top }; };
      const r = { ends: [twPitch(0), twPitch(.5), twPitch(1)], silent: [], pitch: [], throb: [] }; r.full = await play({ f: 440 }); r.third = await play({ f: 440, slide: 1 / 3 });
      for (const f of [220, 440, 880, 317]) { r.silent.push((await play({ f, slide: .5 })).loud); r.pitch.push(Math.abs((await play({ f })).up - f)); }
      for (const d of [1, 2, 5]) { const q = await play({ f: 440, apart: d }); r.throb.push([d, q.dips, q.low]); }
      r.stats = TW_SOUND.made; return r; });
    ok('Hear it: the strip runs from A 220 to A 440 to A 880', h.ends.map(Math.round).join() === '220,440,880');
    ok('Hear it: the pitch you hear is the pitch shown', h.pitch.every(e => e <= 1), h.pitch.join());
    ok('Hear it: lined up is loud, half a wave out is true silence at every pitch', h.full.loud > .05 && h.silent.every(x => x < h.full.loud / 1000), JSON.stringify([h.full.loud, h.silent]));
    ok('Hear it: a third of a wave out is quieter than lined up, but still heard', h.third.loud < h.full.loud * .8 && h.third.loud > h.full.loud * .3, `${h.third.loud} of ${h.full.loud}`);
    ok('Hear it: 1, 2 and 5 faster throb 1, 2 and 5 times a second', h.throb.every(([d, n]) => Math.abs(n - 2 * d) <= 1), JSON.stringify(h.throb));
    ok('Hear it: never louder than about a third of full volume', h.full.peak < .45, String(h.full.peak));
  }
  ok('no errors on the page', !errors.length, errors.join(' | '));
  await browser.close();
  console.log(`Orbit Lab checks: ${passes} passed, ${fails} failed.`);
  process.exit(fails ? 1 : 0);
})();
