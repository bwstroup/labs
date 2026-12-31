/* Number checker for the apps on the shared study engine. Run: node tools/check_numbers.js
   For every engine app (and the engine specimen):
     1. every model's known-value checks: model.checks = [[what, got, want, tolerance], ...]
     2. every card's model builds its picture from the card's own settings, with a readout
     3. every practice generator gives 200 well-formed questions
     4. every equation (TeX) in the cards and in the live equation boxes is drawn by KaTeX without an error
     5. the app's own tests/check.js, if it has one
   Then runs tests/check.js for any other app that has one (apps not on the engine, such as Money Lab).
   Exit code 1 if anything fails. */
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const katex = require(path.join(ROOT, 'shared/vendor/katex/katex.min.js'));
let fails = 0, passes = 0;
const ok = (what, cond, detail = '') => { if (cond) passes++; else { fails++; console.log(`  FAIL ${what}${detail ? ': ' + detail : ''}`); } };

const apps = fs.readdirSync(ROOT).filter(d => {
  const p = path.join(ROOT, d, 'index.html');
  return fs.existsSync(p) && /shared\/engine\/v\d+\/engine\.js/.test(fs.readFileSync(p, 'utf8'));
}).map(d => path.join(ROOT, d));
if (fs.existsSync(path.join(ROOT, 'tools/engine-specimen'))) apps.push(path.join(ROOT, 'tools/engine-specimen'));

const texOk = (where, tex) => {
  try { katex.renderToString(tex, { throwOnError: true, displayMode: true }); ok(where, true); }
  catch (e) { ok(where, false, e.message.split('\n')[0]); }
};
const walk = (o, p, f) => { f(p, o); if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) walk(v, p ? p + '.' + k : k, f); };

for (const dir of apps) {
  const name = path.relative(ROOT, dir);
  const before = fails;
  const settingsFile = path.join(dir, 'settings.json');
  const S = fs.existsSync(settingsFile) ? JSON.parse(fs.readFileSync(settingsFile, 'utf8')) : null;
  const eng = path.join(ROOT, 'shared/engine', (S && S.engine) || 'v1');
  // a small sandbox standing in for the browser window
  const ctx = { console, Math, JSON }; ctx.window = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(eng, 'models.js'), 'utf8'), ctx, { filename: 'models.js' });
  for (const src of (S && S.scripts) || []) vm.runInContext(fs.readFileSync(path.join(dir, src), 'utf8'), ctx, { filename: src });
  const MODELS = ctx.MMModels.MODELS, GEN = ctx.MMGenerators || {};

  // 1. known values
  let nchecks = 0;
  for (const [m, model] of Object.entries(MODELS)) for (const [what, got, want, tol] of model.checks || []) {
    nchecks++; ok(`${name}: ${m}: ${what}`, Math.abs(got - want) <= tol, `got ${got}, want ${want} (within ${tol})`);
  }
  // 2-4. cards
  const cfgFile = path.join(dir, (S && S.config) || 'content/app.json');
  const topics = path.join(dir, (S && S.topics) || 'content/topics/');
  const A = JSON.parse(fs.readFileSync(cfgFile, 'utf8'));
  let nmodels = 0, ngen = 0, ntex = 0;
  for (const m of Object.values(A.modules)) for (const id of m.cards || []) {
    const t = JSON.parse(fs.readFileSync(path.join(topics, id + '.json'), 'utf8'));
    walk(t, '', (p, o) => {
      if (!o || typeof o !== 'object') return;
      if (typeof o.tex === 'string') { ntex++; texOk(`${name}/${id}: ${p} equation`, o.tex); }
      if ((o.tool === 'graph' || (o.model && !o.tool)) && o.model) {
        const model = MODELS[o.model];
        ok(`${name}/${id}: ${p} model "${o.model}" exists`, !!model);
        if (!model) return;
        nmodels++;
        try {
          const sc = model.scene(o, model.init(o));
          ok(`${name}/${id}: ${p} model draws with a readout`, !!sc.readout && (sc.svg !== undefined || (sc.x && sc.y)));
          if (sc.tex) { ntex++; texOk(`${name}/${id}: ${p} live equation`, sc.tex); }
        } catch (e) { ok(`${name}/${id}: ${p} model "${o.model}" draws`, false, e.message); }
      }
    });
    const pr = t.practice;
    if (pr && pr.generator) {
      const g = GEN[pr.generator];
      ok(`${name}/${id}: practice generator "${pr.generator}" exists`, !!g);
      if (g) {
        ngen++;
        for (let i = 0; i < 200; i++) {
          const q = g();
          const good = q && typeof q.q === 'string' && (q.answer !== undefined ? Number.isFinite(q.answer) : Array.isArray(q.opts) && Number.isInteger(q.a) && q.a >= 0 && q.a < q.opts.length);
          if (!good) { ok(`${name}/${id}: generator question ${i + 1} is well formed`, false, JSON.stringify(q)); break; }
          if (i === 199) ok(`${name}/${id}: 200 generated questions are well formed`, true);
        }
      }
    }
  }
  // 5. the app's own checks
  let own = 'none';
  const appCheck = path.join(dir, 'tests/check.js');
  if (fs.existsSync(appCheck)) {
    try { own = execFileSync('node', [appCheck], { encoding: 'utf8' }).trim().split('\n').pop(); ok(`${name}: tests/check.js`, true); }
    catch (e) { own = (e.stdout || '').trim().split('\n').filter(l => /FAIL/.test(l)).slice(0, 5).join(' | ') || e.message; ok(`${name}: tests/check.js`, false, own); }
  }
  console.log(`${name}: ${nchecks} known-value checks, ${nmodels} card models, ${ngen} generators, ${ntex} equations through KaTeX; own tests: ${own}${fails > before ? '  <-- problems above' : ''}`);
}
// apps not on the engine that bring their own number checks (for example Money Lab)
for (const d of fs.readdirSync(ROOT)) {
  const dir = path.join(ROOT, d), appCheck = path.join(dir, 'tests/check.js');
  if (apps.includes(dir) || !fs.existsSync(appCheck)) continue;
  let own;
  try { own = execFileSync('node', [appCheck], { encoding: 'utf8' }).trim().split('\n').pop(); ok(`${d}: tests/check.js`, true); }
  catch (e) { own = (e.stdout || '').trim().split('\n').filter(l => /FAIL/.test(l)).slice(0, 5).join(' | ') || e.message; ok(`${d}: tests/check.js`, false, own); }
  console.log(`${d}: own tests: ${own}`);
}
console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
