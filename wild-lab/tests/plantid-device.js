/* What Plant Is This? device test.  Run from the labs folder:  node wild-lab/tests/plantid-device.js   (SHOTS=folder saves screenshots)
   Plays the station with taps at phone and iPad width, starting from a save made before the station existed. It checks:
     - the old stars, badges and settings are still there afterwards
     - the whole search, the warnings, Twins, the winter path, the Plant List, the Plant Hunt button and the direct link
     - no page errors, no sideways scrolling, buttons at least 44 px tall, no text under 16 px in the station (Wild Lab's own star box is left as it was)
     - after one visit the server is switched off, and the station and every one of its photos still open
   Chromium only: this does not prove it on a real iPad. Exit code 1 if anything fails. */
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), SHOTS = process.env.SHOTS || '';
const SIZES = [{ name: 'phone-390', viewport: { width: 390, height: 844 } }, { name: 'ipad-820', viewport: { width: 820, height: 1180 } }];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const serve = () => new Promise(ok => { const s = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.startsWith('/labs/')) p = p.slice(5); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1', () => ok(s)); });
/* a save as version 11 wrote it: no Plant List in it */
const OLD = { level: 2, stars: { 'tree.climb.1': 1, 'tree.climb.2': 1, 'plants.fieldguide.2': 1, 'plants.hunt.1': 1, 'plants.hunt.2': 1 }, badges: { 'Tree Climber': 1700000000000, 'Plant Hunter': 1700000000001 }, sound: false, quiz: { plants2: 7 }, mission: { 'plants.hunt.1': 1700000000002 }, seen: { plants: 1 } };
let fails = 0;

async function run(size) {
  const fail = (at, what) => { fails++; console.log(`  FAIL ${size.name}, ${at}: ${what}`); }, must = (ok, at, what) => { if (!ok) fail(at, what); };
  const srv = await serve(), URL0 = `http://127.0.0.1:${srv.address().port}/labs/wild-lab/`;
  const b = await chromium.launch(), cx = await b.newContext({ viewport: size.viewport, hasTouch: true, deviceScaleFactor: SHOTS ? 2 : 1 });
  await cx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());   // no outside network in the test
  const page = await cx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
  let n = 0;
  const look = async at => {
    const r = await page.evaluate(() => {
      const scope = document.querySelector('.modal, .overlay, [role="dialog"]') || document.querySelector('#pid') || document.body, vis = e => { const q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0; };
      const small = [...scope.querySelectorAll('button,a,textarea,summary')].filter(e => vis(e) && e.getBoundingClientRect().height < 43.5).map(e => e.textContent.trim().slice(0, 30));
      const tiny = [], w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) if (t.textContent.trim() && vis(t.parentElement) && parseFloat(getComputedStyle(t.parentElement).fontSize) < 15.9) tiny.push(t.textContent.trim().slice(0, 30));
      const cut = [...scope.querySelectorAll('button,.pid-card,.pid-stop')].filter(e => vis(e) && e.scrollWidth > e.clientWidth + 2).map(e => e.textContent.trim().slice(0, 30));
      return { small, tiny, cut, wide: document.documentElement.scrollWidth - innerWidth, blank: [...scope.querySelectorAll('img')].filter(i => i.complete && !i.naturalWidth).map(i => i.src.split('/').pop()) };
    });
    must(r.wide <= 1, at, `sideways scrolling (${r.wide} px)`); if (r.small.length) fail(at, 'under 44 px: ' + r.small.join('; ')); if (r.tiny.length && at !== 'star') fail(at, 'under 16 px: ' + r.tiny.slice(0, 4).join('; '));
    if (r.cut.length) fail(at, 'text spills out: ' + r.cut.slice(0, 4).join('; ')); if (r.blank.length) fail(at, 'blank photos: ' + r.blank.join(', '));
    if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.waitForTimeout(250); await page.screenshot({ path: path.join(SHOTS, `${size.name}-${String(++n).padStart(2, '0')}-${at.replace(/\W+/g, '-')}.png`), fullPage: true }); }
  };
  const act = a => page.click(`#pid [data-act="${a}"]`), ans = v => page.click(`#pid [data-ans="${v}"]`), txt = () => page.innerText('#pid'), save = () => page.evaluate(() => JSON.parse(localStorage.getItem('wildlab.v1')));
  const close = async () => { const c = page.locator('[data-close]'); if (await c.count()) { await look('star'); await c.first().click(); } };
  const level = l => page.click(`#dial [data-lv="${l}"]`), order = () => page.$$eval('#pid [data-plant]', e => e.map(x => x.dataset.plant));
  const tree = async list => { await act('home'); await act('find'); await act('clear'); for (const v of ['tree', ...list]) await ans(v); };
  try {
    page.setDefaultTimeout(8000);
    await page.goto(URL0); await page.evaluate(o => localStorage.setItem('wildlab.v1', JSON.stringify(o)), OLD); await page.reload();
    must(await page.title() !== 'What Plant Is This?', 'home', 'the ordinary page has the station’s name');
    /* into the Potting House */
    await page.click('[data-zone="plants"], [data-go="plants"]');
    const list = await page.$$eval('[data-go]', e => e.map(x => x.dataset.go)); must(list.indexOf('whatplant') >= 0 && list.indexOf('whatplant') + 1 === list.indexOf('fieldguide'), 'Potting House', 'the station is not just before the Field Guide: ' + list);
    await page.click('[data-go="hunt"]'); await page.click('[data-go="whatplant"]'); await page.waitForSelector('#pid'); await look('start');
    must(Object.keys((await save()).stars).length === 5, 'start', 'the star count changed before anything was done');
    /* the safety pictures and a warning */
    await act('find'); await look('safety'); await page.click('[data-safe="1"]'); must((await order()).join() === 'poisonhemlock,parsnip,hogweed,queenanne', 'umbrella', await order() + ''); await look('warning');
    must(await page.$$eval('.pid-card.bad', c => c.every(x => x.firstElementChild.classList.contains('pid-stop') && /STOP/.test(x.firstElementChild.textContent) && x.querySelector('.pid-stop svg'))), 'warning', 'the warning is not first on a card');
    await act('cleared'); await look('question'); await ans('other'); await look('notice'); await act('ten'); await look('ten'); must(await page.$$eval('[data-warn]', e => e.length) === 10, 'ten', 'not 10 plants'); await act('undo');
    /* three leaflets, at every level */
    for (const l of [1, 2, 3]) { await level(l); await tree(['flat', '?', 'three']); must((await order())[0] === 'poisonivy', `three leaflets, level ${l}`, 'poison ivy is not first'); if (l !== 2) await look(`three leaflets L${l}`); }
    /* “Pretty sure” is never enough for a dangerous plant */
    await level(2); await tree(['flat', '?', 'three']); await page.click('[data-pick="poisonivy"]'); must(await page.isDisabled('[data-sure="sure"]'), 'decide', 'can be sure without a clue'); await page.click('[data-clue="0"]'); await look('decide danger'); await page.click('[data-sure="pretty"]'); await page.waitForTimeout(900); await close();
    let s = await save(); must(s.plants.length === 1 && s.plants[0].sure === 'mystery', 'pretty sure', 'saved as ' + JSON.stringify(s.plants)); must(/isn’t enough/.test(await txt()), 'pretty sure', 'no step-back message'); await look('saved mystery');
    /* a tree, saved as Sure */
    await tree(['flat', 'turns', 'one', 'pointed']); await look('compare'); const four = await order(); must(four.length <= 4 && four.includes('sweetgum'), 'compare', four + ''); await page.click('[data-pick="sweetgum"]'); await page.click('[data-clue="0"]'); await look('decide tree'); await page.click('[data-sure="sure"]'); await page.waitForTimeout(900); await close();
    /* "I can't tell" to everything */
    await act('find'); await act('unsafe'); let k = 0; while (await page.locator('#pid [data-ans="?"]').count() && k++ < 12) { if (k === 7) await look('pictures'); await ans('?'); } must((await order()).length > 0 && (await order()).length <= 4, 'I can’t tell', 'bad ending'); await look('cannot tell'); while (await page.locator('#pid [data-act="more"]').count()) await act('more'); await act('none'); await look('not in my guide'); await act('mystery'); await page.waitForTimeout(300); await close();
    /* level 1 keeps to its trees and can open up */
    await level(1); await tree(['flat', 'turns', 'one', 'pointed']); must((await order()).join() === 'sweetgum,sycamore', 'level 1', await order() + ''); await act('none'); await act('widen'); must((await order()).includes('redoak'), 'level 1 all trees', await order() + '');
    /* level 3: his own clue first */
    await level(3); await tree(['needles', 'bundles']); await look('level 3 card'); await page.click('[data-pick="whitepine"]'); await page.fill('#pidOwn', 'Five needles <b>in</b> each bundle'); await act('own'); await look('own clue'); await page.click('[data-sure="sure"]'); await page.waitForTimeout(900); await close(); must(!await page.locator('.pid-row b b').count(), 'own clue', 'typed text is treated as page code');
    /* winter */
    await act('home'); await act('winter'); await act('clear'); await look('winter ground'); await ans('none'); await look('winter bark'); await ans('shaggy'); must((await order()).join() === 'shagbark', 'winter', await order() + ''); await look('winter shagbark');
    /* Twins */
    await level(1); await act('home'); await act('twins'); must(/Poison ivy/.test(await txt()), 'twins', 'does not start with poison ivy');
    for (let i = 0; i < 4; i++) { const c = await page.evaluate(() => { const names = Object.fromEntries(self.WILD_PLANTS.plants.map(p => [p.name, p.id])), h = document.querySelector('#pid h3').textContent, id = names[h.replace(/^Which one is |\?$/g, '')]; return self.WILD_PLANTS.twins.find(t => t.a === id && document.querySelector(`[data-twin="${t.b}"]`)); });
      if (!i) { await page.click(`[data-twin="${c.b}"]`); await look('twins wrong'); } await page.click(`[data-twin="${c.a}"]`); if (!i) await look('twins clue'); await page.click(`[data-tclue="${c.clue}"]`); if (!i) await look('twins why'); await act('tnext'); }
    await page.waitForTimeout(900); await close(); await act('home');
    /* the list */
    await act('list'); await look('list'); s = await save(); must(s.plants.length === 4 && s.plants.every(x => x.t && 'clue' in x && x.sure), 'list', JSON.stringify(s.plants)); await page.click('[data-rm="0"]'); must((await save()).plants.length === 4, 'remove', 'one tap removed it'); await page.click('[data-rm="0"]'); must((await save()).plants.length === 3, 'remove', 'not removed');
    /* three days later it asks again */
    await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('wildlab.v1')); o.plants.forEach(p => { p.t -= 4 * 864e5; }); localStorage.setItem('wildlab.v1', JSON.stringify(o)); });
    /* the direct link */
    await page.goto(URL0 + '?station=whatplant'); await page.waitForSelector('#pid'); must(await page.title() === 'What Plant Is This?', 'direct link', 'name'); must((await page.$$eval('link[rel$="icon"]', e => e.map(x => x.getAttribute('href')))).every(h => h === 'plant-icon.png'), 'direct link', 'icon');
    must(await page.locator('.pid-rev').count() === 1, 'revisit', 'no question about an earlier plant'); await look('direct link and revisit'); await page.click('[data-rev="sweetgum"]'); must(/Yes, Sweetgum/.test(await txt()), 'revisit', 'right answer not accepted');
    /* the old save */
    s = await save(); for (const id in OLD.stars) must(JSON.stringify(s.stars[id]) === JSON.stringify(OLD.stars[id]), 'old save', `stars for ${id} changed`); for (const k2 of ['badges', 'mission', 'seen', 'quiz']) for (const id in OLD[k2]) must(JSON.stringify(s[k2][id]) === JSON.stringify(OLD[k2][id]), 'old save', `${k2} ${id} changed`); must(s.sound === false, 'old save', 'sound setting changed'); must([1, 2, 3].every(l => s.stars['plants.whatplant.' + l] === 1) && Object.keys(s.stars).length === 8 && s.badges['Plant Detective'], 'new stars', JSON.stringify([s.stars.whatplant, s.badges]));
    /* grown-ups page */
    await page.click('#adultBtn'); await page.waitForTimeout(200); const g = await page.evaluate(() => document.body.textContent); must(g.includes('1-800-222-1222') && g.includes('Don’t wait for symptoms'), 'grown-ups', 'Poison Help missing');
    const miss = await page.evaluate(() => { const t = document.body.textContent; return Object.values(self.WILD_PLANT_PHOTOS).filter(p => !t.includes(p.file) || !t.includes(p.credit)).map(p => p.what); }); must(!miss.length, 'grown-ups', 'credits missing: ' + miss);
    await page.waitForTimeout(200); must(await page.$$eval('.pid-tel, .pid-credits summary', e => e.length >= 3 && e.every(x => x.getBoundingClientRect().height >= 43.5)), 'grown-ups', 'a new link is under 44 px'); must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'grown-ups', 'sideways scrolling'); if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${size.name}-grown-ups.png`) });
    /* no signal: wait for "saved", then switch the server off completely */
    await page.goto(URL0 + '?station=whatplant'); await page.waitForFunction(() => /Saved for outdoors/.test((document.querySelector('#pidOff') || {}).textContent), null, { timeout: 30000 });
    await cx.setOffline(true); srv.closeAllConnections(); await new Promise(r => srv.close(r));
    const p2 = await cx.newPage(); p2.on('pageerror', e => errs.push('offline: ' + e.message)); await p2.goto(URL0 + '?station=whatplant'); await p2.waitForSelector('#pid');
    const off = await p2.evaluate(async () => { const ids = [...new Set(self.WILD_PLANTS.plants.flatMap(p => p.photos).concat(self.WILD_PLANTS.safety.map(x => x.photo)))], bad = []; for (const id of ids) await new Promise(r => { const i = new Image(); i.onload = r; i.onerror = () => { bad.push(id); r(); }; i.src = `img/${id}.webp`; }); return { n: ids.length, bad }; });
    must(!off.bad.length, 'offline', 'photos missing: ' + off.bad); must(/Saved for outdoors/.test(await p2.innerText('#pidOff')), 'offline', 'status line'); await p2.click('#pid [data-act="find"]'); await p2.click('#pid [data-act="clear"]'); await p2.click('#pid [data-ans="tree"]'); must(await p2.evaluate(() => JSON.parse(localStorage.getItem('wildlab.v1')).plants.length) === 3, 'offline', 'the list is gone');
    await p2.goto(URL0); must(await p2.locator('#dial').count() === 1, 'offline', 'the ordinary Wild Lab page does not open'); console.log(`  ${size.name}, offline: ${off.n - off.bad.length} of ${off.n} photos opened with the server off`);
  } catch (e) { fail('stopped', e.message.split('\n').slice(0, 3).join(' ')); if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${size.name}-stopped.png`) }).catch(() => {}); }
  errs.forEach(e => fail('page error', e)); await b.close(); srv.close();
}
(async () => { await Promise.all(SIZES.map(run)); console.log(fails ? `FAILED: ${fails}` : 'All checks passed.'); process.exit(fails ? 1 : 0); })();
