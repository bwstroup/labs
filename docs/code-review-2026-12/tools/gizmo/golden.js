// node golden.js <out.json> [htmlFileToServeInsteadOfLive]
// Runs every reference solution headless (stepping run.step() directly) and records event log / win step / links.
const { chromium } = require('playwright');
const fs = require('fs');
const [out, alt] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const URL = 'http://localhost:8774/gizmo-lab/index.html';
  if (alt) await p.route(URL, r => r.fulfill({ status: 200, contentType: 'text/html', body: fs.readFileSync(alt, 'utf8') }));
  await p.goto(URL, { waitUntil: 'load' });
  await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const Core = GizmoCore, M = Matter, K = GIZMO_CONTENT, res = {};
    for (const g of K.workshop.goals) for (const lv of ['base', 'patent']) {
      const sol = K.workshop.solutions[g.id] && K.workshop.solutions[g.id][lv]; if (!sol) continue;
      const run = Core.createRun(M, g.scene, JSON.parse(JSON.stringify(sol))); run.go();
      while (!run.done()) run.step();
      const j = Core.judge(run, lv === 'base' ? 'sketch' : 'patent', sol);
      const m = run.sc.marble.position;
      res[g.id + '.' + lv] = { types: [...new Set(sol.map(x => x.type))].sort().join(','), won: run.won, wonAt: run.wonAt, steps: run.steps,
        links: Object.keys(run.links).sort().join(','), linkCount: j.links, machines: j.machines.join('+'), pass: j.pass,
        marble: [m.x.toFixed(6), m.y.toFixed(6)], events: run.events.map(e => e.step + ':' + e.e).join(' ') };
    }
    // screw: does each ball type get lifted? (sandbox, gizmo-screw.js layout)
    const screw = {};
    for (const t of ['ball', 'steel', 'superball', 'pingpong']) {
      const pl = [{ type: 'screw', x: 700, y: 1150 }, { type: t, x: 666, y: 1200 }];
      const run = Core.createRun(M, 'sandbox', pl); run.go(); let k = 0, maxRise = 0, y0 = null, body = null;
      body = M.Composite.allBodies(run.engine.world).find(b => b.plugin && b.plugin.gz && b.plugin.gz.type === t && b !== run.sc.marble);
      while (!run.done() && k < 900) { run.step(); k++; if (body) { if (y0 === null && k === 60) y0 = body.position.y; if (y0 !== null) maxRise = Math.max(maxRise, y0 - body.position.y); } }
      screw[t] = { screwEvents: run.events.filter(e => e.e === 'screw').length, linked: !!run.links[0], maxRisePx: Math.round(maxRise), steps: run.steps };
    }
    return { res, screw };
  });
  r.errors = errs;
  fs.writeFileSync(out, JSON.stringify(r, null, 1));
  for (const [k, v] of Object.entries(r.res)) console.log(k.padEnd(16), v.won, 'wonAt', v.wonAt, 'steps', v.steps, 'links', v.linkCount, 'pass', v.pass, '|', v.types);
  console.log('screw', JSON.stringify(r.screw)); console.log('errors', JSON.stringify(errs));
  await b.close();
})();
