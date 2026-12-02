// Does the screw lift carry every kind of ball? (pipe uses ballish(); screw checks type==='ball'||'kibble')
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:8766/gizmo-instr.html', { waitUntil: 'load' });
  const r = await p.evaluate(() => {
    const Core = GizmoCore, M = Matter, out = {};
    for (const t of ['ball', 'steel', 'superball', 'pingpong']) {
      const pl = [{ type: 'screw', x: 700, y: 1150 }, { type: t, x: 666, y: 1200 }];
      const run = Core.createRun(M, 'sandbox', pl); run.go(); let k = 0; while (!run.done() && k < 900) { run.step(); k++; }
      out[t] = { screwEvents: run.events.filter(e => e.e === 'screw').length, linked: !!run.links[0] };
    }
    return out;
  });
  console.log(JSON.stringify(r)); await b.close();
})();
