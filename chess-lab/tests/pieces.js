/* Piece Work checks. Run: node chess-lab/tests/pieces.js   (SHOTS=folder saves pictures)
   1. All 42 ready-made pieces turn into points, pass the four checks, survive saving, and keep their shape through Mirror off and on.
   2. Drawing by finger: add, move, curve, line, dot, erase, Mirror, 60 undos, zoom with two fingers, moving the sheet.
   3. Each check fails when it should, with its sentence, and a failing set cannot be played.
   4. From start to finish: one mirrored bishop and one knight, onto the board, a whole lesson and a game move played with them.
   5. Damaged, huge and made-up saves are refused, and nothing in them runs. Layout, touch sizes and text sizes on four screens.
   Exit code 1 if anything fails. */
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), SHOTS = process.env.SHOTS || '', APP = path.basename(path.join(__dirname, '..'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png' };
let fails = 0, passes = 0;
const ok = (what, cond, detail = '') => { if (cond) passes++; else { fails++; console.log(`  FAIL ${what} ${detail}`); } };
const SIZES = [['ipad-landscape', 1180, 820], ['ipad-portrait', 820, 1180], ['ipad-mini-portrait', 744, 1133], ['phone', 390, 844]];

(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(done => srv.listen(0, done));
  const url = `http://127.0.0.1:${srv.address().port}/${APP}/`, browser = await chromium.launch();
  const open = async (w = 1180, h = 820, saved = null) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: SHOTS ? 2 : 1 }), pg = await ctx.newPage();
    await pg.route(/fonts\.g/, r => r.abort()); pg.on('pageerror', e => ok('no page errors', false, e.message + (e.stack || '').split('\n')[1]));
    await pg.goto(url); if (saved !== null) { await pg.evaluate(s => localStorage.setItem(PIECES_KEY, s), typeof saved === 'string' ? saved : JSON.stringify(saved)); await pg.reload(); }
    return pg;
  };
  const shot = async (pg, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: true }); } };
  const saved = pg => pg.evaluate(() => JSON.parse(localStorage.getItem(PIECES_KEY)));
  const spot = (pg, x, y) => pg.evaluate(([x, y]) => { const r = $('#sheet').getBoundingClientRect(); return [r.left + x / 40 * r.width, r.top + y / 40 * r.height]; }, [x, y]);
  const tap = async (pg, x, y) => { await pg.mouse.click(...await spot(pg, x, y)); };
  const drag = async (pg, a, b) => { await pg.mouse.move(...await spot(pg, ...a)); await pg.mouse.down(); await pg.mouse.move(...await spot(pg, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)); await pg.mouse.move(...await spot(pg, ...b)); await pg.mouse.up(); };
  const D = pg => pg.evaluate(() => JSON.parse(JSON.stringify(BENCH.d)));
  const bench = async (pg, set, role) => { await pg.evaluate(() => showHome()); await pg.click('#piece-work'); await pg.click(`[data-from=${set}]`); await pg.click(`[data-role=${role}]`); };

  async function shapes() {
    const pg = await open(), bad = await pg.evaluate(() => {
      const out = []; let low = 1;
      for (const n of BUILT_IN) for (const t of PIECE_TYPES) {
        const rec = { id: 'own1', name: 'x', from: n, draft: { [t]: asDraft(n, t) }, play: null }, d = rec.draft[t], is = x => cover(draftShape(x), true).bits;
        checkPiece(rec, t).filter(c => !c.ok).forEach(c => out.push(`${n} ${t}: ${c.text}`));
        if (JSON.stringify({ ...cleanDraft(JSON.parse(JSON.stringify(d))) }) !== JSON.stringify(d)) out.push(`${n} ${t}: changed by saving`);
        const like = alikeness(is(d), cover(readyShape(n, t), true).bits); low = Math.min(low, like); if (like < .85) out.push(`${n} ${t}: matches only ${like.toFixed(2)}`);
        if (d.mirror) { const back = mirrorOn(mirrorOff(d)); if (!back || !cleanDraft(back) || alikeness(is(back), is(d)) < .985) out.push(`${n} ${t}: Mirror off and on changes it`); } else { const m = mirrorOn(d); if (!m || !cleanDraft(m)) out.push(`${n} ${t}: Mirror fails`); }
        if (!cleanDraft(mirrorOff(d))) out.push(`${n} ${t}: Mirror off fails`);
      }
      for (const b in PIECE_PARTS.body) for (const k in PIECE_PARTS.neck) for (const p in PIECE_PARTS.top) for (const t of PIECE_TYPES) { const d = stackParts(t, [b, k, p]), rec = { id: 'own1', from: 'Classic', draft: { [t]: d } }; if (!cleanDraft(d)) out.push(`parts ${b} ${k} ${p} ${t} not valid`); checkPiece(rec, t).slice(0, 3).filter(c => !c.ok).forEach(c => out.push(`parts ${b} ${k} ${p} ${t}: ${c.text}`)); }
      return { out, low };
    });
    ok('ready-made pieces and parts', !bad.out.length, bad.out.slice(0, 8).join(' | ')); console.log('Least alike rebuilt piece, base included:', bad.low.toFixed(3));
    ok('opening outlines is current', await pg.evaluate(() => Object.keys(PIECE_OUTLINES).join() === BUILT_IN.join() && BUILT_IN.every(n => PIECE_TYPES.every(t => PIECE_OUTLINES[n][t]))));
    // looking around leaves nothing behind
    await pg.click('#piece-work'); await shot(pg, 'piece-work-start'); await pg.click('[data-from=Works]'); await pg.click('[data-role=n]'); await pg.click('#to-set'); await pg.click('#to-sets');
    ok('looking around saves nothing', await pg.locator('[data-own]').count() === 0 && await saved(pg) === null);
    await pg.context().close();
  }

  async function drawing() {
    const pg = await open(); await bench(pg, 'Pharaoh', 'b'); const start = await D(pg);
    ok('starts mirrored', start.mirror && await pg.getAttribute('#mirror', 'aria-pressed') === 'true');
    await tap(pg, 28, 20); let d = await D(pg); ok('tap adds a point', d.pts.length === start.pts.length + 1 && d.pts.some(p => p[0] === 28 && p[1] === 20), JSON.stringify(d.pts));
    await drag(pg, [28, 20], [31, 22]); d = await D(pg); ok('drag moves it', d.pts.some(p => p[0] === 31 && p[1] === 22) && !d.pts.some(p => p[0] === 28 && p[1] === 20));
    await drag(pg, [9, 22], [7, 24]); d = await D(pg); ok('the left side moves the right', d.pts.some(p => p[0] === 33 && p[1] === 24), JSON.stringify(d.pts));
    await drag(pg, [33, 24], [10, 24]); d = await D(pg); ok('Mirror stops at the center line', d.pts.some(p => p[0] === 20 && p[1] === 24)); await pg.click('#undo');
    ok('undo', (await D(pg)).pts.some(p => p[0] === 33)); await tap(pg, 33.6, 24.4); ok('a tap on a point changes nothing', (await D(pg)).pts.length === start.pts.length + 1);
    await pg.click('[data-tool=curve]'); const h = await pg.evaluate(() => { const i = BENCH.d.pts.findIndex(p => p[0] === 33); return HANDLE(BENCH.d)[i]; });
    await drag(pg, h, [h[0] + 3, h[1] - 2]); d = await D(pg); const c = d.pts.find(p => p[0] === 33); ok('curve bends', c.length === 4, JSON.stringify(c));
    const passes = await pg.evaluate(() => { const i = BENCH.d.pts.findIndex(p => p[0] === 33); return HANDLE(BENCH.d)[i]; }); ok('the side goes where the finger went', Math.hypot(passes[0] - h[0] - 3, passes[1] - h[1] + 2) < .8, passes.join());
    await drag(pg, passes, h); ok('pulled straight again', (await D(pg)).pts.find(p => p[0] === 33).length === 2);
    const n = (await D(pg)).lines.length; await pg.click('[data-tool=line]'); await drag(pg, [14, 28], [26, 28]); d = await D(pg); ok('line across the center', d.lines.length === n + 1 && d.lines.at(-1).join() === '20,28,26,28', JSON.stringify(d.lines.at(-1)));
    await tap(pg, 22, 30); ok('a tap draws no line', (await D(pg)).lines.length === n + 1);
    await pg.click('[data-tool=dot]'); await tap(pg, 17, 26); ok('dot, from the left', (await D(pg)).dots.at(-1).join() === '23,26'); ok('drawn on both sides', await pg.locator('#sheet circle[r="7"]').count() === 2 * d.dots.length + 2);
    await pg.click('[data-tool=erase]'); await tap(pg, 23, 26); ok('erase a dot', (await D(pg)).dots.length === d.dots.length); await tap(pg, 24.5, 28); ok('erase a line', (await D(pg)).lines.length === n); await tap(pg, 33, 24); ok('erase a point', !(await D(pg)).pts.some(p => p[0] === 33));
    await tap(pg, 2, 2); ok('says when nothing is there', /Nothing there/.test(await pg.textContent('#tool-tip')));
    for (let i = 0; i < 12; i++) { const p = (await D(pg)).pts.at(-1); await tap(pg, p[0], p[1]); } ok('never fewer than two points', (await D(pg)).pts.length === 2 && /fewest/.test(await pg.textContent('#tool-tip')));
    let u = 0; while (!await pg.locator('#undo').isDisabled() && u < 80) { await pg.click('#undo'); u++; } ok('undo goes all the way back', JSON.stringify((await D(pg)).pts) === JSON.stringify(start.pts), `${u}`);
    await pg.click('[data-tool=dot]'); for (let i = 0; i < 65; i++) await pg.evaluate(i => { const d = copyOf(BENCH.d); d.dots = [[20 + i % 10, 10 + (i / 10 | 0)]]; change(d); }, i); ok('60 undos kept', await pg.evaluate(() => BENCH.undo.length) === 60);
    // Mirror off: both sides separate
    await pg.click('#mirror'); d = await D(pg); ok('Mirror off lists both sides', !d.mirror && d.pts.some(p => p[0] < 20)); await pg.click('#mirror'); ok('and on again', (await D(pg)).mirror);
    // two fingers zoom, and never draw
    const before = JSON.stringify(await D(pg)), cdp = await pg.context().newCDPSession(pg), touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
    await pg.click('[data-tool=point]'); await touch('touchStart', [[200, 300]]); await touch('touchStart', [[200, 300], [400, 300]]); for (let i = 1; i <= 5; i++) await touch('touchMove', [[200 - i * 20, 300], [400 + i * 20, 300]]); await touch('touchEnd', [[100, 300]]); await touch('touchMove', [[150, 350]]); await touch('touchEnd', []);
    ok('two fingers zoom in', await pg.evaluate(() => BENCH.zoom) > 1.7, String(await pg.evaluate(() => BENCH.zoom))); ok('two fingers draw nothing', JSON.stringify(await D(pg)) === before);
    await pg.click('#moving'); const s0 = await pg.evaluate(() => $('#sheet-wrap').scrollTop); await touch('touchStart', [[300, 500]]); await touch('touchMove', [[300, 420]]); await touch('touchEnd', []); ok('one finger moves the sheet', await pg.evaluate(() => $('#sheet-wrap').scrollTop) >= s0 + 60 && JSON.stringify(await D(pg)) === before);
    await pg.click('[data-tool=point]'); ok('picking a tool draws again', await pg.evaluate(() => !BENCH.moving)); const p = await pg.evaluate(() => { const w = $('#sheet-wrap').getBoundingClientRect(), r = $('#sheet').getBoundingClientRect(); return [(w.left + w.width * .8 - r.left) / r.width * 40, (w.top + w.height * .5 - r.top) / r.height * 40]; });
    await tap(pg, ...p); ok('drawing lands right when zoomed', (await D(pg)).pts.some(q => q[0] === Math.round(p[0]) && q[1] === Math.round(p[1])), JSON.stringify([p, (await D(pg)).pts])); await pg.click('#zoom-out'); await pg.click('#zoom-out'); ok('all the way out', await pg.evaluate(() => BENCH.zoom) === 1);
    ok('worst change under 100 ms', await pg.evaluate(() => { let w = 0; for (let i = 0; i < 20; i++) { const d = copyOf(BENCH.d); d.pts[1] = [24 + i % 5, d.pts[1][1]]; const t = performance.now(); change(d); w = Math.max(w, performance.now() - t); } window.worst = w; return w < 100; }), String(await pg.evaluate(() => worst))); console.log('Slowest change', (await pg.evaluate(() => worst)).toFixed(0), 'ms on this computer');
    await pg.context().close();
  }

  async function checks() {
    const pg = await open(); await bench(pg, 'Classic', 'r');
    const state = (k, role = 'r', set) => pg.evaluate(([k, role, pts]) => { const rec = { id: 'own9', from: 'Classic', draft: { [role]: { mirror: true, pts, lines: [], dots: [], why: '' } } }; const c = checkPiece(rec, role).find(x => x.k === k); return `${c.ok} ${c.text}`; }, [k, role, set]);
    const says = async (what, role, pts, k, re) => { const t = await state(k, role, pts); ok(what, re.test(t), t); };
    await says('past the edge', 'r', [[20, 7], [40, 7], [26, 32]], 'fits', /^false Part/); await says('a curve past the edge', 'r', [[20, 7], [38, 7], [26, 32, 52, 20]], 'fits', /^false/);
    await says('floating', 'r', [[20, 7], [27, 7], [26, 28]], 'stands', /^false It is floating/); await says('taller than the king', 'r', [[20, 1], [27, 1], [26, 32]], 'order', /^false It is taller than the king/);
    await says('shorter than the pawn', 'r', [[20, 14], [27, 14], [26, 32]], 'order', /^false It is not taller than the pawn/); await says('tall pawn', 'p', [[20, 5], [24, 5], [26, 32]], 'order', /^false The pawn has to be the shortest/);
    await says('short king', 'k', [[20, 12], [24, 12], [26, 32]], 'order', /^false The \w+ is taller than this king/);
    ok('copying a neighbor is caught', await pg.evaluate(() => { const rec = { from: 'Classic', draft: { b: asDraft('Classic', 'p') } }; rec.draft.b.pts[0] = [20, 9]; return checkPiece(rec, 'b')[3]; }).then(c => !c.ok && /pawn/.test(c.text)));
    // a failing piece is saved but cannot be played
    await pg.click('#start-from'); await shot(pg, 'start-from'); ok('every piece is offered', await pg.locator('[data-start]').count() === 42); await pg.click('[data-start="0"][data-r=q]'); ok('shows the trouble', /too much like the queen/.test(await pg.textContent('.checks .no'))); await shot(pg, 'bench-trouble');
    await pg.click('#done'); ok('Play waits', await pg.locator('#play-set').isDisabled() && /Rook:.*queen/.test(await pg.textContent('.after-six'))); ok('draft kept', !!(await saved(pg)).sets[0].draft.r && (await saved(pg)).sets[0].play === null);
    await pg.click('[data-role=r]'); await pg.click('#start-from'); await pg.click('[data-start="5"][data-r=r]'); await pg.click('#done'); ok('Play is ready', !await pg.locator('#play-set').isDisabled());
    await pg.context().close();
  }

  async function wholeWay() {
    const pg = await open(); await bench(pg, 'Classic', 'b');
    // level 1: parts, then a change by hand
    await pg.click('[data-part=Flame]'); await pg.click('[data-part=Vase]'); let d = await D(pg); ok('parts stack', d.mirror && d.parts.join() === 'Vase,Collar,Flame'); await shot(pg, 'bench-parts');
    await tap(pg, 24, 30); ok('drawn by hand after that', !(await D(pg)).parts);
    // the dial
    for (const [l, re] of [[2, /squares tall/], [3, /About \d+ squares/], [4, /× 5 = [\d.]+ mm/], [5, /Total/]]) { await pg.click(`[data-level="${l}"]`); ok(`level ${l} hides its answer`, !await pg.evaluate(() => $('.answer').open)); await pg.click('.answer summary'); ok(`level ${l} answers`, re.test(await pg.innerText('#math')), await pg.innerText('#math')); if (l === 2 || l === 5) await shot(pg, 'bench-level-' + l); }
    const sum = await pg.evaluate(() => { const r = [...document.querySelectorAll('.wood tr')].map(x => [...x.children].map(c => c.textContent.replace(',', ''))); return r.slice(1, 7).every(x => +x[1] * +x[2] === +x[3]) && r.slice(1, 7).reduce((s, x) => s + +x[3], 0) === +r[7][3]; }); ok('the wood adds up', sum);
    ok('area is right', await pg.evaluate(() => { const box = { mirror: true, pts: [[20, 12], [26, 12], [26, 32]], lines: [], dots: [] }; const s = sizeOf(box); return squaresIn(draftShape(box), true) === 60 && s.tall === 10 && s.wide === 6; }));
    await pg.fill('#why', 'It is a <b>candle</b>.'); await pg.click('#done'); ok('ready', !await pg.locator('#play-set').isDisabled()); await pg.click('[data-role=n]');
    ok('knight starts without Mirror', !(await D(pg)).mirror); await drag(pg, [17, 5], [15, 4]); await drag(pg, [17, 9], [16, 9]); ok('ear moved', (await D(pg)).pts.some(p => p[0] === 15 && p[1] === 4)); await shot(pg, 'bench-knight');
    ok('knight passes', await pg.locator('.checks .no').count() === 0, await pg.textContent('#checks')); await pg.click('#done');
    await pg.fill('#set-name', '<img src=x>Candle'); await shot(pg, 'six'); await pg.click('#play-set');
    ok('home names his pieces', /<img src=x>Candle pieces/.test(await pg.textContent('.your-board')) && await pg.locator('.your-board img').count() === 0); await pg.reload();
    const s = await saved(pg); ok('saved', s.sets.length === 1 && s.sets[0].draft.b.why === 'It is a <b>candle</b>.' && Object.keys(s.sets[0].play).sort().join() === 'b,n' && s.next === 2);
    // a whole lesson and a move in a game, with them
    ok('lesson uses his pieces', await pg.evaluate(() => { openLesson('s1'); return V.board.set === 'own1' && document.querySelectorAll('#board use[href^="#P-own1-"]').length === 32 && !!document.getElementById('P-own1-wb').innerHTML.includes(outlinePath(PIECES.sets[0].play.b)); })); await shot(pg, 'lesson-own');
    const sq = async (...list) => { for (const q of list) { const [x, y] = await pg.evaluate(q => { const b = V ? V.board : G.board, r = b.top.getBoundingClientRect(), all = 800 + 2 * b.frame, [x, y] = sqXY(q, b.orient); return [r.left + (b.frame + x * 100 + 50) / all * r.width, r.top + (b.frame + y * 100 + 50) / all * r.height]; }, q); await pg.mouse.click(x, y); } };
    await pg.click('#go'); while (!await pg.locator('#fwd').isDisabled()) await pg.click('#fwd'); await pg.click('#go');
    for (const t of await pg.evaluate(() => V.L.tries)) { await pg.waitForFunction(() => !V.busy); await sq(...(t.type === 'squares' ? t.targets : await pg.evaluate(san => { const m = V.g.move(san); V.g.undo(); return [m.from, m.to]; }, t.answers[0]))); await pg.click('#next', { timeout: 9000 }); }
    await pg.click('#did'); ok('a whole lesson finished with his pieces', await pg.evaluate(() => V.steps[V.step] === 'done' && lessonStars('s1') === 3));
    await pg.evaluate(() => showHome()); await pg.click('#play-game'); await pg.click('[data-choose=kind][data-value=two]'); await pg.click('#start'); await sq('g1', 'f3', 'b8', 'c6'); ok('a game played with his pieces', await pg.evaluate(() => G.chess.history().join() === 'Nf3,Nc6' && G.board.set === 'own1' && document.querySelectorAll('#board use[href="#P-own1-wn"]').length === 2)); await shot(pg, 'game-own');
    await pg.evaluate(() => showHome()); await pg.click('#room'); await pg.click('[data-board=stars]'); ok('offered on other boards', /You drew this/.test(await pg.textContent('[data-set=own1]')) && await pg.locator('.name img').count() === 0); await shot(pg, 'board-room-own');
    await pg.click('[data-set=own1]'); ok('chosen there too', await pg.evaluate(() => setFor('stars') === 'own1')); await pg.click('#draw-own'); ok('and a way back to drawing', await pg.locator('[data-own=own1]').count() === 1);
    // a later change stays off the board until Play
    await pg.click('[data-own=own1]'); await pg.click('[data-role=b]'); await drag(pg, [20, 6], [20, 8]); ok('changed', JSON.stringify((await D(pg)).pts) !== JSON.stringify(s.sets[0].play.b.pts)); await pg.click('#done');
    ok('says the board has the older drawing', /changed this set/.test(await pg.textContent('.after-six'))); ok('board unchanged', await pg.evaluate(() => PIECE_SETS.own1.pieces.b === draftShape(PIECES.sets[0].play.b) && PIECES.sets[0].play.b.pts.join() !== PIECES.sets[0].draft.b.pts.join()));
    await pg.click('#play-set'); ok('Play brings the new one', await pg.evaluate(() => { openLesson('s1'); return document.getElementById('P-own1-wb').innerHTML.includes(outlinePath(PIECES.sets[0].draft.b)) && document.querySelectorAll('[id="P-own1-wb"]').length === 1; }));
    // stars reset leaves them; remove goes back to Classic
    await pg.evaluate(() => showHome()); await pg.click('.grownups summary'); await pg.click('#reset'); await pg.click('#reset'); ok('Reset leaves his pieces', (await saved(pg)).sets.length === 1);
    await pg.click('#piece-work'); await shot(pg, 'piece-work-shelf'); await pg.click('[data-own=own1]'); await pg.click('#remove'); ok('asks first', (await saved(pg)).sets.length === 1); await pg.click('#remove'); ok('removed', (await saved(pg)).sets.length === 0 && await pg.evaluate(() => setFor('marble') === 'Classic' && setFor('stars') === 'Classic' && !PIECE_SETS.own1));
    await pg.reload(); await pg.click('#piece-work'); await pg.click('[data-from=Sky]'); ok('a number is never used twice', await pg.evaluate(() => PIECES.next) === 2);
    await pg.context().close();
  }

  async function damaged() {
    const good = { mirror: true, pts: [[20, 4], [26, 12], [26, 32]], lines: [], dots: [], why: '' }, set = (id, draft, more = {}) => ({ id, name: 'A', from: 'Classic', draft, play: draft, ...more });
    const cases = { 'not JSON': '{{{', 'a list': '[]', 'null': 'null', 'sets is text': '{"sets":"x"}', 'odd sets': JSON.stringify({ sets: [null, 5, {}, { id: 'own1"><script>' }, { id: 'marble' }] }) };
    for (const k in cases) { const pg = await open(1180, 820, cases[k]); await pg.click('#piece-work'); ok(`${k}: opens empty`, await pg.locator('[data-own]').count() === 0 && await pg.locator('[data-from]').count() === 7); await pg.context().close(); }
    const bad = [{ ...good, pts: [[20, 4], [26, '12"/><script>hacked=1</script>'], [26, 32]] }, { ...good, pts: [[20, 4], [1e9, 5], [3, 3]] }, { ...good, pts: [[20, 4]] }, { ...good, pts: Array(5000).fill([22, 5]) }, { ...good, pts: [[20, 4], [26.5, 12], [26, 32]] }, { ...good, lines: [[1, 2, 3]] }, { ...good, lines: ['x'] }, { ...good, dots: [[1, NaN]] }, { ...good, dots: [{ length: 2 }] }, { pts: null }, 7, 'x', { ...good, pts: [[10, 4], [26, 12], [26, 32]] }];
    const pg = await open(1180, 820, { v: 1, next: 'x', level: 77, sets: [set('own1', { b: good, k: bad[0], zz: good }), ...bad.map((b, i) => set('own' + (i + 2), { b })), set('own1', { q: good }), set('own40', { b: { ...good, parts: ['Bell', 'constructor', 'x'], why: '<img onerror=hacked=1 src=x>'.repeat(30) } }, { from: 'constructor', name: '<script>hacked=1</script>' })] });
    ok('bad pieces dropped, good ones kept', await pg.evaluate(() => PIECES.sets.filter(s => Object.keys(s.draft).length).map(s => s.id + Object.keys(s.draft)).join()) === 'own1b,own40b', await pg.evaluate(() => PIECES.sets.filter(s => Object.keys(s.draft).length).map(s => s.id + Object.keys(s.draft)).join()));
    await pg.click('#piece-work'); await pg.click('[data-own=own40]'); await pg.click('[data-role=b]'); ok('nothing in a save runs', await pg.evaluate(() => typeof hacked === 'undefined' && !document.querySelector('#app img, #app script')) && (await D(pg)).why.length === 140 && await pg.evaluate(() => BENCH.rec.from === 'Classic' && !BENCH.d.parts && PIECES.next === 41 && PIECES.level === 1));
    await pg.context().close();
    const full = await open(1180, 820, { v: 1, next: 13, level: 1, sets: Array.from({ length: 12 }, (_, i) => set('own' + (i + 1), { b: good })) }); await full.click('#piece-work'); ok('twelve sets at most', await full.locator('[data-from]:disabled').count() === 7); await full.context().close();
    const no = await open(); await bench(no, 'Classic', 'p'); await no.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('full'); }; }); await tap(no, 27, 20); ok('says when it cannot save', /couldn't save/.test(await no.textContent('#room-note'))); await no.context().close();
  }

  async function layout() {
    for (const [name, w, h] of SIZES) {
      const pg = await open(w, h), look = async where => {
        const r = await pg.evaluate(() => { const small = [], tiny = []; for (const b of document.querySelectorAll('#app button, #app summary, #app input, #app textarea')) { const q = b.getBoundingClientRect(); if (q.width && (q.height < 43.5 || q.width < 43.5)) small.push(`${b.id || b.textContent.trim()} ${q.width.toFixed(0)}x${q.height.toFixed(0)}`); } const walk = document.createTreeWalker(app, 4); while (walk.nextNode()) { const e = walk.currentNode.parentElement; if (!walk.currentNode.data.trim() || !e.getBoundingClientRect().width) continue; const k = e.ownerSVGElement ? e.ownerSVGElement.getBoundingClientRect().width / 400 : 1, f = parseFloat(getComputedStyle(e).fontSize) * k; if (f < 15.9) tiny.push(`${walk.currentNode.data.trim()} ${f.toFixed(1)}`); } const cut = [...document.querySelectorAll('.tools button, .dial button, .name')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent); return { over: document.documentElement.scrollWidth - innerWidth, small, tiny, cut }; });
        ok(`${name} ${where}: no sideways scrolling`, r.over <= 0, String(r.over)); ok(`${name} ${where}: big enough to tap`, !r.small.length, r.small.slice(0, 5).join(', ')); ok(`${name} ${where}: text 16 px or more`, !r.tiny.length, r.tiny.slice(0, 5).join(', ')); ok(`${name} ${where}: no cut words`, !r.cut.length, r.cut.join());
      };
      await pg.click('#piece-work'); await look('shelf'); await pg.click('[data-from=Voyage]'); await look('six'); await pg.click('[data-role=q]');
      for (const l of [1, 2, 5]) { await pg.click(`[data-level="${l}"]`); if (l > 1) await pg.click('.answer summary'); await look('bench level ' + l); } await shot(pg, 'bench-' + name);
      await tap(pg, 32, 20); await pg.click('#start-from'); await look('start from'); await pg.click('#keep-mine'); await pg.click('#done'); await pg.click('#to-sets'); await look('shelf with a set'); await pg.context().close();
    }
  }
  await Promise.all([shapes(), drawing(), checks(), wholeWay(), damaged(), layout()].map(p => p.catch(e => ok('ran to the end', false, e.message.slice(0, 700)))));
  await browser.close(); srv.close();
  console.log(`${passes} checks passed, ${fails} failed.`); process.exit(fails ? 1 : 0);
})();
