/* Device test for the apps on the shared study engine. Run: node tools/device_test.js [app-folder ...]
   Serves the repository on a local port and opens each engine app in Chromium at three sizes:
   iPhone (390 x 844), large iPad portrait (1024 x 1366) and landscape (1366 x 1024). It checks:
     1. Three taps: every card can be reached from the home screen in three taps or fewer (rung tab, module, card).
     2. No long scrolling: every screen of every card is at most 1.5 screens tall. Apps whose cards are one
        long page (no "layout": "steps" in settings.json) are measured and reported, but do not fail the test.
     3. Touch targets: every button, chip, tab and link-button is at least 44 px tall.
     4. No errors on the page (font downloads that the network blocks are ignored).
   Screenshots of the first card go to the folder in SHOTS (default: none); with SHOTS_PARTS=1, one per part.
   Exit code 1 if anything fails. */
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const SHOTS = process.env.SHOTS || '';
const MAX_SCREENS = 1.5;
const SIZES = [
  { name: 'iPhone', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
  { name: 'iPad portrait', viewport: { width: 1024, height: 1366 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
  { name: 'iPad landscape', viewport: { width: 1366, height: 1024 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }
];
const TARGETS = 'button, .btn, .chip, a.mod, .cardlist a, summary, .steptabs a, .plabel, .rungtabs button, .seg button, .foot a';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff' };
function serve() {
  return new Promise(ok => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
      res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    }).listen(0, '127.0.0.1', () => ok(srv));
  });
}

let fails = 0;

/* Hands-on checks on the engine specimen: each new engine part does what it says. */
async function specimenActions(page, open, size, fail) {
  const check = (what, cond) => { if (!cond) fail(`${size.name}: ${what}`); };
  // log slider: far right is 100 cm; the live equation is drawn by KaTeX
  await open('#/c/slider-model/interactive');
  if (size.name !== 'iPhone') await open('#/c/slider-model/idea');
  await page.locator('input[type=range]').first().fill('1000');
  check('log slider reaches 100 cm', /Radius 100\.0 cm/.test(await page.locator('.readout').first().textContent()));
  await page.waitForFunction(() => !!document.querySelector('.eqbox.live .katex'), null, { timeout: 5000 }).catch(() => {});
  check('live equation drawn by KaTeX', await page.locator('.eqbox.live .katex').count() > 0);
  // generated practice with a number answer
  await open('#/c/every-block/practice');
  for (let i = 0; i < 3; i++) {
    const q = await page.locator('.pq').textContent(), [, a, b] = q.match(/What is ([\d.]+) \+ ([\d.]+)\?/) || [];
    await page.locator('.numans input').fill(String(Math.round((+a + +b) * 10) / 10));
    await page.locator('.numans button').click();
    check(`practice answer ${i + 1} marked right`, /^Right\./.test(await page.locator('.why').textContent()));
    if (i < 2) await page.locator('.nextq').click();
  }
  check('three right in a row is mastered', /Mastered/.test(await page.locator('.pstat').textContent()));
  // predict
  await open('#/c/every-block/predict');
  await page.locator('.opts button').first().click();
  check('predict shows the reason', await page.locator('.why').isVisible());
  // label the diagram (pad on iPad only; iPhone shows the figure and says it is best on the iPad)
  await open('#/c/every-block/mission');
  if (size.name === 'iPhone') {
    check('iPhone mission says it is best on the iPad', /Best done on the iPad/.test(await page.locator('.step').textContent()));
  } else {
    await page.waitForTimeout(400);
    const pad = await page.locator('.pad').boundingBox();
    const dragTo = async (text, fx, fy) => {
      const c = await page.locator('.plabel', { hasText: text }).boundingBox();
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await page.mouse.down();
      await page.mouse.move(pad.x + pad.width * fx, pad.y + pad.height * fy, { steps: 6 }); await page.mouse.up();
    };
    await dragTo('North', 0.5, 0.14); await dragTo('East', 0.2, 0.5);
    await page.locator('button[data-a=check]').click();
    check('a label in the right place is marked in place', await page.locator('.pad .plabel.good', { hasText: 'North' }).count() === 1);
    check('a label in the wrong place is marked not yet', await page.locator('.pad .plabel.notyet', { hasText: 'East' }).count() === 1);
    check('the status says 1 of 4', /1 of 4 labels are in place/.test(await page.locator('.labstat').textContent()));
    await open('#/c/every-block/mission');
    check('placed labels are remembered', await page.locator('.pad .plabel').count() === 2);
  }
  // link-out module and coming chip
  await open('#/m/S2');
  check('link-out module links to another app', await page.locator('.linkouts a.chip[href="../../matter-and-motion/#/c/m2-derivative"]').count() === 1);
  check('a chip with no address shows as coming', await page.locator('.linkouts .chip.coming').count() === 1);
  await open('#/m/S3');
  check('module notice shows', /Education, not medical advice/.test(await page.locator('.notice').textContent()));
  // Day and Dusk
  await open('#/about');
  await page.locator('[data-theme-set=dusk]').click();
  check('Dusk can be chosen', await page.evaluate(() => document.documentElement.dataset.theme === 'dusk' && getComputedStyle(document.body).backgroundColor === 'rgb(14, 26, 33)'));
  await page.locator('[data-theme-set=device]').click();
  check('the credits list shows', /Hand-built SVG/.test(await page.locator('.credits').textContent()));
}
const fail = m => { fails++; console.log('  FAIL ' + m); };

(async () => {
  let apps = process.argv.slice(2);
  if (!apps.length) {
    apps = fs.readdirSync(ROOT).filter(d => { const p = path.join(ROOT, d, 'index.html'); return fs.existsSync(p) && /shared\/engine\/v\d+\/engine\.js/.test(fs.readFileSync(p, 'utf8')); });
    if (fs.existsSync(path.join(ROOT, 'tools/engine-specimen'))) apps.push('tools/engine-specimen');
  }
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const browser = await chromium.launch();
  for (const app of apps) {
    const S = fs.existsSync(path.join(ROOT, app, 'settings.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, app, 'settings.json'), 'utf8')) : null;
    const steps = !!(S && S.layout === 'steps');
    const A = JSON.parse(fs.readFileSync(path.join(ROOT, app, (S && S.config) || 'content/app.json'), 'utf8'));
    const cards = Object.values(A.modules).flatMap(m => m.cards || []);
    console.log(`\n${app} (${cards.length} cards, ${steps ? 'one part per screen' : 'one long page per card'})`);
    for (const size of SIZES) {
      const ctx = await browser.newContext(size);
      await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
      page.on('requestfailed', r => { if (!/fonts\.(googleapis|gstatic)/.test(r.url())) errors.push('could not load ' + r.url()); });
      page.on('response', r => { if (r.status() >= 400 && !/fonts\./.test(r.url())) errors.push(`${r.status()} ${r.url()}`); });
      const url = base + app + '/';
      const open = async hash => { await page.goto(url + hash); await page.waitForSelector('#view h1', { timeout: 15000 }); await page.waitForTimeout(60); };

      // 1. three taps, by trying every tap from home, then from each screen reached (fresh start each time)
      const reached = {}; // card -> taps
      let frontier = [[]];
      for (let depth = 1; depth <= 3; depth++) {
        const next = [];
        for (const seq of frontier) {
          await page.goto(url); await page.evaluate(() => localStorage.clear()); await page.goto('about:blank');
          await open('#/');
          for (const s of seq) { await page.locator(s).first().click(); await page.waitForTimeout(30); }
          const taps = await page.$$eval('#view a[href^="#/"], #view [data-rung]', els => els.map(e => e.dataset.rung ? `[data-rung="${e.dataset.rung}"]` : `#view a[href="${e.getAttribute('href')}"]`));
          for (const t of [...new Set(taps)]) {
            const card = (t.match(/href="#\/c\/([^/"]+)/) || [])[1];
            if (card) { if (!(card in reached)) reached[card] = depth; continue; }
            if (/#\/about/.test(t) || seq.includes(t)) continue;
            next.push([...seq, t]);
          }
        }
        frontier = depth < 2 ? next : next.filter(s => /#\/m\//.test(s[s.length - 1]) || /data-rung/.test(s[s.length - 1]));
      }
      const far = cards.filter(c => !(c in reached));
      if (far.length) fail(`${size.name}: ${far.length} cards need more than three taps: ${far.slice(0, 5).join(', ')}`);

      // 2-3. every screen of every card
      let worst = 0, worstAt = '', tall = 0, screens = 0;
      const small = new Set(), over = new Set();
      const measure = async where => {
        screens++;
        const r = await page.evaluate(() => document.documentElement.scrollHeight / innerHeight);
        const wide = await page.evaluate(() => {
          if (document.documentElement.scrollWidth > innerWidth + 1) return 'the page is wider than the screen';
          const paper = document.querySelector('.paper'); if (!paper) return '';
          const P = paper.getBoundingClientRect();
          const e = [...paper.querySelectorAll('*')].find(e => { const b = e.getBoundingClientRect(); return b.width && b.right > P.right + 1 && !e.closest('.steptabs') && !e.closest('.katex-mathml') && !(e instanceof SVGElement && !(e instanceof SVGSVGElement)); });
          return e ? `${e.tagName.toLowerCase()}.${e.getAttribute('class') || ''}` : '';
        });
        if (wide) over.add(`${where}: ${wide}`);
        if (r > worst) { worst = r; worstAt = where; }
        if (r > MAX_SCREENS) tall++;
        const bad = await page.$$eval(TARGETS, (els) => els.filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && b.height < 43.5 && getComputedStyle(e).visibility !== 'hidden'; }).map(e => (e.closest('.tool, .still') ? "the app's own lab: " : 'engine: ') + (e.className || e.tagName) + ' "' + e.textContent.trim().slice(0, 30) + '"'));
        bad.forEach(b => small.add(b));
      };
      await open('#/'); await measure('home');
      for (const m of Object.keys(A.modules)) { await open('#/m/' + m); await measure('module ' + m); }
      for (const c of cards) {
        await open('#/c/' + c);
        const parts = steps ? await page.$$eval('.steptabs a', as => as.map(a => a.getAttribute('href'))) : [];
        if (SHOTS && c === (process.env.SHOTS_CARD || cards[0])) {
          fs.mkdirSync(SHOTS, { recursive: true });
          await page.waitForTimeout(400);
          await page.screenshot({ path: path.join(SHOTS, `${app.replace(/\//g, '_')}-${size.name.replace(' ', '-')}.png`) });
        }
        if (!parts.length) await measure(c);
        for (const p of parts) {
          await open(p); await measure(p.replace('#/c/', ''));
          if (SHOTS && process.env.SHOTS_PARTS && c === (process.env.SHOTS_CARD || cards[0])) { await page.waitForTimeout(900); await page.screenshot({ path: path.join(SHOTS, `${app.replace(/\//g, '_')}-${size.name.replace(' ', '-')}-${p.split('/').pop()}.png`) }); }
        }
      }
      const fitMsg = `${screens} screens, tallest ${worst.toFixed(2)} screens (${worstAt}), ${tall} over ${MAX_SCREENS}`;
      if (tall && steps) fail(`${size.name}: long scrolling: ${fitMsg}`);
      else console.log(`  ${size.name}: ${Object.keys(reached).length} of ${cards.length} cards within three taps (most ${Math.max(0, ...Object.values(reached))}); ${fitMsg}${tall && !steps ? '  [information: one long page per card]' : ''}`);
      if (app === 'tools/engine-specimen') await specimenActions(page, open, size, fail);
      if (over.size) fail(`${size.name}: ${over.size} screens have something sticking out past the right edge, e.g. ${[...over].slice(0, 3).join('; ')}`);
      const eng = [...small].filter(s => s.startsWith('engine')), own = [...small].filter(s => !s.startsWith('engine'));
      if (eng.length) fail(`${size.name}: ${eng.length} engine touch targets under 44 px, e.g. ${eng.slice(0, 4).join('; ')}`);
      if (own.length) fail(`${size.name}: ${own.length} touch targets under 44 px in the app's own labs, e.g. ${own.slice(0, 3).join('; ')}`);
      if (errors.length) fail(`${size.name}: ${errors.length} page errors, e.g. ${[...new Set(errors)].slice(0, 3).join(' | ')}`);
      await ctx.close();
    }
  }
  await browser.close(); srv.close();
  console.log(fails ? `\n${fails} problems` : '\nAll device checks passed.');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
