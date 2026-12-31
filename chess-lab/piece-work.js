/* Piece Work: Felix draws his own chess pieces. Three screens: his sets, the six pieces of one set, and the drawing bench.
   The blueprint look, Mirror, 60-step Undo, two-finger zoom, Draw and Move, and the five-level dial follow Build Lab's Drafting Table.
   The code is Chess Lab's own copy: neither app needs the other. Drawing and checking are in piece-draft.js.
   Every change is saved as he makes it. A set reaches the board only when he taps Play, so a half-finished piece never lands in a game. */
let BENCH = null;     // the piece on the bench: { rec, role, d, fresh, undo, tool, zoom, moving, level, open }
const TOOLS = {
  point: ['Point', 'Tap to add a point. Drag a point to move it.'],
  curve: ['Curve', 'Drag a square handle to bend that side.'],
  line: ['Line', 'Drag to draw a line on top of the piece.'],
  dot: ['Dot', 'Tap to add a dot, like an eye.'],
  erase: ['Erase', 'Tap a point, line or dot to take it out.']
};
const DIAL = ['Parts', 'Count', 'Area', 'Scale', 'Wood'];
const noteSave = ok => { const n = $('#room-note'); if (n) n.textContent = ok ? '' : CANT_SAVE; };
const asDraft = (set, t) => ({ ...copyOf(PIECE_OUTLINES[set][t]), why: '' });
const pieceSvg = (markup, color, x, y) => `<ellipse cx="${x + 52}" cy="${y + 88}" rx="34" ry="6.5" fill="rgba(20,14,8,.3)"/><svg x="${x + 3}" y="${y + 3}" width="94" height="94" viewBox="0 0 100 100">${paintShape(markup, color)}</svg>`;
const tile = (x, y, dark) => { const t = activeTheme(); return `<rect x="${x}" y="${y}" width="100" height="100" fill="${dark ? t.dark : t.light}"/>`; };
/* All six in ivory over all six in ebony. The piece on the bench gets a line under it. */
const setPicture = (rec, now) => `<svg class="set-row" viewBox="0 0 600 200" aria-hidden="true">${PIECE_TYPES.map((t, i) => { const m = shapeIn(rec, t); return tile(i * 100, 0, i % 2) + tile(i * 100, 100, !(i % 2)) + pieceSvg(m, 'w', i * 100, 0) + pieceSvg(m, 'b', i * 100, 100) + (t === now ? `<rect x="${i * 100 + 3}" y="3" width="94" height="194" fill="none" stroke="${MARK_DARK}" stroke-width="6"/><rect x="${i * 100 + 3}" y="3" width="94" height="194" fill="none" stroke="${MARK_LIGHT}" stroke-width="2.5"/>` : ''); }).join('')}</svg>`;

/* ---------- His sets ---------- */
function showPieceWork() {
  ROOM = null; BENCH = null; usePieces('Classic');
  const full = PIECES.sets.length >= SET_LIMIT, t = activeTheme();
  roomScreen(`${roomTop('to-home', 'Lessons', 'Piece Work')}
    ${PIECES.sets.length ? `<h2 class="wall-title">Your sets</h2><div class="six">${PIECES.sets.map(s => `<button class="hung own-set" data-own="${s.id}">${setPicture(s)}<span class="plate"><b>${esc(s.name)}</b>${drafted(s).length} of 6 drawn by you</span></button>`).join('')}</div>` : ''}
    <h2 class="wall-title">Start a new set</h2>
    <p class="go-on">${full ? `You have ${SET_LIMIT} sets, and that is all the shelf holds. Remove one to start another.` : 'Pick a set to start from. Change as many pieces as you like. The rest stay as they are, so one new piece is enough to play.'}</p>
    <div class="sets">${BUILT_IN.map(n => `<button class="swatch" data-from="${n}" ${full ? 'disabled' : ''}>${setSample(n, t)}<span class="name">${n}</span></button>`).join('')}</div>`);
  $('#to-home').addEventListener('click', showHome);
  app.querySelectorAll('[data-own]').forEach(x => x.addEventListener('click', () => showSet(PIECES.sets.find(s => s.id === x.dataset.own))));
  app.querySelectorAll('[data-from]').forEach(x => x.addEventListener('click', () => {
    let n = 1; while (PIECES.sets.some(s => s.name === 'Set ' + n)) n++;
    showSet({ id: 'own' + PIECES.next, name: 'Set ' + n, from: x.dataset.from, draft: {}, play: null });
  }));
}
/* A new set joins the shelf with its first change, so looking around leaves nothing behind. */
function keepSet(rec) {
  if (!PIECES.sets.includes(rec)) { PIECES.sets.push(rec); PIECES.next = +rec.id.slice(3) + 1; }
  const ok = savePieces(); noteSave(ok); return ok;
}

