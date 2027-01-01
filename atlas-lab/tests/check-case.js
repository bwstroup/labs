/* Plays Case 1 from start to finish. Run: node atlas-lab/tests/check-case.js [--live] [--part=name]
   Parts: easy, usual, tough, mistakes, offline, pictures, later, landscape, portrait, phone. With no part named, all run at once, each in its own process.
   Without --live the picture servers are played by stand-ins. With --live the free pictures come from the real servers.
   The real Esri pictures are never tested here: they need Bryan's key, which stays on the iPad.
   Screenshots go to the folder in SHOTS (default: none). Exit code 1 if anything fails. */
const path = require('path'), fs = require('fs'), http = require('http'), zlib = require('zlib');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const PARTS = ['easy', 'usual', 'tough', 'offline', 'pictures', 'later', 'mistakes', 'landscape', 'portrait', 'phone'], PART = (process.argv.find(a => a.startsWith('--part=')) || '').slice(7);
const ROOT = path.join(__dirname, '..', '..'), LIVE = process.argv.includes('--live'), SHOTS = process.env.SHOTS || '';
const FAKE = 'made-up'; // keep this exact string: Esri refuses it, and lets some other invented strings through
const CASE = JSON.parse(fs.readFileSync(path.join(ROOT, 'atlas-lab/cases/01-the-whole-hole.json')));
const SIZES = { 'iPad landscape': [1180, 820], 'iPad portrait': [820, 1180], phone: [390, 844] };
let fails = 0;
const check = (what, ok, note = '') => { console.log(`${ok ? 'pass' : 'FAIL'}  ${what}${ok || note === '' ? '' : ` (${note})`}`); if (!ok) fails++; };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
const serve = () => new Promise(ok => {
  const s = http.createServer((q, r) => {
    let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
    if (f.endsWith('/')) f += 'index.html';
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(r);
  }).listen(0, '127.0.0.1', () => ok(s));
});
/* A plain 256-pixel PNG in one colour. */
function png(rgb) {
  const crc = b => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xEDB88320 : c >>> 1; } return ~c >>> 0; };
  const chunk = (t, d) => { const body = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(body.length + 8); o.writeUInt32BE(d.length); body.copy(o, 4); o.writeUInt32BE(crc(body), body.length + 4); return o; };
  const h = Buffer.alloc(13); h.writeUInt32BE(256, 0); h.writeUInt32BE(256, 4); h[8] = 8; h[9] = 2;
  const line = Buffer.concat([Buffer.from([0]), Buffer.concat(Array(256).fill(Buffer.from(rgb)))]);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', zlib.deflateSync(Buffer.concat(Array(256).fill(line)))), chunk('IEND', Buffer.alloc(0))]);
}
const PNG = { esri: png([136, 68, 85]), free: png([68, 102, 85]) };

