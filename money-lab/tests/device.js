/* Money Lab device test. Run: node money-lab/tests/device.js [old-version.html]
   Serves the repository and opens Money Lab in Chromium at iPad portrait (1024 x 1366), iPad landscape
   (1366 x 1024) and iPhone (390 x 844). Checks:
     1. An old save loads without loss. With an old copy of the app given (for example from
        git show <commit>:money-lab/index.html), it makes a save in the old app and opens it in this one;
        without one, it uses a save written the way version 1 wrote it.
     2. Every Help Wanted screen opens with no page errors, nothing wider than the screen,
        and every button and answer box at least 44 px tall.
     3. A gig pays nothing until all its math is right, then pays exactly what the receipt says.
     4. Paid gigs stop at the daily cap; paid word problems stop at theirs; both reset on a new day.
     5. Volunteer Day pays nothing, gives a stamp and reputation, and locks until next week.
     6. LVS: buying and selling whole shares moves the wallet by the share price; the price moves each week.
   Screenshots go to the folder in SHOTS, if set. Exit code 1 if anything fails. */
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..');
const OLD = process.argv[2] ? path.resolve(process.argv[2]) : '';
const SHOTS = process.env.SHOTS || '';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json' };
let fails = 0;
const fail = m => { fails++; console.log('  FAIL ' + m); };
const ok = (m, c) => { if (!c) fail(m); };

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      let f = p === '/__old.html' && OLD ? OLD : path.join(ROOT, p.endsWith('/') ? p + 'index.html' : p);
      if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(rsp);
    }).listen(0, '127.0.0.1', () => res(srv));
  });
}

