/* Setup checks. Run: node setup/tests/check.js
   1. The four jobs from the brief, plus a garage bench.  2. Every road through the finder ends well.
   3. Every number has a source, and finder.js holds none.  4. The practice answers and the bench scene. */
const path = require('path'), fs = require('fs'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
let fails = 0, passes = 0;
const ok = (name, cond, got) => { if (cond) passes++; else { fails++; console.log('FAIL ' + name + (got === undefined ? '' : ': got ' + JSON.stringify(got))); } };
const near = (name, got, want, tol = 1e-9) => ok(name, Math.abs(got - want) <= tol, got);
const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));

const ctx = { console, Math, JSON }; ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
const code = fs.readFileSync(path.join(ROOT, 'finder.js'), 'utf8');
vm.runInContext(code, ctx);
const { solve, inches, frac } = ctx.MMFinder, D = read('content/fasteners.json');
// picks answers by their words, so moving an option doesn't break the test
const road = (...starts) => { let q = D.start; const p = []; for (const s of starts) { const i = D.questions[q].opts.findIndex(o => o.t.startsWith(s)); if (i < 0) throw new Error(`no answer "${s}" to ${q}`); p.push(i); q = D.questions[q].opts[i].to; } return p; };
const SAFE = ['No. It would', 'No, or'];

// --- 1. the jobs in the brief
for (const how of ['Light', 'Heavy']) {
  const r = solve(D, { path: road(...SAFE, 'Wood', how), values: { top: 0.75, between: 0.5 } });
  ok(`bathroom shelf (${how}): at least a #8`, r.size.shank >= 0.164, r.size.name);
  near(`bathroom shelf (${how}): 2 3/4 in`, r.size.length, 2.75);
  ok(`bathroom shelf (${how}): one size up is thicker`, r.up.shank > r.size.shank);
}
for (const dir of ['pull', 'slide']) {
  const r = solve(D, { path: road(...SAFE, 'Drywall', 'No. It sticks'), values: { weight: 30, count: 2, dir } });
  ok(`coat hooks (${dir}): a toggle bolt`, r.answer.name === 'toggle bolt');
  ok(`coat hooks (${dir}): plan for 60 lb or less`, r.load.sizes.every(s => s.cap <= 60) && r.load.enough, r.load.sizes.map(s => s.cap));
}
ok('toggles plan for 59 and 60 lb', solve(D, { path: road(...SAFE, 'Drywall', 'No. It') }).load.sizes.map(s => s.cap).join() === '59,60');
for (const [job, word] of [['TV mount', 'Yes: a TV'], ['deck ledger', 'Yes: a deck'], ['gas or wiring', 'Yes: gas'], ['not sure', 'Yes, some']]) {
  const r = solve(D, { path: road(word) });
  ok(`${job}: stops`, r.type === 'stop');
  ok(`${job}: names no fastener and no size`, !r.answer && !r.size && !/\d|[¼½¾⅛⅜⅝⅞]/.test(r.stop.title + r.stop.text.join(' ')));
}
{
  const r = solve(D, { path: road(...SAFE, 'Wood', 'Heavy'), values: { place: 'treated' } });
  ok('treated lumber: hot-dip galvanized, stainless, or a box that says so', /Hot-dip galvanized or stainless/.test(r.place.title) && /only if its box names treated lumber/.test(r.place.text));
  const b = solve(D, { path: road('No. It would', 'Yes, and I can reach'), values: { top: 1.5, back: 3.5 } });
  ok('garage bench leg: bolt and lock nut', b.answer.name === 'Bolt and lock nut' && b.stack === 5);
  near('garage bench leg: 3/8 bolt sits 2 5/8 in from the end in softwood', b.end, 2.625);
}

// --- the sums, worked by hand
const wood = (id, top, between, w = 'soft') => ctx.MMFinder.screwLength(D, id, { top, between, wood: w });
near('#8, 3/4 board on a bare stud', wood('8', 0.75, 0).length, 2.25);
near('#8, 1/4 board: seven shanks wins (1.398 rounds up to 1 1/2)', wood('8', 0.25, 0).length, 1.5);
near('#10, 1/2 board (1.83 rounds up to 1 7/8)', wood('10', 0.5, 0).length, 1.875);
near('lag in softwood: eleven shanks', wood('lag14', 0.75, 0.5).depth, 2.75);
near('lag in hardwood: seven shanks', wood('lag14', 0.75, 0.5, 'hard').depth, 1.75);
{
  const load = (kind, values) => solve(D, { path: road(...SAFE, 'Concrete', kind), values }).load;
  ok('concrete plans for 150 and 187 lb pulling, 180 and 225 sliding', load('Solid', { dir: 'pull' }).sizes.map(s => s.cap).join() === '150,187' && load('Solid', { dir: 'slide' }).sizes.map(s => s.cap).join() === '180,225');
  ok('block plans for 40 and 45 lb pulling', load('Block', { dir: 'pull' }).sizes.map(s => s.cap).join() === '40,45');
  const t = load('Block', { dir: 'pull', weight: 100, count: 2 });
  ok('block: 100 lb on two is too much, needs three', !t.enough && t.need === 3, t.need);
  const u = load('Block', { dir: 'pull', weight: 90, count: 2 });
  ok('block: 45 lb each moves up to the 1/4 in', u.enough && u.size.id === 'c14');
  const w = solve(D, { path: road(...SAFE, 'Drywall', 'No. It'), values: { wall: 0.625 } }).load;
  ok('toggle in 5/8 drywall: load not checked', w.checked === false);
}
ok('fractions read like a tape', inches(2.75) === '2¾' && inches(0.5) === '½' && inches(3) === '3' && inches(1.0625) === '1¹⁄₁₆' && frac('7/64') === '⁷⁄₆₄' && inches(0) === '0');

