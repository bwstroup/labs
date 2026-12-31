/* Chess Lab piece art: the same ivory and ebony for every set, added to the page the first time a set is needed. */
const PIECE_TYPES = ['k', 'q', 'b', 'n', 'r', 'p'];
const isSet = name => Object.keys(PIECE_SETS).includes(name);
const PIECE_LOOK = {
  w: { fill: 'url(#g-ivory)', line: '#3a2d22', detail: '#3a2d22', dot: '#3a2d22' },
  b: { fill: 'url(#g-ebony)', line: '#0d0a08', detail: '#e2d3bc', dot: '#efe2cc' }
};
const pieceMarkup = (set, type, color) => paintShape((PIECE_SETS[set].base ? PIECE_BASE : '') + PIECE_SETS[set].pieces[type], color);
function paintShape(markup, color) {
  const c = PIECE_LOOK[color];
  const shape = markup
    .replace(/class="d"/g, `fill="none" stroke="${c.detail}" stroke-width="2.6"`)
    .replace(/class="e"/g, `fill="${c.dot}" stroke="none"`)
    .replace(/class="u"/g, `fill="${c.detail}" stroke="none"`);
  return `<g fill="${c.fill}" stroke="${c.line}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">${shape}</g>`;
}
const drawnSets = new Set();
function usePieces(set) {
  if (drawnSets.has(set)) return;
  const defs = document.getElementById('piece-defs');
  let s = document.getElementById('g-ivory') ? '' : `<radialGradient id="g-ivory" cx="36%" cy="28%" r="80%"><stop offset="0" stop-color="#fffdf8"/><stop offset=".6" stop-color="#f1e7d6"/><stop offset="1" stop-color="#d9c7aa"/></radialGradient>
  <radialGradient id="g-ebony" cx="36%" cy="28%" r="80%"><stop offset="0" stop-color="#6a5d53"/><stop offset=".55" stop-color="#352d28"/><stop offset="1" stop-color="#1a1512"/></radialGradient>`;
  for (const t of PIECE_TYPES) for (const c of ['w', 'b']) s += `<symbol id="P-${set}-${c}${t}" viewBox="0 0 100 100">${pieceMarkup(set, t, c)}</symbol>`;
  defs.insertAdjacentHTML('beforeend', s);
  drawnSets.add(set);
}
/* Piece Work calls this when a set of his changes, so the next board draws the new shapes. */
function forgetPieces(set) {
  if (drawnSets.delete(set)) document.querySelectorAll(`[id^="P-${set}-"]`).forEach(x => x.remove());
}
/* One piece on its flat shadow. x and y are the square's top left corner in units. */
const pieceOn = (set, color, type, x, y) => `<ellipse cx="${x + 52}" cy="${y + 88}" rx="34" ry="6.5" fill="rgba(20,14,8,.3)"/><use class="pc" href="#P-${set}-${color}${type}" x="${x + 3}" y="${y + 3}" width="94" height="94"/>`;
/* A small letter for lessons that say "rook" and not "lighthouse". Two tones, like the marks. */
const letterOn = (type, x, y) => `<text class="letter" x="${x + 94}" y="${y + 26}" font-size="27" font-family="Alegreya Sans, sans-serif" font-weight="700" text-anchor="end" fill="${MARK_DARK}" stroke="${MARK_LIGHT}" stroke-width="6" stroke-linejoin="round" paint-order="stroke">${type.toUpperCase()}</text>`;
/* A sample strip for the chooser: king, queen, bishop on top, knight, rook, pawn below, on the board's own squares. */
function setSample(set, theme) {
  usePieces(set);
  let s = '';
  PIECE_TYPES.forEach((t, i) => { const x = i % 3 * 100, y = i > 2 ? 100 : 0; s += `<rect x="${x}" y="${y}" width="100" height="100" fill="${i % 2 ? theme.dark : theme.light}"/>${pieceOn(set, i < 3 ? 'w' : 'b', t, x, y)}`; });
  return `<svg viewBox="0 0 300 200" aria-hidden="true">${s}</svg>`;
}