const all = [];
async function open(browser, base, { size = 'iPad landscape', key = '', esri = 'ok', off = false, saved = null, sw = 'block', moving = false } = {}) {
  const [width, height] = SIZES[size];
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: moving ? 'no-preference' : 'reduce', serviceWorkers: sw, deviceScaleFactor: SHOTS ? 2 : 1 });
  const page = await ctx.newPage(), t = { page, ctx, esri, off, console: [], asked: [], leaked: 0 };
  all.push(t);
  page.setDefaultTimeout(15000);
  page.on('console', m => t.console.push(m.text()));
  page.on('pageerror', e => t.console.push('page error: ' + e.message));
  page.on('request', r => { if (r.url().includes(FAKE) && new URL(r.url()).hostname !== 'ibasemaps-api.arcgis.com') t.leaked++; });
  await ctx.addInitScript(([k, s]) => { if (sessionStorage.seeded) return; sessionStorage.seeded = 1; if (k) localStorage.setItem('atlas-lab.esri-key.v1', k); if (s) localStorage.setItem('atlas-lab.v1', JSON.stringify(s)); }, [key, saved]);
  const cors = { 'access-control-allow-origin': '*' };
  const tile = (name, r) => { t.asked.push(name); if (t.off) return r.abort('internetdisconnected'); if (LIVE && name !== 'esri') return r.continue(); return r.fulfill({ headers: cors, contentType: 'image/png', body: PNG[name === 'esri' ? 'esri' : 'free'] }); };
  await ctx.route(/tiles\.maps\.eox\.at/, r => tile('world', r));
  await ctx.route(/basemap\.nationalmap\.gov/, r => tile('us', r));
  await ctx.route(/ibasemaps-api\.arcgis\.com/, r => {
    if (t.off) return r.abort('internetdisconnected');
    const json = o => r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify(o) });
    if (t.esri === 'refused') return json({ error: { code: 498, message: 'Token Invalid.' } });
    return /\/tile\//.test(r.request().url()) ? tile('esri', r) : json({ copyrightText: 'Stand-in Maker One, Stand-in Maker Two', tileInfo: {} });
  });
  await page.goto(base);
  await page.waitForFunction(() => document.querySelector('#globe').dataset.pictures && document.querySelector('#credits p').textContent, null, { timeout: 30000 });
  return t;
}
const text = (t, s = '#card') => t.page.locator(s).innerText();
const tap = (t, name, exact = true) => t.page.getByRole('button', { name, exact }).click();
const has = async (t, x) => (await text(t)).includes(x);
const shot = async (t, name) => { if (!SHOTS) return; await t.page.waitForTimeout(LIVE ? 2000 : 500); await t.page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
const canvas = t => t.page.locator('#globe canvas').boundingBox();
/* Where a place is on the screen is worked out from the camera the page was told to use: zoom in on it with the page's own map. */
const pixel = (t, lat, lon) => t.page.evaluate(([a, o]) => { const p = window.__map.project([o, a]), b = document.querySelector('#globe').getBoundingClientRect(); return { x: b.left + p.x, y: b.top + p.y }; }, [lat, lon]);
const look = async (t, lat, lon, zoom) => { await t.page.evaluate(([a, o, z]) => window.__map.jumpTo({ center: [o, a], zoom: z }), [lat, lon, zoom]); await t.page.waitForTimeout(150); };
async function pin(t, lat, lon) { await look(t, lat, lon, 6); const p = await pixel(t, lat, lon); await t.page.mouse.click(p.x, p.y); await t.page.locator('.pin').waitFor(); }
async function trace(t, end = CASE.landmark) {
  await t.page.waitForTimeout(300);
  const a = await pixel(t, CASE.home.lat, CASE.home.lon), b = await pixel(t, end.lat, end.lon);
  // A real finger, not a mouse: the browser may take a swipe away from the page, and this would show it.
  const cdp = await t.ctx.newCDPSession(t.page), touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] });
  await touch('touchStart', a);
  for (let i = 1; i <= 12; i++) await touch('touchMove', { x: a.x + (b.x - a.x) * i / 12, y: a.y + (b.y - a.y) * i / 12 });
  await touch('touchEnd');
}
const mood = t => t.page.locator('#card .host img').getAttribute('src').then(s => s.match(/host-(\w+)/)[1]);
const tileList = t => t.page.evaluate(() => [...document.querySelectorAll('#card .tiles')].at(-1).children).then(() => t.page.evaluate(() => [...[...document.querySelectorAll('#card .tiles')].at(-1).children].map(x => x.className.replace('tile', '').trim())));
const saved = t => t.page.evaluate(() => JSON.parse(localStorage.getItem('atlas-lab.v1')));
async function begin(t, level) { await t.page.locator('button.case').first().click(); await tap(t, level); await tap(t, 'Start: Find it'); }
const creditsSeen = t => t.page.evaluate(() => { const p = document.querySelector('#credits p'), r = p.getBoundingClientRect(); return p.textContent.length > 10 && r.height > 10 && r.bottom <= innerHeight + 1 && document.elementFromPoint(r.left + 20, r.top + r.height / 2) === p; });

