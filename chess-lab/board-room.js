/* The Board Room: a wall of boards, a large look at one, and five steps for designing one.
   Every change to his board is saved as he makes it, so leaving at any point loses nothing.
   Uses the page's helpers ($, app, esc, Board, BOARDS, saveBoards) and board-art.js. */
let ROOM = null;      // the board being designed: { b, step, isNew, undo, mirror, squint, view }
let roomNote = '';    // said once, on the next screen
const CANT_SAVE = "This iPad couldn't save that. The change will be gone when Chess Lab closes.";
const SAMPLE_GAME = 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 5';
const STEPS = [['Squares', 'Pick your squares'], ['Stone', 'Pick your stone'], ['Frame', 'Pick your frame'], ['Emblem', 'Draw your emblem'], ['Name', 'Name your board']];

function roomScreen(html) {
  V = null; leaveGame();
  freePictures(app);
  app.innerHTML = html;
  const note = $('#room-note'); if (note) { note.textContent = roomNote; roomNote = ''; }
  window.scrollTo(0, 0);
}
const roomTop = (backId, back, title) => `<div class="lesson-top"><button class="btn small" id="${backId}">← ${esc(back)}</button><h1>${esc(title)}</h1></div><p class="room-note" id="room-note" role="status"></p>`;
const plate = t => `<span class="plate"><b>${esc(t.name)}</b>${esc(t.look)}${t.id === activeTheme().id ? '<span class="in-use">In use</span>' : ''}</span>`;
function hangPicture(el, t) { const c = smallPicture(t); c.className = 'pic'; c.setAttribute('aria-hidden', 'true'); el.prepend(c); }

/* ---------- The wall ---------- */
function showRoom() {
  ROOM = null;
  const full = BOARDS.boards.length >= BOARD_LIMIT, hung = t => `<button class="hung" data-board="${t.id}">${plate(t)}</button>`;
  roomScreen(`${roomTop('to-home', 'Lessons', 'The Board Room')}
    <h2 class="wall-title">Your boards</h2>
    <div class="wall"><button class="hung" id="new-board" ${full ? 'disabled' : ''}><span class="pic new" aria-hidden="true">+</span><span class="plate"><b>New board</b>${full ? `The wall holds ${BOARD_LIMIT}. Remove one to make another.` : `Starts as a copy of ${esc(activeTheme().name)}`}</span></button>${BOARDS.boards.map(ownTheme).map(hung).join('')}</div>
    <h2 class="wall-title">House boards</h2>
    <div class="wall">${HOUSE_BOARDS.map(hung).join('')}</div>`);
  $('#to-home').addEventListener('click', showHome);
  $('#new-board').addEventListener('click', newBoard);
  const themes = allThemes();
  app.querySelectorAll('[data-board]').forEach(el => {
    hangPicture(el, themes.find(t => t.id === el.dataset.board));
    el.addEventListener('click', () => showBoard(el.dataset.board));
  });
}