// --- 2. every road, with every input at both ends
let roads = 0;
(function go(p) {
  const r = solve(D, { path: p });
  if (r.type === 'ask') { ok(`${r.ask} is at most the fourth question`, p.length < 4); D.questions[r.ask].opts.forEach((o, i) => go([...p, i])); return; }
  roads++;
  if (r.type === 'stop') return;
  for (const [k, i] of Object.entries(D.inputs)) for (const x of [i.min, i.max]) {
    const s = solve(D, { path: p, values: { [k]: x } });
    ok(`${r.key} with ${k} ${x} is all real numbers`, !/null|NaN/.test(JSON.stringify([s.size, s.up, s.load && s.load.each, s.load && s.load.need, s.length, s.stack, s.end].filter(v => v !== undefined))));
    if (s.size) ok(`${r.key} with ${k} ${x} is never shorter than the rule`, s.size.length >= s.size.exact - 1e-9 && s.up.shank > s.size.shank);
    if (s.load && s.load.checked) ok(`${r.key} with ${k} ${x}: the count it asks for can carry it`, s.load.need * s.load.size.cap >= s.v.weight - 1e-9);
  }
})([]);
ok('14 or more roads through the finder', roads >= 14, roads);

// --- 3. sources
let numbers = 0;
(function walk(o, where, src) {
  if (typeof o === 'number') { numbers++; ok(`${where} has a source`, src && D.sources[src], src); return; }
  if (!o || typeof o !== 'object') return;
  if (typeof o.src === 'string') src = o.src;
  if (Array.isArray(o.src)) o.src.forEach(s => ok(`${where}: source ${s} is listed`, !!D.sources[s]));
  if (o.rowsSrc) ok(`${where}: source ${o.rowsSrc} is listed`, !!D.sources[o.rowsSrc]);
  for (const [k, v] of Object.entries(o)) if (k !== 'src') walk(v, where ? where + '.' + k : k, src);
})({ ...D, sources: {} }, '', null);
for (const [k, s] of Object.entries(D.sources)) ok(`source ${k} has a name, and a page unless it is a house rule`, s.name && (s.url || ['shop', 'guide', 'app'].includes(k)));
ok('finder.js holds no sizes, loads or rules', !/0\.1[36]|0\.19|0\.21|0\.24|\b(238|247|265|241|600|720|750|900|15700)\b|[¼½¾⅛⅜⅝⅞] in/.test(code.replace(/const PLAIN.*\n/, '')));
ok('no breaking load reaches the finder’s screens', !/\.breaks/.test(code.slice(code.indexOf('The screens'))));
const ids = Object.values(D.shelf).flat().map(x => x[0]);
for (const id of [...D.screws.map(s => s.id), D.lag.id, ...D.bolts.sizes.map(b => b.id), ...Object.values(D.anchors).flatMap(a => a.sizes.map(s => s.id)), ...Object.values(D.answers).map(a => a.own).filter(Boolean)]) ok(`${id} can be ticked as owned`, ids.includes(id));

// --- 4. the cards
const bank = c => read(`content/topics/${c}.json`).practice.bank;
for (const c of ['f1-finder', 's1-setup']) for (const q of bank(c)) {
  ok(`${c}: "${q.q.slice(0, 40)}" is well formed`, q.opts.length >= 3 && q.a >= 0 && q.a < q.opts.length && q.why && new Set(q.opts).size === q.opts.length);
  if (q.check) near(`${c}: "${q.q.slice(0, 40)}" agrees with the finder`, wood(q.check.id, q.check.top, q.check.between).length, q.check.length);
}
const B = read('content/bench.json'), names = Object.values(B.principles).map(p => p.name);
ok('seven principles, seven troubles, one for one', names.length === 7 && B.troubles.map(t => t.id).sort().join() === Object.keys(B.principles).sort().join());
const asked = new Set(bank('s1-setup').map(q => q.opts[q.a]));
for (const n of names) ok(`practice covers "${n}"`, asked.has(n));
for (const q of bank('s1-setup')) for (const o of q.opts) ok(`"${o}" is one of the seven`, names.includes(o));

console.log(`${passes} passed, ${fails} failed (${roads} roads, ${numbers} sourced numbers)`);
process.exit(fails ? 1 : 0);
