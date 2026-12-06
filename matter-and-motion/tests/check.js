/* Matter and Motion checks. Run: node matter-and-motion/tests/check.js
   1. Every graph model against known values.  2. Every topic card against the card format. */
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const { N, MODELS } = require(path.join(ROOT, '../shared/engine/v1/models.js'));
let fails = 0, passes = 0;
const near = (name, got, want, tol = 1e-6) => {
  if (Math.abs(got - want) <= tol) passes++; else { fails++; console.log(`FAIL ${name}: got ${got}, want ${want}`); }
};
const ok = (name, cond) => { if (cond) passes++; else { fails++; console.log('FAIL ' + name); } };
const PI = Math.PI;

// --- models against known values
near('derivative of sin at 0 is 1 (numeric)', N.deriv(Math.sin, 0), 1, 1e-8);
near('derivative of sin at pi is -1', N.deriv(Math.sin, PI), -1, 1e-8);
near('derivative of x^2 at 1 is 2', N.deriv(x => x * x, 1), 2, 1e-6);
near('integral of x^2 from 0 to 3 is 9', N.simpson(x => x * x, 0, 3), 9, 1e-9);
near('integral of x^2 from 1 to 2 is 7/3', N.simpson(x => x * x, 1, 2), 7 / 3, 1e-9);
near('integral of sin from 0 to pi is 2', N.simpson(Math.sin, 0, PI), 2, 1e-8);
near('sin(0.1)/0.1', Math.sin(0.1) / 0.1, 0.998334, 1e-6);
near('secant slope tends to 1', Math.sin(1e-4) / 1e-4, 1, 1e-8);
near('Taylor 2 terms at 0.5', N.taylorSin(0.5, 2), 0.4791667, 1e-6);
near('Taylor error at 0.5 is about the next term', Math.sin(0.5) - N.taylorSin(0.5, 2), 0.5 ** 5 / 120, 2e-6);
near('Taylor 7 terms at pi/2 is 1', N.taylorSin(PI / 2, 7), 1, 1e-9);
near('Fourier 3 waves at pi/2', N.fourierSquare(PI / 2, 3), (4 / PI) * (1 - 1 / 3 + 1 / 5), 1e-12);
near('Fourier 3 waves at pi/2 is about 1.103', N.fourierSquare(PI / 2, 3), 1.1035, 1e-4);
near('Fourier sum tends to 1 at pi/2', N.fourierSquare(PI / 2, 5000), 1, 2e-4);
near('Fourier first size is 4/pi', (1 / PI) * N.simpson(x => N.squareWave(x) * Math.sin(x), 0, 2 * PI, 20000), 4 / PI, 1e-3);
near('Gibbs peak about 1.179', N.maxOn(x => N.fourierSquare(x, 400), 0, 0.05, 20000), 1.17898, 1e-3);
near('straight path length is sqrt 2', N.pathLength(0), Math.SQRT2, 1e-10);
ok('bent path is longer', N.pathLength(0.1) > Math.SQRT2 && N.pathLength(-0.1) > Math.SQRT2);
near('bend up and down give equal length', N.pathLength(0.2), N.pathLength(-0.2), 1e-9);
near('unit circle: cos^2 + sin^2 = 1', Math.cos(2.4) ** 2 + Math.sin(2.4) ** 2, 1, 1e-12);

// --- every model builds a scene from its own defaults and from each card's settings
for (const [name, m] of Object.entries(MODELS)) {
  const s = m.init({}); const sc = m.scene({}, s);
  ok(`model ${name} scene`, sc.x && sc.y && sc.readout && sc.eq);
}
near('tangent model slope at 0', MODELS.tangent.scene({}, { fn: 'sin', x: 0 }).lines[0].y2 / MODELS.tangent.scene({}, { fn: 'sin', x: 0 }).lines[0].x2, 1, 1e-12);
ok('area model shows 9.00 at b = 3', MODELS.area.scene({}, { b: 3 }).readout.includes('9.00'));

// --- content checks
const app = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/app.json')));
const codes = Object.keys(app.modules);
ok('25 modules', codes.length === 25);
ok('22 modules on rungs', app.rungs.flatMap(r => r.modules).length === 22);
ok('3 cross-cutting', app.side.modules.length === 3);
const startWant = { P1: 'L2', P3: 'L2', P4: 'L2', P5: 'L2', C4: 'L2', P2: 'L3', C1: 'L3', C2: 'L3', C3: 'L3' };
for (const c of codes) ok(`start level ${c}`, app.modules[c].start === (startWant[c] || 'L1'));
const cardIds = app.modules.M2.cards;
const GREEK = /[Ͱ-Ͽ∂∑∫√]/;
const walkText = (o, where, out) => {
  if (typeof o === 'string') out.push([where, o]);
  else if (Array.isArray(o)) o.forEach((v, i) => walkText(v, where + '[' + i + ']', out));
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (k !== 'html') walkText(v, where + '.' + k, out);
  return out;
};
const allCards = {};
for (const id of cardIds) {
  const f = path.join(ROOT, 'content/topics', id + '.json');
  ok(`card file ${id}`, fs.existsSync(f));
  const t = JSON.parse(fs.readFileSync(f)); allCards[id] = t;
  ok(`${id} id matches`, t.id === id && t.module === 'M2');
  ok(`${id} level`, ['L1', 'L2', 'L3'].includes(t.level));
  ok(`${id} idea has two lines`, Array.isArray(t.idea) && t.idea.length === 2);
  ok(`${id} interactive model`, t.interactive.tool === 'graph' && MODELS[t.interactive.model]);
  ok(`${id} figure model`, MODELS[t.mechanism.figure.model]);
  ok(`${id} equation captioned`, t.mechanism.equation.html && t.mechanism.equation.caption);
  ok(`${id} try`, t.try.q && t.try.a.length);
  ok(`${id} mission`, t.mission.task && t.mission.solution.length);
  for (const s of t.mission.solution) if (s.eq) ok(`${id} solution equation captioned`, s.eq.caption);
  ok(`${id} threads`, t.threads.length >= 1);
  ok(`${id} reading is one or two`, t.reading.length >= 1 && t.reading.length <= 2);
  for (const r of [...t.prereqs, ...t.threads]) ok(`${id} link ${r.id}`, codes.includes(r.id.split('-')[0].toUpperCase()));
  for (const [where, s] of walkText(t, id, [])) {
    if (/^(id|module|level|tool|model|fn|url)$/.test(where.split('.').pop())) continue;
    ok(`${where}: no Greek or maths symbols in running text`, !GREEK.test(s));
    ok(`${where}: no "taster"`, !/taster/i.test(s));
  }
}
for (const t of Object.values(allCards)) for (const p of t.prereqs) ok(`${t.id} prereq ${p.id} exists`, !!allCards[p.id]);

console.log(`${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