/* ---------- One board, large ---------- */
function showBoard(id) {
  const t = allThemes().find(x => x.id === id);
  if (!t) return showRoom();
  roomScreen(`${roomTop('to-room', 'Boards', t.name)}
    <div class="stage room"><div class="board-col"><div class="board-holder"><div id="board"></div></div></div>
      <div class="panel">${plate(t)}
        <div class="actions"><button class="btn primary" id="play">Play on this board</button></div>
        <div><h3>Pieces</h3><div class="sets">${Object.entries(PIECE_SETS).map(([key, x]) => `<button class="swatch" data-set="${key}" aria-pressed="${key === setFor(id)}">${setSample(key, t)}<span class="name">${esc(x.name)}</span>${x.own ? '<span class="mine">You drew this</span>' : ''}${x.board === id && x.name !== 'Classic' ? '<span class="made">Made for this board</span>' : ''}</button>`).join('')}</div></div>
        <div class="actions"><button class="btn" id="letters"></button><button class="btn" id="draw-own">Draw your own pieces</button></div>
        <p class="sub">Letters put K, Q, B, N, R or P beside each piece. N is the knight, because K is taken.</p>
        ${t.own ? '<div class="actions"><button class="btn" id="change">Change this board</button><button class="btn" id="remove">Remove this board</button><span id="remove-msg" role="status"></span></div>' : ''}
      </div></div>`);
  const view = new Board($('#board'), null, { theme: t, live: true });
  drawSample(view);
  const refreshLetters = lettersSwitch($('#letters'), view);
  app.querySelectorAll('[data-set]').forEach(x => x.addEventListener('click', () => {
    chooseSet(id, x.dataset.set);
    $('#room-note').textContent = saveBoards() ? '' : CANT_SAVE;
    app.querySelectorAll('[data-set]').forEach(y => y.setAttribute('aria-pressed', y === x));
    view.setPieces(x.dataset.set); refreshLetters();
  }));
  $('#to-room').addEventListener('click', showRoom);
  $('#play').addEventListener('click', () => playOn(id));
  $('#draw-own').addEventListener('click', showPieceWork);
  if (!t.own) return;
  $('#change').addEventListener('click', () => { ROOM = { b: repair(BOARDS.boards.find(b => b.id === id)), step: 0, isNew: false, undo: [], mirror: true }; showDesigner(); });
  let armed = 0;
  $('#remove').addEventListener('click', () => {
    const msg = $('#remove-msg');
    if (Date.now() - armed < 4000) {
      BOARDS.boards = BOARDS.boards.filter(b => b.id !== id);
      if (BOARDS.active === id) BOARDS.active = HOUSE_BOARDS[0].id;
      if (!saveBoards()) roomNote = CANT_SAVE;
      showRoom(); return;
    }
    armed = Date.now(); msg.textContent = 'Tap again to remove it for good.';
    setTimeout(() => { if (msg.isConnected) msg.textContent = ''; }, 4000);
  });
}
/* The Letters button, here and under the board in a lesson. It belongs to the set, so each new set starts with letters on. */
function lettersSwitch(btn, board) {
  const show = () => { const on = lettersOn(board.set); btn.textContent = `Letters: ${on ? 'on' : 'off'}`; btn.setAttribute('aria-pressed', on); };
  btn.addEventListener('click', () => {
    setLetters(board.set, !lettersOn(board.set));
    const note = $('#room-note'), saved = saveBoards(); if (note) note.textContent = saved ? '' : CANT_SAVE;
    show(); board.draw(board.opts);
  });
  show();
  return show;
}
const drawSample = board => board.draw({ game: new Chess(SAMPLE_GAME), orient: 'w', locked: true });
function playOn(id) {
  BOARDS.active = id;
  if (saveBoards()) return showHome();
  roomNote = CANT_SAVE; showRoom();
}

/* ---------- Designing ---------- */
function autoName(except) {
  const used = new Set(BOARDS.boards.filter(b => b !== except).map(b => b.name));
  let n = 1; while (used.has('Board ' + n)) n++;
  return 'Board ' + n;
}
/* Any choice that can't be read is swapped for Marble Hall's, so a damaged board can still be changed. */
function repair(b) {
  const base = { ...HOUSE_BOARDS[0].copy, emblem: HOUSE_BOARDS[0].emblem };
  for (const part of ['light', 'dark', 'frame', 'metal']) if (!Object.keys(BOARD_PARTS[part]).includes(b[part])) b[part] = base[part];
  if (!BOARD_PARTS.stone.includes(b.stone)) b.stone = base.stone;
  if (!/^[0-9a-f]{16}$/i.test(b.emblem)) b.emblem = base.emblem;
  return b;
}
const isAutoName = n => /^Board \d+$/.test(n);
function newBoard() {
  if (BOARDS.boards.length >= BOARD_LIMIT) return;
  const t = activeTheme(), from = t.own ? BOARDS.boards.find(b => b.id === t.id) : { ...t.copy, emblem: t.emblem };
  const d = new Date(), pad = n => String(n).padStart(2, '0');
  const b = { id: 'b' + (Math.max(0, ...BOARDS.boards.map(x => +x.id.slice(1))) + 1), name: autoName() };
  for (const k of ['light', 'dark', 'stone', 'frame', 'metal', 'emblem']) b[k] = from[k];
  b.set = setFor(t.id);
  b.made = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  ROOM = { b: repair(b), step: 0, isNew: true, undo: [], mirror: true };
  showDesigner();
}
/* A new board joins the wall with its first change, so opening and leaving hangs nothing. */
function keepBoard() {
  if (ROOM.isNew) { BOARDS.boards.push(ROOM.b); ROOM.isNew = false; }
  $('#room-note').textContent = saveBoards() ? '' : CANT_SAVE;
}
function setPart(changes) { Object.assign(ROOM.b, changes); keepBoard(); refreshPreview(); }
function refreshPreview() { ROOM.view.setTheme(ownTheme(ROOM.b)); }

