// Isolate pedal-lab costs, and compare crowd strategies (<use> of an animated prototype vs inline copies vs canvas-free frame swap).
const { chromium } = require('playwright');
const URL = 'http://localhost:8765/energy-lab/';
const THR = +(process.argv[2] || 1);
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Performance.enable');
  if (THR > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: THR });
  await page.goto(URL, { waitUntil: 'load' });
  const metrics = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
  const out = { throttle: THR };
  async function win(label, ms = 3000) {
    const m0 = await metrics(); const f0 = await page.evaluate(() => window.__f || 0); await sleep(ms); const m1 = await metrics(); const f1 = await page.evaluate(() => window.__f || 0);
    const d = k => +(((m1[k] - m0[k]) * 1000) / (ms / 1000)).toFixed(1);
    out[label] = { msPerSec: { script: d('ScriptDuration'), style: d('RecalcStyleDuration'), layout: d('LayoutDuration'), task: d('TaskDuration') }, fps: +((f1 - f0) / (ms / 1000)).toFixed(1) };
  }
  // frame counter that does not touch the DOM
  await page.evaluate(() => { window.__f = 0; const t = () => { window.__f++; requestAnimationFrame(t); }; requestAnimationFrame(t); });
  const pedal = async (setup) => { await page.evaluate(() => { S.level = 2; go({ name: 'station', id: 'pedal' }); }); await sleep(300); await page.evaluate(setup); await sleep(2500); };
  const click = (txt) => `[...document.querySelectorAll('button')].filter(b=>b.textContent.includes(${JSON.stringify(txt)}))`;
  await pedal(() => {}); await win('L2_1rider');
  await pedal(new Function(`const p=${click('+5')}.find(b=>b.textContent==='+5'); for(let i=0;i<8;i++)p.click();`)); await win('L2_40riders_pack36uses');
  await pedal(new Function(`${click('+10,000')}[0].click();`)); await win('L2_1rider_crowd9uses');
  await pedal(new Function(`${click('Skyscraper')}[0].click();`)); await sleep(3000); await win('L2_1rider_tower_settled');

  // ---- micro-benchmark: 36 animated riders three ways, using the app's own pdRider/pdPose
  const bench = async (mode) => {
    await page.evaluate((mode) => {
      go({ name: 'home' }); main.textContent = '';
      const N = 36, host = document.createElement('div'); main.append(host);
      let svg = '<svg viewBox="0 0 360 128" width="720">';
      const nodes = [];
      if (mode === 'use') { svg += '<defs><g id="bp">' + pdRider(0, '#F2C9A0') + '</g></defs>'; for (let j = 0; j < N; j++) svg += '<use href="#bp" transform="translate(' + (j % 9) * 40 + ' ' + Math.floor(j / 9) * 32 + ') scale(.33)"/>'; }
      else if (mode === 'inline') { for (let j = 0; j < N; j++) svg += '<g class="r" transform="translate(' + (j % 9) * 40 + ' ' + Math.floor(j / 9) * 32 + ') scale(.33)">' + pdRider(0, '#F2C9A0') + '</g>'; }
      else if (mode === 'frames') { // 12 pre-posed frames in <defs>, each <use> swaps its href among them
        svg += '<defs>'; for (let f = 0; f < 12; f++) svg += '<g id="fr' + f + '">' + pdRider(0, '#F2C9A0') + '</g>'; svg += '</defs>';
        for (let j = 0; j < N; j++) svg += '<use class="u" href="#fr0" transform="translate(' + (j % 9) * 40 + ' ' + Math.floor(j / 9) * 32 + ') scale(.33)"/>'; }
      host.innerHTML = svg + '</svg>';
      const q = (g, s) => g.querySelector(s);
      const mk = (g, i) => ({ i, th: i * 1.3, wa: 0, mult: 1, e: 1, lf: q(g, '.lf'), cf: q(g, '.cf'), ln: q(g, '.ln'), cn: q(g, '.cn'), wb: q(g, '.wb'), wf: q(g, '.wf'), bd: q(g, '.bd'), ck: q(g, '.ck'), sw: q(g, '.sw') });
      if (mode === 'use') nodes.push(mk(host.querySelector('#bp'), 0));
      if (mode === 'inline') host.querySelectorAll('.r').forEach((g, i) => nodes.push(mk(g, i)));
      if (mode === 'frames') { for (let f = 0; f < 12; f++) { const nd = mk(host.querySelector('#fr' + f), 0); nd.th = f / 12 * 6.283; nd.wa = f * 30; pdPose(nd); } }
      const uses = [...host.querySelectorAll('.u')]; const cur = uses.map(() => -1);
      let last = 0;
      const loop = ts => { if (!host.isConnected) return; const dt = Math.min(.05, last ? (ts - last) / 1000 : 0); last = ts;
        if (mode === 'frames') { window.__ph = (window.__ph || 0) + dt * 0.75; uses.forEach((u, j) => { const f = Math.floor(((window.__ph + j * 0.21) % 1) * 12); if (f !== cur[j]) { cur[j] = f; u.setAttribute('href', '#fr' + f); } }); }
        else nodes.forEach(nd => { nd.th += 6.283 * 0.75 * dt; nd.wa = (nd.wa + 0.75 * 700 * dt) % 360; pdPose(nd); });
        requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }, mode);
    await sleep(500); await win('bench36_' + mode);
  };
  await bench('use'); await bench('inline'); await bench('frames');
  console.log(JSON.stringify(out, null, 1));
  await browser.close();
})();
