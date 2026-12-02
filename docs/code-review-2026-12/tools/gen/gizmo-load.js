// Load-cost comparison: gizmo with and without the inlined three.js/cannon/3D block.
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const urls = { full: 'http://localhost:8766/gizmo.html', no3d: 'http://localhost:8766/gizmo-no3d.html', dino: 'http://localhost:8766/dino.html' };
  const out = {};
  for (const [name, url] of Object.entries(urls)) {
    const runs = [];
    for (let i = 0; i < 4; i++) {
      const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 } });
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Performance.enable');
      const errs = [];
      page.on('pageerror', e => errs.push(String(e)));
      await page.goto(url, { waitUntil: 'load' });
      const nav = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { dcl: n.domContentLoadedEventEnd, load: n.loadEventEnd }; });
      const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
      runs.push({ dcl: Math.round(nav.dcl), load: Math.round(nav.load), scriptMs: Math.round(m.ScriptDuration * 1000), taskMs: Math.round(m.TaskDuration * 1000), heapMB: +(m.JSHeapUsedSize / 1048576).toFixed(1), errs: errs.length });
      await ctx.close();
    }
    out[name] = runs;
  }
  console.log(JSON.stringify(out, null, 1));
  await browser.close();
})();