function showDesigner() {
  roomScreen(`${roomTop('to-room', 'Boards', 'The Board Room')}
    <div class="stage room"><div class="board-col"><div class="board-holder"><div id="board"></div></div></div><div class="panel" id="panel"></div></div>`);
  $('#to-room').addEventListener('click', showRoom);
  ROOM.view = new Board($('#board'), null, { theme: ownTheme(ROOM.b), live: true, set: isSet(ROOM.b.set) ? ROOM.b.set : 'Classic' });
  drawSample(ROOM.view);
  showDesignStep(0);
}
function swatches(part, list, chip) {
  return `<div class="swatches">${list.map(n => `<button class="swatch" data-part="${part}" data-pick="${n}" aria-pressed="${ROOM.b[part] === n}">${chip(n)}<span class="name">${cap(n)}</span></button>`).join('')}</div>`;
}
const colorChip = part => n => `<span class="chip" style="background:${BOARD_PARTS[part][n]}"></span>`;
function showDesignStep(i) {
  const b = ROOM.b, P = $('#panel'), last = i === STEPS.length - 1;
  ROOM.step = i; setSquint(false);
  const color = part => swatches(part, Object.keys(BOARD_PARTS[part]), colorChip(part));
  const surprise = '<button class="btn" id="surprise">Surprise me</button>';
  const body = [
    () => `<div><h3>Light squares</h3>${color('light')}</div><div><h3>Dark squares</h3>${color('dark')}</div>
      <p class="sub">Squint turns the board gray. If you can still tell the squares apart, the pair works.</p>
      <div class="actions"><button class="btn" id="squint" aria-pressed="false">Squint: off</button>${surprise}</div>`,
    () => `${swatches('stone', BOARD_PARTS.stone, () => '')}<p class="sub">The samples are drawn stronger than the real thing. Check the board.</p><div class="actions">${surprise}</div>`,
    () => `<div><h3>Frame</h3>${color('frame')}</div><div><h3>Metal trim</h3>${color('metal')}</div><div class="actions">${surprise}</div>`,
    () => `<p class="sub">Tap squares to fill or clear them. It goes on all four corners.</p>
      <div class="emblem" id="emblem" style="--e-frame:${ownTheme(b).frame};--e-trim:${ownTheme(b).trim};--e-line:${ownTheme(b).trim}66">${Array.from({ length: 64 }, (_, n) => `<button data-cell="${n}" aria-label="Row ${(n >> 3) + 1}, column ${(n & 7) + 1}"></button>`).join('')}</div>
      <div class="actions"><button class="btn" id="mirror"></button><button class="btn" id="undo">Undo</button><button class="btn" id="clear">Clear</button></div>
      <details class="wheat"><summary>18,446,744,073,709,551,616 emblems are possible.</summary><p>An old story puts one grain of wheat on the first square of a chessboard, two on the next, then four, doubling every time. That number is all the grains on the board, plus one.</p></details>`,
    () => `<label class="sub" for="board-name">Up to ${NAME_LIMIT} letters. Leave it empty and it will be ${esc(isAutoName(b.name) ? b.name : autoName(b))}.</label>
      <input class="name-in" id="board-name" type="text" maxlength="${NAME_LIMIT}" autocomplete="off" autocapitalize="words" enterkeyhint="done" value="${isAutoName(b.name) ? '' : esc(b.name)}">
      <div class="actions">${suggestNames(b).map(n => `<button class="btn" data-name="${esc(n)}">${esc(n)}</button>`).join('')}</div>`
  ][i]();
  freePictures(P);
  P.innerHTML = `<div class="tabs">${STEPS.map((s, n) => `<button data-step="${n}" ${n === i ? 'aria-current="step"' : ''}>${s[0]}</button>`).join('')}</div>
    <h2 id="step-title" tabindex="-1">${i + 1}. ${STEPS[i][1]}</h2>${body}
    <div class="actions">${i ? '<button class="btn" id="step-back">Back</button>' : ''}${last ? '<button class="btn primary" id="play">Play on this board</button><button class="btn" id="hang">Hang it on the wall</button>' : `<button class="btn primary" id="step-next">Next: ${STEPS[i + 1][0].toLowerCase()}</button>`}</div>`;
  const go = n => { showDesignStep(n); $('#step-title').focus({ preventScroll: true }); };
  P.querySelectorAll('[data-step]').forEach(x => x.addEventListener('click', () => go(+x.dataset.step)));
  if (i) $('#step-back').addEventListener('click', () => go(i - 1));
  if (!last) $('#step-next').addEventListener('click', () => go(i + 1));
  P.querySelectorAll('[data-pick]').forEach(x => {
    if (x.dataset.part === 'stone') x.prepend(stoneSample(ownTheme(b), x.dataset.pick));
    x.addEventListener('click', () => {
      setPart({ [x.dataset.part]: x.dataset.pick });
      P.querySelectorAll(`[data-part=${x.dataset.part}]`).forEach(y => y.setAttribute('aria-pressed', y === x));
    });
  });
  if ($('#surprise')) $('#surprise').addEventListener('click', () => { setPart(surprisePick(b)); showDesignStep(i); $('#surprise').focus({ preventScroll: true }); });
  if ($('#squint')) $('#squint').addEventListener('click', () => setSquint(!ROOM.squint));
  if (i === 3) emblemStep();
  if (last) nameStep();
}
function setSquint(on) {
  ROOM.squint = on; $('#board').classList.toggle('squint', on);
  const x = $('#squint'); if (x) { x.textContent = `Squint: ${on ? 'on' : 'off'}`; x.setAttribute('aria-pressed', on); x.classList.toggle('primary', on); }
}
/* Squares, stone, frame and trim only: never the emblem or the name. Every one is different from what he has. */
function surprisePick(b) {
  const out = {};
  for (const part of ['light', 'dark', 'stone', 'frame', 'metal']) {
    const list = (Array.isArray(BOARD_PARTS[part]) ? BOARD_PARTS[part] : Object.keys(BOARD_PARTS[part])).filter(n => n !== b[part]);
    out[part] = list[Math.floor(Math.random() * list.length)];
  }
  return out;
}

