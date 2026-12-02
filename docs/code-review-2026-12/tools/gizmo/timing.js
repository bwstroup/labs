// node timing.js <html file>  — in-app run through the real UI loop with requestAnimationFrame faked at 60 and 120 Hz.
const { chromium } = require('playwright');
const fs = require('fs');
const file = process.argv[2];
function instrument(s) {
  const a = 'var K = window.GIZMO_CONTENT, CAST = window.GIZMO_CAST, Core = window.GizmoCore, M = window.Matter;';
  const b = '  var sel = -1, run = null,';
  if (s.split(a).length !== 2 || s.split(b).length !== 2) throw new Error('instrument anchors');
  return s.replace(a, a + 'window.__S=function(){return S};window.__go=function(x,y){go(x,y)};')
          .replace(b, '  window.__ws={run:function(){return run}};\n' + b);
}
(async () => {
  const br = await chromium.launch();
  const html = instrument(fs.readFileSync(file, 'utf8'));
  const results = [];
  for (const [goal, lv] of [['bell', 'base'], ['xylophone', 'patent'], ['bell', 'patent']]) for (const hz of [60, 120]) {
    const ctx = await br.newContext({ viewport: { width: 1180, height: 820 } }); const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.addInitScript(() => {
      const real = performance.now.bind(performance); let virt = null; const q = new Map(); let id = 0;
      performance.now = () => virt === null ? real() : virt;
      window.requestAnimationFrame = cb => { q.set(++id, cb); return id; };
      window.cancelAnimationFrame = i => q.delete(i);
      window.__freeze = () => { virt = Math.round(real()); return virt; };
      window.__tick = ms => { virt += ms; const cbs = [...q.values()]; q.clear(); cbs.forEach(cb => cb(virt)); return cbs.length; };
    });
    const URL = 'http://localhost:8774/gizmo-lab/index.html';
    await p.route(URL, r => r.fulfill({ status: 200, contentType: 'text/html', body: html }));
    await p.goto(URL, { waitUntil: 'load' });
    await p.evaluate(([goal, lv]) => { const S = __S(); for (const t in GizmoCore.PARTS) S.parts[t] = 1; S.level = lv === 'base' ? 'sketch' : 'patent';
      S.builds[goal] = JSON.parse(JSON.stringify(GIZMO_CONTENT.workshop.solutions[goal][lv])); __go('workshop', goal); }, [goal, lv]);
    for (let i = 0; i < 5; i++) await p.evaluate(() => __tick(16));
    const r = await p.evaluate((hz) => {
      const dt = 1000 / hz, out = {};
      const once = (btn) => {
        const t0 = __freeze(); document.querySelector(btn).click(); const run = __ws.run(); let frames = 0; const stepsAt = [];
        while (!run.done() && frames < 5000) { __tick(dt); frames++; if (frames <= 4) stepsAt.push(run.steps); }
        return { frames, wallMs: +(performance.now() - t0).toFixed(1), steps: run.steps, wonAt: run.wonAt, won: run.won, firstFrames: stepsAt };
      };
      out.go = once('#goBtn');
      document.querySelectorAll('.overlay').forEach(o => o.remove());
      out.replay = once('#replayBtn');
      document.querySelectorAll('.overlay').forEach(o => o.remove());
      // hidden tab: 30 frames, then one 5 s gap, then frames
      document.querySelector('#resetBtn').click(); __freeze(); document.querySelector('#goBtn').click(); const run = __ws.run();
      for (let i = 0; i < 30; i++) __tick(dt); const before = run.steps; __tick(5000); out.hiddenGapSteps = run.steps - before;
      while (!run.done()) __tick(dt); out.hiddenRunSteps = run.steps; out.hiddenWonAt = run.wonAt;
      return out;
    }, hz);
    results.push({ goal: goal + '.' + lv, hz, ...r, status: await p.textContent('#status'), errs });
    await ctx.close();
  }
  for (const x of results) console.log(JSON.stringify(x));
  await br.close();
})();
