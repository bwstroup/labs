/* Chess Lab checks. Run: node chess-lab/tests/check.js   (SHOTS=folder saves pictures)
   1. Contrast: every light and dark pair, both piece colors, and the marks, on plain stone and with the grain.
   2. The grain never moves a color by more than 11 of 255 steps (star flecks excepted).
   3. Every kind of lesson step is played by tapping, on every board, from White's side and from Black's.
   4. Saved stars survive choosing a board, "Reset all progress" leaves the board alone, damaged saves fall back to Marble Hall.
   5. Taps on the frame do nothing; taps on the edges of corner squares find the right square, in both frames.
   6. Layout at iPad, iPad mini and phone sizes: no sideways scrolling, new buttons at least 44 px, text at least 16 px.
   7. Timing and memory: reported, on this computer, not an iPad.
   8. The Board Room: all five steps, saving, names, remove, the 24 board limit, damaged boards, memory, and layout.
   9. Piece sets: no two shapes too alike, saving, letters, damaged choices, credit. Every kind of lesson step is played with every set.
   Real games have their own checks: tests/play.js for the screens, tests/engine.js for the computer opponent.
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
  const pick = async (pg, id) => { await pg.click('#room'); await pg.click(`[data-board=${id}]`); await pg.click('#play'); };
  const page = await open(1180, 820);

  /* 8. The Board Room */
  const saved = pg => pg.evaluate(() => JSON.parse(localStorage.getItem('chesslab.boards.v1')));
  async function roomChecks() {
    const stars = JSON.stringify({ lessons: { s1: { stars: 3, real: true } } }), pg = await open(1180, 820, { 'chesslab.v1': stars });
    await pick(pg, 'stars'); await pg.click('#room');
    // opening and leaving hangs nothing
    await pg.click('#new-board'); await pg.click('#to-room'); ok('leaving untouched adds no board', (await saved(pg)).boards.length === 0);
    await pg.click('#new-board');
    ok('starts as a copy of the board in use', await pg.evaluate(() => { const a = ROOM.b, c = HOUSE_BOARDS[3]; return a.light === 'moonlight' && a.dark === 'dusk' && a.stone === 'stars' && a.emblem === c.emblem; }));
    const px = () => pg.evaluate(() => [...document.querySelector('#board canvas').getContext('2d').getImageData(240, 100, 1, 1).data].join());
    const before = await px(); await pg.click('[data-part=dark][data-pick=sea]'); ok('preview changes with a tap', before !== await px());
    ok('chosen swatch marked', await pg.getAttribute('[data-pick=sea]', 'aria-pressed') === 'true' && await pg.getAttribute('[data-pick=dusk]', 'aria-pressed') === 'false');
    await pg.click('#squint'); ok('squint grays the board', /grayscale/.test(await pg.evaluate(() => getComputedStyle($('#board')).filter)));
    await pg.click('#step-next'); ok('squint ends with the step', await pg.evaluate(() => getComputedStyle($('#board')).filter) === 'none');
    await pg.click('[data-pick=marble]'); await pg.click('[data-step="3"]');
    // emblem: mirror, undo, clear
    await pg.click('#clear'); await pg.click('[data-cell="0"]'); await pg.click('[data-cell="59"]');
    ok('mirror copies each tap', (await saved(pg)).boards[0].emblem === '8100000000000018');
    await pg.click('#mirror'); await pg.click('[data-cell="1"]'); ok('mirror off draws one side', (await saved(pg)).boards[0].emblem === 'c100000000000018');
    await pg.click('#undo'); ok('undo', (await saved(pg)).boards[0].emblem === '8100000000000018');
    await pg.click('#clear'); ok('clear', (await saved(pg)).boards[0].emblem === '0000000000000000'); await pg.click('#undo');
    await pg.click('#step-back'); await pg.click('[data-pick=copper]'); await pg.click('[data-step="3"]'); ok('undo kept when coming back', !(await pg.locator('#undo').isDisabled()));
    // surprise me leaves the emblem and name alone
    await pg.click('[data-step="4"]'); await pg.fill('#board-name', 'Moon Harbor'); await pg.click('[data-step="0"]');
    const a = (await saved(pg)).boards[0]; for (let i = 0; i < 5; i++) await pg.click('#surprise'); const b = (await saved(pg)).boards[0];
    ok('surprise me changes the look only', a.dark !== undefined && a.emblem === b.emblem && a.name === b.name && b.name === 'Moon Harbor' && ['light', 'dark', 'stone', 'frame', 'metal', 'emblem'].every(k => typeof b[k] === 'string' && !b[k].startsWith('#')), JSON.stringify(b));
    // name: escaped, 20 characters, empty becomes Board 1, suggestions
    await pg.click('[data-step="4"]'); await pg.fill('#board-name', '<img src=x>&"abcd'); await pg.click('#hang');
    ok('names are shown as typed, never run', (await pg.textContent('[data-board=b1] b')) === '<img src=x>&"abcd' && await pg.locator('.plate img').count() === 0);
    await pg.click('[data-board=b1]'); await pg.click('#change'); await pg.click('[data-step="4"]'); await pg.fill('#board-name', '   '); ok('empty name becomes Board 1', (await saved(pg)).boards[0].name === 'Board 1');
    await pg.locator('[data-name]').first().click(); const nm = (await saved(pg)).boards[0].name; ok('suggested name', nm.length > 3 && nm.length <= 20, nm);
    ok('every suggestion fits', await pg.evaluate(() => BOARD_PARTS.stone.every(s => Object.keys(BOARD_PARTS.dark).every(d => suggestNames({ stone: s, dark: d }).every(n => n.length <= NAME_LIMIT)))));
    await pg.click('#play'); ok('play puts it in use', (await saved(pg)).active === 'b1' && (await pg.textContent('.board-name')) === nm);
    await pg.reload(); ok('still there after closing', (await pg.textContent('.board-name')) === nm);
    ok('lesson uses his board', await pg.evaluate(() => { openLesson('s1'); return V.board.theme.id === 'b1' && V.board.theme.light === BOARD_PARTS.light[BOARDS.boards[0].light]; }));
    // reset keeps boards
    ok('stars intact after designing', await pg.evaluate(() => localStorage.getItem('chesslab.v1')) === stars);
    await pg.evaluate(() => showHome()); await pg.click('.grownups summary'); await pg.click('#reset'); await pg.click('#reset');
    ok('reset clears stars, keeps his board', (await saved(pg)).boards.length === 1 && await pg.evaluate(() => localStorage.getItem('chesslab.v1')) === '{"lessons":{}}');
    // remove needs two taps, and the board in use falls back to Marble Hall
    await pg.click('#room'); await pg.click('[data-board=b1]'); await pg.click('#remove'); ok('one tap removes nothing', (await saved(pg)).boards.length === 1);
    await pg.click('#remove'); const c = await saved(pg); ok('second tap removes', c.boards.length === 0 && c.active === 'marble');
    // house boards can't be changed
    await pg.click('[data-board=egypt]'); ok('house boards have no Change or Remove', await pg.locator('#change, #remove').count() === 0);
    // limit, and damaged boards
    await pg.evaluate(() => { const mk = i => ({ id: 'b' + i, name: 'Board ' + i, light: 'rose', dark: 'plum', stone: 'wood', frame: 'forest', metal: 'silver', emblem: '183c243c7edb9918', made: '2026-12-25' }); localStorage.setItem('chesslab.boards.v1', JSON.stringify({ v: 1, active: 'b9', boards: Array.from({ length: 24 }, (_, i) => mk(i + 1)) })); });
    await pg.reload(); await pg.click('#room'); ok('stops at 24 boards', await pg.locator('#new-board').isDisabled() && await pg.locator('[data-board]').count() === 30);
    await pg.evaluate(() => localStorage.setItem('chesslab.boards.v1', JSON.stringify({ v: 1, active: 'b2', boards: [null, 7, { id: 'marble' }, { id: 'b2', light: 'constructor', dark: 5, emblem: 'zz' }, { id: 'b2', name: 'twin' }, { id: 'b3', name: 'Fine', light: 'rose', dark: 'plum', stone: 'wood', frame: 'forest', metal: 'silver', emblem: '183c243c7edb9918' }] })));
    await pg.reload(); await pg.click('#room'); ok('damaged boards do no harm', await pg.locator('[data-board]').count() === 8);
    await pg.click('[data-board=b2]'); await pg.click('#change'); await pg.click('[data-part=light][data-pick=rose]'); await pg.click('[data-step="3"]'); await pg.click('[data-cell="0"]');
    ok('a damaged board can be repaired', await pg.evaluate(() => cleanTheme(ownTheme(BOARDS.boards[0])).light === BOARD_PARTS.light.rose));
    await pg.click('#to-room'); await pg.click('#new-board'); await pg.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('full'); }; }); await pg.click('[data-pick=moss]');
    ok('designer says so when saving fails', /couldn't save/.test(await pg.textContent('#room-note')));
    // ten trips: no pictures left behind, and the time for one tap
    const t = await pg.evaluate(async () => {
      let live = 0, made = 0; const mk = document.createElement; const all = [];
      document.createElement = function (n) { const e = mk.apply(document, arguments); if (n === 'canvas') all.push(e); return e; };
      const count = () => all.filter(c => c.width > 0).reduce((s, c) => s + c.width * c.height * 4, 0) / 1048576, seen = [];
      for (let i = 0; i < 10; i++) { showRoom(); showBoard('stars'); showRoom(); newBoard(); for (let k = 0; k < 5; k++) showDesignStep(k); showHome(); seen.push(count()); }
      newBoard(); let worst = 0;
      const time = f => { const a = performance.now(); f(); document.querySelector('#board canvas').getContext('2d').getImageData(0, 0, 1, 1); worst = Math.max(worst, performance.now() - a); };
      for (const st of BOARD_PARTS.stone) time(() => setPart({ stone: st })); for (let i = 0; i < 8; i++) time(() => setPart({ emblem: String(i).repeat(16) }));
      const running = document.getAnimations().length; document.createElement = mk; return { seen, worst, running };
    });
    ok('ten trips do not grow memory', t.seen[9] <= t.seen[2] + .1, t.seen.map(x => x.toFixed(1)).join()); ok('nothing animates while idle', t.running === 0);
    ok('preview within 150 ms of a tap', t.worst < 150, String(t.worst));
    console.log(`Board Room: slowest preview change ${t.worst.toFixed(0)} ms on this computer; pictures hold ${t.seen[9].toFixed(1)} MB after ten trips.`);
    await pg.context().close();
  }
  /* 9. Piece sets */
  async function pieceChecks() {
    const pg = await open(1180, 820);
    // how alike two pieces of a set are: overlap divided by combined area of the filled outlines
    const alike = await pg.evaluate(async () => {
      const N = 200, masks = {}, out = [];
      for (const set in PIECE_SETS) for (const t of PIECE_TYPES) {
        const body = pieceMarkup(set, t, 'w').replace(/url\(#g-ivory\)|#[0-9a-f]{6}/g, '#000');
        const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}" viewBox="0 0 100 100">${body}</svg>`); await im.decode();
        const c = makeCanvas(N, N), g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, N, N).data;
        masks[set + t] = Array.from({ length: N * N }, (_, i) => d[i * 4 + 3] > 127);
      }
      for (const set in PIECE_SETS) {
        let top = [0];
        PIECE_TYPES.forEach((a, i) => PIECE_TYPES.slice(i + 1).forEach(b => { let and = 0, or = 0; const x = masks[set + a], y = masks[set + b]; for (let k = 0; k < x.length; k++) { and += x[k] && y[k]; or += x[k] || y[k]; } if (and / or > top[0]) top = [and / or, a + b]; }));
        const edge = PIECE_TYPES.filter(t => masks[set + t].some((v, k) => v && (k < N || k >= N * (N - 1) || k % N === 0 || k % N === N - 1)));
        out.push([set, +top[0].toFixed(3), top[1], edge.join('')]);
      }
      return out;
    });
    alike.forEach(([set, v, pair, edge]) => { ok(`${set}: no two pieces too alike`, v <= .88, `${pair} ${v}`); ok(`${set}: pieces fit their box`, !edge, edge); });
    console.log('Closest pair in each set (limit 0.88):', alike.map(a => `${a[0]} ${a[2]} ${a[1]}`).join(', '));
    ok('seven sets of six', await pg.evaluate(() => Object.keys(PIECE_SETS).length === 7 && Object.values(PIECE_SETS).every(x => PIECE_TYPES.every(t => x.pieces[t]))));
    ok('no typed chess characters', !['index.html', 'pieces.js', 'piece-art.js', 'piece-draft.js', 'piece-work.js', 'piece-outlines.js', 'board-room.js', 'boards.js', 'play.js', 'openings.js'].some(f => /[\u2654-\u265f]/.test(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'))));
    // a v3 save with no set stays Classic, and nothing in it changes
    const mine = { id: 'b1', name: 'Mine', light: 'rose', dark: 'plum', stone: 'wood', frame: 'forest', metal: 'silver', emblem: '183c243c7edb9918', made: '2026-12-25' };
    const old = JSON.stringify({ v: 1, active: 'b1', boards: [mine] });
    await pg.evaluate(o => localStorage.setItem('chesslab.boards.v1', o), old); await pg.reload();
    const lesson = () => pg.evaluate(() => { openLesson('s1'); return [V.board.set, document.querySelectorAll('#board .letter').length, $('#letters').hidden]; });
    ok('old board keeps Classic, no letters, no switch', (await lesson()).join() === 'Classic,0,true'); ok('old save untouched', await pg.evaluate(() => localStorage.getItem('chesslab.boards.v1')) === old);
    // choosing: his own board, a house board, each remembered by itself
    await pg.evaluate(() => showHome()); await pg.click('#room'); await pg.click('[data-board=b1]');
    ok('Classic is marked', await pg.getAttribute('[data-set=Classic]', 'aria-pressed') === 'true'); await pg.click('[data-set=Works]');
    ok('preview changes', await pg.evaluate(() => $('#board use').getAttribute('href').startsWith('#P-Works-')) && await pg.locator('#board .letter').count() === 32);
    let b = await saved(pg); ok('saved in the board', b.boards[0].set === 'Works' && b.boards[0].emblem === mine.emblem);
    await pg.click('#to-room'); await pg.click('[data-board=egypt]'); ok('suggests its own set', /Made for this board/.test(await pg.textContent('[data-set=Pharaoh]')) && await pg.locator('.made').count() === 1);
    ok('suggested, not switched on', await pg.getAttribute('[data-set=Classic]', 'aria-pressed') === 'true');
    await pg.click('[data-set=Sky]'); await pg.click('#play'); await pg.reload();
    ok('house board remembers its set', /Sky pieces/.test(await pg.textContent('.your-board')) && await pg.evaluate(() => setFor('b1') === 'Works' && setFor('egypt') === 'Sky' && setFor('map') === 'Classic'));
    // letters: on the first time, off when he says so, per set, and in a lesson
    let v = await lesson(); ok('letters start on for a new set', v[0] === 'Sky' && v[1] === 32 && v[2] === false, v.join());
    ok('letters match the pieces', await pg.evaluate(() => [...document.querySelectorAll('#board .letter')].map(x => x.textContent).sort().join('') === 'BBBBKKNNNNPPPPPPPPPPPPPPPPQQRRRR'));
    await pg.click('#letters'); ok('letters off in the lesson', await pg.locator('#board .letter').count() === 0); await pg.reload();
    v = await lesson(); ok('letters stay off', v[1] === 0); ok('other new sets still start on', await pg.evaluate(() => lettersOn('Works') && !lettersOn('Classic')));
    // a new board copies the pieces too, and designing keeps them
    await pg.evaluate(() => showHome()); await pg.click('#room'); await pg.click('#new-board'); await pg.click('[data-pick=moss]'); b = await saved(pg); ok('new board copies the pieces', b.boards[1].set === 'Sky' && await pg.evaluate(() => ROOM.view.set) === 'Sky');
    await pg.click('#surprise'); ok('surprise me leaves the pieces alone', (await saved(pg)).boards[1].set === 'Sky');
    // damaged choices
    for (const bad of [{ sets: 5 }, { sets: { egypt: 'constructor' } }, { sets: [], letters: 'x' }, { boards: [{ ...mine, set: '<b>' }], active: 'b1' }]) {
      await pg.evaluate(x => localStorage.setItem('chesslab.boards.v1', JSON.stringify({ v: 1, active: 'egypt', boards: [], ...x })), bad); await pg.reload(); ok('damaged piece choice becomes Classic ' + JSON.stringify(bad).slice(0, 40), (await lesson())[0] === 'Classic');
    }
    // credit
    await pg.evaluate(() => showHome()); await pg.click('.grownups summary'); ok('credit line shown', /DejaVu Sans.*Bitstream.*Tavmjong Bah/.test(await pg.textContent('.grownups')) && (await pg.request.get(url + 'DEJAVU-LICENSE.txt')).ok());
    if (SHOTS) {
      await pg.setViewportSize({ width: 900, height: 1000 });
      await pg.evaluate(() => { const L = ['#efe3cb', '#a9764d']; freePictures(app); let y = 0, s = ''; const T = HOUSE_BOARDS; Object.keys(PIECE_SETS).forEach((set, n) => { usePieces(set); const th = T[n % 6]; ['w', 'b'].forEach((c, k) => PIECE_TYPES.forEach((t, i) => [th.light, th.dark].forEach((f, j) => { const x = i * 200 + j * 100; s += `<rect x="${x}" y="${y + k * 100}" width="100" height="100" fill="${f}"/>${pieceOn(set, c, t, x, y + k * 100)}${j ? letterOn(t, x, y + k * 100) : ''}`; }))); y += 215; }); app.innerHTML = `<svg id="all" viewBox="0 0 1200 1505" style="width:800px;display:block">${s}</svg>`; });
      await pg.locator('#all').screenshot({ path: path.join(SHOTS, 'all-sets.png') });
    }
    await pg.context().close();
  }
  async function roomLayout([name, w, h]) {
    const pg = await open(w, h);
    const look = async what => {
      await pg.waitForTimeout(80);
      const r = await pg.evaluate(() => { const vis = [...app.querySelectorAll('button, input, summary')], small = vis.filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.width < 43.5 || b.height < 43.5); }).map(e => (e.getAttribute('aria-label') || e.textContent).slice(0, 20));
        const tiny = [...app.querySelectorAll('.wall *, .panel *')].filter(e => !e.children.length && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 16).map(e => e.textContent.slice(0, 20));
        const cut = vis.filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.left < -0.5 || b.right > innerWidth + .5 || (e.querySelector('.name') || e).scrollWidth > (e.querySelector('.name') || e).clientWidth + 2); }).map(e => e.textContent.slice(0, 20)); return { wide: document.documentElement.scrollWidth > innerWidth, small, tiny, cut }; });
      ok(`${what} ${name}`, !r.wide && !r.small.length && !r.tiny.length && !r.cut.length, JSON.stringify(r));
      if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, `${name}-${what}.png`), fullPage: true }); }
    };
    await pick(pg, 'stars'); await pg.click('#room'); await pg.click('#new-board'); await pg.click('[data-pick=sea]'); await look('design1');
    await pg.click('#step-next'); await pg.click('[data-pick=marble]'); await look('design2');
    await pg.click('#step-next'); await pg.click('[data-part=metal][data-pick=copper]'); await look('design3');
    await pg.click('#step-next'); await pg.click('#clear'); for (const n of [3, 10, 11, 18, 19, 27, 33, 34, 35, 40, 43, 49, 51]) await pg.click(`[data-cell="${n}"]`); await look('design4');
    await pg.click('#step-next'); await pg.fill('#board-name', 'Rocket Harbor'); await look('design5');
    await pg.click('#hang'); await look('wall'); await pg.click('[data-board=b1]'); await pg.click('[data-set=Voyage]'); await look('one-board');
    // no text under 16 px on the home screen or on any step of any lesson (star rows are pictures)
    const tiny = await pg.evaluate(() => {
      const out = new Set(), wide = [];
      const scan = where => { app.querySelectorAll('*').forEach(e => { if (!e.closest('svg, .stars') && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 16) out.add(e.textContent.trim().slice(0, 24)); }); if (document.documentElement.scrollWidth > innerWidth) wide.push(where); };
      showHome(); document.querySelector('.grownups').open = true; scan('home');
      for (const l of lessons) { openLesson(l.id); V.steps.forEach((st, i) => { if (st === 'done') return; V.step = i; renderStep(); scan(l.id + ' ' + st); }); }
      showRoom(); showBoard('b1'); return { small: [...out], wide };
    });
    ok(`text sizes on every lesson screen ${name}`, !tiny.small.length && !tiny.wide.length, JSON.stringify(tiny));
    await pg.click('#play'); await pg.click('.next-card .btn');
    ok(`letters button in a lesson ${name}`, await pg.evaluate(() => { const b = $('#letters').getBoundingClientRect(); return b.height >= 43.5 && b.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth; }));
    if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, `${name}-lesson-letters.png`), fullPage: true });
    await pg.context().close();
  }

  /* 1 and 2 */
  const c = await page.evaluate(() => {
    const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
    const lum = a => .2126 * lin(a[0]) + .7152 * lin(a[1]) + .0722 * lin(a[2]);
    const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const con = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
    const P = BOARD_PARTS, L = { ...P.light }, D = { ...P.dark }; HOUSE_BOARDS.forEach(b => { L[b.id] = b.light; D[b.id] = b.dark; });
    const bad = [], low = { pair: 99, piece: 99, mark: 99, grain: 99, trim: 99 }; let maxMove = 0;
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
    for (const stone of P.stone) for (const l in P.light) worst({ ...HOUSE_BOARDS[0], stone, light: P.light[l], dark: P.dark.copper });
    // letters, numbers and emblem on every frame
    for (const f in P.frame) for (const m in P.metal) test('trim', con(rgb(P.frame[f]), rgb(P.metal[m])), 4.5, f + '/' + m);
    HOUSE_BOARDS.forEach(b => test('trim', con(rgb(b.frame), rgb(b.trim)), 4.5, b.id));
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
  const extra = [roomChecks(), pieceChecks(), ...SIZES.map(roomLayout)];
  const sets = await page.evaluate(() => Object.keys(PIECE_SETS));
  // one browser tab per piece set, side by side; together they also cover every board
  await Promise.all(sets.map(async (set, n) => {
    const id = boards[n % boards.length], page = await open(1180, 820);
    await page.click('#room'); await page.click(`[data-board=${id}]`); await page.click(`[data-set=${set}]`); await page.click('#play');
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
      ok(`${set} on ${id}: ${kind} uses the set`, await page.evaluate(set => { const u = [...document.querySelectorAll('#board use')]; return u.length > 0 && u.every(x => x.getAttribute('href').startsWith(`#P-${set}-`) && document.querySelector(x.getAttribute('href'))); }, set));
      ok(`${set} on ${id}: ${kind} plays through`, done && misses === 0, `${lesson} try ${i} misses ${misses}`); played++;
    }
    await page.context().close();
  }));
  console.log(`Played ${played} lesson steps by tapping: ${Object.keys(kinds).join(', ')} with ${sets.length} piece sets, on ${boards.length} boards`);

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
  await pick(pg, 'egypt');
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
  await pg.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('full'); }; }); await pick(pg, 'map');
  ok('says so when saving fails', /couldn't save/.test(await pg.textContent('#room-note')));
  await pg.context().close();

  /* 6 and pictures */
  for (const [name, w, h] of SIZES) {
    const q = await open(w, h);
    const a = await q.evaluate(() => { const b = [...document.querySelectorAll('#room')]; return { wide: document.documentElement.scrollWidth > innerWidth, small: b.some(e => e.offsetHeight < 44 || e.offsetWidth < 44), tiny: b.some(e => parseFloat(getComputedStyle(e).fontSize) < 16) }; });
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

  await Promise.all(extra);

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