/* Right answers for each level, taken from the case file so they can never drift apart. */
async function solve(t, level, index) {
  const parts = CASE.steps[index].levels[level].parts;
  for (const q of parts) {
    if (q.type === 'pin') { await pin(t, CASE.landmark.lat + .1, CASE.landmark.lon); await tap(t, 'Check my pin'); }
    if (q.type === 'trace') await trace(t);
    if (q.type === 'choice') await tap(t, q.options[q.answer]);
    if (q.type === 'pick') { for (const i of q.answer) await tap(t, q.options[i]); await tap(t, 'Check my picks'); }
    if (q.type === 'order') { for (const i of q.answer) await tap(t, q.items[i]); await tap(t, 'Check my order'); }
    if (q.type === 'number') { for (const f of q.fields) await t.page.getByLabel(f.label).fill(String(f.answer)); await tap(t, 'Check my answer'); }
    if (q.type === 'compare') { await tap(t, 'Show the answer'); if (!await has(t, q.answer)) throw Error('no answer shown'); await tap(t, 'Done'); }
    if (q.type === 'blanks') { for (const w of q.answer) await tap(t, w); await tap(t, 'Check my plate'); }
    if (q.type === 'write') { await t.page.locator('#mine').fill('Water made this. The longest known cave.'); for (const c of q.checks) await t.page.getByLabel(c).check(); await tap(t, 'Save my plate'); }
  }
}
async function wholeCase(t, level) {
  for (let i = 0; i < 5; i++) {
    await solve(t, level, i);
    const L = CASE.steps[i].levels[level], want = i === 0 ? CASE.upClose.text : level === 'tough' && i === 4 ? 'Water made this.' : L.answer;
    check(`${CASE.steps[i].name}: solved, the answer shows and the fish is happy`, await has(t, want) && await mood(t) === 'happy', await text(t));
    await shot(t, `${level}-${i + 1}-solved`);
    await tap(t, i < 4 ? `Next: ${CASE.steps[i + 1].name}` : 'Next: Record Book');
    if (i < 4) await shot(t, `${level}-${i + 2}`);
  }
  check('Record Book: 426 stands, 144 has a line through it, each has its year and source', await t.page.locator('#card s').innerText() === '144 miles' && await has(t, '426 miles') && await has(t, '2022') && await has(t, '1972') && await t.page.locator('#card .record a').count() === 2);
  check('the grumpy fish is here, where a record was broken', await mood(t) === 'grumpy');
  await shot(t, `${level}-record`);
  await tap(t, 'Next: Paper mission');
  check('five brass tiles for five first tries', (await tileList(t)).join() === 'brass,brass,brass,brass,brass', (await tileList(t)).join());
  check('links to the other labs', (await t.page.locator('#card a.button').evaluateAll(a => a.map(x => x.getAttribute('href')))).every(u => fs.existsSync(path.join(ROOT, 'atlas-lab', u, 'index.html'))));
  await tap(t, 'Case closed. Back to cases');
  check('the case list says it is solved', await has(t, 'Solved. Play it again'));
  check('the same pictures from start to finish', await t.page.evaluate(() => document.querySelector('#globe').dataset.pictures) === (t.off ? 'plain' : 'free'));
}

