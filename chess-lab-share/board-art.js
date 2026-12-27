/* Chess Lab board art: paints a board picture once to a canvas and reuses it, and draws the marks.
   Units: the 8 by 8 area is 800 by 800. The frame goes around it. */
const FRAME_FULL = 60, FRAME_THIN = 14, FULL_PX = 1000, SMALL_PX = 240;
const MARK_LIGHT = '#fff6df', MARK_DARK = '#1c3f34';

/* A board that can't be read becomes Marble Hall. */
function cleanTheme(t) {
  const hex = v => /^#[0-9a-f]{6}$/i.test(v);
  const ok = t && ['light', 'dark', 'frame', 'trim'].every(k => hex(t[k])) && BOARD_PARTS.stone.includes(t.stone) && /^[0-9a-f]{16}$/i.test(t.emblem);
  return ok ? t : HOUSE_BOARDS[0];
}

/* ---------- Stone grain ---------- */
const GRAIN_PX = 600, GRAIN_MAX = 11; // no grain pixel moves a color by more than 11 of 255 steps
function hash2(x, y) { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function noise2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y) => noise2(x, y) * .57 + noise2(x * 2.1 + 9, y * 2.1 + 4) * .29 + noise2(x * 4.3 + 3, y * 4.3 + 7) * .14;
/* Each takes board units and returns -1 (darker) to 1 (lighter). d is 1 on dark squares, so the two stones are different slabs. */
const GRAIN = {
  marble(x, y, d) { x += d * 900; const w = fbm(x * .006, y * .006); const v = Math.abs(fbm(x * .007 + w * 1.6, y * .012 + w * 2) - .5); return (w - .5) * 1.1 - Math.max(0, 1 - v * 26) * .8; },
  wood(x, y, d) { x += d * 700; const w = noise2(x * .012, y * .0022) * 9; return Math.sin((x * .05 + w) * 2.2) * .45 + (noise2(x * .35, y * .012) - .5) * 1.1; },
  sand(x, y) { return (hash2(Math.round(x * .75), Math.round(y * .75)) - .5) * .9 + Math.sin(y * .045 + fbm(x * .006, y * .006) * 9) * .4; },
  strata(x, y, d) { const h = y * .055 + fbm(x * .004 + d * 5, y * .004) * 7 + d * 40; const i = Math.floor(h), f = h - i; const a = hash2(i, 7), b = hash2(i + 1, 7); return ((f > .85 ? a + (b - a) * (f - .85) / .15 : a) - .5) * 1.9; },
  stars(x, y) { return (fbm(x * .006, y * .006) - .5) * 1.4; },
  contour(x, y) { const h = fbm(x * .0042, y * .0042) * 11, f = Math.abs(h - Math.round(h)); return -Math.max(0, 1 - f * 9) * .95; },
  brushed(x, y) { return (noise2(x * .008, y * .8) - .5) * 1.3 + (noise2(x * .03 + 50, y * .33) - .5) * .7; }
};
const grainCache = new Map();
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function freeCanvas(c) { c.width = c.height = 0; } // Safari keeps canvas memory until the size is zero
function keep(map, key, make, max) {
  let c = map.get(key);
  if (c) map.delete(key); else c = make();
  map.set(key, c);
  while (map.size > max) { const [k, old] = map.entries().next().value; map.delete(k); old.remove(); freeCanvas(old); }
  return c;
}
/* Grain is black or white at a very low opacity, so one picture works over any color.
   px: picture size; units: how much of the board it covers; strength: 1 on boards. */
