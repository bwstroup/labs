/* Orbit Lab: Big Numbers, a Number Telescope tab (Explore). Words and numbers are in big-numbers-data.js.
   Four parts: Ladder (cards for the numbers above 999,999), Rice on the chessboard, Name the zeros, Archimedes' sand.
   Numbers this big pass a JavaScript number's limits, so the maths here uses BigInt. */

const BN_SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function bnSup(n) { return String(n).replace(/\d/g, d => BN_SUP[d]); }
function bnCommas(s) { return String(s).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
/* a long number written out: each group of three is kept whole, and a line may break only after a comma */
function bnDigitsEl(s, cls = '', attrs = {}) { const g = bnCommas(s).split(','), out = [];
  g.forEach((x, i) => { if (i) out.push('\u200B'); out.push(el('span', { class: 'bn-g' }, x + (i < g.length - 1 ? ',' : ''))); });
  return el('div', { class: 'bn-digits' + (cls ? ' ' + cls : ''), ...attrs }, out); }
function bnS() { return NTS().big; }
/* round to a few significant figures, then write with commas */
function bnSig(x, p) { if (x >= 1e21) return x.toPrecision(p); const r = Number(x.toPrecision(p)); return r.toLocaleString('en-US', { maximumFractionDigits: 3 }); }

/* ---------- the numbers ---------- */
function bnBig(it) { /* BigInt value, or null when it has too many digits to write out */
  if (it.v) return BigInt(it.v);
  const [b, e, m] = it.pow; if (e * Math.log10(b) > 400) return null;
  return BigInt(b) ** BigInt(e) - BigInt(m);
}
function bnStr(it) { const v = bnBig(it); return v == null ? null : v.toString(); }
function bnDigits(it) {
  if (it.v) return it.v.length;
  const [b, e, m] = it.pow; if (b === 10 && m === 0) return e + 1;
  const s = bnStr(it); return s ? s.length : Math.floor(e * Math.log10(b)) + 1; /* 2^e − 1 has the same digits as 2^e */
}
function bnLog10(it) { if (it.v) return Math.log10(Number(it.v)); const [b, e] = it.pow; return e * Math.log10(b); }
function bnLabel(it) { if (it.v) return bnCommas(it.v); const [b, e, m] = it.pow; return `${b}${bnSup(e)}${m ? ' − ' + m : ''}`; }
/* for headings: the title font has no raised digits, so the exponent is a real <sup> */
function bnLabelEl(it) { if (it.v) return bnCommas(it.v); const [b, e, m] = it.pow; return el('span', { 'aria-label': bnLabel(it) }, String(b), el('sup', {}, bnCommas(e)), m ? ' − ' + m : ''); }
function bnPowEl(k) { return el('span', { 'aria-label': `10${bnSup(k)}` }, '10', el('sup', {}, String(k))); }
function bnNameOf(it) {
  if (it.name) return it.name;
  if (it.pow && it.pow[0] === 10 && !it.pow[2]) { const n = BN_DATA.names.find(x => x[1] === it.pow[1]); if (n) return 'a ' + n[0]; }
  return null;
}
function bnModPow(b, e, m) { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; }
function bnIsPrimeBig(n) { /* Miller–Rabin with the first 12 primes as bases: exact for every n below 3.3 × 10²⁴ */
  if (n < 2n) return false;
  const P = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
  for (const p of P) { if (n === p) return true; if (n % p === 0n) return false; }
  if (n >= 3317044064679887385961981n) return null;
  let d = n - 1n, r = 0; while (!(d & 1n)) { d >>= 1n; r++; }
  outer: for (const a of P) { let x = bnModPow(a, d, n); if (x === 1n || x === n - 1n) continue;
    for (let i = 1; i < r; i++) { x = x * x % n; if (x === n - 1n) continue outer; } return false; }
  return true;
}
function bnPrime(it) { /* true, false, or null (not known here) */
  if (it.prime != null) return it.prime;
  if (it.pow && it.pow[0] === 10 && !it.pow[2]) return false;
  const v = bnBig(it); return v == null ? null : bnIsPrimeBig(v);
}
function bnEven(it) { if (it.v) return +it.v.slice(-1) % 2 === 0; const [b, , m] = it.pow; return (b % 2 === 0) !== (m % 2 === 1); }
function bnDigitSum(it) { const s = bnStr(it); return s ? [...s].reduce((a, d) => a + +d, 0) : null; }
function bnKinds(it) { const k = [], nm = bnNameOf(it), p = bnPrime(it); if (nm) k.push(nm); k.push(bnEven(it) ? 'even' : 'odd'); if (p === true) k.push('prime'); else if (p === false) k.push('not prime'); return k; }

/* how long to count to it, saying one number a second */
const BN_YEAR = 31557600; /* seconds in a year of 365¼ days */
const BN_UNIVERSE_YEARS = 13.8e9;
function bnCount(it) {
  const L = bnLog10(it);
  if (L < 15) { const n = Number(bnBig(it));
    if (n < 60) return `${n} seconds`;
    if (n < 3600) return `about ${bnSig(n / 60, 2)} minutes`;
    if (n < 86400) return `about ${bnSig(n / 3600, 2)} hours`;
    if (n < BN_YEAR) return `about ${bnSig(n / 86400, 2)} days`; }
  const Ly = L - Math.log10(BN_YEAR);
  if (Ly < Math.log10(BN_UNIVERSE_YEARS)) return `about ${bnSig(10 ** Ly, 2)} years`;
  const Lt = Ly - Math.log10(BN_UNIVERSE_YEARS);
  if (Lt < 6) return `about ${bnSig(10 ** Lt, 2)} times as long as the universe has been around (13.8 billion years)`;
  return `far longer than the universe has been around: the number of years alone is ${bnCommas(Math.floor(Ly) + 1)} digits long`;
}

/* ---------- a big number's card ---------- */
function bnCard(i) {
  const it = BN_DATA.ladder[i], s = bnS(), str = bnStr(it), digits = bnDigits(it), p = bnPrime(it), ds = bnDigitSum(it);
  s.seen[i] = 1; save();
  const factors = p === true ? 'Prime: only 1 and itself divide it.' : it.factors || null;
  return el('div', { class: 'panel nf-card bn-card', 'aria-live': 'polite' },
    el('h2', { class: 'bn-head' }, bnLabelEl(it)),
    el('div', { class: 'nf-kinds', 'aria-label': 'What kind of number' }, bnKinds(it).map(x => el('span', { class: 'nf-kind' }, x))),
    el('dl', { class: 'nf-rows' },
      it.pow && str ? [el('dt', {}, 'Written out'), el('dd', {}, bnDigitsEl(str))] : null,
      el('dt', {}, 'Digits'), el('dd', {}, `${bnCommas(digits)} ${digits === 1 ? 'digit' : 'digits'}`),
      factors ? [el('dt', {}, 'Factors'), el('dd', {}, factors)] : null,
      ds != null ? [el('dt', {}, 'Digit sum'), el('dd', {}, String(ds))] : null,
      el('dt', {}, 'Counting to it'), el('dd', {}, bnCount(it))),
    el('p', { class: 'nf-fun' }, it.fact),
    el('div', { class: 'row' }, ntDadButton(() => ({ kind: 'fact', title: `Big number: ${bnLabel(it)}`, lines: [bnKinds(it).join(', '), it.fact, `Counting to it: ${bnCount(it)}.`] }))));
}

/* ---------- the tab ---------- */
function ntBig(box) {
  const s = bnS(); if (!BN_DATA.parts.some(p => p[0] === s.part)) s.part = 'ladder';
  say('hero', BN_DATA.pix[s.part]);
  box.append(el('div', { class: 'mode-tabs bn-parts', role: 'group', 'aria-label': 'Big Numbers parts' },
    BN_DATA.parts.map(([k, lab]) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(s.part === k), onclick: () => { SFX.tap(); s.part = k; save(); startNT(); } }, lab))));
  ({ ladder: bnLadder, rice: bnRice, zeros: bnZeros, sand: bnSand })[s.part](box);
}

