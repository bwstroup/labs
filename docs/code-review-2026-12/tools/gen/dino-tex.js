// GPU texture create/delete balance while browsing the showroom.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.addInitScript(() => { window.__tex = { c: 0, d: 0 }; for (const C of [WebGLRenderingContext, window.WebGL2RenderingContext].filter(Boolean)) { const c = C.prototype.createTexture, d = C.prototype.deleteTexture; C.prototype.createTexture = function () { __tex.c++; return c.apply(this, arguments); }; C.prototype.deleteTexture = function () { __tex.d++; return d.apply(this, arguments); }; } });
  await p.goto('http://localhost:8766/dino-instr.html', { waitUntil: 'load' });
  await p.waitForFunction(() => window.__d && __d.cur === 'home', null, { timeout: 300000, polling: 500 });
  const before = await p.evaluate(() => ({ ...__tex }));
  await p.evaluate(async () => { const { go, SH, loadShow, ANIMALS } = __d; go('show', { list: ANIMALS.map(a => a.key), i: 0, back: 'home' }); for (let i = 0; i < 30; i++) { SH.i++; loadShow(); await new Promise(r => setTimeout(r, 150)); } go('home'); });
  const after = await p.evaluate(() => ({ ...__tex, live: Object.keys(__d.MODELS).length }));
  console.log('boot (cached run? no, fresh profile = first run) textures', JSON.stringify(before), 'after browsing 30 animals', JSON.stringify(after));
  await b.close();
})();