function paintGrain(stone, px, units, strength = 1) {
  const c = makeCanvas(px, px), g = c.getContext('2d'), im = g.createImageData(px, px), d = im.data, f = GRAIN[stone], k = units / px;
  for (let j = 0, i = 0; j < px; j++) for (let n = 0; n < px; n++, i += 4) {
    const x = n * k, y = j * k, v = Math.max(-1, Math.min(1, f(x, y, (Math.floor(x / 100) + Math.floor(y / 100)) & 1)));
    if (v > 0) d[i] = d[i + 1] = d[i + 2] = 255;
    d[i + 3] = Math.round(Math.abs(v) * GRAIN_MAX * strength);
  }
  g.putImageData(im, 0, 0);
  return c;
}
const grainPicture = stone => keep(grainCache, stone, () => paintGrain(stone, GRAIN_PX, 800), 2);
const STAR_FLECKS = 150;
function paintStars(g, n, size, strength = 1) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(255,255,255,${(.14 + hash2(i, 3) * .2) * strength})`;
    g.beginPath(); g.arc(hash2(i, 1) * size, hash2(i, 2) * size, .9 + hash2(i, 4) * 1.3, 0, 7); g.fill();
  }
}
/* A sample of four squares for the Stone step. The grain is drawn stronger here, so it can be seen at this size. */
function stoneSample(theme, stone) {
  const c = makeCanvas(160, 160), g = c.getContext('2d');
  g.scale(.8, .8);
  g.fillStyle = theme.light; g.fillRect(0, 0, 200, 200);
  g.fillStyle = theme.dark; g.fillRect(100, 0, 100, 100); g.fillRect(0, 100, 100, 100);
  if (stone !== 'plain') { const gr = paintGrain(stone, 160, 200, 2.5); g.drawImage(gr, 0, 0, 200, 200); freeCanvas(gr); }
  if (stone === 'stars') paintStars(g, 24, 200, 2.5);
  return c;
}

/* ---------- Board picture ---------- */
function paintBoard(theme, size, thin, into) { // into: repaint this canvas instead of making a new one
  const F = thin ? FRAME_THIN : FRAME_FULL, all = 800 + 2 * F, c = into || makeCanvas(size, size), g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.scale(size / all, size / all);
  g.fillStyle = theme.frame; g.fillRect(0, 0, all, all);
  if (!thin) {
    g.strokeStyle = theme.trim;
    g.lineWidth = 2; g.strokeRect(6, 6, all - 12, all - 12);
    g.lineWidth = 4; g.strokeRect(F - 8, F - 8, 816, 816);
    const p = 4.5, m = F / 2 + 1 - 4 * p; // emblem squares
    g.fillStyle = theme.trim;
    for (let r = 0; r < 8; r++) {
      const bits = parseInt(theme.emblem.slice(r * 2, r * 2 + 2), 16);
      for (let q = 0; q < 8; q++) if (bits & (128 >> q)) for (const ox of [m - 1, all - m - 8 * p + 1]) for (const oy of [m - 1, all - m - 8 * p + 1]) g.fillRect(ox + q * p, oy + r * p, p + .3, p + .3);
    }
  }
  g.translate(F, F);
  g.fillStyle = '#14100c'; g.fillRect(-3, -3, 806, 806); // thin shadow line where the stone meets the frame
  g.fillStyle = theme.light; g.fillRect(0, 0, 800, 800);
  g.fillStyle = theme.dark;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) g.fillRect(x * 100, y * 100, 100, 100);
  if (theme.stone !== 'plain') { g.imageSmoothingQuality = 'high'; g.drawImage(grainPicture(theme.stone), 0, 0, 800, 800); }
  if (theme.stone === 'stars') paintStars(g, STAR_FLECKS, 800);
  return c;
}
const themeKey = (t, thin) => [t.light, t.dark, t.stone, t.frame, t.trim, t.emblem, thin].join();
/* Full-size pictures: at most two in memory. The canvas itself is handed over, so only one board can show it at a time. */
const fullCache = new Map(), smallCache = new Map();
const fullPicture = (t, thin) => keep(fullCache, themeKey(t, thin), () => paintBoard(t, FULL_PX, thin), 2);
/* Small pictures are copied from a saved one, so the same board can appear in several places. */
function smallPicture(t, thin) {
  const src = keep(smallCache, themeKey(t, thin), () => paintBoard(t, SMALL_PX, thin), 12), c = makeCanvas(SMALL_PX, SMALL_PX);
  c.getContext('2d').drawImage(src, 0, 0);
  return c;
}

/* Safari keeps a canvas's memory after it leaves the page. Call this before replacing a screen. */
function freePictures(root) {
  const kept = new Set(fullCache.values());
  root.querySelectorAll('canvas').forEach(c => { if (!kept.has(c)) freeCanvas(c); });
}

/* ---------- Marks ----------
   Each mark is drawn twice, cream and wider underneath, dark green on top, so one of the two shows on any stone.
   Each also has its own shape. x and y are the square's top left corner in units. */
function twoTone(shape, w, extra = '') {
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="${MARK_LIGHT}" stroke-width="${w + 7}">${shape}</g><g stroke="${MARK_DARK}" stroke-width="${w}" ${extra}>${shape}</g></g>`;
}
const ring = (x, y, r) => `<circle cx="${x + 50}" cy="${y + 50}" r="${r}"/>`;
const MARKS = {
  last: (x, y) => twoTone([[9, 9, 1, 1], [91, 9, -1, 1], [9, 91, 1, -1], [91, 91, -1, -1]].map(([a, b, h, v]) => `<path d="M${x + a + h * 20} ${y + b} H${x + a} V${y + b + v * 20}"/>`).join(''), 6),
  selected: (x, y) => twoTone(ring(x, y, 43), 7),
  // butt line ends keep the gaps open
  hint: (x, y) => `<g class="pulse">${twoTone(ring(x, y, 43), 7, 'stroke-dasharray="19.3 14.5" stroke-linecap="butt"')}</g>`,
  lesson: (x, y) => twoTone(`<rect x="${x + 13}" y="${y + 13}" width="74" height="74" rx="13"/>`, 6),
  found: (x, y) => `<g class="pop">${twoTone(ring(x, y, 41), 7)}<circle cx="${x + 80}" cy="${y + 20}" r="17" fill="${MARK_DARK}" stroke="${MARK_LIGHT}" stroke-width="4"/><path d="M${x + 72} ${y + 20} l6 7 l11 -13" fill="none" stroke="${MARK_LIGHT}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  move: (x, y) => `<circle cx="${x + 50}" cy="${y + 50}" r="15" fill="${MARK_DARK}" stroke="${MARK_LIGHT}" stroke-width="5"/>`,
  // a ring with four ticks, so it never looks like the selected piece
  capture: (x, y) => twoTone(`${ring(x, y, 42)}<path d="M${x + 50} ${y + 8} v11 M${x + 50} ${y + 92} v-11 M${x + 8} ${y + 50} h11 M${x + 92} ${y + 50} h-11"/>`, 6),
  check(x, y) {
    let d = ''; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = i % 2 ? 36 : 46; d += `${i ? 'L' : 'M'}${(x + 50 + Math.sin(a) * r).toFixed(1)} ${(y + 50 - Math.cos(a) * r).toFixed(1)} `; }
    return `<path d="${d}Z" fill="rgba(200,50,30,.5)"/>${twoTone(`<path d="${d}Z"/>`, 4)}`;
  },
  arrow(x1, y1, x2, y2) {
    const a = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1), at = (d, s) => `${(x1 + 50 + Math.cos(a) * d - Math.sin(a) * s).toFixed(1)} ${(y1 + 50 + Math.sin(a) * d + Math.cos(a) * s).toFixed(1)}`;
    const n = len - 38, d = `M${at(0, -7)} L${at(n, -7)} L${at(n, -22)} L${at(len - 6, 0)} L${at(n, 22)} L${at(n, 7)} L${at(0, 7)} Z`;
    return `<path d="${d}" fill="${MARK_DARK}" stroke="${MARK_LIGHT}" stroke-width="9" stroke-linejoin="round" paint-order="stroke"/>`;
  }
};