function bnLadder(box) {
  const s = bnS(), L = BN_DATA.ladder; if (!(s.i >= 0 && s.i < L.length)) s.i = 0;
  const go = i => { SFX.tap(); s.i = i; save(); startNT(); };
  const rung = (it, i) => { const nm = bnNameOf(it); const lab = nm ? nm.replace(/^an? /, '') : bnLabel(it);
    return el('button', { class: 'chip bn-rung' + (s.seen[i] ? ' seen' : ''), type: 'button', 'aria-pressed': String(s.i === i), 'aria-label': `${bnLabel(it)}${nm ? ', ' + nm : ''}`, onclick: () => go(i) }, lab); };
  const seen = L.filter((_, i) => s.seen[i]).length + (s.seen[s.i] ? 0 : 1);
  box.append(el('div', { class: 'panel nt-ctl' },
    el('div', { class: 'row nt-aim' },
      el('button', { class: 'btn alt nt-step', type: 'button', disabled: s.i <= 0, onclick: () => go(s.i - 1) }, '◀ Smaller'),
      el('button', { class: 'btn alt nt-step', type: 'button', disabled: s.i >= L.length - 1, onclick: () => go(s.i + 1) }, 'Bigger ▶')),
    el('div', { class: 'bn-ladder', role: 'group', 'aria-label': 'The ladder, smallest first' }, L.map(rung)),
    el('div', { class: 'label' }, `Rungs seen: ${seen} of ${L.length}`)),
    bnCard(s.i));
}