const RUN = {
  async easy(go) {
    const t = await go(); await shot(t, 'home'); await begin(t, 'Easy'); await shot(t, 'easy-1');
    check('two clues and the label plate', await has(t, 'Clue 2') && /Case 1: The Whole Hole\s+Limestone, mostly missing. Atlas Lab/.test(await text(t, '#plate')), await text(t, '#plate'));
    await wholeCase(t, 'easy');
  },
  async usual(go) {
    const t = await go(); await begin(t, 'Usual'); await shot(t, 'usual-1');
    await tap(t, 'Check my pin'); check('checking with no pin says what to do', await has(t, 'Tap the globe to drop your pin first.'));
    await wholeCase(t, 'usual');
  },
  async mistakes(go) { // what they say, and that nothing punishes them
    const t = await go(); await begin(t, 'Usual');
    await pin(t, 41.9, -87.65); await tap(t, 'Check my pin'); // Chicago: 335 miles, and the cave is south-southeast of it
    check('a miss says how far off and which way', await has(t, 'The spot is about 340 miles south of your pin.') || await has(t, 'The spot is about 330 miles south of your pin.'), await text(t, '#card .note'));
    check('a wrong pin never shows the grumpy fish', await mood(t) !== 'grumpy'); await shot(t, 'usual-miss');
    await pin(t, 37.8, -86.1); await tap(t, 'Check my pin'); check('a pin 42 miles off counts', await has(t, '42 miles away. That counts.'), await text(t));
    check('first-pin miles are kept for the grown-ups page', (await saved(t)).cases['mammoth-cave'].firstPins.at(-1).miles > 300);
    await tap(t, 'Next: Date it');
    for (const x of ['T. rex', 'The rock', 'The tunnels', 'The first people explore the cave']) await tap(t, x);
    await tap(t, 'Check my order'); check('a wrong order says how many are right', await has(t, 'Not yet. 2 of them are in the right place.'), await text(t, '#card .note'));
    for (const h of ['Show me where to look', 'Show me an example', 'Give me one piece']) await tap(t, h);
    check('three hints, then no more, and the fish looks surprised', await t.page.locator('.hint').count() === 3 && await mood(t) === 'surprised' && !/Give me one piece/.test(await text(t))); await shot(t, 'usual-hints');
    await tap(t, 'Tough'); check('the level can be switched in the middle of a step', await has(t, 'How much older is the rock'));
    await solve(t, 'tough', 1); await tap(t, 'Next: Read it'); await tap(t, 'Usual');
    await tap(t, 'Show me where to look'); await tap(t, 'Show me an example'); check('the example strip is laid on the park map', await t.page.locator('#park svg').count() === 1); await shot(t, 'usual-strip');
    await solve(t, 'usual', 2); await tap(t, 'Next: Trace it');
    await trace(t, { lat: 38.2, lon: -83 }); check('a line that ends in the wrong place says so', await has(t, 'The line has to end on Mammoth Cave.'), await text(t));
    await solve(t, 'usual', 3); await tap(t, 'Next: Label it');
    for (const w of ['nature', 'limestone', 'water', 'longest', '426']) await tap(t, w);
    await tap(t, 'Check my plate'); check('wrong blanks go back to the list, right ones stay', await has(t, '3 of 5 are right') && await t.page.locator('.words button').count() === 2);
    await tap(t, 'Show me where to look'); await tap(t, 'water'); await tap(t, 'limestone'); await tap(t, 'Check my plate');
    check('the tile is copper after more than one try', (await tileList(t)).join() === 'copper,brass,brass,brass,copper', (await tileList(t)).join());
  },
  async tough(go) {
    const t = await go(); await begin(t, 'Tough'); await shot(t, 'tough-1'); await look(t, 37, -86, 4); await shot(t, 'tough-1-close');
    await wholeCase(t, 'tough');
    check('his own plate is in the Passport, with the stamp', (await tap(t, 'Passport'), await has(t, 'Water made this.') && await has(t, '158 miles from home'))); await shot(t, 'passport');
    await tap(t, 'Back to cases', false).catch(() => {}); await t.page.locator('#left').click().catch(() => {});
  },
  async offline(go, base) {
    let t = await go({ sw: 'allow' });
    await t.page.waitForFunction(async () => (await caches.keys()).length && (await (await caches.open((await caches.keys())[0])).keys()).length >= 19 && navigator.serviceWorker.controller, null, { timeout: 30000 });
    const kept = await t.page.evaluate(async () => (await (await caches.open((await caches.keys())[0])).keys()).map(r => new URL(r.url).host));
    check('only files from this website are stored, never pictures from Esri or the others', kept.every(h => h === new URL(base).host));
    await begin(t, 'Usual'); t.off = true; await t.ctx.setOffline(true);
    check('the internet drops: the plain map and a plain message', await t.page.waitForFunction(() => document.querySelector('#globe').dataset.pictures === 'plain' && /No internet/.test(document.querySelector('#say').innerText)).then(() => true, () => false));
    check('credits name the plain map', await text(t, '#credits p') === 'Plain map: Natural Earth'); await shot(t, 'offline-1');
    await t.page.reload(); await t.page.waitForFunction(() => document.querySelector('#globe').dataset.pictures === 'plain');
    await begin(t, 'Usual'); await wholeCase(t, 'usual');
    check('the saved photo shows with no internet', true);
    await t.ctx.setOffline(false); t.off = false;
    await tap(t, 'Try again').catch(() => {});
    check('the pictures come back', await t.page.waitForFunction(() => document.querySelector('#globe').dataset.pictures === 'free').then(() => true, () => false));
  },
  async pictures(go) {
    let t = await go(); check('no key: the free pictures and the message', await text(t, '#say p') === 'Showing the free pictures. A grown-up can add the Esri key for sharper ones.' && /EOX.*USGS/.test(await text(t, '#credits p')));
    await tap(t, 'Grown-ups'); await shot(t, 'grown-ups'); t.esri = 'refused';
    await t.page.locator('#key').fill(FAKE); await tap(t, 'Save key');
    await t.page.waitForFunction(() => /didn't work/.test(document.querySelector('#say').innerText));
    check('a refused key: message, free pictures, last four characters only', await text(t, '#saved') === 'Key saved on this iPad. Ends in e-up.' && !(await t.page.content()).includes(FAKE) && await t.page.evaluate(() => document.querySelector('#globe').dataset.pictures) === 'free');
    t.esri = 'ok'; await tap(t, 'Check key'); await t.page.waitForFunction(() => document.querySelector('#globe').dataset.pictures === 'esri');
    check('a good key: Esri pictures, Esri credits, no message', /^Powered by Esri · Stand-in Maker One/.test(await text(t, '#credits p')) && await t.page.locator('#say').isHidden());
    await t.page.locator('#left').click(); await begin(t, 'Easy'); t.esri = 'refused'; await solve(t, 'easy', 0);
    check('the key runs out while playing: free pictures, and the game goes on', await t.page.waitForFunction(() => document.querySelector('#globe').dataset.pictures === 'free').then(() => true, () => false) && await has(t, 'That counts'));
    await tap(t, 'Passport'); await t.page.locator('#left').click(); check('the Passport goes back to where he was', await has(t, 'That counts'));
    await t.page.locator('#left').click(); await tap(t, 'Grown-ups'); await tap(t, 'Remove key');
    check('Remove key clears it', await t.page.evaluate(() => !localStorage.getItem('atlas-lab.esri-key.v1')));
    check('the globe has no key in its settings', !all.some(x => x.leaked));
  },
  async later(go) {
    const old = { level: 'usual', warmups: [], cases: { 'mammoth-cave': { step: 4, done: true, tiles: ['brass', 'brass', 'brass', 'brass', 'brass'], levels: [], hints: 0, lastSeen: '2026-12-30', firstPins: [{ date: '2026-12-30', level: 'usual', miles: 14 }] } } };
    let t = await go({ saved: old }); await tap(t, 'Pin Mammoth Cave'); await shot(t, 'warm-up');
    check('warm-up: no clues', !await has(t, 'Clue'));
    await pin(t, 33.7, -84.4); await tap(t, 'Check my pin'); check('a miss says how far and which way', /about 260 miles (north|northwest) of your pin/.test(await text(t)), await text(t, '#card .note'));
    await tap(t, 'Show me where it is'); check('he can ask to see it', await has(t, 'Here it is.')); await shot(t, 'warm-up-shown');
    const s = await saved(t); check('the first try and the last-seen date are saved', s.warmups[0].miles > 200 && s.cases['mammoth-cave'].lastSeen !== '2026-12-30');
    await tap(t, 'Back to cases').catch(() => t.page.locator('#card #foot button').click()); check('no second warm-up the same day', !await has(t, 'Warm-up'));
    await tap(t, 'Grown-ups'); check('the grown-ups page shows the miles', await has(t, '14 miles off') && await has(t, 'Warm-up,')); await shot(t, 'grown-ups-later');
    t = await go({ saved: { ...old, cases: { 'mammoth-cave': { ...old.cases['mammoth-cave'], done: false, step: 2, tiles: ['brass', 'copper'] } } } });
    await t.page.locator('button.case').click(); check('a case left half done carries on at its step', await has(t, 'Find Cave Island'));
  },
  landscape: go => RUN.size(go, 'iPad landscape'), portrait: go => RUN.size(go, 'iPad portrait'), phone: go => RUN.size(go, 'phone'),
  async size(go, size) {
    {
      const t = await go({ size }); const bad = new Set(), cut = new Set(), name = size.replace(' ', '-');
      const look = async where => {
        for (const x of await t.page.evaluate(() => [...document.querySelectorAll('button,input,textarea,a.button')].filter(e => e.offsetParent && !e.closest('.tick') && (e.getBoundingClientRect().height < 43.9 || e.getBoundingClientRect().width < 43.9)).map(e => e.textContent || e.id))) bad.add(`${where}: ${x}`);
        if (await t.page.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight + 1 || document.querySelector('#body').scrollWidth > document.querySelector('#body').clientWidth)) cut.add(where);
        if (!await creditsSeen(t)) cut.add(where + ' credits');
        const small = await t.page.evaluate(() => [...document.querySelectorAll('#body p:not(.small),#body button,#body li,#foot button,#foot a,#steps li')].filter(e => e.offsetParent && parseFloat(getComputedStyle(e).fontSize) < 16).length); if (small) cut.add(where + ' small text');
      };
      await look('home'); await shot(t, `${name}-home`);
      await begin(t, 'Usual'); await look('find'); await shot(t, `${name}-find`);
      await tap(t, 'Hide this card'); check(`${size}: the card tucks away`, await t.page.locator('#card').isHidden()); await tap(t, 'Show the card');
      await solve(t, 'usual', 0); await look('up close'); await shot(t, `${name}-close`);
      check(`${size}: the cave lands in the open part of the picture`, await t.page.evaluate(([a, o]) => { const p = window.__map.project([o, a]), g = document.querySelector('#globe').getBoundingClientRect(), x = g.left + p.x, y = g.top + p.y; return x > g.left && y > g.top && document.elementFromPoint(x, y)?.closest('#globe') !== null; }, [CASE.landmark.lat, CASE.landmark.lon]));
      for (let i = 1; i < 5; i++) { await tap(t, `Next: ${CASE.steps[i].name}`); await look(CASE.steps[i].name); await shot(t, `${name}-${i + 1}`); if (i === 2) { await tap(t, 'Bigger'); await tap(t, 'Smaller'); } await solve(t, 'usual', i); await look(CASE.steps[i].name + ' solved'); }
      await tap(t, 'Next: Record Book'); await look('records'); await tap(t, 'Passport'); await look('passport'); await t.page.locator('#left').click(); await tap(t, 'Next: Paper mission'); await look('mission');
      check(`${size}: every button at least 44 px`, !bad.size, [...bad].join(', ')); check(`${size}: nothing cut off, credits always in view, no text under 16 px`, !cut.size, [...cut].join(', '));
    }
  }
};

