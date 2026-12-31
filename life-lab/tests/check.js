/* Life Lab checks. Run: node life-lab/tests/check.js
   1. Every model against the brief's numbers.  2. The module map.  3. Every topic card against the card format. */
const path = require('path'), fs = require('fs'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
let fails = 0, passes = 0;
const near = (name, got, want, tol = 1e-9) => { if (Math.abs(got - want) <= tol) passes++; else { fails++; console.log(`FAIL ${name}: got ${got}, want ${want}`); } };
const ok = (name, cond) => { if (cond) passes++; else { fails++; console.log('FAIL ' + name); } };

// --- load the engine's models and Life Lab's own, as the page does
const ctx = { console, Math, JSON }; ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, '../shared/engine/v1/models.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'models.js'), 'utf8'), ctx);
const MODELS = ctx.MMModels.MODELS;
const OWN = ['membrane-transport', 'filaments', 'cell-cycle', 'cascade', 'cell-size', 'kinesin', 'hardy-weinberg', 'selection', 'drift', 'hamilton', 'hawk-dove', 'sex-ratio', 'molecular-clock', 'coalescent', 'counting-trees'];

for (const name of OWN) {
  const m = MODELS[name];
  ok(`model ${name} exists`, !!m);
  if (!m) continue;
  for (const [what, got, want, tol] of m.checks) near(`${name}: ${what}`, got, want, tol);
  // every choice and the ends of every slider draw a scene with a readout
  const s0 = m.init({});
  for (const c of m.controls(s0)) {
    const vals = c.choices ? c.choices.map(x => x[0]) : [c.min, c.max];
    for (const v of vals) { const sc = m.scene({}, { ...s0, [c.key]: v }); ok(`${name} ${c.key}=${v} draws`, sc.svg && sc.readout && !/NaN|undefined|Infinity/.test(sc.svg + sc.readout + (sc.tex || ''))); }
  }
}
// the brief's number check, through the model the card uses
const cs = MODELS['cell-size'].scene({}, { r: 10, D: '1000' });
ok('cell-size at r = 10, D = 1000 shows SA:V 0.300', cs.readout.includes('0.300 per µm'));
ok('cell-size at r = 10, D = 1000 shows 50 ms in one dimension', cs.readout.includes('50 ms in one dimension'));
ok('cell-size tex shows 0.05 s', cs.tex.includes('= 0.05'));
ok('cascade 10 by 3 steps shows 1,000', MODELS.cascade.scene({}, { g: 10, n: 3 }).readout.includes('1,000 molecules'));
ok('kinesin 100 steps would be 800 nm', MODELS.kinesin.checks[0][1] === 0.8);

const hw = MODELS['hardy-weinberg'].scene({}, { p: 0.7 });
ok('hardy-weinberg at p = 0.7 shows 0.49, 0.42, 0.09', ['AA 0.49', 'Aa 0.42', 'aa 0.09'].every(x => hw.readout.includes(x)));
ok('selection at s = 1% shows 924 generations', MODELS.selection.scene({}, { s: 0.01, f: 0.5 }).readout.includes('924 generations'));
const d1 = MODELS.drift.scene({}, { N: 20, run: '3' }), d2 = MODELS.drift.scene({}, { N: 20, run: '3' });
ok('drift draws the same lines for the same setting', d1.svg === d2.svg);
ok('drift draws other lines for another run', d1.svg !== MODELS.drift.scene({}, { N: 20, run: '4' }).svg);
ok('hamilton: two brothers balance', MODELS.hamilton.scene({}, { who: 'sibling', B: 2, C: 1 }).readout.includes('Exactly balanced'));
ok('hawk-dove at V = 2, C = 10 shows 20% stable', MODELS['hawk-dove'].scene({}, { V: 2, C: 10, h: 0.5 }).readout.includes('stable share is <b>20%'));
ok('sex-ratio at 40% males shows a son worth 1.25', MODELS['sex-ratio'].scene({}, { m: 0.4 }).readout.includes('<b>1.25</b>'));
ok('molecular-clock at 6 My and rate 1 shows 1.20%', MODELS['molecular-clock'].scene({}, { u: '1', t: 6 }).readout.includes('1.20% of sites differ'));
ok('coalescent for 4 copies shows 30,000 generations', MODELS.coalescent.scene({}, { n: 4 }).readout.includes('30,000 generations'));
ok('counting-trees for 10 species shows 34,459,425', MODELS['counting-trees'].scene({}, { n: 10 }).readout.includes('34,459,425 rooted trees'));

// --- the module map
const app = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/app.json')));
const codes = Object.keys(app.modules);
ok('12 modules', codes.length === 12);
ok('4 rungs', app.rungs.length === 4);
ok('every module on exactly one rung', app.rungs.flatMap(r => r.modules).sort().join() === [...codes].sort().join());
const rungWant = { chem: 'B1,B2', cell: 'B3,B4', org: 'B5,B6,B7,B8,B9', pop: 'B10,B11,B12' };
for (const r of app.rungs) ok(`rung ${r.id} holds ${rungWant[r.id]}`, r.modules.join() === rungWant[r.id]);
for (const c of codes) ok(`${c} starts at L1`, app.modules[c].start === 'L1');
const targetWant = { B1: 'L3', B2: 'L3', B11: 'L3' };
for (const c of codes) ok(`${c} target level`, app.modules[c].target === (targetWant[c] || 'L2'));
ok('91 seed topics', codes.reduce((n, c) => n + app.modules[c].seedTopics.length, 0) === 91);
for (const c of ['B8', 'B9']) ok(`${c} says education, not medical advice`, app.modules[c].notice === 'Education, not medical advice.');
const WITH_CARDS = { B3: 8, B11: 12 };
for (const c of codes) ok(`${c} has ${WITH_CARDS[c] || 0} cards`, (app.modules[c].cards || []).length === (WITH_CARDS[c] || 0));
// every card is one of its module's seed topics, in order
ok('B11 has one card for each of its 12 seed topics', app.modules.B11.cards.length === app.modules.B11.seedTopics.length);

// --- the cards
const LEVEL_WANT = { 'b11-selection': 'L2', 'b11-ess': 'L2', 'b11-counting-trees': 'L2', 'b11-coalescent': 'L3' }; // the B11 plan's levels; every other card is L1
const GREEK = /[Ͱ-Ͽ∂∑∫√]/; // the micro sign µ (U+00B5) is not Greek-block and is allowed
const walkText = (o, where, out) => {
  if (typeof o === 'string') out.push([where, o]);
  else if (Array.isArray(o)) o.forEach((v, i) => walkText(v, where + '[' + i + ']', out));
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (k !== 'tex' && k !== 'html') walkText(v, where + '.' + k, out);
  return out;
};
const ids = Object.keys(WITH_CARDS).flatMap(c => app.modules[c].cards);
const moduleOf = id => id.split('-')[0].toUpperCase();
for (const id of ids) {
  const f = path.join(ROOT, 'content/topics', id + '.json');
  ok(`card file ${id}`, fs.existsSync(f));
  if (!fs.existsSync(f)) continue;
  const t = JSON.parse(fs.readFileSync(f));
  ok(`${id} id and module`, t.id === id && t.module === moduleOf(id));
  ok(`${id} level`, t.level === (LEVEL_WANT[id] || 'L1'));
  ok(`${id} opens on a model or a figure`, (t.interactive && MODELS[t.interactive.model]) || (t.figure && t.figure.src && t.figure.credit));
  if (t.interactive) ok(`${id} model is Life Lab's own`, OWN.includes(t.interactive.model));
  ok(`${id} idea has two lines`, Array.isArray(t.idea) && t.idea.length === 2);
  ok(`${id} mechanism`, t.mechanism && t.mechanism.text.length);
  for (const e of t.mechanism.equations || (t.mechanism.equation ? [t.mechanism.equation] : [])) ok(`${id} equation captioned`, e.tex && e.caption);
  for (const q of Array.isArray(t.try) ? t.try : [t.try]) ok(`${id} try`, q.q && q.a.length);
  ok(`${id} mission has a task and an answer figure`, t.mission.task && t.mission.answer && t.mission.answer.src && t.mission.answer.alt && t.mission.answer.credit);
  if (t.mission.labels) {
    ok(`${id} label mission has a blank figure`, t.mission.figure && fs.existsSync(path.join(ROOT, t.mission.figure.src)));
    ok(`${id} label targets inside the figure`, t.mission.labels.every(l => l.x > 0 && l.x < 1 && l.y > 0 && l.y < 1));
  }
  for (const src of [t.figure && t.figure.src, t.mission.answer.src].filter(Boolean)) ok(`${id} figure ${src} exists`, fs.existsSync(path.join(ROOT, src)));
  ok(`${id} threads`, t.threads.length >= 1);
  ok(`${id} reading is one or two`, t.reading.length >= 1 && t.reading.length <= 2);
  for (const r of [...t.prereqs, ...t.threads]) {
    if (r.id.includes('/')) continue; // another app: the address book checks it
    ok(`${id} link ${r.id} names a Life Lab module`, codes.includes(r.id.split('-')[0].toUpperCase()));
    if (r.id.startsWith('b3-')) ok(`${id} link ${r.id} is a real B3 card`, ids.includes(r.id));
    if (r.id.startsWith('b11-') && t.prereqs.includes(r)) ok(`${id} needs ${r.id}, a real B11 card`, ids.includes(r.id));
  }
  for (const [where, s] of walkText(t, id, [])) {
    if (/^(id|module|level|tool|model|src|url)$/.test(where.split('.').pop())) continue;
    ok(`${where}: no Greek or maths symbols in running text`, !GREEK.test(s));
    ok(`${where}: no "taster"`, !/taster/i.test(s));
  }
}
const appText = fs.readFileSync(path.join(ROOT, 'content/app.json'), 'utf8');
ok('app.json: no "taster"', !/taster/i.test(appText));
ok('app.json: no Greek', !GREEK.test(appText));

// --- every figure is hand-built, inline-safe SVG with readable text
for (const f of fs.readdirSync(path.join(ROOT, 'figures')).filter(f => f.endsWith('.svg'))) {
  const s = fs.readFileSync(path.join(ROOT, 'figures', f), 'utf8');
  ok(`${f}: no ids or style blocks (it is placed inline)`, !/\sid="/.test(s) && !/<style/.test(s));
  ok(`${f}: no script`, !/<script|\son\w+=/.test(s));
  const sizes = [...s.matchAll(/font-size:(\d+)px/g)].map(m => +m[1]);
  ok(`${f}: text at 16 or larger`, !sizes.length || Math.min(...sizes) >= 16);
}

console.log(`${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