/* ---------- rice on the chessboard ---------- */
function bnRiceWeight(grains) { /* grains: BigInt. Returns [weight words, about how much] */
  const R = BN_DATA.rice, g = Number(grains) * R.grainMg / 1000, kg = g / 1000, t = kg / 1000;
  const w = g < 1 ? 'less than 1 gram' : g < 1000 ? `${bnSig(g, 2)} grams` : kg < 1000 ? `${bnSig(kg, 2)} kilograms` : `${bnSig(t, 2)} tonnes`;
  let about;
  if (grains < 40n) about = 'a few grains';
  else if (g < 10) about = 'a pinch';
  else if (g < 1000) about = 'less than one 1 kg bag from the shop';
  else if (kg < 1000) about = `about ${bnSig(kg, 2)} bags of rice from the shop (1 kg each)`;
  else if (t < 1e6) about = `about ${bnSig(t / 25, 2)} big trucks full (25 tonnes each)`;
  else { const y = t / R.harvestTonnes; about = y >= 1 ? `about ${bnSig(y, 1)} years of the whole world’s rice harvest` : `about ${bnSig(y * 365, 1)} days of the whole world’s rice harvest`; }
  return [w, about];
}
function bnRiceSquare(k) { /* square k from 1 to 64 */
  const on = 2n ** BigInt(k - 1), sofar = 2n ** BigInt(k) - 1n, before = sofar - on;
  return { on, sofar, before, weight: bnRiceWeight(sofar) };
}
function bnRice(box) {
  const s = bnS(); if (!(s.rice >= 0 && s.rice <= 64)) s.rice = 0;
  const set = k => { SFX.tap(); s.rice = Math.max(0, Math.min(64, k)); save(); startNT(); };
  const k = s.rice;
  const board = el('div', { class: 'bn-rice', role: 'group', 'aria-label': 'Chessboard, 64 squares' },
    Array.from({ length: 64 }, (_, j) => { const n = j + 1, r = Math.floor(j / 8), dark = (r + j) % 2 === 1;
      return el('button', { class: 'bn-sq' + (dark ? ' dk' : '') + (n <= k ? ' on' : '') + (n === k ? ' cur' : ''), type: 'button', 'data-sq': String(n), 'aria-label': `Square ${n}`, 'aria-pressed': String(n <= k), onclick: () => set(n) }, String(n)); }));
  let read;
  if (!k) read = el('p', { class: 'label nt-note' }, 'Tap square 1 to put down the first grain, or any square to jump there.');
  else { const q = bnRiceSquare(k);
    read = [el('dl', { class: 'nf-rows' },
      el('dt', {}, 'Square'), el('dd', {}, `${k} of 64`),
      el('dt', {}, 'On this square'), el('dd', {}, `${bnCommas(q.on)} ${q.on === 1n ? 'grain' : 'grains'}`),
      el('dt', {}, 'Grains so far'), el('dd', {}, bnCommas(q.sofar)),
      el('dt', {}, 'They weigh'), el('dd', {}, q.weight[0]),
      el('dt', {}, 'How much'), el('dd', {}, q.weight[1])),
      el('p', { class: 'nf-fun' }, k === 1 ? 'The first square: 1 grain. The king smiles.' : `Square ${k} holds ${bnCommas(q.on)}. ${k === 2 ? 'The square' : k === 3 ? 'Both squares' : `All ${k - 1} squares`} before it ${k === 2 ? 'holds' : 'hold'} ${bnCommas(q.before)}${k === 2 ? '' : ' together'}: one grain fewer. ${BN_DATA.rice.twist}`),
      el('div', { class: 'row' }, ntDadButton(() => ({ kind: 'fact', title: `Rice on the chessboard: square ${k}`, lines: [`On square ${k}: ${bnCommas(q.on)} grains.`, `So far: ${bnCommas(q.sofar)} grains, ${q.weight[0]}: ${q.weight[1]}.`] })))]; }
  box.append(el('div', { class: 'panel nt-ctl' },
    el('div', { class: 'row nt-aim' },
      el('button', { class: 'btn alt nt-step', type: 'button', disabled: k <= 0, onclick: () => set(k - 1) }, '◀ Back one'),
      el('button', { class: 'btn alt nt-step', type: 'button', disabled: k >= 64, onclick: () => set(k + 1) }, 'Next square ▶')),
    el('div', { class: 'row nt-aim' },
      el('button', { class: 'chip', type: 'button', disabled: k >= 64, onclick: () => set(64) }, 'Fill the whole board'),
      el('button', { class: 'chip', type: 'button', disabled: k <= 0, onclick: () => set(0) }, 'Empty the board'))),
    el('div', { class: 'panel nt-boardpanel' }, board),
    el('div', { class: 'panel nf-card bn-read', 'aria-live': 'polite' }, read, el('p', { class: 'label nt-note' }, BN_DATA.rice.note)));
}