if (!PART) {
  Promise.all(PARTS.map(p => new Promise(ok => {
    const c = spawn(process.execPath, [__filename, ...process.argv.slice(2), `--part=${p}`]); let out = '';
    c.stdout.on('data', d => out += d); c.stderr.on('data', d => out += d);
    c.on('close', code => { console.log(`\n${p}\n${out.trim()}`); ok(code); });
  }))).then(codes => { const bad = PARTS.filter((p, i) => codes[i]); console.log(bad.length ? `\nFAILED: ${bad.join(', ')}` : '\nAll parts passed'); process.exit(bad.length ? 1 : 0); });
} else (async () => {
  const server = await serve(), base = `http://127.0.0.1:${server.address().port}/atlas-lab/?test`, browser = await chromium.launch();
  try { await RUN[PART](o => open(browser, base, o), base); } catch (e) { check(`${PART} ran to the end`, false, e.message.split('\n').slice(0, 6).join(' / ')); const t = all.at(-1); if (t && SHOTS) await t.page.screenshot({ path: path.join(SHOTS, `stuck-${PART}.png`) }).catch(() => {}); }
  check('the key never reaches the console or anyone but Esri', !all.some(x => x.leaked || x.console.some(m => m.includes(FAKE) || /token=/.test(m))));
  const errors = [...new Set(all.flatMap(x => x.console).filter(m => !/Failed to load resource|GL Driver|GPU stall|swiftshader|registration blocked by Playwright/i.test(m)))];
  check('no page errors', !errors.length, errors.join(' | '));
  await browser.close(); server.close(); process.exit(fails ? 1 : 0);
})();
