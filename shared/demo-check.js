// Headless check of shared/demo.html. Needs: python3 -m http.server 8775 in the repo root.
const { chromium } = require('playwright');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const INIT = () => {
  const R = window.__raf = { calls: {} };
  const orig = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => orig(ts => { const n = cb.name || 'anon'; R.calls[n] = (R.calls[n] || 0) + 1; cb(ts); });
};
(async () => {
  const out = {}, errors = [];
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 820, height: 1180 } });
  page.on('pageerror', e => errors.push('pageerror: ' + e));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  await page.addInitScript(INIT);
  await page.goto('http://localhost:8775/shared/demo.html', { waitUntil: 'load' });
  await sleep(2500);
  const calls = () => page.evaluate(() => window.__raf.calls.kitLoop || 0);
  const reset = () => page.evaluate(() => { window.__raf.calls = {}; });
  out.fps = await page.evaluate(() => +(window.__demo.fps || 0).toFixed(1));
  out.T = await page.evaluate(() => +window.__demo.T.toFixed(2));
  await reset(); await sleep(1000); out.kitLoopPerSec = await calls();
  const leg1 = await page.getAttribute('.ln', 'd'); await sleep(100); const leg2 = await page.getAttribute('.ln', 'd');
  out.legMoves = leg1 !== leg2 && /^M49,44L/.test(leg1);
  out.wheelTransform = await page.getAttribute('.wb', 'transform');
  // audio buttons (gesture) -> context exists and is running
  await page.click('[data-snd="chime"]'); await page.click('[data-snd="pop"]'); await page.click('[data-snd="buzz"]');
  await sleep(300);
  out.audio = await page.evaluate(() => { const c = Kit.audio.ctx(); return c ? c.state : 'none'; });
  // sound off setting -> tone returns false; persisted
  await page.click('#sound'); out.toneWhenOff = await page.evaluate(() => Kit.audio.tone(440, .1));
  out.savedSound = await page.evaluate(() => JSON.parse(localStorage.getItem('kitdemo.settings')).sound);
  await page.click('#sound');
  // toast
  await page.click('#toast'); out.toast = await page.evaluate(() => { const t = document.querySelector('.kit-toast'); return t && !t.hidden ? t.textContent : null; });
  // hold: short press does nothing, long press confirms
  const box = await page.locator('#hold').boundingBox();
  await page.mouse.move(box.x + 20, box.y + 10);
  await page.mouse.down(); await sleep(400); await page.mouse.up();
  out.resetsAfterShort = await page.evaluate(() => window.__demo.resets || 0);
  await page.mouse.down(); await sleep(1500); await page.mouse.up(); await sleep(100);
  out.resetsAfterLong = await page.evaluate(() => window.__demo.resets || 0);
  // GL tracker
  out.hasGL = await page.evaluate(() => !!window.__demo.gl);
  if (out.hasGL) {
    await page.click('#glMake'); await page.click('#glMake');
    out.glAfterMake = await page.evaluate(() => window.__demo.gl.counts().texture);
    await page.click('#glFree');
    out.glAfterDispose = await page.evaluate(() => window.__demo.gl.counts().texture);
    out.glText = await page.textContent('#glOut');
  }
  // off-screen pause: make the page tall and scroll the scene away
  await page.evaluate(() => { document.querySelector('main').style.paddingBottom = '4000px'; window.scrollTo(0, 3000); });
  await sleep(300); await reset(); await sleep(1000); out.kitLoopWhileOffscreen = await calls();
  await page.evaluate(() => window.scrollTo(0, 0)); await sleep(300); await reset(); await sleep(500); out.kitLoopAfterScrollBack = await calls();
  // remove scene: loop must stop for good
  await page.click('#remove'); await sleep(200); await reset(); await sleep(1000);
  out.kitLoopAfterRemove = await calls();
  out.afterRemove = await page.evaluate(() => ({ stopped: window.__demo.loop.stopped, live: Kit.anim.live }));
  await page.click('#add'); await sleep(500); await reset(); await sleep(500);
  out.kitLoopAfterReAdd = await calls(); out.liveAfterReAdd = await page.evaluate(() => Kit.anim.live);
  // page hidden: loop parks; visible again: resumes
  await page.evaluate(() => { window.__hid = true; Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.__hid }); document.dispatchEvent(new Event('visibilitychange')); });
  await sleep(200); await reset(); await sleep(800); out.kitLoopWhileHidden = await calls();
  await page.evaluate(() => { window.__hid = false; document.dispatchEvent(new Event('visibilitychange')); });
  await sleep(200); await reset(); await sleep(500); out.kitLoopAfterVisible = await calls();
  // 4x CPU throttle fps
  const cdp = await page.context().newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await sleep(2600); out.fpsAt4x = await page.evaluate(() => +(window.__demo.fps || 0).toFixed(1));
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  // reduced motion forced: leg stays still
  await page.evaluate(() => Kit.anim.setReduced(true)); await sleep(100);
  const r1 = await page.getAttribute('.ln', 'd'); await sleep(300); const r2 = await page.getAttribute('.ln', 'd');
  out.reducedMotionStill = r1 === r2;
  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close();
  const bad = errors.length || out.kitLoopAfterRemove !== 0 || out.afterRemove.live !== 0 || !out.legMoves || out.resetsAfterShort !== 0 || out.resetsAfterLong !== 1 || out.kitLoopWhileOffscreen !== 0 || out.fps < 30 || out.kitLoopWhileHidden !== 0 || !(out.kitLoopAfterVisible > 0);
  console.log(bad ? 'DEMO CHECK FAILED' : 'DEMO CHECK PASSED'); process.exit(bad ? 1 : 0);
})();
