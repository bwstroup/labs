/* Checks the globe test page. Run: node atlas-lab/tests/check.js [--live] [--part=name]
   Parts: free, key, esri, offline, sizes, flying. With no part named, all of them run at once, each in its own process.
   Without --live the picture servers are played by stand-ins, so every kind of failure can be made to happen.
   With --live the no-key pictures and the made-up-key answer come from the real servers.
   The real Esri pictures are never tested here: they need Bryan's key, which stays on the iPad.
   Screenshots go to the folder in SHOTS (default: none). Exit code 1 if anything fails. */
const path = require('path'), fs = require('fs'), http = require('http'), zlib = require('zlib');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const PARTS = ['free', 'key', 'esri', 'offline', 'sizes', 'flying'], PART = (process.argv.find(a => a.startsWith('--part=')) || '').slice(7);
const ROOT = path.join(__dirname, '..', '..'), LIVE = process.argv.includes('--live'), SHOTS = process.env.SHOTS || '';
// Keep this exact string: Esri refuses it. Esri's server lets some other invented strings through (seen 2026-12-29),
// and a test must not fetch Esri's pictures that way.
const FAKE = 'made-up';
const STOPS = JSON.parse(fs.readFileSync(path.join(ROOT, 'atlas-lab/globe-test/stops.json')));
const SIZES = { 'iPad landscape': [1180, 820], 'iPad portrait': [820, 1180], phone: [390, 844] };
const SAY = {
  noKey: 'Showing the free pictures. A grown-up can add the Esri key for sharper ones.',
  refused: "The Esri key didn't work. It may have run out or been copied wrong. Showing the free pictures.",
  other: "Esri's pictures aren't loading right now. Showing the free pictures.",
  offline: 'The globe needs the internet. Check the Wi-Fi, then tap Try again.'
};
let fails = 0;
const check = (what, ok, note = '') => { console.log(`${ok ? 'pass' : 'FAIL'}  ${what}${ok || !note ? '' : ` (${note})`}`); if (!ok) fails++; };

