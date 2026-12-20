/* Pattern Lab device test. Run: node pattern-lab/tests/device.js   (SHOTS=folder saves screenshots)
   Serves the repository locally and plays the app with taps at iPad sizes, portrait and landscape:
   carry-over from Orbit Lab → Shape Forge (a full Name it round, Area, Volume with the calculator) → Pi Vault (learn three
   digits, recite) → Fractals (Pascal, chaos game, tree, with finds logged) → Field Notebook → Show Dad → Grown-ups.
   On every screen it checks: no errors, no sideways scrolling, every visible button, chip and input at least 44 px tall,
   no visible text under 16 px. Exit code 1 if anything fails. */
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
let fails = 0;
const fail = (where, what) => { fails++; console.log(`  FAIL ${where}: ${what}`); };
async function audit(page, where) {
  const r = await page.evaluate(() => {
    const out = { small: [], tiny: [], wide: document.documentElement.scrollWidth > innerWidth + 1 };
    const vis = e => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    const scope = document.querySelector('#overlay:not([hidden])') || document.querySelector('.view:not([hidden])');
    scope.querySelectorAll('button, .chip, input, select').forEach(e => { if (!vis(e) || e.type === 'range' || e.type === 'checkbox') return; const h = e.getBoundingClientRect().height; if (h < 43.5) out.small.push(`${(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30)} ${h.toFixed(0)}px`); });
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT); let n;
    while ((n = walker.nextNode())) { if (!n.textContent.trim()) continue; const e = n.parentElement; if (!vis(e) || e.closest('[aria-hidden="true"]') || e.closest('svg')) continue;
      const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 15.5) out.tiny.push(`"${n.textContent.trim().slice(0, 24)}" ${fs}px`); }
    return out;
  });
  if (r.wide) fail(where, 'sideways scrolling');
  if (r.small.length) fail(where, 'targets under 44 px: ' + r.small.slice(0, 5).join('; '));
  if (r.tiny.length) fail(where, 'text under 16 px: ' + [...new Set(r.tiny)].slice(0, 5).join('; '));
}
async function shot(page, size, name) { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, `${size.name.replace(/ /g, '-')}-${name}.png`), fullPage: true }); } }
const slide = (page, label, v) => page.evaluate(([l, v]) => { const r = document.querySelector(`input[aria-label="${l}"]`); r.value = String(v); r.dispatchEvent(new Event('input')); }, [label, v]);

