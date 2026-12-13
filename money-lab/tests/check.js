/* Money Lab number checks. Run: node money-lab/tests/check.js  (tools/check_numbers.js runs it too)
   Opens the app in headless Chromium and checks, with no taps:
     1. Business Problems: each level has 15+ kinds; 400 problems per kind are well formed, with a whole or
        two-decimal answer that is never negative, a hint, and a worked answer that shows the answer.
     2. Gigs: every gig, at every reputation, 200 times: the estimate, the going-rate price, the quote choices
        (one is the going rate, a too-low one below cost or half price, a too-high one the customer refuses),
        and the get-paid step all add up, and no gig pays less than nothing.
     3. LVS stock: 3,000 weekly moves with extreme settings never leave 1 w to 50 w (never negative).
   Exit code 1 if anything fails. */
const path = require('path');
const { chromium } = require('playwright');
const FILE = 'file://' + path.join(__dirname, '..', 'index.html');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(FILE);
  const out = await page.evaluate(() => {
    const fails = [], ML = window.__ml, H = ML.hw, S = ML.S();
    const bad = t => typeof t !== 'string' || !t.length || /undefined|NaN|Infinity|\[object/.test(t);
    const counts = {};
    // 1. Business Problems
    for (const lv of Object.keys(H.PROBS)) {
      counts[lv] = H.PROBS[lv].length;
      if (H.PROBS[lv].length < 15) fails.push(`${lv}: only ${H.PROBS[lv].length} kinds`);
      for (const [id, , gen] of H.PROBS[lv]) {
        for (let i = 0; i < 400; i++) {
          let p; try { p = gen(); } catch (e) { fails.push(`${lv}/${id}: threw ${e.message}`); break; }
          const where = `${lv}/${id}: ${p && p.q}`;
          if (!p || bad(p.q) || bad(p.why) || bad(p.hint)) { fails.push(`${where}: text missing or broken`); break; }
          if (p.opts) {
            if (!Array.isArray(p.opts) || p.opts.length < 2 || !Number.isInteger(p.a) || p.a < 0 || p.a >= p.opts.length || p.opts.some(bad) || new Set(p.opts).size !== p.opts.length) { fails.push(`${where}: choices ${JSON.stringify(p.opts)} a=${p.a}`); break; }
          } else {
            if (!Number.isFinite(p.a) || p.a < 0 || Math.abs(p.a * 100 - Math.round(p.a * 100)) > 1e-6) { fails.push(`${where}: answer ${p.a}`); break; }
            if (!['usd', 'c', 'cw', 'w', 'h', 'n'].includes(p.u)) { fails.push(`${where}: unit ${p.u}`); break; }
            // the worked answer must show the number
            const a = +p.a.toFixed(2), forms = [String(a), a.toFixed(2), String(Math.round(a * 100)), (a >= 1000 ? a.toLocaleString('en-US') : '')].filter(Boolean);
            if (!forms.some(f => p.why.includes(f))) { fails.push(`${where}: worked answer does not show ${a}: ${p.why}`); break; }
          }
        }
      }
    }
    // 2. Gigs
    let maxNet = 0;
    for (const g of H.HW.gigs) for (let stars = 1; stars <= 5; stars++) for (let i = 0; i < 200; i++) {
      const o = H.make(g, stars, 'Mrs. Ortiz'), w = `${g.id} at ${stars} stars`;
      if (bad(o.say) || /\{\w+\}/.test(o.say)) { fails.push(`${w}: scenario text ${o.say}`); break; }
      const est = o.est;
      if (!Number.isInteger(est.a) || est.a < 1) { fails.push(`${w}: estimate ${est.a}`); break; }
      if (o.shape === 'count' ? est.a !== o.N : est.a !== o.H) { fails.push(`${w}: estimate does not match the job`); break; }
      const fq = H.fair(o);
      const want = o.shape === 'flat' ? o.R * o.H : (o.shape === 'count' ? o.R * o.N : o.R * o.H) + o.S;
      if (fq.a !== want || !fq.why.replace(/,/g, '').includes(String(want))) { fails.push(`${w}: going-rate price ${fq.a}, want ${want}`); break; }
      const opts = H.opts(o), vals = opts.map(x => x[1]);
      if (new Set(vals).size !== vals.length || vals.some(v => !Number.isInteger(v) || v <= 0)) { fails.push(`${w}: quote options ${vals}`); break; }
      let accepted = 0;
      for (const v of vals) {
        const r = H.quote(o, v);
        if (r.ok) {
          accepted++; o.q = v;
          const sq = H.settle(o);
          if (!Number.isInteger(sq.a) || sq.a < 0 || !sq.why.replace(/,/g, '').includes(String(sq.a))) { fails.push(`${w}: get-paid step ${sq.a} ${sq.why}`); }
          if (H.net(o) < 0) fails.push(`${w}: a gig pays ${H.net(o)} cw`);
        }
      }
      if (o.shape === 'flat') {
        if (accepted !== 1 || !H.quote(o, Math.max(o.hr, o.fl)).ok) fails.push(`${w}: flat choice should accept only the bigger offer`);
      } else {
        if (!vals.includes(o.F) || !H.quote(o, o.F).ok) fails.push(`${w}: the going rate must be offered and accepted`);
        if (H.quote(o, Math.max(...vals)).ok) fails.push(`${w}: the highest price should be refused`);
        if (H.quote(o, Math.min(...vals)).ok) fails.push(`${w}: the too-low price should be explained, not accepted`);
        if (o.S && Math.min(...vals) >= o.S) fails.push(`${w}: the too-low price should lose money`);
        if ((stars >= 3) !== !!H.quote(o, vals[2]).ok) fails.push(`${w}: "a little more" should be accepted only from 3 stars`);
      }
      maxNet = Math.max(maxNet, o.shape === 'flat' ? Math.max(o.hr, o.fl) + o.tip - o.S : vals[2] + o.tip - o.S);
      if (fails.length > 30) break;
    }
    if (maxNet > 600) fails.push(`gigs: the biggest gig pays ${maxNet} cw; keep it near the stand's daily profit`);
    counts.biggestGig = maxNet + ' cw';
    // 3. LVS stock
    const st = H.state().st, keep = JSON.stringify(S.hw.st), keepP = JSON.stringify(S.params);
    for (const [drift, swing] of [[-5, 30], [5, 30], [0.3, 6]]) {
      S.params.drift = drift; S.params.swing = swing; S.params.days = 7;
      st.t = 1; st.n = 0; st.p = 5000; st.hist = []; st.sh = 1;
      let lo = Infinity, hi = 0, now = 1;
      for (let k = 0; k < 6; k++) { now += 500 * 7 * 864e5; H.tick(now); st.hist.forEach(e => { lo = Math.min(lo, e.p); hi = Math.max(hi, e.p); }); }
      if (st.n < 3000) fails.push(`stock: only ${st.n} moves`);
      if (lo < 1000 || hi > 50000) fails.push(`stock drift ${drift} swing ${swing}: price left 1 w to 50 w (${lo} to ${hi} mw)`);
    }
    S.hw.st = JSON.parse(keep); Object.assign(S.params, JSON.parse(keepP));
    return { fails, counts };
  });
  await browser.close();
  const fails = out.fails.concat(errors.map(e => 'page error: ' + e));
  fails.slice(0, 40).forEach(f => console.log('  FAIL ' + f));
  console.log(`Money Lab: problem kinds ${JSON.stringify(out.counts)}; ${fails.length ? fails.length + ' failures' : 'all number checks pass'}`);
  process.exit(fails.length ? 1 : 0);
})();