/* ---------- Emblem ---------- */
const emblemBits = hex => hex.replace(/../g, h => parseInt(h, 16).toString(2).padStart(8, '0')).split('').map(Number);
const emblemHex = bits => Array.from({ length: 8 }, (_, r) => parseInt(bits.slice(r * 8, r * 8 + 8).join(''), 2).toString(16).padStart(2, '0')).join('');
function emblemStep() {
  const cells = [...$('#emblem').children];
  const show = () => {
    const bits = emblemBits(ROOM.b.emblem);
    cells.forEach((c, n) => c.setAttribute('aria-pressed', !!bits[n]));
    $('#undo').disabled = !ROOM.undo.length; $('#clear').disabled = !bits.includes(1);
    $('#mirror').textContent = `Mirror: ${ROOM.mirror ? 'on' : 'off'}`; $('#mirror').setAttribute('aria-pressed', ROOM.mirror); $('#mirror').classList.toggle('primary', ROOM.mirror);
  };
  const change = hex => { ROOM.undo.push(ROOM.b.emblem); if (ROOM.undo.length > 60) ROOM.undo.shift(); setPart({ emblem: hex }); show(); };
  cells.forEach((c, n) => c.addEventListener('click', () => {
    const bits = emblemBits(ROOM.b.emblem), on = bits[n] ? 0 : 1;
    bits[n] = on; if (ROOM.mirror) bits[(n & 56) + 7 - (n & 7)] = on;
    change(emblemHex(bits));
  }));
  $('#mirror').addEventListener('click', () => { ROOM.mirror = !ROOM.mirror; show(); });
  $('#undo').addEventListener('click', () => { setPart({ emblem: ROOM.undo.pop() }); show(); });
  $('#clear').addEventListener('click', () => change('0'.repeat(16)));
  show();
}

/* ---------- Name ---------- */
const suggestNames = b => [...(PLACES[b.stone] || PLACES.plain).map(p => `${cap(b.dark)} ${p}`), ALWAYS_SUGGEST];
function nameStep() {
  const input = $('#board-name');
  const save = () => { ROOM.b.name = input.value.trim().slice(0, NAME_LIMIT) || autoName(ROOM.b); keepBoard(); };
  input.addEventListener('input', save);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });
  app.querySelectorAll('[data-name]').forEach(x => x.addEventListener('click', () => { input.value = x.dataset.name; save(); }));
  $('#play').addEventListener('click', () => { save(); playOn(ROOM.b.id); });
  $('#hang').addEventListener('click', () => { save(); showRoom(); });
}
