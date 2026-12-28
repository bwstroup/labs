/* Piece Work, the part with no screens: points and curves, Mirror, ready-made parts, the four checks, and saving.
   A drafted piece: { mirror, pts, lines, dots, why }. Numbers are half squares on a 20 by 20 sheet, so 0 to 40.
   A point is [x, y], or [x, y, pull x, pull y] when the line reaching it is curved. With mirror on, only the right half is listed, top to bottom.
   Nothing here trusts what was saved: every number is checked, and this file builds the drawing itself. */
const UNIT = 2.5, MID = 20, BASE_Y = 32, SET_LIMIT = 12, WHY_LIMIT = 140, ALIKE_LIMIT = .88;
const ROLE_NAME = { k: 'king', q: 'queen', b: 'bishop', n: 'knight', r: 'rook', p: 'pawn' };
const ROLE_COUNT = { k: 1, q: 1, b: 2, n: 2, r: 2, p: 8 };
const copyOf = o => JSON.parse(JSON.stringify(o));
const between = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const flipX = v => 2 * MID - v;
const flipFlat = l => l.map((v, i) => (i % 2 ? v : flipX(v)));

/* ---------- Saved sets ---------- */
const PIECES_KEY = 'chesslab.share.pieces.v1';
function cleanDraft(o) {
  const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi, list = (l, max) => Array.isArray(l) && l.length <= max;
  if (!o || typeof o !== 'object' || !list(o.pts, 80) || o.pts.length < (o.mirror ? 2 : 3) || !list(o.lines, 60) || !list(o.dots, 60)) return null;
  const left = o.mirror ? MID : 0;
  if (!o.pts.every(p => Array.isArray(p) && (p.length === 2 || p.length === 4) && whole(p[0], left, 40) && whole(p[1], 0, 40) && p.slice(2).every(v => whole(v, -40, 80)))) return null;
  if (!o.lines.every(l => Array.isArray(l) && l.length >= 4 && l.length <= 80 && l.length % 2 === 0 && l.every(v => whole(v, 0, 40)))) return null;
  if (!o.dots.every(p => Array.isArray(p) && p.length === 2 && p.every(v => whole(v, 0, 40)))) return null;
  const d = { mirror: !!o.mirror, pts: copyOf(o.pts), lines: copyOf(o.lines), dots: copyOf(o.dots), why: String(o.why || '').slice(0, WHY_LIMIT) };
  if (Array.isArray(o.parts) && o.parts.length === 3 && ['body', 'neck', 'top'].every((k, i) => Object.keys(PIECE_PARTS[k]).includes(o.parts[i]))) d.parts = [...o.parts];
  return d;
}
function cleanDrafts(o) { const out = {}; if (o && typeof o === 'object') for (const t of PIECE_TYPES) { const d = cleanDraft(o[t]); if (d) out[t] = d; } return out; }
function loadPieces() {
  const none = { v: 1, next: 1, level: 1, sets: [] };
  try {
    const o = JSON.parse(localStorage.getItem(PIECES_KEY)); if (!o || !Array.isArray(o.sets)) return none;
    const seen = new Set(), sets = o.sets.filter(s => s && /^own[1-9]\d{0,5}$/.test(s.id) && !seen.has(s.id) && seen.add(s.id)).map(s => {
      const play = cleanDrafts(s.play);
      return { id: s.id, name: String(s.name || 'My set').slice(0, NAME_LIMIT), from: BUILT_IN.includes(s.from) ? s.from : 'Classic', draft: cleanDrafts(s.draft), play: Object.keys(play).length ? play : null };
    });
    return { v: 1, next: Math.max(Number.isInteger(o.next) ? o.next : 1, 1, ...sets.map(s => +s.id.slice(3) + 1)), level: [1, 2, 3, 4, 5].includes(o.level) ? o.level : 1, sets };
  } catch (e) { return none; }
}
function savePieces() { try { localStorage.setItem(PIECES_KEY, JSON.stringify(PIECES)); return true; } catch (e) { return false; } }

