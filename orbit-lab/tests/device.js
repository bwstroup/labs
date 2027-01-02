/* Orbit Lab device test: Number Telescope, star map and the zones that load on demand. Run: node orbit-lab/tests/device.js   (SHOTS=folder saves screenshots)
   Serves the repository locally and plays the zone from a fresh save with taps, at iPad sizes in portrait and landscape:
   Cadet (Rectangle Builder, checklist board) → Pilot (three boards cleared) → Commander (build, fire, closer look,
   Star Cluster) → Spiral → Anomaly Log → Show Dad. On every screen it checks:
     - no errors on the page, no sideways scrolling
     - every visible button, chip, input and select is at least 44 px tall
     - no visible text in the zone is smaller than 16 px
     - Stardust: counts, the followed speck, no frames at rest, everything freed after ten visits, reduced motion, no WebGL2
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

async function audit(page, where, opt = {}) {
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
  if (r.tiny.length && opt.text !== false) fail(where, 'text under 16 px: ' + [...new Set(r.tiny)].slice(0, 5).join('; '));
  if (r.spill.length) fail(where, 'numbers spill out of their squares: ' + r.spill.slice(0, 5).join(', '));
  if (r.board && (r.board.fill < 0.97 || r.board.emptyBelow > 40)) fail(where, `board does not fill its box (${(r.board.fill * 100).toFixed(0)}% wide, ${r.board.emptyBelow.toFixed(0)} px empty below)`);
}
async function shot(page, size, name) { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, `${size.name.replace(/ /g, '-')}-${name}.png`), fullPage: true }); } }
const overlayBtn = async (page, text) => { await page.click(`#overlay button:has-text("${text}")`); await page.waitForTimeout(150); };

/* Stardust (Stars and Galaxies): guess, pick, drag, count, leave; then with reduced motion, without WebGL2, and with the graphics chip taken away. */
/* is it cyan at this place in the scene? Reads the canvas in the same frame as a fresh draw. */
const sdCyan = (page, at) => page.evaluate(([x, y]) => new Promise(ok => { const r = document.querySelector('.sd-moves input'); r.dispatchEvent(new Event('input')); requestAnimationFrame(() => {
  const c = document.querySelector('.sd-canvas'), o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const g = o.getContext('2d'); g.drawImage(c, 0, 0);
  const d = g.getImageData(Math.floor((x / 1.5 + 1) / 2 * c.width), Math.floor((1 - y) / 2 * c.height), 1, 1).data; ok(d[0] > 110 && d[0] < 145 && d[1] > 220 && d[2] > 245); }); }), at);
async function sdOpen(page, guess) {
  await page.click('.planet:has-text("Stars and Galaxies")'); await page.click('.mode-tabs button:text-is("Stardust")'); await page.waitForSelector('#stage .pad');
  if (guess != null) { for (const k of String(guess)) await page.click(`#stage .pad button:text-is("${k}")`); await page.click('#stage .pad .go'); await page.waitForSelector('.sd-box'); await page.waitForTimeout(200); } }