/* ---------- name the zeros ---------- */
let BN_Z = null; /* the round in play; not saved */
function bnZeroRound() {
  const N = BN_DATA.names, pickFrom = a => a[ri(0, a.length - 1)], small = N.slice(0, 3), mid = N.slice(3, 10), huge = N.slice(10);
  const qs = [], used = new Set(); const add = (pool, type) => { let n, g = 0; do { n = pickFrom(pool); g++; } while (used.has(n[0] + type) && g < 30); used.add(n[0] + type); qs.push({ name: n[0], z: n[1], type }); };
  add(small, 'name'); add(small, 'zeros'); add(small, 'name'); add(mid, 'zeros'); add(mid, 'name'); add(mid, 'zeros'); add(huge, 'name'); add(huge, 'zeros');
  return { qs, q: 0, wrong: 0, tries: 0, answered: false };
}
function bnZeroChoices(Q) {
  const N = BN_DATA.names;
  if (Q.type === 'name') { const i = N.findIndex(n => n[0] === Q.name), near = N.filter((n, j) => j !== i && Math.abs(j - i) <= 3).map(n => n[0]);
    const pick = near.sort(() => Math.random() - 0.5).slice(0, 3); return [Q.name, ...pick].sort((a, b) => N.findIndex(n => n[0] === a) - N.findIndex(n => n[0] === b)); }
  const c = new Set([Q.z]); for (const d of [3, -3, 1, -1, 6, -6]) { if (c.size >= 4) break; if (Q.z + d > 0) c.add(Q.z + d); }
  return [...c].sort((a, b) => a - b).map(String);
}
function bnZeros(box) {
  const s = bnS(); if (!BN_Z) BN_Z = bnZeroRound(); const Z = BN_Z, Q = Z.qs[Z.q];
  const digits = '1' + '0'.repeat(Q.z), hint = Q.type === 'name' ? BN_DATA.zeros.hintName : BN_DATA.zeros.hintZeros;
  const opts = el('div', { class: 'bn-choices', role: 'group', 'aria-label': 'Answers' });
  const after = el('div', { class: 'bn-after', 'aria-live': 'polite' });
  const finish = () => { const first = !s.zerosDone; s.zerosDone = (s.zerosDone || 0) + 1; if (s.zerosBest == null || Z.wrong < s.zerosBest) s.zerosBest = Z.wrong; save();
    const stars = !first ? 1 : Z.wrong === 0 ? 3 : Z.wrong <= 2 ? 2 : 1; BN_Z = null;
    ntDone({ title: 'Zeros named!', lines: [`${BN_DATA.zeros.rounds} big numbers, ${Z.wrong === 0 ? 'every one right first time' : `${Z.wrong} wrong ${Z.wrong === 1 ? 'try' : 'tries'} on the way`}.`, 'The shortcut: count the groups of three zeros, not the zeros.'], stars, next: () => startNT(), nextLabel: 'Play again' }); };
  const showAfter = () => { after.textContent = '';
    after.append(el('p', { class: 'nf-fun' }, `Yes: 1 with ${Q.z} zeros is a ${Q.name}.`),
      el('div', { class: 'row' },
        el('button', { class: 'btn', type: 'button', onclick: () => { SFX.tap(); if (Z.q + 1 >= Z.qs.length) return finish(); Z.q++; Z.tries = 0; Z.answered = false; startNT(); } }, Z.q + 1 >= Z.qs.length ? 'Finish' : 'Next number ▶'),
        ntDadButton(() => ({ kind: 'fact', title: `A ${Q.name}`, lines: [`1 with ${Q.z} zeros.`, bnCommas(digits).length <= 60 ? bnCommas(digits) : `${Math.floor(Q.z / 3)} groups of three zeros${Q.z % 3 ? ` and ${Q.z % 3} more` : ''}.`] })))); };
  for (const o of bnZeroChoices(Q)) {
    const right = Q.type === 'name' ? o === Q.name : +o === Q.z;
    opts.append(el('button', { class: 'btn alt bn-choice', type: 'button', disabled: Z.answered, onclick: e => { const b = e.currentTarget;
      if (right) { b.classList.add('right'); anim(b, 'pop'); SFX.ok(); Z.answered = true; opts.querySelectorAll('button').forEach(x => x.disabled = true); sayLine('cheer'); showAfter(); }
      else { Z.wrong++; Z.tries++; b.disabled = true; anim(b, 'wiggle'); SFX.no(); say('enc', `Not that one. ${hint}`); } } }, Q.type === 'name' ? o : `${o} zeros`));
  }
  box.append(el('div', { class: 'panel nt-ctl' },
    el('div', { class: 'label' }, `Number ${Z.q + 1} of ${Z.qs.length}${s.zerosDone ? ` · best round: ${s.zerosBest} wrong` : ''}`),
    bnDigitsEl(digits, 'bn-big', { 'aria-label': `1 followed by ${Q.z} zeros` }),
    el('h3', { class: 'bn-q' }, Q.type === 'name' ? 'What is this number called?' : `This is a ${Q.name}. How many zeros does it have?`),
    opts, after));
  if (Z.answered) showAfter();
}

