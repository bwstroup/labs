/* Vroom Garage device test: Number Lot. Run: node vroom-garage/tests/device.js   (SHOTS=folder saves screenshots)
   Serves the repository locally and plays the Number Lot with taps at iPad sizes, portrait and landscape:
   home tile → 1-20 (Odd, Even, count by 5s, My number) → 1-200 (pages) → 1-2,000 (last page, count by 10s).
   On every screen: no page errors, nothing runs off the screen, every target at least 60 px (Everett's size),
   every number fits its tile. Also decodes every voice clip and checks its length. Exit code 1 if anything fails. */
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
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
function serve() { return new Promise(ok => { const srv = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); }).listen(0, '127.0.0.1', () => ok(srv)); }); }
let fails = 0;
const fail = (where, what) => { fails++; console.log(`  FAIL ${where}: ${what}`); };
async function audit(page, where) {
  const r = await page.evaluate(() => {
    const out = { small: [], spill: [], over: false };
    const sc = document.querySelector('#numbers');
    out.over = document.documentElement.scrollWidth > innerWidth + 1 || [...sc.children].some(c => c.getBoundingClientRect().bottom > innerHeight + 1);
    sc.querySelectorAll('button').forEach(b => { const r = b.getBoundingClientRect(); if (!r.width || getComputedStyle(b).visibility === 'hidden') return;
      if (r.height < 58 || r.width < 58) out.small.push(`${b.getAttribute('aria-label') || b.textContent} ${r.width.toFixed(0)}x${r.height.toFixed(0)}`); });
    sc.querySelectorAll('.ntile').forEach(t => { const s = t.querySelector('span').getBoundingClientRect(), b = t.getBoundingClientRect(); if (s.width > b.width - 4 || s.height > b.height) out.spill.push(t.dataset.n); });
    return out; });
  if (r.over) fail(where, 'something runs off the screen');
  if (r.small.length) fail(where, 'targets under 60 px: ' + r.small.slice(0, 5).join('; '));
  if (r.spill.length) fail(where, 'numbers do not fit their tiles: ' + r.spill.slice(0, 5).join(','));
}
const litNums = page => page.$$eval('#nbBoard .ntile.lit', a => a.map(t => +t.dataset.n));
async function shot(page, size, name) { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, `${size.name.replace(/ /g, '-')}-${name}.png`) }); } }

