// Generated model length vs the stated real length in ANIMALS_ALL.len (meters).
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:8766/dino-instr.html', { waitUntil: 'load' });
  await p.waitForFunction(() => window.__d && __d.cur === 'home', null, { timeout: 300000, polling: 500 });
  const r = await p.evaluate(() => {
    const rows = [];
    for (const a of __d.ANIMALS) { if (a.kind === 'friend') continue; const m = __d.R.upload({ root: __d.buildModel(a.key) }); const L = m.bounds[3] - m.bounds[0]; __d.R.free(m); rows.push([a.key, a.len, +L.toFixed(2), +(L / a.len).toFixed(2)]); }
    rows.sort((x, y) => x[3] - y[3]); return rows;
  });
  console.log('lowest ratio', JSON.stringify(r.slice(0, 6))); console.log('highest', JSON.stringify(r.slice(-6)));
  const ratios = r.map(x => x[3]); console.log('n', r.length, 'median', ratios[Math.floor(ratios.length / 2)]);
  await b.close();
})();
