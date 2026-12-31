/* Render a kit to pictures. Run: node tools/rig/render.js <kit.json path from repo root> <out-folder> [frames]
   Opens shared/rig/v1/stage.html at the kit's own picture size (1 kit unit = 1 pixel when the kit's view
   is the source picture) and saves:
     pose0.png   - the source picture's own pose (crank angle theta0): the round-trip test picture
     frames/NNN.png - one crank turn in [frames] steps (default 36), for a GIF
   Also prints the kit's check report and the motion checks. */
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..');
const [kitPath, OUT, nFrames = '36'] = process.argv.slice(2);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
function serve() {
  return new Promise(ok => {
    const srv = http.createServer((req, res) => {
      const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    }).listen(0, '127.0.0.1', () => ok(srv));
  });
}
(async () => {
  const srv = await serve();
  const kit = JSON.parse(fs.readFileSync(path.join(ROOT, kitPath)));
  let view = kit.view;
  if (!view && kit.extends) view = JSON.parse(fs.readFileSync(path.join(ROOT, path.dirname(kitPath), kit.extends))).view;
  view = view || [-260, -640, 1200, 840];
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: view[2], height: view[3] }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  const rel = path.relative('shared/rig/v1', kitPath);
  await page.goto(`http://127.0.0.1:${srv.address().port}/shared/rig/v1/stage.html?still=1&kit=${encodeURIComponent(rel)}`);
  await page.waitForFunction(() => window.__ready, null, { timeout: 15000 });
  await page.evaluate(() => document.getElementById('msg').remove());
  fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
  const info = await page.evaluate(() => {
    const k = window.__kit;
    return { report: k.report || [], uses: Object.fromEntries(Object.keys(k.parts).map(n => [n, k.parts[n].use])),
             motion: Rig.checkMotion(k, Rig.motions.pedal), theta0: (k.rig && k.rig.theta0) || 0 };
  });
  info.report.forEach(r => console.log((r.ok === false ? 'Check ' : 'Pass  ') + (r.text || r)));
  info.motion.forEach(r => console.log((r.ok ? 'Pass  ' : 'Check ') + r.text));
  console.log('Art used: ' + Object.entries(info.uses).map(([n, u]) => `${n} ${u}`).join(', '));
  await page.evaluate(t => window.__player.setTheta(t), info.theta0);
  await page.screenshot({ path: path.join(OUT, 'pose0.png') });
  const n = +nFrames;
  for (let i = 0; i < n; i++) {
    await page.evaluate(t => window.__player.setTheta(t), info.theta0 + i / n * 2 * Math.PI);
    await page.screenshot({ path: path.join(OUT, 'frames', String(i).padStart(3, '0') + '.png') });
  }
  if (errors.length) console.log('Errors:\n  ' + errors.join('\n  '));
  await browser.close(); srv.close();
  process.exit(errors.length ? 1 : 0);
})();