const TYPES = { '.html': 'text/html', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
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
const COLOR = { esri: [200, 40, 40], world: [40, 200, 40], us: [40, 40, 200] };
const PNG = Object.fromEntries(Object.entries(COLOR).map(([k, v]) => [k, png(v)]));

async function open(browser, base, { size = 'iPad landscape', key = '', esri = 'ok', reduced = true } = {}) {
  const [width, height] = SIZES[size];
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const t = { page, ctx, esri, console: [], tiles: [], checks: 0, worker: false, tokensElsewhere: 0 };
  page.on('console', m => t.console.push(m.text()));
  page.on('pageerror', e => t.console.push('page error: ' + e.message));
  page.on('worker', w => { if (/maplibre-gl-worker\.mjs/.test(w.url())) t.worker = true; });
  page.on('request', r => { if (r.url().includes(FAKE) && new URL(r.url()).hostname !== 'ibasemaps-api.arcgis.com') t.tokensElsewhere++; });
  if (key) await ctx.addInitScript(k => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.setItem('atlas-lab.esri-key.v1', k); } }, key);
  const cors = { 'access-control-allow-origin': '*' };
  const tile = (name, z, x, y, max, route) => {
    t.tiles.push({ name, z, x, y });
    if (t.off) return route.abort('internetdisconnected');
    if (LIVE && name !== 'esri') return route.continue();
    return z > max ? route.fulfill({ status: 404, headers: cors }) : route.fulfill({ headers: cors, contentType: 'image/png', body: PNG[name] });
  };
  await ctx.route(/tiles\.maps\.eox\.at/, r => { const [z, y, x] = r.request().url().match(/(\d+)\/(\d+)\/(\d+)\.jpg/).slice(1).map(Number); return tile('world', z, x, y, 14, r); });
  await ctx.route(/basemap\.nationalmap\.gov/, r => { const [z, y, x] = r.request().url().match(/(\d+)\/(\d+)\/(\d+)$/).slice(1).map(Number); return tile('us', z, x, y, 16, r); });
  await ctx.route(/ibasemaps-api\.arcgis\.com/, r => {
    const u = new URL(r.request().url()), m = u.pathname.match(/tile\/(\d+)\/(\d+)\/(\d+)$/);
    if (!m) t.checks++;
    if (t.off) return r.abort('internetdisconnected');
    if (LIVE && t.esri === 'refused') return r.continue();
    if (t.esri === 'refused') return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '{"error":{"code":498,"message":"Token Invalid.","details":[]}}' });
    if (t.esri === 'other' || (m && t.esri === 'tiles fail')) return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '{"error":{"code":500,"message":"No."}}' });
    if (!m) return r.fulfill({ headers: cors, contentType: 'application/json', body: '{"copyrightText":"Stand-in Maker One, Stand-in Maker Two, and the Stand-in User Community","tileInfo":{}}' });
    return tile('esri', +m[1], +m[3], +m[2], 19, r);
  });
  await page.goto(base);
  await page.locator('#stops button').nth(5).waitFor();
  return t;
}
const message = async (t, text) => t.page.waitForFunction(x => { const s = document.querySelector('#say'); return x ? !s.hidden && s.querySelector('p').textContent === x : s.hidden; }, text, { timeout: 20000 }).then(() => true, () => false);
const loaded = t => t.page.waitForFunction(() => / s\b|missing/.test(document.querySelector('#r-load').textContent), null, { timeout: 60000 }).then(() => true, () => false);
const text = (t, sel) => t.page.locator(sel).innerText();
const shot = (t, name) => SHOTS && t.page.screenshot({ path: path.join(SHOTS, name + '.png') });
const visit = async (t, i) => { t.tiles.length = 0; await t.page.locator('#stops button').nth(i).click(); return loaded(t); };
/* Share of the globe area that is bare (no picture), read from a screenshot. Works when the globe fills the view. */
async function bare(t, rgb = [0x2E, 0x43, 0x4E]) {
  const data = (await t.page.locator('#globe').screenshot()).toString('base64');
  return t.page.evaluate(async ([d, c0]) => {
    const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + d)).blob()), c = new OffscreenCanvas(i.width, i.height), g = c.getContext('2d');
    g.drawImage(i, 0, 0); const p = g.getImageData(0, 0, i.width, i.height).data; let n = 0;
    for (let k = 0; k < p.length; k += 4) if (Math.abs(p[k] - c0[0]) + Math.abs(p[k + 1] - c0[1]) + Math.abs(p[k + 2] - c0[2]) < 6) n++;
    return n / (p.length / 4);
  }, [data, rgb]);
}
const creditsSeen = t => t.page.evaluate(() => {
  const p = document.querySelector('#credits p'), r = p.getBoundingClientRect(), top = document.elementFromPoint(r.left + 20, r.top + r.height / 2);
  return p.textContent.length > 10 && r.bottom <= innerHeight && r.height > 10 && top === p;
});
const tileOver = (s, z) => { const n = 2 ** z, a = s.lat * Math.PI / 180; return { x: Math.floor((s.lon + 180) / 360 * n), y: Math.floor((1 - Math.asinh(Math.tan(a)) / Math.PI) / 2 * n) }; };