(async () => {
  const srv = await serve(), base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch();
  const errs = [];
  const newPage = async (viewport, mobile) => {
    const ctx = await browser.newContext({ viewport, isMobile: !!mobile, hasTouch: true, deviceScaleFactor: 1 });
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    const page = await ctx.newPage();
    page.on('pageerror', e => errs.push(e.message));
    return { ctx, page };
  };

  // 1. old save
  {
    const { ctx, page } = await newPage({ width: 1024, height: 1366 }, true);
    let v1;
    if (OLD) {
      await page.goto(base + '/__old.html');
      await page.evaluate(() => { const S = __ml.S(); S.cash = 54321; S.bank = 2000; S.lastInt = Date.now() - 2 * 864e5; S.fund = 300; S.rungs.coins = [1, 1, 0]; S.mission.done = 1; S.seen.creed = 4; });
      await page.click('[data-go="stand"]');
      await page.click('[data-act="standopen"]');
      await page.locator('.over button').first().click();
      if (await page.locator('[data-act="standsplit"]').count()) await page.click('[data-act="standsplit"]');
      await page.click('[data-go="home"]');
      await page.click('[data-act="sound"]');
      v1 = await page.evaluate(() => localStorage.getItem('moneylab.v1'));
    } else {
      v1 = JSON.stringify({ v: 1, cash: 54321, bank: 2000, lastInt: Date.now() - 2 * 864e5, log: [], fund: 300, rungs: { coins: [1, 1, 0] }, mission: { done: 1 }, m2: {}, means: {}, town: {}, plans: {}, stand: { v: 2, day: 1, last: new Date().toDateString(), grow: 0, up: {}, book: [{ d: 1, w: 0, h: 0, it: [['Mango Sunrise', 3, 8, 8]], pr: 900 }], pend: null, menu: [{ r: 'mango', pi: 3, cups: 8 }], helper: false, custom: null, draft: { ing: [] }, edit: -1 }, wise: {}, owned: {}, sound: false, era: 400, seen: { creed: 4 }, params: { wage: 100, bonus: 500, mission: 2000, rate: 5, days: 7, tax: 5 } });
      await page.goto(base + '/money-lab/');
      await page.evaluate(s => localStorage.setItem('moneylab.v1', s), v1);
    }
    await page.goto(base + '/money-lab/');
    const now = await page.evaluate(() => JSON.parse(localStorage.getItem('moneylab.v1')));
    const old = JSON.parse(v1);
    for (const k of Object.keys(old)) {
      if (k === 'params') { for (const p of Object.keys(old.params)) ok(`old save: params.${p} kept`, now.params[p] === old.params[p]); continue; }
      if (k === 'seen') { ok('old save: seen kept (the creed counter goes up by one per home visit)', now.seen.creed >= old.seen.creed && Object.keys(old.seen).every(x => x in now.seen)); continue; }
      ok(`old save: ${k} kept`, JSON.stringify(now[k]) === JSON.stringify(old[k]));
    }
    ok('old save: new Help Wanted fields added', now.hw && now.inc && now.params.gigs === 3 && now.params.probCap === 10);
    ok('old save: home shows the Help Wanted tile', await page.locator('[data-go="hw"]').count() === 1);
    console.log(`old save (${OLD ? 'made by the old app' : 'built in version 1 form'}): ${Object.keys(old).length} fields checked`);
    await ctx.close();
  }

  // 2. screens at three sizes
  const SIZES = [['iPad portrait', { width: 1024, height: 1366 }], ['iPad landscape', { width: 1366, height: 1024 }], ['iPhone', { width: 390, height: 844 }]];
  const SCREENS = ['home', 'hw', 'gigs', 'gig', 'vol', 'volx', 'lvs', 'probs', 'grown'];
  for (const [name, vp] of SIZES) {
    const { ctx, page } = await newPage(vp, true);
    await page.goto(base + '/money-lab/');
    await page.evaluate(() => localStorage.clear());
    await page.goto(base + '/money-lab/');
    await page.evaluate(() => { __ml.S().cash = 20000; });
    for (const sc of SCREENS) {
      const before = errs.length;
      if (sc === 'home') await page.evaluate(() => document.querySelector('[data-go="hw"]') || null);
      else if (sc === 'gig') { await page.click('[data-go="hw"]').catch(() => {}); await page.evaluate(() => { document.querySelector('[data-go="gigs"]') ; }); await page.goto(base + '/money-lab/'); await page.click('[data-go="hw"]'); await page.click('[data-go="gigs"]'); await page.click('[data-gig="0"]'); }
      else if (sc === 'volx') { await page.click('[data-go="hw"]'); await page.click('[data-go="vol"]'); await page.click('[data-vol="park"]'); }
      else { await page.goto(base + '/money-lab/'); if (sc !== 'grown') await page.click('[data-go="hw"]'); if (sc !== 'hw') await page.click(`[data-go="${sc}"]`); }
      await page.waitForTimeout(80);
      const m = await page.evaluate(() => {
        const W = document.documentElement.clientWidth, small = [];
        document.querySelectorAll('button, input, textarea, select').forEach(e => {
          const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
          if (!r.width || cs.display === 'none' || cs.visibility === 'hidden' || e.type === 'range' || e.type === 'file') return;
          if (r.height < 44) small.push((e.textContent || e.id || e.type).trim().slice(0, 30) + ' ' + Math.round(r.height) + 'px');
        });
        return { wide: document.documentElement.scrollWidth - W, small, title: (document.querySelector('.bar h1') || {}).textContent };
      });
      ok(`${name} ${sc}: nothing wider than the screen (${m.wide}px over)`, m.wide <= 1);
      ok(`${name} ${sc}: touch targets 44px+ (${m.small.slice(0, 4).join('; ')})`, m.small.length === 0);
      ok(`${name} ${sc}: no page errors (${errs.slice(before).join(' | ')})`, errs.length === before);
      if (SHOTS && name !== 'iPhone') { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, `${name.replace(' ', '-')}-${sc}.png`), fullPage: true }); }
      if (SHOTS && name === 'iPhone' && ['hw', 'gig', 'lvs', 'probs'].includes(sc)) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, `iPhone-${sc}.png`), fullPage: true }); }
    }
    console.log(`${name}: ${SCREENS.length} screens opened`);
    await ctx.close();
  }

  // 3-6. play it like Felix, at iPad portrait
  {
    const { ctx, page } = await newPage({ width: 1024, height: 1366 }, true);
    await page.goto(base + '/money-lab/');
    await page.evaluate(() => localStorage.clear());
    await page.goto(base + '/money-lab/');
    const S = () => page.evaluate(() => { const s = __ml.S(); return { cash: s.cash, gp: s.hw.gp, pp: s.hw.pp, rep: s.hw.rep, day: s.hw.day, inc: s.inc, board: s.hw.board, vol: s.hw.vol, st: s.hw.st }; });
    const typeAns = async v => { await page.fill('#ans', String(v)); await page.click('.ansrow button[type=submit]'); };
    await page.click('[data-go="hw"]'); await page.click('[data-go="gigs"]');
    const cap = 3;
    for (let i = 0; i < cap; i++) {
      await page.goto(base + '/money-lab/'); await page.click('[data-go="hw"]'); await page.click('[data-go="gigs"]');
      const s0 = await S();
      await page.click(`[data-gig="${i}"]`);
      const o = s0.board[i];
      // wrong answers and a refused quote pay nothing
      await typeAns(9999); await typeAns(9998);
      ok(`gig ${i + 1}: still on the estimate after two wrong answers`, await page.locator('#ans').count() === 1);
      await typeAns(o.est.a);
      const fair = o.shape === 'flat' ? o.R * o.H : (o.shape === 'count' ? o.R * o.N : o.R * o.H) + o.S;
      await typeAns(fair);
      const opts = await page.locator('[data-gq]').allTextContents();
      ok(`gig ${i + 1}: ${opts.length} price choices shown`, opts.length >= 2);
      if (o.shape !== 'flat') { await page.locator('[data-gq]').last().click(); ok(`gig ${i + 1}: the too-high price is refused`, await page.locator('[data-gq]').count() === opts.length); }
      ok(`gig ${i + 1}: nothing paid before the math is done`, (await S()).cash === s0.cash);
      const pickIdx = o.shape === 'flat' ? (o.hr > o.fl ? 0 : 1) : 1;
      await page.click(`[data-gq="${pickIdx}"]`);
      const q = o.shape === 'flat' ? Math.max(o.hr, o.fl) : fair;
      ok(`gig ${i + 1}: nothing paid before the last step`, (await S()).cash === s0.cash);
      let settle;
      if (o.S) settle = q + o.tip - o.S; else if (o.tip) settle = q + o.tip; else { const P = [100, 200, 500, 1000].filter(v => v > q)[0]; settle = P - q; }
      await typeAns(settle);
      const s1 = await S(), net = q + o.tip - o.S;
      ok(`gig ${i + 1} (${o.id}): pays exactly ${net} cw (got ${(s1.cash - s0.cash) / 10})`, s1.cash - s0.cash === net * 10);
      ok(`gig ${i + 1}: counted as gig income`, s1.inc.gigs - (s0.inc.gigs || 0) === net * 10);
      ok(`gig ${i + 1}: receipt shown`, await page.locator('.over .rcpt').count() === 1);
      ok(`gig ${i + 1}: needed the worked answer, so no reputation`, s1.rep === s0.rep);
      await page.locator('.over button').first().click();
    }
    const sCap = await S();
    ok('gig cap: 3 paid today', sCap.gp === 3);
    ok('gig cap: every gig tile is closed', await page.locator('[data-gig]:not([disabled])').count() === 0);
    const cash0 = sCap.cash;
    await page.evaluate(() => { const g = __ml.hw; g.state().board[0].done = 0; });
    await page.evaluate(() => document.querySelector('[data-gig="0"]').click());
    ok('gig cap: a fourth gig cannot start', await page.locator('#ans').count() === 0 && (await S()).cash === cash0);

    // word problems: cap at 10 paid
    await page.goto(base + '/money-lab/'); await page.click('[data-go="hw"]'); await page.click('[data-go="probs"]');
    const pc0 = (await S()).cash;
    for (let n = 0; n < 12; n++) {
      const p = await page.evaluate(() => __ml.hw.prun().p);
      if (p.opts) await page.click(`[data-pa="${p.a}"]`); else await typeAns(p.a);
      await page.click('[data-act="pnext"]');
    }
    const sp = await S();
    ok(`problems: 12 right answers pay for 10 (${(sp.cash - pc0) / 100} cw)`, sp.cash - pc0 === 10 * 100 && sp.inc.problems === 1000);
    for (const lv of ['pro', 'boss']) {
      await page.click(`[data-plv="${lv}"]`);
      const p = await page.evaluate(() => __ml.hw.prun().p);
      if (p.opts) { await page.click(`[data-pa="${(p.a + 1) % p.opts.length}"]`); await page.click(`[data-pa="${(p.a + 2) % p.opts.length}"]`); }
      else { await typeAns(p.a + 1000); await typeAns(p.a + 1001); }
      ok(`problems ${lv}: two misses show the worked answer and queue it to come back`, await page.locator('[data-act="pnext"]').count() === 1 && (await page.evaluate(() => __ml.S().hw.pq.length)) >= 1);
      await page.click('[data-act="pnext"]');
    }

    // a new day resets the caps
    await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('moneylab.v1')); o.hw.day = 'Mon Jan 01 2001'; localStorage.setItem('moneylab.v1', JSON.stringify(o)); });
    await page.goto(base + '/money-lab/');
    const sd = await S();
    ok('new day: gig and problem caps reset, new board', sd.gp === 0 && sd.pp === 0 && sd.day === new Date().toDateString() && sd.board.every(g => !g.done));

    // Volunteer Day
    await page.click('[data-go="hw"]'); await page.click('[data-go="vol"]'); await page.click('[data-vol="park"]');
    const v0 = await S();
    const items = await page.evaluate(() => __ml.hw.HW.vol.find(v => v.id === 'park').items);
    await page.click(`[data-vp="0:${1 - items[0][1]}"]`);
    ok('volunteer: a wrong sort is explained, and Done waits', await page.locator('[data-act="voldone"][disabled]').count() === 1);
    for (let i = 0; i < items.length; i++) await page.click(`[data-vp="${i}:${items[i][1]}"]`);
    await page.click('[data-act="voldone"]');
    const v1 = await S();
    ok('volunteer: no workles paid', v1.cash === v0.cash);
    ok('volunteer: stamp, count and +1 reputation', v1.vol.stamps.length === 1 && v1.vol.cnt.park === 1 && v1.rep === v0.rep + 1);
    await page.locator('.over button').first().click();
    ok('volunteer: Main Street shows flowers in the park', (await page.locator('.town svg circle[r="1.8"]').count()) >= 4);
    await page.click('[data-go="vol"]').catch(() => {});
    await page.goto(base + '/money-lab/'); await page.click('[data-go="hw"]');
    ok('volunteer: done for this week', await page.locator('.stamp', { hasText: 'Helped this week' }).count() === 1);

    // LVS
    await page.evaluate(() => { __ml.S().cash += 20000; });
    await page.click('[data-go="lvs"]');
    const l0 = await S();
    await page.click('[data-act="lvsbuy"]'); await page.click('[data-act="lvsbuy"]');
    const l1 = await S();
    ok('LVS: two shares cost two share prices', l1.st.sh === 2 && l0.cash - l1.cash === 2 * l0.st.p && l1.st.cost === 2 * l0.st.p);
    await page.goto(base + '/money-lab/'); await page.click('[data-go="grown"]');
    for (let k = 0; k < 13; k++) await page.click('[data-act="skipweek"]');
    const l2 = await S();
    ok(`LVS: 13 weeks moved the price 13 times (${l2.st.n})`, l2.st.n === 13 && l2.st.hist.length === 14);
    ok('LVS: a dividend paid after 13 weeks', l2.st.divs === 2 * 50 && l2.inc.stock === 100);
    ok('LVS: price stays positive', l2.st.hist.every(e => e.p >= 1000));
    await page.goto(base + '/money-lab/'); await page.click('[data-go="hw"]'); await page.click('[data-go="lvs"]');
    await page.locator('[data-lw]').first().click();
    ok('LVS: tapping the chart shows that week', /weeks? ago/.test(await page.locator('#lvstip').textContent()));
    const c3 = (await S()).cash;
    await page.click('[data-act="lvssell"]');
    const l3 = await S();
    ok('LVS: selling one share pays today’s price and books the gain or loss', l3.cash - c3 === l2.st.p && l3.st.sh === 1 && l3.inc.stock === 100 + (l2.st.p - l2.st.cost / 2));
    await page.click('[data-act="say"]').catch(() => {});
    await page.goto(base + '/money-lab/'); await page.click('[data-go="grown"]');
    const gtxt = await page.locator('#app').textContent();
    ok('grown-ups: income, reputation, stamps, missed problems and version shown', /Income by source/.test(gtxt) && /Reputation/.test(gtxt) && /Volunteer stamps/.test(gtxt) && /misses most/.test(gtxt) && /v\d+ · \d{4}-\d\d-\d\d/.test(gtxt));
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'iPad-grown-after-play.png'), fullPage: true });
    ok(`no page errors while playing (${errs.join(' | ')})`, errs.length === 0);
    await ctx.close();
  }
  await browser.close(); srv.close();
  console.log(fails ? `\n${fails} failed` : '\nMoney Lab device test: all checks pass');
  process.exit(fails ? 1 : 0);
})();
