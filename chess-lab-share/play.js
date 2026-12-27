/* Real games: against the computer, or two players on one iPad. chess.js decides every rule.
   The game is saved after every move under chesslab.share.games.v1: one against the computer and one for two players.
   Uses the page's helpers ($, app, esc, Board, setTurn, sideName) and board-room.js (roomScreen, roomTop, lettersSwitch). */
const GAMES_KEY = 'chesslab.share.games.v1';
const LEVELS = [null, ['First steps', 'Looks 1 move ahead'], ['Easy', 'Looks 2 moves ahead'], ['Medium', 'Looks up to 3 moves ahead'], ['Hard', 'Looks up to 5 moves ahead'], ['Hardest', 'Looks up to 7 moves ahead']];
const REPLY_AFTER = 550, TIME_LIMIT = 1800, GIVE_UP = 8000; // thousandths of a second
const DRAW_FROM_MOVE = 20;
const CANT_SAVE_GAME = "This iPad couldn't save the game. It will be gone when Chess Lab closes.";
const KINDS = ['computer', 'two'];
let G = null;       // the game on the screen: { kind, level, side, turnBoard, over, chess, board, sel, last, thinking, ask, note }
let PICK = null;    // choices on the setup screen

/* ---------- Saving ---------- */
/* Every saved value is checked and every move is replayed, so a damaged save becomes "no game". */
function readGame(kind, s) {
  if (!s || typeof s !== 'object' || !Array.isArray(s.moves) || s.moves.length > 1200) return null;
  const chess = new Chess();
  for (const m of s.moves) if (typeof m !== 'string' || !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m) || !chess.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] })) return null;
  const over = s.over && ['resign', 'agreed'].includes(s.over.how) && ['w', 'b'].includes(s.over.by) ? { how: s.over.how, by: s.over.by } : null;
  return { kind, level: LEVELS[s.level] ? s.level : 1, side: s.side === 'b' ? 'b' : 'w', turnBoard: s.turnBoard === true, over, chess };
}
const GAMES = (() => {
  let raw = {}; try { raw = plainObject(JSON.parse(localStorage.getItem(GAMES_KEY))); } catch (e) {}
  return Object.fromEntries(KINDS.map(k => [k, readGame(k, raw[k])]));
})();
const moveCode = m => m.from + m.to + (m.promotion || '');
function saveGames() {
  const out = { v: 1 };
  for (const k of KINDS) { const g = GAMES[k]; if (g) out[k] = { level: g.level, side: g.side, turnBoard: g.turnBoard, over: g.over, moves: g.chess.history({ verbose: true }).map(moveCode) }; }
  try { localStorage.setItem(GAMES_KEY, JSON.stringify(out)); return true; } catch (e) { return false; }
}
const finished = g => !!g.over || g.chess.game_over();
const going = k => (GAMES[k] && GAMES[k].chess.history().length && !finished(GAMES[k]) ? GAMES[k] : null);
const moveNumber = g => Math.floor(g.chess.history().length / 2) + 1;
const gameLine = g => `${g.kind === 'computer' ? `The computer, ${LEVELS[g.level][0]}. You are ${sideName(g.side)}` : 'Two players'}. Move ${moveNumber(g)}.`;

