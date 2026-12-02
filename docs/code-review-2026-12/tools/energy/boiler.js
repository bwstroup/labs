// Does the boiler's house count lag the turbine when the feed goes DOWN, as it does going up?
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await p.goto('http://localhost:8765/energy-lab/', { waitUntil: 'load' });
  await p.evaluate(() => { S.level = 1; go({ name: 'station', id: 'boiler' }); });
  const set = v => p.evaluate(v => { const s = document.querySelector('main input[type=range]'); s.value = v; s.dispatchEvent(new Event('input')); }, v);
  const lit = () => p.evaluate(() => [...document.querySelectorAll('main .wn')].filter(w => w.getAttribute('fill') === '#FFD23F').length);
  const rot = () => p.evaluate(() => document.querySelector('main .rot').getAttribute('transform'));
  await set(4); const up = []; for (let i = 0; i < 8; i++) { up.push(await lit()); await p.waitForTimeout(500); }
  await p.waitForTimeout(4000);
  await set(1); const down = []; for (let i = 0; i < 6; i++) { down.push(await lit()); await p.waitForTimeout(300); }
  await set(0); const off = [await lit()]; const r1 = await rot(); await p.waitForTimeout(300); off.push(await lit()); const r2 = await rot();
  console.log(JSON.stringify({ upEvery500ms: up, downEvery300ms_after_feed_4to1: down, afterFeedOff: off, turbineStillTurningAfterOff: r1 !== r2 }));
  await b.close();
})();