/* ---------- Archimedes' sand: powers of ten ---------- */
function bnLow(t) { return /^Archimedes/.test(t) ? t : t[0].toLowerCase() + t.slice(1); }
function bnSandAt(k) { /* the landmark at k, or the nearest below and above */
  const L = BN_DATA.sand; return { at: L.find(x => x.k === k) || null, below: [...L].reverse().find(x => x.k < k) || null, above: L.find(x => x.k > k) || null };
}
function bnSand(box) {
  const s = bnS(); if (!(s.sand >= 0 && s.sand <= 100)) s.sand = 6;
  const set = k => { s.sand = Math.max(0, Math.min(100, k)); save(); startNT(); };
  const k = s.sand, nm = BN_DATA.names.find(n => n[1] === k), lm = bnSandAt(k), digits = '1' + '0'.repeat(k);
  const slider = el('input', { type: 'range', min: '0', max: '100', step: '1', value: String(k), class: 'nt-range', 'aria-label': 'Power of ten, 0 to 100' });
  slider.addEventListener('change', () => { SFX.tap(); set(+slider.value); });
  box.append(el('div', { class: 'panel nt-ctl' },
    el('label', { class: 'nt-slide' }, el('span', { class: 'label' }, 'Zeros'), slider, el('b', {}, String(k))),
    el('div', { class: 'row nt-aim' },
      el('button', { class: 'btn alt nt-step', type: 'button', disabled: k <= 0, onclick: () => { SFX.tap(); set(k - 1); } }, '◀ One zero fewer'),
      el('button', { class: 'btn alt nt-step', type: 'button', disabled: k >= 100, onclick: () => { SFX.tap(); set(k + 1); } }, 'One zero more ▶')),
    el('div', { class: 'bn-landmarks', role: 'group', 'aria-label': 'Jump to a landmark' }, BN_DATA.sand.map(x => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(x.k === k), onclick: () => { SFX.tap(); set(x.k); } }, x.s)))),
    el('div', { class: 'panel nf-card bn-read', 'aria-live': 'polite' },
      el('h2', { class: 'bn-head' }, bnPowEl(k)),
      nm ? el('div', { class: 'nf-kinds' }, el('span', { class: 'nf-kind' }, 'a ' + nm[0])) : null,
      el('p', { class: 'label nt-note' }, k === 0 ? '1, with no zeros at all.' : `1 followed by ${k} ${k === 1 ? 'zero' : 'zeros'}. Ten times the step below.`),
      bnDigitsEl(digits),
      lm.at ? el('p', { class: 'nf-fun' }, lm.at.text) : el('p', { class: 'nf-fun bn-between' }, `Between landmarks. Below: 10${bnSup(lm.below.k)}, ${bnLow(lm.below.s)}.${lm.above ? ` Above: 10${bnSup(lm.above.k)}, ${bnLow(lm.above.s)}.` : ''}`),
      el('div', { class: 'row' }, ntDadButton(() => ({ kind: 'fact', title: `10${bnSup(k)}: 1 and ${k} zeros`, lines: [lm.at ? lm.at.text : `Between ${bnLow(lm.below.s)} and ${lm.above ? bnLow(lm.above.s) : 'a googol'}.`] })))));
}

window.__bn = { bnBig, bnStr, bnDigits, bnLabel, bnNameOf, bnPrime, bnIsPrimeBig, bnEven, bnDigitSum, bnKinds, bnCount, bnRiceSquare, bnRiceWeight, bnZeroRound, bnZeroChoices, bnSandAt };
