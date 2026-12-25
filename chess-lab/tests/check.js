/* Chess Lab checks. Run: node chess-lab/tests/check.js   (SHOTS=folder saves pictures)
   1. Contrast: every light and dark pair, both piece colors, and the marks, on plain stone and with the grain.
   2. The grain never moves a color by more than 11 of 255 steps (star flecks excepted).
   3. Every kind of lesson step is played by tapping, on every board, from White's side and from Black's.
   4. Saved stars survive choosing a board, "Reset all progress" leaves the board alone, damaged saves fall back to Marble Hall.
   5. Taps on the frame do nothing; taps on the edges of corner squares find the right square, in both frames.
   6. Layout at iPad, iPad mini and phone sizes: no sideways scrolling, new buttons at least 44 px, text at least 16 px.
   7. Timing and memory: reported, on this computer, not an iPad.
   Exit code 1 if anything fails. */
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), SHOTS = process.env.SHOTS || '';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png' };
const serve = () => new Promise(ok => { const s = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1', () => ok(s)); });
let fails = 0, passes = 0;
const ok = (what, cond, detail = '') => { if (cond) passes++; else { fails++; console.log(`  FAIL ${what} ${detail}`); } };
const SIZES = [['ipad-landscape', 1180, 820], ['ipad-portrait', 820, 1180], ['ipad-mini-portrait', 744, 1133], ['phone', 390, 844]];

(async () => {
  const srv = await serve(), url = `http://127.0.0.1:${srv.address().port}/chess-lab/`;
  const browser = await chromium.launch();
  const open = async (w, h, store = {}) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: SHOTS ? 2 : 1 });
    const page = await ctx.newPage();
    await page.route(/fonts\.g/, r => r.abort());
    page.on('pageerror', e => ok('no page errors', false, e.message));
    await page.goto(url); await page.evaluate(s => { localStorage.clear(); for (const k in s) localStorage.setItem(k, s[k]); }, store); await page.reload();
    return page;
  };
  const page = await open(1180, 820);

  /* 1 and 2 */
  const c = await page.evaluate(() => {
    const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
    const lum = a => .2126 * lin(a[0]) + .7152 * lin(a[1]) + .0722 * lin(a[2]);
    const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const con = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
    const P = BOARD_PARTS, L = { ...P.light }, D = { ...P.dark }; HOUSE_BOARDS.forEach(b => { L[b.id] = b.light; D[b.id] = b.dark; });
    const bad = [], low = { pair: 99, piece: 99, mark: 99, grain: 99 }; let maxMove = 0;
    const test = (k, v, min, name) => { low[k] = Math.min(low[k], v); if (v < min) bad.push(`${k} ${name} ${v.toFixed(2)}`); };
    for (const l in L) for (const d in D) test('pair', con(rgb(L[l]), rgb(D[d])), 3, l + '/' + d);
    for (const d in D) for (const p of ['#f1e7d6', '#352d28']) test('piece', con(rgb(D[d]), rgb(p)), 3, d + p);
    for (const [n, h] of [...Object.entries(L), ...Object.entries(D)]) test('mark', Math.max(con(rgb(h), rgb(MARK_LIGHT)), con(rgb(h), rgb(MARK_DARK))), 3, n);
    // with grain: the worst 1% of pixels against each thing they must stand out from
    const F = FRAME_FULL, k = FULL_PX / (800 + 2 * F);
    const worst = (theme) => {
      const cv = paintBoard(theme, FULL_PX, false), g = cv.getContext('2d'), out = [[], []];
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
        const d = (x + y) % 2, base = rgb(d ? theme.dark : theme.light), w = Math.floor(96 * k), im = g.getImageData(Math.ceil((F + x * 100 + 2) * k), Math.ceil((F + y * 100 + 2) * k), w, w).data;
        for (let i = 0; i < im.length; i += 28) { const px = [im[i], im[i + 1], im[i + 2]]; if (theme.stone !== 'stars') maxMove = Math.max(maxMove, ...px.map((v, j) => Math.abs(v - base[j]))); out[d].push(px); }
      }
      freeCanvas(cv);
      const p1 = (arr, f) => { const v = arr.map(f).sort((a, b) => a - b); return v[Math.floor(v.length * .01)]; };
      const lt = rgb(theme.light), dk = rgb(theme.dark), n = theme.stone + ' ' + theme.dark;
      test('grain', p1(out[1], q => con(q, lt)), 2.5, 'dark/light ' + n); test('grain', p1(out[0], q => con(q, dk)), 2.5, 'light/dark ' + n);
      for (const pc of ['#f1e7d6', '#352d28']) test('grain', p1(out[1], q => con(q, rgb(pc))), 2.5, 'piece ' + pc + ' ' + n);
      for (const a of out) test('grain', p1(a, q => Math.max(con(q, rgb(MARK_LIGHT)), con(q, rgb(MARK_DARK)))), 2.5, 'mark ' + n);
    };
    HOUSE_BOARDS.forEach(worst);
    for (const stone of P.stone) for (const d in P.dark) worst({ ...HOUSE_BOARDS[0], stone, dark: P.dark[d], light: P.light.ivory });
    return { bad, low, maxMove, pairs: Object.keys(P.light).length * Object.keys(P.dark).length };
  });
  ok('contrast', !c.bad.length, c.bad.join('; ')); ok('48 pairs', c.pairs === 48); ok('grain stays within 11 steps', c.maxMove <= 11, String(c.maxMove));
  console.log('Lowest contrast:', Object.entries(c.low).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(', '), '| most a grain pixel moves a color:', c.maxMove);

  /* 3 and 5 */
  const tapSq = async (pg, sq, dx = .5, dy = .5) => {
    const p = await pg.evaluate(([sq, dx, dy]) => { const b = V.board, r = b.top.getBoundingClientRect(), u = r.width / (800 + 2 * b.frame), [x, y] = sqXY(sq, b.orient); return [r.left + (b.frame + (x + dx) * 100) * u, r.top + (b.frame + (y + dy) * 100) * u]; }, [sq, dx, dy]);
    await pg.mouse.click(...p);
  };
  const kinds = await page.evaluate(() => { const m = {}; lessons.forEach(l => l.tries.forEach((t, i) => { const side = t.type === 'line' ? t.side : new Chess(t.fen).turn(); m[t.type + '-' + side] = m[t.type + '-' + side] || [l.id, i]; })); return m; });
  let played = 0;
  const boards = await page.evaluate(() => HOUSE_BOARDS.map(b => b.id));
  await Promise.all(boards.map(async id => { // one browser tab per board, side by side
    const page = await open(1180, 820); await page.click(`[data-board=${id}]`);
    for (const [kind, [lesson, i]] of Object.entries(kinds)) {
      await page.evaluate(([l, i]) => { openLesson(l); V.step = V.steps.indexOf('try' + i); renderStep(); }, [lesson, i]);
      let done = false;
      for (let n = 0; n < 60 && !done; n++) {
        await page.waitForFunction(() => !V.busy, null, { timeout: 20000 });
        const next = await page.evaluate(() => {
          if (V.solved) return 'done'; const t = V.t, g = V.g;
          if (t.type === 'squares') return [t.targets.find(q => !V.found.includes(q))];
          let san;
          if (t.type === 'move') san = t.answers[0]; else if (t.type === 'line') san = t.line[V.li].san;
          else if (t.type === 'mate' || (t.type === 'mate2' && V.phase === 2)) san = mates(g)[0]; else if (t.type === 'mate2') san = t.solutions[0];
          else if (t.type === 'stopmate') san = g.moves().find(m => { g.move(m); const b = mates(g).length; g.undo(); return !b; });
          else if (t.type === 'avoid') san = g.moves().find(m => !t.bad.map(norm).includes(norm(m)));
          else if (t.type === 'kpk') { const m = bestKpkMove(g, t.goal); return [m.from, m.to]; }
          else { if (V.used >= 2) return 'done'; const m = mates(g)[0] ? g.moves({ verbose: true }).find(x => x.san === mates(g)[0]) : g.moves({ verbose: true }).find(x => { g.move(x); const b = g.in_stalemate() || g.moves({ verbose: true }).some(y => y.captured); g.undo(); return !b; }); return [m.from, m.to]; }
          const m = g.move(san); g.undo(); return [m.from, m.to];
        });
        if (next === 'done') { done = true; break; }
        for (const sq of next) await tapSq(page, sq);
      }
      const misses = await page.evaluate(() => V.misses);
      ok(`${id}: ${kind} plays through`, done && misses === 0, `${lesson} try ${i} misses ${misses}`); played++;
    }
    await page.context().close();
  }));
  console.log(`Played ${played} lesson steps by tapping: ${Object.keys(kinds).join(', ')} on ${boards.length} boards`);

  for (const [w, h, frame] of [[1180, 820, 60], [390, 844, 14]]) {
    const pg = await open(w, h);
    await pg.evaluate(() => { openLesson('s1'); V.step = V.steps.indexOf('try0'); renderStep(); window.hits = []; V.board.onSquare = q => hits.push(q); });
    ok(`frame at ${w}`, await pg.evaluate(() => V.board.frame) === frame);
    for (const orient of ['w', 'b']) {
      await pg.evaluate(o => V.board.draw({ ...V.board.opts, orient: o }), orient);
      const lowLeft = orient === 'w' ? 'a1' : 'h8', topRight = orient === 'w' ? 'h8' : 'a1';
      await tapSq(pg, lowLeft, .04, .96); await tapSq(pg, topRight, .96, .04);
      await tapSq(pg, lowLeft, -.08, .5); await tapSq(pg, lowLeft, .5, 1.08); await tapSq(pg, topRight, 1.08, .5); await tapSq(pg, topRight, .5, -.08);
      const hits = await pg.evaluate(() => hits.splice(0)); ok(`edge taps ${w} ${orient}`, hits.join() === `${lowLeft},${topRight}`, hits.join());
    }
    await pg.context().close();
  }

  /* 4 */
  const old = JSON.stringify({ lessons: { s1: { stars: 3, real: true }, s2: { stars: 2, real: false } } });
  const pg = await open(1180, 820, { 'chesslab.v1': old });
  await pg.click('[data-board=egypt]');
  const read = () => pg.evaluate(() => [localStorage.getItem('chesslab.v1'), (() => { try { return JSON.parse(localStorage.getItem('chesslab.boards.v1')).active; } catch (e) { return null; } })(), activeTheme().id]);
  ok('stars untouched by a board choice', (await read())[0] === old);
  await pg.reload(); let r = await read(); ok('stars and board after reload', r[0] === old && r[1] === 'egypt' && r[2] === 'egypt');
  ok('stars shown', await pg.locator('.lesson-btn.done').count() === 2);
  await pg.click('.grownups summary'); await pg.click('#reset'); await pg.click('#reset');
  r = await read(); ok('reset clears stars, keeps board', r[0] === '{"lessons":{}}' && r[1] === 'egypt', r.join());
  for (const bad of ['{{{', 'null', '[]', '5', '{"active":"nope"}', '{"active":{"a":1}}']) {
    await pg.evaluate(b => localStorage.setItem('chesslab.boards.v1', b), bad); await pg.reload();
    ok('damaged save ' + bad, (await read())[2] === 'marble' && await pg.locator('.lesson-btn').count() === 38);
  }
  ok('damaged theme becomes marble', await pg.evaluate(() => [null, {}, { ...HOUSE_BOARDS[1], dark: 'red' }, { ...HOUSE_BOARDS[1], stone: 'x' }, { ...HOUSE_BOARDS[1], emblem: '0' }].every(t => cleanTheme(t).id === 'marble')));
  await pg.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('full'); }; }); await pg.click('[data-board=map]');
  ok('says so when saving fails', /couldn't save/.test(await pg.textContent('#board-msg')));
  await pg.context().close();

  /* 6 and pictures */
  for (const [name, w, h] of SIZES) {
    const q = await open(w, h);
    const a = await q.evaluate(() => { const b = [...document.querySelectorAll('.board-pick')]; return { wide: document.documentElement.scrollWidth > innerWidth, small: b.some(e => e.offsetHeight < 44 || e.offsetWidth < 44), tiny: b.some(e => [...e.querySelectorAll('span')].some(s => parseFloat(getComputedStyle(s).fontSize) < 16)) }; });
    ok(`home ${name}`, !a.wide && !a.small && !a.tiny, JSON.stringify(a));
    if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await q.screenshot({ path: path.join(SHOTS, `${name}-home.png`) }); }
    for (const id of boards) {
      await q.evaluate(id => {
        BOARDS.active = id; openLesson('s1'); V.step = V.steps.indexOf('try0'); renderStep();
        const g = new Chess('r1bqk2r/pppp1Qpp/2n2n2/2b1p3/2B1P3/3P4/PPP2PPP/RNB1K1NR b KQkq - 0 4');
        V.board.draw({ game: g, orient: 'w', locked: true, last: { from: 'h5', to: 'f7' }, sel: 'c6', hint: 'f6', marks: ['g5', 'h4', 'f7'], found: ['a5', 'b5'], targets: [{ to: 'e6' }, { to: 'd6' }, { to: 'e4', captured: 'p' }], arrows: [['c4', 'f7']] });
      }, id);
      ok(`lesson ${name} ${id}`, await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (SHOTS) await q.locator('#board').screenshot({ path: path.join(SHOTS, `${name}-${id}.png`) });
    }
    if (SHOTS) await q.screenshot({ path: path.join(SHOTS, `${name}-lesson.png`) });
    // turning the iPad (or narrowing the window) swaps the frame without a reload
    await q.setViewportSize({ width: w < 500 ? 820 : 390, height: 844 }); await q.waitForTimeout(150);
    ok(`frame swaps on resize ${name}`, await q.evaluate(() => V.board.frame === (innerWidth < 500 ? 14 : 60) && document.querySelectorAll('#board canvas').length === 1));
    await q.context().close();
  }

  /* 7 */
  const t = await page.evaluate(() => {
    const out = { open: 0 };
    for (const b of HOUSE_BOARDS) { BOARDS.active = b.id; for (const m of [fullCache, grainCache]) { m.forEach(c => { c.remove(); freeCanvas(c); }); m.clear(); } const a = performance.now(); openLesson('s1'); V.board.el.querySelector('canvas').getContext('2d').getImageData(0, 0, 1, 1); out.open = Math.max(out.open, performance.now() - a); }
    for (let i = 0; i < 10; i++) for (const b of HOUSE_BOARDS) { BOARDS.active = b.id; showHome(); openLesson('s1'); }
    out.full = fullCache.size; out.small = smallCache.size; out.grain = grainCache.size; return out;
  });
  ok('at most two full-size pictures kept', t.full <= 2 && t.small <= 12 && t.grain <= 2, JSON.stringify(t));
  console.log(`Slowest first opening of a lesson: ${t.open.toFixed(0)} ms on this computer. Pictures kept after 60 visits: ${t.full} full, ${t.small} small, ${t.grain} grain.`);
  await browser.close(); srv.close();
  console.log(fails ? `${fails} failed, ${passes} passed` : `All ${passes} checks passed`); process.exit(fails ? 1 : 0);
})();