/* ---------- The six pieces of one set ---------- */
function showSet(rec) {
  BENCH = null;
  const bad = troubles(rec), mine = drafted(rec), same = rec.play && JSON.stringify(rec.play) === JSON.stringify(rec.draft), kept = PIECES.sets.includes(rec);
  const status = t => !rec.draft[t] ? `From ${rec.from}` : bad.some(b => b[0] === t) ? '<span class="no">Not ready yet</span>' : '<span class="yes">You drew this</span>';
  roomScreen(`${roomTop('to-sets', 'Piece Work', rec.name)}
    <p class="go-on">Tap a piece to draw your own.</p>
    <div class="six">${PIECE_TYPES.map(t => { const m = shapeIn(rec, t); return `<button class="hung" data-role="${t}"><svg viewBox="0 0 200 100" aria-hidden="true">${tile(0, 0, 0)}${tile(100, 0, 1)}${pieceSvg(m, 'w', 0, 0)}${pieceSvg(m, 'b', 100, 0)}</svg><span class="plate"><b>${cap(ROLE_NAME[t])}</b>${status(t)}</span></button>`; }).join('')}</div>
    <div class="panel after-six">
      <div><label for="set-name">Name of your set</label><input class="name-in" id="set-name" type="text" maxlength="${NAME_LIMIT}" autocomplete="off" autocapitalize="words" enterkeyhint="done" value="${esc(rec.name)}"></div>
      ${bad.length ? `<div><h3>Before you can play with this set</h3><ul class="checks">${bad.map(([t, s]) => `<li class="no"><span><b>${cap(ROLE_NAME[t])}:</b> ${s}</span></li>`).join('')}</ul></div>` : ''}
      <div class="actions"><button class="btn primary" id="play-set" ${bad.length || !mine.length ? 'disabled' : ''}>Play with this set</button>${kept ? '<button class="btn" id="remove">Remove this set</button><span id="remove-msg" role="status"></span>' : ''}</div>
      <p class="sub">${!mine.length ? 'Draw one piece first.' : `Play puts it on ${esc(activeTheme().name)}, the board in use. You can pick it for any board in The Board Room.${rec.play && !same ? ' You changed this set since you last played with it. Tap Play to use the new drawing.' : ''}`}</p>
    </div>`);
  $('#to-sets').addEventListener('click', showPieceWork);
  app.querySelectorAll('[data-role]').forEach(x => x.addEventListener('click', () => showBench(rec, x.dataset.role)));
  const input = $('#set-name');
  input.addEventListener('input', () => { rec.name = input.value.trim().slice(0, NAME_LIMIT) || 'My set'; keepSet(rec); if (rec.play) PIECE_SETS[rec.id].name = rec.name; app.querySelector('h1').textContent = rec.name; });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });
  $('#play-set').addEventListener('click', () => {
    rec.play = copyOf(rec.draft); offerSet(rec); chooseSet(activeTheme().id, rec.id);
    if (keepSet(rec) && saveBoards()) return showHome();
    noteSave(false); window.scrollTo(0, 0);
  });
  let armed = 0;
  if (kept) $('#remove').addEventListener('click', () => {
    const msg = $('#remove-msg');
    if (Date.now() - armed < 4000) { PIECES.sets = PIECES.sets.filter(s => s !== rec); rec.play = null; offerSet(rec); if (!savePieces()) roomNote = CANT_SAVE; showPieceWork(); return; }
    armed = Date.now(); msg.textContent = 'Tap again to remove it for good. Boards that use it go back to Classic.';
    setTimeout(() => { if (msg.isConnected) msg.textContent = ''; }, 4000);
  });
}

