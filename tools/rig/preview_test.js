/* Parts rig check. Run: node tools/rig/preview_test.js [out-folder]
   Serves the repository, opens shared/rig/kits/bike-rider/preview.html at iPad landscape size and:
     1. fails on any page error or a part that does not load;
     2. prints the proportion checks and which parts use Playground art (fails if any check fails);
     3. times 120 drawings of the rider (a phone or iPad should stay well under 16 ms);
     4. with an out-folder: saves a still for each art setting and frames for a GIF (frames/NNN.png).
   Exit code 1 if anything fails. */
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..');
const OUT = process.argv[2] || '';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };

function serve() {
  return new Promise(ok => {
    const srv = http.createServer((req, res) => {
      const p = decodeURIComponent(req.url.split('?')[0]);
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    }).listen(0, '127.0.0.1', () => ok(srv));
  });
}

(async () => {
  const srv = await serve();
  const url = `http://127.0.0.1:${srv.address().port}/shared/rig/kits/bike-rider/preview.html`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1366, height: 1024 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('requestfailed', r => errors.push('failed to load ' + r.url()));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  let fails = 0;
  for (const art of ['best', 'drawn']) {
    if (art === 'drawn') await page.click('[data-art="drawn"]'); else await page.goto(url);
    await page.waitForFunction(() => window.__rigReady === true, null, { timeout: 15000 });
    const checks = await page.$$eval('#checks li', ls => ls.map(l => l.textContent));
    const parts = await page.$$eval('#parts tr', rs => rs.map(r => r.textContent));
    console.log(`\n== Art: ${art}`);
    checks.forEach(c => { console.log('  ' + c); if (c.startsWith('Check')) fails++; });
    console.log('  Playground parts: ' + parts.filter(p => p.endsWith('Playground')).map(p => p.replace('Playground', '')).join(', '));
    const t = await page.evaluate(async () => {
      const kit = await Rig.loadKit('kit.json', {});
      const cv = document.createElement('canvas'); cv.style.width = '1024px'; cv.style.height = '576px'; document.body.appendChild(cv);
      const pl = Rig.player(cv, kit, { motion: Rig.motions.pedal, view: [-260, -640, 1200, 840], background: '#F6F7F3' });
      const t0 = performance.now();
      for (let i = 0; i < 120; i++) pl.setTheta(i / 120 * 2 * Math.PI);
      const dt = (performance.now() - t0) / 120;
      pl.destroy(); cv.remove();
      return dt;
    });
    console.log(`  Drawing time: ${t.toFixed(2)} ms a frame (desktop Chromium at 1024 x 576)`);
    if (OUT) {
      fs.mkdirSync(OUT, { recursive: true });
      await page.click('[data-pace="0"]');
      await page.locator('.frame').screenshot({ path: path.join(OUT, `still-${art}.png`) });
      if (art === 'best') {
        // Frames for a GIF: one crank turn in 36 steps, joints hidden, the player stopped.
        fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
        for (let i = 0; i < 36; i++) {
          await page.evaluate(th => window.__player.setTheta(th), i / 36 * 2 * Math.PI);
          await page.locator('.frame').screenshot({ path: path.join(OUT, 'frames', String(i).padStart(3, '0') + '.png') });
        }
      }
      await page.click('[data-pace="1"]');
    }
  }
  if (errors.length) { fails++; console.log('\nErrors:\n  ' + errors.join('\n  ')); }
  await browser.close(); srv.close();
  console.log(fails ? `\n${fails} problem(s)` : '\nAll rig checks pass');
  process.exit(fails ? 1 : 0);
})();