async function run(browser, base, size) {
  const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); const errors = [], W = size.name;
  page.on('pageerror', e => errors.push(e.message));
  /* an Orbit Lab save as it was on v17, with Shape Forge, Pi Vault and Fractals progress */
  await page.goto(base + '/orbit-lab/');
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('orbitlab.v1', JSON.stringify({ stars: 40, levels: { shapes: 3, pi: 1, flash: 2 }, done: { shapes: 4, pi: 2 }, pi: { groups: 5, best: 17 }, calc: true, sound: true,
    nt: { v: 1, frac: { mode: 'chaos', rows: 20, set: 'd3', corners: 5, jump: 60, rule: 'nosame', angle: 40, shrink: 65, levels: 8 }, log: {}, dad: [{ kind: 'fractal', title: 'Fractal tree from Orbit Lab', img: null, lines: [], why: 'Look at this pattern', d: '2026-12-17' }, { kind: 'board', title: 'Pilot board', a: 1, b: 100, lit: [2] }] } })); });
  await page.goto(base + '/pattern-lab/'); await page.waitForSelector('.station');
  const carried = await page.textContent('#carried');
  if (!/Pi Vault: 15 digits unlocked, best recite 17/.test(carried) || !/1 fractal Show Dad card/.test(carried)) fail(W, 'carry-over note: ' + carried);
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('patternlab.v1')));
  if (st.levels.shapes !== 3 || st.levels.pi !== 1 || st.levels.flash != null || st.done.shapes !== 4 || st.pi.groups !== 5 || !st.calc || st.frac.corners !== 5 || st.dad.length !== 1) fail(W, 'carried data: ' + JSON.stringify(st).slice(0, 300));
  await page.reload(); if (!(await page.isHidden('#carried'))) fail(W, 'carry-over note should show only once');
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('orbitlab.v1')); s.pi.best = 99; localStorage.setItem('orbitlab.v1', JSON.stringify(s)); });
  await page.reload(); if ((await page.evaluate(() => JSON.parse(localStorage.getItem('patternlab.v1')).pi.best)) !== 17) fail(W, 'the copy should happen only once');
  await audit(page, W + ' / home'); await shot(page, size, '1-home');
  /* Shape Forge: one full Name it round at level 4 */
  await page.click('.station[data-zone="shapes"]'); await page.click('#dial button[aria-label="Level 4"]');
  for (let q = 0; q < 8; q++) {
    await page.waitForSelector('.opts .rule:not([disabled]), .ansbox');
    if (q === 0) { await audit(page, W + ' / Shape Forge name'); await shot(page, size, '2-name'); }
    for (const b of await page.$$('.opts .rule')) { if (await b.isDisabled()) continue; await b.click(); if (await page.$('.opts .rule.right')) break; }
    const nxt = await page.$('.next-row button'); if (nxt) { const fb = await page.$('.pl-find'); if (fb) await fb.click(); await nxt.click(); } else await page.waitForTimeout(1600);
  }
  await page.waitForSelector('#overlay:not([hidden]) .win'); await audit(page, W + ' / win'); await shot(page, size, '3-win');
  if (!/\+[12] tiles? · [12] in all|\+\d tiles? · \d+ in all/.test(await page.textContent('#overlay .earned'))) fail(W, 'win card tiles: ' + await page.textContent('#overlay .earned'));
  await page.click('#overlay button:has-text("Again")');
  await page.click('.mode-tabs button:has-text("Area")'); await page.waitForSelector('.ansbox'); await audit(page, W + ' / Area'); await shot(page, size, '4-area');
  await page.click('#dial button[aria-label="Level 5+"]'); await page.click('.mode-tabs button:has-text("Volume")'); await page.waitForSelector('.ansbox');
  if (await page.$('.calc-wrap')) { if (await page.isHidden('.calc')) await page.click('.toggle'); await page.click('.calc button[aria-label="pi, 3.14"]'); await page.click('.calc button[aria-label="times"]'); await page.click('.calc button:text-is("2")'); await page.click('.calc button[aria-label="equals"]');
    if ((await page.textContent('.calc-disp')) !== '6.28') fail(W, 'calculator 3.14 × 2 shows ' + await page.textContent('.calc-disp')); }
  else fail(W, 'Volume at level 5+ should offer the π calculator');
  await audit(page, W + ' / Volume'); await shot(page, size, '5-volume');
  await page.click('#homeBtn');
  /* Pi Vault: learn the next three digits, then recite to the goal */
  await page.click('.station[data-zone="pi"]'); await page.click('.mode-tabs button:has-text("Learn")');
  await page.click("button:has-text(\"Hide them, I'm ready\")"); await audit(page, W + ' / Pi learn'); await shot(page, size, '6-pi');
  const digits = await page.evaluate(() => window.__pl.PI_DIGITS);
  const from = await page.evaluate(() => document.querySelectorAll('.d.dim').length);
  const end = await page.evaluate(() => window.__pl.S().pi.groups * 3);
  for (const d of digits.slice(from, end)) await page.click(`.pad button[aria-label="${d}"]`);
  if (!(await page.$('button:has-text("Next 3 digits")'))) fail(W, 'Pi learn: typing every digit should unlock the next three');
  await page.click('.mode-tabs button:has-text("Recite")');
  for (const d of digits.slice(0, 20)) await page.click(`.pad button[aria-label="${d}"]`);
  const piFind = await page.$('.pl-find'); if (!piFind) fail(W, 'Pi recite: reaching the goal should show the find'); else await piFind.click();
  await page.click('.pad .go'); await page.waitForSelector('#overlay:not([hidden]) .win'); await page.click('#overlay button:has-text("Field station")');
  /* Fractals: carried settings first (chaos, 5 corners) */
  await page.click('.station[data-zone="frac"]'); await page.waitForSelector('canvas[aria-label="Chaos game"]');
  if ((await page.textContent('.pl-out')) !== '5') fail(W, 'Fractals should open with the carried 5 corners');
  await slide(page, 'Corners', 3); await slide(page, 'How far each jump goes, in percent', 50); await page.click('.chip:has-text("Any corner")');
  await page.click('button:has-text("Jump once")'); await page.click('button:has-text("+ 10,000 dots")');
  if (!/10,001/.test(await page.textContent('.pl-read'))) fail(W, 'chaos dot count: ' + await page.textContent('.pl-read'));
  const cf = await page.$('.pl-find:has-text("A triangle from random jumps")'); if (!cf) fail(W, 'chaos game: the Sierpinski find should appear'); else await cf.click();
  await audit(page, W + ' / Chaos game'); await shot(page, size, '7-chaos');
  await page.click('button:has-text("Show Dad: save this")'); await page.click('#overlay button:has-text("Save card")');
  await page.click('.mode-tabs button:has-text("Pascal")'); await page.waitForSelector('canvas[aria-label="Pascal\'s triangle"]');
  await page.click('.chip:text-is("Odd")'); await slide(page, 'How many rows', 8); await audit(page, W + " / Pascal 8 rows"); await shot(page, size, '8-pascal8');
  const box = await page.$('canvas.pl-canvas'); await page.evaluate(() => { const c = document.querySelector('canvas.pl-canvas'); scrollBy(0, c.getBoundingClientRect().top - 80); }); const bb = await box.boundingBox(); await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height * 0.6);
  if (!/Row \d+: /.test(await page.textContent('#hostSay'))) fail(W, 'Pascal tap should read the number: ' + await page.textContent('#hostSay'));
  await slide(page, 'How many rows', 32); const pf = await page.$('.pl-find'); if (!pf) fail(W, 'Pascal: odd lit, 32 rows should show the find'); else await pf.click();
  await page.click('.mode-tabs button:has-text("Fractal tree")'); await page.waitForSelector('canvas[aria-label="Fractal tree"]');
  await slide(page, 'Branch angle in degrees', 60); while (!/9 levels/.test(await page.textContent('.pl-ctl'))) await page.click('button[aria-label="Add a level of branches"]');
  await page.click('button[aria-label="Add a level of branches"]');
  if (!/1,023, with 512 tips/.test(await page.textContent('.pl-read'))) fail(W, 'tree count: ' + await page.textContent('.pl-read'));
  const tf = await page.$('.pl-find'); if (!tf) fail(W, 'tree: 10 levels should show the find'); else await tf.click();
  await audit(page, W + ' / Fractal tree'); await shot(page, size, '9-tree');
  await page.click('#homeBtn');
  /* Field Notebook and Show Dad */
  await page.click('.station[data-zone="notebook"]'); await audit(page, W + ' / Notebook'); await shot(page, size, '10-notebook');
  const counts = await page.$$eval('.nb-count', a => a.map(x => x.textContent).join(' | '));
  if (!/^3 of 4 found \| [12] of 2 found$/.test(counts)) fail(W, 'notebook counts: ' + counts);
  await page.click('#homeBtn'); await page.click('.station[data-zone="dad"]'); await audit(page, W + ' / Show Dad'); await shot(page, size, '11-dad');
  if ((await page.$$('.dad')).length !== 2) fail(W, 'Show Dad should list the carried card and the new one');
  if (!(await page.$('.dad-img'))) fail(W, 'the new fractal card should have its picture');
  await page.click('#homeBtn'); await page.click('#grownBtn'); await audit(page, W + ' / Grown-ups'); await shot(page, size, '12-grown');
  if (!/Pattern Lab v\d+ · \d{4}-\d\d-\d\d · WGT-146/.test(await page.textContent('#overlay'))) fail(W, 'grown-ups should show the version and code');
  await page.click('#overlay button:has-text("Done")'); await page.click('#hostBtn'); await audit(page, W + ' / Meet Dr. Taxis'); await page.click('#overlay .btn');
  if (errors.length) fail(W, 'errors: ' + errors.join(' | '));
  await ctx.close();
}
(async () => {
  const srv = await serve(), base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch();
  for (const size of SIZES.filter(s => !process.env.ONLY || s.name.includes(process.env.ONLY))) { const before = fails; try { await run(browser, base, size); } catch (e) { fail(size.name, 'stopped: ' + e.message.split('\n').slice(0, 3).join(' ')); } console.log(`${size.name}: ${fails === before ? 'ok' : 'problems above'}`); }
  await browser.close(); srv.close();
  const kb = f => (fs.statSync(path.join(ROOT, f)).size / 1024).toFixed(0);
  console.log(`Sizes: index.html ${kb('pattern-lab/index.html')} KB, shared/patterns/patterns.js ${kb('shared/patterns/patterns.js')} KB.`);
  console.log(fails ? `${fails} problem(s).` : 'All device checks passed.');
  process.exit(fails ? 1 : 0);
})();
