// Energy Lab performance probe. Usage: node measure.js [cpuThrottle]
const { chromium } = require('playwright');
const URL = 'http://localhost:8765/energy-lab/';
const THR = +(process.argv[2] || 1);
const sleep = ms => new Promise(r => setTimeout(r, ms));

const INIT = () => {
  const R = window.__raf = { calls: {}, time: {}, frames: new Set(), max: 0 };
  const orig = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => orig(ts => {
    const n = cb.name || 'anon'; R.frames.add(Math.round(ts));
    const t0 = performance.now(); try { cb(ts); } finally {
      const d = performance.now() - t0; R.calls[n] = (R.calls[n] || 0) + 1; R.time[n] = (R.time[n] || 0) + d; if (d > R.max) R.max = d; }
  });
  window.__lt = [];
  try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push(Math.round(e.duration)))).observe({ type: 'longtask', buffered: true }); } catch (e) {}
  window.__mut = 0;
  window.__reset = () => { R.calls = {}; R.time = {}; R.frames = new Set(); R.max = 0; window.__lt = []; window.__mut = 0; };
  window.__snap = () => ({ calls: R.calls, time: Object.fromEntries(Object.entries(R.time).map(([k, v]) => [k, +v.toFixed(1)])), frames: R.frames.size, maxCb: +R.max.toFixed(2), longtasks: window.__lt.slice(), mut: window.__mut });
  document.addEventListener('DOMContentLoaded', () => new MutationObserver(m => { window.__mut += m.length; }).observe(document.body, { subtree: true, attributes: true, childList: true, characterData: true }));
};

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.addInitScript(INIT);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Performance.enable');
  if (THR > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: THR });
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  const metrics = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
  const out = { throttle: THR };

  // ---- load
  await browser.startTracing(page, { categories: ['devtools.timeline', 'v8', 'disabled-by-default-devtools.timeline'] });
  const t0 = Date.now();
  await page.goto(URL, { waitUntil: 'load' });
  out.loadWallMs = Date.now() - t0;
  const trace = JSON.parse((await browser.stopTracing()).toString());
  const ev = trace.traceEvents;
  const evalBy = {};
  ev.filter(e => e.name === 'EvaluateScript' && e.dur).forEach(e => { const u = (e.args.data && e.args.data.url || 'inline').split('/').pop() || 'index.html(inline)'; evalBy[u] = +(((evalBy[u] || 0) + e.dur / 1000)).toFixed(1); });
  const compile = {}; ev.filter(e => /v8\.(compile|parseOnBackground|compileModule)|V8\.CompileCode|v8\.compile/.test(e.name) && e.dur).forEach(e => { const u = (e.args.data && e.args.data.url || e.args.fileName || '?').split('/').pop(); compile[u] = +(((compile[u] || 0) + e.dur / 1000)).toFixed(1); });
  out.evaluateScriptMs = evalBy; out.compileMs = compile;
  out.nav = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), domInteractive: Math.round(n.domInteractive) }; });
  out.domNodesHome = await page.evaluate(() => document.getElementsByTagName('*').length);

  async function window_(label, ms) {
    await page.evaluate(() => __reset()); const m0 = await metrics(); await sleep(ms); const m1 = await metrics();
    const s = await page.evaluate(() => __snap());
    const d = k => +(((m1[k] - m0[k]) * 1000) / (ms / 1000)).toFixed(1); // ms per second
    s.fps = +(s.frames / (ms / 1000)).toFixed(1);
    s.perSec = { script: d('ScriptDuration'), style: d('RecalcStyleDuration'), layout: d('LayoutDuration'), task: d('TaskDuration') };
    s.mutPerFrame = s.frames ? +(s.mut / s.frames).toFixed(1) : 0;
    s.cbMsPerFrame = Object.fromEntries(Object.entries(s.time).map(([k, v]) => [k, +(v / (s.calls[k] || 1)).toFixed(3)]));
    s.nodes = await page.evaluate(() => document.getElementsByTagName('*').length);
    out[label] = s; return s;
  }
  await window_('home_idle', 2000);

  // ---- pedal, default level
  await page.evaluate(() => go({ name: 'station', id: 'pedal' })); await sleep(800);
  await window_('pedal_default', 4000);
  // switch on all small devices + big ones, 40 riders, a crowd
  await page.evaluate(() => {
    document.querySelectorAll('.devs button').forEach(b => { if (!/Power the Sun/.test(b.textContent)) b.click(); });
  });
  await sleep(300);
  await window_('pedal_all_devices', 4000);
  // Lighthouse level with 40 riders and crowd
  await page.evaluate(() => { S.level = 2; render(); });
  await sleep(500);
  await page.evaluate(() => { const plus5 = [...document.querySelectorAll('button')].find(b => b.textContent === '+5'); for (let i = 0; i < 8; i++) plus5.click(); const c = [...document.querySelectorAll('button')].find(b => b.textContent === '+10,000'); c.click(); document.querySelectorAll('.devs button').forEach(b => { if (/Skyscraper|Toaster|Fan|Tree/.test(b.textContent)) b.click(); }); });
  await sleep(500);
  await window_('pedal_L2_40riders_crowd_tower', 4000);
  out.pedalNodeCounts = await page.evaluate(() => ({ svgEls: document.querySelectorAll('main svg *').length, uses: document.querySelectorAll('main use').length }));

  // ---- leave the station; loops should stop
  await page.click('#homeBtn'); await sleep(500);
  await window_('zone_after_pedal', 2000);
  await page.evaluate(() => go({ name: 'home' })); await sleep(300);
  await window_('home_after', 2000);

  // ---- rapid re-entry: does any loop multiply?
  for (let i = 0; i < 10; i++) { await page.evaluate(() => go({ name: 'station', id: 'pedal' })); await sleep(30); await page.evaluate(() => go({ name: 'home' })); await sleep(30); }
  await page.evaluate(() => go({ name: 'station', id: 'pedal' })); await sleep(300);
  await window_('pedal_after_10_reentries', 2000);
  // level dial change while inside
  await page.evaluate(() => { document.querySelectorAll('#dial button')[1].click(); }); await sleep(200);
  await page.evaluate(() => { document.querySelectorAll('#dial button')[0].click(); }); await sleep(300);
  await window_('pedal_after_dial_changes', 2000);

  // ---- every animated lab
  out.labs = {};
  for (const id of ['paddle', 'bench', 'tilt', 'turb', 'dam', 'well', 'grid', 'boiler', 'reactor']) {
    await page.evaluate(id => { S.level = 0; go({ name: 'station', id }); }, id); await sleep(600);
    if (id === 'boiler') await page.evaluate(() => { const s = document.querySelector('main input[type=range]'); s.value = 4; s.dispatchEvent(new Event('input')); });
    if (id === 'reactor') await page.evaluate(() => { const s = document.querySelector('main input[type=range]'); s.value = 5; s.dispatchEvent(new Event('input')); });
    if (id === 'paddle') await page.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent === 'Drop 10 times').click());
    if (id === 'bench') await page.evaluate(() => document.querySelector('#swBtn').click());
    const s = await window_('lab_' + id, 3000);
    out.labs[id] = { fps: s.fps, calls: s.calls, cbMsPerFrame: s.cbMsPerFrame, perSec: s.perSec, mutPerFrame: s.mutPerFrame, nodes: s.nodes, longtasks: s.longtasks };
    delete out['lab_' + id];
  }
  await page.evaluate(() => go({ name: 'home' })); await sleep(300);
  await window_('home_after_all_labs', 2000);

  // ---- Power the Town model cost
  out.gridModel = await page.evaluate(() => {
    GMEMO.clear(); const m = { sun: 8, wind: 8, water: 2, geo: 2, bat: 6, gas: 4, nuc: 2 };
    const t0 = performance.now(); ['clear', 'cloudy', 'calm', 'heat'].forEach(k => gridRun(m, k)); const cold = performance.now() - t0;
    const t1 = performance.now(); ['clear', 'cloudy', 'calm', 'heat'].forEach(k => gridRun(m, k)); const warm = performance.now() - t1;
    GMEMO.clear(); const t2 = performance.now(); gridTry(m, 'clear', 0); const one = performance.now() - t2;
    return { cold4daysMs: +cold.toFixed(1), memoHitMs: +warm.toFixed(2), oneGridTryMs: +one.toFixed(3) };
  });
  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close();
})();
