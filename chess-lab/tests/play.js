/* Checks real games by tapping, in a browser. Run: node chess-lab/tests/play.js   (SHOTS=folder saves pictures)
   Sides, levels, promotion, undo, start over, resign, draws, every way a game can end, saving, damaged saves,
   a broken or slow or cheating computer, leaving in the middle, and layout. Exit code 1 if anything fails. */
const path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), SHOTS = process.env.SHOTS || '', TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png' };
let fails = 0, passes = 0; const ok = (what, cond, detail = '') => { if (cond) passes++; else { fails++; console.log(`  FAIL ${what} ${detail}`); } };
const SIZES = [['ipad-landscape', 1180, 820], ['ipad-portrait', 820, 1180], ['ipad-mini-portrait', 744, 1133], ['phone', 390, 844]];
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); fs.createReadStream(f).pipe(r); });
  await new Promise(d => srv.listen(0, d)); const url = `http://127.0.0.1:${srv.address().port}/chess-lab/`, browser = await chromium.launch();
  const open = async (w = 1180, h = 820, { games, worker, boards } = {}) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: SHOTS ? 2 : 1 }), pg = await ctx.newPage(); pg.setDefaultTimeout(8000);
    pg.asked = []; pg.on('request', r => pg.asked.push(r.url()));
    await pg.route(/fonts\.g/, r => r.abort()); if (worker !== undefined) await pg.route(/game-worker/, r => worker === null ? r.abort() : r.fulfill({ contentType: 'text/javascript', body: worker }));
    pg.on('pageerror', e => ok('no page errors', false, e.message));
    await pg.goto(url); await pg.evaluate(([g, b]) => { localStorage.clear(); if (g) localStorage.setItem('chesslab.games.v1', typeof g === 'string' ? g : JSON.stringify(g)); if (b) localStorage.setItem('chesslab.boards.v1', JSON.stringify(b)); }, [games, boards]); pg.asked.length = 0; await pg.reload();
    return pg;
  };
  const tap = async (pg, ...sqs) => { for (const sq of sqs) { const p = await pg.evaluate(sq => { const r = $('#board .b-top').getBoundingClientRect(), f = G.board.frame, a = 800 + 2 * f, [x, y] = sqXY(sq, G.board.orient); return [r.left + (f + x * 100 + 50) / a * r.width, r.top + (f + y * 100 + 50) / a * r.height]; }, sq); await pg.mouse.click(...p); } };
  const play = async (pg, line) => { for (const m of line.split(' ')) { await tap(pg, m.slice(0, 2), m.slice(2, 4)); if (m[4]) await pg.click(`[data-promo=${m[4]}]`); } };
  const saved = pg => pg.evaluate(() => JSON.parse(localStorage.getItem('chesslab.games.v1')));
  const prompt = pg => pg.textContent('#panel .prompt');
  const start = async (pg, picks) => { await pg.click('#play-game'); for (const p of picks) await pg.click(`[data-choose=${p[0]}][data-value="${p[1]}"]`); await pg.click('#start'); };
  const mine = (pg, ms = 9000) => pg.waitForFunction(() => G && !G.thinking && (G.chess.turn() === G.side || finished(G)), null, { timeout: ms });
  const two = moves => ({ v: 1, two: { level: 1, side: 'w', turnBoard: false, over: null, moves: moves ? moves.split(' ') : [] } });
  const comp = (side, level, moves, over = null) => ({ v: 1, computer: { level, side, turnBoard: false, over, moves: moves ? moves.split(' ') : [] } });
  const goOn = async pg => { await pg.click('#play-game'); await pg.click('[data-go-on]'); };

  const jobs = {
    async twoPlayers() {
      const pg = await open(); await start(pg, [['kind', 'two']]);
      ok('White to move', /White to move/.test(await prompt(pg))); await tap(pg, 'e2'); ok('legal moves shown', await pg.evaluate(() => G.sel === 'e2')); await tap(pg, 'e5'); ok('illegal tap moves nothing', await pg.evaluate(() => G.chess.history().length) === 0);
      await play(pg, 'e2e4'); ok('Black to move, said twice', /Black to move/.test(await prompt(pg)) && /Black to move/.test(await pg.textContent('#turn'))); await tap(pg, 'd2', 'd4'); ok('only the side to move can move', (await saved(pg)).two.moves.length === 1);
      ok('board stays still', await pg.evaluate(() => G.board.orient) === 'w'); await pg.click('#turn-board'); ok('board turns', await pg.evaluate(() => G.board.orient) === 'b'); await play(pg, 'e7e5'); ok('turns after each move', await pg.evaluate(() => G.board.orient) === 'w'); ok('turn switch saved', (await saved(pg)).two.turnBoard);
      await play(pg, 'f1c4 b8c6 d1h5 g8f6'); ok('move list', (await pg.textContent('#moves')).replace(/\s/g, '') === '1.e4e52.Bc4Nc63.Qh5Nf6', await pg.textContent('#moves'));
      await pg.reload(); ok('home says a game is going', /a game going/.test(await pg.textContent('#app'))); await goOn(pg); ok('game kept after closing', (await pg.evaluate(() => G.chess.history().length)) === 6);
      await pg.click('#draw'); ok('draw needs a yes', /White offers a draw. Black, do you agree/.test(await prompt(pg))); await tap(pg, 'h5', 'f7'); ok('board waits for the answer', await pg.evaluate(() => G.chess.history().length) === 6); await pg.click('#play-on'); ok('no draw', /goes on/.test(await pg.textContent('#panel')));
      await play(pg, 'h5f7'); ok('checkmate', /Checkmate. White wins/.test(await prompt(pg))); await tap(pg, 'e8', 'f7'); ok('nothing moves after the end', (await saved(pg)).two.moves.length === 7);
      await pg.click('#undo'); ok('undo after mate', /White to move/.test(await prompt(pg)));
      await pg.click('#resign'); ok('one tap does not resign', !(await saved(pg)).two.over); await pg.click('#resign'); ok('resign', /White resigned. Black wins/.test(await prompt(pg))); ok('no undo after resigning', await pg.locator('#undo').count() === 0);
      await pg.click('#again'); ok('play again', (await saved(pg)).two.moves.length === 0); await play(pg, 'e2e4'); await pg.click('#over'); ok('one tap does not start over', (await saved(pg)).two.moves.length === 1); await pg.click('#over'); ok('start over', (await saved(pg)).two.moves.length === 0);
      await play(pg, 'e2e4'); await pg.click('#draw'); await pg.click('#agree'); ok('agreed draw', /agreed to a draw/.test(await prompt(pg)));
      ok('the computer is never loaded for two players', !pg.asked.some(u => /worker|engine\//.test(u)), pg.asked.join());
    },
    async promotionAndRules() {
      const pg = await open(1180, 820, { games: two('h2h4 g7g5 h4g5 h7h6 g5h6 a7a6 h6h7 a6a5') }); await goOn(pg);
      await tap(pg, 'h7', 'g8'); ok('chooser opens', await pg.locator('[data-promo]').count() === 4 && (await saved(pg)).two.moves.length === 8); await pg.click('#no-promo'); ok('can change his mind', await pg.locator('[data-promo]').count() === 0 && (await saved(pg)).two.moves.length === 8);
      await play(pg, 'h7g8n'); ok('knight picked', await pg.evaluate(() => { const p = G.chess.get('g8'); return p.type === 'n' && p.color === 'w'; }) && (await saved(pg)).two.moves.pop() === 'h7g8n'); await pg.reload(); await goOn(pg); ok('knight kept', await pg.evaluate(() => G.chess.get('g8').type) === 'n');
      const load = async (fen, sq) => { await pg.evaluate(f => { G.chess.load(f); G.over = null; G.sel = null; G.promo = null; drawGame(); }, fen); await play(pg, sq); return prompt(pg); };
      ok('castling', await load('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', 'e1g1') && await pg.evaluate(() => G.chess.get('f1').type) === 'r'); ok('en passant', await load('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2', 'e5d6') && await pg.evaluate(() => G.chess.get('d5')) === null);
      let t = await load('7k/5Q2/8/8/8/8/8/K7 w - - 0 1', 'f7f8'); ok('check said', /Check!|Checkmate/.test(t), t); t = await load('7k/8/4Q3/8/8/8/8/K7 w - - 0 1', 'e6f7'); ok('stalemate', /Stalemate. Black has no legal move/.test(t), t); t = await load('7k/8/8/8/8/8/1p6/K7 w - - 0 1', 'a1b2'); ok('too few pieces', /not enough pieces/.test(t), t); t = await load('7k/8/8/8/8/8/R7/K7 w - - 99 80', 'a2b2'); ok('fifty moves', /Fifty moves/.test(t), t);
      await pg.evaluate(() => { newGame({ kind: 'two', level: 1, side: 'w', turnBoard: false }); }); await play(pg, 'g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8'); ok('same position three times', /three times/.test(await prompt(pg)));
    },
    async computerAllLevels() {
      const pg = await open(); await pg.click('#play-game'); ok('five levels in words', await pg.locator('[data-choose=level]').count() === 5); await pg.click('#to-home');
      for (const level of [1, 2, 3, 4, 5]) for (const side of ['w', 'b']) {
        await start(pg, [['kind', 'computer'], ['level', level], ['side', side]]); if (await pg.locator('#start').count()) await pg.click('#start');
        const t0 = Date.now(); await mine(pg); if (side === 'b') ok(`level ${level}: computer opens as White after a pause`, await pg.evaluate(() => G.chess.history().length) === 1 && Date.now() - t0 > 350);
        ok(`level ${level} ${side}: his side at the bottom`, await pg.evaluate(() => G.board.orient) === side);
        await play(pg, side === 'w' ? 'h2h4' : 'h7h5'); const locked = await pg.evaluate(() => G.thinking); await mine(pg); ok(`level ${level} ${side}: answers off the book`, locked && await pg.evaluate(() => G.chess.history().length) === (side === 'w' ? 2 : 3));
        const n = await pg.evaluate(() => G.chess.history().length); await pg.click('#undo'); ok(`level ${level} ${side}: undo returns to his turn`, await pg.evaluate(() => G.chess.turn() === G.side && !G.thinking) && await pg.evaluate(() => G.chess.history().length) === n - 2);
        await pg.click('#to-play'); await pg.click('#to-home');
      }
      ok('computer loads only when a game needs it', pg.asked.findIndex(u => /worker/.test(u)) > pg.asked.findIndex(u => /play\.js/.test(u))); ok('nothing leaves this address', pg.asked.every(u => u.startsWith(url.replace('/chess-lab/', '')) || /fonts\.g|^data:|^blob:/.test(u)));
    },
    async computerTalk() {
      const pg = await open(1180, 820, { games: comp('w', 3, 'e2e4 e7e5') }); await goOn(pg); await pg.click('#draw'); ok('too early for a draw', /before move 20/.test(await pg.textContent('#panel')));
      await pg.evaluate(() => { for (let i = 0; i < 40; i++) { const m = G.chess.moves({ verbose: true }).find(x => !x.captured && x.piece !== 'p' && !x.san.includes('#')); G.chess.move(m); if (G.chess.game_over()) { G.chess.undo(); G.chess.undo(); break; } } });
      const drawAt = fen => pg.evaluate(f => { G.over = null; G.note = null; G.chess.load(f); const h = G.chess.history; G.chess.history = () => Array(60); offerDraw(); G.chess.history = h; return [G.over && G.over.how, $('#panel').textContent]; }, fen);
      let r = await drawAt('4k3/8/8/8/8/8/3q4/R5K1 w - - 0 1'); ok('no draw when the computer is ahead', !r[0] && /more on the board/.test(r[1])); r = await drawAt('r3k3/8/8/8/8/8/8/R5K1 w - - 0 1'); ok('draw when level', r[0] === 'agreed');
      const ending = fen => pg.evaluate(f => { G.over = null; G.note = null; G.chess.load(f); G.thinking = false; drawGame(); return $('#panel .prompt').textContent; }, fen);
      ok('win said plainly', await ending('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1') === 'Checkmate. You win.'); ok('loss said plainly', await ending('7K/6q1/6k1/8/8/8/8/8 w - - 0 1') === 'Checkmate. The computer wins.' && await pg.locator('#again').isVisible());
      ok('stalemate says you', /You have no legal move and are not/.test(await ending('7K/5q2/6k1/8/8/8/8/8 w - - 0 1')));
    },
    async leavingAndReplacing() {
      const pg = await open(1180, 820, { games: comp('w', 5, 'h2h4 h7h5 a2a4 a7a5 g1f3 g8f6') }); await goOn(pg); ok('it was thinking when he left', await pg.evaluate(() => { playMove({ from: 'b1', to: 'c3' }); const t = G.thinking; $('#to-play').click(); return t; })); await pg.waitForTimeout(2500); ok('leaving stops the computer', await pg.evaluate(() => brain === null && G === null) && (await saved(pg)).computer.moves.length === 7, JSON.stringify([await pg.evaluate(() => [!brain, !G]), (await saved(pg)).computer.moves]));
      await pg.reload(); await goOn(pg); await mine(pg); ok('the computer moves when he comes back', (await saved(pg)).computer.moves.length === 8);
      await play(pg, 'd2d4'); await pg.click('#undo'); await pg.waitForTimeout(2500); ok('undo while it thinks', (await saved(pg)).computer.moves.length === 8 && await pg.evaluate(() => !G.thinking));
      await play(pg, 'd2d4'); await pg.click('#resign'); await pg.click('#resign'); await pg.waitForTimeout(1500); ok('resign while it thinks', /You resigned. The computer wins/.test(await prompt(pg)) && (await saved(pg)).computer.moves.length === 9);
      await pg.click('#again'); await play(pg, 'e2e4'); await mine(pg); await pg.click('#to-play'); await pg.click('#start'); ok('replacing needs a second tap', /replaces your game/.test(await pg.textContent('#start-msg')) && (await saved(pg)).computer.moves.length === 2); await pg.click('#start'); ok('replaced', (await saved(pg)).computer.moves.length === 0);
      await pg.click('#to-play'); await pg.click('[data-choose=kind][data-value=two]'); await pg.click('#start'); ok('two kinds of game kept apart', !!(await saved(pg)).two && !!(await saved(pg)).computer);
      await play(pg, 'e2e4'); await pg.click('#to-play'); await pg.click('#to-home'); await pg.click('.grownups summary'); await pg.click('#reset'); await pg.click('#reset'); ok('reset leaves saved games alone and says so', (await saved(pg)).two.moves.length === 1 && /never erases .* saved game/.test(await pg.textContent('.grownups')));
      ok('engine credit', /js-chess-engine 2\.4\.6.*MIT/.test(await pg.textContent('.grownups')) && (await pg.request.get(url + 'engine/LICENSE.txt')).ok());
      await pg.evaluate(() => { showPlay(); }); await pg.click('[data-go-on]'); await pg.evaluate(() => openLesson('s1')); ok('a lesson closes the game', await pg.evaluate(() => G === null)); await pg.evaluate(() => { showHome(); showPlay(); }); 
      await pg.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('full'); }; }); await pg.click('[data-go-on]'); await play(pg, 'e7e5'); ok('says when it cannot save', /couldn't save the game/.test(await pg.textContent('#room-note')));
    },
    async brokenComputer() {
      const cases = [['will not load', null], ['crashes', 'onmessage=()=>{throw new Error("x")}'], ['illegal moves', 'onmessage=e=>postMessage({id:e.data.id,done:true,from:"a1",to:"h8"})'], ['empty answers', 'onmessage=e=>postMessage({id:e.data.id,done:true})'], ['slow but has a best move', 'onmessage=e=>{postMessage({id:e.data.id,done:false,from:"g8",to:"f6"});for(;;);}'], ['silent', 'onmessage=()=>{}']];
      await Promise.all(cases.map(async ([name, worker]) => { const pg = await open(900, 700, { worker, games: comp('w', 5, '') }); await start(pg, [['kind', 'computer']]); await play(pg, 'h2h4'); const t = Date.now(); await mine(pg, 11000); const ms = Date.now() - t;
        ok(`computer ${name}: the game goes on`, await pg.evaluate(() => G.chess.history().length) === 2); if (/best/.test(name)) ok('time limit used', ms < 2600 && await pg.evaluate(() => G.chess.history()[1]) === 'Nf6', `${ms}`); await pg.context().close(); }));
    },
    async damagedSaves() {
      for (const bad of ['nonsense', '[]', '{"computer":5}', { computer: { moves: 'e2e4' } }, { computer: { moves: ['e2e5'] } }, { computer: { moves: ['e2e4<b>'] } }, { two: { moves: [null] } }, { two: { moves: Array(1300).fill('g1f3') } }]) { const pg = await open(900, 700, { games: bad }); ok('damaged save becomes no game ' + JSON.stringify(bad).slice(0, 40), !/going\./.test(await pg.textContent('#app'))); await pg.click('#play-game'); ok('and he can still start', await pg.locator('#start').isVisible() && await pg.locator('[data-go-on]').count() === 0); await pg.context().close(); }
      const pg = await open(900, 700, { games: { computer: { moves: ['e2e4'], level: 99, side: 'x', over: { how: '<b>' } } } }); await goOn(pg); ok('strange values become safe ones', await pg.evaluate(() => G.level === 1 && G.side === 'w' && G.over === null));
    },
    async layout() {
      await Promise.all(SIZES.map(async ([name, w, h]) => {
        const long = 'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8c5 c2c3 d7d6 b1d2 a7a6 c4b3 c5a7 h2h3 e8g8 e1g1 f8e8 f1e1 c8e6 d2f1 h7h6'; const pg = await open(w, h, { games: { ...comp('w', 4, long), ...two('h2h4 g7g5 h4g5 h7h6 g5h6 a7a6 h6h7 a6a5'), v: 1 }, boards: { v: 1, active: 'map', boards: [], sets: { map: 'Voyage' } } });
        const look = async screen => { const r = await pg.evaluate(() => { const vis = e => { const b = e.getBoundingClientRect(); return b.width && b.height; }; return { wide: document.documentElement.scrollWidth > innerWidth, small: [...app.querySelectorAll('button, summary')].filter(e => vis(e) && e.getBoundingClientRect().height < 43.5 && e.id !== 'reset').map(e => e.textContent.trim().slice(0, 20)), tiny: [...app.querySelectorAll('*')].filter(e => !e.closest('svg, .stars') && vis(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 16).map(e => e.textContent.slice(0, 20)), cut: [...app.querySelectorAll('button')].filter(e => vis(e) && (e.matches('.swatch') ? [...e.children] : [e]).some(x => x.scrollWidth > x.clientWidth + 1)).map(e => e.textContent.slice(0, 20)) }; });
          ok(`${screen} ${name}`, !r.wide && !r.small.length && !r.tiny.length && !r.cut.length, JSON.stringify(r)); if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, `${name}-${screen}.png`), fullPage: true }); };
        await look('home'); await pg.click('#play-game'); await look('setup'); await pg.click('[data-go-on=computer]'); await look('computer'); ok(`squares big enough ${name}`, await pg.evaluate(() => $('#board .b-top').getBoundingClientRect().width / (800 + 2 * G.board.frame) * 100) >= (w < 500 ? 42 : 44));
        await pg.click('#to-play'); await pg.click('[data-choose=kind][data-value=two]'); await pg.click('[data-go-on=two]'); await tap(pg, 'h7', 'g8'); await look('promotion'); ok(`chooser stays on the board ${name}`, await pg.evaluate(() => { const a = $('.promo').getBoundingClientRect(), b = $('#board').getBoundingClientRect(); return a.top >= b.top - 1 && a.bottom <= b.bottom + 1; })); await pg.click('[data-promo=q]'); await pg.click('#resign'); await pg.click('#resign'); await look('over');
      }));
    }
  };
  const only = process.argv.slice(2);
  await Promise.all(Object.entries(jobs).filter(([n]) => !only.length || only.includes(n)).map(([n, f]) => f().catch(e => ok(`${n} runs to the end`, false, e.message.split('\n').slice(0, 3).join(' ')))));
  await browser.close(); srv.close(); console.log(fails ? `${fails} failed, ${passes} passed` : `All ${passes} checks passed`); process.exit(fails ? 1 : 0);
})();
