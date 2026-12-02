// Raster + main-thread cost of a 36-rider <use> crowd updated every frame vs every 3rd frame vs frozen.
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch(); const res = {};
  for (const every of [1, 3, 0]) {
    const page = await (await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 })).newPage();
    await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    await page.goto('http://localhost:8765/energy-lab/', { waitUntil: 'load' });
    await page.evaluate((every) => { go({ name: 'lobby' }); main.textContent = ''; const host = document.createElement('div'); main.append(host);
      let s = '<svg viewBox="0 0 360 128" width="720"><defs><g id="bp">' + pdRider(0, '#F2C9A0') + '</g></defs>';
      for (let j = 0; j < 36; j++) s += '<use href="#bp" transform="translate(' + (j % 9) * 40 + ' ' + Math.floor(j / 9) * 32 + ') scale(.33)"/>';
      host.innerHTML = s + '</svg>'; const g = host.querySelector('#bp'), q = x => g.querySelector(x);
      const nd = { th: 0, wa: 0, mult: 1, e: 1, lf: q('.lf'), cf: q('.cf'), ln: q('.ln'), cn: q('.cn'), wb: q('.wb'), wf: q('.wf'), bd: q('.bd'), ck: q('.ck'), sw: q('.sw') };
      let last = 0, k = 0; const loop = ts => { const dt = Math.min(.05, last ? (ts - last) / 1000 : 0); last = ts; nd.th += 6.283 * .75 * dt; nd.wa = (nd.wa + 525 * dt) % 360; if (every && (++k % every === 0)) pdPose(nd); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }, every);
    await new Promise(r => setTimeout(r, 800));
    await browser.startTracing(page, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'cc'] });
    await new Promise(r => setTimeout(r, 3000));
    const ev = JSON.parse((await browser.stopTracing()).toString()).traceEvents;
    const sum = re => +(ev.filter(e => e.ph === 'X' && re.test(e.name) && e.dur).reduce((t, e) => t + e.dur / 1000, 0) / 3).toFixed(1);
    res[every ? 'pose every ' + every + ' frame(s)' : 'frozen'] = { rasterMsPerSec: sum(/^RasterTask$/), paintMsPerSec: sum(/^Paint$/), styleLayoutMsPerSec: sum(/^LocalFrameView::RunStyleAndLayoutLifecyclePhases$/) };
    await page.context().close();
  }
  console.log(JSON.stringify(res, null, 1)); await browser.close();
})();