/* ---------- Setup ---------- */
function showPlay() {
  const last = GAMES.computer || {};
  PICK = PICK || { kind: 'computer', level: last.level || 1, side: last.side || 'w', turnBoard: !!(GAMES.two && GAMES.two.turnBoard) };
  const row = (part, items, now) => `<div class="choices">${items.map(([v, name, sub]) => `<button class="swatch" data-choose="${part}" data-value="${v}" aria-pressed="${String(v) === String(now)}"><span class="name">${name}</span>${sub ? `<span class="made">${sub}</span>` : ''}</button>`).join('')}</div>`;
  const waiting = KINDS.map(going).filter(Boolean), vs = PICK.kind === 'computer';
  roomScreen(`${roomTop('to-home', 'Lessons', 'Play a game')}
    ${waiting.map(g => `<section class="warm go-on"><div><div class="eyebrow">Your game so far</div><p>${gameLine(g)}</p></div><button class="btn primary" data-go-on="${g.kind}">Go on with this game</button></section>`).join('')}
    <div class="panel setup">
      <div><h2>Who is playing?</h2>${row('kind', [['computer', 'The computer', 'You against the iPad'], ['two', 'Two players', 'Take turns on this iPad']], PICK.kind)}</div>
      ${vs ? `<div><h2>How strong is the computer?</h2>${row('level', LEVELS.slice(1).map(([n, s], i) => [i + 1, n, s]), PICK.level)}</div>
      <div><h2>Your side</h2>${row('side', [['w', 'White', 'You move first'], ['b', 'Black', 'The computer moves first'], ['any', 'Surprise me', 'White or Black by chance']], PICK.side)}</div>`
      : `<div><h2>Turn the board after each move?</h2>${row('turnBoard', [[false, 'Keep it still', 'White stays at the bottom'], [true, 'Turn it', 'The player to move is at the bottom']], PICK.turnBoard)}</div>`}
      <div class="actions"><button class="btn primary" id="start">Start a new game</button><span id="start-msg" role="status"></span></div>
    </div>`);
  $('#to-home').addEventListener('click', () => { PICK = null; showHome(); });
  app.querySelectorAll('[data-go-on]').forEach(b => b.addEventListener('click', () => openGame(GAMES[b.dataset.goOn])));
  app.querySelectorAll('[data-choose]').forEach(b => b.addEventListener('click', () => {
    const { choose, value } = b.dataset;
    PICK[choose] = choose === 'level' ? +value : choose === 'turnBoard' ? value === 'true' : value;
    const y = scrollY; showPlay(); window.scrollTo(0, y);
    $(`[data-choose="${choose}"][data-value="${value}"]`).focus({ preventScroll: true });
  }));
  const start = () => newGame({ kind: PICK.kind, level: PICK.level, side: PICK.side === 'any' ? (Math.random() < .5 ? 'w' : 'b') : PICK.side, turnBoard: PICK.turnBoard });
  $('#start').addEventListener('click', () => { if (going(PICK.kind)) twice($('#start-msg'), 'This replaces your game so far. Tap again to start.', start); else start(); });
}
/* A button that needs a second tap within four seconds. */
function twice(msg, words, act) {
  if (Date.now() - (msg.armed || 0) < 4000) return act();
  msg.armed = Date.now(); msg.textContent = words;
  setTimeout(() => { if (msg.isConnected && Date.now() - msg.armed >= 3900) msg.textContent = ''; }, 4000);
}

/* ---------- The game screen ---------- */
function newGame({ kind, level, side, turnBoard }) {
  const g = GAMES[kind] = { kind, level, side, turnBoard, over: null, chess: new Chess() };
  if (!saveGames()) roomNote = CANT_SAVE_GAME;
  openGame(g);
}
function openGame(g) {
  PICK = null;
  roomScreen(`${roomTop('to-play', 'Play', g.kind === 'computer' ? `You and the computer` : 'Two players')}
    <div class="stage">
      <div class="board-col"><div class="board-holder"><div id="board"></div><div id="promote"></div></div>
        <div class="under-board"><div class="turn" id="turn"></div><button class="btn" id="letters" hidden></button>${g.kind === 'two' ? '<button class="btn" id="turn-board"></button>' : ''}</div></div>
      <div class="panel" id="panel"></div>
    </div>`);
  G = Object.assign(g, { sel: null, thinking: false, ask: 0, note: null, offer: null, promo: null });
  $('#to-play').addEventListener('click', () => { leaveGame(); showPlay(); });
  G.board = new Board($('#board'), tapSquare);
  if (G.board.set !== 'Classic') { $('#letters').hidden = false; lettersSwitch($('#letters'), G.board); }
  if (g.kind === 'two') $('#turn-board').addEventListener('click', () => { g.turnBoard = !g.turnBoard; keepGame(); drawGame(); });
  drawGame(); computerTurn();
}
/* Called whenever another screen opens. Stops the computer and frees its memory. */
function leaveGame() { if (G) { G.ask++; G.thinking = false; G.board = null; G = null; } closeWorker(); }
function keepGame() { const n = $('#room-note'); if (n) n.textContent = saveGames() ? '' : CANT_SAVE_GAME; else saveGames(); }
const myTurn = g => g.kind === 'two' || g.chess.turn() === g.side;
const who = (g, c) => (g.kind === 'two' ? sideName(c) : c === g.side ? 'You' : 'The computer');