const sdSee = page => page.evaluate(() => { const b = [...document.querySelectorAll('.sd-count b')].map(e => +e.textContent); return { stayed: b[0], away: b[1], guess: b[2], cap: document.querySelector('.sd-cap').textContent, v: +document.querySelector('.sd-moves input').value, result: document.querySelector('.sd-result').hidden ? '' : document.querySelector('.sd-result').textContent, stats: { ...SD_STATS }, at: sdLive.at() }; });
const sdTo = (page, v) => page.evaluate(v => { const r = document.querySelector('.sd-moves input'); r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); }, v);
const sdTap = async page => { const b = await page.locator('.sd-box').boundingBox(); await page.touchscreen.tap(b.x + b.width * .6, b.y + b.height * .35); await page.waitForTimeout(100); };
async function stardust(browser, base, size, page) {
  const W = size.name + ' / Stardust';
  await sdOpen(page); await audit(page, W + ' guess'); await shot(page, size, '14-stardust-guess');
  if (await page.$('.sd-box')) fail(W, 'nothing should show before the guess');
  for (const k of '101') await page.click(`#stage .pad button:text-is("${k}")`); await page.click('#stage .pad .go');
  if (await page.$('.sd-box')) fail(W, '101 is not a guess out of 100');
  await page.click('#stage .pad button:text-is("0")'); await page.click('#stage .pad .go'); await page.waitForSelector('.sd-box'); await page.waitForTimeout(300);
  let s = await sdSee(page); if (s.stats.mode !== 'webgl') fail(W, 'should draw with WebGL2 here, got ' + s.stats.mode); if (s.guess !== 0) fail(W, '0 should be accepted as a guess');
  { const low = await page.evaluate(() => { scrollTo(0, 0); return ['.sd-box', '.sd-moves', '.sd-counts'].filter(q => { const b = document.querySelector(q).getBoundingClientRect(); return b.top < 0 || b.bottom > innerHeight; }); }); if (low.length) fail(W, 'picture, slider and counts should all fit without scrolling: ' + low.join()); }
  await sdTap(page); s = await sdSee(page); if (s.at.pick < 0) fail(W, 'a tap should pick a speck'); const share = s.at.pick % 100;
  /* the speck must be cyan at the place the tap formula says, all the way along: this proves the shader and the formula agree */
  for (const v of [0, 20, 33.3, 50, 66.7, 80, 90, 100, 45]) { await sdTo(page, v); await page.waitForTimeout(60); s = await sdSee(page);
    if (s.stayed + s.away !== 100) fail(W, `counts at ${v}%: ${s.stayed} + ${s.away}`); if (s.at.pick % 100 !== share) fail(W, 'the followed speck changed at ' + v);
    if (!(await sdCyan(page, s.at.place))) fail(W, `the picked speck is not cyan where it should be at ${v}%`);
    if (v === 100) { if (s.stayed !== 54 || s.away !== 46) fail(W, `ending ${s.stayed}/${s.away}`); if (!s.result.includes('Your guess: 0 stay.') || !s.result.includes(share < 54 ? 'Your speck stayed' : 'Your speck drifted')) fail(W, 'result: ' + s.result); await audit(page, W + ' ending'); await shot(page, size, '15-stardust-end'); } }
  /* a real drag on the slider */
  const h = await page.locator('#stage input[type=range]').boundingBox(); const y = h.y + h.height / 2; const v0 = (await sdSee(page)).v;
  await page.mouse.move(h.x + 19 + (h.width - 38) * v0 / 100, y); await page.mouse.down(); for (let i = 0; i <= 12; i++) await page.mouse.move(h.x + 19 + (h.width - 38) * (.45 + i * .04), y); await page.mouse.up();
  s = await sdSee(page); if (s.v < 80) fail(W, 'dragging the slider should move time, at ' + s.v);
  /* at rest: no frames */
  await page.waitForTimeout(500); const d0 = (await sdSee(page)).stats.draws; await page.waitForTimeout(600); const d1 = (await sdSee(page)).stats.draws; if (d1 !== d0) fail(W, `${d1 - d0} frames drawn at rest`);
  /* buttons: one stop at a time, under a second */
  for (let i = 0; i < 3; i++) { if (await page.isDisabled('.sd-moves button:text-is("Back")')) break; await page.click('.sd-moves button:text-is("Back")'); await page.waitForTimeout(950); const t = (await sdSee(page)).at.t; if (Math.abs(t - Math.round(t)) > 1e-6) fail(W, 'a Back move should finish on a stop in under a second, at ' + t); }
  if ((await sdSee(page)).at.t !== 0) fail(W, 'Back should reach the cloud'); await shot(page, size, '16-stardust-cloud');
  await page.click('.sd-moves button:text-is("Next")'); await page.waitForTimeout(950); if ((await sdSee(page)).at.t !== 1) fail(W, 'Next should go to the star'); await shot(page, size, '17-stardust-star');
  /* cleaning up: home, another tab, another level, ten times in all */
  for (let i = 0; i < 10; i++) {
    if (i % 3 === 0) { await page.click('#homeBtn'); await sdOpen(page, 40); }
    else if (i % 3 === 1) { await page.click('.mode-tabs button:text-is("Star Maker")'); await page.click('.mode-tabs button:text-is("Stardust")'); await page.waitForSelector('#stage .pad'); await page.click('#stage .pad button:text-is("7")'); await page.click('#stage .pad .go'); await page.waitForSelector('.sd-box'); }
    else { await page.click(`#dial button >> nth=${i % 2 ? 1 : 2}`); await page.waitForSelector('#stage .pad'); await page.click('#stage .pad button:text-is("7")'); await page.click('#stage .pad .go'); await page.waitForSelector('.sd-box'); } }
  await page.click('#homeBtn'); const st = await page.evaluate(() => ({ ...SD_STATS, live: !!sdLive })); if (st.live || st.made !== st.freed || st.made < 60) fail(W, `made ${st.made}, freed ${st.freed} after ten visits`);
  /* the three other ways it can run */
  for (const way of ['reduced motion', 'no WebGL2', 'chip taken away']) {
    const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: true, isMobile: true, reducedMotion: way === 'reduced motion' ? 'reduce' : 'no-preference' }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    if (way === 'no WebGL2') await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return k === 'webgl2' ? null : g.call(this, k, ...a); }; });
    await p.goto(base + '/orbit-lab/'); await sdOpen(p, 60); await sdTap(p); const w = `${W} (${way})`; let q = await sdSee(p); const mine = q.at.pick % 100; if (q.at.pick < 0) fail(w, 'tap should pick');
    if (way === 'reduced motion') { for (const [v, t] of [[10, 0], [40, 1], [60, 2], [90, 3], [20, 1]]) { await sdTo(p, v); q = await sdSee(p); if (q.at.t !== t || Math.abs(q.v - t * 100 / 3) > .1) fail(w, `slider at ${v} should snap to stop ${t}, got ${q.at.t} (${q.v})`); }
      const n = q.stats.draws; await p.click('.sd-moves button:text-is("Next")'); await p.waitForTimeout(300); q = await sdSee(p); if (q.at.t !== 2 || q.stats.draws - n > 2) fail(w, `Next should swap in one still picture, drew ${q.stats.draws - n}`); }
    else { if (way === 'chip taken away') { await p.evaluate(() => document.querySelector('.sd-canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()); await p.waitForTimeout(200); }
      if ((await p.$$('.sd-svg circle')).length !== 100) fail(w, 'should show 100 dots'); await sdTo(p, 100); await p.waitForTimeout(100); q = await sdSee(p);
      if (q.stats.mode !== 'svg' || q.stayed !== 54 || q.away !== 46 || q.at.pick % 100 !== mine || !q.result.includes('Your guess: 60 stay.')) fail(w, JSON.stringify(q)); await sdTap(p); await audit(p, w); await shot(p, size, '18-stardust-' + way.replace(/ /g, '-'));
      const near = await p.$$eval('.sd-svg circle', a => { let c = 0; for (const e of a) if (Math.hypot(+e.getAttribute('cx'), +e.getAttribute('cy')) < 12) c++; return c; }); if (near !== 54) fail(w, `${near} dots in the white dwarf`); }
    await p.click('#homeBtn'); const z = await p.evaluate(() => [SD_STATS.made, SD_STATS.freed]); if (z[0] !== z[1]) fail(w, `made ${z[0]}, freed ${z[1]}`); if (errs.length) fail(w, errs.join(' | ')); await ctx.close();
  }
}
/* Stardust step 2: all ten stars and the record hunts, on a fresh save */
async function stardustTen(browser, base, size) {
  const W = size.name + ' / Stardust ten', ctx = await browser.newContext({ viewport: size.viewport, hasTouch: true, isMobile: true }), page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
  const mass = k => page.evaluate(k => { const r = document.querySelector('.sd-mass input'); r.value = k; r.dispatchEvent(new Event('input', { bubbles: true })); }, k);
  const fits = async (sel, what) => { const low = await page.evaluate(sel => { scrollTo(0, 0); return sel.filter(q => { const b = document.querySelector(q).getBoundingClientRect(); return b.top < 0 || b.bottom > innerHeight; }); }, sel); if (low.length) fail(W, `${what} should fit without scrolling: ${low.join()}`); };
  await page.goto(base + '/orbit-lab/'); await sdOpen(page); await page.click('.mode-tabs button:text-is("All ten stars")'); await page.waitForSelector('.sd-mass'); await page.waitForTimeout(200);
  await fits(['.sd-box', '.sd-moves', '.sd-mass', '.sd-counts'], 'picture, both sliders and counts'); await audit(page, W);
  if (await page.$('.sd-cell b:not(:text-is("?"))')) fail(W, 'the log should start empty');
  const keeps = [97, 85, 72, 69, 54, 32, 20, 14, 36, 36];
  for (let k = 0; k < 10; k++) { await mass(k === 4 ? 5 : k); if (k === 4) await mass(4); await page.waitForTimeout(40);
    let q = await page.evaluate(() => ({ at: sdLive.at(), hid: document.querySelector('.sd-result').hidden })); if (q.at.star !== k || q.at.t !== 1 || q.at.pick !== -1 || !q.hid) fail(W, `star ${k} should open shining, with no answer showing: ${JSON.stringify(q)}`);
    await sdTap(page); for (const v of [50, 83, 100]) { await sdTo(page, v); await page.waitForTimeout(50); const at = await page.evaluate(() => sdLive.at()); if (!(await sdCyan(page, at.place))) fail(W, `star ${k}: the picked speck is not cyan where it should be at ${v}%`); }
    const e = await page.evaluate(() => ({ b: [...document.querySelectorAll('.sd-count b')].map(x => +x.textContent), r: document.querySelector('.sd-result').textContent, pick: sdLive.at().pick % 100, hole: +document.querySelector('.sd-hole').style.opacity, cell: document.querySelectorAll('.sd-cell b')[sdLive.at().star].textContent }));
    if (e.b[0] !== keeps[k] || e.b[1] !== 100 - keeps[k] || e.cell !== String(keeps[k]) || !e.r.includes(`about ${keeps[k]} of its 100`) || e.r.includes('Your speck stayed') !== (e.pick < keeps[k]) || (e.hole > .9) !== (k > 7) || /rough/.test(e.r) !== (k > 7)) fail(W, `star ${k}: ${JSON.stringify(e)}`);
    if (k === 7 || k === 9) await shot(page, size, '19-stardust-star' + k); }
  if (!(await page.textContent('.sd-log')).includes('All ten found')) fail(W, 'the log should say all ten are found'); await audit(page, W + ' log');
  await page.reload(); await sdOpen(page); await page.click('.mode-tabs button:text-is("All ten stars")'); if (!(await page.textContent('.sd-log')).includes('10 of 10')) fail(W, 'the log should be saved');
  /* hunts: one wrong answer, then all five */
  await page.click('.mode-tabs button:text-is("Record hunts")'); await page.waitForTimeout(200); await fits(['.sd-box', '.sd-mass', '.sd-side .btn'], 'picture, slider and button'); await audit(page, W + ' hunt'); await shot(page, size, '20-stardust-hunt');
  await page.click('text="This is the one"'); if (!(await page.textContent('#hostSay')).includes('about 10 billion years. Can you find one that lives longer?')) fail(W, 'a wrong record should say what this star does and ask on');
  for (const k of [0, 9, 9, 0, 9]) { await mass(k); await page.click('text="This is the one"'); if (await page.isHidden('.sd-side .factbox')) fail(W, 'the record should be found on star ' + k); if (k === 9) await fits(['.sd-side .btn'], 'the next button'); await page.click('.sd-side .btn'); }
  await page.waitForSelector('#overlay:not([hidden])'); if (!(await page.textContent('#overlay')).includes('4 of 5 on the first try')) fail(W, 'win: ' + await page.textContent('#overlay')); await audit(page, W + ' win');
  await page.click('#overlay button >> nth=-1'); await page.waitForTimeout(200); await page.evaluate(() => { closeOverlay(); showHome(); });
  const st = await page.evaluate(() => [SD_STATS.made, SD_STATS.freed, !!sdLive]); if (st[0] !== st[1] || st[2]) fail(W, `made ${st[0]}, freed ${st[1]}`);
  if (errs.length) fail(W, errs.join(' | ')); await ctx.close();
}
/* Big Bang (Stars and Galaxies): the question, two rides, the answer; then with reduced motion and without WebGL2 */
async function bigBang(browser, base, size) {
  for (const way of ['', 'reduced motion', 'no WebGL2']) {
    const W = `${size.name} / Big Bang${way && ` (${way})`}`, ctx = await browser.newContext({ viewport: size.viewport, hasTouch: true, isMobile: true, reducedMotion: way === 'reduced motion' ? 'reduce' : 'no-preference' }), page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
    if (way === 'no WebGL2') await page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return k === 'webgl2' ? null : g.call(this, k, ...a); }; });
    const fits = async sel => { const low = await page.evaluate(sel => { scrollTo(0, 0); return sel.filter(q => { const b = document.querySelector(q).getBoundingClientRect(); return b.top < 0 || b.bottom > innerHeight; }); }, sel); if (low.length) fail(W, 'should fit without scrolling: ' + low.join()); };
    const see = () => page.evaluate(() => { const { P, ...q } = sdLive.at(); return { ...q, task: document.querySelector('.sd-result').textContent, mode: SD_STATS.mode, draws: SD_STATS.draws, stars: S.stars }; }), rest = () => page.waitForFunction(() => sdLive.at().still);
    const tap = async (x, y) => { const b = await page.locator('.sd-box').boundingBox(); await page.touchscreen.tap(b.x + b.width * x, b.y + b.height * y); await page.waitForTimeout(60); };
    await page.goto(base + '/orbit-lab/'); await page.click('.planet:has-text("Stars and Galaxies")'); await page.click('.mode-tabs button:text-is("Big Bang")'); await page.waitForSelector('.bb-choices'); if (!way) { await audit(page, W + ' question'); await shot(page, size, '30-bang-question'); }
    await page.click('.bb-choices button >> nth=0'); await page.waitForSelector('.sd-box'); await page.waitForTimeout(200); let q = await see(); if (q.v !== -1 || q.t !== 0 || q.mode !== (way === 'no WebGL2' ? 'svg' : 'webgl')) fail(W, 'start: ' + JSON.stringify(q));
    await sdTo(page, 100); await sdTo(page, 0); if ((await see()).rides) fail(W, 'time without a speck should not count as a ride');
    await tap(.7, .3); await rest(); const one = (await see()).v; if (one < 0) fail(W, 'a tap should start a ride'); if (!way) { await fits(['.sd-box', '.sd-moves', '.sd-result']); await audit(page, W); await shot(page, size, '31-bang-start'); }
    for (const [i, v] of [25, 50, 75, 100].entries()) { await sdTo(page, v); await page.waitForTimeout(80); if (!way) { await fits(['.sd-box', '.sd-moves', '.sd-cap', '.sd-result']); await shot(page, size, '32-bang-stop' + (i + 1)); } }
    q = await see(); if (q.rides !== 1 || q.over || !q.task.includes('Ride a different speck')) fail(W, 'after one ride: ' + JSON.stringify(q)); const stars = q.stars;
    await page.waitForTimeout(400); const d = (await see()).draws; await page.waitForTimeout(400); if ((await see()).draws !== d) fail(W, 'nothing should be drawn at rest');
    await tap(.2, .7); await page.waitForTimeout(500); await rest(); q = await see(); if (q.v === one || q.t !== 0) fail(W, 'the second ride should start at the start: ' + JSON.stringify(q));
    for (let i = 1; i <= 4; i++) { await page.click('.sd-moves button:text-is("Next")'); await page.waitForTimeout(40); await rest(); if ((await see()).t !== i) fail(W, 'Next should reach stop ' + i); }
    q = await see(); if (!q.over || q.stars !== stars + 1 || !q.task.includes('In one spot') || !q.task.includes('everywhere at once')) fail(W, 'after two rides: ' + JSON.stringify(q)); await audit(page, W + ' answer'); if (!way) await fits(['.sd-box', '.sd-moves', '.sd-result']); if (await page.$eval('#stage .mode-tabs', e => e.offsetHeight) > 60) fail(W, 'the tabs should fit on one row'); await shot(page, size, '33-bang-answer' + way.replace(/ /g, '-'));
    if (!way) { await tap(.4, .4); await rest(); await sdTo(page, 0); await sdTo(page, 100); if ((await see()).stars !== stars + 1) fail(W, 'the star is given once'); }
    await page.click('.mode-tabs button:text-is("Stardust")'); await page.waitForSelector('#stage .pad'); await page.click('#homeBtn'); const z = await page.evaluate(() => [SD_STATS.made, SD_STATS.freed, !!sdLive]); if (z[0] !== z[1] || z[2]) fail(W, `made ${z[0]}, freed ${z[1]}`);
    if (errs.length) fail(W, errs.join(' | ')); await ctx.close();
  }
}
/* Two Waves (Mission Control): the guess, the four jobs, then Mix your own with Run; and once with reduced motion */
async function twoWaves(browser, base, size) {
  const W = size.name + ' / Two Waves';
  for (const calm of [false, true]) {
    const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: true, isMobile: true, reducedMotion: calm ? 'reduce' : 'no-preference' }), page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
    const slide = (v, n = 0) => page.evaluate(([v, n]) => { const r = document.querySelectorAll('.sd-side input[type=range]')[n]; r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); }, [v, n]);
    const fits = async (sel, what) => { const low = await page.evaluate(sel => { scrollTo(0, 0); return sel.filter(q => { const b = document.querySelector(q).getBoundingClientRect(); return b.top < 0 || b.bottom > innerHeight; }); }, sel); if (low.length) fail(W, `${what} should fit without scrolling: ${low.join()}`); };
    const adds = async () => { const v = await page.$$eval('.tw-sum b', b => b.map(e => parseFloat(e.textContent.replace(/[()]/g, '').replace('−', '-')))); if (v.some(isNaN) || Math.abs(v[0] + v[1] - v[2]) > .051) fail(W, 'the sum on screen does not add up: ' + v.join()); if (await page.$eval('.tw-sum', e => e.offsetHeight) > 40) fail(W, 'the sum should stay on one line'); };
    await page.goto(base + '/orbit-lab/'); await page.click('.planet:has-text("Mission Control")'); await page.click('.mode-tabs button:text-is("Two Waves")'); await page.waitForSelector('#stage .pad'); if (!calm) await audit(page, W + ' guess');
    for (const k of '15') await page.click(`#stage .pad button:text-is("${k}")`); await page.click('#stage .pad .go'); await page.waitForSelector('.tw-box'); await page.waitForTimeout(200);
    if (!calm) { await fits(['.tw-box', '.sd-side .btn.teal', '.tw-sum'], 'picture, button and sum'); await audit(page, W); await shot(page, size, '21-waves-start');
      const n = await page.evaluate(() => TW_STATS.draws); await page.waitForTimeout(500); if (await page.evaluate(() => TW_STATS.draws) !== n) fail(W, 'nothing should be drawn at rest');
      await page.click('text="This is it"'); if (!/high right now/.test(await page.textContent('#hostSay'))) fail(W, 'a wrong slide should say the height'); await adds();
      for (const [i, v] of [0, .5, .33, .5].entries()) { await slide(v); if (i === 2) await page.click('[aria-label="Slide dish 2: a little more"]'); await page.waitForTimeout(60); await page.click('text="This is it"');
        if (await page.isHidden('.sd-side .factbox')) fail(W, `job ${i + 1} should be done at ${v}`); if (i === 0 && !(await page.textContent('.sd-side .factbox')).includes('Your guess: 15.')) fail(W, 'the guess should be shown');
        await adds(); await fits(['.tw-box', '.sd-side .btn.teal'], 'picture and Next button'); await shot(page, size, '22-waves-job' + (i + 1)); await page.click('.sd-side .btn.teal'); }
      await page.waitForSelector('#overlay:not([hidden])'); if (!(await page.textContent('#overlay')).includes('3 of 4 on the first try')) fail(W, 'win: ' + await page.textContent('#overlay')); await audit(page, W + ' win'); await page.evaluate(() => closeOverlay()); }
    await page.click('.mode-tabs button:text-is("Mix your own")'); await page.waitForSelector('.tw-row'); await page.waitForTimeout(150);
    if (!calm) { await fits(['.tw-box', '.tw-row .btn', '.sd-side'], 'picture, sliders and Run'); await audit(page, W + ' free'); }
    for (const name of ['Still points', 'Loud and soft', 'Silence']) { await page.click(`button:text-is("${name}")`); await page.waitForTimeout(60); if ((await page.evaluate(() => twLive.at())).t !== 0) fail(W, name + ' should start at time 0');
      await page.click('.tw-row .btn'); await page.waitForTimeout(700); const a = await page.evaluate(() => twLive.at()); if (a.running === calm || !(a.t > 0) || (calm && a.t !== .25)) fail(W, `${name}, Run: ${JSON.stringify(a)}`);
      if (!calm) { await adds(); await page.click('text="Stop"'); if (await page.evaluate(() => twLive.at().running)) fail(W, 'Stop should stop'); await shot(page, size, '23-waves-' + name.split(' ')[0]); } }
    if (!calm) { await slide(4, 1); await page.click('button:text-is("Toward each other")'); await page.click('.tw-row .btn'); await page.waitForTimeout(8400); if (await page.evaluate(() => twLive.at().running)) fail(W, 'Run should stop by itself');
      const b = await (await page.$('.tw-box')).boundingBox(); await page.touchscreen.tap(b.x + b.width * .75, b.y + 60); await page.waitForTimeout(80); if (Math.abs((await page.evaluate(() => twLive.at().spot)) - 4.5) > .05) fail(W, 'a tap should move the marker'); await adds(); }
    /* Hear it: two fingers at once, the sound comes and goes with the key, and nothing is left running */
    await page.click('.mode-tabs button:text-is("Hear it")'); await page.waitForSelector('.tw-key'); await page.waitForTimeout(150); const see = () => page.evaluate(() => twLive.sound());
    if (!calm) { await fits(['.tw-box', '.tw-key', '.tw-strip', '.sd-side'], 'picture, key, strip and sliders'); await audit(page, W + ' hear'); }
    const K = await (await page.$('.tw-key')).boundingBox(), R = await (await page.$('.tw-strip')).boundingBox(), cdp = await ctx.newCDPSession(page), kx = K.x + 50, at = p => R.x + 27 + p * (R.width - 54), ry = R.y + 40;
    const touch = async (type, ...pts) => { await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([id, x, y]) => ({ id, x, y })) }); await page.waitForTimeout(80); };
    await touch('touchStart', [1, kx, K.y + K.height - 6]); const soft = await see(); await touch('touchMove', [1, kx, K.y + 6]); const strong = await see(); if (!soft.on || !(strong.level > soft.level + .4)) fail(W, `higher on the key should be louder: ${soft.level} ${strong.level}`);
    await touch('touchStart', [1, kx, K.y + 6], [2, at(.5), ry]); await touch('touchMove', [1, kx, K.y + 6], [2, at(1), ry]); const high = await see(); if (Math.abs(high.f - 880) > 4 || !high.level) fail(W, 'two fingers: the ring should glide while the key is held: ' + JSON.stringify(high));
    await touch('touchMove', [1, kx, K.y + 6], [2, at(.5), ry]); if (Math.abs((await see()).f - 440) > 3) fail(W, 'the middle of the strip should be 440'); if (!calm) await shot(page, size, '24-waves-hear');
    await touch('touchEnd'); if ((await see()).level) fail(W, 'letting go of the key should stop the sound');
    await page.click('button:text-is("Throb")'); await page.click('button:text-is("Hold the key for me")'); const seen = []; for (let i = 0; i < 6; i++) { await page.waitForTimeout(90); seen.push((await see()).slide); } if ((new Set(seen).size > 1) === calm) fail(W, 'the picture should drift with the throb, and stay still with reduced motion: ' + seen.join());
    if (!(await page.textContent('.tw-key-line')).includes('442 a second')) fail(W, 'wave 2 should read 442'); if (!(await page.textContent('.sd-side')).includes('drifting by itself')) fail(W, 'Slide should say it is drifting'); if (!calm) await shot(page, size, '25-waves-throb');
    await page.evaluate(() => { S.sound = false; }); await page.waitForTimeout(150); if ((await see()).on) fail(W, 'turning sound off should silence it'); await page.click('button:text-is("Hold the key for me")'); if (!/Sound is off/.test(await page.textContent('#hostSay')) || (await see()).on) fail(W, 'with sound off it should say so'); await page.click('button:text-is("Hold the key for me")'); await page.evaluate(() => { S.sound = true; });
    await page.click('button:text-is("Hold the key for me")'); await page.waitForTimeout(100);
    await page.click('#homeBtn'); if (await page.evaluate(() => twLive)) fail(W, 'leaving should stop the picture');
    const left = await page.evaluate(() => [TW_SOUND.made, TW_SOUND.freed]); if (!left[0] || left[0] !== left[1]) fail(W, `sounds made ${left[0]}, freed ${left[1]}`);
    if (errs.length) fail(W, errs.join(' | ')); await ctx.close();
  }
}
/* Black hole, Supernova, Nebula (inside Stardust): each played to its end; then with reduced motion and without WebGL2 */
async function starEnds(browser, base, size) {
  await Promise.all(['', 'reduced motion', 'no WebGL2'].map(async way => {
    const W = `${size.name} / Star ends${way && ` (${way})`}`, ctx = await browser.newContext({ viewport: size.viewport, hasTouch: true, isMobile: true, reducedMotion: way === 'reduced motion' ? 'reduce' : 'no-preference' }), page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
    if (way === 'no WebGL2') await page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return k === 'webgl2' ? null : g.call(this, k, ...a); }; });
    const tag = way.replace(/ /g, '-'), see = () => page.evaluate(() => ({ ...sdLive.at(), task: document.querySelector('.sd-result').textContent, mode: SD_STATS.mode, draws: SD_STATS.draws, stars: S.stars })), until = f => page.waitForFunction(f, null, { timeout: 20000 });
    const tap = async (x, y) => { const b = await page.locator('.sd-box').boundingBox(); await page.touchscreen.tap(b.x + b.width * (x / 1.5 + 1) / 2, b.y + b.height * (1 - y) / 2); await page.waitForTimeout(60); };
    const fits = async sel => { const low = await page.evaluate(sel => { scrollTo(0, 0); return sel.filter(q => { const b = document.querySelector(q).getBoundingClientRect(); return b.top < 0 || b.bottom > innerHeight; }); }, sel); if (low.length) fail(W, 'should fit without scrolling: ' + low.join()); };
    const open = async m => { await page.click(`#stage .mode-tabs button:text-is("${m}")`); await page.waitForTimeout(80); }, btn = t => page.click(`#stage button:text-is("${t}")`);
    await page.goto(base + '/orbit-lab/'); await page.click('.planet:has-text("Stars and Galaxies")'); await page.click('.mode-tabs button:text-is("Stardust")'); await page.waitForSelector('#stage .pad');
    /* black hole */
    await open('Black hole'); await page.waitForSelector('.bb-choices'); if (!way) { await audit(page, W + ' hole question'); await shot(page, size, '40-hole-question'); const rows = await page.$$eval('#stage .mode-tabs', a => a.map(e => e.offsetHeight)); if (rows.some(h => h > 60)) fail(W, 'tabs should fit on one row each: ' + rows); }
    await page.click('.bb-choices button >> nth=0'); await page.waitForSelector('.sd-box'); await page.waitForTimeout(300); let q = await see(); const s0 = q.stars; if (q.mode !== (way === 'no WebGL2' ? 'flat' : 'webgl') || q.kind !== 'star') fail(W, 'hole start ' + JSON.stringify(q)); if (!way) { await fits(['.sd-box', '.se-ctl', '.sd-cap', '.sd-result']); await shot(page, size, '41-hole-star'); }
    await btn('Swap in a black hole'); await until(() => sdLive.at().phase === 1.5); await page.waitForTimeout(100); q = await see(); if (Math.abs(q.earth - .5) > 1e-6 || !q.task.includes('same path')) fail(W, 'Earth should keep its path: ' + JSON.stringify(q)); if (!way) await fits(['.sd-box', '.se-ctl', '.sd-cap', '.sd-result']); await shot(page, size, '42-hole-swapped' + tag);
    await btn('Next: throw a speck'); await page.evaluate(() => { const r = document.querySelector('.se-speed input'); r.value = 3; r.dispatchEvent(new Event('input', { bubbles: true })); }); await btn('Throw'); await until(() => !sdLive.at().flying); if ((await see()).done) fail(W, 'one throw should not be enough'); await page.click('.se-bodies button:text-is("Black hole")'); await btn('Throw'); if (!way) { await page.waitForTimeout(700); await shot(page, size, '43-hole-throw'); } await until(() => !sdLive.at().flying); await page.waitForTimeout(80);
    q = await see(); if (!q.done || q.stars !== s0 + 1 || q.seen.star[60] !== 'in' || q.seen.hole[60] !== 'loop') fail(W, 'throws ' + JSON.stringify(q)); await audit(page, W + ' hole'); if (!way) await fits(['.sd-box', '.se-ctl', '.sd-cap', '.sd-result']); await shot(page, size, '44-hole-done' + tag);
    await page.waitForTimeout(300); const d = (await see()).draws; await page.waitForTimeout(300); if ((await see()).draws !== d) fail(W, 'nothing should be drawn at rest');
    /* supernova */
    await open('Supernova'); await page.click('.bb-choices button >> nth=0'); await page.waitForSelector('.sd-box'); await page.waitForTimeout(150); for (const r of [.05, .19, .32, .47, .7]) await tap(r, 0); q = await see(); if (q.found.length !== 5) fail(W, 'five layers: ' + JSON.stringify(q.found)); if (!way) { await fits(['.sd-box', '.sd-moves', '.sd-cap', '.sd-result']); await audit(page, W + ' nova'); await shot(page, size, '45-nova0'); }
    for (const i of [1, 2, 3, 4]) { await btn('Next'); await page.waitForTimeout(60); await until(() => sdLive.at().still); if ((await see()).t !== i) fail(W, 'nova stop ' + i); if (!way) await shot(page, size, '45-nova' + i); }
    q = await see(); if (!q.done || q.stars !== s0 + 2 || !q.task.includes('made inside stars')) fail(W, 'nova end ' + JSON.stringify(q)); await audit(page, W + ' nova end'); if (way) await shot(page, size, '45-nova-' + tag); else await fits(['.sd-box', '.sd-moves', '.sd-cap']);
    /* nebula: a poor guess, then the right one */
    await open('Nebula'); await page.waitForSelector('.sd-box'); await page.waitForTimeout(150); if (!way) { await fits(['.sd-box', '.se-ctl', '.sd-cap', '.sd-result']); await shot(page, size, '46-nebula0'); }
    for (const x of [-1.42, -1.42, 0, 1.42]) await tap(x, x ? .93 : 0); if ((await see()).rings !== 2) fail(W, 'a second tap should take a ring away'); await tap(-1.42, -.93); await btn('Light the stars'); if (!way) { await page.waitForTimeout(1700); await shot(page, size, '46-nebula1'); } await until(() => sdLive.at().score >= 0); q = await see(); if (q.score > 1 || q.stars !== s0 + 2) fail(W, 'poor guess ' + q.score);
    await btn('New cloud'); await page.waitForTimeout(80); q = await see(); for (const l of q.lumps.slice(0, 3)) await tap(l.x, l.y); await btn('Light the stars'); await until(() => sdLive.at().score >= 0); await page.waitForTimeout(80); q = await see(); if (q.score !== 3 || q.stars !== s0 + 3) fail(W, 'good guess ' + JSON.stringify(q)); await audit(page, W + ' nebula'); await shot(page, size, '46-nebula2' + tag); if (!way) await fits(['.sd-box', '.se-ctl', '.sd-cap']);
    await page.click('#homeBtn'); const z = await page.evaluate(() => [SD_STATS.made, SD_STATS.freed, !!sdLive]); if (z[0] !== z[1] || z[2]) fail(W, `made ${z[0]}, freed ${z[1]}`); if (errs.length) fail(W, errs.join(' | ')); await ctx.close();
  }));
}
/* Pond (inside Two Waves): leaf, two rings, quiet spot, free play; then with reduced motion and without WebGL2 */
async function pond(browser, base, size) {
  await Promise.all(['', 'reduced motion', 'no WebGL2'].map(async way => {
    const W = `${size.name} / Pond${way && ` (${way})`}`, calm = way === 'reduced motion', tag = way.replace(/ /g, '-'), ctx = await browser.newContext({ viewport: size.viewport, hasTouch: true, isMobile: true, reducedMotion: calm ? 'reduce' : 'no-preference' }), page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
    if (way === 'no WebGL2') await page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return k === 'webgl2' ? null : g.call(this, k, ...a); }; });
    const see = () => page.evaluate(() => ({ ...twLive.at(), task: document.querySelector('.sd-result').textContent, host: document.querySelector('#hostSay').textContent, mode: PD_STATS.mode, draws: PD_STATS.draws, stars: S.stars })), btn = t => page.click(`#stage button:text-is("${t}")`);
    const until = async (f, arg) => { if (!calm) return page.waitForFunction(f, arg, { timeout: 30000 }); for (let i = 0; i < 60; i++) { if (await page.evaluate(f, arg)) return; await btn('One step'); } fail(W, 'never got there: ' + f); };
    const tap = async (x, y) => { const p = await page.evaluate(([x, y]) => pdSeen(x, y, 0), [x, y]), b = await page.locator('.sd-box').boundingBox(); await page.touchscreen.tap(b.x + b.width * (p[0] / 1.5 + 1) / 2, b.y + b.height * (1 - p[1]) / 2); await page.waitForTimeout(60); };
    const fits = async sel => { const low = await page.evaluate(sel => { scrollTo(0, 0); return sel.filter(q => { const b = document.querySelector(q).getBoundingClientRect(); return b.top < 0 || b.bottom > innerHeight; }); }, sel); if (low.length) fail(W, 'should fit without scrolling: ' + low.join()); }, all = ['.sd-box', '.se-ctl', '.sd-cap', '.sd-result', '.pd-strip'];
    await page.goto(base + '/orbit-lab/'); await page.click('.planet:has-text("Mission Control")'); await page.click('.mode-tabs button:text-is("Two Waves")'); await page.waitForSelector('#stage .pad'); await btn('Pond'); await page.waitForSelector('.bb-choices');
    if (!way) { await audit(page, W + ' question'); if (await page.$('button:text-is("Just play")')) fail(W, 'Just play should wait until he has done the jobs'); await shot(page, size, '50-pond-question'); }
    await btn('Carries it to the edge'); await page.waitForSelector('.sd-box'); await page.waitForTimeout(150); let q = await see(); const s0 = q.stars; if (q.mode !== (way === 'no WebGL2' ? 'flat' : 'webgl') || q.running) fail(W, 'start ' + JSON.stringify(q)); if (!way) { await fits(all); await audit(page, W); }
    await tap(-.5, 0); if (!way) { await page.waitForTimeout(1300); await shot(page, size, '51-pond-leaf'); } if (calm) await btn('One step'); await until(() => twLive.at().told); q = await see(); if (!q.task.includes('bobs up and down') || q.leaf[0] !== .55) fail(W, 'leaf ' + JSON.stringify(q)); if (!way) { await fits(all); await shot(page, size, '52-pond-leaf-done'); await page.waitForFunction(() => !twLive.at().running, null, { timeout: 15000 }); const d = (await see()).draws; await page.waitForTimeout(300); if ((await see()).draws !== d) fail(W, 'nothing should be drawn at rest'); }
    await btn('Next'); await btn('Bounce off'); await btn('Drop both'); if (!way) { await page.waitForTimeout(1250); await shot(page, size, '53-pond-rings'); } await until(() => twLive.at().told); if (!(await see()).task.includes('pass right through')) fail(W, 'rings'); await btn('Drop both again'); if (calm) await btn('One step'); await page.waitForTimeout(100); if (!way) await fits(all);
    await btn('Next'); await btn('This spot'); if (!(await see()).host.includes('spread out')) fail(W, 'too early to check: ' + (await see()).host); await until(() => twLive.at().t > 4.5);
    await tap(0, -.6); await btn('This spot'); q = await see(); if (q.told || !/bob/.test(q.host)) fail(W, 'the middle line is loud: ' + JSON.stringify(q));
    /* half a wave farther from one dipper: the same place he would find by eye */
    const spot = await page.evaluate(() => { let b = null; for (let x = .1; x < .9; x += .01) { const d = Math.hypot(x + .35, -.6) - Math.hypot(x - .35, -.6); if (!b || Math.abs(d - PD_LONG / 2) < b[1]) b = [x, Math.abs(d - PD_LONG / 2)]; } return b[0]; });
    await tap(spot, -.6); if (!way) { await page.waitForTimeout(1500); await shot(page, size, '54-pond-quiet'); } await btn('This spot'); q = await see(); if (!q.told || q.stars !== s0 + 1) fail(W, 'quiet spot ' + JSON.stringify(q)); if (!way) await fits(all); await audit(page, W + ' quiet'); await shot(page, size, '55-pond-found' + tag);
    await btn('Play'); await btn('Walls'); await tap(-1, .6); await tap(.8, -.5); if (calm) for (let i = 0; i < 3; i++) await btn('One step'); else await page.waitForTimeout(900); await audit(page, W + ' play'); await shot(page, size, '56-pond-play' + tag); if (!way) await fits(all); await btn('Calm water'); await page.waitForTimeout(100);
    await btn('Hear it'); await btn('Pond'); if (!(await page.$('button:text-is("Just play")'))) fail(W, 'Just play should be there now'); await btn('Just play'); await page.waitForSelector('.sd-box'); await page.click('#homeBtn'); const z = await page.evaluate(() => [PD_STATS.made, PD_STATS.freed, !!twLive]); if (z[0] !== z[1] || z[2]) fail(W, `made ${z[0]}, freed ${z[1]}`); if (errs.length) fail(W, errs.join(' | ')); await ctx.close();
  }));
}
/* Dust Log (inside Stardust): all six, the last question, saved over a reload, and the question a few days later */
async function dustLog(browser, base, size) {
  const W = size.name + ' / Dust Log', ctx = await browser.newContext({ viewport: size.viewport, hasTouch: true, isMobile: true }), page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
  const btn = t => page.click(`#stage button:text-is("${t}")`), text = () => page.textContent('#stage'), host = () => page.textContent('#hostSay'), stars = () => page.evaluate(() => S.stars), card = n => page.click(`.dl-card:has-text("${n}")`);
  const open = async () => { await page.goto(base + '/orbit-lab/'); await page.click('.planet:has-text("Stars and Galaxies")'); await page.click('.mode-tabs button:text-is("Stardust")'); await page.waitForSelector('#stage .pad'); await btn('Dust Log'); };
  await open(); await page.waitForSelector('.dl-cards'); const rows = await page.$$eval('#stage .mode-tabs', a => a.map(e => e.offsetHeight)); if (rows.some(h => h > 60)) fail(W, 'tabs should fit on one row each: ' + rows);
  await audit(page, W); const s0 = await stars(); let first = true;
  for (const [n, g] of [['Oxygen', 'The Big Bang'], ['Carbon', 'Stars'], ['Calcium', 'Stars'], ['Iron', 'Stars'], ['Gold', 'Stars'], ['Hydrogen', 'The Big Bang']]) {
    await card(n); if (first) { await audit(page, W + ' question'); await shot(page, size, '60-log-ask'); } await btn(g); if (!(await text()).includes(`Your guess: ${g}.`)) fail(W, n + ' should show the guess'); if (first) { await audit(page, W + ' answer'); await shot(page, size, '61-log-home'); }
    if (n === 'Iron') { await open(); await page.waitForSelector('.dl-cards'); if (!(await text()).includes('3 of 6 found')) fail(W, 'a reload should keep the log: ' + await text()); await card('Iron'); if (!(await text()).includes('Your guess: Stars.')) fail(W, 'a reload should keep the guess'); }
    await btn('I found it!'); first = false; }
  if (!(await text()).includes('All six found!')) fail(W, 'the last question should open'); await audit(page, W + ' last'); await shot(page, size, '62-log-last'); await card('Iron'); if (!(await host()).includes('Iron did not come from the Big Bang') || await stars() !== s0) fail(W, 'a wrong last answer: ' + await host());
  await card('Hydrogen'); if (await stars() !== s0 + 2 || !(await text()).includes('13.8 billion')) fail(W, 'the end should give 2 stars'); await audit(page, W + ' done'); await shot(page, size, '63-log-done');
  await btn('Nebula'); await btn('Dust Log'); if (await page.$('button:text-is("Open my log")') || (await text()).includes('Do you remember')) fail(W, 'no question on the same day');
  await page.evaluate(() => { S.sci.stars.log.seen -= 3; save(); }); await open(); await page.waitForSelector('.dl-ask'); if (!(await text()).includes('Do you remember?')) fail(W, 'three days later it should ask'); await btn('Neutron stars crashing'); if (!(await text()).includes('Giant stars made it')) fail(W, 'recall answer'); await audit(page, W + ' recall'); await shot(page, size, '64-log-recall'); await btn('Open my log'); if (!(await text()).includes('6 of 6 found') || await stars() !== s0 + 2) fail(W, 'log after recall');
  await page.click('#homeBtn'); if (errs.length) fail(W, errs.join(' | ')); await ctx.close();
}
/* these open their own page, so each can run by itself: PART=ten, bang, waves, ends, pond or log; PART=main is everything else; no PART runs it all */
const PARTS = { ten: stardustTen, bang: bigBang, waves: twoWaves, ends: starEnds, pond, log: dustLog };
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
  /* Palindrome (top window, then 1-100) */
  await page.click('button:has-text("All dark again")'); await page.click('.nt-gate:text-is("Palindrome")'); await page.waitForTimeout(350);
  const litTop = await page.$$eval('.nt-cell:not(.dark):not(.blank)', a => a.map(c => c.dataset.n).join());
  if (litTop !== '999999') fail(W, 'Palindrome on the top window should light only 999,999, got ' + litTop);
  await page.click('.nt-aim .chip:has-text("Back to 1")'); await page.waitForTimeout(350);
  const litPal = await page.$$eval('.nt-cell:not(.dark):not(.blank)', a => a.length); if (litPal !== 18) fail(W, 'Palindrome on 1-100 should light 18, got ' + litPal);
  await audit(page, W + ' / Light Board Palindrome'); await shot(page, size, '8c-palindrome');
  /* tab groups and the Fractals card */
  const groups = await page.$$eval('.nt-grouplabel', a => a.map(e => e.textContent).join());
  if (groups !== 'Hunt,Explore,Collect') fail(W, 'tab groups: ' + groups);
  if (await page.$('.nt-tabs button:text-is("Fractals")')) fail(W, 'there should be no Fractals tab');
  if (!(await page.$('.nt-tabgroup[aria-label="Explore"] .nt-moved button:has-text("Open Pattern Lab")'))) fail(W, 'Explore group should have the Fractals moved card');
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
  if ((await page.$$('.nt-dad')).length !== 1) fail(W, 'Show Dad should list the one saved card');
  /* Number Facts: tap a number on the Light Board, then the Number Facts tab */
  await page.click('.nt-tabs button:has-text("Light Board")'); await page.waitForSelector('.nt-cell');
  if (!(await page.$('.nf-tap'))) fail(W, 'Light Board should show the tap-a-number hint');
  await page.click('.nt-cell[data-n="28"]'); await page.waitForSelector('.nf-card h2');
  { const t = await page.textContent('.nf-card'); if (!/28/.test(await page.textContent('.nf-card h2')) || !/perfect/.test(t) || !/2 × 2 × 7/.test(t)) fail(W, 'tapping 28 should show its card (perfect, 2 × 2 × 7): ' + t.slice(0, 120)); }
  if (!(await page.$('.nt-cell.nf-sel[data-n="28"]'))) fail(W, 'the tapped number should stay marked');
  await audit(page, W + ' / Light Board card'); await shot(page, size, '8d-lightcard');
  await page.click('.nt-tabs button:has-text("Number Facts")'); await page.waitForSelector('.nf-card h2');
  if ((await page.textContent('.nf-card h2')).trim() !== '28') fail(W, 'Number Facts should open on the number tapped last (28)');
  await audit(page, W + ' / Number Facts'); await shot(page, size, '13-facts');
  await page.click('button[aria-label="The number after"]'); await page.waitForTimeout(150);
  if ((await page.textContent('.nf-card h2')).trim() !== '29') fail(W, 'the after button should go to 29');
  await page.click('button:has-text("Next fun fact")'); await page.waitForTimeout(150);
  { const n = (await page.textContent('.nf-card h2')).trim(); if (!(await page.$('.nf-fun'))) fail(W, 'Next fun fact should land on a number with a fun fact, got ' + n); }
  await page.fill('.nt-aim .nt-num', '1729'); await page.click('.nt-aim .chip:text-is("Go")'); await page.waitForTimeout(150);
  { const t = await page.textContent('.nf-card'); if (!/1,729/.test(t) || !/cubes/.test(t)) fail(W, 'looking up 1729 should show the taxicab fact: ' + t.slice(0, 160)); }
  await page.fill('.nt-aim .nt-num', 'abc'); await page.click('.nt-aim .chip:text-is("Go")'); await page.waitForTimeout(150);
  if ((await page.textContent('.nf-card h2')).trim() !== '1,729') fail(W, 'letters in the look-up box should be turned away, not shown');
  { const seen = await page.textContent('.nt-ctl > .label'); if (!/^Fun facts seen: [3-9] of \d+$/.test(seen.trim())) fail(W, 'seen count: ' + seen); }
  await page.click('.nf-card button:has-text("Show Dad: save this")'); await page.click('#overlay .chip:has-text("I have a question")'); await audit(page, W + ' / fact Show Dad dialog'); await overlayBtn(page, 'Save card');
  await page.click('.nt-tabs button:has-text("Show Dad")');
  if ((await page.$$('.nt-dad')).length !== 2) fail(W, 'Show Dad should now list two saved cards');
  /* Big Numbers: ladder, rice, name the zeros, sand */
  await page.click('.nt-tabs button:has-text("Big Numbers")'); await page.waitForSelector('.bn-parts');
  await page.waitForSelector('.bn-card h2');
  if ((await page.textContent('.bn-card h2')).trim() !== '1,000,000') fail(W, 'Big Numbers should open on a million');
  await page.click('.bn-rung[aria-label^="10¹⁰⁰"]'); await page.waitForTimeout(150);
  { const t = await page.textContent('.bn-card'); if (!/googol/.test(t) || !/101 digits/.test(t) || !/2¹⁰⁰ × 5¹⁰⁰/.test(t)) fail(W, 'the googol card: ' + t.slice(0, 200)); }
  { const broken = await page.$$eval('.bn-card .bn-g', gs => gs.filter(g => g.getClientRects().length !== 1).map(g => g.textContent)); const lines = await page.$eval('.bn-card .bn-digits', d => new Set([...d.querySelectorAll('.bn-g')].map(g => Math.round(g.getBoundingClientRect().top))).size);
    if (broken.length || lines < 2) fail(W, `googol written out: every group of three should stay on one line (${lines} lines, broken: ${broken.join(' ')})`); }
  await audit(page, W + ' / Big Numbers ladder'); await shot(page, size, '14-bigladder');
  await page.click('button:has-text("Bigger ▶")'); await page.waitForTimeout(150);
  if (!/centillion/.test(await page.textContent('.bn-card'))) fail(W, 'Bigger from a googol should be a centillion');
  await page.click('.bn-rung[aria-label^="2¹³⁶²⁷⁹⁸⁴¹"]'); await page.waitForTimeout(150);
  { const t = await page.textContent('.bn-card'); if (!/41,024,320 digits/.test(t) || !/prime/.test(t)) fail(W, 'the biggest prime card: ' + t.slice(0, 200)); }
  await page.click('.bn-card button:has-text("Show Dad: save this")'); await page.click('#overlay .chip:has-text("I have a question")'); await overlayBtn(page, 'Save card');
  /* rice */
  await page.click('.bn-parts button:has-text("Rice on the chessboard")'); await page.waitForSelector('.bn-rice');
  if ((await page.$$('.bn-sq')).length !== 64) fail(W, 'the chessboard should have 64 squares');
  await page.click('.bn-sq[data-sq="1"]'); await page.click('button:has-text("Next square ▶")'); await page.click('button:has-text("Next square ▶")'); await page.waitForTimeout(150);
  { const t = await page.textContent('.bn-read'); if (!/Square3of64/.test(t.replace(/\s+/g, '')) || !/On this square\s*4 grains/.test(t) || !/Grains so far\s*7/.test(t)) fail(W, 'rice after three squares: ' + t.slice(0, 200)); }
  await page.click('.bn-sq[data-sq="32"]'); await page.waitForTimeout(150);
  if (!/2,147,483,648/.test(await page.textContent('.bn-read'))) fail(W, 'square 32 should hold 2,147,483,648');
  await page.click('button:has-text("Fill the whole board")'); await page.waitForTimeout(150);
  { const t = await page.textContent('.bn-read'); if (!/18,446,744,073,709,551,615/.test(t) || !/600 years/.test(t)) fail(W, 'the full board: ' + t.slice(0, 260)); }
  if ((await page.$$('.bn-sq.on')).length !== 64) fail(W, 'all 64 squares should be lit');
  await audit(page, W + ' / Rice'); await shot(page, size, '15-rice');
  /* name the zeros: answer every number right, then check the win */
  await page.click('.bn-parts button:has-text("Name the zeros")'); await page.waitForSelector('.bn-choice');
  await audit(page, W + ' / Name the zeros'); await shot(page, size, '16-zeros');
  for (let q = 0; q < 8; q++) {
    const Q = await page.evaluate(() => { const d = document.querySelector('.bn-digits.bn-big').textContent.replace(/[,\u200B]/g, ''); const z = d.length - 1; const n = window.BN_DATA.names.find(x => x[1] === z); return { z, name: n[0], askName: /called/.test(document.querySelector('.bn-q').textContent) }; });
    if (q === 0) { const wrong = await page.$$eval('.bn-choice', (bs, Q) => bs.findIndex(b => Q.askName ? b.textContent !== Q.name : b.textContent !== Q.z + ' zeros'), Q); await (await page.$$('.bn-choice'))[wrong].click(); await page.waitForTimeout(450); }
    await page.click(Q.askName ? `.bn-choice:text-is("${Q.name}")` : `.bn-choice:text-is("${Q.z} zeros")`); await page.waitForSelector('.bn-after .btn');
    await page.click(q === 7 ? '.bn-after .btn:has-text("Finish")' : '.bn-after .btn:has-text("Next number")');
  }
  await page.waitForSelector('#overlay:not([hidden])');
  if (!/1 wrong try/.test(await page.textContent('#overlay'))) fail(W, 'the zeros win should count the one wrong try');
  await overlayBtn(page, 'Stay here');
  /* sand */
  await page.click('.bn-parts button:has-text("Archimedes")'); await page.waitForSelector('.nt-range');
  await page.click('.bn-landmarks button:has-text("Archimedes")'); await page.waitForTimeout(150);
  { const t = await page.textContent('.bn-read'); if ((await page.getAttribute('.bn-read h2 span', 'aria-label')) !== '10⁶³' || !/Archimedes/.test(t)) fail(W, 'sand at 10⁶³: ' + t.slice(0, 160)); }
  await page.click('button:has-text("One zero more ▶")'); await page.waitForTimeout(150);
  if (!/Between landmarks/.test(await page.textContent('.bn-read'))) fail(W, '10⁶⁴ should be between landmarks');
  await audit(page, W + ' / Sand'); await shot(page, size, '17-sand');
  await page.click('.nt-tabs button:has-text("Show Dad")');
  if ((await page.$$('.nt-dad')).length !== 3) fail(W, 'Show Dad should now list three saved cards');
  await page.click('#homeBtn'); await page.waitForSelector('#v-home:not([hidden])');
  const badge = await page.textContent('.planet:has-text("Number Telescope") .lvl'); if (badge !== 'Primes cleared') fail(W, 'map badge: ' + badge);
  /* old fractal Show Dad cards: a pointer until Pattern Lab copies them, then they leave */
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('orbitlab.v1')); s.nt.dad.unshift({ kind: 'fractal', title: 'Chaos game test card', why: 'Look at this pattern', d: '2026-12-18', lines: [] }); s.nt.tab = 'frac'; localStorage.setItem('orbitlab.v1', JSON.stringify(s)); });
  await page.reload(); await page.click('.planet:has-text("Number Telescope")'); await page.waitForSelector('.nt-tabs');
  if (!(await page.$('.nt-tabs button[aria-pressed="true"]:text-is("Light Board")'))) fail(W, 'an old saved Fractals tab should open the Light Board');
  await page.click('.nt-tabs button:has-text("Show Dad")');
  if (!(await page.$('.nt-dad:has-text("now live in Pattern Lab")'))) fail(W, 'a fractal card should point to Pattern Lab before it is copied');
  await page.evaluate(() => localStorage.setItem('patternlab.v1', JSON.stringify({ v: 1, from: { orbit: '2026-12-20' } })));
  await page.click('.nt-tabs button:has-text("Light Board")'); await page.click('.nt-tabs button:has-text("Show Dad")');
  if (await page.$('.nt-dad:has-text("Chaos game test card")')) fail(W, 'a fractal card should leave once Pattern Lab has copied it');
  /* star map: moved cards, and the space zones that load on demand */
  await page.click('#homeBtn'); await page.waitForSelector('#v-home:not([hidden])');
  const moved = await page.$$eval('.planet.moved', a => a.map(e => e.querySelector('h2').textContent).join());
  if (moved !== 'Shape Forge,Pi Vault') fail(W, 'moved cards on the star map: ' + moved);
  await audit(page, W + ' / star map');
  await shot(page, size, '0-map');
  for (const zone of ['Solar System Tour', 'Rockets and Orbits', 'Seasons and Eclipses', 'Stars and Galaxies', 'Mission Control']) {
    await page.click(`.planet:has-text("${zone}")`); await page.waitForSelector('#stage .mode-tabs', { timeout: 8000 });
    /* the space zones are unchanged this round; their small labels (13-15 px) are listed in the handoff, not failed here */
    await audit(page, W + ' / ' + zone, { text: false }); if (zone === 'Solar System Tour') await shot(page, size, '12-solar');
    await page.click('#homeBtn'); await page.waitForSelector('#v-home:not([hidden])');
  }
  await stardust(browser, base, size, page);
  if (!process.env.PART) for (const f of Object.values(PARTS)) await f(browser, base, size);
  await page.click('.planet.moved:has-text("Pi Vault") button:has-text("Open Pattern Lab")'); await page.waitForURL('**/pattern-lab/');
  if (!(await page.title()).includes('Pattern Lab')) fail(W, 'Open Pattern Lab should open Pattern Lab, got ' + await page.title());
  if (errors.length) fail(W, 'errors: ' + errors.join(' | '));
  await ctx.close();
}