/* ---------- The bench ---------- */
/* The size of one square on this iPad's board, so the preview is the real thing. */
function boardSquare() {
  const w = innerWidth, h = innerHeight, wide = (w >= 760 && w > h) || w >= 980, board = wide ? Math.min(h - 150, w * .6, 780) : Math.min(w - 32, 700);
  return Math.round(board * 100 / (800 + 2 * (board < 500 ? FRAME_THIN : FRAME_FULL)));
}
function showBench(rec, role) {
  const fresh = !rec.draft[role], start = fresh ? asDraft(rec.from, role) : rec.draft[role];
  BENCH = { rec, role, d: start, fresh, undo: [], tool: 'point', zoom: 1, moving: false, drag: null, open: false };
  if (fresh) rec.draft[role] = start; // on the bench only: saved with the first change
  roomScreen(`${roomTop('to-set', rec.name, cap(ROLE_NAME[role]))}
    <div class="stage room"><div class="board-col"><div class="board-holder"><div class="sheet-wrap" id="sheet-wrap"><svg class="sheet" id="sheet" viewBox="0 0 400 400" role="img" aria-label="Drawing sheet, 20 squares by 20"></svg></div></div>
      <div class="under-board"><button class="btn small" id="zoom-out">Smaller</button><button class="btn small" id="zoom-in">Bigger</button><button class="btn small" id="moving"></button></div></div>
    <div class="panel bench-panel" id="panel"></div></div>`);
  $('#to-set').addEventListener('click', () => { if (BENCH.fresh) delete rec.draft[role]; showSet(rec); });
  $('#zoom-in').addEventListener('click', () => zoomTo(BENCH.zoom * 1.5)); $('#zoom-out').addEventListener('click', () => zoomTo(BENCH.zoom / 1.5));
  $('#moving').addEventListener('click', () => { BENCH.moving = !BENCH.moving; drawZoom(); });
  drawPanel(); wireSheet(); drawZoom(); drawSheet(); drawResults();
}
function drawPanel() {
  const P = $('#panel'), B = BENCH;
  P.innerHTML = `<div><div class="tools">${Object.entries(TOOLS).map(([k, t]) => `<button data-tool="${k}" aria-pressed="${k === B.tool}">${t[0]}</button>`).join('')}</div><p class="sub" id="tool-tip" role="status" style="margin-top:8px"></p></div>
    <div class="actions"><button class="btn" id="mirror"></button><button class="btn" id="undo">Undo</button><button class="btn" id="start-from">Start from…</button></div>
    <div><h3>On the board</h3><div id="preview"></div></div>
    <div><h3>Checks</h3><ul class="checks" id="checks"></ul></div>
    <div><h3>Math dial</h3><div class="dial">${DIAL.map((n, i) => `<button data-level="${i + 1}" aria-pressed="${PIECES.level === i + 1}"><b>${i + 1}</b>${n}</button>`).join('')}</div><div id="math"></div></div>
    <div><label for="why">Why did you draw it this way?</label><textarea class="name-in" id="why" maxlength="${WHY_LIMIT}">${esc(B.d.why)}</textarea></div>
    <div class="actions"><button class="btn primary" id="done">Done with this piece</button></div>`;
  P.querySelectorAll('[data-tool]').forEach(x => x.addEventListener('click', () => { B.tool = x.dataset.tool; B.moving = false; P.querySelectorAll('[data-tool]').forEach(y => y.setAttribute('aria-pressed', y === x)); tip(); drawZoom(); drawSheet(); }));
  $('#mirror').addEventListener('click', () => {
    const d = B.d.mirror ? mirrorOff(B.d) : mirrorOn(B.d);
    if (!d) return tip('Mirror needs a shape that crosses the center line. Move some points across it first.');
    change(d); tip(d.mirror ? 'Mirror is on. Draw on the right, and the left copies you.' : 'Mirror is off. Each side is its own now.');
  });
  $('#undo').addEventListener('click', () => { if (!B.undo.length) return; put(JSON.parse(B.undo.pop())); $('#why').value = B.d.why; });
  $('#start-from').addEventListener('click', chooseStart);
  P.querySelectorAll('[data-level]').forEach(x => x.addEventListener('click', () => { PIECES.level = +x.dataset.level; B.open = false; savePieces(); P.querySelectorAll('[data-level]').forEach(y => y.setAttribute('aria-pressed', y === x)); drawSheet(); drawMath(); }));
  const why = $('#why'); why.addEventListener('input', () => { B.d.why = why.value.slice(0, WHY_LIMIT); B.fresh = false; keepSet(B.rec); });
  $('#done').addEventListener('click', () => $('#to-set').click());
  tip();
}
const tip = text => { $('#tool-tip').textContent = text || TOOLS[BENCH.tool][1]; };
/* One finished change: remember the old drawing, then save the new one. */
function change(d, before = JSON.stringify(BENCH.d)) {
  BENCH.undo.push(before); if (BENCH.undo.length > 60) BENCH.undo.shift();
  if (d.parts && d.parts === BENCH.d.parts) delete d.parts; // drawn by hand now
  put(d);
}
function put(d) { BENCH.d = BENCH.rec.draft[BENCH.role] = d; BENCH.fresh = false; keepSet(BENCH.rec); drawSheet(); drawResults(); }

