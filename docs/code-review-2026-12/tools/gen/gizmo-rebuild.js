// Cost of rebuilding the preview world (done on every drag frame) and the overlap check (every change).
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://localhost:8766/gizmo-instr.html', { waitUntil: 'load' });
  const r = await page.evaluate(() => {
    const Core = window.GizmoCore, M = window.Matter;
    const types = Object.keys(Core.PARTS);
    const mk = n => { const pl = []; for (let i = 0; i < n; i++) pl.push({ type: types[i % types.length], x: 150 + (i % 10) * 220, y: 200 + Math.floor(i / 10) * 260, color: 0 }); return pl; };
    const time = (f, reps) => { const t0 = performance.now(); for (let i = 0; i < reps; i++) f(); return +((performance.now() - t0) / reps).toFixed(2); };
    const out = {};
    for (const n of [12, 24, 43]) {
      const pl = mk(n);
      const run = Core.createRun(M, 'sandbox', pl);
      out[n] = { bodies: M.Composite.allBodies(run.engine.world).length, createRunMs: time(() => Core.createRun(M, 'sandbox', pl), 20), overlapsMs: time(() => Core.overlaps(M, 'sandbox', pl), 5) };
      run.go(); const t0 = performance.now(); let k = 0; while (!run.done() && k < 600) { run.step(); k++; } out[n].stepMs = +((performance.now() - t0) / k).toFixed(3); out[n].steps = k;
    }
    // step() helper overhead: how many allBodies() calls per step with 2 screws
    const pl = [{ type: 'screw', x: 400, y: 600 }, { type: 'screw', x: 900, y: 600 }, { type: 'plank', x: 300, y: 300, angle: .3 }];
    const run = Core.createRun(M, 'sandbox', pl); let calls = 0; const ab = M.Composite.allBodies; M.Composite.allBodies = function () { calls++; return ab.apply(this, arguments); };
    run.go(); for (let i = 0; i < 100; i++) run.step(); M.Composite.allBodies = ab;
    out.allBodiesCallsPerStep_with2screws = calls / 100;
    return out;
  });
  console.log(JSON.stringify(r, null, 1));
  await browser.close();
})();
