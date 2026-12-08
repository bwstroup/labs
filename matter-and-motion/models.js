/* Matter and Motion's own models (P1 Mechanics, P2 Thermodynamics). Loaded through settings.json "scripts".
   Each model: init, controls, scene, drag (optional) and checks [what, got, want, tolerance],
   which node tools/check_numbers.js runs before publishing. */
(function (root) {
  const { MODELS, fmt } = root.MMModels;
  const PI = Math.PI, G = 9.81, DEG = PI / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const simpson = (f, a, b, n = 2000) => { n += n % 2; const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };
  const st = (c, w = 2.5) => `style="fill:none;stroke:var(${c});stroke-width:${w};stroke-linecap:round;stroke-linejoin:round"`;
  const fill = c => `style="fill:var(${c})"`;
  const txt = (x, y, s, o = '') => `<text x="${x}" y="${y}" style="fill:var(--ink-2);font-size:14px" ${o}>${s}</text>`;
  const arrow = (x1, y1, x2, y2, c) => {
    const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 4) return '';
    const h = 8, p1 = [x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45)], p2 = [x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)];
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${st(c, 2.5)}/><path d="M${p1}L${x2},${y2}L${p2}" ${st(c, 2.5)}/>`;
  };

  /* ---------- Newton: a thrown ball. Gravity changes only the upward speed. ---------- */
  const proj = { range: (v, a) => (v * v * Math.sin(2 * a)) / G, time: (v, a) => (2 * v * Math.sin(a)) / G, top: (v, a) => (v * Math.sin(a)) ** 2 / (2 * G) };
  MODELS['projectile'] = {
    init: cfg => ({ v: cfg.v ?? 20, ang: cfg.ang ?? 50, f: cfg.f ?? 0.3 }),
    controls: () => [
      { key: 'v', label: 'Launch speed', min: 5, max: 30, step: 0.5, d: 1, unit: 'm/s' },
      { key: 'ang', label: 'Launch angle', min: 10, max: 80, step: 1, d: 0, unit: '°' },
      { key: 'f', label: 'Moment in the flight', min: 0, max: 1, step: 0.01, d: 2 }],
    scene(cfg, s) {
      const a = s.ang * DEG, R = proj.range(s.v, a), T = proj.time(s.v, a), t = s.f * T;
      const H = proj.top(s.v, a), sc = Math.min(320 / R, 160 / H), X = x => 20 + x * sc, Y = y => 190 - y * sc;
      const tick = [1, 2, 5, 10, 20, 50].find(k => R / k <= 5), ticks = [];
      for (let m = tick; m < R * 1.05; m += tick) ticks.push(m);
      let d = '';
      for (let i = 0; i <= 80; i++) { const ti = (T * i) / 80; d += (i ? 'L' : 'M') + X(s.v * Math.cos(a) * ti).toFixed(1) + ',' + Y(s.v * Math.sin(a) * ti - 0.5 * G * ti * ti).toFixed(1); }
      const vx = s.v * Math.cos(a), vy = s.v * Math.sin(a) - G * t, px = X(vx * t), py = Y(s.v * Math.sin(a) * t - 0.5 * G * t * t), k = 0.18 * sc * Math.min(R / s.v, 3);
      return {
        viewBox: '0 0 360 220',
        svg: `<line x1="10" y1="190" x2="352" y2="190" ${st('--rule', 2)}/>` + ticks.map(m => `<line x1="${X(m)}" y1="186" x2="${X(m)}" y2="194" ${st('--ink-2', 1)}/>${txt(X(m), 210, m + ' m', 'text-anchor="middle"')}`).join('') +
          `<path d="${d}" ${st('--ink', 2.5)}/>` + arrow(px, py, px + vx * k, py, '--a1') + arrow(px, py, px, py - vy * k, '--a2') +
          `<circle cx="${px}" cy="${py}" r="9" style="fill:var(--a1);stroke:var(--card);stroke-width:2.5"/>`,
        readout: `Sideways speed ${fmt(vx, 1)} m/s, the same all flight · <b>upward speed ${fmt(vy, 1)} m/s</b> · lands ${fmt(R, 1)} m away after ${fmt(T, 2)} s`,
        tex: `\\begin{gathered}R = \\frac{v^2 \\sin 2\\theta}{g}\\\\ = \\frac{${fmt(s.v, 1)}^2 \\sin ${fmt(2 * s.ang, 0)}^\\circ}{9.81} = ${fmt(R, 1)}\\ \\text{m}\\end{gathered}`
      };
    },
    drag(cfg, s, x) { const a = s.ang * DEG, R = proj.range(s.v, a), sc = Math.min(320 / R, 160 / proj.top(s.v, a)); return { ...s, f: clamp((x - 20) / sc / R, 0, 1) }; },
    checks: [
      ['range at 10 m/s and 45 degrees is 10.19 m', proj.range(10, 45 * DEG), 100 / 9.81, 1e-9],
      ['flight time at 10 m/s and 30 degrees is 1.019 s', proj.time(10, 30 * DEG), 1.0194, 1e-4],
      ['45 degrees gives the longest range', proj.range(20, 45 * DEG) - Math.max(proj.range(20, 44 * DEG), proj.range(20, 46 * DEG)) > 0 ? 1 : 0, 1, 0],
      ['top height at 20 m/s straight up is 20.39 m', proj.top(20, 90 * DEG), 20.387, 1e-3]
    ]
  };

  /* ---------- Conservation: a swinging bob trades height for speed; the total stays put. ---------- */
  const swing = { L: 1, m: 1, pe: th => 1 * G * 1 * (1 - Math.cos(th)), ke: (th, th0) => 1 * G * 1 * (Math.cos(th) - Math.cos(th0)) };
  MODELS['energy-swing'] = {
    init: cfg => ({ th0: cfg.th0 ?? 50, p: cfg.p ?? 0.6 }),
    controls: () => [
      { key: 'th0', label: 'Released from', min: 10, max: 80, step: 1, d: 0, unit: '°' },
      { key: 'p', label: 'Where it is now (−1 left end, 1 right end)', min: -1, max: 1, step: 0.01, d: 2 }],
    scene(cfg, s) {
      const th0 = s.th0 * DEG, th = s.p * th0, pe = swing.pe(th), ke = Math.max(0, swing.ke(th, th0)), tot = swing.pe(th0);
      const cx = 100, cy = 30, r = 130, bx = cx + r * Math.sin(th), by = cy + r * Math.cos(th);
      const arc = `M${cx - r * Math.sin(th0)},${cy + r * Math.cos(th0)} A${r},${r} 0 0 0 ${cx + r * Math.sin(th0)},${cy + r * Math.cos(th0)}`;
      const bar = (x, v, c, name) => { const h = (v / swing.pe(80 * DEG)) * 150; return `<rect x="${x}" y="${190 - h}" width="28" height="${h}" ${fill(c)}/><text x="${x + 14}" y="208" text-anchor="middle" style="fill:var(--ink-2);font-size:12px">${name}</text>`; };
      return {
        viewBox: '0 0 360 220',
        svg: `<line x1="${cx - 40}" y1="${cy}" x2="${cx + 40}" y2="${cy}" ${st('--ink', 3)}/><path d="${arc}" ${st('--rule', 2)}/>` +
          `<line x1="${cx}" y1="${cy}" x2="${bx}" y2="${by}" ${st('--ink', 2)}/><circle cx="${bx}" cy="${by}" r="11" style="fill:var(--a1);stroke:var(--card);stroke-width:2.5"/>` +
          `<line x1="232" y1="190" x2="358" y2="190" ${st('--rule', 1.5)}/>` + bar(236, pe, '--a1', 'height') + bar(278, ke, '--a2', 'speed') + bar(320, tot, '--ink-2', 'total'),
        readout: `Height energy ${fmt(pe, 2)} J · motion energy ${fmt(ke, 2)} J · <b>total ${fmt(pe + ke, 2)} J</b> · speed ${fmt(Math.sqrt(2 * ke), 2)} m/s`,
        tex: `\\underbrace{${fmt(ke, 2)}}_{\\frac12 m v^2} + \\underbrace{${fmt(pe, 2)}}_{m g h} = ${fmt(tot, 2)}\\ \\text{J}`
      };
    },
    drag(cfg, s, x, y) { const th = Math.atan2(x - 100, y - 30), th0 = s.th0 * DEG; return { ...s, p: clamp(th / th0, -1, 1) }; },
    checks: [
      ['a 1 m drop gives 4.43 m/s', Math.sqrt(2 * G * 1), 4.429, 1e-3],
      ['total energy is the same at every point of the swing', Math.max(...[-1, -0.5, 0, 0.3, 0.9].map(p => Math.abs(swing.pe(p * 0.8) + swing.ke(p * 0.8, 0.8) - swing.pe(0.8)))), 0, 1e-12],
      ['at the bottom, all of it is motion energy', swing.ke(0, 0.8), swing.pe(0.8), 1e-12]
    ]
  };

  /* ---------- Least action: a ball thrown up and caught 2 s later. Bend its path; the action only rises. ---------- */
  const act = {
    T: 2, m: 1,
    y: (t, a) => (G / 2) * t * (2 - t) + a * Math.sin((PI * t) / 2),
    v: (t, a) => (G / 2) * (2 - 2 * t) + a * (PI / 2) * Math.cos((PI * t) / 2),
    S: a => simpson(t => 0.5 * act.v(t, a) ** 2 - G * act.y(t, a), 0, 2, 4000)
  };
  MODELS['action-paths'] = {
    init: cfg => ({ a: cfg.a ?? 1.5 }),
    controls: () => [{ key: 'a', label: 'Bend the path', min: -2, max: 2, step: 0.05, d: 2, unit: 'm' }],
    scene(cfg, s) {
      const S = act.S(s.a), S0 = act.S(0);
      return {
        x: [-0.15, 2.15], y: [-2.6, 7.6], xticks: [[0.5, '0.5 s'], [1, '1 s'], [1.5, '1.5 s'], [2, '2 s']], yticks: [[2, '2 m'], [4, '4 m'], [6, '6 m']],
        curves: [{ f: t => act.y(t, 0), cls: 'ghost', from: 0, to: 2 }, { f: t => act.y(t, s.a), cls: 'main', from: 0, to: 2 }],
        dots: [{ x: 0, y: 0, cls: 'fixed', label: 'thrown' }, { x: 2, y: 0, cls: 'fixed', label: 'caught', lx: -48 }, { x: 1, y: act.y(1, s.a), cls: 'handle' }],
        legend: [['main', 'the path you made'], ['ghost', 'the path the ball takes']],
        readout: `Action of your path ${fmt(S, 3)} J·s · ball's path ${fmt(S0, 3)} J·s · <b>extra ${fmt(S - S0, 3)}</b>`,
        tex: `S = \\int_0^{2} (K - V)\\, dt = ${fmt(S, 3)}\\ \\text{J·s}`
      };
    },
    drag: (cfg, s, x, y) => ({ ...s, a: clamp(Math.round((y - (G / 2)) / 0.05) * 0.05, -2, 2) }),
    checks: [
      ['the real path has the least action: a bend of 0.5 m adds m a² pi² / 4T', act.S(0.5) - act.S(0), (1 * 0.25 * PI * PI) / (4 * 2), 1e-6],
      ['no first-order change: bending up or down adds the same', act.S(1) - act.S(-1), 0, 1e-9],
      ['real path action is -32.08 J·s (m = 1 kg, caught after 2 s)', act.S(0), -(G * G * 8) / 24 * 1, 1e-6]
    ]
  };

  /* ---------- Lagrangian: the pendulum. Period from the equation of motion. ---------- */
  const agm = (a, b) => { for (let i = 0; i < 30; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; return a; };
  const pend = { T0: L => 2 * PI * Math.sqrt(L / G), T: (L, th0) => (2 * PI * Math.sqrt(L / G)) / agm(1, Math.cos(th0 / 2)) };
  MODELS['pendulum'] = {
    init: cfg => ({ L: cfg.L ?? 1, th0: cfg.th0 ?? 20 }),
    controls: () => [
      { key: 'L', label: 'Length', min: 0.25, max: 4, step: 0.01, d: 2, unit: 'm', scale: 'log' },
      { key: 'th0', label: 'Swing out to', min: 2, max: 90, step: 1, d: 0, unit: '°' }],
    scene(cfg, s) {
      const th0 = s.th0 * DEG, r = 40 + 40 * Math.log2(s.L / 0.25), cx = 180, cy = 16;
      const bx = cx + r * Math.sin(th0), by = cy + r * Math.cos(th0);
      const T0 = pend.T0(s.L), T = pend.T(s.L, th0);
      return {
        viewBox: '0 0 360 220',
        svg: `<line x1="${cx - 50}" y1="${cy}" x2="${cx + 50}" y2="${cy}" ${st('--ink', 3)}/><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy + r}" ${st('--rule', 1.5)}/>` +
          `<path d="M${cx - r * Math.sin(th0)},${cy + r * Math.cos(th0)} A${r},${r} 0 0 0 ${bx},${by}" ${st('--rule', 2)}/>` +
          `<line x1="${cx}" y1="${cy}" x2="${bx}" y2="${by}" ${st('--ink', 2)}/><circle cx="${bx}" cy="${by}" r="11" style="fill:var(--a1);stroke:var(--card);stroke-width:2.5"/>` +
          txt(12, 212, `${fmt(s.L, 2)} m`),
        readout: `Small-swing period ${fmt(T0, 3)} s · <b>true period at ${fmt(s.th0, 0)}° ${fmt(T, 3)} s</b> (${fmt((T / T0 - 1) * 100, 1)}% longer)`,
        tex: `T \\approx 2\\pi\\sqrt{\\frac{L}{g}} = 2\\pi\\sqrt{\\frac{${fmt(s.L, 2)}}{9.81}} = ${fmt(T0, 3)}\\ \\text{s}`
      };
    },
    drag(cfg, s, x, y) { return { ...s, th0: clamp(Math.round(Math.abs(Math.atan2(x - 180, y - 16)) / DEG), 2, 90) }; },
    checks: [
      ['a 1 m pendulum at g = 9.81 has a small-swing period of 2.006 s', pend.T0(1), 2.006, 1e-3],
      ['at 60 degrees the true period is 7.3% longer', pend.T(1, 60 * DEG) / pend.T0(1), 1.0732, 1e-4],
      ['four times the length, twice the period', pend.T0(4) / pend.T0(1), 2, 1e-12]
    ]
  };

  /* ---------- Orbits: launch sideways from 1 AU and follow Newton's gravity step by step. ---------- */
  const GM = 1.32712440018e20, AU = 1.495978707e11, YR = 365.25 * 86400, KMS = AU / YR / 1000; // 1 AU per year in km/s
  const orbit = {
    vcirc: Math.sqrt(GM / AU) / 1000,
    path(vkms, years = 3, n = 6000) { // units: AU, years; GM = 4 pi^2 AU^3 / yr^2
      const mu = 4 * PI * PI, dt = years / n, pts = [[1, 0]];
      let x = 1, y = 0, vx = 0, vy = vkms / KMS, ax = -mu * x, ay = 0;
      for (let i = 0; i < n; i++) {
        x += vx * dt + 0.5 * ax * dt * dt; y += vy * dt + 0.5 * ay * dt * dt;
        const r3 = Math.hypot(x, y) ** 3, nax = (-mu * x) / r3, nay = (-mu * y) / r3;
        vx += 0.5 * (ax + nax) * dt; vy += 0.5 * (ay + nay) * dt; ax = nax; ay = nay;
        pts.push([x, y]);
        if (Math.hypot(x, y) > 6) break;
      }
      return pts;
    },
    shape(vkms) { const v = vkms / KMS, E = (v * v) / 2 - 4 * PI * PI; if (E >= 0) return null; const a = (-4 * PI * PI) / (2 * E); return { a, P: a ** 1.5, far: 2 * a - 1 }; }
  };
  MODELS['orbit'] = {
    init: cfg => ({ v: cfg.v ?? 29.8 }),
    controls: () => [{ key: 'v', label: 'Sideways launch speed at 1 AU', min: 12, max: 45, step: 0.1, d: 1, unit: 'km/s' }],
    scene(cfg, s) {
      const sh = orbit.shape(s.v), yrs = sh ? Math.min(sh.P * 1.02, 40) : 12;
      const pts = orbit.path(s.v, yrs, Math.round(4000 * Math.max(1, yrs / 2)));
      const k = sh ? Math.min(80, 95 / Math.max(1, sh.far)) : 34, cx = 180 - (sh && sh.far > 1 ? (k * (sh.far - 1)) / 2 : 0), cy = 110;
      const P = ([x, y]) => `${(cx + x * k).toFixed(1)},${(cy - y * k).toFixed(1)}`;
      const d = 'M' + pts.filter((p, i) => i % 4 === 0).map(P).join('L');
      const tag = !sh ? 'no orbit: it escapes' : Math.abs(s.v - orbit.vcirc) < 0.15 ? 'a circle' : sh.far > 1 ? `an ellipse, out to ${fmt(sh.far, 2)} AU at its farthest` : `an ellipse, in to ${fmt(sh.far, 2)} AU at its nearest`;
      return {
        viewBox: '0 0 360 220',
        svg: `<defs><clipPath id="orbclip"><rect x="0" y="0" width="360" height="220"/></clipPath></defs><g clip-path="url(#orbclip)">` +
          `<circle cx="${cx}" cy="${cy}" r="${k}" ${st('--rule', 1.5)}/><path d="${d}" ${st('--ink', 2.2)}/>` +
          `<circle cx="${cx}" cy="${cy}" r="9" ${fill('--a2')}/>${arrow(cx + k, cy, cx + k, cy - 18 - s.v * 0.9, '--a1')}<circle cx="${cx + k}" cy="${cy}" r="7" ${fill('--a1')}/></g>` +
          txt(10, 212, 'faint circle: 1 AU'),
        readout: `Launch ${fmt(s.v, 1)} km/s · <b>${tag}</b>${sh ? ` · one lap takes ${fmt(sh.P, 2)} years` : ''}`,
        tex: `\\begin{gathered}v_{\\text{circle}} = \\sqrt{\\frac{GM}{r}} = ${fmt(orbit.vcirc, 1)}\\ \\text{km/s}\\\\ v_{\\text{escape}} = \\sqrt{2}\\, v_{\\text{circle}} = ${fmt(orbit.vcirc * Math.SQRT2, 1)}\\ \\text{km/s}\\end{gathered}`
      };
    },
    checks: [
      ['a circular orbit at 1 AU around the Sun is 29.8 km/s', orbit.vcirc, 29.78, 0.01],
      ['escape speed at 1 AU is 42.1 km/s', orbit.vcirc * Math.SQRT2, 42.12, 0.01],
      ['the step-by-step orbit at circle speed comes back to its start after one year', (() => { const p = orbit.path(orbit.vcirc, 1, 20000); const [x, y] = p[p.length - 1]; return Math.hypot(x - 1, y); })(), 0, 2e-3],
      ['Kepler: one lap at circle speed takes 1.00 year', orbit.shape(orbit.vcirc).P, 1, 2e-3]
    ]
  };

  /* ---------- Oscillators and resonance: 1 kg on a spring of 4 pi^2 N/m, pushed back and forth. ---------- */
  const osc = { m: 1, k: 4 * PI * PI, w0: () => Math.sqrt(osc.k / osc.m), ratio: (f, g) => { const w = 2 * PI * f, w0 = 2 * PI; return (w0 * w0) / Math.sqrt((w0 * w0 - w * w) ** 2 + (g * w) ** 2); } };
  MODELS['resonance'] = {
    init: cfg => ({ f: cfg.f ?? 0.8, g: cfg.g ?? 0.6 }),
    controls: () => [
      { key: 'f', label: 'Push rate', min: 0.2, max: 2, step: 0.01, d: 2, unit: 'Hz' },
      { key: 'g', label: 'Damping', min: 0.3, max: 3, step: 0.01, d: 2, unit: 'per s', scale: 'log' }],
    scene(cfg, s) {
      const peak = osc.ratio(1, s.g), top = Math.max(4, Math.ceil(peak * 1.15)), r = osc.ratio(s.f, s.g);
      const step = top > 12 ? 5 : top > 6 ? 2 : 1, yt = [];
      for (let v = step; v < top; v += step) yt.push([v, String(v) + '×']);
      return {
        x: [0, 2.1], y: [-top * 0.06, top], xticks: [[0.5, '0.5 Hz'], [1, '1 Hz'], [1.5, '1.5 Hz'], [2, '2 Hz']], yticks: yt,
        curves: [{ f: f => osc.ratio(f, s.g), cls: 'main', from: 0.01, to: 2.1, n: 500 }],
        lines: [{ x1: 1, y1: 0, x2: 1, y2: top, cls: 'ghost' }],
        dots: [{ x: s.f, y: r, cls: 'handle' }],
        readout: `Pushing ${fmt(s.f, 2)} times a second · <b>swing ${fmt(r, 1)} times</b> what a steady push would stretch it · its own rate 1.00 Hz`,
        tex: `\\begin{gathered}\\frac{A}{A_{\\text{steady}}} = \\frac{\\omega_0^2}{\\sqrt{(\\omega_0^2-\\omega^2)^2 + (\\gamma\\omega)^2}}\\\\ = ${fmt(r, 2)}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, f: clamp(Math.round(x * 100) / 100, 0.2, 2) }),
    checks: [
      ['1 kg on a spring of 4 pi² N/m has a period of 1 s', (2 * PI) / osc.w0(), 1, 1e-12],
      ['a very slow push gives the steady stretch', osc.ratio(1e-6, 0.6), 1, 1e-9],
      ['at resonance the swing is natural rate over damping', osc.ratio(1, 0.6), (2 * PI) / 0.6, 1e-9]
    ]
  };

  /* ======================= P2 Thermodynamics and statistical mechanics ======================= */
  const R = 8.314462618; // gas constant, J/(mol K)
  const niceStep = span => { const raw = span / 4, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };
  const lgamma = z => { // Lanczos, g = 7: good to about 15 digits for z > 0
    const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.log(PI / Math.abs(Math.sin(PI * z))) - lgamma(1 - z);
    z -= 1; let x = c[0]; for (let i = 1; i < 9; i++) x += c[i] / (z + i);
    const t = z + 7.5; return 0.5 * Math.log(2 * PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  };

  /* ---------- Kinetic theory: the Maxwell-Boltzmann spread of molecular speeds. ---------- */
  const GAS = { He: { M: 0.004003, name: 'helium' }, N2: { M: 0.028014, name: 'nitrogen' }, CO2: { M: 0.04401, name: 'carbon dioxide' } };
  const mb = {
    f: (v, T, M) => { const a = M / (2 * R * T); return 4 * PI * (a / PI) ** 1.5 * v * v * Math.exp(-a * v * v); },
    vp: (T, M) => Math.sqrt((2 * R * T) / M), mean: (T, M) => Math.sqrt((8 * R * T) / (PI * M)), rms: (T, M) => Math.sqrt((3 * R * T) / M)
  };
  MODELS['maxwell'] = {
    init: cfg => ({ gas: cfg.gas ?? 'N2', T: cfg.T ?? 300 }),
    controls: () => [
      { key: 'gas', label: 'Gas', choices: [['He', 'helium'], ['N2', 'nitrogen'], ['CO2', 'CO₂']] },
      { key: 'T', label: 'Temperature', min: 50, max: 2000, step: 1, d: 0, unit: 'K', scale: 'log' }],
    scene(cfg, s) {
      const M = GAS[s.gas].M, T = s.T, vp = mb.vp(T, M), v0 = mb.vp(300, M);
      const top = Math.max(vp, v0) * 3.2, st = niceStep((top * 4) / 3), xmax = Math.ceil(top / st) * st;
      const ymax = 1.12 * Math.max(mb.f(vp, T, M), mb.f(v0, 300, M)), xt = [];
      for (let v = st; v < xmax * 0.99; v += st) xt.push([v, fmt(v, 0)]);
      if (xt.length) xt[xt.length - 1][1] += ' m/s';
      const curves = [{ f: v => mb.f(v, T, M), cls: 'main', from: 0, to: xmax, n: 400 }];
      if (Math.abs(T - 300) > 2) curves.unshift({ f: v => mb.f(v, 300, M), cls: 'ghost', from: 0, to: xmax, n: 400 });
      const rms = mb.rms(T, M);
      return {
        x: [-xmax * 0.03, xmax], y: [-ymax * 0.05, ymax], xticks: xt, yticks: [],
        curves, dots: [{ x: vp, y: mb.f(vp, T, M), cls: 'handle' }],
        lines: [{ x1: rms, y1: 0, x2: rms, y2: mb.f(rms, T, M), cls: 'tool' }],
        legend: curves.length > 1 ? [['ghost', 'the same gas at 300 K']] : [],
        readout: `Most likely ${fmt(vp, 0)} m/s · average ${fmt(mb.mean(T, M), 0)} m/s · <b>root-mean-square ${fmt(rms, 0)} m/s</b> (upright line)`,
        tex: `\\begin{gathered}v_{\\text{rms}} = \\sqrt{\\frac{3RT}{M}}\\\\ = \\sqrt{\\frac{3 \\times 8.314 \\times ${fmt(T, 0)}}{${fmt(M, M < 0.01 ? 4 : 3)}}}\\\\ = ${fmt(rms, 0)}\\ \\text{m/s}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, T: clamp(Math.round((GAS[s.gas].M * x * x) / (2 * R)), 50, 2000) }),
    checks: [
      ['nitrogen at 300 K: root-mean-square speed 517 m/s', mb.rms(300, GAS.N2.M), 516.9, 0.1],
      ['nitrogen at 300 K: average speed 476 m/s', mb.mean(300, GAS.N2.M), 476.2, 0.1],
      ['the spread of speeds adds up to 1 (all the molecules)', simpson(v => mb.f(v, 300, GAS.N2.M), 0, 4000), 1, 1e-6],
      ['the peak of the curve is at the most likely speed', (() => { const vp = mb.vp(300, GAS.N2.M); return mb.f(vp, 300, GAS.N2.M) > mb.f(vp * 0.99, 300, GAS.N2.M) && mb.f(vp, 300, GAS.N2.M) > mb.f(vp * 1.01, 300, GAS.N2.M) ? 1 : 0; })(), 1, 0],
      ['four times the temperature, twice the speed', mb.rms(1200, GAS.N2.M) / mb.rms(300, GAS.N2.M), 2, 1e-12]
    ]
  };

  /* ---------- Work: 1 mol of a monatomic ideal gas at 300 K and 10 L expands three ways. P in kPa times V in L is J. ---------- */
  const pv = {
    V1: 10, T1: 300, g: 5 / 3,
    P1: () => (R * 300) / 10,
    P: (way, V) => way === 'iso' ? (pv.P1() * 10) / V : way === 'adi' ? pv.P1() * (10 / V) ** pv.g : pv.P1(),
    W: (way, V) => way === 'iso' ? R * 300 * Math.log(V / 10) : way === 'adi' ? (pv.P1() * 10 - pv.P('adi', V) * V) / (pv.g - 1) : pv.P1() * (V - 10),
    T2: (way, V) => way === 'iso' ? 300 : way === 'adi' ? 300 * (10 / V) ** (pv.g - 1) : (300 * V) / 10
  };
  const WAYS = { iso: 'at the same temperature', adi: 'with no heat let in', bar: 'at the same pressure' };
  MODELS['pv-work'] = {
    init: cfg => ({ way: cfg.way ?? 'iso', V: cfg.V ?? 25 }),
    controls: () => [
      { key: 'way', label: 'Expand', choices: [['iso', 'same temperature'], ['adi', 'no heat in'], ['bar', 'same pressure']] },
      { key: 'V', label: 'Final volume', min: 11, max: 40, step: 0.5, d: 1, unit: 'L' }],
    scene(cfg, s) {
      const others = Object.keys(WAYS).filter(k => k !== s.way), W = pv.W(s.way, s.V), T2 = pv.T2(s.way, s.V);
      const texs = {
        iso: `W = nRT\\ln\\frac{V_2}{V_1}\\\\ = 2494 \\ln ${fmt(s.V / 10, 2)}`,
        adi: `W = \\frac{P_1V_1 - P_2V_2}{\\gamma - 1}\\\\ = \\frac{2494 - ${fmt(pv.P('adi', s.V) * s.V, 0)}}{2/3}`,
        bar: `W = P\\,(V_2 - V_1)\\\\ = 249.4 \\times (${fmt(s.V, 1)} - 10)`
      };
      return {
        x: [0, 43], y: [-8, 285], xticks: [[10, '10 L'], [20, '20 L'], [30, '30 L'], [40, '40 L']], yticks: [[100, '100'], [200, '200']],
        area: { f: V => pv.P(s.way, V), a: 10, b: s.V },
        curves: [...others.map(k => ({ f: V => pv.P(k, V), cls: 'ghost', from: 10, to: 42 })), { f: V => pv.P(s.way, V), cls: 'main', from: 10, to: 42 }],
        dots: [{ x: 10, y: pv.P1(), cls: 'fixed', label: 'start', lx: -40, ly: -10 }, { x: s.V, y: pv.P(s.way, s.V), cls: 'handle' }],
        legend: [['ghost', 'the other two ways']],
        readout: `${s.way === 'bar' ? 'Pressure stays at 249 kPa' : `Pressure 249 to ${fmt(pv.P(s.way, s.V), 0)} kPa`} · <b>work by the gas ${fmt(W, 0)} J</b> · ends at ${fmt(T2, 0)} K`,
        tex: `\\begin{gathered}${texs[s.way]} = ${fmt(W, 0)}\\ \\text{J}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, V: clamp(Math.round(x * 2) / 2, 11, 40) }),
    checks: [
      ['1 mol at 300 K and 10 L is at 249.4 kPa', pv.P1(), 249.4, 0.05],
      ['same temperature, 10 to 20 L: work 1729 J', pv.W('iso', 20), 1728.9, 0.1],
      ['same pressure, 10 to 20 L: work 2494 J', pv.W('bar', 20), 2494.3, 0.1],
      ['no heat in: the formula matches the area under the curve', pv.W('adi', 30), simpson(V => pv.P('adi', V), 10, 30), 1e-6],
      ['same temperature: the formula matches the area under the curve', pv.W('iso', 35), simpson(V => pv.P('iso', V), 10, 35), 1e-6],
      ['no heat in: the work equals the drop in internal energy', pv.W('adi', 30), 1.5 * R * (300 - pv.T2('adi', 30)), 1e-9]
    ]
  };

  /* ---------- First law: heat 1 mol of gas in a cylinder, with the piston locked or free. ---------- */
  const fl = {
    Cv: gas => (gas === 'mono' ? 1.5 : 2.5) * R,
    run(Q, gas, way) { const C = fl.Cv(gas) + (way === 'P' ? R : 0), dT = Q / C, W = way === 'P' ? R * dT : 0; return { dT, W, dU: fl.Cv(gas) * dT }; }
  };
  MODELS['first-law'] = {
    init: cfg => ({ Q: cfg.Q ?? 1000, gas: cfg.gas ?? 'mono', way: cfg.way ?? 'P' }),
    controls: () => [
      { key: 'way', label: 'Piston', choices: [['V', 'locked'], ['P', 'free to rise']] },
      { key: 'gas', label: 'Gas', choices: [['mono', 'argon'], ['di', 'nitrogen']] },
      { key: 'Q', label: 'Heat put in', min: 100, max: 3000, step: 10, d: 0, unit: 'J' }],
    scene(cfg, s) {
      const r = fl.run(s.Q, s.gas, s.way), h = 70 * (s.way === 'P' ? (300 + r.dT) / 300 : 1), y = 200 - h, k = 150 / 3000;
      const bar = (x, v, c, name) => `<rect x="${x}" y="${190 - v * k}" width="40" height="${Math.max(0, v * k)}" ${fill(c)}/>` + txt(x + 20, 208, name, 'text-anchor="middle"') + txt(x + 20, 184 - v * k, fmt(v, 0), 'text-anchor="middle"');
      const flame = [40, 60, 80].map(x => `<path d="M${x},${214} q-6,-8 0,-16 q6,8 0,16" ${fill('--a2')}/>`).join('');
      return {
        viewBox: '0 0 360 220',
        svg: `<path d="M28,40 V200 H112 V40" ${st('--ink', 2.5)}/><rect x="30" y="${y}" width="80" height="${h}" style="fill:var(--a1);fill-opacity:.22"/>` +
          `<rect x="30" y="${y - 12}" width="80" height="12" ${fill('--ink-2')}/><line x1="70" y1="${y - 12}" x2="70" y2="${y - 40}" ${st('--ink-2', 4)}/>` +
          (s.way === 'V' ? `<line x1="18" y1="${y - 14}" x2="40" y2="${y - 14}" ${st('--ink', 4)}/><line x1="100" y1="${y - 14}" x2="122" y2="${y - 14}" ${st('--ink', 4)}/>` : '') +
          txt(70, y + h / 2 + 5, fmt(300 + r.dT, 0) + ' K', 'text-anchor="middle"') + flame +
          `<line x1="150" y1="190" x2="356" y2="190" ${st('--rule', 1.5)}/>` + bar(160, s.Q, '--a2', 'heat in') + bar(228, r.W, '--ink-2', 'work out') + bar(296, r.dU, '--a1', 'kept'),
        readout: `Heat in ${fmt(s.Q, 0)} J · <b>temperature up ${fmt(r.dT, 1)} K</b> · work lifting the piston ${fmt(r.W, 0)} J · internal energy up ${fmt(r.dU, 0)} J`,
        tex: `\\begin{gathered}\\Delta U = Q - W\\\\ = ${fmt(s.Q, 0)} - ${fmt(r.W, 0)} = ${fmt(r.dU, 0)}\\ \\text{J}\\end{gathered}`
      };
    },
    checks: [
      ['one-atom gas, piston locked: 1000 J warms 1 mol by 80.2 K', fl.run(1000, 'mono', 'V').dT, 80.18, 0.01],
      ['one-atom gas, piston free: 1000 J warms it by only 48.1 K', fl.run(1000, 'mono', 'P').dT, 48.11, 0.01],
      ['piston free: heat in equals work out plus energy kept', (r => r.W + r.dU)(fl.run(1234, 'di', 'P')), 1234, 1e-9],
      ['one-atom gas: heat capacity ratio 5/3', (fl.Cv('mono') + R) / fl.Cv('mono'), 5 / 3, 1e-12],
      ['two-atom gas: heat capacity ratio 1.4', (fl.Cv('di') + R) / fl.Cv('di'), 1.4, 1e-12]
    ]
  };

  /* ---------- Entropy: two Einstein solids share energy quanta. Count the ways. ---------- */
  const ES = { S: { NA: 30, NB: 20, q: 10 }, M: { NA: 300, NB: 200, q: 100 }, L: { NA: 3000, NB: 2000, q: 1000 } };
  const es = {
    lnW: (N, q) => lgamma(q + N) - lgamma(q + 1) - lgamma(N), // ways to share q quanta among N oscillators
    lnTot: (z, qA) => es.lnW(z.NA, qA) + es.lnW(z.NB, z.q - qA),
    peak: z => { let b = 0; for (let i = 1; i <= z.q; i++) if (es.lnTot(z, i) > es.lnTot(z, b)) b = i; return b; }
  };
  es.slope = (N, q) => (q >= 0.5 ? es.lnW(N, q + 0.5) - es.lnW(N, q - 0.5) : 2 * (es.lnW(N, q + 0.5) - es.lnW(N, q)));
  const pow10 = ln => { const e = ln / Math.LN10, n = Math.floor(e); return n < 6 ? fmt(Math.exp(ln), 0) : `${fmt(10 ** (e - n), 1)} × 10<sup>${n}</sup>`; };
  MODELS['einstein-solids'] = {
    init: cfg => ({ size: cfg.size ?? 'M', share: cfg.share ?? 0.3 }),
    controls: () => [
      { key: 'size', label: 'Oscillators', choices: [['S', '50'], ['M', '500'], ['L', '5000']] },
      { key: 'share', label: 'Share of the energy in A', min: 0, max: 1, step: 0.01, d: 2 }],
    scene(cfg, s) {
      const z = ES[s.size], qA = Math.round(s.share * z.q), pk = es.peak(z), top = es.lnTot(z, pk);
      const rel = (zz, x) => Math.exp(es.lnTot(zz, x * zz.q) - es.lnTot(zz, es.peak(zz)));
      const curves = [{ f: x => rel(z, x), cls: 'main', from: 0, to: 1, n: 500 }];
      if (s.size !== 'S') curves.unshift({ f: x => rel(ES.S, x), cls: 'ghost', from: 0, to: 1, n: 300 });
      const lnT = es.lnTot(z, qA), sA = es.slope(z.NA, qA), sB = es.slope(z.NB, z.q - qA);
      return {
        x: [-0.03, 1.03], y: [-0.06, 1.12], xticks: [[0.2, '20%'], [0.4, '40%'], [0.6, '60%'], [0.8, '80%'], [1, '100%']], yticks: [[0.5, '0.5'], [1, '1']],
        curves, lines: [{ x1: pk / z.q, y1: 0, x2: pk / z.q, y2: 1, cls: 'ghost' }],
        dots: [{ x: qA / z.q, y: Math.exp(lnT - top), cls: 'handle' }],
        legend: curves.length > 1 ? [['ghost', '50 oscillators sharing 10 units']] : [],
        readout: `A holds ${qA} of ${z.q} units · ${pow10(lnT)} ways · <b>${lnT - top > Math.log(0.001) ? fmt(Math.exp(lnT - top) * 100, 1) + '%' : 'about 1 in ' + pow10(top - lnT)} as likely as the best split</b> (${fmt((pk / z.q) * 100, 0)}% in A)`,
        tex: `\\begin{gathered}S = k\\ln\\Omega = ${fmt(lnT, 1)}\\,k\\\\ \\frac{dS_A}{dq_A} = ${fmt(sA, 3)}\\,k \\quad \\frac{dS_B}{dq_B} = ${fmt(sB, 3)}\\,k\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, share: clamp(Math.round(x * 100) / 100, 0, 1) }),
    checks: [
      ['3 oscillators sharing 3 units can do it 10 ways', Math.exp(es.lnW(3, 3)), 10, 1e-9],
      ['5 oscillators sharing 6 units can do it 210 ways', Math.exp(es.lnW(5, 6)), 210, 1e-8],
      ['the most likely split gives A its share by size: 60 of 100', es.peak(ES.M), 60, 0],
      ['at the most likely split the two slopes (one over temperature) match', es.slope(300, 60) - es.slope(200, 40), 0, 0.01],
      ['5000 oscillators: a 50:50 split is about 1 in 24 million as likely as 60:40', (es.lnTot(ES.L, 500) - es.lnTot(ES.L, 600)) / Math.LN10, -7.375, 0.001]
    ]
  };

  /* ---------- Heat engines: the Carnot cycle as a rectangle on temperature against entropy. ---------- */
  const car = { dS: 5, eta: (Th, Tc) => 1 - Tc / Th, Qh: Th => Th * car.dS, Qc: Tc => Tc * car.dS };
  MODELS['carnot'] = {
    init: cfg => ({ Th: cfg.Th ?? 600, Tc: cfg.Tc ?? 300 }),
    controls: () => [
      { key: 'Th', label: 'Hot side', min: 400, max: 1200, step: 10, d: 0, unit: 'K' },
      { key: 'Tc', label: 'Cold side', min: 250, max: 390, step: 5, d: 0, unit: 'K' }],
    scene(cfg, s) {
      const X = v => 70 + v * 35, Y = T => 196 - T * 0.15, x1 = X(1.5), x2 = X(6.5), yh = Y(s.Th), yc = Y(s.Tc), y0 = Y(0);
      const W = car.Qh(s.Th) - car.Qc(s.Tc), eta = car.eta(s.Th, s.Tc);
      return {
        viewBox: '0 0 360 220',
        svg: `<line x1="60" y1="${y0}" x2="350" y2="${y0}" ${st('--ink-2', 1.5)}/><line x1="60" y1="${y0}" x2="60" y2="8" ${st('--ink-2', 1.5)}/>` +
          txt(342, 214, 'entropy', 'text-anchor="end"') + txt(54, yh + 5, fmt(s.Th, 0) + ' K', 'text-anchor="end"') + txt(54, yc + (yc - yh < 18 ? 17 : 5), fmt(s.Tc, 0) + ' K', 'text-anchor="end"') +
          `<rect x="${x1}" y="${yc}" width="${x2 - x1}" height="${y0 - yc}" style="fill:var(--a2);fill-opacity:.22"/>` +
          `<rect x="${x1}" y="${yh}" width="${x2 - x1}" height="${yc - yh}" style="fill:var(--a1);fill-opacity:.3"/>` +
          arrow(x1, yh, x2, yh, '--a1') + arrow(x2, yh, x2, yc, '--ink') + arrow(x2, yc, x1, yc, '--a2') + arrow(x1, yc, x1, yh, '--ink') +
          (yc - yh > 20 ? txt((x1 + x2) / 2, (yh + yc) / 2 + 5, 'work', 'text-anchor="middle"') : '') + (y0 - yc > 26 ? txt((x1 + x2) / 2, (yc + y0) / 2 + 5, 'heat to the cold side', 'text-anchor="middle"') : ''),
        readout: `Heat in ${fmt(car.Qh(s.Th), 0)} J · heat out ${fmt(car.Qc(s.Tc), 0)} J · work ${fmt(W, 0)} J · <b>efficiency ${fmt(eta * 100, 1)}%</b>`,
        tex: `\\begin{gathered}\\eta = \\frac{W}{Q_h} = 1 - \\frac{T_c}{T_h}\\\\ = 1 - \\frac{${fmt(s.Tc, 0)}}{${fmt(s.Th, 0)}} = ${fmt(eta, 3)}\\end{gathered}`
      };
    },
    drag(cfg, s, x, y) {
      const T = (196 - y) / 0.15;
      return Math.abs(T - s.Th) < Math.abs(T - s.Tc) ? { ...s, Th: clamp(Math.round(T / 10) * 10, 400, 1200) } : { ...s, Tc: clamp(Math.round(T / 5) * 5, 250, 390) };
    },
    checks: [
      ['600 K to 300 K: at most half the heat becomes work', car.eta(600, 300), 0.5, 1e-12],
      ['the work is heat in minus heat out', car.Qh(800) - car.Qc(300), 2500, 1e-9],
      ['entropy in at the hot side equals entropy out at the cold side', car.Qh(900) / 900 - car.Qc(300) / 300, 0, 1e-12],
      ['a steam plant from 820 K to 300 K can reach at most 63%', car.eta(820, 300), 0.634, 1e-3]
    ]
  };

  /* ---------- Boltzmann factor: reaction rates against temperature (Arrhenius). ---------- */
  const arr = { ratio: (Ea, T) => Math.exp(((-Ea * 1000) / R) * (1 / T - 1 / 298)), frac: (Ea, T) => Math.exp((-Ea * 1000) / (R * T)) };
  MODELS['arrhenius'] = {
    init: cfg => ({ Ea: cfg.Ea ?? 50, T: cfg.T ?? 310 }),
    controls: () => [
      { key: 'Ea', label: 'Activation energy', min: 10, max: 120, step: 1, d: 0, unit: 'kJ/mol' },
      { key: 'T', label: 'Temperature', min: 280, max: 330, step: 1, d: 0, unit: 'K' }],
    scene(cfg, s) {
      const top = Math.max(2.2, arr.ratio(s.Ea, 333) * 1.06), stp = niceStep(top), yt = [];
      for (let v = stp; v < top * 0.98; v += stp) yt.push([v, fmt(v, stp < 1 ? 1 : 0) + '×']);
      const r = arr.ratio(s.Ea, s.T), r10 = arr.ratio(s.Ea, 308), f = arr.frac(s.Ea, s.T), fe = Math.floor(Math.log10(f));
      return {
        x: [276, 333], y: [-top * 0.05, top], xticks: [[280, '280 K'], [298, '298 K'], [310, '310 K'], [330, '330 K']], yticks: yt,
        curves: [{ f: T => arr.ratio(s.Ea, T), cls: 'main', from: 276, to: 333 }],
        lines: [{ x1: 276, y1: 1, x2: 333, y2: 1, cls: 'ghost' }],
        dots: [{ x: 298, y: 1, cls: 'fixed' }, { x: s.T, y: r, cls: 'handle' }],
        legend: [['ghost', 'the rate at 298 K']],
        readout: `<b>At ${fmt(s.T, 0)} K: ${fmt(r, r < 10 ? 2 : 0)} times as fast</b> as at 298 K · at 308 K: ${fmt(r10, 2)} times · enough energy: about ${fmt(f / 10 ** fe, 1)} in 10<sup>${-fe}</sup>`,
        tex: `\\begin{gathered}\\frac{k(T)}{k(298)} = e^{-\\frac{E_a}{R}\\left(\\frac{1}{T} - \\frac{1}{298}\\right)}\\\\ = ${fmt(r, r < 10 ? 2 : 0)}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, T: clamp(Math.round(x), 280, 330) }),
    checks: [
      ['50 kJ/mol: 10 K warmer than 298 K runs 1.93 times as fast', arr.ratio(50, 308), 1.926, 1e-3],
      ['the rule "twice as fast for 10 K" fits an activation energy near 53 kJ/mol', (Math.LN2 * R) / (1 / 298 - 1 / 308) / 1000, 52.9, 0.05],
      ['at 50 kJ/mol and 298 K, about 1.7 collisions in a billion have enough energy', arr.frac(50, 298) * 1e9, 1.73, 0.01],
      ['the rate at 298 K compared with itself is 1', arr.ratio(77, 298), 1, 1e-12]
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
