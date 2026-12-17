/* Orbit Lab device test: Number Telescope. Run: node orbit-lab/tests/device.js   (SHOTS=folder saves screenshots)
   Serves the repository locally and plays the zone from a fresh save with taps, at iPad sizes in portrait and landscape:
   Cadet (Rectangle Builder, checklist board) → Pilot (three boards cleared) → Commander (build, fire, closer look,
   Star Cluster) → Spiral → Anomaly Log → Show Dad. On every screen it checks:
     - no errors on the page, no sideways scrolling
     - every visible button, chip, input and select is at least 44 px tall
     - no visible text in the zone is smaller than 16 px
     - the board fills its box: it spans its panel, and no number spills out of its square
   It also times, with the CPU slowed 4 times (a rough stand-in for an older iPad): a gate step, a Commander fire on the
   top window, and drawing the spiral at full size. Exit code 1 if anything fails. */
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..');
const SHOTS = process.env.SHOTS || '';
const SIZES = [
  { name: 'iPad portrait 820', viewport: { width: 820, height: 1180 } },
  { name: 'iPad landscape 1180', viewport: { width: 1180, height: 820 } },
  { name: 'iPad Pro portrait 1024', viewport: { width: 1024, height: 1366 } },
  { name: 'iPad Pro landscape 1366', viewport: { width: 1366, height: 1024 } }
];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
function serve() { return new Promise(ok => { const srv = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); }).listen(0, '127.0.0.1', () => ok(srv)); }); }
let fails = 0; const timings = {};
const fail = (where, what) => { fails++; console.log(`  FAIL ${where}: ${what}`); };

async function audit(page, where) {
  const r = await page.evaluate(() => {
    const out = { small: [], tiny: [], spill: [], wide: document.documentElement.scrollWidth > innerWidth + 1, board: null };
    const vis = e => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    const scope = document.querySelector('#overlay:not([hidden])') || document.querySelector('#v-zone');
    scope.querySelectorAll('button, .chip, input, select').forEach(e => { if (!vis(e) || e.type === 'range') return; const h = e.getBoundingClientRect().height; if (h < 43.5) out.small.push(`${(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30)} ${h.toFixed(0)}px`); });
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT); let n;
    while ((n = walker.nextNode())) { if (!n.textContent.trim()) continue; const e = n.parentElement; if (!vis(e) || e.closest('.nt-strip') || e.closest('[aria-hidden="true"]')) continue;
      const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 15.5 && e.closest('#stage, #overlay')) out.tiny.push(`"${n.textContent.trim().slice(0, 24)}" ${fs}px`); }
    document.querySelectorAll('.nt-cell:not(.blank)').forEach(c => { const s = c.querySelector('.num'); if (s && s.getBoundingClientRect().width > c.clientWidth + 1) out.spill.push(c.dataset.n); });
    const b = document.querySelector('.nt-board'); if (b) { const p = b.parentElement, cs = getComputedStyle(p), inner = p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      out.board = { fill: b.getBoundingClientRect().width / inner, emptyBelow: p.getBoundingClientRect().bottom - b.getBoundingClientRect().bottom }; }
    return out;
  });
  if (r.wide) fail(where, 'sideways scrolling');
  if (r.small.length) fail(where, 'targets under 44 px: ' + r.small.slice(0, 5).join('; '));
  if (r.tiny.length) fail(where, 'text under 16 px: ' + [...new Set(r.tiny)].slice(0, 5).join('; '));
  if (r.spill.length) fail(where, 'numbers spill out of their squares: ' + r.spill.slice(0, 5).join(', '));
  if (r.board && (r.board.fill < 0.97 || r.board.emptyBelow > 40)) fail(where, `board does not fill its box (${(r.board.fill * 100).toFixed(0)}% wide, ${r.board.emptyBelow.toFixed(0)} px empty below)`);
}
async function shot(page, size, name) { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, `${size.name.replace(/ /g, '-')}-${name}.png`), fullPage: true }); } }
const overlayBtn = async (page, text) => { await page.click(`#overlay button:has-text("${text}")`); await page.waitForTimeout(150); };