function resultText(g) {
  const c = g.chess, other = x => (x === 'w' ? 'b' : 'w'), wins = x => (g.kind === 'computer' && x === g.side ? 'You win.' : `${who(g, x)} wins.`);
  if (g.over) return g.over.how === 'agreed' ? 'You agreed to a draw.' : `${who(g, g.over.by)} resigned. ${wins(other(g.over.by))}`;
  if (c.in_checkmate()) return `Checkmate. ${wins(other(c.turn()))}`;
  if (c.in_stalemate()) return `Stalemate. ${g.kind === 'computer' && c.turn() === g.side ? 'You have' : `${who(g, c.turn())} has`} no legal move and ${g.kind === 'computer' && c.turn() === g.side ? 'are' : 'is'} not in check, so it is a draw.`;
  if (c.insufficient_material()) return 'A draw. There are not enough pieces left to make checkmate.';
  if (c.in_threefold_repetition()) return 'A draw. The same position came up three times.';
  return 'A draw. Fifty moves each without a capture or a pawn move.';
}
function moveList(c) {
  const h = c.history(); let s = '';
  for (let i = 0; i < h.length; i += 2) s += `<li><span class="num">${i / 2 + 1}.</span><span${i === h.length - 1 ? ' class="now"' : ''}>${esc(h[i])}</span><span${i + 1 === h.length - 1 ? ' class="now"' : ''}>${esc(h[i + 1] || '')}</span></li>`;
  return s ? `<div><h3>Moves</h3><ol class="moves" id="moves" tabindex="0" aria-label="Moves so far">${s}</ol></div>` : '';
}
const canUndo = g => !g.over && g.chess.history().length > (g.kind === 'computer' && g.side === 'b' ? 1 : 0);

