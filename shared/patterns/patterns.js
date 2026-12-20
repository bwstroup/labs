/* Shared pattern engine (PAT-01): the maths and the drawing of fractals and patterns, kept once for every app.
   Used by Pattern Lab (Felix). Built so another app (Everett's pattern makers, later) can draw the same patterns with its own look.
   Everything takes plain settings: numbers for the maths (rows, angle, length, levels, corners, jump) and a colours object
   for the look. Nothing here knows about any app: no saving, no words, no sound.
   Load with <script src="../shared/patterns/patterns.js"></script>; it sets window.Patterns. */
(function (root) {
  'use strict';

  /* ---------- Pascal's triangle ---------- */
  /* Rows of Pascal's triangle with every entry taken mod k, so huge numbers never overflow. */
  function pascalMod(rows, k) {
    const out = [[1 % k]];
    for (let r = 1; r < rows; r++) { const p = out[r - 1], row = [1 % k]; for (let i = 1; i < r; i++) row.push((p[i - 1] + p[i]) % k); row.push(1 % k); out.push(row); }
    return out;
  }
  /* Exact rows (safe to read up to about row 55; above that the numbers lose digits). */
  function pascal(rows) {
    const out = [[1]];
    for (let r = 1; r < rows; r++) { const p = out[r - 1], row = [1]; for (let i = 1; i < r; i++) row.push(p[i - 1] + p[i]); row.push(1); out.push(row); }
    return out;
  }
  /* Which numbers to light: k is the number to divide by, lit(remainder) says if it is lit. */
  const PASCAL_SETS = [
    { id: 'odd', label: 'Odd', k: 2, lit: r => r !== 0 }, { id: 'even', label: 'Even', k: 2, lit: r => r === 0 },
    { id: 'd3', label: 'Divisible by 3', k: 3, lit: r => r === 0 }, { id: 'n3', label: 'Not divisible by 3', k: 3, lit: r => r !== 0 },
    { id: 'd5', label: 'Divisible by 5', k: 5, lit: r => r === 0 }, { id: 'n5', label: 'Not divisible by 5', k: 5, lit: r => r !== 0 }];

  /* ---------- chaos game ---------- */
  /* A small repeatable random number maker (xorshift): the same seed gives the same dots. */
  function rand(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  /* n corners evenly round a circle of radius 1, the first at the top. */
  function corners(n) { const c = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n; c.push([Math.cos(a), Math.sin(a)]); } return c; }
  /* One jump: pick a corner (with rule 'nosame', never the last one again), move `jump` of the way there. Returns the corner. */
  function chaosStep(st, C, jump, rule, rnd) {
    let i; do { i = Math.floor(rnd() * C.length); } while (rule === 'nosame' && C.length > 1 && i === st.last);
    st.x += (C[i][0] - st.x) * jump; st.y += (C[i][1] - st.y) * jump; st.last = i; return i;
  }
  /* A whole game: settings {corners, jump (0-1), rule 'any'|'nosame', seed, skip (first dots not drawn), keep (most dots kept)}. */
  function chaosGame(o) {
    const g = { C: corners(o.corners), jump: o.jump, rule: o.rule || 'any', rnd: rand(o.seed == null ? Date.now() : o.seed),
      st: { x: 0, y: 0, last: -1 }, dots: 0, pts: [], last: null, skip: o.skip == null ? 5 : o.skip, keep: o.keep || 400000 };
    /* n jumps. One jump remembers where it came from and which corner, so it can be drawn as a guide. */
    g.run = n => {
      if (n === 1) { const px = g.st.x, py = g.st.y, ci = chaosStep(g.st, g.C, g.jump, g.rule, g.rnd); g.last = [px, py, g.st.x, g.st.y, ci]; g.pts.push(g.st.x, g.st.y); g.dots++; return; }
      g.last = null;
      for (let i = 0; i < n; i++) { chaosStep(g.st, g.C, g.jump, g.rule, g.rnd); if (g.dots + i >= g.skip) g.pts.push(g.st.x, g.st.y); }
      g.dots += n; if (g.pts.length > g.keep) g.pts = g.pts.slice(g.pts.length - g.keep);
    };
    return g;
  }

  /* ---------- fractal tree ---------- */
  /* Segments [x1, y1, x2, y2, level]; the trunk runs from (0,0) up to (0,-1). angle in degrees, shrink 0-1. */
  function treeSegs(levels, angle, shrink) {
    const out = [], rad = angle * Math.PI / 180;
    const grow = (x, y, dir, len, lv) => { const x2 = x + Math.sin(dir) * len, y2 = y - Math.cos(dir) * len; out.push([x, y, x2, y2, lv]);
      if (lv + 1 < levels) { grow(x2, y2, dir - rad, len * shrink, lv + 1); grow(x2, y2, dir + rad, len * shrink, lv + 1); } };
    if (levels > 0) grow(0, 0, 0, 1, 0);
    return out;
  }

  /* ---------- drawing ---------- */
  /* Size a canvas to w x h CSS pixels, sharp on a Retina screen. Returns the 2-D context, scaled to CSS pixels. */
  function fit(cv, w, h) {
    const dpr = Math.min(2, (root.devicePixelRatio || 1));
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px';
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); return g;
  }
  const DEF = {
    pascal: { lit: '#FFD23F', dark: '#24357A', litText: '#14121F', darkText: '#C3CBEE', font: 'system-ui,sans-serif', ground: null },
    tree: { branch: '#F4F1E8', tip: '#FFD23F', ground: null },
    chaos: { dot: '#FFD23F', corner: '#F4F1E8', guide: '#F4F1E8', ring: '#14121F', ground: null }
  };
  const col = (kind, c) => Object.assign({}, DEF[kind], c || {});

  /* Pascal's triangle. o: {rows, set (an entry of PASCAL_SETS or its id), width, colors, numbers: 'auto'|true|false}.
     Returns {lit, all, showNum, geo} where geo lets an app turn a tap into a row and place (see pascalAt). */
  function drawPascal(cv, o) {
    const C = col('pascal', o.colors), R = o.rows, W = o.width, set = typeof o.set === 'string' ? PASCAL_SETS.find(x => x.id === o.set) : o.set;
    const cs = W / Math.max(R, 4), rh = cs * 0.9, H = Math.ceil(cs * Math.max(R, 4) * 0.9);
    const g = fit(cv, W, H); if (C.ground) { g.fillStyle = C.ground; g.fillRect(0, 0, W, H); }
    const M = pascalMod(R, set.k), showNum = o.numbers === 'auto' || o.numbers == null ? (cs >= 40 && R <= 16) : !!o.numbers, exact = showNum ? pascal(R) : null;
    let lit = 0, all = 0;
    for (let r = 0; r < R; r++) { const x0 = W / 2 - (r + 1) * cs / 2;
      for (let i = 0; i <= r; i++) { const on = set.lit(M[r][i]); lit += on; all++; const x = x0 + i * cs, y = r * rh;
        if (showNum) { g.fillStyle = on ? C.lit : C.dark; g.fillRect(x + 2, y + 2, cs - 4, rh - 4); g.fillStyle = on ? C.litText : C.darkText;
          const t = String(exact[r][i]); g.font = `700 ${Math.max(16, Math.min(22, cs / (t.length * 0.62 + 0.4)))}px ${C.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + cs / 2, y + rh / 2 + 1); }
        else { g.fillStyle = on ? C.lit : C.dark; const p = cs >= 6 ? Math.max(1, cs * 0.08) : 0; g.fillRect(x + p, y + p, cs - 2 * p, rh - 2 * p); } } }
    return { lit, all, showNum, geo: { cs, rh, R, W, H } };
  }
  /* Which row and place a tap at (x, y) on the canvas hits, or null. */
  function pascalAt(geo, x, y) { const r = Math.floor(y / geo.rh); if (r < 0 || r >= geo.R) return null; const i = Math.floor((x - (geo.W / 2 - (r + 1) * geo.cs / 2)) / geo.cs); return i < 0 || i > r ? null : { r, i }; }

  /* Fractal tree. o: {levels, angle (degrees), shrink (0-1), width, height (default 0.8 x width), colors, thick (trunk width at 600px)}.
     The last two levels take the tip colour. Returns {segs, tips}. */
  function drawTree(cv, o) {
    const C = col('tree', o.colors), W = o.width, H = Math.round(o.height || W * 0.8), pad = 16, segs = treeSegs(o.levels, o.angle, o.shrink);
    let x0 = 0, x1 = 0, y0 = -1, y1 = 0; for (const s of segs) { x0 = Math.min(x0, s[0], s[2]); x1 = Math.max(x1, s[0], s[2]); y0 = Math.min(y0, s[1], s[3]); y1 = Math.max(y1, s[1], s[3]); }
    const sc = Math.min((W - 2 * pad) / Math.max(x1 - x0, 0.01), (H - 2 * pad) / Math.max(y1 - y0, 0.01));
    const g = fit(cv, W, H); if (C.ground) { g.fillStyle = C.ground; g.fillRect(0, 0, W, H); } g.lineCap = 'round';
    const ox = W / 2 - (x0 + x1) / 2 * sc, oy = H - pad - y1 * sc, thick = o.thick || 10;
    for (const s of segs) { g.strokeStyle = s[4] >= o.levels - 2 && o.levels > 2 ? C.tip : C.branch; g.lineWidth = Math.max(1, thick * Math.pow(o.shrink, s[4]) * Math.min(1, W / 600));
      g.beginPath(); g.moveTo(ox + s[0] * sc, oy + s[1] * sc); g.lineTo(ox + s[2] * sc, oy + s[3] * sc); g.stroke(); }
    return { segs, tips: o.levels > 0 ? 2 ** (o.levels - 1) : 0 };
  }

  /* Chaos game picture. game: from chaosGame(). o: {width, colors}. The canvas is square. */
  function drawChaos(cv, game, o) {
    const Cl = col('chaos', o.colors), W = o.width, g = fit(cv, W, W); if (Cl.ground) { g.fillStyle = Cl.ground; g.fillRect(0, 0, W, W); }
    const toX = v => W / 2 + v * W * 0.46, toY = v => W / 2 + 0.04 * W + v * W * 0.46, P = game.pts, r = W > 500 ? 1.2 : 1;
    g.fillStyle = Cl.dot; for (let i = 0; i < P.length; i += 2) g.fillRect(toX(P[i]) - r / 2, toY(P[i + 1]) - r / 2, r, r);
    g.fillStyle = Cl.corner; game.C.forEach(c => { g.beginPath(); g.arc(toX(c[0]), toY(c[1]), Math.max(6, W * 0.012), 0, 7); g.fill(); });
    if (game.last) { const [px, py, qx, qy, ci] = game.last; g.strokeStyle = Cl.guide; g.lineWidth = 2; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(toX(px), toY(py)); g.lineTo(toX(game.C[ci][0]), toY(game.C[ci][1])); g.stroke(); g.setLineDash([]);
      g.fillStyle = Cl.dot; g.beginPath(); g.arc(toX(qx), toY(qy), 7, 0, 7); g.fill(); g.strokeStyle = Cl.ring; g.lineWidth = 2; g.stroke(); }
  }

  root.Patterns = { version: 1, pascal, pascalMod, PASCAL_SETS, pascalAt, rand, corners, chaosStep, chaosGame, treeSegs, fit, drawPascal, drawTree, drawChaos };
})(typeof window !== 'undefined' ? window : globalThis);
