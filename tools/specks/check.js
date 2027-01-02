/* Checks the shared speck tool. Run: node tools/specks/check.js [folder for pictures]
   Opens shared/specks/preview.html at iPad and phone size and checks:
     - every preset uses only settings the tool knows, real colors and sensible numbers
     - the shader and at() put a speck in the same place, for every preset layer and several moments; the same for morph
     - Specks.live draws dots and pictures where it was told, with and without the graphics chip
     - no chip, chip taken away, Reduce Motion, scrolled out of sight: each still shows a picture, and draws nothing it shouldn't
     - everything made on the chip is given back
     - the preview page: no errors, no sideways scrolling, buttons at least 44 px tall
   Exit code 1 if anything fails. It can't tell how smooth this is on a real iPad. */
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), serve = require('./serve.js');
const OUT = process.argv[2]; let bad = 0, good = 0;
const ok = (what, pass, more = '') => { if (pass) good++; else { bad++; console.log(`  FAIL ${what}${more !== '' ? ': ' + more : ''}`); } };
const noChip = () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return k === 'webgl2' ? null : g.call(this, k, ...a); }; };
(async () => {
  const srv = await serve(path.join(__dirname, '..', '..')), b = await chromium.launch(), url = srv.base + '/shared/specks/preview.html';
  const open = async (o = {}, init) => { const c = await b.newContext({ viewport: { width: 820, height: 1180 }, ...o }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/^Specks/.test(m.text())) errs.push(m.text()); }); if (init) await p.addInitScript(init); await p.goto(url + '?show=dust'); await p.waitForTimeout(150); return { p, errs, c }; };

  { const { p, errs, c } = await open();
    const data = await p.evaluate(() => Object.entries(Specks.presets).flatMap(([k, q]) => q.layers.flatMap((L, i) => { const out = [], at = `${k} layer ${i + 1}`;
      for (const s in L) { if (!(s in Specks.LAYER)) out.push(`${at}: unknown setting ${s}`); else if (Array.isArray(L[s]) && s !== 'colors' && L[s].length !== Specks.LAYER[s].length) out.push(`${at}: ${s} needs ${Specks.LAYER[s].length} numbers`); }
      if (!(L.colors || []).every(x => /^#[0-9A-F]{6}$/i.test(x)) || (L.colors || []).length > 4) out.push(`${at}: colors`); if (!(L.count > 0 && L.count <= 20000)) out.push(`${at}: count`); return out; })));
    ok('preset settings', !data.length, data.join('; '));
    /* The picture can only be read in the same frame it was drawn in, so each test waits exactly one frame.
       Shader against formula: one hard-edged white speck at a time, its middle measured from the picture */
    const off = await p.evaluate(async () => { const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:0;top:0;width:800px;height:500px;z-index:9'; document.body.append(box); const wait = () => new Promise(f => requestAnimationFrame(f)), out = [];
      const middle = c => { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const g = o.getContext('2d'); g.drawImage(c, 0, 0); const d = g.getImageData(0, 0, o.width, o.height).data; let x = 0, y = 0, n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) { const k = (i - 3) / 4; x += k % o.width + .5; y += Math.floor(k / o.width) + .5; n++; } return n ? [x / n / o.width * 2 - 1, 1 - y / n / o.height * 2, n] : null; };
      let tried = 0;
      for (const [k, q] of Object.entries(Specks.presets)) for (const L0 of q.layers) { const L = { ...L0, count: 1, size: [12, 12], variety: 0, fade: [0, 0], glow: 1, soft: 0, light: 0, twinkle: 0, colors: ['#FFFFFF'] }, fx = Specks.effect(box, { layers: [L] }, { calm: true }); await wait();
        for (const t of [3.3, 47.1, 512.9, 3001.7]) { fx.at(t); await wait(); const s = fx.state(), e = Specks.at(L, 0, t, s.aspect), m = middle(s.canvas); if (Math.abs(e.x / s.aspect) > .95 || Math.abs(e.y) > .95) continue; tried++; if (!m || Math.hypot(m[0] - e.x / s.aspect, m[1] - e.y) > .01) out.push(`${k} at ${t}: ${m} not ${[e.x / s.aspect, e.y]}`); } fx.stop(); }
      const mo = Specks.morph(box, { shapes: [() => [-.9, .4, 0], () => [.9, -.5, 0]], count: 1, size: 14, glow: 1, calm: true }); await wait(); for (const t of [0, .3, 1]) { mo.set(t); await wait(); const e = mo.place(0), m = middle(mo.state().canvas); tried++; if (!m || Math.hypot(m[0] - e[0] / 1.6, m[1] - e[1]) > .01) out.push(`morph at ${t}: ${m} not ${e}`); } mo.stop(); box.remove(); return { out, tried }; });
    ok('shader and formula agree', !off.out.length && off.tried > 15, `${off.tried} tried; ${off.out.join('; ')}`);
    /* leaving: everything given back */
    const left = await p.evaluate(async () => { __specks.stop(); const box = document.getElementById('box'); for (let i = 0; i < 10; i++) { const a = Specks.effect(box, ['fire', 'snow', 'dust'][i % 3]), m = Specks.morph(box, { shapes: ['cloud', 'ring'], count: 2000 }), l = Specks.live({ max: 10 }); await new Promise(f => setTimeout(f, 30)); a.stop(); m.stop(); l.free(); } return [Specks.stats.made, Specks.stats.freed, box.querySelectorAll('canvas').length]; });
    ok('everything made is given back', left[0] === left[1] && left[0] > 150 && !left[2], left.join());
    ok('no errors', !errs.length, errs.join(' | ')); await c.close(); }

  const liveTest = () => { const art = document.createElement('canvas'); art.width = 128; art.height = 64; const a = art.getContext('2d'); a.fillStyle = '#00f'; a.fillRect(0, 0, 64, 64); a.fillStyle = '#ff0'; a.fillRect(64, 0, 64, 32); a.fillStyle = '#f0f'; a.fillRect(64, 32, 64, 32);
    const l = Specks.live({ max: 8 }); l.size(200, 100); l.pics(art, 2); const see = () => { l.data.set([50, 30, 10, 1, 1, 0, 0, -1, 150, 50, 20, 1, 0, 0, 0, 1, 50, 70, 10, .5, 0, 1, 0, -1]); const c = l.draw(3), o = document.createElement('canvas'); o.width = 200; o.height = 100; const g = o.getContext('2d'); g.drawImage(c, 0, 0, 200, 100); const px = (x, y) => [...g.getImageData(x, y, 1, 1).data].map(v => Math.round(v / 51)).join(''); return [px(50, 30), px(150, 38), px(150, 62), px(100, 50), px(50, 70)].join(); };
    const first = see(), mode = l.mode(); return { l, see, first, mode }; };
  const want = '5005,5505,5055,0000,0503';
  for (const way of ['chip', 'no chip', 'chip taken away']) {
    const { p, errs, c } = await open({}, way === 'no chip' ? noChip : undefined); if (way === 'no chip') errs.length = 0;
    const r = await p.evaluate(async ([src, way]) => { const t = eval('(' + src + ')')(), out = [[t.mode, t.first]]; if (way === 'chip taken away') { t.l.canvas().getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(); __specks.state().canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(); await new Promise(f => setTimeout(f, 300)); out.push([t.l.mode(), t.see()]); } t.l.free();
      const s = __specks.state(), d = s.canvas.getContext('2d'); let lit = -1; if (d) { const a = d.getImageData(0, 0, s.canvas.width, s.canvas.height).data; lit = 0; for (let i = 3; i < a.length; i += 4) if (a[i] > 60) lit++; } return { out, mode: s.mode, lit, n: document.querySelectorAll('#box canvas').length }; }, [liveTest.toString(), way]);
    ok(`live (${way})`, r.out.every(x => x[1] === want) && r.out[r.out.length - 1][0] === (way === 'chip' ? 'chip' : 'plain'), JSON.stringify(r.out)); ok(`effect (${way})`, r.n === 1 && (way === 'chip' ? r.mode === 'chip' : r.mode === 'plain' && r.lit > 200), JSON.stringify(r));
    if (way === 'no chip') for (const k of ['fire', 'snow', 'dust', 'morph']) { await p.goto(`${url}?show=${k}`); await p.waitForTimeout(200); if (OUT) { fs.mkdirSync(OUT, { recursive: true }); await (await p.$('#box')).screenshot({ path: path.join(OUT, `plain-${k}.png`) }); } }
    ok(`no errors (${way})`, !errs.length, errs.join(' | ')); await c.close(); }

  { const { p, c } = await open({ reducedMotion: 'reduce' }); const d = () => p.evaluate(() => Specks.stats.draws); const a = await d(); await p.waitForTimeout(400); const z = await d(); ok('Reduce Motion: one still picture', a > 0 && a === z, `${a} then ${z}`);
    await p.click('#still'); await p.waitForTimeout(300); const m = await d(); ok('Let it move starts it', m > z + 2, `${z} then ${m}`);
    await p.evaluate(() => { const s = document.createElement('div'); s.style.height = '4000px'; document.body.append(s); scrollTo(0, 3000); }); await p.waitForTimeout(250); const q = await d(); await p.waitForTimeout(400); ok('nothing drawn out of sight', await d() === q, `${await d() - q} frames`);
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300); ok('starts again when back in sight', await d() > q); 
    const gone = await p.evaluate(async () => { document.getElementById('box').remove(); await new Promise(f => setTimeout(f, 300)); return [Specks.stats.made, Specks.stats.freed]; }); ok('cleans up if its box is removed', gone[0] === gone[1], gone.join()); await c.close(); }

  for (const [name, viewport] of [['iPad', { width: 820, height: 1180 }], ['iPad sideways', { width: 1180, height: 820 }], ['phone', { width: 390, height: 844 }]]) { const { p, errs, c } = await open({ viewport });
    for (const k of await p.$$eval('#pick button', a => a.map(e => e.dataset.k))) { await p.click(`#pick [data-k=${k}]`); if (k === 'morph') { await p.click('#stops button >> nth=2'); await p.waitForTimeout(2200); ok(`${name}: morph arrives`, await p.evaluate(() => __specks.state().t === 2 && !__specks.state().running)); } else await p.waitForTimeout(150);
      const r = await p.evaluate(() => ({ wide: document.documentElement.scrollWidth > innerWidth, small: [...document.querySelectorAll('button,input')].filter(e => e.offsetParent && e.getBoundingClientRect().height < 44).length })); ok(`${name} ${k}: fits, buttons big enough`, !r.wide && !r.small, JSON.stringify(r));
      if (OUT && name === 'iPad') { fs.mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: path.join(OUT, `${k}.png`) }); } }
    ok(`${name}: no errors`, !errs.length, errs.join(' | ')); await c.close(); }
  await b.close(); srv.close(); console.log(`Specks checks: ${good} passed, ${bad} failed.`); process.exit(bad ? 1 : 0);
})();
