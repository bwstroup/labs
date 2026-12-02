// How many per-frame DOM writes are no-ops (same value)? And what does a write-if-changed guard save?
const { chromium } = require('playwright');
const URL = 'http://localhost:8765/energy-lab/';
const THR = +(process.argv[2] || 4);
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch();
  const out = {};
  for (const guard of [false, true]) {
    const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    await page.addInitScript((guard) => {
      window.__w = { same: 0, diff: 0, styleSame: 0, styleDiff: 0, text: 0, textSame: 0 };
      const sa = Element.prototype.setAttribute;
      Element.prototype.setAttribute = function (k, v) { const same = this.getAttribute(k) === String(v); same ? __w.same++ : __w.diff++; if (guard && same) return; return sa.call(this, k, v); };
      const sp = CSSStyleDeclaration.prototype.setProperty;
      CSSStyleDeclaration.prototype.setProperty = function (k, v, p) { const same = this.getPropertyValue(k) === String(v); same ? __w.styleSame++ : __w.styleDiff++; if (guard && same) return; return sp.call(this, k, v, p); };
      const td = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
      Object.defineProperty(Node.prototype, 'textContent', { get() { return td.get.call(this); }, set(v) { const same = td.get.call(this) === String(v); __w.text++; if (same) __w.textSame++; if (guard && same && this.nodeType === 1 && this.childNodes.length === 1) return; td.set.call(this, v); }, configurable: true });
    }, guard);
    const cdp = await ctx.newCDPSession(page); await cdp.send('Performance.enable');
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: THR });
    await page.goto(URL, { waitUntil: 'load' });
    await page.evaluate(() => { S.level = 2; go({ name: 'station', id: 'pedal' }); }); await sleep(1500);
    const metrics = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
    await page.evaluate(() => { for (const k in __w) __w[k] = 0; });
    const m0 = await metrics(); await sleep(3000); const m1 = await metrics();
    const d = k => +(((m1[k] - m0[k]) * 1000) / 3).toFixed(1);
    out[guard ? 'guarded' : 'asShipped'] = { writesIn3s: await page.evaluate(() => __w), msPerSec: { script: d('ScriptDuration'), style: d('RecalcStyleDuration'), layout: d('LayoutDuration'), task: d('TaskDuration') } };
    await ctx.close();
  }
  console.log(JSON.stringify(out, null, 1));
  await browser.close();
})();
