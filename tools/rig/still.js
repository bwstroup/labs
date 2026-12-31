/* Stills of any kit without a browser. Run from the repo root:
     node tools/rig/still.js <kit.json> <out.png> [clip or "pedal"] [frames] [columns] [scale]
   Draws one full cycle as a contact sheet, prints the joint and motion checks, and exits 1 if any fail.
   Needs @napi-rs/canvas (npm). render.js does the same in a real browser, frame by frame. */
const fs = require('fs'), path = require('path');
const C = require('@napi-rs/canvas');
const [kitPath, out, name = 'pedal', nf = '8', cols = '4', sc = '0.5'] = process.argv.slice(2);
global.Image = class { set src(u) { C.loadImage(fs.readFileSync(u)).then(i => { this.raw = i; this.naturalWidth = i.width; this.naturalHeight = i.height; this.onload(); }, e => this.onerror(e)); } };
global.fetch = async u => ({ ok: fs.existsSync(u), json: async () => JSON.parse(fs.readFileSync(u)) });
const wrap = g => { const d = g.drawImage.bind(g); g.drawImage = (i, ...a) => d(i.raw || i, ...a); return g; };
global.document = { createElement() { const c = C.createCanvas(1, 1), gc = c.getContext.bind(c); let g; c.getContext = t => g || (g = wrap(gc(t))); return c; } };
require('vm').runInThisContext(fs.readFileSync(path.join(__dirname, '../../shared/rig/v1/rig.js'), 'utf8'));
Rig.loadKit(kitPath, {}).then(kit => {
  const motion = name === 'pedal' ? Rig.motions.pedal : Rig.clip(name), all = kit.report.concat(Rig.checkMotion(kit, motion));
  all.forEach(r => console.log((r.ok ? 'Pass  ' : 'Check ') + r.text));
  const v = kit.view, s = +sc, n = +nf, W = v[2] * s, H = v[3] * s, c = document.createElement('canvas');
  c.width = W * cols; c.height = H * Math.ceil(n / cols);
  const g = c.getContext('2d'), show = process.env.PLAIN ? kit : Rig.dress(kit, { scale: s });
  g.fillStyle = kit.rig.background || '#F6F7F3'; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < n; i++) {
    g.save(); g.translate(W * (i % cols), H * Math.floor(i / cols)); g.beginPath(); g.rect(0, 0, W, H); g.clip();
    g.scale(s, s); g.translate(-v[0], -v[1]);
    Rig.drawPose(g, show, motion(show, i / n * 2 * Math.PI)); g.restore();
  }
  fs.writeFileSync(out, c.toBuffer('image/png'));
  process.exit(all.every(r => r.ok) ? 0 : 1);
}).catch(e => { console.error(e); process.exit(1); });
