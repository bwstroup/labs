/* Code Lab web checks. Run: node code-lab/tests/check_web.js   (needs Playwright and Chromium)
   For every web lab, in a real browser and through the same sealed frame the page uses:
   the starter passes task 1 and fails every later task's test; the solution passes every test,
   every code pattern, and logs no error. */
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
global.window = {};
const { webDoc } = require(path.join(ROOT, 'tools.js'));
const { chromium } = require('playwright');
let passes = 0, fails = 0;
const ok = (name, cond) => { if (cond) passes++; else { fails++; console.log('FAIL ' + name); } };
const app = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/app.json'), 'utf8'));
const ids = Object.values(app.modules).flatMap(m => m.cards || []);
const labs = ids.map(id => JSON.parse(fs.readFileSync(path.join(ROOT, 'content/topics', id + '.json'), 'utf8'))).filter(t => t.interactive.tool === 'web');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent('<!DOCTYPE html><body></body>');
  async function run(code, tests) {
    return page.evaluate(([doc, nonce]) => new Promise(res => {
      const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts');
      const logs = []; const t = setTimeout(() => res({ tests: null, logs }), 5000);
      addEventListener('message', function h(e) {
        const m = e.data; if (!m || m.nonce !== nonce || e.source !== f.contentWindow) return;
        if (m.log !== undefined) logs.push(m.log);
        if (m.tests) { clearTimeout(t); removeEventListener('message', h); f.remove(); res({ tests: m.tests, logs }); }
      });
      f.srcdoc = doc; document.body.appendChild(f);
    }), [webDoc(code, tests, 'chk'), 'chk']);
  }
  for (const t of labs) {
    const L = t.interactive, tests = L.tasks.map(k => k.check.test);
    const s = await run(L.code, tests);
    ok(`${t.id}: starter loads`, !!s.tests);
    ok(`${t.id}: starter passes task 1`, s.tests && s.tests[0]);
    if (s.tests) s.tests.slice(1).forEach((v, i) => ok(`${t.id}: starter does not already pass task ${i + 2}`, !v));
    const r = await run(L.solution, tests);
    ok(`${t.id}: solution loads`, !!r.tests);
    if (r.tests) r.tests.forEach((v, i) => ok(`${t.id}: solution passes task ${i + 1}`, v));
    ok(`${t.id}: solution logs no error (${r.logs.join(' | ')})`, !r.logs.some(l => /^(Error|error)/.test(l)));
    L.tasks.forEach((k, i) => {
      if (k.check.code) ok(`${t.id}: solution code for task ${i + 1}`, new RegExp(k.check.code, 'm').test(L.solution));
      if (k.check.notcode) ok(`${t.id}: solution avoids the shortcut in task ${i + 1}`, !new RegExp(k.check.notcode, 'm').test(L.solution));
    });
  }
  await browser.close();
  console.log(`${labs.length} web labs: ${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
