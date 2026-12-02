// Break down main-thread time by trace event while a scene runs. node trace.js <stationId> <level> [setupJS]
const { chromium } = require('playwright');
const [id, lvl, setup] = [process.argv[2] || 'pedal', +(process.argv[3] || 0), process.argv[4] || ''];
(async () => {
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 })).newPage();
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.goto('http://localhost:8765/energy-lab/', { waitUntil: 'load' });
  await page.evaluate(([id, lvl]) => { S.level = lvl; go({ name: 'station', id }); }, [id, lvl]);
  if (setup) await page.evaluate(setup);
  await new Promise(r => setTimeout(r, 2500));
  await browser.startTracing(page, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'blink', 'cc', 'gpu'] });
  await new Promise(r => setTimeout(r, 3000));
  const ev = JSON.parse((await browser.stopTracing()).toString()).traceEvents;
  const main = ev.find(e => e.name === 'thread_name' && e.args.name === 'CrRendererMain');
  const sum = {};
  ev.filter(e => e.ph === 'X' && e.dur && e.tid === main.tid && e.pid === main.pid).forEach(e => { sum[e.name] = (sum[e.name] || 0) + e.dur / 1000; });
  const top = Object.entries(sum).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => k + ' ' + (v / 3).toFixed(1));
  const raster = ev.filter(e => e.ph === 'X' && /Raster|RasterTask/.test(e.name) && e.dur).reduce((t, e) => t + e.dur / 1000, 0);
  console.log(id, 'L' + lvl, 'ms/s on main thread:', top.join(' | '), '|| raster(all threads) ms/s', (raster / 3).toFixed(1));
  await browser.close();
})();
