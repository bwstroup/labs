// Dino World: first-run vs cached boot, per-species build cost, showroom loop behaviour.
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 } });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.addInitScript(() => { window.__raf = 0; const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = cb => r(t => { window.__raf++; cb(t); }); });
  for (const label of ['first run (empty cache)', 'second run (IndexedDB cache)']) {
    const t0 = Date.now();
    await page.goto('http://localhost:8766/dino-instr.html', { waitUntil: 'load' });
    const gl = await page.evaluate(() => !!__d.R);
    await page.waitForFunction(() => window.__d && __d.cur === 'home', null, { timeout: 600000, polling: 200 });
    const heap = await page.evaluate(() => (performance.memory.usedJSHeapSize / 1048576).toFixed(1));
    console.log(label, 'boot to home ms', Date.now() - t0, 'webgl', gl, 'heapMB', heap);
  }
  // per-species build cost (CPU only: geometry + skin textures), split skin vs rest
  const cost = await page.evaluate(() => {
    const {ANIMALS,buildModel}=__d; const keys = ANIMALS.map(a => a.key); const rows = [];
    const D3skin = D3.skin; let skinMs = 0, skinN = 0;
    // wrap skin through F3/FR closures is not possible; time skin() alone separately
    for (const k of keys) { const t0 = performance.now(); const root = buildModel(k); const ms = performance.now() - t0; let draws = 0, verts = 0; (function w(n) { for (const d of n.d) { draws++; verts += d.g ? d.g.p.length / 3 : 0; } n.k.forEach(w); })(root); rows.push([k, +ms.toFixed(1), draws]); }
    const t1 = performance.now(); for (let i = 0; i < 10; i++) D3skin('#806040', '#e0d0b0', { pattern: 'spots', pc: '#402010', n: 12 }); const oneSkin = (performance.now() - t1) / 10;
    rows.sort((a, b) => b[1] - a[1]);
    const tot = rows.reduce((s, r) => s + r[1], 0);
    return { n: rows.length, totalMs: +tot.toFixed(0), slowest: rows.slice(0, 6), fastest: rows.slice(-3), oneSkinMs: +oneSkin.toFixed(1) };
  });
  console.log('buildModel cost', JSON.stringify(cost));
  // node structure: is a dino one rigid node, or jointed?
  const struct = await page.evaluate(() => { const r = __d.buildModel('trex'); let nodes = 0, draws = 0; (function w(n) { nodes++; draws += n.d.length; n.k.forEach(w); })(r); return { nodes, draws, cnt: Object.fromEntries(Object.entries(r.cnt).map(([k, v]) => [k, v.length])) }; });
  console.log('trex structure', JSON.stringify(struct));
  // showroom: frame cost and loop stop
  await page.evaluate(() => __d.go('show', { list: ['trex', 'stegosaurus'], i: 0, back: 'home' }));
  await page.waitForTimeout(1500);
  const f = await page.evaluate(async () => { const t = []; for (let i = 0; i < 30; i++) { const a = performance.now(); const {R,SH,glc}=__d; R.render([[SH.m]], E.fit(SH.m.bounds, SH.az, .16, glc.width / glc.height, .5, .14), glc.width, glc.height); t.push(performance.now() - a); } t.sort((a, b) => a - b); return { median: +t[15].toFixed(1), canvas: [__d.glc.width, __d.glc.height] }; });
  const s0 = await page.evaluate(() => window.__raf); await page.waitForTimeout(2000); const s1 = await page.evaluate(() => window.__raf);
  console.log('showroom render() ms (swiftshader, CPU raster)', JSON.stringify(f), 'rAF/2s on show', s1 - s0);
  // painted-skin caching: does the paint job leave F3.PAL intact?
  await page.evaluate(() => __d.go('home')); const h0 = await page.evaluate(() => window.__raf); await page.waitForTimeout(2000); const h1 = await page.evaluate(() => window.__raf);
  console.log('after leaving show -> home, rAF/2s:', h1 - h0);
  // MODELS cache: how many GPU models live after browsing 8 animals
  await page.evaluate(async () => { const {go,SH,loadShow,ANIMALS}=__d; go('show', { list: ANIMALS.slice(0, 8).map(a => a.key), i: 0, back: 'home' }); for (let i = 0; i < 7; i++) { SH.i++; loadShow(); await new Promise(r => setTimeout(r, 100)); } });
  const live = await page.evaluate(() => ({ models: Object.keys(__d.MODELS).length, live: __d.SH.live.length }));
  console.log('after browsing 8 in showroom', JSON.stringify(live), 'errors', JSON.stringify(errs.slice(0, 4)));
  await browser.close();
})();