async function run(browser, base, size) {
  const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(base + '/orbit-lab/'); await page.evaluate(() => { localStorage.clear(); }); await page.reload();
  const W = size.name;
  await page.click('.planet:has-text("Number Telescope")'); await page.waitForTimeout(200);
  if (!(await page.isHidden('#dial'))) fail(W, 'level dial should be hidden in this zone');
  await audit(page, W + ' / Cadet menu'); await shot(page, size, '1-cadet');
  /* Rectangle Builder */
  await page.click('button:has-text("1. Rectangle Builder")');
  for (let guard = 0; guard < 12; guard++) {
    const N = await page.evaluate(() => parseInt(document.querySelector('.nt-recthead h2').textContent, 10));
    for (let r = 1; r < N; r++) await page.click('button[aria-label="One row more"]');
    if (guard === 0) { await audit(page, W + ' / Rectangle Builder'); await shot(page, size, '2-rect'); }
    await page.click('button:has-text("I found them all")'); await page.waitForTimeout(80);
    if (N === 1) { await page.click('.nt-onedot'); break; }
    const sort = await page.$('button:has-text("Prime: only a line")');
    if (sort) { const prime = [7, 13, 2, 3, 5, 11].includes(N); await page.click(prime ? 'button:has-text("Prime: only a line")' : 'button:has-text("Not prime: more than one")'); }
    await page.click('button:has-text("Next number")');
  }
  await page.waitForSelector('#overlay:not([hidden])'); await audit(page, W + ' / win'); await overlayBtn(page, 'Checklist board');
  /* Checklist board 1-20 */
  await audit(page, W + ' / Checklist board'); await shot(page, size, '3-sieve');
  for (let guard = 0; guard < 80; guard++) {
    if (!(await page.isHidden('#overlay'))) break;
    const q = await page.textContent('.nt-ask'); const m = q.match(/^(\d+)\.\s*(.*)$/); if (!m) break;
    const n = +m[1], t = m[2];
    if (n === 1) { await page.click('.nt-yesno button:has-text("Not prime")'); await page.click('.nt-cell[data-n="1"]'); continue; }
    const yes = /even/.test(t) ? n % 2 === 0 : /0 or 5/.test(t) ? n % 5 === 0 : n % 3 === 0;
    await page.click(`.nt-yesno button:has-text("${yes ? 'Yes' : 'No'}")`);
    const tag = await page.$(`.nt-cell.anom[data-n="${n}"]:not(.claimed)`); if (tag) await tag.click();
  }
  await page.waitForSelector('#overlay:not([hidden])');
  const logged = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('orbitlab.v1')).nt.log).sort().join());
  if (logged !== 'p-five,p-one,p-three,p-two') fail(W, 'Cadet anomalies not all logged: ' + logged);
  await overlayBtn(page, 'Go to Pilot');
  /* Pilot */
  await audit(page, W + ' / Pilot'); await shot(page, size, '4-pilot');
  const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const t0 = Date.now(); await page.click('.nt-gate:has-text("Even")'); await page.waitForFunction(() => document.querySelectorAll('.nt-cell.out').length >= 49); timings.gate = Date.now() - t0;
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await page.click('button:has-text("Check my set")'); await page.waitForTimeout(80);
  if (!(await page.$('.nt-cell.fake'))) fail(W, 'Pilot: a fake should be marked when the set is not clean');
  for (const g of ['Knock out 1', 'Ends in 0 or 5', '÷ 3', '÷ 7']) await page.click(`.nt-gate:text-is("${g}")`);
  await page.waitForTimeout(1400);
  await page.click('.chip:has-text("6 wide")'); await page.waitForTimeout(200);
  if (!(await page.$('.nt-cell.anom[data-n="3"]'))) fail(W, 'Pilot 6 wide: 3 should show the two-column anomaly'); else await page.click('.nt-cell.anom[data-n="3"]');
  await audit(page, W + ' / Pilot 6 wide'); await shot(page, size, '5-pilot6');
  await page.click('.chip:has-text("10 wide")'); await page.waitForTimeout(200);
  await page.click('button:has-text("Check my set")'); await page.waitForSelector('#overlay:not([hidden])'); await overlayBtn(page, 'Next 100');
  for (const extra of [['÷ 11', '÷ 13'], ['÷ 17']]) {
    for (const g of extra) await page.click(`.nt-gate:text-is("${g}")`);
    await page.waitForTimeout(1600); await page.click('button:has-text("Check my set")'); await page.waitForSelector('#overlay:not([hidden])');
    const go = await page.$('#overlay button:has-text("Go to Commander")'); if (go) { await go.click(); break; } await overlayBtn(page, 'Next 100');
  }
  /* Commander */
  await page.waitForSelector('.nt-odo');
  await page.click('button:has-text("+ Add a rule")');
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('orbitlab.v1')); s.nt.cmd.rules = [{ act: 'out', part: 'exact', n: 1 }, ...[2, 3, 5, 7].map(n => ({ act: 'keep', part: 'exact', n })), { act: 'out', part: 'sweep', n: 10 }]; localStorage.setItem('orbitlab.v1', JSON.stringify(s)); });
  await page.reload(); await page.click('.planet:has-text("Number Telescope")'); await page.waitForSelector('.nt-odo');
  await audit(page, W + ' / Commander'); await shot(page, size, '6-cmd');
  await page.click('button:has-text("Fire the detector")'); await page.waitForTimeout(2200);
  await page.waitForSelector('#overlay:not([hidden])'); await overlayBtn(page, 'Stay here');
  await page.click('button[aria-label="Turn the hundreds wheel up"]'); await page.waitForTimeout(350);
  await page.fill('.nt-rule:last-child .nt-num', '13'); await page.click('button:has-text("Fire the detector")');
  await page.waitForSelector('#overlay:not([hidden])', { timeout: 5000 });
  if (!(await page.$('#overlay h2:has-text("Primes cleared")'))) fail(W, 'Commander: a perfect fire on 101-200 should clear Primes');
  await overlayBtn(page, 'Stay here');
  /* top window, timed */
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('orbitlab.v1')); s.nt.cmd.k = 9999; s.nt.cmd.rules = [{ act: 'out', part: 'sweep', n: 999 }]; localStorage.setItem('orbitlab.v1', JSON.stringify(s)); });
  await page.reload(); await page.click('.planet:has-text("Number Telescope")'); await page.waitForSelector('.nt-odo');
  await audit(page, W + ' / Commander top window'); await shot(page, size, '7-cmdtop');
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  timings.fire = await page.evaluate(() => { const T = window.__nt, w = T.ntWin(9999), a = []; for (let n = w.a; n <= w.b; n++) a.push(n); const t = performance.now(); T.ntFire(a, [{ act: 'out', part: 'sweep', n: 999 }]); return Math.round(performance.now() - t); });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await page.click('button:has-text("Fire the detector")'); await page.waitForSelector('#overlay:not([hidden])'); await overlayBtn(page, 'Stay here');
  /* closer look: Odometer and Star Cluster */
  await page.click('.nt-cell[data-n="999999"]'); await page.waitForSelector('.nt-closer');
  await page.click('button:has-text("Last digit check")'); await page.click('.nt-odoout button:has-text("No")'); await page.click('.nt-odoout button:has-text("No")');
  const lastTag = await page.$('button:has-text("Anomaly! Log it")'); if (!lastTag) fail(W, 'Odometer: last-digit anomaly should appear'); else await lastTag.click();
  await page.click('button:has-text("Digit sum check")'); await page.fill('.nt-odoout .nt-num', '54'); await page.click('.nt-odoout button:has-text("Check")');
  await page.click('.nt-odoout button:has-text("Yes")'); await page.click('.nt-odoout button:has-text("Yes")');
  for (const f of ['3', '3', '3', '7', '11', '13']) { await page.fill('.nt-cluster .nt-num', f); await page.click('.nt-cluster button:has-text("Split")'); await page.waitForTimeout(50); }
  const recipe = await page.textContent('.nt-cluster .nt-odoout');
  if (!/Recipe: 3 × 3 × 3 × 7 × 11 × 13 × 37/.test(recipe)) fail(W, 'Star Cluster recipe for 999,999: ' + recipe);
  await page.click('.nt-star:text-is("37")'); for (let i = 0; i < 2; i++) { await page.fill('.nt-cluster .nt-num', '5'); await page.click('.nt-cluster button:has-text("Split")'); }
  const splitTag = await page.$('button:has-text("Primes don\'t split")'); if (!splitTag) fail(W, 'Star Cluster: the primes-don\'t-split anomaly should appear'); else await splitTag.click();
  await audit(page, W + ' / Closer look'); await shot(page, size, '8-closer');
  /* Light Board */
  await page.click('.nt-tabs button:has-text("Light Board")'); await page.waitForSelector('.nt-cell.dark');
  if ((await page.$$('.nt-cell.dark')).length !== 100) fail(W, 'Light Board should start with all 100 numbers dark');
  await page.click('.nt-gate:text-is("Prime")'); await page.waitForTimeout(350);
  const litP = await page.$$eval('.nt-cell:not(.dark):not(.blank)', a => a.length); if (litP !== 25) fail(W, 'Light Board Prime should light 25, got ' + litP);
  await page.click('.nt-gate:text-is("Even")'); await page.waitForTimeout(350);
  if (!(await page.$('.nt-cell.anom[data-n="2"]'))) fail(W, 'Light Board Prime AND Even should light 2 as an anomaly');
  await audit(page, W + ' / Light Board'); await shot(page, size, '8b-light');
  await page.fill('.nt-aim .nt-num', '999999'); await page.click('.nt-aim .chip:text-is("Go")'); await page.waitForSelector('.nt-cell[data-n="999999"]');
  await audit(page, W + ' / Light Board top');
  /* Fractals */
  await page.click('.nt-tabs button:has-text("Fractals")'); await page.waitForSelector('.nt-canvas'); await page.waitForTimeout(200);
  await audit(page, W + " / Pascal's triangle"); await shot(page, size, '8c-pascal');
  await page.fill('input[aria-label="How many rows"]', '8').catch(() => {});
  await page.evaluate(() => { const r = document.querySelector('input[aria-label="How many rows"]'); r.value = '8'; r.dispatchEvent(new Event('input')); });
  await page.waitForTimeout(100); await audit(page, W + " / Pascal's triangle 8 rows"); await shot(page, size, '8d-pascal8');
  await page.click('button:has-text("Chaos game")'); await page.waitForSelector('.nt-canvas');
  await page.click('button:has-text("Jump once")'); await page.click('button:has-text("+ 10,000 dots")');
  const dotsTxt = await page.textContent('.nt-read'); if (!/10,001/.test(dotsTxt)) fail(W, 'Chaos game dot count: ' + dotsTxt);
  await audit(page, W + ' / Chaos game'); await shot(page, size, '8e-chaos');
  await page.click('button:has-text("Show Dad: save this")'); await overlayBtn(page, 'Save card');
  await page.click('button:has-text("Fractal tree")'); await page.waitForSelector('canvas[aria-label="Fractal tree"]');
  await page.evaluate(() => { const r = document.querySelector('input[aria-label="Branch angle in degrees"]'); r.value = '60'; r.dispatchEvent(new Event('input')); });
  await page.click('button[aria-label="Add a level of branches"]');
  const treeTxt = await page.textContent('.nt-read'); if (!/1,023, with 512 tips/.test(treeTxt)) fail(W, 'Fractal tree count: ' + treeTxt);
  await audit(page, W + ' / Fractal tree'); await shot(page, size, '8f-tree');
  /* Spiral */
  await page.click('.nt-tabs button:has-text("Spiral")'); await page.waitForSelector('.nt-canvas');
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  timings.spiral = await page.evaluate(() => new Promise(res => { const r = document.querySelector('.nt-range'); const t = performance.now(); r.value = r.max; r.dispatchEvent(new Event('input')); requestAnimationFrame(() => res(Math.round(performance.now() - t))); }));
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await audit(page, W + ' / Spiral'); await shot(page, size, '9-spiral');
  await page.click('button:has-text("Anomaly! Diagonal arms")');
  /* Show Dad, Log */
  await page.click('button:has-text("Show Dad: save this")'); await page.click('#overlay .chip:has-text("I have a question")'); await audit(page, W + ' / Show Dad dialog'); await overlayBtn(page, 'Save card');
  await page.click('.nt-tabs button:has-text("Anomaly Log")'); await audit(page, W + ' / Log'); await shot(page, size, '10-log');
  const got = await page.textContent('.nt-count'); if (got !== '8 of 8 found') fail(W, 'Log count after a full run should be 8 of 8, got ' + got + ': ' + await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('orbitlab.v1')).nt.log).sort().join()));
  await page.click('.nt-tabs button:has-text("Show Dad")'); await audit(page, W + ' / Show Dad'); await shot(page, size, '11-dad');
  if ((await page.$$('.nt-dad')).length !== 2) fail(W, 'Show Dad should list the two saved cards');
  if (!(await page.$('.nt-dadimg'))) fail(W, 'Show Dad fractal card should have its picture');
  await page.click('#homeBtn'); await page.waitForSelector('#v-home:not([hidden])');
  const badge = await page.textContent('.planet:has-text("Number Telescope") .lvl'); if (badge !== 'Primes cleared') fail(W, 'map badge: ' + badge);
  if (errors.length) fail(W, 'errors: ' + errors.join(' | '));
  await ctx.close();
}

(async () => {
  const srv = await serve(), base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch();
  for (const size of SIZES.filter(s => !process.env.ONLY || s.name.includes(process.env.ONLY))) { const before = fails; try { await run(browser, base, size); } catch (e) { fail(size.name, 'stopped: ' + e.message.split('\n').slice(0, 3).join(' ')); } console.log(`${size.name}: ${fails === before ? 'ok' : 'problems above'}`); }
  await browser.close(); srv.close();
  const kb = (fs.statSync(path.join(ROOT, 'orbit-lab/index.html')).size / 1024).toFixed(0), dkb = (fs.statSync(path.join(ROOT, 'orbit-lab/number-telescope-data.js')).size / 1024).toFixed(1);
  console.log(`Sizes: index.html ${kb} KB, number-telescope-data.js ${dkb} KB.`);
  console.log(`Timings with the CPU slowed 4x (last size): tap on Even to every even number starting its fade ${timings.gate} ms, top-window fire ${timings.fire} ms, full spiral draw ${timings.spiral} ms.`);
  console.log(fails ? `${fails} problem(s).` : 'All device checks passed.');
  process.exit(fails ? 1 : 0);
})();
