/* Turns every ready-made piece into points for Piece Work. Run: node chess-lab/outlines/build.js
   Writes piece-outlines.js. Run it again only if pieces.js changes.
   How: fill the piece's parts, walk around the edge, then find the fewest points and curves, on half squares, that stay close to it.
   Rooks get more points, because their corners are what makes them rooks.
   One half square is 2.5 units of the 100 unit piece box. Pieces that match their mirror image keep only the right half. */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const APP = path.join(__dirname, '..');
/* Listed by hand: square battlements that the tracer rounds off. */
const BY_HAND = { Classic: { r: [[20, 7], [22, 7], [22, 11], [24, 11], [24, 7], [29, 7], [29, 17], [28, 17], [28, 20], [26, 20], [27, 32]] } };

function inPage({ PIECE_SETS, PIECE_BASE, BY_HAND }) {
  const R = 8, N = 100 * R, NS = 'http://www.w3.org/2000/svg';
  const holder = document.body.appendChild(document.createElementNS(NS, 'svg')); holder.setAttribute('viewBox', '0 0 100 100');
  const canvas = () => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true }); x.scale(R, R); return x; };
  /* Every element as a list of subpaths, each a list of points in piece units. */
  const sample = el => {
    const parts = el.tagName === 'path' ? el.getAttribute('d').split(/(?=M)/).filter(s => s.trim()) : [null], m = holder.getCTM().inverse().multiply(el.getCTM());
    return parts.map(d => {
      let e = el; if (d) { e = document.createElementNS(NS, 'path'); e.setAttribute('d', d); }
      const L = e.getTotalLength(), n = Math.max(8, Math.ceil(L * 2)), out = [];
      for (let i = 0; i <= n; i++) { const p = e.getPointAtLength(L * i / n); out.push([p.x * m.a + m.e, p.y * m.d + m.f]); }
      return out;
    });
  };
  const bits = x => { const d = x.getImageData(0, 0, N, N).data, b = new Uint8Array(N * N); for (let i = 0; i < b.length; i++) b[i] = d[i * 4 + 3] > 127 ? 1 : 0; return b; };
  const alike = (a, b) => { let i = 0, u = 0; for (let k = 0; k < a.length; k++) { i += a[k] & b[k]; u += a[k] | b[k]; } return u ? i / u : 1; };
  const flip = b => { const o = new Uint8Array(b.length); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) o[y * N + x] = b[y * N + N - 1 - x]; return o; };
  /* Keep the largest connected part. */
  const largest = b => {
    const seen = new Uint8Array(b.length); let best = [];
    for (let s = 0; s < b.length; s++) { if (!b[s] || seen[s]) continue; const q = [s]; seen[s] = 1; for (let i = 0; i < q.length; i++) { const k = q[i], x = k % N; for (const n of [x ? k - 1 : -1, x < N - 1 ? k + 1 : -1, k - N, k + N]) if (n >= 0 && n < b.length && b[n] && !seen[n]) { seen[n] = 1; q.push(n); } } if (q.length > best.length) best = q; }
    const o = new Uint8Array(b.length); best.forEach(k => { o[k] = 1; }); return o;
  };
  /* Grow by r units, then shrink by r: gaps narrower than 2r close, everything else stays. */
  const away = b => { const f = Float32Array.from(b, v => (v ? 0 : 1e6)), at = (k, n, c) => { if (f[n] + c < f[k]) f[k] = f[n] + c; }, Q = Math.SQRT2; for (let y = 1; y < N; y++) for (let x = 1; x < N - 1; x++) { const k = y * N + x; at(k, k - 1, 1); at(k, k - N, 1); at(k, k - N - 1, Q); at(k, k - N + 1, Q); } for (let y = N - 2; y >= 0; y--) for (let x = N - 2; x > 0; x--) { const k = y * N + x; at(k, k + 1, 1); at(k, k + N, 1); at(k, k + N + 1, Q); at(k, k + N - 1, Q); } return f; };
  const bridge = (b, r) => { const big = Uint8Array.from(away(b), v => (v <= r * R ? 1 : 0)); return Uint8Array.from(away(big.map(v => 1 - v)), v => (v > r * R ? 1 : 0)); };
  /* Walk the outside edge clockwise from the top left pixel. Returns corners in piece units. */
  const walk = b => {
    const at = (x, y) => x >= 0 && y >= 0 && x < N && y < N && b[y * N + x]; let s = b.indexOf(1), x = s % N, y = (s / N) | 0; const x0 = x, y0 = y, out = []; let d = 0;
    do {
      out.push([x / R, y / R]);
      const [l, r] = [[[x, y - 1], [x, y]], [[x, y], [x - 1, y]], [[x - 1, y], [x - 1, y - 1]], [[x - 1, y - 1], [x, y - 1]]][d];
      if (at(...l)) d = (d + 3) % 4; else if (!at(...r)) d = (d + 1) % 4;
      x += [1, 0, -1, 0][d]; y += [0, 1, 0, -1][d];
    } while (x !== x0 || y !== y0);
    return out;
  };
  const thin = (pts, step) => { const o = [pts[0]]; for (const p of pts) if (Math.hypot(p[0] - o.at(-1)[0], p[1] - o.at(-1)[1]) >= step) o.push(p); if (o.at(-1) !== pts.at(-1)) o.push(pts.at(-1)); return o; };
  const seg = (a, b, p) => { const vx = b[0] - a[0], vy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(a[0] + t * vx - p[0], a[1] + t * vy - p[1]); };
  const bend = (a, c, b, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; });
  const miss = (line, run) => { let s = 0; for (const p of run) { let m = 1e9; for (let i = 1; i < line.length; i++) m = Math.min(m, seg(line[i - 1], line[i], p)); s += m * m; } return s / run.length; };
  /* The fewest snapped points that follow the edge. All in half squares. */
  const fit = (edge, curves, cost) => {
    const E = thin(edge.map(p => [p[0] / 2.5, p[1] / 2.5]), .4), S = E.map(p => p.map(Math.round)), best = [{ c: 0 }];
    for (let j = 1; j < E.length; j++) {
      best[j] = { c: 1e9 };
      for (let i = Math.max(0, j - 70); i < j; i++) {
        const a = S[i], b = S[j]; if (a[0] === b[0] && a[1] === b[1]) { if (j - i > 3) continue; if (best[i].c < best[j].c) best[j] = { c: best[i].c + .001, i, skip: true }; continue; }
        const run = E.slice(i, j + 1), w = run.length / 6, try1 = (line, h, extra) => { const c = best[i].c + cost + extra + miss(line, run) * w * 9; if (c < best[j].c) best[j] = { c, i, h }; };
        try1([a, b], null, 0);
        if (curves && j - i > 3) {
          // least squares for the pull point, by distance along the edge
          let len = [0]; for (let k = 1; k < run.length; k++) len.push(len[k - 1] + Math.hypot(run[k][0] - run[k - 1][0], run[k][1] - run[k - 1][1]));
          let sw = 0, sx = 0, sy = 0; run.forEach((p, k) => { const t = len[k] / len.at(-1), u = 1 - t, q = 2 * u * t; sw += q * q; sx += q * (p[0] - u * u * a[0] - t * t * b[0]); sy += q * (p[1] - u * u * a[1] - t * t * b[1]); });
          const h = [Math.round(sx / sw), Math.round(sy / sw)];
          if (h.every(v => v >= -10 && v <= 50)) try1(bend(a, h, b), h, .15);
        }
      }
    }
    const out = []; let j = E.length - 1; while (j > 0) { if (!best[j].skip) out.unshift(best[j].h ? [...S[j], ...best[j].h] : S[j]); j = best[j].i; } out.unshift(S[0]); return out;
  };
  const result = {}, report = [];
  for (const set of Object.values(PIECE_SETS)) for (const t in set.pieces) {
    holder.innerHTML = set.pieces[t];
    const els = [...holder.querySelectorAll('path,rect,circle,ellipse')], kind = e => e.getAttribute('class') || '', X = canvas(), D = canvas();
    const trace = (x, p) => { p.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))); };
    // symbols: the back layer is the outline; every other set: all the filled parts together
    for (const e of els) { if (/[de]/.test(kind(e)) || (set.base === false && kind(e) !== 'u')) continue; X.beginPath(); sample(e).forEach(p => trace(X, p)); X.fill('nonzero'); }
    D.lineWidth = 2.6; for (const e of els) { if (kind(e) === 'd') { D.beginPath(); sample(e).forEach(p => trace(D, p)); D.stroke(); } if (kind(e) === 'e') { D.beginPath(); trace(D, sample(e)[0]); D.fill(); } }
    const cut = b => { for (let k = 80 * R * N; k < b.length; k++) b[k] = 0; return b; }, size = b => b.reduce((n, v) => n + v, 0);
    // parts with a gap between them (a hull and its sails) are joined by the smallest bridge that does it
    const raw = bits(X); let B = largest(cut(raw.slice())); for (const r of [1.7, 2.6, 3.3]) if (size(B) < .97 * size(cut(raw.slice()))) B = largest(cut(bridge(raw, r)));
    // edges of one part on top of another (a collar, a ring) become lines, where they are inside the piece and not covered
    const inner = [], deep = away(B.map(v => 1 - v)), filled = els.filter(e => !/[de]/.test(kind(e)));
    if (set.base) filled.forEach((e, i) => {
      const over = filled.slice(i + 1).map(f => { const p = new Path2D(); sample(f).forEach(q => { q.forEach((v, j) => (j ? p.lineTo(...v) : p.moveTo(...v))); p.closePath(); }); return p; });
      for (const p of sample(e)) { let run = []; const end = () => { if (run.length > 8) inner.push(run); run = []; }; for (const q of p) { const k = Math.min(N - 1, Math.round(q[1] * R)) * N + Math.min(N - 1, Math.round(q[0] * R)); D.setTransform(1, 0, 0, 1, 0, 0); if (q[1] < 78 && deep[k] > 2 * R && !over.some(o => D.isPointInPath(o, ...q))) run.push(q); else end(); } end(); }
    });
    D.setTransform(R, 0, 0, R, 0, 0); inner.forEach(r => { D.beginPath(); trace(D, r); D.stroke(); });
    const even = alike(B, flip(B)) > .97, mirror = even && (d => alike(d, flip(d)) > .8)(bits(D));
    let H = B; if (even) { H = B.map((v, k) => (k % N >= N / 2 ? v : 0)); H = largest(H); }
    let edge = walk(H);
    const turnTo = i => { edge = [...edge.slice(i), ...edge.slice(0, i)]; };
    if (even) { // from the top of the center line, around the right, to the bottom
      const mid = edge.map((p, i) => [p, i]).filter(([p]) => p[0] === 50); mid.sort((a, b) => a[0][1] - b[0][1]); turnTo(mid[0][1]);
      const low = mid.at(-1)[0]; edge = edge.slice(0, edge.indexOf(low) + 1);
      while (edge.length > 2 && edge.at(-1)[1] === 80 && edge.at(-2)[1] === 80) edge.pop();
    } else { // from the left of the base, over the top, to the right of the base
      let l = -1; edge.forEach((p, i) => { if (p[1] === 80 && (l < 0 || p[0] < edge[l][0])) l = i; }); turnTo(l);
      let r = 0; edge.forEach((p, i) => { if (p[1] === 80 && p[0] > edge[r][0]) r = i; }); edge = edge.slice(0, r + 1);
    }
    const half = (BY_HAND[set.name] || {})[t] || fit(edge, true, t === 'r' ? .15 : .45), flipped = v => 40 - v;
    // the outline matches its mirror image but a detail does not (a bishop's slot): list both sides, exactly alike
    const pts = even && !mirror ? [...half.map((p, i) => { const f = half[i + 1]; return f && f.length > 2 ? [flipped(p[0]), p[1], flipped(f[2]), f[3]] : [flipped(p[0]), p[1]]; }).reverse(), ...half.slice(half[0][0] === 20 ? 1 : 0)] : half, lines = [], dots = [], h = v => Math.round(v / 2.5);
    for (const e of els) {
      if (kind(e) === 'e') { const p = sample(e)[0], q = [0, 1].map(k => (Math.min(...p.map(v => v[k])) + Math.max(...p.map(v => v[k]))) / 2); if (!mirror || q[0] >= 49.5) dots.push(q.map(h)); }
    }
    for (const list of [...els.filter(e => kind(e) === 'd').map(sample), inner]) for (const p of list) {
      {
        const runs = [[]]; for (const q of p) { if (mirror && q[0] < 49.9) { if (runs.at(-1).length) runs.push([]); } else runs.at(-1).push(q); }
        for (const r of runs) if (r.length > 1) { const f = fit(r, false, .35).flat(); if (f.length >= 4) lines.push(f); }
      }
    }
    (result[set.name] = result[set.name] || {})[t] = { mirror, pts, lines, dots };
    // how close: overlap divided by combined area
    const full = half, Y = canvas(), go = q => q.map(v => v * 2.5); Y.beginPath(); Y.moveTo(...go(full[0].slice(0, 2)));
    for (let i = 1; i < full.length; i++) { const p = go(full[i]); p.length > 2 ? Y.quadraticCurveTo(p[2], p[3], p[0], p[1]) : Y.lineTo(p[0], p[1]); }
    if (even) { Y.lineTo(50, go(full.at(-1))[1]); Y.lineTo(50, go(full[0])[1]); } Y.closePath(); Y.fill();
    report.push([set.name, t, mirror, pts.length, lines.length, dots.length, +alike(H, bits(Y)).toFixed(3)]);
  }
  return { result, report };
}

(async () => {
  const sets = eval(fs.readFileSync(path.join(APP, 'pieces.js'), 'utf8') + ';({ PIECE_SETS, PIECE_BASE })');
  const browser = await chromium.launch(), page = await browser.newPage(); await page.setContent('<body></body>');
  const { result, report } = await page.evaluate(inPage, { ...sets, BY_HAND }); await browser.close();
  const rows = Object.entries(result).map(([s, ps]) => `  ${s}: {\n${Object.entries(ps).map(([t, d]) => `    ${t}: ${JSON.stringify(d)}`).join(',\n')}\n  }`);
  fs.writeFileSync(path.join(APP, 'piece-outlines.js'), `/* Every ready-made piece as points for Piece Work. Made from pieces.js by outlines/build.js: do not edit by hand.\n   Numbers are half squares, 0 to 40. A point is [x, y], or [x, y, pull x, pull y] when the line reaching it is curved.\n   mirror: only the right half is listed. lines: x and y in turn. dots: x and y. */\nconst PIECE_OUTLINES = {\n${rows.join(',\n')}\n};\n`);
  report.forEach(r => console.log(r.join(' '))); console.log('lowest match', Math.min(...report.map(r => r[6])));
})();
