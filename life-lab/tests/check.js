/* Life Lab checks. Run: node life-lab/tests/check.js
   The module map from the Stage 1 brief, the B3 cards, and the figures behind the label missions. */
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const M = require(path.join(ROOT, '../shared/engine/v1/models.js')); globalThis.MMModels = M;
require(path.join(ROOT, 'models.js'));
let fails = 0, passes = 0;
const ok = (name, cond) => { if (cond) passes++; else { fails++; console.log('FAIL ' + name); } };
const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, f)));

const app = read('content/app.json'), codes = Object.keys(app.modules);
ok('12 modules', codes.length === 12);
ok('4 rungs', app.rungs.length === 4);
ok('every module on one rung', app.rungs.flatMap(r => r.modules).sort().join() === codes.slice().sort().join());
for (const c of codes) ok(`${c} starts at L1`, app.modules[c].start === 'L1');
ok('91 seed topics', codes.reduce((n, c) => n + app.modules[c].seedTopics.length, 0) === 91);
ok('notices on B8 and B9 only', codes.filter(c => app.modules[c].notice).join() === 'B8,B9');
ok('only B3 has cards in Stage 1', codes.filter(c => app.modules[c].cards).join() === 'B3');
ok('8 B3 cards', app.modules.B3.cards.length === 8);

const labels = read('figures/labels.json');
const GREEK = /[Ͱ-Ͽ]/;
const text = (o, out = []) => { if (typeof o === 'string') out.push(o); else if (Array.isArray(o)) o.forEach(v => text(v, out)); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (!['tex', 'src', 'url', 'model'].includes(k)) text(v, out); return out; };
for (const id of app.modules.B3.cards) {
  const t = read(`content/topics/${id}.json`);
  ok(`${id}: level L1`, t.level === 'L1');
  ok(`${id}: idea in two lines`, t.idea.length === 2);
  ok(`${id}: opens on a model or a figure`, !!(t.interactive || t.figure));
  if (t.interactive) ok(`${id}: model ${t.interactive.model} exists`, !!M.MODELS[t.interactive.model]);
  ok(`${id}: no Greek letters in running text`, !text(t).some(s => GREEK.test(s)));
  const mi = t.mission;
  ok(`${id}: mission has an answer figure or worked solution`, !!(mi.answer || mi.solution));
  if (mi.mode === 'label') {
    const key = path.basename(mi.figure.src).replace('-blank.svg', '');
    ok(`${id}: labels match figures/labels.json`, JSON.stringify(mi.labels) === JSON.stringify(labels[key]));
    const blank = fs.readFileSync(path.join(ROOT, mi.figure.src), 'utf8');
    for (const l of mi.labels) ok(`${id}: blank figure does not give away "${l.text}"`, !new RegExp('>' + l.text + '<').test(blank));
  }
}
// filament widths, 1 nm = 5 px
const fil = fs.readFileSync(path.join(ROOT, 'figures/filaments.svg'), 'utf8');
for (const nm of [25, 10, 7]) ok(`filament ${nm} nm drawn`, fil.includes(`data-nm="${nm}"`));
// the brief's own check
const d = M.MODELS['diffusion-size'];
ok('diffusion model has the brief checks', d.checks.some(c => c[2] === 0.3) && d.checks.some(c => c[2] === 0.05));
console.log(`Life Lab: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
