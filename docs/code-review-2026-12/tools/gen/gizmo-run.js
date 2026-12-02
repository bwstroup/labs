// Rube Goldberg workshop: verify reference solutions headless, time physics, check loops stop.
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 } });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  // count rAF callbacks and Engine.update calls globally
  await page.addInitScript(() => {
    window.__raf = 0; const r = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = cb => r(t => { window.__raf++; cb(t); });
  });
  await page.goto('http://localhost:8766/gizmo-instr.html', { waitUntil: 'load' });
  await page.waitForTimeout(500);

  // 1. Headless verification of every reference solution with the shipped core (no drawing)
  const verify = await page.evaluate(() => {
    const Core = window.GizmoCore, M = window.Matter, K = window.GIZMO_CONTENT, res = [];
    const goals = K.workshop.goals;
    for (const g of goals) for (const lvKey of ['base', 'patent']) {
      const sol = K.workshop.solutions[g.id] && K.workshop.solutions[g.id][lvKey]; if (!sol) continue;
      const t0 = performance.now(); const run = Core.createRun(M, g.scene, JSON.parse(JSON.stringify(sol))); run.go();
      let worst = 0;
      while (!run.done()) { const a = performance.now(); run.step(); worst = Math.max(worst, performance.now() - a); }
      const ms = performance.now() - t0;
      const j = Core.judge(run, lvKey === 'base' ? 'sketch' : 'patent', sol);
      const bodies = M.Composite.allBodies(run.engine.world).length;
      const sleeping = M.Composite.allBodies(run.engine.world).filter(b => b.isSleeping).length;
      res.push({ goal: g.id, lv: lvKey, won: run.won, pass: j.pass, links: j.links, machines: j.machines.join('+'), steps: run.steps, wonAt: run.wonAt, bodies, sleeping, enableSleeping: run.engine.enableSleeping, msTotal: +ms.toFixed(1), msPerStep: +(ms / run.steps).toFixed(3), worstStepMs: +worst.toFixed(2), overlaps: Core.overlaps(M, g.scene, sol).length });
    }
    return res;
  });
  console.log('VERIFY'); verify.forEach(v => console.log(JSON.stringify(v)));

  // 2. Determinism: same solution twice -> identical final marble position?
  const det = await page.evaluate(() => {
    const Core = window.GizmoCore, M = window.Matter, K = window.GIZMO_CONTENT; const sol = K.workshop.solutions.bowl.patent;
    const once = () => { const r = Core.createRun(M, 'bowl', JSON.parse(JSON.stringify(sol))); r.go(); while (!r.done()) r.step(); return [r.steps, r.sc.marble.position.x.toFixed(6), r.sc.marble.position.y.toFixed(6), r.fed]; };
    return [once(), once()];
  });
  console.log('DETERMINISM', JSON.stringify(det));

  // 3. Nudge robustness: move each part 4px; how many still win?
  const nudge = await page.evaluate(() => {
    const Core = window.GizmoCore, M = window.Matter, K = window.GIZMO_CONTENT, out = {};
    for (const g of K.workshop.goals) { const sol = K.workshop.solutions[g.id].base; let ok = 0, n = 0;
      for (const dx of [-6, 0, 6]) for (const dy of [-6, 0, 6]) { const pl = sol.map(p => Object.assign({}, p, { x: p.x + dx, y: p.y + dy })); const r = Core.createRun(M, g.scene, pl); r.go(); while (!r.done()) r.step(); n++; if (r.won) ok++; }
      out[g.id] = ok + '/' + n; }
    return out;
  });
  console.log('NUDGE +-6px grid (base solutions)', JSON.stringify(nudge));

  // 4. In-app run: bell, sketch level, through the real UI loop
  await page.evaluate(() => { var S=__S(); S.level = 'sketch'; S.builds.bell = JSON.parse(JSON.stringify(GIZMO_CONTENT.workshop.solutions.bell.base)); __go('workshop', 'bell'); });
  await page.waitForTimeout(800);
  const idle0 = await page.evaluate(() => window.__raf); await page.waitForTimeout(2000); const idle1 = await page.evaluate(() => window.__raf);
  console.log('workshop idle rAF callbacks in 2s:', idle1 - idle0);
  await page.evaluate(() => { const M = window.Matter, u = M.Engine.update; window.__upd = 0; window.__updMs = 0; M.Engine.update = function () { const a = performance.now(); window.__upd++; const r = u.apply(this, arguments); window.__updMs += performance.now() - a; return r; }; });
  const t0 = Date.now(); await page.click('#goBtn');
  await page.waitForFunction(() => window.__ws.run() && window.__ws.run().done(), null, { timeout: 60000 });
  const wall = Date.now() - t0;
  const r1 = await page.evaluate(() => ({ upd: window.__upd, updMs: +window.__updMs.toFixed(1), status: document.querySelector('#status').textContent, won: window.__ws.run().won }));
  console.log('in-app bell run: wall ms', wall, JSON.stringify(r1));
  const a0 = await page.evaluate(() => [window.__raf, window.__upd]); await page.waitForTimeout(1500); const a1 = await page.evaluate(() => [window.__raf, window.__upd]);
  console.log('after run done, 1.5s: rAF', a1[0] - a0[0], 'Engine.update', a1[1] - a0[1]);
  // start a run then navigate away mid-run
  await page.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.remove()); document.querySelector('#resetBtn').click(); document.querySelector('#goBtn').click(); }); await page.waitForTimeout(300);
  await page.evaluate(() => __go('home'));
  const b0 = await page.evaluate(() => [window.__raf, window.__upd]); await page.waitForTimeout(1500); const b1 = await page.evaluate(() => [window.__raf, window.__upd]);
  console.log('left mid-run -> home, 1.5s: rAF', b1[0] - b0[0], 'Engine.update', b1[1] - b0[1]);

  // 5. Draw cost per frame in the sandbox with many parts
  await page.evaluate(() => { const pl = []; for (let i = 0; i < 40; i++) pl.push({ type: i % 3 ? 'domino' : 'block', x: 300 + i * 45, y: 1200 }); __S().builds.sandbox = pl; __go('workshop'); });
  await page.waitForTimeout(800);
  const drawMs = await page.evaluate(async () => { const ws = window.__ws; const t = []; for (let i = 0; i < 30; i++) { const a = performance.now(); ws.select(-1); t.push(performance.now() - a); } t.sort((a, b) => a - b); return { median: +t[15].toFixed(2), max: +t[29].toFixed(2) }; });
  console.log('sandbox 40 parts: full redraw (select->draw) ms', JSON.stringify(drawMs));

  // 6. 3D tabletop: does its loop stop when you leave?
  await page.evaluate(() => { __S().level = 'patent'; __go('workshop3d'); });
  await page.waitForTimeout(2500);
  const c0 = await page.evaluate(() => window.__raf); await page.waitForTimeout(2000); const c1 = await page.evaluate(() => window.__raf);
  const ft = await page.evaluate(() => window.__g3d && window.__g3d.debug ? window.__g3d.debug.frameTimes().slice(-20) : null);
  console.log('3D idle rAF in 2s:', c1 - c0, 'frameTimes tail', JSON.stringify(ft && ft.map(x => +(+x).toFixed(1))));
  await page.evaluate(() => __go('home'));
  const d0 = await page.evaluate(() => window.__raf); await page.waitForTimeout(2000); const d1 = await page.evaluate(() => window.__raf);
  console.log('after leaving 3D, rAF in 2s:', d1 - d0);
  const heap = await page.evaluate(() => performance.memory ? (performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null);
  console.log('heap MB at end', heap, 'errors', JSON.stringify(errs.slice(0, 5)));
  await browser.close();
})();
