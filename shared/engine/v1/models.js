/* Shared card engine: math models for the graph playground.
   Pure math, no page code, so the same file runs in the browser and in the Node tests.
   A topic card picks a model by name and sets it up with data (see content/topics/*.json).
   Each model gives: init(cfg) -> state, controls(cfg) -> slider/choice list,
   scene(cfg, state) -> what to draw, drag(cfg, state, x, y) -> new state. */
(function (root) {
  const PI = Math.PI;
  const N = {}; // numeric helpers

  N.deriv = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
  N.simpson = (f, a, b, n = 600) => {
    if (a === b) return 0;
    n += n % 2;
    const h = (b - a) / n;
    let s = f(a) + f(b);
    for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
    return (s * h) / 3;
  };
  N.fact = n => (n < 2 ? 1 : n * N.fact(n - 1));
  N.taylorSin = (x, terms) => {
    let s = 0;
    for (let k = 0; k < terms; k++) s += ((k % 2 ? -1 : 1) * x ** (2 * k + 1)) / N.fact(2 * k + 1);
    return s;
  };
  N.squareWave = x => {
    const t = ((x % (2 * PI)) + 2 * PI) % (2 * PI);
    if (Math.abs(t) < 1e-12 || Math.abs(t - PI) < 1e-12) return 0;
    return t < PI ? 1 : -1;
  };
  N.fourierSquare = (x, waves) => {
    let s = 0;
    for (let k = 1; k <= waves; k++) { const n = 2 * k - 1; s += Math.sin(n * x) / n; }
    return (4 / PI) * s;
  };
  N.maxOn = (f, a, b, n = 4000) => {
    let m = -Infinity;
    for (let i = 0; i <= n; i++) m = Math.max(m, f(a + ((b - a) * i) / n));
    return m;
  };
  // Path from (0,0) to (1,1) with a bend: y = x + bend * sin(pi x)
  N.bentPath = (x, bend) => x + bend * Math.sin(PI * x);
  N.bentSlope = (x, bend) => 1 + bend * PI * Math.cos(PI * x);
  N.pathLength = bend => N.simpson(x => Math.sqrt(1 + N.bentSlope(x, bend) ** 2), 0, 1, 2000);

  // Number display: fixed decimals, true minus sign, no "−0.00"
  const fmt = (v, d = 2) => {
    const s = (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d);
    return s.replace('-', '−');
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const snap = (v, step) => Math.round(v / step) * step;

  const PI_TICKS = (from, to) => {
    const names = { '-2': '−2π', '-1.5': '−1½π', '-1': '−π', '-0.5': '−½π', '0.5': '½π', '1': 'π', '1.5': '1½π', '2': '2π' };
    const out = [];
    for (let k = Math.ceil(from / (PI / 2)); k * (PI / 2) <= to + 1e-9; k++) {
      if (k === 0) continue;
      const key = String(k / 2);
      if (names[key]) out.push([(k * PI) / 2, names[key]]);
    }
    return out;
  };
  const NUM_TICKS = (from, to, step) => {
    const out = [];
    for (let v = Math.ceil(from / step) * step; v <= to + 1e-9; v += step) if (Math.abs(v) > 1e-9) out.push([v, fmt(v, step < 1 ? 1 : 0)]);
    return out;
  };

  const M = {};

  /* Turning wheel: a point on a circle of radius 1, linked to the sine graph. Drag on the circle or the graph. */
  M['wheel-sine'] = {
    init: cfg => ({ angle: cfg.angle ?? PI / 3 }),
    controls: () => [{ key: 'angle', label: 'Angle turned (radians)', min: 0, max: 2 * PI, step: 0.01, d: 2 }],
    scene(cfg, s) {
      const a = s.angle;
      return {
        circle: { angle: a },
        x: [0, 2 * PI], y: [-1.25, 1.25], xticks: PI_TICKS(0, 2 * PI), yticks: [[1, '1'], [-1, '−1']],
        curves: [{ f: x => Math.sin(x), to: a, cls: 'main' }, { f: x => Math.sin(x), cls: 'ghost' }],
        dots: [{ x: a, y: Math.sin(a), cls: 'handle' }],
        handle: { x: a, y: Math.sin(a), drag: 'x' },
        readout: `Angle ${fmt(a)} radians · across cos = ${fmt(Math.cos(a))} · height <b>sin = ${fmt(Math.sin(a))}</b>`,
        eq: `(<i>x</i>, <i>y</i>) = (cos ${fmt(a)}, sin ${fmt(a)}) = (${fmt(Math.cos(a))}, ${fmt(Math.sin(a))})`
      };
    },
    drag: (cfg, s, x) => ({ ...s, angle: clamp(x, 0, 2 * PI) }),
    dragCircle: (cfg, s, ang) => ({ ...s, angle: ((ang % (2 * PI)) + 2 * PI) % (2 * PI) })
  };

  /* Secant on sine from 0 to h: its slope sin(h)/h settles on 1 as h shrinks. */
  M['secant-limit'] = {
    init: cfg => ({ h: cfg.h ?? 1 }),
    controls: () => [{ key: 'h', label: 'Gap h', min: 0.01, max: 1.5, step: 0.01, d: 2 }],
    scene(cfg, s) {
      const h = s.h, m = Math.sin(h) / h;
      return {
        x: [-0.4, 1.8], y: [-0.4, 1.3], xticks: NUM_TICKS(-0.4, 1.8, 0.5), yticks: NUM_TICKS(-0.4, 1.3, 0.5),
        curves: [{ f: Math.sin, cls: 'main' }],
        lines: [
          { x1: -0.4, y1: -0.4, x2: 1.3, y2: 1.3, cls: 'ghost' },
          { x1: -0.4, y1: -0.4 * m, x2: 1.8, y2: 1.8 * m, cls: 'tool' }
        ],
        dots: [{ x: 0, y: 0, cls: 'fixed' }, { x: h, y: Math.sin(h), cls: 'handle' }],
        handle: { x: h, y: Math.sin(h), drag: 'x' },
        readout: `Gap h = ${fmt(h)} · secant slope <b>sin h / h = ${fmt(m, 4)}</b>`,
        eq: `<span class="fr"><span>sin ${fmt(h)}</span><span>${fmt(h)}</span></span> = ${fmt(m, 4)}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, h: clamp(snap(x, 0.01), 0.01, 1.5) })
  };

  /* Tangent line on a curve; the slope is traced on a second curve. */
  const FNS = {
    sin: { f: Math.sin, d: Math.cos, name: 'sin x', dname: 'cos x', x: [0, 2 * PI], y: [-1.3, 1.3], ticks: 'pi' },
    square: { f: x => x * x, d: x => 2 * x, name: 'x²', dname: '2x', x: [-2, 2], y: [-4.2, 4.2], ticks: 1 }
  };
  M['tangent'] = {
    init: cfg => ({ fn: cfg.fn || 'sin', x: cfg.x ?? 1.05 }),
    controls: cfg => [{ key: 'fn', label: 'Curve', choices: (cfg.choices || ['sin', 'square']).map(k => [k, FNS[k].name]) }],
    scene(cfg, s) {
      const F = FNS[s.fn], x = clamp(s.x, F.x[0], F.x[1]), y = F.f(x), m = F.d(x), L = (F.x[1] - F.x[0]) * 0.16;
      const st = F.ticks === 'pi' ? PI_TICKS(F.x[0], F.x[1]) : NUM_TICKS(F.x[0], F.x[1], F.ticks);
      return {
        x: F.x, y: F.y, xticks: st, yticks: F.ticks === 'pi' ? [[1, '1'], [-1, '−1']] : NUM_TICKS(-4, 4, 2),
        curves: [{ f: F.d, cls: 'second' }, { f: F.f, cls: 'main' }],
        lines: [{ x1: x - L, y1: y - m * L, x2: x + L, y2: y + m * L, cls: 'tool' }],
        dots: [{ x, y: m, cls: 'trace' }, { x, y, cls: 'handle' }],
        handle: { x, y, drag: 'x' },
        legend: [['main', F.name], ['second', 'its slope, ' + F.dname]],
        readout: `At x = ${fmt(x)}: height ${fmt(y)} · <b>slope ${fmt(m)}</b>`,
        eq: `slope of ${F.name} at ${fmt(x)} = ${F.dname.replace('x', '(' + fmt(x) + ')')} = ${fmt(m)}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, x }),
    test: { 'sin slope at 0': [FNS.sin.d(0), 1], 'numeric sin slope at 0': [N.deriv(Math.sin, 0), 1] }
  };

  /* Area under x squared from 0 to b, with the fundamental theorem readout. */
  M['area'] = {
    init: cfg => ({ b: cfg.b ?? 2 }),
    controls: () => [{ key: 'b', label: 'Right edge b', min: 0, max: 3, step: 0.01, d: 2 }],
    scene(cfg, s) {
      const f = x => x * x, b = s.b, A = N.simpson(f, 0, b);
      return {
        x: [-0.3, 3.3], y: [-0.8, 10], xticks: NUM_TICKS(0, 3, 1), yticks: NUM_TICKS(0, 9, 3),
        area: { f, a: 0, b },
        curves: [{ f, cls: 'main' }],
        lines: [{ x1: b, y1: 0, x2: b, y2: f(b), cls: 'tool' }],
        dots: [{ x: b, y: f(b), cls: 'handle' }],
        handle: { x: b, y: f(b), drag: 'x' },
        readout: `Shaded area <b>${fmt(A)}</b> · rate it grows = height at the edge = ${fmt(f(b))}`,
        eq: `<span class="int">∫<span class="lims"><span>${fmt(b)}</span><span>0</span></span></span><i>x</i>² d<i>x</i> = <span class="fr"><span>${fmt(b)}³</span><span>3</span></span> = ${fmt(b ** 3 / 3)}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, b: clamp(snap(x, 0.01), 0, 3) })
  };

  /* Taylor polynomial of sine with a chosen number of terms. */
  const taylorEq = terms => {
    const parts = [];
    for (let k = 0; k < terms; k++) {
      const n = 2 * k + 1, sign = k === 0 ? '' : k % 2 ? ' − ' : ' + ';
      parts.push(sign + (n === 1 ? '<i>x</i>' : `<span class="fr"><span><i>x</i><sup>${n}</sup></span><span>${n}!</span></span>`));
    }
    return 'sin <i>x</i> ≈ ' + parts.join('');
  };
  M['taylor-sin'] = {
    init: cfg => ({ terms: cfg.terms ?? 2, x: cfg.x ?? 2 }),
    controls: () => [{ key: 'terms', label: 'Terms', min: 1, max: 7, step: 1, d: 0 }],
    scene(cfg, s) {
      const P = x => N.taylorSin(x, s.terms), x = s.x;
      return {
        x: [-7, 7], y: [-2.2, 2.2], xticks: PI_TICKS(-7, 7), yticks: [[1, '1'], [-1, '−1']],
        curves: [{ f: Math.sin, cls: 'main' }, { f: P, cls: 'second' }],
        dots: [{ x, y: P(x), cls: 'trace' }, { x, y: Math.sin(x), cls: 'handle' }],
        handle: { x, y: Math.sin(x), drag: 'x' },
        legend: [['main', 'sin x'], ['second', 'the polynomial']],
        readout: `At x = ${fmt(x)}: sin x = ${fmt(Math.sin(x), 4)} · polynomial = ${fmt(P(x), 4)} · <b>gap ${fmt(Math.abs(P(x) - Math.sin(x)), 4)}</b>`,
        eq: taylorEq(s.terms)
      };
    },
    drag: (cfg, s, x) => ({ ...s, x: clamp(x, -7, 7) })
  };

  /* Square wave built from odd sine waves. */
  M['fourier-square'] = {
    init: cfg => ({ waves: cfg.waves ?? 3, x: cfg.x ?? PI / 2 }),
    controls: () => [{ key: 'waves', label: 'Sine waves added', min: 1, max: 25, step: 1, d: 0 }],
    scene(cfg, s) {
      const S = x => N.fourierSquare(x, s.waves), x = s.x;
      const peak = N.maxOn(S, 0, PI, 3000);
      const terms = [];
      for (let k = 1; k <= Math.min(s.waves, 3); k++) { const n = 2 * k - 1; terms.push(n === 1 ? 'sin <i>x</i>' : `<span class="fr"><span>sin ${n}<i>x</i></span><span>${n}</span></span>`); }
      let tail = '';
      if (s.waves === 4) tail = ` + <span class="fr"><span>sin 7<i>x</i></span><span>7</span></span>`;
      else if (s.waves > 4) { const n = 2 * s.waves - 1; tail = ` + ⋯ + <span class="fr"><span>sin ${n}<i>x</i></span><span>${n}</span></span>`; }
      return {
        x: [0, 2 * PI], y: [-1.45, 1.45], xticks: PI_TICKS(0, 2 * PI), yticks: [[1, '1'], [-1, '−1']],
        curves: [{ f: N.squareWave, cls: 'ghost', steps: true }, { f: S, cls: 'second', n: 900 }],
        dots: [{ x, y: S(x), cls: 'handle' }],
        handle: { x, y: S(x), drag: 'x' },
        legend: [['ghost', 'square wave'], ['second', 'sum of ' + s.waves + (s.waves === 1 ? ' wave' : ' waves')]],
        readout: `At x = ${fmt(x)}: sum = ${fmt(S(x), 3)} · <b>highest point ${fmt(peak, 3)}</b>`,
        eq: `<span class="fr"><span>4</span><span>π</span></span>(${terms.join(' + ')}${tail})`
      };
    },
    drag: (cfg, s, x) => ({ ...s, x: clamp(x, 0, 2 * PI) })
  };

  /* Paths from A to B: bend the path and watch its length. */
  M['bent-path'] = {
    init: cfg => ({ bend: cfg.bend ?? 0.25 }),
    controls: () => [{ key: 'bend', label: 'Bend', min: -0.4, max: 0.4, step: 0.01, d: 2 }],
    scene(cfg, s) {
      const L = N.pathLength(s.bend);
      return {
        x: [-0.9, 1.9], y: [-0.5, 1.5], xticks: NUM_TICKS(0, 1, 0.5), yticks: NUM_TICKS(-0.5, 1.5, 0.5), equal: true,
        curves: [{ f: x => x, cls: 'ghost', from: 0, to: 1 }, { f: x => N.bentPath(x, s.bend), cls: 'main', from: 0, to: 1 }],
        dots: [{ x: 0, y: 0, cls: 'fixed', label: 'A', lx: -22, ly: 22 }, { x: 1, y: 1, cls: 'fixed', label: 'B' }, { x: 0.5, y: 0.5 + s.bend, cls: 'handle' }],
        handle: { x: 0.5, y: 0.5 + s.bend, drag: 'y' },
        readout: `Bend ${fmt(s.bend)} · <b>length ${fmt(L, 4)}</b> · straight line ${fmt(Math.SQRT2, 4)}`,
        eq: `<i>S</i> = <span class="int">∫<span class="lims"><span>1</span><span>0</span></span></span>√<span class="ov">1 + <i>y</i>′²</span> d<i>x</i> = ${fmt(L, 4)}`
      };
    },
    drag: (cfg, s, x, y) => ({ ...s, bend: clamp(snap(y - 0.5, 0.01), -0.4, 0.4) })
  };

  /* ---------- 1.2.0: formulas written as data ----------
     N.compile("a*sin(b*x)", ["x","a","b"]) -> a function of those names, or throws with a plain message.
     Allowed: numbers, the given names, pi, e, + - * / ^, brackets, and
     sin cos tan asin acos atan sinh cosh tanh exp ln log10 sqrt abs. No other code can run. */
  const FUN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
    sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, exp: Math.exp, ln: Math.log, log10: Math.log10, sqrt: Math.sqrt, abs: Math.abs };
  N.compile = (src, names) => {
    const toks = String(src).match(/\d*\.?\d+(?:e[+-]?\d+)?|[A-Za-z_]\w*|[-+*/^(),]|\S/g) || [];
    let i = 0;
    const peek = () => toks[i], take = t => { if (t !== undefined && toks[i] !== t) throw new Error(`expected "${t}" in ${src}`); return toks[i++]; };
    // expr := term (('+'|'-') term)* ; term := unary (('*'|'/') unary)* ; unary := '-' unary | power ; power := atom ('^' unary)?
    function expr() { let a = term(); while (peek() === '+' || peek() === '-') { const op = take(), b = term(), l = a; a = op === '+' ? v => l(v) + b(v) : v => l(v) - b(v); } return a; }
    function term() { let a = unary(); while (peek() === '*' || peek() === '/') { const op = take(), b = unary(), l = a; a = op === '*' ? v => l(v) * b(v) : v => l(v) / b(v); } return a; }
    function unary() { if (peek() === '-') { take(); const a = unary(); return v => -a(v); } if (peek() === '+') { take(); return unary(); } return power(); }
    function power() { const a = atom(); if (peek() === '^') { take(); const b = unary(); return v => Math.pow(a(v), b(v)); } return a; }
    function atom() {
      const t = take();
      if (t === undefined) throw new Error('formula ends too soon: ' + src);
      if (t === '(') { const a = expr(); take(')'); return a; }
      if (/^\d|^\./.test(t)) { const n = parseFloat(t); return () => n; }
      if (t === 'pi') return () => PI;
      if (t === 'e') return () => Math.E;
      if (Object.prototype.hasOwnProperty.call(FUN, t)) { take('('); const a = expr(); take(')'); const f = FUN[t]; return v => f(a(v)); }
      const k = names.indexOf(t);
      if (k >= 0) return v => v[t];
      throw new Error(`unknown word "${t}" in ${src}`);
    }
    const f = expr();
    if (i < toks.length) throw new Error(`unexpected "${toks[i]}" in ${src}`);
    return f;
  };
  // Fill {key} or {key:d} in a TeX string with numbers, true minus signs included.
  const fill = (tex, vals, dflt = 2) => String(tex).replace(/\{(\w+)(?::(\d))?\}/g, (m, k, d) => (k in vals ? fmt(vals[k], d === undefined ? dflt : +d).replace('−', '-') : m));

  /* General graph playground. Everything comes from the card's data:
     {tool:"graph", model:"plot", f:"a*x^2", params:[{key:"a",label:"Steepness a",min:0,max:3,step:0.1,value:1,d:1}],
      x:[-2,2], y:[-1,5], at:1, tangent:true, area:{from:0}, tex:"y = {a}x^2", xstep:1, ystep:1, fname:"y"}
     Drag the dot along the curve; sliders change the parameters; the tangent and the shaded area follow. */
  M['plot'] = {
    _f(cfg) { if (!cfg._fn) Object.defineProperty(cfg, '_fn', { value: N.compile(cfg.f || 'x', ['x', ...(cfg.params || []).map(p => p.key)]) }); return cfg._fn; },
    init(cfg) { const s = { x: cfg.at ?? ((cfg.x || [0, 1])[0] + (cfg.x || [0, 1])[1]) / 2 }; for (const p of cfg.params || []) s[p.key] = p.value ?? p.min; return s; },
    controls: cfg => (cfg.params || []).map(p => ({ key: p.key, label: p.label, min: p.min, max: p.max, step: p.step || 0.1, d: p.d ?? 1, scale: p.scale })),
    scene(cfg, s) {
      const F = this._f(cfg), f = x => F({ ...s, x });
      const X = cfg.x || [-1, 1], Y = cfg.y || [-1, 1], x = clamp(s.x, X[0], X[1]), y = f(x), name = cfg.fname || 'y';
      const sc = {
        x: X, y: Y, xticks: NUM_TICKS(X[0], X[1], cfg.xstep || 1), yticks: NUM_TICKS(Y[0], Y[1], cfg.ystep || 1),
        curves: [{ f, cls: 'main' }], lines: [], dots: [], handle: { x, y, drag: 'x' }
      };
      const bits = [`At x = ${fmt(x)}: ${esc(name)} = ${fmt(y)}`];
      const vals = { ...s, x, y };
      if (cfg.tangent) {
        const m = N.deriv(f, x), L = (X[1] - X[0]) * 0.16;
        sc.lines.push({ x1: x - L, y1: y - m * L, x2: x + L, y2: y + m * L, cls: 'tool' });
        bits.push(`<b>slope ${fmt(m)}</b>`); vals.slope = m;
      }
      if (cfg.area) {
        const a = cfg.area.from ?? 0, A = N.simpson(f, Math.min(a, x), Math.max(a, x)) * (x < a ? -1 : 1);
        sc.area = { f, a: Math.min(a, x), b: Math.max(a, x) };
        bits.push(`<b>area ${fmt(A)}</b> (from ${fmt(a)})`); vals.area = A;
      }
      sc.dots.push({ x, y, cls: 'handle' });
      sc.readout = bits.join(' · ');
      sc.tex = fill(cfg.tex || `${name} = ${cfg.f || 'x'}`, vals);
      sc.eq = esc(sc.tex); // plain fallback until KaTeX has loaded
      return sc;
    },
    drag: (cfg, s, x) => ({ ...s, x: clamp(x, (cfg.x || [-1, 1])[0], (cfg.x || [-1, 1])[1]) })
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Checks the number checker runs (tools/check_numbers.js). Each: [what, got, want, tolerance].
  M['plot'].checks = (() => {
    const sq = N.compile('a*x^2', ['x', 'a']), sn = N.compile('-sin(pi*x/2)^2 + 2^3', ['x']);
    const sc = M['plot'].scene({ f: 'x^2', x: [0, 3], y: [0, 9], tangent: true, area: { from: 0 } }, { x: 3 });
    return [
      ['formula a*x^2 at x = 3, a = 2', sq({ x: 3, a: 2 }), 18, 1e-12],
      ['formula -sin(pi x/2)^2 + 2^3 at x = 1', sn({ x: 1 }), 7, 1e-12],
      ['plot: slope of x^2 at 3', (sc.lines[0].y2 - sc.lines[0].y1) / (sc.lines[0].x2 - sc.lines[0].x1), 6, 1e-6],
      ['plot: area under x^2 from 0 to 3', N.simpson(x => x * x, 0, 3), 9, 1e-9],
      ['fill: {a} with 2 decimals', fill('y = {a}x', { a: -1.5 }) === 'y = -1.50x' ? 1 : 0, 1, 0]
    ];
  })();

  const api = { N, MODELS: M, fmt, fill, clamp, snap, NUM_TICKS, PI_TICKS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MMModels = api;
})(typeof window !== 'undefined' ? window : globalThis);