/* Any piece from any set, his own included. */
function chooseStart() {
  const B = BENCH, P = $('#panel'), t = activeTheme(), from = [...BUILT_IN.map(n => [n, r => asDraft(n, r), r => readyShape(n, r), PIECE_TYPES]), ...PIECES.sets.filter(s => drafted(s).length).map(s => [s.name, r => copyOf(s.draft[r]), r => shapeIn(s, r), drafted(s)])];
  P.innerHTML = `<h2 id="start-title" tabindex="-1">Start from which piece?</h2><p class="sub">It replaces the drawing on the sheet. Undo brings yours back.</p><div class="actions"><button class="btn" id="keep-mine">Keep my drawing</button></div>
    ${from.map(([n, , shape, roles], i) => `<div><h3>${esc(n)}</h3><div class="part-row">${roles.map(r => `<button class="swatch" data-start="${i}" data-r="${r}" aria-label="${esc(n)} ${ROLE_NAME[r]}"><svg viewBox="0 0 100 100" style="background:${t.light}" aria-hidden="true">${paintShape(shape(r), 'w')}</svg><span class="name">${cap(ROLE_NAME[r])}</span></button>`).join('')}</div></div>`).join('')}`;
  const back = () => { drawPanel(); drawResults(); drawSheet(); };
  $('#start-title').focus({ preventScroll: true }); if (P.getBoundingClientRect().top < 0) P.scrollIntoView();
  $('#keep-mine').addEventListener('click', back);
  P.querySelectorAll('[data-start]').forEach(x => x.addEventListener('click', () => { const d = from[+x.dataset.start][1](x.dataset.r), before = JSON.stringify(B.d); d.why = B.d.why; drawPanel(); change(d, before); }));
}

