/* Checks the shared copy (chess-lab-share, made by tools/share_copies.py). Run: node chess-lab/tests/share.js   (SHOTS=folder saves pictures)
   No Felix anywhere, nothing asked from Felix's folder, its own saved progress, and a lesson, a board and a game all work. */
const path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), SHOTS = process.env.SHOTS || '', TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png' };
let fails = 0, passes = 0; const ok = (w, c, d = '') => { if (c) passes++; else { fails++; console.log(`  FAIL ${w} ${d}`); } };
(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); fs.createReadStream(f).pipe(r); });
  await new Promise(d => srv.listen(0, d)); const base = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
  const pg = await (await b.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, deviceScaleFactor: SHOTS ? 2 : 1 })).newPage(), asked = [];
  pg.setDefaultTimeout(8000); pg.on('pageerror', e => ok('no page errors', false, e.message)); pg.on('response', r => { if (r.url().startsWith(base)) { asked.push(r.url()); ok('file found', r.ok(), r.url()); } }); await pg.route(/fonts\.g/, r => r.abort());
  // someone already plays the family app on this iPad
  const mine = { 'chesslab.v1': '{"lessons":{"s1":{"stars":3,"real":true}}}', 'chesslab.boards.v1': '{"v":1,"active":"egypt","boards":[]}', 'chesslab.games.v1': '{"v":1,"two":{"moves":["e2e4"]}}' };
  await pg.goto(base + 'chess-lab/view.json'); await pg.evaluate(s => { for (const k in s) localStorage.setItem(k, s[k]); }, mine); asked.length = 0;
  await pg.goto(base + 'chess-lab-share/'); const text = await pg.textContent('#app');
  ok('his name on the home screen', /Rowan's training program/.test(text) && /so Rowan can start over/.test(text)); ok('starts fresh', await pg.locator('.lesson-btn.done').count() === 0 && /Marble Hall/.test(text) && !/going\./.test(text));
  if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, 'share-home.png') }); }
  const words = await pg.evaluate(() => JSON.stringify(DATA)); ok('no other name in any lesson', !/felix|everett/i.test(words) && /Rowan/.test(words));
  ok('hidden from search engines', await pg.getAttribute('meta[name=robots]', 'content') === 'noindex'); ok('home screen icon', (await pg.request.get(base + 'chess-lab-share/apple-touch-icon.png')).ok());
  await pg.click('#room'); await pg.click('#new-board'); await pg.click('[data-pick=sea]'); await pg.click('[data-step="4"]'); await pg.click('#play'); ok('his own board', await pg.evaluate(() => BOARDS.boards.length === 1 && BOARDS.active === 'b1'));
  await pg.click('[data-open=s1]'); await pg.click('#go'); ok('a lesson opens', /Watch/.test(await pg.textContent('#panel'))); await pg.click('#back');
  await pg.click('#play-game'); await pg.click('[data-choose=level][data-value="5"]'); await pg.click('#start'); await pg.evaluate(() => { tapSquare('h2'); tapSquare('h4'); }); await pg.waitForFunction(() => !G.thinking); await pg.evaluate(() => { tapSquare('a2'); tapSquare('a4'); }); await pg.waitForFunction(() => !G.thinking && G.chess.history().length === 4); ok('the computer plays', true);
  await pg.reload(); ok('game kept after closing', /a game going/.test(await pg.textContent('#app'))); await pg.click('.grownups summary'); for (const l of await pg.locator('.grownups a').all()) ok('license opens', (await pg.request.get(new URL(await l.getAttribute('href'), base + 'chess-lab-share/').href)).ok());
  await pg.click('#reset'); await pg.click('#reset'); ok("the family app's saved progress is untouched", await pg.evaluate(s => Object.keys(s).every(k => localStorage.getItem(k) === s[k]), mine));
  ok('uses only its own files', asked.every(u => u.startsWith(base + 'chess-lab-share/')), asked.filter(u => !u.includes('-share')).join());
  await b.close(); srv.close(); console.log(fails ? `${fails} failed, ${passes} passed` : `All ${passes} checks passed`); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message.slice(0, 400)); process.exit(1); });