/* ---------- From points to a drawing ---------- */
/* The whole outline, starting at the bottom left. Each point keeps the pull of the line that reaches it. */
function allPoints(d) {
  if (!d.mirror) return d.pts;
  const R = d.pts, n = R.length - 1, out = [];
  for (let i = n; i >= 0; i--) { const from = R[i + 1], p = [flipX(R[i][0]), R[i][1]]; out.push(from && from.length > 2 ? [...p, flipX(from[2]), from[3]] : p); }
  R.forEach((p, i) => { if (i || p[0] !== MID) out.push(i ? p : p.slice(0, 2)); });
  return out;
}
function outlinePath(d, k = UNIT) {
  const f = v => +(v * k).toFixed(2), P = allPoints(d); let s = `M${f(P[0][0])} ${f(P[0][1])}`;
  for (let i = 1; i < P.length; i++) { const p = P[i]; s += p.length > 2 ? `Q${f(p[2])} ${f(p[3])} ${f(p[0])} ${f(p[1])}` : `L${f(p[0])} ${f(p[1])}`; }
  return s + 'Z';
}
/* The outline as many short steps, for measuring. */
function outlineSteps(d) {
  const P = allPoints(d), out = [P[0].slice(0, 2)];
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (b.length === 2) out.push(b); else for (let k = 1; k <= 16; k++) out.push(onCurve(a, b, k / 16)); }
  return out;
}
const onCurve = (a, b, t) => (b.length > 2 ? between(between(a, b.slice(2), t), between(b.slice(2), b, t), t) : between(a, b, t));
const allLines = d => (d.mirror ? d.lines.flatMap(l => (l.every((v, i) => i % 2 || v === MID) ? [l] : [l, flipFlat(l)])) : d.lines);
const allDots = d => (d.mirror ? d.dots.flatMap(p => (p[0] === MID ? [p] : [p, [flipX(p[0]), p[1]]])) : d.dots);
const linePath = (l, k = UNIT) => 'M' + Array.from({ length: l.length / 2 }, (_, i) => `${l[i * 2] * k} ${l[i * 2 + 1] * k}`).join('L');
/* The same kind of markup as pieces.js, so the board draws his pieces and the ready-made ones the same way. */
function draftShape(d) {
  const lines = allLines(d);
  return `${PIECE_BASE}<path d="${outlinePath(d)}"/>${lines.length ? `<path class="d" d="${lines.map(l => linePath(l)).join('')}"/>` : ''}${allDots(d).map(p => `<circle class="e" cx="${p[0] * UNIT}" cy="${p[1] * UNIT}" r="2.2"/>`).join('')}`;
}
const readyShape = (set, t) => (PIECE_SETS[set].base ? PIECE_BASE : '') + PIECE_SETS[set].pieces[t];
const shapeIn = (rec, t, which = 'draft') => (rec[which] && rec[which][t] ? draftShape(rec[which][t]) : readyShape(rec.from, t));

/* Puts a set's playing copy with the ready-made sets, or takes it out. */
function offerSet(rec) {
  forgetPieces(rec.id);
  if (!rec.play) { delete PIECE_SETS[rec.id]; return; }
  PIECE_SETS[rec.id] = { name: rec.name, own: true, board: null, base: false, pieces: Object.fromEntries(PIECE_TYPES.map(t => [t, shapeIn(rec, t, 'play')])) };
}

/* ---------- Mirror ---------- */
const round = p => p.map(Math.round);
function splitAt(a, b, t) {
  if (b.length === 2) return [round(between(a, b, t)), b];
  const h = b.slice(2), q0 = between(a, h, t), q1 = between(h, b, t);
  return [round([...between(q0, q1, t), ...q0]), round([b[0], b[1], ...q1])];
}
const mirrorOff = d => ({ ...d, mirror: false, pts: copyOf(allPoints(d)), lines: copyOf(allLines(d)), dots: copyOf(allDots(d)) });
/* Keeps the side to the right of the center line. Null when the outline does not cross the center twice. */
function mirrorOn(d) {
  let P = [];
  d.pts.concat([d.pts[0].slice(0, 2)]).forEach((b, i) => {
    if (!i) { P.push(b.slice(0, 2)); return; }
    for (let turn = 0; turn < 3; turn++) {
      const a = P.at(-1); let t = 2;
      for (let k = 1; k <= 64; k++) { const x = onCurve(a, b, k / 64)[0], w = onCurve(a, b, (k - 1) / 64)[0]; if ((w - MID) * (x - MID) < 0) { t = (k - 1 + (MID - w) / (x - w)) / 64; break; } if (x === MID && k < 64) { t = k / 64; break; } }
      if (t > .99 || a[0] === MID && t < .02) break;
      const [m, rest] = splitAt(a, b, t); m[0] = MID; P.push(m); b = rest;
    }
    P.push(b);
  });
  P.pop();
  const mids = P.map((p, i) => [p[1], i]).filter(([, i]) => P[i][0] === MID).sort((a, b) => a[0] - b[0]);
  if (mids.length < 2 || mids[0][0] === mids.at(-1)[0]) return null;
  const n = P.length, top = mids[0][1], low = mids.at(-1)[1], on = [P[top].slice(0, 2)], back = [P[top].slice(0, 2)];
  for (let i = top; i !== low; i = (i + 1) % n) on.push(P[(i + 1) % n]);
  for (let i = top; i !== low; i = (i + n - 1) % n) { const p = P[(i + n - 1) % n]; back.push([p[0], p[1], ...P[i].slice(2)]); }
  const mean = l => l.reduce((s, p) => s + p[0], 0) / l.length, right = v => Math.max(MID, v);
  const pts = (mean(on) >= mean(back) ? on : back).map(p => (p.length > 2 ? [right(p[0]), p[1], right(p[2]), p[3]] : [right(p[0]), p[1]])).filter((p, i, l) => !i || p[0] !== l[i - 1][0] || p[1] !== l[i - 1][1]);
  // a flat bottom needs no point on the center line
  if (pts.length > 2 && pts.at(-1).length === 2 && pts.at(-1)[1] === pts.at(-2)[1]) pts.pop();
  if (pts.length < 2 || !pts.some(p => p[0] > MID)) return null;
  return { ...d, mirror: true, pts, lines: d.lines.filter(l => l.every((v, i) => i % 2 || v >= MID)), dots: d.dots.filter(p => p[0] >= MID) };
}