async function run(browser, base, size, first) {
  const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(base + '/vroom-garage/'); await page.evaluate(() => { localStorage.clear(); localStorage.setItem('vg.voice', 'true'); });
  await page.reload(); await page.waitForSelector('#home.on', { timeout: 120000 });
  const W = size.name;
  await page.tap('.tile[data-go="numbers"]'); await page.waitForSelector('#nbBoard .ntile');
  if ((await page.$$('#nbBoard .ntile')).length !== 20) fail(W, '1-20 should show 20 numbers');
  if (!(await page.isHidden('#nbNext'))) fail(W, '1-20 should have no page arrows');
  await audit(page, W + ' / 1-20'); await shot(page, size, '1-twenty');
  await page.tap('.nbtn[data-m="odd"]'); await page.waitForTimeout(500);
  if ((await litNums(page)).join() !== '1,3,5,7,9,11,13,15,17,19') fail(W, 'Odd lights ' + (await litNums(page)).join());
  await page.tap('.nbtn[data-m="even"]'); await page.waitForTimeout(500);
  if ((await litNums(page)).length !== 10 || (await litNums(page))[0] !== 2) fail(W, 'Even lights ' + (await litNums(page)).join());
  await shot(page, size, '2-even');
  await page.tap('.nbtn[data-m="by5"]'); await page.waitForTimeout(1300);
  const early = (await litNums(page)).length; await page.waitForFunction(() => document.querySelectorAll('#nbBoard .ntile.lit').length === 4, null, { timeout: 15000 }).catch(() => {});
  const by5 = (await litNums(page)).join(); if (by5 !== '5,10,15,20') fail(W, 'count by 5s lights ' + by5);
  if (early > 1) fail(W, 'count by 5s should light one number at a time, ' + early + ' lit at once');
  await page.tap('.nbtn[data-m="mine"]'); await page.tap('.ntile[data-n="7"]'); await page.waitForTimeout(450);
  const mine = await page.$$eval('#nbBoard .ntile.mine', a => a.map(t => t.dataset.n).join());
  if (mine !== '7' || (await litNums(page)).length) fail(W, 'My number: only 7 should glow, got ' + mine);
  await page.tap('.ntile[data-n="12"]'); if ((await page.$$eval('#nbBoard .ntile.mine', a => a.map(t => t.dataset.n).join())) !== '12') fail(W, 'My number should move to 12');
  await audit(page, W + ' / My number'); await shot(page, size, '3-mine');
  await page.tap('.nbtn[data-m="mine"]'); /* off again */
  if (await page.$('.nbtn.on')) fail(W, 'tapping a lit button again should turn it off');
  /* 1-200 with pages */
  await page.tap('#nbLevels button[data-l="1"]'); await page.waitForTimeout(200);
  if ((await page.textContent('#nbPage')) !== '1–50') fail(W, 'first page of 1-200: ' + await page.textContent('#nbPage'));
  await page.tap('.nbtn[data-m="even"]');
  for (let i = 0; i < 3; i++) await page.tap('#nbNext');
  await page.waitForTimeout(450);
  if ((await page.textContent('#nbPage')) !== '151–200' || !(await page.isDisabled('#nbNext'))) fail(W, 'last page of 1-200: ' + await page.textContent('#nbPage'));
  const ev = await litNums(page); if (ev.length !== 25 || ev[0] !== 152 || ev[24] !== 200) fail(W, 'Even on 151-200 lights ' + ev.length);
  await audit(page, W + ' / 1-200 last page'); await shot(page, size, '4-twohundred');
  /* 1-2,000: last page, count by 10s */
  await page.tap('#nbLevels button[data-l="2"]'); await page.waitForTimeout(200);
  if (!(await page.isDisabled('#nbPrev'))) fail(W, 'first page of 1-2,000: Back should be off');
  await page.evaluate(() => { NumberLot.NB.page = 38; document.querySelector('#nbNext').click(); });
  await page.waitForTimeout(150);
  if ((await page.textContent('#nbPage')) !== '1,951–2,000') fail(W, 'last page of 1-2,000: ' + await page.textContent('#nbPage'));
  await page.tap('.nbtn[data-m="by10"]'); await page.waitForFunction(() => document.querySelectorAll('#nbBoard .ntile.lit').length === 5, null, { timeout: 20000 }).catch(() => {});
  if ((await litNums(page)).join() !== '1960,1970,1980,1990,2000') fail(W, 'count by 10s on 1,951-2,000 lights ' + (await litNums(page)).join());
  await audit(page, W + ' / 1-2,000 last page'); await shot(page, size, '5-twothousand');
  if (first) { /* every clip decodes, and is a sensible length */
    const bad = await page.evaluate(async () => { const V = window.__vgNB, out = []; V.AU.on();
      for (const k of Object.keys(V.VOX.clips).filter(k => /^(nb_|c\d|h\d|k\d)/.test(k))) { const b = await V.vbuf(k); if (!b) { out.push(k + ' no sound'); continue; }
        const max = k.startsWith('nb_') ? 6 : 1.8; if (b.duration < 0.2 || b.duration > max) out.push(`${k} ${b.duration.toFixed(2)}s`); }
      return [out, Object.keys(V.VOX.clips).filter(k => /^c\d/.test(k)).length]; });
    if (bad[1] !== 99) fail(W, 'number clips loaded: ' + bad[1]);
    if (bad[0].length) fail(W, 'voice clips: ' + bad[0].slice(0, 6).join(', '));
  }
  await page.tap('#numbers [data-go="home"]'); await page.waitForSelector('#home.on');
  const tilesOk = await page.evaluate(() => { const t = [...document.querySelectorAll('#tiles .tile')], g = document.querySelector('#tiles').getBoundingClientRect();
    return t.length === 10 && t.every(x => { const r = x.getBoundingClientRect(); return r.height > 80 && r.bottom <= g.bottom + 1; }); });
  if (!tilesOk) fail(W, 'home should show 10 tiles, all inside the screen');
  await shot(page, size, '0-home');
  if (errors.length) fail(W, 'errors: ' + errors.join(' | '));
  await ctx.close();
}
(async () => {
  const srv = await serve(), base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch(); let first = true;
  for (const size of SIZES.filter(s => !process.env.ONLY || s.name.includes(process.env.ONLY))) { const before = fails;
    try { await run(browser, base, size, first); } catch (e) { fail(size.name, 'stopped: ' + e.message.split('\n').slice(0, 3).join(' ')); }
    first = false; console.log(`${size.name}: ${fails === before ? 'ok' : 'problems above'}`); }
  await browser.close(); srv.close();
  console.log(fails ? `${fails} problem(s).` : 'All device checks passed.');
  process.exit(fails ? 1 : 0);
})();