/* ---------- The sheet ---------- */
const HANDLE = d => d.pts.map((b, i) => (i ? onCurve(d.pts[i - 1], b, .5) : null)); // where each side's handle sits
function drawSheet() {
  const s = $('#sheet'); if (!s) return;
  const B = BENCH, d = B.d, k = 10, px = 400 / (s.getBoundingClientRect().width || 600), L = PIECES.level;
  let grid = '', bold = ''; for (let i = 0; i <= 20; i++) { const g = `M${i * 20} 0V400M0 ${i * 20}H400`; if (i % 5) grid += g; else bold += g; }
  let h = `<rect width="400" height="400" fill="#0e305b"/><path d="${grid}" stroke="#d6e8ff" stroke-opacity=".2" stroke-width=".7"/><path d="${bold}" stroke="#d6e8ff" stroke-opacity=".4" stroke-width=".9"/>`;
  h += `<rect x="76" y="320" width="248" height="44" rx="22" fill="#b9cfec" fill-opacity=".28" stroke="#f1f7ff" stroke-width="1.6"/>`;
  h += `<path d="${outlinePath(d, k)}" fill="#f1f7ff" fill-opacity=".2" stroke="#f1f7ff" stroke-width="2.6" stroke-linejoin="round"/>`;
  h += `<path d="M200 0V400" stroke="#ff9b45" stroke-width="1.6" stroke-dasharray="${d.mirror ? '7 5' : '2 7'}"/>`;
  const lines = allLines(d); if (lines.length) h += `<path d="${lines.map(l => linePath(l, k)).join('')}" fill="none" stroke="#62dcb4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  allDots(d).forEach(p => { h += `<circle cx="${p[0] * k}" cy="${p[1] * k}" r="7" fill="#62dcb4"/>`; });
  if (L > 1) { const f = 16 * px; for (let i = 2; i <= 14; i += 2) h += `<text x="${3 * px}" y="${320 - i * 20 + f * .35}" font-size="${f}">${i}</text>`; for (let i = 0; i <= 18; i += 2) h += `<text x="${i * 20 + 3 * px}" y="${397}" font-size="${f}">${i}</text>`; }
  if (B.line) h += `<path d="${linePath(B.line, k)}" stroke="#ff9b45" stroke-width="3" stroke-linecap="round"/>`;
  if (B.tool === 'curve') HANDLE(d).forEach((p, i) => { if (p) h += `<rect class="pull" data-i="${i}" x="${p[0] * k - 7 * px}" y="${p[1] * k - 7 * px}" width="${14 * px}" height="${14 * px}" fill="${B.drag && B.drag.i === i ? '#ff9b45' : '#0e305b'}" stroke="#ff9b45" stroke-width="${2.5 * px}"/>`; });
  else if (B.tool === 'point' || B.tool === 'erase') d.pts.forEach((p, i) => { h += `<circle class="pt" data-i="${i}" cx="${p[0] * k}" cy="${p[1] * k}" r="${7 * px}" fill="${B.drag && B.drag.i === i ? '#ff9b45' : '#f1f7ff'}" stroke="#0e305b" stroke-width="${2 * px}"/>`; });
  s.innerHTML = h;
}
const near = (list, at) => list.map((p, i) => [p ? Math.hypot(p[0] - at[0], p[1] - at[1]) : 99, i]).sort((a, b) => a[0] - b[0])[0] || [99, -1];
const toLine = (l, at) => { let m = 99; for (let i = 2; i < l.length; i += 2) { const a = [l[i - 2], l[i - 1]], b = [l[i], l[i + 1]], v = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((at[0] - a[0]) * v[0] + (at[1] - a[1]) * v[1]) / (v[0] ** 2 + v[1] ** 2 || 1))), q = between(a, b, t); m = Math.min(m, Math.hypot(q[0] - at[0], q[1] - at[1])); } return m; };
/* Keeps a spot on the sheet, on half squares, and on the right side when Mirror is on. */
function snap(at, d) { const lim = v => Math.max(0, Math.min(40, Math.round(v))); let x = at[0]; if (d.mirror && x < MID) x = MID; return [lim(x), lim(at[1])]; }
/* Adds a point to the nearest side. On the line it keeps the curve; away from it the side bends to the new point. */
function addPoint(d, at) {
  const P = d.pts; let best = [99, 0, .5];
  const look = (a, b, i) => { for (let k = 0; k <= 24; k++) { const q = onCurve(a, b, k / 24), m = Math.hypot(q[0] - at[0], q[1] - at[1]); if (m < best[0] - 1e-6) best = [m, i, k / 24]; } };
  for (let i = 1; i < P.length; i++) look(P[i - 1], P[i], i);
  if (d.mirror) { look([MID, P[0][1]], P[0].slice(0, 2), 0); look(P.at(-1), [MID, P.at(-1)[1]], P.length); } else look(P.at(-1), P[0].slice(0, 2), P.length);
  const [m, i, t] = best, spot = snap(at, d);
  if (P.some(p => p[0] === spot[0] && p[1] === spot[1])) return -1;
  if (i > 0 && i < P.length && m < 1.2 && t > .05 && t < .95) { const [a, b] = splitAt(P[i - 1], P[i], t); a[0] = spot[0]; a[1] = spot[1]; P.splice(i, 1, a, b); }
  else { if (i > 0 && i < P.length) P[i] = P[i].slice(0, 2); P.splice(i, 0, spot); }
  return i;
}
function erase(d, at, reach) {
  const flip = d.mirror && at[0] < MID ? [flipX(at[0]), at[1]] : at, p = near(d.pts, flip), o = near(d.dots, flip), l = d.lines.map((x, i) => [toLine(x, flip), i]).sort((a, b) => a[0] - b[0])[0] || [99, -1];
  const least = Math.min(p[0], o[0], l[0]); if (least > reach) return 'Nothing there to erase. Tap closer to a point, line or dot.';
  if (o[0] === least) d.dots.splice(o[1], 1);
  else if (l[0] === least) d.lines.splice(l[1], 1);
  else { if (d.pts.length <= (d.mirror ? 2 : 3)) return 'That is the fewest points a piece can have. Move one instead.'; const i = p[1]; if (d.pts[i + 1]) d.pts[i + 1] = d.pts[i + 1].slice(0, 2); d.pts.splice(i, 1); if (d.pts[0].length > 2) d.pts[0] = d.pts[0].slice(0, 2); }
  return '';
}
/* With Mirror on, a line is kept on the right. One that crosses the center starts there. */
function finishLine(d, [x1, y1, x2, y2]) {
  if (x1 === x2 && y1 === y2) return null;
  if (!d.mirror) return [x1, y1, x2, y2];
  if ((x1 - MID) * (x2 - MID) >= 0) return x1 < MID || x2 < MID ? flipFlat([x1, y1, x2, y2]) : [x1, y1, x2, y2];
  const mid = Math.round(y1 + (y2 - y1) * (MID - x1) / (x2 - x1)), far = Math.abs(x1 - MID) > Math.abs(x2 - MID) ? [x1, y1] : [x2, y2];
  return [MID, mid, far[0] < MID ? flipX(far[0]) : far[0], far[1]];
}
function wireSheet() {
  const s = $('#sheet'), wrap = $('#sheet-wrap'), B = BENCH, fingers = new Map(); let two = null, pan = null;
  const at = e => { const r = s.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 40, (e.clientY - r.top) / r.height * 40]; };
  const reach = () => 24 / s.getBoundingClientRect().width * 40; // a 48 px target around every small mark
  const middle = () => { const a = [...fingers.values()]; return [a.reduce((n, p) => n + p[0], 0) / a.length, a.reduce((n, p) => n + p[1], 0) / a.length]; };
  const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  const drop = () => { if (B.drag) { B.d = B.rec.draft[B.role] = JSON.parse(B.drag.before); B.drag = null; } B.line = null; drawSheet(); };
  s.addEventListener('pointerdown', e => {
    e.preventDefault(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    fingers.set(e.pointerId, [e.clientX, e.clientY]); try { s.setPointerCapture(e.pointerId); } catch (x) {}
    if (fingers.size === 2) { drop(); pan = null; const r = s.getBoundingClientRect(), m = middle(); two = { d: spread(), zoom: B.zoom, x: (m[0] - r.left) / r.width, y: (m[1] - r.top) / r.height }; return; }
    if (fingers.size > 2) return;
    if (B.moving) { pan = [e.clientX, e.clientY]; return; }
    const p = at(e), d = B.d, before = JSON.stringify(d);
    if (B.tool === 'erase') { const n = copyOf(d), no = erase(n, p, reach()); if (no) tip(no); else { tip(); change(n, before); } }
    else if (B.tool === 'dot') { const q = snap(d.mirror && p[0] < MID ? [flipX(p[0]), p[1]] : p, d); if (d.dots.length < 60 && !d.dots.some(o => o[0] === q[0] && o[1] === q[1])) { const n = copyOf(d); n.dots.push(q); change(n, before); } }
    else if (B.tool === 'line') { const q = [Math.round(p[0]), Math.round(p[1])]; if (d.lines.length < 60) { B.line = [...q, ...q]; drawSheet(); } }
    else {
      const q = d.mirror && p[0] < MID ? [flipX(p[0]), p[1]] : p, flip = q !== p, n = B.d = B.rec.draft[B.role] = copyOf(d);
      let [far, i] = near(B.tool === 'curve' ? HANDLE(n) : n.pts, q);
      if (far > reach()) { if (B.tool === 'curve' || n.pts.length >= 80) { B.d = B.rec.draft[B.role] = d; return; } i = addPoint(n, q); if (i < 0) { B.d = B.rec.draft[B.role] = d; return; } }
      B.drag = { i, before, flip, moved: far > reach() }; drawSheet();
    }
  });
  s.addEventListener('pointermove', e => {
    if (!fingers.has(e.pointerId)) return; fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (two && fingers.size === 2) { const m = middle(); if (two.d > 12) zoomTo(two.zoom * spread() / two.d, true); const r = s.getBoundingClientRect(); wrap.scrollLeft += r.left + two.x * r.width - m[0]; wrap.scrollTop += r.top + two.y * r.height - m[1]; return; }
    if (pan) { wrap.scrollLeft -= e.clientX - pan[0]; wrap.scrollTop -= e.clientY - pan[1]; pan = [e.clientX, e.clientY]; return; }
    let p = at(e);
    if (B.line) { B.line[2] = Math.max(0, Math.min(40, Math.round(p[0]))); B.line[3] = Math.max(0, Math.min(40, Math.round(p[1]))); drawSheet(); return; }
    if (!B.drag) return;
    if (B.drag.flip) p = [flipX(p[0]), p[1]];
    const { i } = B.drag, P = B.d.pts, was = P[i].join();
    if (B.tool === 'curve') { // the side passes under his finger; close to straight means straight
      const a = P[i - 1], b = P[i], m = between(a, b, .5), h = [2 * p[0] - m[0], 2 * p[1] - m[1]].map(v => Math.max(-40, Math.min(80, Math.round(v))));
      P[i] = Math.hypot(h[0] - m[0], h[1] - m[1]) < 1.5 ? b.slice(0, 2) : [b[0], b[1], ...h];
    } else P[i] = [...snap(p, B.d), ...P[i].slice(2)];
    if (P[i].join() !== was) { B.drag.moved = true; drawSheet(); }
  });
  const up = e => {
    if (!fingers.delete(e.pointerId)) return;
    if (two) { if (!fingers.size) two = null; return; } // both fingers have to lift before drawing starts again
    pan = null;
    if (B.line) { const n = copyOf(B.d), l = finishLine(n, B.line); B.line = null; if (l && e.type === 'pointerup') { n.lines.push(l); change(n); } else drawSheet(); }
    if (B.drag) { if (e.type === 'pointercancel') return drop(); const { before, moved } = B.drag; B.drag = null; if (moved && JSON.stringify(B.d) !== before) { const n = B.d; delete n.parts; change(n, before); } else drawSheet(); }
  };
  s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
  s.addEventListener('contextmenu', e => e.preventDefault());
}
function zoomTo(z, byFingers) {
  const B = BENCH, wrap = $('#sheet-wrap'), was = B.zoom, cx = wrap.scrollLeft + wrap.clientWidth / 2, cy = wrap.scrollTop + wrap.clientHeight / 2;
  B.zoom = Math.max(1, Math.min(4, z < 1.05 ? 1 : z)); if (B.zoom === was) return;
  $('#sheet').style.width = B.zoom * 100 + '%';
  if (!byFingers) { wrap.scrollLeft = cx * B.zoom / was - wrap.clientWidth / 2; wrap.scrollTop = cy * B.zoom / was - wrap.clientHeight / 2; }
  if (B.zoom === 1) B.moving = false;
  drawZoom(); drawSheet();
}
function drawZoom() {
  const B = BENCH, m = $('#moving'); $('#zoom-in').disabled = B.zoom >= 4; $('#zoom-out').disabled = B.zoom <= 1;
  m.disabled = B.zoom === 1; m.textContent = B.moving ? 'Finger: moves the sheet' : 'Finger: draws'; m.setAttribute('aria-pressed', B.moving); m.classList.toggle('primary', B.moving);
  $('#sheet').classList.toggle('moving', B.moving);
}

/* ---------- Beside the sheet ---------- */
function drawResults() {
  const B = BENCH; if (!$('#preview')) return;
  const m = shapeIn(B.rec, B.role), z = boardSquare();
  $('#preview').innerHTML = `<div class="real-size">${[['w', 0], ['w', 1], ['b', 0], ['b', 1]].map(([c, dark]) => `<svg width="${z}" height="${z}" viewBox="0 0 100 100" aria-hidden="true">${tile(0, 0, dark)}${pieceSvg(m, c, 0, 0)}</svg>`).join('')}</div>${setPicture(B.rec, B.role)}`;
  $('#checks').innerHTML = checkPiece(B.rec, B.role).map(c => `<li class="${c.ok ? 'yes' : 'no'}" data-check="${c.k}"><span>${c.text}</span></li>`).join('');
  $('#mirror').textContent = `Mirror: ${B.d.mirror ? 'on' : 'off'}`; $('#mirror').setAttribute('aria-pressed', B.d.mirror); $('#mirror').classList.toggle('primary', B.d.mirror);
  $('#undo').disabled = !B.undo.length;
  drawMath();
}
const count = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
function drawMath() {
  const B = BENCH, el = $('#math'), d = B.d, L = PIECES.level; if (!el) return;
  const ask = (q, a) => `<p>${q}</p><details class="answer" ${B.open ? 'open' : ''}><summary>Show the answer</summary>${a}</details>`, size = sizeOf(d);
  if (L === 1) {
    const now = d.parts || [], pic = (k, n) => { const [h, pts] = k === 'body' ? [12, PIECE_PARTS.body[n].map(p => p.map((v, i) => (i % 2 ? v * 12 : v)))] : PIECE_PARTS[k][n]; return `<svg viewBox="${k === 'neck' ? `-9 ${h / 2 - 6} 18 12` : `-14 ${h / 2 - 9} 28 18`}" aria-hidden="true"><path d="${outlinePath({ mirror: true, pts: pts.map(p => p.map((v, i) => (i % 2 ? v : v + MID))) }, 1)}" transform="translate(-20 0)" fill="#f1f7ff"/></svg>`; };
    el.innerHTML = `<p>Stack ready-made parts. Then change them any way you like.</p>${[['top', 'Top'], ['neck', 'Neck'], ['body', 'Body']].map(([k, n]) => `<h3 style="margin:10px 0 6px">${n}</h3><div class="part-row">${Object.keys(PIECE_PARTS[k]).map(p => `<button class="swatch" data-kind="${k}" data-part="${p}" aria-pressed="${now[['body', 'neck', 'top'].indexOf(k)] === p}">${pic(k, p)}<span class="name">${p}</span></button>`).join('')}</div>`).join('')}`;
    el.querySelectorAll('[data-part]').forEach(x => x.addEventListener('click', () => { const p = [...(d.parts || ['Bell', 'Collar', 'Ball'])]; p[['body', 'neck', 'top'].indexOf(x.dataset.kind)] = x.dataset.part; change({ ...stackParts(B.role, p), why: d.why }); }));
    return;
  }
  if (L === 2) el.innerHTML = ask('Count the squares. How tall is your shape above the base? How wide is its widest part?', `<p>It is ${count(size.tall, 'square')} tall and ${count(size.wide, 'square')} wide.</p>`);
  if (L === 3) el.innerHTML = ask('How many squares does your shape cover above the base? Count the whole ones, then match up the pieces of squares.', `<p>About ${count(squaresIn(shapeIn(B.rec, B.role), true), 'square')}.</p>`);
  if (L === 4) el.innerHTML = ask('One square is 5 mm on the real piece. How tall is your shape above the base, in millimeters?', `<p>${size.tall} × 5 = ${size.tall * 5} mm. The base adds 11 mm, so the whole piece is ${size.tall * 5 + 11} mm tall.</p>`);
  if (L === 5) {
    const all = setSquares(t => shapeIn(B.rec, t)), sheet = Math.ceil(setSquares(t => readyShape(B.rec.from, t)) * 1.05 / 50) * 50, over = all - sheet;
    el.innerHTML = ask(`One side of a chess game needs 16 pieces. Your sheet of wood has ${sheet.toLocaleString('en-US')} squares. Can you cut the whole set from it?`, `<table class="wood"><tr><th>Piece</th><th>Each</th><th>How many</th><th>Squares</th></tr>${PIECE_TYPES.map(t => { const n = squaresIn(shapeIn(B.rec, t)); return `<tr><td>${cap(ROLE_NAME[t])}</td><td>${n}</td><td>${ROLE_COUNT[t]}</td><td>${n * ROLE_COUNT[t]}</td></tr>`; }).join('')}<tr><th>Total</th><th></th><th>16</th><th>${all.toLocaleString('en-US')}</th></tr></table><p style="margin-top:8px">${over > 0 ? `No. You are ${count(over, 'square')} over. The pawn is the best place to save: each square you trim counts 8 times.` : `Yes, with ${count(-over, 'square')} left over.`}</p>`);
  }
  el.querySelector('details').addEventListener('toggle', e => { B.open = e.target.open; });
}