/* ---------- Ready-made parts (level 1) ----------
   Right halves, measured from the part's own top. The body stretches to give each piece its height. */
const PIECE_PARTS = {
  top: {
    Ball: [9, [[0, 0], [5, 5, 5, 0], [3, 9, 5, 8]]], Dome: [7, [[0, 0], [7, 7, 7, 0]]], Spike: [10, [[0, 0], [4, 10]]],
    Flame: [11, [[0, 0], [6, 7, 5, 4], [3, 11, 6, 10]]], Crown: [9, [[0, 0], [3, 5], [8, 0], [6, 9]]],
    Tower: [8, [[0, 0], [2, 0], [2, 3], [5, 3], [5, 0], [8, 0], [8, 6], [5, 8]]], Cross: [12, [[0, 0], [2, 0], [2, 3], [5, 3], [5, 6], [2, 6], [2, 8], [6, 12, 6, 8]]]
  },
  neck: { Collar: [2, [[7, 0], [7, 2]]], Ring: [2, [[5, 0], [5, 2, 9, 1]]], Plain: [1, [[4, 0], [4, 1]]] },
  body: { Bell: [[4, 0], [10, 1, 5, .7]], Cone: [[4, 0], [8, 1]], Column: [[5, 0], [5, 1]], Vase: [[3, 0], [8, .55, 8, .1], [5, 1, 8, .9]] }
};
const PART_HEIGHT = { k: 30, q: 28, b: 26, n: 26, r: 24, p: 18 };
function stackParts(role, [body, neck, top]) {
  const [th, T] = PIECE_PARTS.top[top], [nh, N] = PIECE_PARTS.neck[neck], y0 = BASE_Y - PART_HEIGHT[role], y1 = y0 + th + nh, h = BASE_Y - y1;
  const put = (list, y, k = 1) => list.map(p => round(p.map((v, i) => (i % 2 ? y + v * k : MID + v))));
  const pts = [...put(T, y0), ...put(N, y0 + th), ...put(PIECE_PARTS.body[body], y1, h)].filter((p, i, l) => !i || p[0] !== l[i - 1][0] || p[1] !== l[i - 1][1]);
  return { mirror: true, pts, lines: [], dots: [], why: '', parts: [body, neck, top] };
}