function drawGame() {
  const g = G, c = g.chess, end = finished(g), h = c.history({ verbose: true }), lastMove = h[h.length - 1];
  const orient = g.kind === 'computer' ? g.side : g.turnBoard && c.turn() === 'b' ? 'b' : 'w';
  g.board.draw({ game: c, orient, sel: g.sel, targets: g.sel ? c.moves({ square: g.sel, verbose: true }) : [], last: lastMove && { from: lastMove.from, to: lastMove.to }, locked: end || g.thinking || !!g.promo || !!g.offer });
  setTurn(c, !end);
  if (g.kind === 'two') { const b = $('#turn-board'); b.textContent = `Turn the board: ${g.turnBoard ? 'on' : 'off'}`; b.setAttribute('aria-pressed', g.turnBoard); }
  let head;
  if (end) head = resultText(g);
  else if (g.offer) head = `${sideName(g.offer)} offers a draw. ${sideName(g.offer === 'w' ? 'b' : 'w')}, do you agree?`;
  else head = `${g.kind === 'two' ? `${sideName(c.turn())} to move` : g.thinking ? 'The computer is thinking' : 'Your move'}${c.in_check() ? '. Check!' : ''}`;
  $('#panel').innerHTML = `<div class="eyebrow">${end ? 'Game over' : g.kind === 'computer' ? `${LEVELS[g.level][0]} · You are ${sideName(g.side)}` : 'Two players'}</div>
    <p class="prompt" role="status">${esc(head)}</p>
    ${g.note ? `<div class="fb hint" role="status">${esc(g.note)}</div>` : ''}
    ${g.offer ? '<div class="actions"><button class="btn primary" id="agree">Yes, a draw</button><button class="btn" id="play-on">No, play on</button></div>' : ''}
    ${end ? '<div class="actions"><button class="btn primary" id="again">Play again</button><button class="btn" id="change-game">Change the game</button></div>' : ''}
    ${moveList(c)}
    ${g.offer ? '' : `<div class="actions">${g.over ? '' : `<button class="btn" id="undo" ${canUndo(g) ? '' : 'disabled'}>Undo</button>`}${end ? '' : `<button class="btn" id="over" ${h.length ? '' : 'disabled'}>Start over</button><button class="btn" id="draw" ${h.length && !g.thinking ? '' : 'disabled'}>Offer a draw</button><button class="btn" id="resign" ${h.length ? '' : 'disabled'}>Resign</button>`}</div><p class="sub" id="game-msg" role="status"></p>`}`;
  const on = (id, f) => { const b = $(id); if (b) b.addEventListener('click', f); }, msg = $('#game-msg');
  const rematch = () => newGame({ kind: g.kind, level: g.level, side: g.side, turnBoard: g.turnBoard });
  on('#undo', undoMove); on('#draw', offerDraw);
  on('#agree', () => { const by = g.offer; g.offer = null; g.over = { how: 'agreed', by }; keepGame(); drawGame(); });
  on('#play-on', () => { g.offer = null; g.note = 'No draw. The game goes on.'; drawGame(); });
  on('#over', () => twice(msg, 'Tap Start over again to clear this game.', () => { closeWorker(); rematch(); }));
  on('#resign', () => twice(msg, 'Tap Resign again to give up this game.', () => { g.ask++; g.thinking = false; closeWorker(); g.sel = null; g.over = { how: 'resign', by: g.kind === 'two' ? c.turn() : g.side }; keepGame(); drawGame(); }));
  on('#again', rematch); on('#change-game', () => { leaveGame(); showPlay(); });
  const list = $('#moves'); if (list) list.scrollTop = list.scrollHeight;
  drawPromotion();
}

/* ---------- Moving ---------- */
function tapSquare(sq) {
  const g = G; if (!g || finished(g) || g.thinking || g.promo || g.offer || !myTurn(g)) return;
  const c = g.chess, p = c.get(sq);
  if (g.sel) {
    const mv = c.moves({ square: g.sel, verbose: true }).find(m => m.to === sq);
    if (mv) { if (mv.promotion) { g.promo = { from: mv.from, to: mv.to }; drawGame(); } else playMove({ from: mv.from, to: mv.to }); return; }
  }
  g.sel = p && p.color === c.turn() && g.sel !== sq ? sq : null;
  drawGame();
}
function playMove(m) {
  const g = G; if (!g.chess.move(m)) return false;
  g.sel = g.promo = g.note = null;
  keepGame(); drawGame(); computerTurn();
  return true;
}
/* The chooser covers the board, so nothing else can be tapped by mistake. */
function drawPromotion() {
  const g = G, box = $('#promote'); if (!g.promo) { box.innerHTML = ''; return; }
  const color = g.chess.turn();
  box.innerHTML = `<div class="promo" role="dialog" aria-label="Pick a piece for your pawn"><p>Your pawn reaches ${g.promo.to}. What does it become?</p><div class="promo-row">${['q', 'r', 'b', 'n'].map(t => `<button data-promo="${t}"><svg viewBox="0 0 100 100" aria-hidden="true">${pieceOn(g.board.set, color, t, 0, 0)}</svg>${PIECE_NAME[t][0].toUpperCase() + PIECE_NAME[t].slice(1)}</button>`).join('')}</div><button class="btn" id="no-promo">Don't move the pawn yet</button></div>`;
  box.querySelectorAll('[data-promo]').forEach(b => b.addEventListener('click', () => playMove({ ...g.promo, promotion: b.dataset.promo })));
  $('#no-promo').addEventListener('click', () => { g.promo = null; g.sel = null; drawGame(); });
  box.querySelector('[data-promo]').focus({ preventScroll: true });
}
/* Against the computer, Undo goes back to his own last turn. */
function undoMove() {
  const g = G, c = g.chess;
  g.ask++; g.thinking = false; g.sel = g.promo = g.note = null;
  c.undo(); if (g.kind === 'computer' && c.turn() !== g.side) c.undo();
  keepGame(); drawGame();
}
const WORTH = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const lead = (c, side) => c.board().flat().reduce((a, p) => a + (p ? WORTH[p.type] * (p.color === side ? 1 : -1) : 0), 0);
function offerDraw() {
  const g = G; g.sel = null;
  if (g.kind === 'two') { g.offer = g.chess.turn(); g.note = null; }
  else if (moveNumber(g) < DRAW_FROM_MOVE) g.note = `The computer says no. It never agrees before move ${DRAW_FROM_MOVE}.`;
  else if (lead(g.chess, g.side) < 0) g.note = 'The computer says no. It has more on the board than you do.';
  else { g.over = { how: 'agreed', by: g.side }; keepGame(); }
  drawGame();
}

