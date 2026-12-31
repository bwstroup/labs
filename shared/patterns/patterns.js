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

  /* ---------- Koch snowflake ---------- */
  /* The closed edge of the snowflake after `level` steps, as points [x, y]. Level 0 is an equilateral triangle with sides 1,
     centred on (0, 0), point up. Each step replaces every side with four sides a third as long (a bump pointing out). */
  function kochPoints(level) {
    const h = Math.sqrt(3) / 2;
    let P = [[0, -2 * h / 3], [0.5, h / 3], [-0.5, h / 3]];
    for (let l = 0; l < level; l++) {
      const Q = [];
      for (let i = 0; i < P.length; i++) {
        const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length], dx = (bx - ax) / 3, dy = (by - ay) / 3;
        /* the bump: turn the middle third 60 degrees outward (points go clockwise on screen, so outward is to the left) */
        const c = 0.5, s = -Math.sqrt(3) / 2;
        Q.push([ax, ay], [ax + dx, ay + dy], [ax + dx + (dx * c - dy * s), ay + dy + (dx * s + dy * c)], [ax + 2 * dx, ay + 2 * dy]);
      }
      P = Q;
    }
    return P;
  }
  /* The numbers for one level, worked out exactly (not measured from the drawing): sides, each side's length and the
     whole edge (first side = side), and the area as a multiple of the first triangle: 1 + 3/5 (1 - (4/9)^level). */
  function kochStats(level, side) {
    side = side || 1;
    return { sides: 3 * 4 ** level, side: side / 3 ** level, perimeter: 3 * side * (4 / 3) ** level, area: 1 + 0.6 * (1 - (4 / 9) ** level) };
  }

  /* ---------- Sierpinski carpet ---------- */
  /* The holes cut after `level` steps in a square from (0, 0) to (1, 1), as [x, y, size]. Each step cuts every square
     left into 9 and takes out the middle one. */
  function carpetHoles(level) {
    const out = [];
    const cut = (x, y, s, l) => { if (l === 0) return; const t = s / 3; out.push([x + t, y + t, t]);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== 1 || j !== 1) cut(x + i * t, y + j * t, t, l - 1); };
    cut(0, 0, 1, level);
    return out;
  }
  /* Squares left 8^level, holes (8^level - 1) / 7, the part of the square left (8/9)^level. */
  function carpetStats(level) { return { squares: 8 ** level, holes: (8 ** level - 1) / 7, left: (8 / 9) ** level }; }

  /* ---------- seed spirals (phyllotaxis, Vogel's model) ---------- */
  const GOLDEN_ANGLE = 180 * (3 - Math.sqrt(5)); /* 137.5077... degrees: the smaller part of a circle cut in the golden ratio */
  /* Seed k (1 to n) sits at angle k x turn and distance sqrt(k) from the middle, so every seed gets the same room.
     Angles go counterclockwise with y pointing up (an app that draws with y down must flip y). Returns [x, y] per seed. */
  function seeds(n, turn) {
    const out = [], a = turn * Math.PI / 180;
    for (let k = 1; k <= n; k++) { const r = Math.sqrt(k); out.push([r * Math.cos(k * a), r * Math.sin(k * a)]); }
    return out;
  }
  /* If the turn is a simple fraction p/q of a full circle (q up to maxQ), the seeds line up on q straight arms: {p, q}. Else null. */
  function turnFraction(turn, maxQ) {
    maxQ = maxQ || 12;
    for (let q = 1; q <= maxQ; q++) { const p = turn * q / 360; if (Math.abs(p - Math.round(p)) < 1e-9) { const P = Math.round(p); return { p: P, q }; } }
    return null;
  }
  /* Seed spirals: where the eye joins each seed to its nearest neighbours. In a band of seeds where seeds k +- a and k +- b
     are always among seed k's 3 nearest neighbours, the seeds line up on spirals of two families: spiral i of family m is
     every seed in the band with k mod m = i, so there are exactly m spirals in family m.
     spiralBand(n, turn, a, b) walks in from the rim (seed n) and gives the first seed of that band (0 if seed n is not in it),
     and cw: whether each family turns clockwise going outward (as drawn with y up). */
  function spiralBand(n, turn, a, b) {
    const P = seeds(n, turn), near3 = k => { const d = []; for (let j = 0; j < n; j++) if (j !== k) d.push([(P[j][0] - P[k][0]) ** 2 + (P[j][1] - P[k][1]) ** 2, Math.abs(j - k)]);
      d.sort((x, y) => x[0] - y[0]); return d.slice(0, 3).map(x => x[1]); };
    const inBand = k => { const nb = near3(k); return nb.includes(a) && nb.includes(b); };
    if (!inBand(n - 1)) return { start: 0, cw: {} };
    let k = n - 1; while (k > 0 && inBand(k - 1)) k--;
    const cw = m => ((m * turn) % 360 + 360) % 360 > 180;
    return { start: k + 1, cw: { [a]: cw(a), [b]: cw(b) } };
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

  /* Koch snowflake. o: {level, width, colors: {fill, edge, ring, ground}}. A dashed ring marks the circle round the first
     triangle: the snowflake never leaves it. The canvas is square. Returns {sides}. */
  function drawKoch(cv, o) {
    const C = Object.assign({ fill: '#C9DDD3', edge: '#2F5D4B', ring: '#A8704F', ground: null }, o.colors || {}), W = o.width, g = fit(cv, W, W);
    if (C.ground) { g.fillStyle = C.ground; g.fillRect(0, 0, W, W); }
    const R = 1 / Math.sqrt(3), sc = W * 0.46 / R, cx = W / 2, cy = W / 2, P = kochPoints(o.level);
    g.setLineDash([7, 7]); g.strokeStyle = C.ring; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R * sc, 0, 2 * Math.PI); g.stroke(); g.setLineDash([]);
    g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(cx + x * sc, cy + y * sc) : g.moveTo(cx + x * sc, cy + y * sc)); g.closePath();
    g.fillStyle = C.fill; g.fill(); g.strokeStyle = C.edge; g.lineWidth = o.level >= 5 ? 1.2 : 2; g.lineJoin = 'round'; g.stroke();
    return { sides: P.length };
  }
  /* Sierpinski carpet. o: {level, width, colors: {fill, hole, ground}}. The canvas is square. Returns {holes}. */
  function drawCarpet(cv, o) {
    const C = Object.assign({ fill: '#2F5D4B', hole: '#F6F7F3', ground: null }, o.colors || {}), W = o.width, g = fit(cv, W, W), pad = 8, s = W - 2 * pad;
    if (C.ground) { g.fillStyle = C.ground; g.fillRect(0, 0, W, W); }
    g.fillStyle = C.fill; g.fillRect(pad, pad, s, s); g.fillStyle = C.hole;
    const H = carpetHoles(o.level); for (const [x, y, t] of H) g.fillRect(pad + x * s, pad + y * s, t * s, t * s);
    return { holes: H.length };
  }
  /* Seeds. o: {n, turn, width, colors: {seed, ground}, color(k) (optional, a colour per seed or null), size (seed size, 0-1),
     fill (how much of the half-width the seeds fill, default 0.47), before(g, pts, sc) (optional: draws under the seeds)}.
     Draws with y up, so the turns go counterclockwise as in seeds(). Returns geo for seedAt. The canvas is square. */
  function drawSeeds(cv, o) {
    const C = Object.assign({ seed: '#2F5D4B', ground: null }, o.colors || {}), W = o.width, g = fit(cv, W, W), P = seeds(o.n, o.turn);
    if (C.ground) { g.fillStyle = C.ground; g.fillRect(0, 0, W, W); }
    const R = Math.sqrt(Math.max(o.n, 1)) + 0.7, sc = W * (o.fill || 0.47) / R, rr = Math.max(1.2, sc * (o.size || 0.46));
    const pts = P.map(([x, y]) => [W / 2 + x * sc, W / 2 - y * sc]);
    if (o.before) { g.save(); o.before(g, pts, sc); g.restore(); }
    pts.forEach(([X, Y], i) => { const c = o.color ? o.color(i + 1) : null;
      g.fillStyle = c || C.seed; g.beginPath(); g.arc(X, Y, rr, 0, 2 * Math.PI); g.fill(); });
    return { pts, rr, W };
  }
  /* Which seed (1 to n) a tap at (x, y) hits, or 0. from: the first seed that can be tapped. */
  function seedAt(geo, x, y, from) {
    let best = 0, bd = (geo.rr * 1.6) ** 2;
    geo.pts.forEach(([X, Y], i) => { if (i + 1 < (from || 1)) return; const d = (X - x) ** 2 + (Y - y) ** 2; if (d < bd) { bd = d; best = i + 1; } });
    return best;
  }

  root.Patterns = { version: 2, kochPoints, kochStats, carpetHoles, carpetStats, GOLDEN_ANGLE, seeds, turnFraction, spiralBand, drawKoch, drawCarpet, drawSeeds, seedAt, pascal, pascalMod, PASCAL_SETS, pascalAt, rand, corners, chaosStep, chaosGame, treeSegs, fit, drawPascal, drawTree, drawChaos };
})(typeof window !== 'undefined' ? window : globalThis);