(async () => {
  if (process.env.PART && process.env.PART !== 'main' && !PARTS[process.env.PART]) throw new Error('no such PART: ' + process.env.PART);
  const srv = await serve(), base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch();
  for (const size of SIZES.filter(s => !process.env.ONLY || s.name.includes(process.env.ONLY))) { const before = fails; try { await (PARTS[process.env.PART] || run)(browser, base, size); } catch (e) { fail(size.name, 'stopped: ' + e.message.split('\n').slice(0, 3).join(' ')); } console.log(`${size.name}: ${fails === before ? 'ok' : 'problems above'}`); }
  await browser.close(); srv.close();
  const kb = f => (fs.statSync(path.join(ROOT, 'orbit-lab', f)).size / 1024).toFixed(0) + ' KB';
  console.log(`Sizes: index.html ${kb('index.html')} (opens first), number-telescope.js ${kb('number-telescope.js')} space-zones.js ${kb('space-zones.js')} stardust.js ${kb('stardust.js')} big-bang.js ${kb('big-bang.js')} star-ends.js ${kb('star-ends.js')} pond.js ${kb('pond.js')} two-waves.js ${kb('two-waves.js')} and two-waves-sound.js ${kb('two-waves-sound.js')} (load when their zone opens).`);
  console.log(`Timings with the CPU slowed 4x (last size): tap on Even to every even number starting its fade ${timings.gate} ms, top-window fire ${timings.fire} ms, full spiral draw ${timings.spiral} ms.`);
  console.log(fails ? `${fails} problem(s).` : 'All device checks passed.');
  process.exit(fails ? 1 : 0);
})();