/* ---------- The computer ---------- */
let brain = null;
function closeWorker() { if (brain) { brain.terminate(); brain = null; } }
function askWorker(fen, level, id, tell, fail) {
  try {
    if (!brain) brain = new Worker('game-worker.js');
    brain.onmessage = e => { if (e.data.id === id) tell(e.data); };
    brain.onerror = e => { e.preventDefault && e.preventDefault(); closeWorker(); fail(); };
    brain.postMessage({ id, fen, level });
  } catch (e) { closeWorker(); fail(); }
}
function computerTurn() {
  const g = G; if (!g || g.kind !== 'computer' || finished(g) || myTurn(g)) return;
  const id = ++g.ask, c = g.chess, start = Date.now(), live = () => G === g && g.ask === id;
  g.thinking = true; g.sel = null; drawGame();
  let best = null, tries = 0, settled = false;
  const legal = m => m && m.from && c.moves({ verbose: true }).some(x => x.from === m.from && x.to === m.to);
  const play = m => {
    if (settled || !live()) return; settled = true;
    setTimeout(() => { if (!live()) return; g.thinking = false; playMove(m); }, Math.max(0, REPLY_AFTER - (Date.now() - start)));
  };
  // Last resort, after two failed asks: any legal move, so a game never gets stuck.
  const anyMove = () => { const all = c.moves({ verbose: true }), m = all[Math.floor(Math.random() * all.length)]; play({ from: m.from, to: m.to, promotion: 'q' }); };
  const again = () => { if (settled || !live()) return; if (++tries > 1) return anyMove(); ask(); };
  const ask = () => askWorker(c.fen(), g.level, id, r => {
    if (settled || !live()) return;
    if (legal(r)) best = { from: r.from, to: r.to, promotion: 'q' };
    else if (r.done && !best) return again();
    if (r.done || Date.now() - start > TIME_LIMIT) { if (!r.done) closeWorker(); play(best); }
  }, again);
  const known = openingMove(c), book = known && c.moves({ verbose: true }).find(x => x.san === known);
  if (book) return play({ from: book.from, to: book.to });
  ask();
  setTimeout(() => { if (!settled && live() && best) { closeWorker(); play(best); } }, TIME_LIMIT);
  setTimeout(() => { if (!settled && live()) { closeWorker(); if (best) play(best); else anyMove(); } }, GIVE_UP);
}