/* ---------- Measuring and the four checks ---------- */
const PX = 2, SIDE = 100 * PX, MEASURED = new Map(); let measureBoard;
/* Which small squares of the 100 by 100 box a piece covers. With the outline for comparing (as in tests/check.js), without for area. */
function cover(markup, line) {
  const key = (line ? '+' : '-') + markup; if (MEASURED.has(key)) return MEASURED.get(key);
  if (!measureBoard) { const c = document.createElement('canvas'); c.width = c.height = SIDE; measureBoard = c.getContext('2d', { willReadFrequently: true }); }
  const g = measureBoard; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, SIDE, SIDE); g.lineWidth = 3.2; g.lineJoin = g.lineCap = 'round';
  const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${markup}</svg>`, 'image/svg+xml');
  const size = /scale\(([\d.]+)\)/.exec(markup), z = size ? +size[1] : 1; g.setTransform(PX * z, 0, 0, PX * z, PX * 50 * (1 - z), PX * 91 * (1 - z));
  doc.querySelectorAll('path,rect,circle,ellipse').forEach(e => {
    if (/^[de]$/.test(e.getAttribute('class') || '')) return;
    const n = k => +e.getAttribute(k) || 0; g.beginPath();
    if (e.tagName === 'rect') g.rect(n('x'), n('y'), n('width'), n('height')); else if (e.tagName !== 'path') g.ellipse(n('cx'), n('cy'), n('rx') || n('r'), n('ry') || n('r'), 0, 0, 7);
    if (e.tagName === 'path') { const p = new Path2D(e.getAttribute('d')); g.fill(p); if (line) g.stroke(p); } else { g.fill(); if (line) g.stroke(); }
  });
  const px = g.getImageData(0, 0, SIDE, SIDE).data, bits = new Uint8Array(SIDE * SIDE); for (let i = 0; i < bits.length; i++) bits[i] = px[i * 4 + 3] > 127 ? 1 : 0;
  const m = { bits, top: Math.floor(bits.indexOf(1) / SIDE) / PX };
  if (MEASURED.size > 80) MEASURED.clear();
  MEASURED.set(key, m); return m;
}
function alikeness(a, b) { let both = 0, any = 0; for (let i = 0; i < a.length; i++) { both += a[i] & b[i]; any += a[i] | b[i]; } return both / any; }
/* Squares covered, to the nearest whole one. above: leave the base out. */
function squaresIn(markup, above) { const { bits } = cover(markup, false), end = above ? 80 * PX * SIDE : bits.length; let n = 0; for (let i = 0; i < end; i++) n += bits[i]; return Math.round(n / (25 * PX * PX)); }
function sizeOf(d) { const S = outlineSteps(d), xs = S.map(p => p[0]), ys = S.map(p => p[1]), half = v => Math.round(v) / 2; return { tall: half(Math.max(0, BASE_Y - Math.min(...ys))), wide: half(Math.max(...xs) - Math.min(...xs)) }; }
const setSquares = shape => PIECE_TYPES.reduce((s, t) => s + ROLE_COUNT[t] * squaresIn(shape(t)), 0);

function checkPiece(rec, role) {
  const d = rec.draft[role], steps = outlineSteps(d), mine = cover(shapeIn(rec, role), true), others = PIECE_TYPES.filter(t => t !== role).map(t => [t, cover(shapeIn(rec, t), true)]);
  const inside = steps.every(([x, y]) => x >= .8 && x <= 39.2 && y >= .8 && y <= 39.2), stands = steps.some(([x, y]) => y >= BASE_Y - .01 && x >= 8 && x <= 32);
  const top = t => others.find(o => o[0] === t)[1].top; let order = '';
  if (role === 'k') { const o = others.find(x => x[1].top < mine.top - .5); if (o) order = `The ${ROLE_NAME[o[0]]} is taller than this king. Make the king taller.`; }
  else if (mine.top < top('k') - .5) order = 'It is taller than the king. Make it shorter.';
  if (!order && role === 'p') { const o = others.find(x => x[1].top >= mine.top); if (o) order = `The pawn has to be the shortest, and it is not shorter than the ${ROLE_NAME[o[0]]}.`; }
  else if (!order && mine.top >= top('p')) order = 'It is not taller than the pawn. Make it taller.';
  const near = others.map(([t, m]) => [alikeness(mine.bits, m.bits), t]).sort((a, b) => b[0] - a[0])[0];
  return [
    { k: 'fits', ok: inside, text: inside ? 'It fits on the sheet.' : 'Part of it touches or passes the edge of the sheet. Move it in.' },
    { k: 'stands', ok: stands, text: stands ? 'It stands on its base.' : 'It is floating. Bring the bottom down to the base.' },
    { k: 'order', ok: !order, text: order || (role === 'k' ? 'Nothing is taller than the king.' : role === 'p' ? 'It is the shortest piece.' : 'It is shorter than the king and taller than the pawn.') },
    { k: 'different', ok: near[0] <= ALIKE_LIMIT, text: near[0] <= ALIKE_LIMIT ? 'It can’t be mistaken for another piece.' : `It looks too much like the ${ROLE_NAME[near[1]]}. Change its outline.` }
  ];
}
const drafted = rec => PIECE_TYPES.filter(t => rec.draft[t]);
const troubles = rec => drafted(rec).flatMap(t => checkPiece(rec, t).filter(c => !c.ok).map(c => [t, c.text]));

const BUILT_IN = Object.keys(PIECE_SETS), PIECES = loadPieces();
PIECES.sets.forEach(offerSet);
