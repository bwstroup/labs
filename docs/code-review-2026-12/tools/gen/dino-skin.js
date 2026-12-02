// Skin texture cost by pattern, and repeat-build cost (no memoization).
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:8766/dino-instr.html', { waitUntil: 'load' });
  await p.waitForFunction(() => window.__d && __d.cur === 'home', null, { timeout: 300000, polling: 500 });
  const r = await p.evaluate(() => {
    const t = f => { const a = performance.now(); f(); return +(performance.now() - a).toFixed(1); }, o = {};
    for (const pat of ['stripes', 'bands', 'saddles', 'speckle', 'mottle', 'spots', 'dorsal', 'plain']) o[pat] = t(() => D3.skin('#806040', '#e0d0b0', pat === 'plain' ? {} : { pattern: pat, pc: '#402010', n: 12 }));
    o.trexBuild1 = t(() => __d.buildModel('trex')); o.trexBuild2 = t(() => __d.buildModel('trex')); o.stegoBuild = t(() => __d.buildModel('stegosaurus'));
    return o;
  });
  console.log(JSON.stringify(r)); await b.close();
})();