if (!PART) {
  Promise.all(PARTS.map(p => new Promise(ok => {
    const c = spawn(process.execPath, [__filename, ...process.argv.slice(2), `--part=${p}`]); let out = '';
    c.stdout.on('data', d => out += d); c.stderr.on('data', d => out += d);
    c.on('close', code => { console.log(out.trim() + '\n'); ok(code); });
  }))).then(codes => { const bad = PARTS.filter((p, i) => codes[i]); console.log(bad.length ? `FAILED: ${bad.join(', ')}` : 'All parts passed'); process.exit(bad.length ? 1 : 0); });
} else (async () => {
  const server = await serve(), base = `http://127.0.0.1:${server.address().port}/atlas-lab/globe-test/`;
  const browser = await chromium.launch();
  const all = [];
  let t;
  const go = async o => { const t = await open(browser, base, o); all.push(t); return t; };

  if (PART === 'free') {
  console.log(`\nNo key${LIVE ? ' (real servers)' : ''}`);
  t = await go();
  check('the message shows', await message(t, SAY.noKey));
  check('the whole Earth loads', await loaded(t), await text(t, '#r-load'));
  check('the worker loads from our folder', t.worker);
  if (LIVE) check('the whole Earth is in colour', await bare(t, [255, 255, 255]) < .05);
  await shot(t, 'whole-earth');
  for (const [i, s] of STOPS.entries()) {
    const ok = await visit(t, i), us = i < 3, name = us ? 'us' : 'world', max = us ? 16 : 14;
    const z = Math.min(max, Math.round((s.freeZoom || s.zoom) + 1)), at = tileOver(s, z);
    check(`${s.name}: pictures load and nothing is missing`, ok && !/missing/.test(await text(t, '#r-load')), await text(t, '#r-load'));
    check(`${s.name}: asks for the picture over the landmark at level ${z}`, t.tiles.some(q => q.name === name && q.z === z && q.x === at.x && q.y === at.y));
    if (!LIVE) check(`${s.name}: no empty squares`, await bare(t) === 0, String(await bare(t)));
    else check(`${s.name}: a real picture, not a blank white one`, await bare(t, [255, 255, 255]) < .5, `${Math.round(100 * await bare(t, [255, 255, 255]))}% white`);
    await shot(t, `free-${i + 1}`);
  }
  check('never asks for a picture past the last level', !t.tiles.some(q => q.z > (q.name === 'us' ? 16 : 14)));
  await t.page.locator('#globe canvas').hover();
  for (let i = 0; i < 40; i++) await t.page.mouse.wheel(0, -400);
  await t.page.waitForFunction(() => document.querySelector('#r-zoom').textContent === '20.0', null, { timeout: 15000 }).catch(() => {});
  await loaded(t);
  check('zoomed in all the way, the last picture is enlarged, no empty squares', await text(t, '#r-zoom') === '20.0' && await bare(t) === 0, `zoom ${await text(t, '#r-zoom')}`);
  await shot(t, 'free-deepest');
  check('Esri is never asked without a key', t.checks === 0);
  check('credits name EOX and USGS, not Esri', /EOX IT Services GmbH.*USGS The National Map/.test(await text(t, '#credits p')) && !/Esri/.test(await text(t, '#credits p')));

  }

  if (PART === 'key') {
  console.log(`\nMade-up key${LIVE ? ' (real servers)' : ''}`);
  t = await go({ esri: 'refused' });
  await message(t, SAY.noKey);
  await t.page.locator('#grown').click();
  await t.page.locator('#key').fill(FAKE);
  await t.page.locator('#add button').click();
  check("the \"didn't work\" message shows", await message(t, SAY.refused));
  check('the free pictures load', await loaded(t) && await text(t, '#r-pics') === 'No-key' && !/missing/.test(await text(t, '#r-load')));
  check('only the last four characters show', (await text(t, '#saved-text')) === 'Key saved on this iPad. Ends in e-up.' && !(await t.page.content()).includes(FAKE));
  check('the credits stay in view with the panel open', await creditsSeen(t));
  await shot(t, 'refused-panel');
  await t.page.locator('#ends').fill('2027-12-01');
  await t.page.reload();
  check('after reopening, the key is still there and is checked again', await message(t, SAY.refused) && t.checks === 2, `asked ${t.checks} times`);
  await t.page.locator('#grown').click();
  check("the key's end date is kept", await t.page.locator('#ends').inputValue() === '2027-12-01');
  await t.page.locator('#remove').click();
  check('Remove key clears the key and its date', await message(t, SAY.noKey) && await t.page.evaluate(() => localStorage.length) === 0);

  }

  if (PART === 'esri') {
  console.log('\nEsri stand-in');
  t = await go({ key: FAKE });
  check('no message, Esri pictures', await message(t, '') && await loaded(t) && await text(t, '#r-pics') === 'Esri');
  check("credits: Powered by Esri and the service's own names, free ones gone", /^Powered by Esri · Stand-in Maker One.*Community$/.test(await text(t, '#credits p')));
  check('only Esri pictures are fetched', t.tiles.every(q => q.name === 'esri') && t.tiles.length > 0);
  await visit(t, 1);
  check('no empty squares at the Roebling Bridge', await bare(t) === 0);
  await shot(t, 'esri-stand-in');
  let before = t.checks; t.esri = 'refused';
  await t.page.locator('#stops button').nth(4).click();
  check('key runs out while playing: message, free pictures, one extra check', await message(t, SAY.refused) && await loaded(t) && await text(t, '#r-pics') === 'No-key' && t.checks === before + 1, `${t.checks - before} checks`);
  t = await go({ key: FAKE, esri: 'other' });
  check('another Esri error at the start: message and free pictures', await message(t, SAY.other) && await loaded(t) && await text(t, '#r-pics') === 'No-key');
  t = await go({ key: FAKE, esri: 'tiles fail' });
  check('key fine but pictures failing: message and free pictures', await message(t, SAY.other) && await loaded(t) && await text(t, '#r-pics') === 'No-key');

  }

  if (PART === 'offline') {
  console.log('\nInternet off');
  for (const key of ['', FAKE]) {
    t = await go({ key }); const who = key ? 'with a key' : 'no key';
    await message(t, key ? '' : SAY.noKey); await loaded(t);
    t.off = true; await t.ctx.setOffline(true);
    await t.page.locator('#stops button').nth(3).click();
    check(`${who}: the no-internet message shows`, await message(t, SAY.offline));
    check(`${who}: credits still in view`, await creditsSeen(t));
    if (!key) await shot(t, 'offline');
    await t.page.locator('#again').click(); await t.page.waitForTimeout(500);
    check(`${who}: Try again while still off keeps the message`, await message(t, SAY.offline));
    t.off = false; await t.ctx.setOffline(false);
    await t.page.locator('#again').click();
    check(`${who}: Try again brings the pictures back`, await message(t, key ? '' : SAY.noKey) && await loaded(t) && !/missing/.test(await text(t, '#r-load')) && await bare(t) === 0);
  }

  }

  if (PART === 'sizes') {
  console.log('\nSizes');
  for (const size of Object.keys(SIZES)) {
    t = await go({ size, key: FAKE }); await message(t, ''); await loaded(t);
    const small = () => t.page.evaluate(() => [...document.querySelectorAll('button, input')].filter(e => e.offsetParent && (e.getBoundingClientRect().height < 44 || e.getBoundingClientRect().width < 44)).map(e => e.id || e.textContent));
    let bad = await small(); await t.page.locator('#grown').click(); bad = bad.concat(await small());
    check(`${size}: every button at least 44 px`, !bad.length, bad.join(', '));
    check(`${size}: credits in view with the panel open`, await creditsSeen(t));
    check(`${size}: no sideways scrolling`, await t.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await shot(t, `size-${size.replace(' ', '-')}`);
    if (size === 'phone') {
      await t.page.locator('#credits button').click();
      check('phone: folded credits open to show every name', await t.page.evaluate(() => { const p = document.querySelector('#credits p'); return p.scrollWidth <= p.clientWidth + 1 && p.scrollHeight <= p.clientHeight + 1; }) && await creditsSeen(t));
    }
  }

  }

  if (PART === 'flying') {
  console.log('\nFlying');
  t = await go({ reduced: false }); await message(t, SAY.noKey); await loaded(t);
  await t.page.locator('#stops button').nth(3).click(); await t.page.waitForTimeout(1500);
  check('it flies there when Reduce Motion is off', Number(await text(t, '#r-zoom')) < STOPS[3].zoom - 1);
  await loaded(t);
  check('it arrives, and the readout is filled in', await text(t, '#r-zoom') === '16.5' && /after landing.*after the tap/.test(await text(t, '#r-load')) && /last move/.test(await text(t, '#r-fps')), `${await text(t, '#r-load')} | ${await text(t, '#r-fps')}`);
  t = await go(); await message(t, SAY.noKey);
  await t.page.locator('#stops button').nth(3).click(); await t.page.waitForTimeout(50);
  check('it jumps when Reduce Motion is on', await text(t, '#r-zoom') === '16.5');

  }

  console.log('\nThe key, in every state above');
  check('never reaches the console', !all.some(x => x.console.some(m => m.includes(FAKE) || /token=/.test(m))));
  check('is sent to no one but Esri', !all.some(x => x.tokensElsewhere));
  const errors = [...new Set(all.flatMap(x => x.console).filter(m => !/Failed to load resource|GL Driver|GPU stall|swiftshader/i.test(m)))];
  check('no page errors', !errors.length, errors.join(' | '));
  await browser.close(); server.close();
  console.log(fails ? `\n${fails} failed` : '\nAll passed');
  process.exit(fails ? 1 : 0);
})();
