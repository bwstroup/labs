/* Matter and Motion's own models (P1 Mechanics, P2 Thermodynamics, P3 Waves and electromagnetism, P4 Quantum physics, P5 Relativity and the limits of nature, C1 Atoms and bonds, C2 Energy, equilibrium and rate, C3 Solutions, electrochemistry and analytical methods, C4 Materials science). Loaded through settings.json "scripts".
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

  /* ======================= P3 Waves, optics and electromagnetism ======================= */

  /* ---------- Waves: a sine wave travelling to the right, v = f lambda. ---------- */
  const tw = { y: (x, t, lam, f) => Math.sin((2 * PI * (x - f * lam * t)) / lam) };
  MODELS['travelling-wave'] = {
    init: cfg => ({ lam: cfg.lam ?? 2, f: cfg.f ?? 1, t: cfg.t ?? 0.5 }),
    controls: () => [
      { key: 'lam', label: 'Wavelength', min: 0.5, max: 4, step: 0.1, d: 1, unit: 'm' },
      { key: 'f', label: 'Frequency', min: 0.5, max: 3, step: 0.1, d: 1, unit: 'Hz' },
      { key: 't', label: 'Time since the start', min: 0, max: 2, step: 0.01, d: 2, unit: 's' }],
    scene(cfg, s) {
      const v = s.f * s.lam, xc = s.lam / 4 + v * s.t, crest = xc <= 10 ? xc : s.lam / 4 + ((v * s.t) % s.lam);
      return {
        x: [-0.3, 10.2], y: [0.05, 2.75], xticks: [[2, '2'], [4, '4'], [6, '6'], [8, '8'], [10, '10 m']], yticks: [],
        curves: [{ f: x => 1.35 + tw.y(x, 0, s.lam, s.f), cls: 'ghost', from: 0, to: 10 }, { f: x => 1.35 + tw.y(x, s.t, s.lam, s.f), cls: 'main', from: 0, to: 10 }],
        lines: [{ x1: 0, y1: 1.35, x2: 10, y2: 1.35, cls: 'ghost' }, { x1: s.lam / 4, y1: 2.35, x2: Math.min(crest, 10), y2: 2.35, cls: xc <= 10 ? 'tool' : 'ghost' }],
        dots: [{ x: s.lam / 4, y: 2.35, cls: 'fixed' }, { x: crest, y: 2.35, cls: 'handle' }],
        legend: [['ghost', 'the wave at the start']],
        readout: `<b>Speed ${fmt(v, 2)} m/s</b> · the marked crest has moved ${fmt(v * s.t, 2)} m in ${fmt(s.t, 2)} s`,
        tex: `v = f\\lambda = ${fmt(s.f, 1)} \\times ${fmt(s.lam, 1)} = ${fmt(v, 2)}\\ \\text{m/s}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, t: clamp(Math.round(((x - s.lam / 4) / (s.f * s.lam)) * 100) / 100, 0, 2) }),
    checks: [
      ['sound at 343 m/s and 440 Hz has a wavelength of 0.78 m', 343 / 440, 0.7795, 1e-4],
      ['one wavelength along, the wave repeats', tw.y(1.3 + 2, 0.4, 2, 1.5) - tw.y(1.3, 0.4, 2, 1.5), 0, 1e-12],
      ['after time t the whole shape has moved v t to the right', tw.y(0.7 + 1.5 * 2 * 0.4, 0.4, 2, 1.5) - tw.y(0.7, 0, 2, 1.5), 0, 1e-12],
      ['one period later, the wave is back where it was', tw.y(3.1, 1 / 1.5, 2, 1.5) - tw.y(3.1, 0, 2, 1.5), 0, 1e-12]
    ]
  };

  /* ---------- Standing waves on a guitar string, 0.65 m long, tuned to A at 110 Hz. ---------- */
  const gs = { L: 0.65, f1: 110, v: () => 2 * 0.65 * 110, f: n => n * 110, lam: n => (2 * 0.65) / n };
  MODELS['string-modes'] = {
    init: cfg => ({ n: String(cfg.n ?? 2), p: cfg.p ?? 0.1 }),
    controls: () => [
      { key: 'n', label: 'Harmonic', choices: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6']] },
      { key: 'p', label: 'Moment in one swing', min: 0, max: 1, step: 0.01, d: 2 }],
    scene(cfg, s) {
      const n = +s.n, k = (n * PI) / gs.L, a = Math.cos(2 * PI * s.p), nodes = [];
      for (let i = 0; i <= n; i++) nodes.push({ x: (i * gs.L) / n, y: 1.35, cls: 'fixed' });
      return {
        x: [-0.02, 0.67], y: [0.05, 2.7], xticks: [[0.2, '20'], [0.4, '40'], [0.6, '60 cm']], yticks: [],
        curves: [{ f: x => 1.35 + Math.sin(k * x), cls: 'ghost', from: 0, to: gs.L }, { f: x => 1.35 - Math.sin(k * x), cls: 'ghost', from: 0, to: gs.L }, { f: x => 1.35 + a * Math.sin(k * x), cls: 'main', from: 0, to: gs.L }],
        dots: nodes,
        legend: [['ghost', 'the farthest it swings']],
        readout: `Harmonic ${n}: <b>${fmt(gs.f(n), 0)} Hz</b> · wavelength ${fmt(gs.lam(n) * 100, 1)} cm · ${n - 1} still point${n === 2 ? '' : 's'} between the ends`,
        tex: `f_n = \\frac{n v}{2L} = ${n} \\times 110 = ${fmt(gs.f(n), 0)}\\ \\text{Hz}`
      };
    },
    drag: (cfg, s, x, y) => ({ ...s, p: clamp(Math.round((Math.acos(clamp(y - 1.35, -1, 1)) / (2 * PI)) * 100) / 100, 0, 1) }),
    checks: [
      ['the 0.65 m string tuned to 110 Hz carries waves at 143 m/s', gs.v(), 143, 1e-9],
      ['the third harmonic is 330 Hz', gs.f(3), 330, 0],
      ['the third harmonic fits one and a half wavelengths: 43.3 cm each', gs.lam(3), 0.4333, 1e-4],
      ['frequency times wavelength is the wave speed for every harmonic', gs.f(5) * gs.lam(5), gs.v(), 1e-9]
    ]
  };

  /* ---------- Two slits: bright and dark bands on a screen 1 m away; slits 0.04 mm wide. ---------- */
  const ds = {
    D: 1, a: 0.04,
    I: (y, lam, d) => { const u = (PI * ds.a * 1e-3 * y * 1e-3) / (lam * 1e-9 * ds.D), env = u === 0 ? 1 : (Math.sin(u) / u) ** 2; return Math.cos((PI * d * 1e-3 * y * 1e-3) / (lam * 1e-9 * ds.D)) ** 2 * env; },
    env: (y, lam) => { const u = (PI * ds.a * 1e-3 * y * 1e-3) / (lam * 1e-9 * ds.D); return u === 0 ? 1 : (Math.sin(u) / u) ** 2; },
    gap: (lam, d) => (lam * 1e-9 * ds.D) / (d * 1e-3) * 1e3 // mm
  };
  MODELS['two-slit'] = {
    init: cfg => ({ lam: cfg.lam ?? 633, d: cfg.d ?? 0.25 }),
    controls: () => [
      { key: 'lam', label: 'Wavelength (colour)', min: 400, max: 700, step: 5, d: 0, unit: 'nm' },
      { key: 'd', label: 'Distance between the slits', min: 0.1, max: 1, step: 0.01, d: 2, unit: 'mm' }],
    scene(cfg, s) {
      const g = ds.gap(s.lam, s.d);
      return {
        x: [-15.5, 15.5], y: [-0.06, 1.12], xticks: [[-10, '−10'], [-5, '−5'], [5, '5'], [10, '10 mm']], yticks: [],
        curves: [{ f: y => ds.env(y, s.lam), cls: 'ghost', from: -15.5, to: 15.5 }, { f: y => ds.I(y, s.lam, s.d), cls: 'main', from: -15.5, to: 15.5, n: 1600 }],
        dots: [{ x: 0, y: 1, cls: 'fixed' }, ...(g < 15 ? [{ x: g, y: ds.I(g, s.lam, s.d), cls: 'handle' }] : [])],
        legend: [['ghost', 'one slit alone']],
        readout: `<b>Bright bands ${fmt(g, 2)} mm apart</b> · ${s.lam < 450 ? 'violet' : s.lam < 495 ? 'blue' : s.lam < 570 ? 'green' : s.lam < 590 ? 'yellow' : s.lam < 620 ? 'orange' : 'red'} light`,
        tex: `\\begin{gathered}\\Delta y = \\frac{\\lambda D}{d}\\\\ = \\frac{${fmt(s.lam, 0)}\\ \\text{nm} \\times 1\\ \\text{m}}{${fmt(s.d, 2)}\\ \\text{mm}} = ${fmt(g, 2)}\\ \\text{mm}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, d: clamp(Math.round(((s.lam * 1e-6) / Math.max(Math.abs(x), 0.3)) * 100) / 100, 0.1, 1) }),
    checks: [
      ['red laser (633 nm), slits 0.25 mm apart, screen 1 m: bands 2.53 mm apart', ds.gap(633, 0.25), 2.532, 1e-3],
      ['the middle of the screen is brightest', ds.I(0, 633, 0.25), 1, 1e-12],
      ['halfway between bright bands it is dark', ds.I(ds.gap(633, 0.25) / 2, 633, 0.25), 0, 1e-12],
      ['one slit 0.04 mm wide spreads red light to its first dark band at 15.8 mm', (633e-9 / 0.04e-3) * 1e3, 15.825, 1e-3]
    ]
  };

  /* ---------- Fermat: light from A in air to B under water or glass takes the quickest path. ---------- */
  const fe = {
    A: [60, 20], B: [300, 200], Y: 100, px: 0.01, // 1 px = 1 cm
    n: m => (m === 'glass' ? 1.5 : 1.333),
    time: (x, n) => (Math.hypot(x - 60, 80) + n * Math.hypot(300 - x, 100)) * 0.01 / 299792458, // seconds
    best(n) { let a = 60, b = 300; for (let i = 0; i < 200; i++) { const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if (fe.time(m1, n) < fe.time(m2, n)) b = m2; else a = m1; } return (a + b) / 2; },
    angles: x => [Math.atan2(x - 60, 80), Math.atan2(300 - x, 100)]
  };
  MODELS['refraction'] = {
    init: cfg => ({ m: cfg.m ?? 'water', x: cfg.x ?? 240 }),
    controls: () => [
      { key: 'm', label: 'Lower layer', choices: [['water', 'water'], ['glass', 'glass']] },
      { key: 'x', label: 'Where the path crosses the surface', min: 70, max: 290, step: 1, d: 0, unit: 'cm' }],
    scene(cfg, s) {
      const n = fe.n(s.m), xb = fe.best(n), t = fe.time(s.x, n), t0 = fe.time(xb, n), [a1, a2] = fe.angles(s.x);
      let d = ''; for (let i = 0; i <= 60; i++) { const x = 60 + (240 * i) / 60, tt = fe.time(x, n); d += (i ? 'L' : 'M') + (250 + (x - 60) * 0.42).toFixed(1) + ',' + (66 - ((tt - t0) / t0) * 220).toFixed(1); }
      return {
        viewBox: '0 0 360 220',
        svg: `<rect x="0" y="${fe.Y}" width="360" height="120" style="fill:var(--a1);fill-opacity:.14"/><line x1="0" y1="${fe.Y}" x2="360" y2="${fe.Y}" ${st('--ink-2', 1.5)}/>` +
          `<line x1="${s.x}" y1="${fe.Y - 40}" x2="${s.x}" y2="${fe.Y + 40}" ${st('--rule', 1.5)}/>` +
          `<path d="M60,20L${xb},${fe.Y}L300,200" ${st('--rule', 2)}/><path d="M60,20L${s.x},${fe.Y}L300,200" ${st('--ink', 2.5)}/>` +
          `<circle cx="60" cy="20" r="6" ${fill('--a2')}/><circle cx="300" cy="200" r="6" ${fill('--a2')}/>` + txt(70, 24, 'A') + txt(284, 204, 'B') +
          `<circle cx="${s.x}" cy="${fe.Y}" r="9" style="fill:var(--a1);stroke:var(--card);stroke-width:2.5"/>` + txt(6, 94, 'air') + txt(6, 118, s.m) +
          `<rect x="244" y="6" width="110" height="66" style="fill:var(--card);stroke:var(--rule)"/><path d="${d}" ${st('--ink-2', 1.5)}/>` +
          `<circle cx="${250 + (s.x - 60) * 0.42}" cy="${clamp(66 - ((t - t0) / t0) * 220, 8, 70)}" r="4" ${fill('--a1')}/>` + `<text x="250" y="20" style="fill:var(--ink-2);font-size:11px">time taken</text>`,
        readout: `Angles from upright: ${fmt(a1 / DEG, 0)}° in air, ${fmt(a2 / DEG, 0)}° in ${s.m} · <b>${t - t0 < t0 * 1e-4 ? 'the quickest path' : fmt(((t - t0) / t0) * 100, 1) + '% slower than the quickest'}</b>`,
        tex: `\\begin{gathered}\\frac{\\sin\\theta_1}{\\sin\\theta_2} = \\frac{${fmt(Math.sin(a1), 3)}}{${fmt(Math.sin(a2), 3)}} = ${fmt(Math.sin(a1) / Math.sin(a2), 3)}\\\\ \\text{(${s.m}: } n = ${fmt(n, 2)}\\text{)}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, x: clamp(Math.round(x), 70, 290) }),
    checks: [
      ['the quickest path through water obeys Snell: sin ratio 1.333', (([a, b]) => Math.sin(a) / Math.sin(b))(fe.angles(fe.best(1.333))), 1.333, 1e-4],
      ['the quickest path through glass obeys Snell: sin ratio 1.5', (([a, b]) => Math.sin(a) / Math.sin(b))(fe.angles(fe.best(1.5))), 1.5, 1e-4],
      ['the straight line from A to B is slower than the bent path', fe.time(60 + 240 * 80 / 180, 1.5) > fe.time(fe.best(1.5), 1.5) ? 1 : 0, 1, 0],
      ['light leaving glass is trapped beyond 41.8 degrees', Math.asin(1 / 1.5) / DEG, 41.81, 0.01]
    ]
  };

  /* ---------- Electric fields: two point charges; arrows show the field. 1 px = 1 mm. ---------- */
  const KC = 8.9875517923e9;
  const ef = {
    field(x, y, cs) { let ex = 0, ey = 0; for (const [q, cx, cy] of cs) { if (!q) continue; const dx = (x - cx) / 1000, dy = (y - cy) / 1000, r2 = dx * dx + dy * dy, r = Math.sqrt(r2), e = (KC * q * 1e-9) / r2; ex += (e * dx) / r; ey += (e * dy) / r; } return [ex, ey]; },
    force: (q1, q2, rmm) => (KC * q1 * 1e-9 * q2 * 1e-9) / (rmm / 1000) ** 2
  };
  MODELS['charges'] = {
    init: cfg => ({ q: cfg.q ?? -1, r: cfg.r ?? 120 }),
    controls: () => [
      { key: 'q', label: 'Right-hand charge', min: -2, max: 2, step: 0.5, d: 1, unit: 'nC' },
      { key: 'r', label: 'Distance apart', min: 40, max: 240, step: 5, d: 0, unit: 'mm' }],
    scene(cfg, s) {
      const x1 = 180 - s.r / 2, x2 = 180 + s.r / 2, cs = [[1, x1, 110], [s.q, x2, 110]];
      let svg = '';
      for (let gy = 14; gy < 220; gy += 24) for (let gx = 12; gx < 360; gx += 24) {
        if (Math.hypot(gx - x1, gy - 110) < 16 || (s.q && Math.hypot(gx - x2, gy - 110) < 16)) continue;
        const [ex, ey] = ef.field(gx, gy, cs), E = Math.hypot(ex, ey); if (E < 1) continue;
        const L = clamp(4 + 4 * Math.log10(E / 50), 3, 11), ux = ex / E, uy = ey / E;
        svg += arrow(gx - ux * L, gy - uy * L, gx + ux * L, gy + uy * L, '--ink-2').replace(/stroke-width:2.5/g, 'stroke-width:1.5');
      }
      const ch = (x, q) => `<circle cx="${x}" cy="110" r="12" style="fill:var(${q > 0 ? '--a2' : q < 0 ? '--a1' : '--rule'});stroke:var(--card);stroke-width:2.5"/><text x="${x}" y="115" text-anchor="middle" style="fill:var(--card);font-size:16px;font-weight:700">${q > 0 ? '+' : q < 0 ? '−' : '0'}</text>`;
      const F = ef.force(1, s.q, s.r);
      return {
        viewBox: '0 0 360 220', svg: svg + ch(x1, 1) + ch(x2, s.q),
        readout: `Left charge +1 nC · <b>${s.q === 0 ? 'no force' : `they ${F > 0 ? 'push apart' : 'pull together'} with ${fmt(Math.abs(F) * 1e6, 2)} µN`}</b>`,
        tex: `\\begin{gathered}F = \\frac{k q_1 q_2}{r^2}\\\\ = \\frac{(8.99\\times10^{9})(${fmt(s.q, 1)}\\times10^{-18})}{${fmt(s.r / 1000, 3)}^2}\\\\ = ${fmt(F * 1e6, 2)}\\ \\mu\\text{N}\\end{gathered}`
      };
    },
    drag(cfg, s, x) { return { ...s, r: clamp(Math.round((2 * (x - 180)) / 5) * 5, 40, 240) }; },
    checks: [
      ['two 1 microcoulomb charges 1 m apart push with 8.99 mN', KC * 1e-6 * 1e-6, 8.988e-3, 1e-6],
      ['1 nC makes a field of 8.99 N/C at 1 m', ef.field(1000, 0, [[1, 0, 0]])[0], 8.988, 1e-3],
      ['halfway between two equal charges the field is zero', Math.hypot(...ef.field(180, 110, [[1, 120, 110], [1, 240, 110]])), 0, 1e-9],
      ['twice the distance, a quarter of the force', ef.force(1, 1, 200) / ef.force(1, 1, 100), 0.25, 1e-12]
    ]
  };

  /* ---------- Induction: a coil turning in a magnetic field of 0.1 T, area 0.01 m^2. ---------- */
  const gen = { B: 0.1, A: 0.01, peak: (N, f) => N * 0.1 * 0.01 * 2 * PI * f, emf: (t, N, f) => N * 0.1 * 0.01 * 2 * PI * f * Math.sin(2 * PI * f * t) };
  MODELS['generator'] = {
    init: cfg => ({ N: cfg.N ?? 100, f: cfg.f ?? 50 }),
    controls: () => [
      { key: 'N', label: 'Turns of wire', min: 10, max: 200, step: 10, d: 0 },
      { key: 'f', label: 'Turns per second', min: 10, max: 60, step: 1, d: 0, unit: 'Hz' }],
    scene(cfg, s) {
      const P = gen.peak(s.N, s.f);
      return {
        x: [0, 0.105], y: [1, 166], xticks: [[0.025, '25'], [0.05, '50'], [0.075, '75'], [0.1, '100 ms']], yticks: [[32, '−50'], [83, '0'], [133, '50 V']],
        curves: [{ f: t => 83 + gen.emf(t, s.N, s.f), cls: 'main', from: 0, to: 0.105, n: 700 }],
        lines: [{ x1: 0, y1: 83, x2: 0.105, y2: 83, cls: 'ghost' }],
        dots: [{ x: 1 / (4 * s.f), y: 83 + P, cls: 'handle' }],
        readout: `<b>Peak voltage ${fmt(P, 1)} V</b> · ${fmt(s.f * 0.1, 1)} turns in 0.1 s`,
        tex: `\\begin{gathered}\\mathcal{E}_{\\max} = N B A \\omega\\\\ = ${fmt(s.N, 0)} \\times 0.1 \\times 0.01 \\times 2\\pi \\times ${fmt(s.f, 0)}\\\\ = ${fmt(P, 1)}\\ \\text{V}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, f: clamp(Math.round(1 / (4 * Math.max(x, 1 / 240))), 10, 60) }),
    checks: [
      ['100 turns at 50 Hz in 0.1 T, 0.01 m²: peak 31.4 V', gen.peak(100, 50), 31.416, 1e-3],
      ['the voltage is greatest a quarter turn in', gen.emf(1 / 200, 100, 50), gen.peak(100, 50), 1e-9],
      ['light speed from the electric and magnetic constants: 299 792 km/s', 1 / Math.sqrt(1.25663706212e-6 * 8.8541878128e-12) / 1000, 299792.458, 0.01]
    ]
  };

  /* ======================= P4 Quantum physics ======================= */
  const HP = 6.62607015e-34, HB = HP / (2 * PI), QE = 1.602176634e-19, ME = 9.1093837015e-31, CL = 299792458, EPS0 = 8.8541878128e-12;
  const HC = (HP * CL) / QE * 1e9; // 1239.84 eV nm
  const colourName = nm => nm < 380 ? 'ultraviolet' : nm < 450 ? 'violet' : nm < 495 ? 'blue' : nm < 570 ? 'green' : nm < 590 ? 'yellow' : nm < 620 ? 'orange' : nm <= 750 ? 'red' : 'infrared';
  const mulberry = seed => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* ---------- Quanta: light on a metal. Each photon brings hf; the electron pays W to get out. ---------- */
  const pe = {
    metals: { sodium: 2.28, calcium: 2.87, zinc: 4.33 },
    E: nm => HC / nm, K: (nm, W) => Math.max(0, HC / nm - W),
    thz: nm => CL / (nm * 1e-9) / 1e12, kAt: (thz, W) => (HP * thz * 1e12) / QE - W
  };
  MODELS['photoelectric'] = {
    init: cfg => ({ m: cfg.m ?? 'sodium', lam: cfg.lam ?? 450 }),
    controls: () => [
      { key: 'm', label: 'Metal', choices: [['sodium', 'sodium'], ['calcium', 'calcium'], ['zinc', 'zinc']] },
      { key: 'lam', label: 'Wavelength of the light', min: 200, max: 700, step: 5, d: 0, unit: 'nm' }],
    scene(cfg, s) {
      const W = pe.metals[s.m], E = pe.E(s.lam), K = pe.K(s.lam, W), f = pe.thz(s.lam), f0 = (W * QE) / HP / 1e12;
      const others = Object.entries(pe.metals).filter(([k]) => k !== s.m);
      return {
        x: [360, 1540], y: [-0.35, 4.45], xticks: [[400, '400'], [800, '800'], [1200, '1200 THz']], yticks: [[1, '1'], [2, '2'], [3, '3'], [4, '4 eV']],
        curves: [...others.map(([, w]) => ({ f: x => pe.kAt(x, w), cls: 'ghost', from: (w * QE) / HP / 1e12, to: 1540 })), { f: x => pe.kAt(x, W), cls: 'main', from: f0, to: 1540 }],
        dots: [{ x: f0, y: 0, cls: 'fixed' }, { x: f, y: K, cls: 'handle' }],
        legend: [['main', s.m], ['ghost', 'the other two metals']],
        readout: `${colourName(s.lam)[0].toUpperCase() + colourName(s.lam).slice(1)} photon: <b>${fmt(E, 2)} eV</b> · ` + (K > 0 ? `electrons out with up to <b>${fmt(K, 2)} eV</b>` : `<b>none out</b>, however bright`),
        tex: `\\begin{gathered}E = \\frac{hc}{\\lambda} = ${fmt(E, 2)}\\ \\text{eV}\\\\ ` +
          (K > 0 ? `K_{\\max} = E - W = ${fmt(K, 2)}\\ \\text{eV}` : `E < W = ${fmt(W, 2)}\\ \\text{eV}`) + `\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, lam: clamp(Math.round(CL / (Math.max(x, 1) * 1e12) * 1e9 / 5) * 5, 200, 700) }),
    checks: [
      ['a 500 nm photon carries 2.48 eV', pe.E(500), 2.4797, 1e-4],
      ['light longer than 544 nm frees nothing from sodium', HC / 2.28, 543.8, 0.1],
      ['the slope of electron energy against frequency is h/e = 4.136e-15 eV s', (pe.K(300, 2.28) - pe.K(400, 2.28)) / ((pe.thz(300) - pe.thz(400)) * 1e12) * 1e15, 4.1357, 1e-4],
      ['green light at 532 nm frees no electrons from zinc', pe.K(532, 4.33), 0, 0],
      ['a 1 W green laser at 532 nm sends 2.68e18 photons a second', 1 / ((HP * CL) / 532e-9) / 1e18, 2.678, 1e-3]
    ]
  };

  /* ---------- Electrons through two slits, one at a time. x across the screen in band spacings. ---------- */
  const eh = {
    MAX: 5000, X: 4, ENV: 4.5,
    I(x, watch) { const u = (PI * x) / eh.ENV, env = u === 0 ? 1 : (Math.sin(u) / u) ** 2; return watch ? env : Math.cos(PI * x) ** 2 * env; },
    cache: {},
    hits(watch) {
      const k = watch ? 'w' : 'n'; if (eh.cache[k]) return eh.cache[k];
      const r = mulberry(watch ? 1801 : 1989), out = [];
      while (out.length < eh.MAX) { const x = (2 * r() - 1) * eh.X, u = r(), y = r(); if (u < eh.I(x, watch)) out.push([x, y]); }
      return (eh.cache[k] = out);
    },
    area: watch => simpson(x => eh.I(x, watch), -4, 4, 4000),
    lam: V => HP / Math.sqrt(2 * ME * QE * V * (1 + (QE * V) / (2 * ME * CL * CL)))
  };
  MODELS['electron-hits'] = {
    init: cfg => ({ n: cfg.n ?? 300, watch: cfg.watch ?? 'no' }),
    controls: () => [
      { key: 'n', label: 'Electrons sent, one at a time', min: 1, max: 5000, step: 1, d: 0, scale: 'log' },
      { key: 'watch', label: 'Detector at the slits', choices: [['no', 'off'], ['yes', 'on: see which slit']] }],
    scene(cfg, s) {
      const w = s.watch === 'yes', n = Math.round(s.n), hs = eh.hits(w).slice(0, n), sx = x => 20 + ((x + 4) / 8) * 320, r = n <= 30 ? 4 : n <= 600 ? 2.4 : 1.5;
      let svg = `<rect x="20" y="10" width="320" height="112" style="fill:var(--card);stroke:var(--rule)"/>`;
      svg += hs.map(([x, y], i) => `<circle cx="${sx(x).toFixed(1)}" cy="${(14 + y * 104).toFixed(1)}" r="${i === n - 1 && n < 600 ? 5 : r}" ${fill(i === n - 1 && n < 600 ? '--a1' : '--ink')}/>`).join('');
      const bins = 64, bw = 8 / bins, c = new Array(bins).fill(0); for (const [x] of hs) c[Math.min(bins - 1, Math.floor((x + 4) / bw))]++;
      const per = (n * bw) / eh.area(w), H0 = 206, Hs = 62;
      svg += c.map((k, i) => `<rect x="${(20 + i * 5).toFixed(1)}" y="${(H0 - Math.min(78, (k / per) * Hs)).toFixed(1)}" width="4.2" height="${Math.min(78, (k / per) * Hs).toFixed(1)}" style="fill:var(--a1);fill-opacity:.45"/>`).join('');
      let d = ''; for (let i = 0; i <= 320; i++) { const x = -4 + (8 * i) / 320; d += (i ? 'L' : 'M') + (20 + i) + ',' + (H0 - eh.I(x, w) * Hs).toFixed(1); }
      svg += `<path d="${d}" ${st('--ink-2', 1.5)}/><line x1="20" y1="${H0}" x2="340" y2="${H0}" ${st('--rule', 1.5)}/>` + `<text x="22" y="138" style="fill:var(--ink-2);font-size:12px">count across the screen</text>`;
      return {
        viewBox: '0 0 360 220', svg,
        readout: n === 1 ? 'One electron makes <b>one dot</b>. Where it lands looks random.' : `<b>${n} electrons</b> · ` + (w ? 'watched: <b>no bands</b>' : n < 80 ? 'scattered so far' : '<b>bands</b> appear'),
        tex: w ? `P(x) = |\\psi_1|^2 + |\\psi_2|^2` : `\\begin{gathered}P(x) = |\\psi_1 + \\psi_2|^2\\\\ = |\\psi_1|^2 + |\\psi_2|^2 + 2\\,\\mathrm{Re}\\,\\psi_1^{*}\\psi_2\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, n: clamp(Math.round(Math.pow(5000, clamp((x - 20) / 320, 0, 1))), 1, 5000) }),
    checks: [
      ['an electron at 100 eV has a wavelength of 0.123 nm', eh.lam(100) * 1e9, 0.1226, 1e-4],
      ['electrons at 50 kV (Tonomura, 1989) have a wavelength of 5.36 pm', eh.lam(50000) * 1e12, 5.355, 2e-3],
      ['halfway between bright bands no electron is expected', eh.I(0.5, false), 0, 1e-12],
      ['with the detector on, that same place gets electrons', eh.I(0.5, true) > 0.9 ? 1 : 0, 1, 0],
      ['of 5000 dots, the share in the middle band matches the prediction', eh.hits(false).filter(([x]) => Math.abs(x) < 0.5).length / 5000, simpson(x => eh.I(x, false), -0.5, 0.5) / eh.area(false), 0.02]
    ]
  };

  /* ---------- Uncertainty: a narrower packet in space is wider in speed (an electron). ---------- */
  const wp = {
    sv: sx => HB / (2 * ME * sx * 1e-9) / 1000, // km/s
    sx: sv => HB / (2 * ME * sv * 1000) * 1e9,
    product() { // numeric: Fourier transform of a Gaussian, sigma_x times sigma_k
      const psi = x => Math.exp(-x * x / 4), phi = k => simpson(x => psi(x) * Math.cos(k * x), -12, 12, 600);
      const sxx = Math.sqrt(simpson(x => x * x * psi(x) ** 2, -12, 12) / simpson(x => psi(x) ** 2, -12, 12));
      const ks = [], n = 240; for (let i = 0; i <= n; i++) ks.push(-6 + (12 * i) / n);
      const p2 = ks.map(k => phi(k) ** 2), h = 12 / n; let a = 0, b = 0;
      p2.forEach((v, i) => { const w = i === 0 || i === n ? 1 : i % 2 ? 4 : 2; a += w * v; b += w * v * ks[i] ** 2; });
      return sxx * Math.sqrt(b / a);
    }
  };
  MODELS['wave-packet'] = {
    init: cfg => ({ sx: cfg.sx ?? 0.1 }),
    controls: () => [{ key: 'sx', label: 'How tightly the position is known', min: 0.05, max: 0.5, step: 0.01, d: 2, unit: 'nm', scale: 'log' }],
    scene(cfg, s) {
      const sv = wp.sv(s.sx), B = 168, Hh = 112;
      const panel = (cx, sig, half, unit, lab, title) => {
        let d = ''; const X = v => cx + (v / half) * 78;
        for (let i = 0; i <= 120; i++) { const v = -half + (2 * half * i) / 120; d += (i ? 'L' : 'M') + X(v).toFixed(1) + ',' + (B - Hh * Math.exp(-(v * v) / (2 * sig * sig))).toFixed(1); }
        const w = Math.min(sig, half) / half * 78;
        return `<path d="${d}L${cx + 78},${B}L${cx - 78},${B}Z" style="fill:var(--a1);fill-opacity:.2"/><path d="${d}" ${st('--ink', 2.5)}/>` +
          `<line x1="${cx - 80}" y1="${B}" x2="${cx + 80}" y2="${B}" ${st('--rule', 1.5)}/>` + `<path d="M${cx - w},183V197M${cx - w},190H${cx + w}M${cx + w},183V197" ${st('--a2', 2.5)}/>` +
          txt(cx, 212, lab, 'text-anchor="middle"') + txt(cx, 26, title, 'text-anchor="middle"') +
          `<line x1="${cx - 78}" y1="${B - 3}" x2="${cx - 78}" y2="${B + 3}" ${st('--ink-2', 1)}/><line x1="${cx + 78}" y1="${B - 3}" x2="${cx + 78}" y2="${B + 3}" ${st('--ink-2', 1)}/>` +
          `<text x="${cx + 78}" y="${B + 14}" text-anchor="end" style="fill:var(--ink-2);font-size:11px">${unit}</text>`;
      };
      return {
        viewBox: '0 0 360 220',
        svg: panel(92, s.sx, 1, '1 nm', `± ${fmt(s.sx, 2)} nm`, 'where it is') + panel(268, sv, 3000, '3000 km/s', `± ${fmt(sv, 0)} km/s`, 'how fast it moves') +
          `<line x1="180" y1="40" x2="180" y2="200" ${st('--rule', 1)}/>`,
        readout: `Position known to ± ${fmt(s.sx, 2)} nm · <b>speed spread ± ${fmt(sv, 0)} km/s</b> · halve one and the other doubles`,
        tex: `\\begin{gathered}\\sigma_x \\sigma_p = \\hbar/2\\\\ \\sigma_v = \\frac{\\hbar}{2 m \\sigma_x} = ${fmt(sv, 0)}\\ \\text{km/s}\\end{gathered}`
      };
    },
    drag(cfg, s, x) {
      const sx = x < 180 ? Math.abs(x - 92) / 78 : wp.sx((Math.abs(x - 268) / 78) * 3000);
      return { ...s, sx: clamp(Math.round(sx * 100) / 100, 0.05, 0.5) };
    },
    checks: [
      ['a Gaussian and its Fourier transform: spreads multiply to exactly one half', wp.product(), 0.5, 1e-4],
      ['an electron pinned to 0.1 nm has a speed spread of 579 km/s', wp.sv(0.1), 578.9, 0.1],
      ['a 1 g marble pinned to 1 micrometre: speed spread 5.27e-26 m/s', (HB / (2 * 1e-3 * 1e-6)) * 1e26, 5.273, 1e-3],
      ['twice as wide in space, half as wide in speed', wp.sv(0.4) / wp.sv(0.2), 0.5, 1e-12]
    ]
  };

  /* ---------- Hydrogen: energy levels, and the electron wave that fits round each one. ---------- */
  const hy = {
    RY: HC * 1.09677583e7 * 1e-9, // 13.598 eV (with the nucleus's recoil)
    E: n => -hy.RY / (n * n),
    lam: (up, lo) => HC / (hy.E(up) - hy.E(lo)),
    a0: (EPS0 * HP * HP) / (PI * ME * QE * QE),
    ryConst: (ME * QE ** 4) / (8 * EPS0 * EPS0 * HP * HP) / QE,
    y: n => 24 + (-hy.E(n) / hy.RY) * 180
  };
  MODELS['hydrogen'] = {
    init: cfg => ({ up: String(cfg.up ?? 3), lo: String(cfg.lo ?? 2) }),
    controls: () => [
      { key: 'up', label: 'Starting level', choices: [['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6']] },
      { key: 'lo', label: 'Falls to level', choices: [['1', '1'], ['2', '2'], ['3', '3']] }],
    scene(cfg, s) {
      const up = +s.up, lo = +s.lo, ok = lo < up;
      let svg = `<line x1="30" y1="24" x2="150" y2="24" style="stroke:var(--rule);stroke-width:1.5;stroke-dasharray:4 4"/>` + `<text x="154" y="28" style="fill:var(--ink-2);font-size:12px">free</text>`;
      for (let n = 1; n <= 6; n++) {
        const yy = hy.y(n), hi = ok && (n === up || n === lo);
        svg += `<line x1="30" y1="${yy}" x2="150" y2="${yy}" ${st(hi ? '--ink' : '--ink-2', hi ? 3 : 1.5)}/>`;
        if (n <= 3) svg += `<text x="154" y="${yy + 5}" style="fill:var(--ink-2);font-size:12px">${n}  ${fmt(hy.E(n), 1)} eV</text>`;
      }
      if (ok) svg += arrow(100, hy.y(up), 100, hy.y(lo), '--a2');
      const cx = 286, cy = 112, R = 52, A = 7;
      let d = ''; for (let i = 0; i <= 360; i++) { const t = (i * PI) / 180, r = R + A * Math.sin(up * t); d += (i ? 'L' : 'M') + (cx + r * Math.cos(t)).toFixed(1) + ',' + (cy - r * Math.sin(t)).toFixed(1); }
      svg += `<circle cx="${cx}" cy="${cy}" r="${R}" ${st('--rule', 1.5)}/><path d="${d}" ${st('--a1', 2.5)}/><circle cx="${cx}" cy="${cy}" r="5" ${fill('--a2')}/>` + txt(cx, 200, `level ${up}: ${up} waves round`, 'text-anchor="middle"');
      const L = ok ? hy.lam(up, lo) : 0, dE = ok ? hy.E(up) - hy.E(lo) : 0;
      return {
        viewBox: '0 0 360 220', svg,
        readout: ok ? `<b>${fmt(dE, 2)} eV</b>: ${colourName(L)} light at <b>${fmt(L, 1)} nm</b>` : 'Choose a lower level under the starting one.',
        tex: ok ? `\\begin{gathered}\\Delta E = 13.6\\left(\\frac{1}{${lo}^2} - \\frac{1}{${up}^2}\\right) = ${fmt(dE, 2)}\\ \\text{eV}\\\\ \\lambda = \\frac{hc}{\\Delta E} = ${fmt(L, 1)}\\ \\text{nm}\\end{gathered}` : `E_n = -\\frac{13.6\\ \\text{eV}}{n^2}`
      };
    },
    drag(cfg, s, x, y) {
      if (x > 180) return s;
      let best = 2; for (let n = 2; n <= 6; n++) if (Math.abs(hy.y(n) - y) < Math.abs(hy.y(best) - y)) best = n;
      return best > +s.lo ? { ...s, up: String(best) } : s;
    },
    checks: [
      ['level 3 to 2 gives red light at 656.5 nm (656.3 nm in air)', hy.lam(3, 2), 656.47, 0.05],
      ['level 2 to 1 gives ultraviolet at 121.6 nm', hy.lam(2, 1), 121.57, 0.05],
      ['binding energy from the constants of nature: 13.606 eV', hy.ryConst, 13.6057, 1e-3],
      ['the smallest orbit, from the constants: 0.0529 nm', hy.a0 * 1e9, 0.052918, 1e-6],
      ['level 3 fits exactly three electron wavelengths round', (2 * PI * 9 * hy.a0) / (HP / (ME * (QE * QE) / (2 * EPS0 * HP * 3))), 3, 1e-9]
    ]
  };

  /* ---------- An electron in a box: only standing waves fit, so only some energies are allowed. ---------- */
  const bx = {
    E: (n, L) => (n * n * HP * HP) / (8 * ME * (L * 1e-9) ** 2) / QE, // eV
    grid(k, L, N = 400) { // k-th lowest eigenvalue of the Hamiltonian as an N by N matrix (Sturm count and bisection), in eV
      const dx = (L * 1e-9) / (N + 1), t = (HB * HB) / (2 * ME * dx * dx) / QE;
      const count = lam => { let c = 0, d = 2 * t - lam; if (d < 0) c++; for (let i = 1; i < N; i++) { d = 2 * t - lam - (t * t) / (d || 1e-300); if (d < 0) c++; } return c; };
      let a = 0, b = 4 * t; for (let i = 0; i < 100; i++) { const m = (a + b) / 2; if (count(m) >= k) b = m; else a = m; }
      return (a + b) / 2;
    },
    top: (n, L) => bx.E(Math.max(n, 3), L) * 1.3
  };
  MODELS['box'] = {
    init: cfg => ({ n: String(cfg.n ?? 2), L: cfg.L ?? 1 }),
    controls: () => [
      { key: 'n', label: 'Level', choices: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']] },
      { key: 'L', label: 'Width of the box', min: 0.5, max: 2, step: 0.05, d: 2, unit: 'nm' }],
    scene(cfg, s) {
      const n = +s.n, L = s.L, E = bx.E(n, L), top = bx.top(n, L), amp = 0.11 * top, k = (n * PI) / L, stp = niceStep(top), yt = [];
      for (let v = stp; v < top * 0.98; v += stp) yt.push([v, fmt(v, stp < 1 ? (stp < 0.1 ? 2 : 1) : 0)]);
      if (yt.length) yt[yt.length - 1][1] += ' eV';
      const lv = []; for (let j = 1; j <= Math.max(n, 3); j++) if (j !== n) lv.push({ x1: 0, y1: bx.E(j, L), x2: L, y2: bx.E(j, L), cls: 'ghost' });
      return {
        x: [-0.12, 2.12], y: [-top * 0.04, top * 1.12], xticks: [[0.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2 nm']], yticks: yt,
        curves: [{ f: x => E + amp * Math.sin(k * x) ** 2, cls: 'second', from: 0, to: L }, { f: x => E + amp * Math.sin(k * x), cls: 'main', from: 0, to: L }],
        lines: [...lv, { x1: 0, y1: E, x2: L, y2: E, cls: 'ghost' }, { x1: 0, y1: 0, x2: 0, y2: top * 1.12, cls: 'tool' }, { x1: L, y1: 0, x2: L, y2: top * 1.12, cls: 'tool' }],
        dots: [{ x: L / (2 * n), y: E + amp, cls: 'handle' }],
        legend: [['main', 'the wave'], ['second', 'chance of finding it'], ['ghost', 'other energies']],
        readout: `Level ${n}: <b>${fmt(E, 3)} eV</b>, ${n * n} times level 1`,
        tex: `\\begin{gathered}E_n = \\frac{n^2 h^2}{8 m L^2} = ${n}^2 \\times \\frac{0.376\\ \\text{eV}}{${fmt(L, 2)}^2}\\\\ = ${fmt(E, 3)}\\ \\text{eV}\\end{gathered}`
      };
    },
    drag(cfg, s, x, y) {
      const n = clamp(Math.round(Math.sqrt(Math.max(y, 0) / bx.E(1, s.L))), 1, 5);
      return { ...s, n: String(n) };
    },
    checks: [
      ['an electron in a 1 nm box: lowest energy 0.376 eV', bx.E(1, 1), 0.37603, 1e-4],
      ['level 2 has four times the energy of level 1', bx.E(2, 1) / bx.E(1, 1), 4, 1e-12],
      ['the Hamiltonian as a 400 by 400 matrix gives the same lowest energy', bx.grid(1, 1) / bx.E(1, 1), 1, 1e-4],
      ['and the same third energy', bx.grid(3, 1) / bx.E(3, 1), 1, 1e-3],
      ['the chance of finding it somewhere in the box is 1', simpson(x => 2 * Math.sin(3 * PI * x) ** 2, 0, 1), 1, 1e-9],
      ['twice as wide a box, a quarter of the energy', bx.E(1, 2) / bx.E(1, 1), 0.25, 1e-12]
    ]
  };

  /* ---------- Sum over paths: Feynman's mirror. Every strip of the mirror sends an arrow; add them head to tail. ---------- */
  const fm = {
    S: [40, 26], P: [176, 26], Y: 112, X0: 12, X1: 204, N: 384, LAM: 6,
    len: x => Math.hypot(x - 40, 112 - 26) + Math.hypot(176 - x, 112 - 26),
    xs: null,
    strips() { if (!fm.xs) { fm.xs = []; for (let i = 0; i < fm.N; i++) fm.xs.push(fm.X0 + ((i + 0.5) * (fm.X1 - fm.X0)) / fm.N); } return fm.xs; },
    phase: x => (2 * PI * fm.len(x)) / fm.LAM,
    keep(m, x) {
      if (m === 'middle') return Math.abs(x - 108) < 32;
      if (m === 'ends') return Math.abs(x - 108) >= 32;
      if (m === 'grating') return x < 76 && Math.cos(fm.phase(x)) > 0;
      if (m === 'left') return x < 76;
      return true;
    },
    walk(m) { const pts = [[0, 0]]; let a = 0, b = 0; for (const x of fm.strips()) if (fm.keep(m, x)) { a += Math.cos(fm.phase(x)); b += Math.sin(fm.phase(x)); pts.push([a, b]); } return pts; },
    size(m) { const p = fm.walk(m), e = p[p.length - 1]; return Math.hypot(e[0], e[1]); },
    best() { let a = 12, b = 204; for (let i = 0; i < 200; i++) { const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if (fm.len(m1) < fm.len(m2)) b = m2; else a = m1; } return (a + b) / 2; }
  };
  MODELS['mirror-paths'] = {
    init: cfg => ({ m: cfg.m ?? 'whole', p: cfg.p ?? 0.2 }),
    controls: () => [
      { key: 'm', label: 'Mirror', choices: [['whole', 'whole'], ['middle', 'middle'], ['ends', 'ends'], ['grating', 'striped end']] },
      { key: 'p', label: 'Path to follow', min: 0, max: 1, step: 0.01, d: 2 }],
    scene(cfg, s) {
      const xs = fm.strips(), x = fm.X0 + s.p * (fm.X1 - fm.X0), on = fm.keep(s.m, x);
      let svg = `<line x1="108" y1="8" x2="108" y2="56" ${st('--ink-2', 3)}/>`;
      let run = null; const seg = (a, b, k) => `<line x1="${a.toFixed(1)}" y1="${fm.Y}" x2="${b.toFixed(1)}" y2="${fm.Y}" ${st(k ? '--ink' : '--rule', k ? 4 : 1.5)}/>`;
      const dx = (fm.X1 - fm.X0) / fm.N;
      xs.forEach(xx => { const k = fm.keep(s.m, xx); if (!run || run.k !== k) { if (run) svg += seg(run.a, xx - dx / 2, run.k); run = { a: xx - dx / 2, k }; } });
      svg += seg(run.a, fm.X1, run.k);
      svg += `<path d="M40,26L108,${fm.Y}L176,26" ${st('--rule', 2)}/><path d="M40,26L${x.toFixed(1)},${fm.Y}L176,26" ${st(on ? '--a1' : '--ink-2', 2.5)}/>` +
        `<circle cx="40" cy="26" r="6" ${fill('--a2')}/><circle cx="176" cy="26" r="6" ${fill('--a2')}/>` + txt(40, 14, 'light', 'text-anchor="middle"') + txt(176, 14, 'eye', 'text-anchor="middle"') +
        `<circle cx="${x.toFixed(1)}" cy="${fm.Y}" r="9" style="fill:var(--a1);stroke:var(--card);stroke-width:2.5"/>`;
      // the arrows, added head to tail, on a fixed scale so the four mirrors compare
      const pts = fm.walk(s.m), sc = fm.scale(), xsArr = pts.map(q => q[0]), ysArr = pts.map(q => q[1]);
      const cxp = 286 - ((Math.min(...xsArr) + Math.max(...xsArr)) / 2) * sc, cyp = 112 + ((Math.min(...ysArr) + Math.max(...ysArr)) / 2) * sc;
      const P = q => [(cxp + q[0] * sc).toFixed(1), (cyp - q[1] * sc).toFixed(1)];
      svg += `<rect x="216" y="6" width="140" height="208" style="fill:var(--card);stroke:var(--rule)"/>`;
      if (pts.length > 1) svg += `<path d="M${pts.map(P).join('L')}" ${st('--ink-2', 1.5)}/>`;
      const e = pts[pts.length - 1], [ax, ay] = P([0, 0]), [bx2, by2] = P(e);
      svg += arrow(+ax, +ay, +bx2, +by2, '--a2');
      if (on) { let i = 0; for (const xx of xs) { if (fm.keep(s.m, xx)) i++; if (xx >= x) break; } const [qx, qy] = P(pts[Math.min(i, pts.length - 1)]); svg += `<circle cx="${qx}" cy="${qy}" r="5" ${fill('--a1')}/>`; }
      svg += `<text x="222" y="208" style="fill:var(--ink-2);font-size:12px">arrows added</text>`;
      const ratio = fm.size(s.m) / fm.size('whole'), extra = (fm.len(x) - fm.len(108)) / fm.LAM;
      const note = { whole: 'mostly from the middle', middle: 'the middle gives most', ends: 'their arrows curl and cancel', grating: 'the end now reflects' }[s.m];
      return {
        viewBox: '0 0 360 220', svg,
        readout: `<b>Final arrow ${fmt(ratio, 2)} times</b> the whole mirror's: ${note} · this path: ${on ? '' : 'removed, '}${fmt(extra, 1)} wavelengths longer`,
        tex: `\\begin{gathered}\\text{arrow} = \\sum_{\\text{paths}} e^{\\,2\\pi i\\,\\ell/\\lambda}\\\\ |\\text{arrow}|^2 = ${fmt(ratio * ratio, 2)} \\times \\text{whole mirror}\\end{gathered}`
      };
    },
    drag(cfg, s, x, y) { return x < 212 ? { ...s, p: clamp(Math.round(((x - fm.X0) / (fm.X1 - fm.X0)) * 100) / 100, 0, 1) } : s; },
    checks: [
      ['the quickest path bounces in the middle, at equal angles', fm.best(), 108, 0.01],
      ['the middle third alone gives about three quarters of the whole arrow', fm.size('middle') / fm.size('whole'), 0.77, 0.01],
      ['the two outer thirds, twice as much mirror, give about a quarter', fm.size('ends') / fm.size('whole'), 0.27, 0.01],
      ['striping the left end gives a much bigger arrow than the whole left end', fm.size('grating') > 5 * fm.size('left') ? 1 : 0, 1, 0],
      ['a 1 g ball moving 1 m in 1 s: action divided by h-bar is 4.74e30', (0.5 * 1e-3 * 1 * 1) / HB / 1e30, 4.741, 1e-3]
    ]
  };
  fm.scale = () => { if (!fm.sc) { let m = 0; for (const k of ['whole', 'middle', 'ends', 'grating']) { const p = fm.walk(k); const xs = p.map(q => q[0]), ys = p.map(q => q[1]); m = Math.max(m, (Math.max(...xs) - Math.min(...xs)) / 128, (Math.max(...ys) - Math.min(...ys)) / 196); } fm.sc = 1 / m; } return fm.sc; };

  /* ======================= P5 Relativity and the limits of nature ======================= */
  const GN = 6.67430e-11, GMS = 1.32712440018e20, GME = 3.986004418e14, RE = 6.371e6, RSUN = 6.957e8, DAY = 86400, ARCSEC = PI / 648000;
  const gam = b => 1 / Math.sqrt(1 - b * b);
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sci = (v, d = 2) => { const e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e; return e >= -2 && e <= 3 ? fmt(v, Math.max(0, d - e)) : `${fmt(m, d)} × 10${String(e).split('').map(c => SUP[c]).join('')}`; };
  const texSci = (v, d = 2) => { const e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e; return e >= -2 && e <= 3 ? fmt(v, Math.max(0, d - e)) : `${fmt(m, d)}\\times10^{${e}}`; };

  /* ---------- A light clock: light bouncing between two mirrors, at rest and moving. ---------- */
  const lc = { muon: b => (gam(b) * b * CL * 2.197e-6) / 1000 }; // km travelled in one muon lifetime
  MODELS['light-clock'] = {
    init: cfg => ({ b: cfg.b ?? 0.6 }),
    controls: () => [{ key: 'b', label: 'Speed of the moving clock (fraction of light speed)', min: 0, max: 0.99, step: 0.01, d: 2 }],
    scene(cfg, s) {
      const g = gam(s.b), H0 = 140, k = Math.min(1, 210 / (H0 * g * s.b || 1)), H = H0 * k, w = H * g * s.b, y1 = 190, y0 = y1 - H;
      const mir = (x, y) => `<line x1="${x - 16}" y1="${y}" x2="${x + 16}" y2="${y}" ${st('--ink', 4)}/>`;
      let svg = mir(50, y0) + mir(50, y1) + `<line x1="50" y1="${y1}" x2="50" y2="${y0}" ${st('--a1', 2.5)}/>` + txt(50, 214, 'at rest', 'text-anchor="middle"');
      svg += mir(120, y1) + mir(120 + w, y0) + `<line x1="120" y1="${y0}" x2="${120 + w}" y2="${y0}" style="stroke:var(--rule);stroke-width:1.5;stroke-dasharray:4 4"/>` +
        `<line x1="120" y1="${y1}" x2="120" y2="${y0}" ${st('--rule', 1.5)}/>` + `<line x1="120" y1="${y1}" x2="${120 + w}" y2="${y0}" ${st('--a2', 2.5)}/>` +
        `<circle cx="${120 + w}" cy="${y0}" r="6" ${fill('--a2')}/>` + txt(120, 214, 'moving: the same light, a longer path');
      return {
        viewBox: '0 0 360 220', svg,
        readout: s.b === 0 ? 'At rest, both clocks tick together.' : `At ${fmt(s.b, 2)} of light speed, the moving clock ticks <b>${fmt(g, 3)} times slower</b> · its 1 second takes ${fmt(g, 3)} s here`,
        tex: `\\begin{gathered}\\gamma = \\frac{1}{\\sqrt{1 - v^2/c^2}}\\\\ = \\frac{1}{\\sqrt{1 - ${fmt(s.b, 2)}^2}} = ${fmt(g, 3)}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, b: clamp(Math.round(((x - 20) / 320) * 99) / 100, 0, 0.99) }),
    checks: [
      ['at 0.6 of light speed, clocks run 1.25 times slower', gam(0.6), 1.25, 1e-12],
      ['at 0.8, 1.667 times', gam(0.8), 5 / 3, 1e-12],
      ['a muon at 0.995 c lives long enough to travel 6.6 km, not 0.66 km', lc.muon(0.995), 6.56, 0.01],
      ['an airliner at 300 m/s for 15 hours: its clock falls 27 ns behind', (gam(300 / CL) - 1) * 15 * 3600 * 1e9, 27.0, 0.1]
    ]
  };

  /* ---------- Spacetime diagram: two flashes, simultaneous for the platform, seen from a train. c = 1. ---------- */
  const stm = {
    to: (b, x, t) => { const g = gam(b); return [g * (x - b * t), g * (t - b * x)]; }, // [x', t']
    s2: (x, t) => t * t - x * x
  };
  MODELS['spacetime'] = {
    init: cfg => ({ b: cfg.b ?? 0.3 }),
    controls: () => [{ key: 'b', label: 'Speed of the train (fraction of light speed)', min: -0.8, max: 0.8, step: 0.01, d: 2 }],
    scene(cfg, s) {
      const b = s.b, [xr, tr] = stm.to(b, 2, 1), [xl, tl] = stm.to(b, -2, 1), d = tr - tl;
      return {
        x: [-4.2, 4.2], y: [-0.4, 4.2], xticks: [[-2, '−2'], [2, '2'], [4, '4']], yticks: [[1, '1'], [2, '2'], [3, '3'], [4, '4 s']],
        curves: [{ f: x => 1 + b * (x - 2), cls: 'second', from: -4.2, to: 4.2 }],
        lines: [{ x1: 0, y1: 0, x2: 4.2, y2: 4.2, cls: 'ghost' }, { x1: 0, y1: 0, x2: -4.2, y2: 4.2, cls: 'ghost' },
          { x1: 0, y1: 0, x2: 4.2 * b, y2: 4.2, cls: 'tool' }, { x1: -4.2, y1: -4.2 * b, x2: 4.2, y2: 4.2 * b, cls: 'tool' },
          { x1: -4.2, y1: 1, x2: 4.2, y2: 1, cls: 'ghost' }],
        dots: [{ x: -2, y: 1, cls: 'fixed', label: 'left flash', lx: -40, ly: -12 }, { x: 2, y: 1, cls: 'fixed', label: 'right flash', lx: -30, ly: 22 }, { x: 4 * b, y: 4, cls: 'handle' }],
        legend: [['ghost', 'light, and "now" on the platform'], ['second', '"now" on the train']],
        readout: Math.abs(b) < 0.005 ? 'Train at rest: <b>both flashes at once</b> for everyone.' : `On the train the ${d < 0 ? 'right' : 'left'} flash comes <b>${fmt(Math.abs(d), 2)} s earlier</b> · interval ${fmt(stm.s2(xr, tr), 2)} in both frames`,
        tex: `\\begin{gathered}t' = \\gamma\\,(t - vx/c^2)\\\\ t'_{\\text{right}} = ${fmt(tr, 2)}\\ \\text{s},\\ t'_{\\text{left}} = ${fmt(tl, 2)}\\ \\text{s}\\\\ (ct')^2 - x'^2 = ${fmt(stm.s2(xr, tr), 2)}\\end{gathered}`
      };
    },
    drag: (cfg, s, x, y) => ({ ...s, b: clamp(Math.round((x / Math.max(y, 0.5)) * 100) / 100, -0.8, 0.8) }),
    checks: [
      ['the interval is the same seen from the train: (ct)² − x² = −3', stm.s2(...stm.to(0.6, 2, 1)), -3, 1e-12],
      ['at half light speed the right flash happens at the train\'s time zero', stm.to(0.5, 2, 1)[1], 0, 1e-12],
      ['a light ray stays a light ray: x\' = ct\'', (([x, t]) => x - t)(stm.to(0.7, 1.5, 1.5)), 0, 1e-12],
      ['at 0.6 c the flashes are 3 s apart for the train', stm.to(0.6, -2, 1)[1] - stm.to(0.6, 2, 1)[1], 3, 1e-12]
    ]
  };

  /* ---------- Mass and energy: kinetic energy against speed, Einstein against Newton. ---------- */
  const me2 = { electron: (ME * CL * CL) / QE / 1e6, proton: (1.67262192369e-27 * CL * CL) / QE / 1e6 }; // MeV
  MODELS['mass-energy'] = {
    init: cfg => ({ b: cfg.b ?? 0.8, p: cfg.p ?? 'electron' }),
    controls: () => [
      { key: 'p', label: 'Particle', choices: [['electron', 'electron'], ['proton', 'proton']] },
      { key: 'b', label: 'Speed (fraction of light speed)', min: 0, max: 0.99, step: 0.01, d: 2 }],
    scene(cfg, s) {
      const E0 = me2[s.p], K = (gam(s.b) - 1) * E0, N = 0.5 * s.b * s.b * E0, u = s.p === 'electron' ? 'MeV' : 'MeV';
      return {
        x: [0, 1], y: [-0.25, 6.4], xticks: [[0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, 'c']], yticks: [[2, '2'], [4, '4'], [6, '6']],
        curves: [{ f: b => 0.5 * b * b, cls: 'ghost', from: 0, to: 1 }, { f: b => gam(b) - 1, cls: 'main', from: 0, to: 0.995, n: 400 }],
        lines: [{ x1: 1, y1: 0, x2: 1, y2: 6.4, cls: 'ghost' }],
        dots: [{ x: s.b, y: gam(s.b) - 1, cls: 'handle' }],
        legend: [['main', 'Einstein'], ['ghost', 'Newton']],
        readout: `Motion energy <b>${fmt(K, K < 10 ? 3 : 0)} ${u}</b> · Newton says ${fmt(N, N < 10 ? 3 : 0)} ${u} · rest energy ${fmt(E0, s.p === 'electron' ? 3 : 0)} ${u}`,
        tex: `\\begin{gathered}K = (\\gamma - 1)mc^2\\\\ = (${fmt(gam(s.b), 3)} - 1)\\times ${fmt(E0, s.p === 'electron' ? 3 : 0)}\\\\ = ${fmt(K, K < 10 ? 3 : 0)}\\ \\text{MeV}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, b: clamp(Math.round(x * 100) / 100, 0, 0.99) }),
    checks: [
      ['an electron\'s rest energy is 0.511 MeV', me2.electron, 0.51100, 1e-5],
      ['a proton\'s rest energy is 938.3 MeV', me2.proton, 938.27, 0.01],
      ['1 g of mass is 8.99e13 J, about 21.5 kilotons of TNT', (1e-3 * CL * CL) / 4.184e12, 21.48, 0.01],
      ['at everyday speeds Einstein agrees with Newton', (gam(0.01) - 1) / (0.5 * 0.01 * 0.01), 1, 1e-4],
      ['helium-4 weighs 0.0304 u less than its parts: 28.3 MeV of binding', (2 * 1.007276467 + 2 * 1.008664916 - 4.001506179) * 931.49410242, 28.30, 0.01]
    ]
  };

  /* ---------- Clocks in orbit: gravity speeds them up, orbital speed slows them down. In microseconds a day. ---------- */
  const gps = {
    grav: h => ((GME / (CL * CL)) * (1 / RE - 1 / (RE + h * 1000))) * DAY * 1e6,
    speed: h => -(GME / (RE + h * 1000) / (2 * CL * CL)) * DAY * 1e6,
    net: h => gps.grav(h) + gps.speed(h)
  };
  MODELS['orbit-clocks'] = {
    init: cfg => ({ h: cfg.h ?? 20200 }),
    controls: () => [{ key: 'h', label: 'Height of the orbit', min: 0, max: 40000, step: 100, d: 0, unit: 'km' }],
    scene(cfg, s) {
      const g = gps.grav(s.h), v = gps.speed(s.h), n = g + v;
      return {
        x: [-1500, 41000], y: [-34, 58], xticks: [[10000, '10 000'], [20000, '20 000'], [30000, '30 000'], [40000, '40 000']], yticks: [[-30, '−30'], [-15, '−15'], [15, '15'], [30, '30'], [45, '45 µs']],
        curves: [{ f: gps.grav, cls: 'second', from: 0, to: 41000 }, { f: gps.speed, cls: 'ghost', from: 0, to: 41000 }, { f: gps.net, cls: 'main', from: 0, to: 41000 }],
        dots: [{ x: s.h, y: n, cls: 'handle' }],
        legend: [['second', 'gravity: faster'], ['ghost', 'speed: slower'], ['main', 'together']],
        readout: `At ${fmt(s.h, 0)} km: gravity +${fmt(g, 1)}, speed ${fmt(v, 1)}, <b>net ${n >= 0 ? '+' : ''}${fmt(n, 1)} µs a day</b> · uncorrected, positions drift ${fmt((Math.abs(n) * 1e-6 * CL) / 1000, 1)} km a day`,
        tex: `\\begin{gathered}\\frac{\\Delta t}{t} = \\frac{GM}{c^2}\\left(\\frac{1}{R} - \\frac{1}{r}\\right) - \\frac{v^2}{2c^2}\\\\ = ${n >= 0 ? '+' : ''}${fmt(n, 1)}\\ \\mu\\text{s a day}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, h: clamp(Math.round(x / 100) * 100, 0, 40000) }),
    checks: [
      ['GPS at 20 200 km: gravity gains 45.7 µs a day', gps.grav(20200), 45.7, 0.1],
      ['its orbital speed loses 7.2 µs a day', gps.speed(20200), -7.21, 0.02],
      ['net, GPS clocks gain 38.5 µs a day', gps.net(20200), 38.5, 0.1],
      ['uncorrected, that is 11.5 km of position error a day', gps.net(20200) * 1e-6 * CL / 1000, 11.5, 0.1],
      ['the two effects cancel at half an Earth radius up, 3186 km', 0.5 * RE / 1000, (() => { let a = 100, b = 10000; for (let i = 0; i < 100; i++) { const m = (a + b) / 2; if (gps.net(m) < 0) a = m; else b = m; } return a; })(), 1],
      ['Pound and Rebka, 22.5 m up a tower at Harvard: 2.46e-15', (9.81 * 22.5) / (CL * CL) * 1e15, 2.456, 1e-3]
    ]
  };

  /* ---------- Light bending past the Sun: Einstein's full curved spacetime against Newton's half. ---------- */
  const lb = {
    ein: R => ((4 * GMS) / (CL * CL * R * RSUN)) / ARCSEC,
    newt: R => ((2 * GMS) / (CL * CL * R * RSUN)) / ARCSEC,
    mercury: () => { const a = 5.7909e10, e = 0.2056, per = (6 * PI * GMS) / (CL * CL * a * (1 - e * e)); return (per * (36525 / 87.969)) / ARCSEC; }
  };
  MODELS['light-bending'] = {
    init: cfg => ({ R: cfg.R ?? 2 }),
    controls: () => [{ key: 'R', label: 'Closest approach to the Sun (in Sun radii)', min: 1, max: 10, step: 0.1, d: 1 }],
    scene(cfg, s) {
      const e = lb.ein(s.R), n = lb.newt(s.R);
      return {
        x: [0.4, 10.4], y: [-0.12, 2.05], xticks: [[1, '1'], [2, '2'], [4, '4'], [6, '6'], [8, '8'], [10, '10']], yticks: [[0.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2″']],
        curves: [{ f: lb.newt, cls: 'ghost', from: 1, to: 10.4 }, { f: lb.ein, cls: 'main', from: 1, to: 10.4 }],
        lines: [{ x1: 1, y1: 0, x2: 1, y2: 2.05, cls: 'tool' }],
        dots: [{ x: s.R, y: e, cls: 'handle' }, { x: s.R, y: n, cls: 'fixed' }],
        legend: [['main', 'Einstein: space and time both curved'], ['ghost', 'Newton: half as much']],
        readout: `Starlight passing ${fmt(s.R, 1)} Sun radii out bends <b>${fmt(e, 2)} arcseconds</b> · Newton's gravity alone gives ${fmt(n, 2)}`,
        tex: `\\begin{gathered}\\delta = \\frac{4GM}{c^2 b}\\\\ = ${fmt(e, 2)}''\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, R: clamp(Math.round(x * 10) / 10, 1, 10) }),
    checks: [
      ['starlight grazing the Sun bends 1.75 arcseconds (Eddington, 1919)', lb.ein(1), 1.751, 1e-3],
      ['Newton\'s gravity alone gives half: 0.875', lb.newt(1), 0.875, 1e-3],
      ['Mercury\'s orbit turns an extra 43 arcseconds a century', lb.mercury(), 42.98, 0.05],
      ['the Sun\'s GM/c² is 1.48 km', GMS / (CL * CL) / 1000, 1.4766, 1e-4]
    ]
  };

  /* ---------- The limits of nature: black-hole size and quantum blur against mass, on log scales. ---------- */
  const lim = {
    rs: m => (2 * GN * m) / (CL * CL), lam: m => HP / (m * CL),
    mP: Math.sqrt((HB * CL) / GN), lP: Math.sqrt((HB * GN) / CL ** 3),
    cross: () => Math.sqrt((HP * CL) / (2 * GN)),
    things: [['proton', 1.6726e-27, 0.84e-15], ['you', 70, 1.7], ['Earth', 5.972e24, 6.371e6], ['Sun', 1.989e30, 6.957e8]]
  };
  MODELS['limits'] = {
    init: cfg => ({ lm: cfg.lm ?? 30.3 }),
    controls: () => [{ key: 'lm', label: 'Mass, as a power of ten in kg', min: -30, max: 32, step: 0.1, d: 1 }],
    scene(cfg, s) {
      const m = 10 ** s.lm, rs = lim.rs(m), la = lim.lam(m), L10 = Math.log10, mc = lim.cross();
      return {
        x: [-32, 33], y: [-42, 14], xticks: [[-30, '10⁻³⁰'], [-15, '10⁻¹⁵'], [0, '1'], [15, '10¹⁵'], [30, '10³⁰']], yticks: [[-40, '10⁻⁴⁰'], [-20, '10⁻²⁰'], [10, '10¹⁰ m']],
        curves: [{ f: x => L10(lim.rs(10 ** x)), cls: 'main', from: -32, to: 33 }, { f: x => L10(lim.lam(10 ** x)), cls: 'second', from: -32, to: 33 }],
        dots: [...lim.things.map(([n, M, R]) => ({ x: L10(M), y: L10(R), cls: 'fixed', label: n, lx: n === 'Sun' ? -40 : n === 'Earth' ? -52 : 9, ly: n === 'Sun' ? -10 : n === 'Earth' ? 14 : 4 })),
          { x: L10(mc), y: L10(lim.rs(mc)), cls: 'fixed', label: 'Planck scale', lx: 10, ly: 4 },
          { x: s.lm, y: L10(Math.max(rs, la)), cls: 'handle' }],
        legend: [['main', 'black-hole size'], ['second', 'quantum blur']],
        readout: `Mass ${sci(m)} kg: black-hole size <b>${sci(rs)} m</b> · quantum blur <b>${sci(la)} m</b> · nothing this heavy can be smaller than ${sci(Math.max(rs, la))} m`,
        tex: `\\begin{gathered}r_s = \\frac{2GM}{c^2} = ${texSci(rs)}\\ \\text{m}\\\\ \\lambda = \\frac{h}{Mc} = ${texSci(la)}\\ \\text{m}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, lm: clamp(Math.round(x * 10) / 10, -30, 32) }),
    checks: [
      ['a black hole of the Sun\'s mass has a radius of 2.95 km', lim.rs(1.98847e30) / 1000, 2.953, 1e-3],
      ['of Earth\'s mass: 8.87 mm', lim.rs(5.9722e24) * 1000, 8.870, 1e-3],
      ['the Planck mass is 21.8 micrograms', lim.mP * 1e9, 21.76, 0.01],
      ['the Planck length is 1.616e-35 m', lim.lP * 1e35, 1.616, 1e-3],
      ['the two lines cross at the square root of pi Planck masses', lim.cross() / lim.mP, Math.sqrt(PI), 1e-12],
      ['a proton\'s quantum blur (Compton wavelength) is 1.32 fm', lim.lam(1.67262192369e-27) * 1e15, 1.3214, 1e-4]
    ]
  };

  /* ======================= C2 Energy, equilibrium and rate ======================= */
  const big = (v, d = 1) => { if (v < 1e4) return fmt(v, v < 10 ? d : 0); const n = Math.floor(Math.log10(v)); return `${fmt(v / 10 ** n, 1)} × 10<sup>${n}</sup>`; };
  const bigTex = v => { if (v < 1e4) return fmt(v, v < 10 ? 1 : 0); const n = Math.floor(Math.log10(v)); return `${fmt(v / 10 ** n, 1)}\\times 10^{${n}}`; };

  /* ---------- Enthalpy: bonds broken cost energy, bonds made release it. Average bond enthalpies, kJ/mol. ---------- */
  const BOND = { HH: 436, OO: 498, OH: 463, CH: 413, CO2: 799, CC: 348, CO: 358 };
  const FUEL = {
    h2: { name: 'hydrogen', eq: 'H₂ + ½ O₂ → H₂O', atoms: '2 H + O', prod: 'H₂O', M: 2.016, brk: BOND.HH + BOND.OO / 2, make: 2 * BOND.OH, tex: '\\mathrm{H_2 + \\tfrac12 O_2 \\to H_2O}' },
    ch4: { name: 'methane', eq: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O', atoms: 'C + 4 H + 4 O', prod: 'CO₂ + 2 H₂O', M: 16.04, brk: 4 * BOND.CH + 2 * BOND.OO, make: 2 * BOND.CO2 + 4 * BOND.OH, tex: '\\mathrm{CH_4 + 2O_2 \\to CO_2 + 2H_2O}' },
    eth: { name: 'ethanol', eq: 'C₂H₅OH + 3 O₂ → 2 CO₂ + 3 H₂O', atoms: '2 C + 6 H + 7 O', prod: '2 CO₂ + 3 H₂O', M: 46.07, brk: BOND.CC + 5 * BOND.CH + BOND.CO + BOND.OH + 3 * BOND.OO, make: 4 * BOND.CO2 + 6 * BOND.OH, tex: '\\mathrm{C_2H_5OH + 3O_2 \\to 2CO_2 + 3H_2O}' }
  };
  const dH = f => f.brk - f.make, BOIL = 4.184 * 80; // kJ to take 1 L of water from 20 to 100 degrees C
  MODELS['bond-ledger'] = {
    init: cfg => ({ fuel: cfg.fuel ?? 'ch4', g: cfg.g ?? 10 }),
    controls: () => [
      { key: 'fuel', label: 'Fuel', choices: [['h2', 'Hydrogen'], ['ch4', 'Methane'], ['eth', 'Ethanol']] },
      { key: 'g', label: 'Fuel burned', min: 1, max: 50, step: 1, d: 0, unit: 'g' }],
    scene(cfg, s) {
      const f = FUEL[s.fuel], h = dH(f), sc = 150 / (f.brk - h), Y = E => 30 + (f.brk - E) * sc, y0 = Y(0), ya = Y(f.brk), yp = Y(h);
      const kJ = (-h * s.g) / f.M, lvl = (x, y, lab, below) => `<line x1="${x}" y1="${y}" x2="${x + 92}" y2="${y}" ${st('--ink', 3)}/>` + txt(x + 46, below ? y + 18 : y - 7, lab, 'text-anchor="middle"');
      return {
        viewBox: '0 0 360 220',
        svg: lvl(14, y0, f.eq.split(' →')[0], false) + lvl(134, ya, f.atoms, false) + lvl(254, yp, f.prod, true) +
          arrow(100, y0 - 2, 132, ya + 4, '--a1') + arrow(230, ya + 4, 252, yp - 4, '--a2') +
          `<line x1="106" y1="${y0}" x2="356" y2="${y0}" ${st('--rule', 1.5)} stroke-dasharray="4 5"/>` + arrow(352, y0, 352, yp - 3, '--ink-2') +
          txt(112, (y0 + ya) / 2 + 5, '+' + fmt(f.brk, 0), 'text-anchor="end"') + txt(246, (ya + yp) / 2 + 5, '−' + fmt(f.make, 0), 'text-anchor="start"') +
          txt(346, (y0 + yp) / 2 + 5, fmt(h, 0), 'text-anchor="end"'),
        readout: `<b>${fmt(s.g, 0)} g of ${f.name} releases ${fmt(kJ, 0)} kJ</b>, enough to boil ${fmt(kJ / BOIL, 2)} L of water from 20 °C`,
        tex: `\\begin{gathered}${f.tex}\\\\ \\Delta H = ${fmt(f.brk, 0)} - ${fmt(f.make, 0)}\\\\ = ${fmt(h, 0)}\\ \\text{kJ/mol}\\end{gathered}`
      };
    },
    checks: [
      ['hydrogen from bond enthalpies: −241 kJ/mol (measured −241.8)', dH(FUEL.h2), -241, 1],
      ['methane from bond enthalpies: −802 kJ/mol (measured −802.3)', dH(FUEL.ch4), -802, 1],
      ['ethanol from bond enthalpies: −1246 kJ/mol (measured −1235)', dH(FUEL.eth), -1246, 1],
      ['Hess: methane from formation enthalpies, −393.5 − 2(241.8) + 74.6 = −802.5', -393.5 - 2 * 241.8 + 74.6, -802.5, 1e-9],
      ['per gram, hydrogen gives 120 kJ and methane 50 kJ', -dH(FUEL.h2) / FUEL.h2.M + -dH(FUEL.ch4) / FUEL.ch4.M, 119.5 + 50.0, 0.2],
      ['10 g of methane boils 1.49 L of water from 20 °C', (-dH(FUEL.ch4) * 10) / FUEL.ch4.M / BOIL, 1.494, 2e-3]
    ]
  };

  /* ---------- Gibbs free energy: dG = dH - T dS, a straight line in T. ---------- */
  const RX = {
    ice: { name: 'Ice melts', dH: 6.01, dS: 22.0, tex: '\\mathrm{H_2O(s) \\to H_2O(l)}' },
    lime: { name: 'Limestone splits', dH: 178.3, dS: 160.6, tex: '\\mathrm{CaCO_3 \\to CaO + CO_2}' },
    nh3: { name: 'Ammonia forms', dH: -92.2, dS: -198.7, tex: '\\mathrm{N_2 + 3H_2 \\to 2NH_3}' }
  };
  const gib = { G: (r, T) => r.dH - (T * r.dS) / 1000, Tx: r => (1000 * r.dH) / r.dS };
  MODELS['gibbs-line'] = {
    init: cfg => ({ rx: cfg.rx ?? 'lime', T: cfg.T ?? 800 }),
    controls: () => [
      { key: 'rx', label: 'Reaction', choices: [['ice', 'Ice'], ['lime', 'Limestone'], ['nh3', 'Ammonia']] },
      { key: 'T', label: 'Temperature', min: 100, max: 1500, step: 10, d: 0, unit: 'K' }],
    scene(cfg, s) {
      const r = RX[s.rx], g = gib.G(r, s.T), a = gib.G(r, 0), b = gib.G(r, 1500), lo = Math.min(a, b, 0), hi = Math.max(a, b, 0), pad = (hi - lo) * 0.08;
      const stp = niceStep(hi - lo), yt = [];
      for (let v = Math.ceil(lo / stp) * stp; v <= hi; v += stp) if (Math.abs(v) > 1e-9) yt.push([v, fmt(v, 0)]);
      const Tx = gib.Tx(r), go = g < 0;
      return {
        x: [0, 1540], y: [lo - pad, hi + pad], xticks: [[300, '300'], [600, '600'], [900, '900'], [1500, '1500 K']], yticks: yt,
        curves: [{ f: T => gib.G(r, T), cls: 'main', from: 0, to: 1500 }],
        lines: [{ x1: s.T, y1: 0, x2: s.T, y2: g, cls: 'height' }],
        dots: [{ x: Tx, y: 0, cls: 'fixed' }, { x: s.T, y: g, cls: 'handle' }],
        readout: `Turns over at ${fmt(Tx, 0)} K · <b>at ${fmt(s.T, 0)} K: ${go ? 'goes forward on its own' : 'runs backward on its own'}</b>`,
        tex: `\\begin{gathered}${r.tex}\\\\ \\Delta G = \\Delta H - T\\Delta S = ${fmt(g, 1)}\\ \\text{kJ}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, T: clamp(Math.round(x / 10) * 10, 100, 1500) }),
    checks: [
      ['ice melts above 273 K', gib.Tx(RX.ice), 273.2, 0.5],
      ['limestone splits above 1110 K, about 837 °C', gib.Tx(RX.lime), 1110, 1],
      ['ammonia forms on its own only below 464 K', gib.Tx(RX.nh3), 464, 1],
      ['at 298 K ammonia formation has ΔG = −33.0 kJ (tables: −32.8)', gib.G(RX.nh3, 298), -33.0, 0.1]
    ]
  };

  /* ---------- Equilibrium: free energy of a mixture of A and B against how far A has turned into B. ---------- */
  const few = { T: 298.15, G: (x, dG, T = 298.15) => x * dG + ((R * T) / 1000) * (x * Math.log(x) + (1 - x) * Math.log(1 - x)), K: (dG, T = 298.15) => Math.exp((-dG * 1000) / (R * T)) };
  few.xeq = dG => { const K = few.K(dG); return K / (1 + K); };
  MODELS['free-energy-well'] = {
    init: cfg => ({ dG: cfg.dG ?? -3, x: cfg.x ?? 0.2 }),
    controls: () => [
      { key: 'dG', label: 'Standard free energy, A to B', min: -12, max: 12, step: 0.5, d: 1, unit: 'kJ/mol' },
      { key: 'x', label: 'Share that is B now', min: 0.01, max: 0.99, step: 0.01, d: 2 }],
    scene(cfg, s) {
      const xe = few.xeq(s.dG), gmin = few.G(xe, s.dG), Gs = x => few.G(clamp(x, 1e-6, 1 - 1e-6), s.dG) - gmin + 0.4, top = Math.max(Gs(1e-6), Gs(1 - 1e-6)) + 1;
      const K = few.K(s.dG), Q = s.x / (1 - s.x), dir = Math.abs(Math.log(Q / K)) < 0.05 ? 'at equilibrium: no change' : Q < K ? 'Q is below K, so more A turns into B' : 'Q is above K, so B turns back into A';
      return {
        x: [-0.03, 1.03], y: [0.05, top], xticks: [[0, 'all A'], [0.5, 'half'], [1, 'all B']], yticks: [],
        curves: [{ f: Gs, cls: 'main', from: 0.001, to: 0.999 }],
        dots: [{ x: xe, y: Gs(xe), cls: 'fixed' }, { x: s.x, y: Gs(s.x), cls: 'handle' }],
        readout: `K = ${big(K, 2)} · the bottom of the valley is ${fmt(xe * 100, 1)}% B · now Q = ${big(Q, 2)}: <b>${dir}</b>`,
        tex: `\\begin{gathered}K = e^{-\\Delta G^\\circ/RT}\\\\ = e^{${fmt(-s.dG * 1000 / (R * 298.15), 2)}} = ${bigTex(K)}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, x: clamp(Math.round(x * 100) / 100, 0.01, 0.99) }),
    checks: [
      ['the bottom of the valley is where Q equals K (ΔG° −3 kJ/mol)', few.xeq(-3) / (1 - few.xeq(-3)), few.K(-3), 1e-9],
      ['the slope there is zero', (few.G(few.xeq(-3) + 1e-6, -3) - few.G(few.xeq(-3) - 1e-6, -3)) / 2e-6, 0, 1e-5],
      ['ΔG° = −5.71 kJ/mol at 298 K gives K = 10', few.K(-5.708), 10, 0.01],
      ['ΔG° = 0 gives K = 1, half and half', few.xeq(0), 0.5, 1e-12]
    ]
  };

  /* ---------- Le Chatelier: ammonia at equilibrium against temperature and pressure (Haber-Bosch). ---------- */
  const hb = {
    // K for 1/2 N2 + 3/2 H2 -> NH3 in atm^-1, Gillespie and Beattie (1930) fit
    Kh: T => 10 ** (-2.691122 * Math.log10(T) - 5.519265e-5 * T + 1.848863e-7 * T * T + 2001.6 / T + 2.6899),
    y(T, P) { // mole fraction of NH3 from a 1:3 feed, ideal gases
      const k = hb.Kh(T) ** 2 * (P / 1.01325) ** 2; let a = 0, b = 1; // P in bar, the fit in atm
      for (let i = 0; i < 80; i++) { const m = (a + b) / 2; (4 * m * m * (4 - 2 * m) ** 2) / (27 * (1 - m) ** 4) < k ? (a = m) : (b = m); }
      return (2 * a) / (4 - 2 * a);
    }
  };
  MODELS['haber'] = {
    init: cfg => ({ C: cfg.C ?? 450, P: cfg.P ?? 200 }),
    controls: () => [
      { key: 'C', label: 'Temperature', min: 300, max: 550, step: 5, d: 0, unit: '°C' },
      { key: 'P', label: 'Pressure', min: 1, max: 400, step: 1, d: 0, unit: 'bar', scale: 'log' }],
    scene(cfg, s) {
      const y = C => 100 * hb.y(C + 273.15, s.P), v = y(s.C), sci = K => { const n = Math.floor(Math.log10(K)); return `${fmt(K / 10 ** n, 2)} × 10<sup>${fmt(n, 0)}</sup>`; };
      return {
        x: [290, 560], y: [-4, 80], xticks: [[300, '300'], [400, '400'], [450, '450'], [550, '550 °C']], yticks: [[20, '20'], [40, '40'], [60, '60']],
        curves: [{ f: C => 100 * hb.y(C + 273.15, 200), cls: 'ghost', from: 300, to: 550 }, { f: y, cls: 'main', from: 300, to: 550 }],
        lines: [{ x1: s.C, y1: 0, x2: s.C, y2: v, cls: 'height' }],
        dots: [{ x: s.C, y: v, cls: 'handle' }],
        readout: `<b>${fmt(v, 1)}% ammonia at equilibrium</b> at ${fmt(s.C, 0)} °C and ${fmt(s.P, 0)} bar · K = ${sci((hb.Kh(s.C + 273.15) / 1.01325) ** 2)} per bar²`,
        tex: `\\begin{gathered}\\mathrm{N_2 + 3H_2 \\rightleftharpoons 2NH_3}\\\\ K_p = \\frac{y_{NH_3}^2}{y_{N_2}\\,y_{H_2}^3}\\cdot\\frac{1}{P^2}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, C: clamp(Math.round(x / 5) * 5, 300, 550) }),
    checks: [
      ['K for half a mole of ammonia at 450 °C is 0.0066 per atm (measured 0.0065)', hb.Kh(723.15), 0.00662, 1e-4],
      ['400 °C and 200 bar: 34.5% ammonia (ideal gases)', 100 * hb.y(673.15, 200), 34.5, 0.1],
      ['450 °C and 200 bar: 24% ammonia', 100 * hb.y(723.15, 200), 24.3, 0.1],
      ['raising the pressure to 300 bar at 450 °C raises it to 31%', 100 * hb.y(723.15, 300), 30.6, 0.1],
      ['at 1 bar and 450 °C almost none forms', 100 * hb.y(723.15, 1), 0.2, 0.1],
      ['at 20 bar and 450 °C about 4%', 100 * hb.y(723.15, 20), 3.9, 0.1],
      ['K for the whole reaction falls to 0.28 of itself from 400 to 450 °C', (hb.Kh(723.15) / hb.Kh(673.15)) ** 2, 0.276, 0.005]
    ]
  };

  /* ---------- Rate laws: concentration against time for zero, first and second order. ---------- */
  const rl = {
    A: (n, k, t) => (n === '0' ? Math.max(0, 1 - k * t) : n === '1' ? Math.exp(-k * t) : 1 / (1 + k * t)),
    rate: (n, k, a) => (n === '0' ? (a > 0 ? k : 0) : n === '1' ? k * a : k * a * a),
    half: (n, k) => (n === '0' ? 0.5 / k : n === '1' ? Math.LN2 / k : 1 / k)
  };
  const ORD = { 0: ['mol/(L·min)', 'k', 'zero order: the same amount each minute'], 1: ['per min', 'k[A]', 'first order: the same share each minute'], 2: ['L/(mol·min)', 'k[A]^2', 'second order: slows as partners get scarce'] };
  MODELS['rate-decay'] = {
    init: cfg => ({ n: cfg.n ?? '1', k: cfg.k ?? 0.1, t: cfg.t ?? 10 }),
    controls: () => [
      { key: 'n', label: 'Order', choices: [['0', 'Zero'], ['1', 'First'], ['2', 'Second']] },
      { key: 'k', label: 'Rate constant k', min: 0.02, max: 0.5, step: 0.01, d: 2 },
      { key: 't', label: 'Time', min: 0, max: 40, step: 0.5, d: 1, unit: 'min' }],
    scene(cfg, s) {
      const a = rl.A(s.n, s.k, s.t), r = rl.rate(s.n, s.k, a), h = rl.half(s.n, s.k), w = 5, o = ORD[s.n];
      return {
        x: [-1, 41], y: [-0.06, 1.12], xticks: [[10, '10'], [20, '20'], [30, '30'], [40, '40 min']], yticks: [[0.5, '0.5'], [1, '1']],
        curves: [{ f: t => rl.A(s.n, s.k, t), cls: 'main', from: 0, to: 40 }],
        lines: [{ x1: 0, y1: 0.5, x2: 40, y2: 0.5, cls: 'ghost' }, { x1: s.t - w, y1: a + r * w, x2: s.t + w, y2: a - r * w, cls: 'tool' }],
        dots: (h <= 40 ? [{ x: h, y: 0.5, cls: 'fixed' }] : []).concat([{ x: s.t, y: a, cls: 'handle' }]),
        readout: `${o[2]} · [A] = ${fmt(a, 3)} mol/L · <b>rate ${fmt(r, 4)} mol/(L·min)</b>, the slope of the tangent · first half-life ${fmt(h, 1)} min`,
        tex: `\\begin{gathered}-\\frac{d[A]}{dt} = ${o[1]}\\\\ = ${fmt(r, 4)}\\ \\text{mol/(L min)}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, t: clamp(Math.round(x * 2) / 2, 0, 40) }),
    checks: [
      ['first order: the half-life is ln 2 over k, 6.93 min at k = 0.1', rl.half('1', 0.1), 6.931, 1e-3],
      ['first order: after two half-lives a quarter is left', rl.A('1', 0.1, 2 * rl.half('1', 0.1)), 0.25, 1e-12],
      ['second order: the second half-life is twice the first', (1 / 0.25 - 1 / 0.5) / 0.1 / rl.half('2', 0.1), 2, 1e-12],
      ['the tangent slope matches the rate law (first order, t = 10)', (rl.A('1', 0.1, 10 + 1e-5) - rl.A('1', 0.1, 10 - 1e-5)) / 2e-5 + rl.rate('1', 0.1, rl.A('1', 0.1, 10)), 0, 1e-8],
      ['caffeine with a 5 h half-life: 12.5% left after 15 h', 0.5 ** (15 / 5), 0.125, 1e-12]
    ]
  };

  /* ---------- Catalysts: the energy profile along the reaction, with and without a lower pass. ---------- */
  const ep = {
    shape: (x, dH, B) => dH * 0.5 * (1 + Math.tanh((x - 0.5) / 0.09)) + B * Math.exp(-(((x - 0.5) / 0.13) ** 2)),
    peak: (dH, B) => { let m = -1e9, xm = 0.5; for (let i = 0; i <= 400; i++) { const x = i / 400, v = ep.shape(x, dH, B); if (v > m) { m = v; xm = x; } } return [xm, m]; },
    fit(dH, Ea) { let a = 0, b = 2 * Ea + Math.abs(dH) + 10; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; ep.peak(dH, m)[1] < Ea ? (a = m) : (b = m); } return (a + b) / 2; },
    speed: (drop, T = 298.15) => Math.exp((drop * 1000) / (R * T))
  };
  MODELS['energy-profile'] = {
    init: cfg => ({ Ea: cfg.Ea ?? 100, c: cfg.c ?? 30, dH: cfg.dH ?? -40 }),
    controls: () => [
      { key: 'Ea', label: 'Barrier without catalyst', min: 40, max: 150, step: 1, d: 0, unit: 'kJ/mol' },
      { key: 'c', label: 'Catalyst lowers it by', min: 0, max: 60, step: 1, d: 0, unit: 'kJ/mol' }],
    scene(cfg, s) {
      const Ea = Math.max(s.Ea, s.dH + 10), Ec = Math.max(Ea - s.c, Math.max(0, s.dH) + 5), drop = Ea - Ec;
      const B1 = ep.fit(s.dH, Ea), B2 = ep.fit(s.dH, Ec), [xp] = ep.peak(s.dH, B1), [xc] = ep.peak(s.dH, B2), f = ep.speed(drop);
      const lo = Math.min(0, s.dH) - 25, hi = 160;
      return {
        x: [-0.02, 1.02], y: [lo, hi], xticks: [], yticks: [[50, '50'], [100, '100'], [150, '150']].concat(s.dH < -55 ? [[-50, '−50']] : []),
        curves: [{ f: x => ep.shape(x, s.dH, B1), cls: drop ? 'ghost' : 'main', from: 0, to: 1 }].concat(drop ? [{ f: x => ep.shape(x, s.dH, B2), cls: 'main', from: 0, to: 1 }] : []),
        lines: [{ x1: xp, y1: 0, x2: xp, y2: Ea, cls: 'height' }],
        dots: [{ x: xc, y: Ec, cls: 'handle' }],
                readout: `Barrier ${fmt(Ec, 0)} kJ/mol (back ${fmt(Ec - s.dH, 0)}) · <b>both ways ${big(f)} times as fast at 25 °C</b>`,
        tex: `\\begin{gathered}\\frac{k_{cat}}{k} = e^{\\Delta E_a/RT}\\\\ = e^{${fmt(drop * 1000, 0)}/(8.314\\times 298)} = ${bigTex(f)}\\end{gathered}`
      };
    },
    drag(cfg, s, x, y) { const Ea = Math.max(s.Ea, s.dH + 10); return { ...s, c: clamp(Math.round(Ea - y), 0, 60) }; },
    checks: [
      ['the drawn barrier peaks at the chosen height', ep.peak(-40, ep.fit(-40, 100))[1], 100, 0.01],
      ['lowering the barrier 10 kJ/mol at 25 °C: 56 times as fast', ep.speed(10), 56.5, 0.1],
      ['an enzyme lowering it 10 kJ/mol at body heat (310 K): 48 times', ep.speed(10, 310), 48.4, 0.1],
      ['forward and back speed up by the same factor, so K = k forward over k back is unchanged', ep.speed(30) / ep.speed(30), 1, 1e-12]
    ]
  };

  /* ======================= C1 Atoms and bonds ======================= */

  /* ---------- Shells: first ionization energy across the first four rows of the periodic table. ---------- */
  const EL = 'H Hydrogen,He Helium,Li Lithium,Be Beryllium,B Boron,C Carbon,N Nitrogen,O Oxygen,F Fluorine,Ne Neon,Na Sodium,Mg Magnesium,Al Aluminium,Si Silicon,P Phosphorus,S Sulfur,Cl Chlorine,Ar Argon,K Potassium,Ca Calcium,Sc Scandium,Ti Titanium,V Vanadium,Cr Chromium,Mn Manganese,Fe Iron,Co Cobalt,Ni Nickel,Cu Copper,Zn Zinc,Ga Gallium,Ge Germanium,As Arsenic,Se Selenium,Br Bromine,Kr Krypton'.split(',').map(s => s.split(' '));
  // first ionization energies, eV (NIST)
  const IE = [13.598, 24.587, 5.392, 9.323, 8.298, 11.260, 14.534, 13.618, 17.423, 21.565, 5.139, 7.646, 5.986, 8.152, 10.487, 10.360, 12.968, 15.760, 4.341, 6.113, 6.561, 6.828, 6.746, 6.767, 7.434, 7.902, 7.881, 7.640, 7.726, 9.394, 5.999, 7.900, 9.789, 9.752, 11.814, 13.999];
  const RY = 13.606;
  const shell = {
    n: Z => (Z <= 2 ? 1 : Z <= 10 ? 2 : Z <= 18 ? 3 : 4),
    conf(Z) {
      const sub = [['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6], ['4s', 2], ['3d', 10], ['4p', 6]], core = Z > 18 ? [18, 'Ar'] : Z > 10 ? [10, 'Ne'] : Z > 2 ? [2, 'He'] : [0, ''];
      if (Z === 24) return '[Ar] 3d<sup>5</sup> 4s<sup>1</sup>';
      if (Z === 29) return '[Ar] 3d<sup>10</sup> 4s<sup>1</sup>';
      let left = Z, out = [], seen = 0;
      for (const [s, cap] of sub) { const k = Math.min(cap, left); if (k <= 0) break; if (seen >= core[0]) out.push(`${s}<sup>${k}</sup>`); seen += k; left -= k; }
      const i4 = out.findIndex(t => t.startsWith('4s')), i3 = out.findIndex(t => t.startsWith('3d'));
      if (i4 >= 0 && i3 >= 0) [out[i4], out[i3]] = [out[i3], out[i4]]; // write 3d before 4s, as tables do
      return (core[1] ? `[${core[1]}] ` : '') + out.join(' ');
    },
    zeff: Z => shell.n(Z) * Math.sqrt(IE[Z - 1] / RY)
  };
  MODELS['ionization'] = {
    init: cfg => ({ Z: cfg.Z ?? 11 }),
    controls: () => [{ key: 'Z', label: 'Atomic number', min: 1, max: 36, step: 1, d: 0 }],
    scene(cfg, s) {
      const Z = Math.round(s.Z), [sym, name] = EL[Z - 1], e = IE[Z - 1], n = shell.n(Z), zf = shell.zeff(Z);
      const f = x => { const i = clamp(Math.floor(x), 1, 35), t = x - i; return IE[i - 1] * (1 - t) + IE[i] * t; };
      return {
        x: [0, 37.5], y: [0, 27], xticks: [[2, 'He'], [10, 'Ne'], [18, 'Ar'], [36, 'Kr']], yticks: [[10, '10'], [20, '20']],
        curves: [{ f, cls: 'main', from: 1, to: 36 }],
        lines: [{ x1: Z, y1: 0, x2: Z, y2: e, cls: 'height' }],
        dots: [2, 10, 18, 36].map(x => ({ x, y: IE[x - 1], cls: 'fixed' })).concat([{ x: Z, y: e, cls: 'handle' }]),
        readout: `<b>${name} (${sym}, ${Z}): ${fmt(e, 2)} eV</b> · ${shell.conf(Z)} · outer shell ${n}, feels a charge of about ${fmt(zf, 2)}`,
        tex: `\\begin{gathered}E = 13.6\\ \\text{eV}\\times\\frac{Z_{\\text{eff}}^2}{n^2}\\\\ Z_{\\text{eff}} = ${n}\\sqrt{${fmt(e, 2)}/13.6} = ${fmt(zf, 2)}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, Z: clamp(Math.round(x), 1, 36) }),
    checks: [
      ['hydrogen: 13.6 eV times the reduced-mass factor gives 13.598 eV', RY / (1 + 1 / 1836.15), IE[0], 2e-3],
      ['lithium\'s outer electron feels a charge of 1.26, not 3', shell.zeff(3), 1.259, 1e-3],
      ['neon holds its electrons 4.2 times as hard as sodium', IE[9] / IE[10], 4.196, 1e-3],
      ['oxygen dips below nitrogen (the first paired p electron)', IE[6] - IE[7], 0.916, 1e-3],
      ['iron is [Ar] 3d6 4s2', shell.conf(26) === '[Ar] 3d<sup>6</sup> 4s<sup>2</sup>' ? 1 : 0, 1, 0]
    ]
  };

  /* ---------- Bonding orbital: H2+ by adding two hydrogen 1s waves (atomic units inside). ---------- */
  const A0 = 0.529177, HA = 27.2114;
  const mo = {
    S: R => Math.exp(-R) * (1 + R + (R * R) / 3), J: R => 1 / R - Math.exp(-2 * R) * (1 + 1 / R), K: R => Math.exp(-R) * (1 + R),
    Eb: R => (1 / R - (mo.J(R) + mo.K(R)) / (1 + mo.S(R))) * HA, Ea: R => (1 / R - (mo.J(R) - mo.K(R)) / (1 - mo.S(R))) * HA, // eV, R in bohr
    best() { let b = [0, 1e9]; for (let R = 1; R < 5; R += 0.001) { const e = mo.Eb(R); if (e < b[1]) b = [R, e]; } return b; }
  };
  MODELS['bond-orbitals'] = {
    init: cfg => ({ R: cfg.R ?? 1.3 }),
    controls: () => [{ key: 'R', label: 'Distance between the protons', min: 0.5, max: 4, step: 0.05, d: 2, unit: 'Å' }],
    scene(cfg, s) {
      const b = s.R / A0, eb = mo.Eb(b), ea = mo.Ea(b), [rb, emin] = mo.best();
      return {
        x: [0.3, 4.1], y: [-2.6, 4.2], xticks: [[1, '1'], [2, '2'], [3, '3'], [4, '4 Å']], yticks: [[-2, '−2'], [2, '2'], [4, '4 eV']].slice(0, 2),
        curves: [{ f: R => mo.Ea(R / A0), cls: 'second', from: 0.45, to: 4 }, { f: R => mo.Eb(R / A0), cls: 'main', from: 0.45, to: 4 }],
        lines: [{ x1: s.R, y1: eb, x2: s.R, y2: Math.min(ea, 4.2), cls: 'link' }],
        dots: [{ x: rb * A0, y: emin, cls: 'fixed' }, { x: s.R, y: eb, cls: 'handle' }],
        legend: [['main', 'waves added: bonding'], ['second', 'waves subtracted']],
        readout: `<b>Bonding ${fmt(eb, 2)} eV</b>, antibonding ${ea > 9.99 ? 'above 10' : '+' + fmt(ea, 2)} eV (zero is a hydrogen atom and a bare proton far apart) · deepest at ${fmt(rb * A0, 2)} Å`,
        tex: `\\begin{gathered}\\psi_\\pm = \\frac{\\phi_A \\pm \\phi_B}{\\sqrt{2(1\\pm S)}}\\\\ S = ${fmt(mo.S(b), 3)}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, R: clamp(Math.round(x * 20) / 20, 0.5, 4) }),
    checks: [
      ['the added waves bind deepest at 1.32 Å (exact answer 1.06 Å)', mo.best()[0] * A0, 1.319, 2e-3],
      ['binding 1.76 eV (exact answer 2.79 eV)', -mo.best()[1], 1.764, 2e-3],
      ['the subtracted waves never bind', Math.min(...[0.6, 1, 1.5, 2, 3, 4, 6].map(R => mo.Ea(R))) > 0 ? 1 : 0, 1, 0],
      ['two 1s waves on top of each other overlap fully', mo.S(1e-9), 1, 1e-9]
    ]
  };
  MODELS['orbital-density'] = {
    init: cfg => ({ R: cfg.R ?? 1.3, w: cfg.w ?? 'add' }),
    controls: () => [
      { key: 'w', label: 'Waves', choices: [['add', 'Added'], ['sub', 'Subtracted']] },
      { key: 'R', label: 'Distance between the protons', min: 0.5, max: 4, step: 0.05, d: 2, unit: 'Å' }],
    scene(cfg, s) {
      const b = s.R / A0, sg = s.w === 'add' ? 1 : -1, N = 2 * (1 + sg * mo.S(b));
      const ph = (x, c) => Math.exp(-Math.abs(x / A0 - c)) / Math.sqrt(Math.PI);
      const den = x => (ph(x, -b / 2) + sg * ph(x, b / 2)) ** 2 / N, mid = den(0), one = ph(0, 0) ** 2 / 2;
      return {
        x: [-3.2, 3.2], y: [-0.03, Math.max(0.42, 1.08 * Math.max(...Array.from({ length: 321 }, (_, i) => den(-3.2 + i * 0.02))))], xticks: [[-2, '−2'], [0, '0'], [2, '2 Å']], yticks: [],
        curves: [{ f: x => (ph(x, -b / 2) ** 2 + ph(x, b / 2) ** 2) / 2, cls: 'ghost', from: -3.2, to: 3.2 }, { f: den, cls: 'main', from: -3.2, to: 3.2 }],
        dots: [{ x: -s.R / 2, y: 0, cls: 'fixed' }, { x: s.R / 2, y: 0, cls: 'handle' }],
        readout: `Electron density halfway between the protons: <b>${fmt(mid / Math.max(1e-9, (ph(0, -b / 2) ** 2 + ph(0, b / 2) ** 2) / 2), 2)} times</b> what two separate atoms would put there`,
        tex: `\\rho = |\\psi_\\pm|^2 = \\frac{(\\phi_A \\pm \\phi_B)^2}{2(1\\pm S)}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, R: clamp(Math.round(Math.abs(x) * 40) / 20, 0.5, 4) }),
    checks: [['subtracted waves put no electron exactly halfway', ((Math.exp(-1) - Math.exp(-1)) ** 2), 0, 1e-12]]
  };

  /* ---------- Ionic bonds: the energy of an ion pair against distance (Coulomb pull, Born-Mayer push). ---------- */
  const KE2 = 1389.35, RHO = 0.3; // kJ/mol times Å, and the push's range in Å
  const SALT = { nacl: { name: 'NaCl', r0: 2.361, IE: 496, EA: 349 }, kcl: { name: 'KCl', r0: 2.667, IE: 419, EA: 349 }, lif: { name: 'LiF', r0: 1.564, IE: 520, EA: 328 } };
  const ip = { A: p => ((KE2 * RHO) / p.r0 ** 2) * Math.exp(p.r0 / RHO), E: (p, r) => p.IE - p.EA - KE2 / r + ip.A(p) * Math.exp(-r / RHO) };
  MODELS['ion-pair'] = {
    init: cfg => ({ salt: cfg.salt ?? 'nacl', r: cfg.r ?? 3.5 }),
    controls: () => [
      { key: 'salt', label: 'Pair', choices: [['nacl', 'NaCl'], ['kcl', 'KCl'], ['lif', 'LiF']] },
      { key: 'r', label: 'Distance between the ions', min: 1.3, max: 8, step: 0.05, d: 2, unit: 'Å' }],
    scene(cfg, s) {
      const p = SALT[s.salt], e = ip.E(p, s.r), gap = p.IE - p.EA, d0 = ip.E(p, p.r0);
      return {
        x: [1.1, 8.2], y: [-620, 330], xticks: [[4, '4'], [6, '6'], [8, '8 Å']], yticks: [[-400, '−4'], [-200, '−2'], [200, '2']],
        curves: [{ f: r => gap - KE2 / r, cls: 'ghost', from: 2.2, to: 8 }, { f: r => ip.E(p, r), cls: 'main', from: 1.2, to: 8 }],
        lines: [{ x1: 1.1, y1: gap, x2: 8.2, y2: gap, cls: 'ghost' }],
        dots: [{ x: p.r0, y: d0, cls: 'fixed' }, { x: s.r, y: clamp(e, -620, 330), cls: 'handle' }],
        legend: [['ghost', 'pull alone, and the cost of making the ions']],
        readout: `Making ${p.name}'s ions costs ${fmt(gap, 0)} kJ/mol · <b>at ${fmt(s.r, 2)} Å: ${fmt(e, 0)} kJ/mol</b> · bottom ${fmt(d0, 0)} at ${fmt(p.r0, 2)} Å`,
        tex: `\\begin{gathered}E = ${fmt(gap, 0)} - \\frac{1389}{r} + A\\,e^{-r/0.3}\\\\ = ${fmt(e, 0)}\\ \\text{kJ/mol}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, r: clamp(Math.round(x * 20) / 20, 1.3, 8) }),
    checks: [
      ['making Na⁺ and Cl⁻ from atoms costs 496 − 349 = 147 kJ/mol', SALT.nacl.IE - SALT.nacl.EA, 147, 0],
      ['the pull of the two ions at 2.36 Å is 589 kJ/mol', KE2 / 2.361, 588.5, 0.2],
      ['the curve is flat at the measured distance', (ip.E(SALT.nacl, 2.361 + 1e-5) - ip.E(SALT.nacl, 2.361 - 1e-5)) / 2e-5, 0, 1e-4],
      ['the pull pays for making the ions once they are within 9.5 Å', KE2 / 147, 9.45, 0.01],
      ['HCl: a full electron charge across 1.275 Å is 6.12 debye, so 1.08 debye is 18% ionic', (1.602176634e-19 * 1.275e-10) / 3.33564e-30, 6.124, 2e-3],
      ['Born-Haber: the salt crystal releases 787 kJ/mol', -411 - (107 + 496 + 122 - 349), -787, 0],
      ['the model pair sits 367 kJ/mol below the separate atoms', ip.E(SALT.nacl, 2.361), -366.7, 0.2],
      ['the electron charge squared over 4 pi epsilon zero, per mole, is 1389 kJ/mol times Å', (1.602176634e-19 ** 2 / (4 * PI * 8.8541878128e-12) / 1e-10) * 6.02214076e23 / 1000, 1389.35, 0.01]
    ]
  };

  /* ---------- A bond as a spring: the Morse curve and the infrared colour of each bond. ---------- */
  const MOL = { h2: { name: 'H₂', De: 4.747, r0: 0.741, a: 1.94, m: [1.008, 1.008] }, hcl: { name: 'HCl', De: 4.618, r0: 1.275, a: 1.869, m: [1.008, 34.969] }, n2: { name: 'N₂', De: 9.905, r0: 1.098, a: 2.69, m: [14.003, 14.003] } };
  const ms = {
    V: (p, r) => p.De * (1 - Math.exp(-p.a * (r - p.r0))) ** 2, k: p => 2 * p.De * 1.602176634e-19 * (p.a * 1e10) ** 2,
    nu: p => { const mu = ((p.m[0] * p.m[1]) / (p.m[0] + p.m[1])) * 1.66053907e-27; return Math.sqrt(ms.k(p) / mu) / (2 * PI * 2.99792458e10); }
  };
  MODELS['morse'] = {
    init: cfg => ({ mol: cfg.mol ?? 'hcl', r: cfg.r ?? 1.6 }),
    controls: () => [
      { key: 'mol', label: 'Molecule', choices: [['h2', 'H₂'], ['hcl', 'HCl'], ['n2', 'N₂']] },
      { key: 'r', label: 'Bond length', min: 0.4, max: 3.5, step: 0.01, d: 2, unit: 'Å' }],
    scene(cfg, s) {
      const p = MOL[s.mol], v = ms.V(p, s.r), k = ms.k(p), top = p.De * 1.35, stp = niceStep(top), yt = [];
      for (let y = stp; y < top; y += stp) yt.push([y, fmt(y, 0)]);
      const spring = r => (0.5 * k * ((r - p.r0) * 1e-10) ** 2) / 1.602176634e-19;
      return {
        x: [0.3, 3.6], y: [-top * 0.04, top], xticks: [[1, '1'], [2, '2'], [3, '3 Å']], yticks: yt,
        curves: [{ f: r => spring(r), cls: 'ghost', from: 0.3, to: 3.6 }, { f: r => ms.V(p, r), cls: 'main', from: Math.max(0.3, p.r0 - 0.45), to: 3.6 }],
        lines: [{ x1: 0.3, y1: p.De, x2: 3.6, y2: p.De, cls: 'ghost' }],
        dots: [{ x: p.r0, y: 0, cls: 'fixed' }, { x: s.r, y: Math.min(v, top), cls: 'handle' }],
        legend: [['ghost', 'a perfect spring, and the energy to break the bond']],
        readout: `${p.name}: <b>${fmt(v, 2)} eV</b> above the bottom · stiffness ${fmt(k, 0)} N/m · vibrates at ${fmt(ms.nu(p), 0)} waves per cm (infrared)`,
        tex: `\\begin{gathered}V = D_e\\,(1 - e^{-a(r - r_0)})^2\\\\ k = 2D_e a^2 = ${fmt(k, 0)}\\ \\text{N/m}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, r: clamp(Math.round(x * 100) / 100, 0.4, 3.5) }),
    checks: [
      ['H₂ vibrates at 4391 waves per cm (measured 4401)', ms.nu(MOL.h2), 4391, 3],
      ['HCl at 2992 (measured 2991)', ms.nu(MOL.hcl), 2992, 3],
      ['N₂ at 2360 (measured 2359)', ms.nu(MOL.n2), 2360, 3],
      ['H₂ is a 572 N/m spring', ms.k(MOL.h2), 572, 2],
      ['breaking H₂ takes 458 kJ/mol', MOL.h2.De * 96.485, 458, 1]
    ]
  };

  /* ---------- Shapes: electron pairs push apart (VSEPR). A molecule you can turn. ---------- */
  const SHAPE = {
    ch4: { name: 'CH₄', shape: 'tetrahedral', ang: 109.5, n: 3, lp: 0, top: 'H', o: 'C', t: 'H', why: 'four bonding pairs, spread as far apart as they go' },
    nh3: { name: 'NH₃', shape: 'trigonal pyramid', ang: 106.7, n: 3, lp: 1, o: 'N', t: 'H', why: 'a lone pair pushes harder than a bond and squeezes the three N–H bonds' },
    h2o: { name: 'H₂O', shape: 'bent', ang: 104.5, n: 2, lp: 2, o: 'O', t: 'H', why: 'two lone pairs squeeze the two O–H bonds more' },
    bf3: { name: 'BF₃', shape: 'trigonal planar', ang: 120, n: 3, lp: 0, o: 'B', t: 'F', why: 'only three pairs on boron, so they lie flat' },
    co2: { name: 'CO₂', shape: 'linear', ang: 180, n: 2, lp: 0, o: 'C', t: 'O', why: 'two double bonds act as two groups, opposite each other' }
  };
  const vs = {
    dirs(m) { // unit vectors for bonds (b) and lone pairs (l); y is up
      if (m.top) { const th = Math.acos(-1 / 3), b = [[0, 1, 0]]; for (let i = 0; i < 3; i++) { const f = (2 * PI * i) / 3; b.push([Math.sin(th) * Math.cos(f), Math.cos(th), Math.sin(th) * Math.sin(f)]); } return { b, l: [] }; }
      const ca = Math.cos(m.ang * DEG), cn = Math.cos((2 * PI) / m.n), th = Math.acos(clamp(Math.sqrt(Math.max(0, (ca - cn) / (1 - cn))), -1, 1)); // cos a = sin^2 t cos(2pi/n) + cos^2 t, with t from straight down
      const b = []; for (let i = 0; i < m.n; i++) { const f = (2 * PI * i) / m.n + (m.n === 2 ? 0 : PI / 6); b.push([Math.sin(th) * Math.cos(f), -Math.cos(th), Math.sin(th) * Math.sin(f)]); }
      const l = m.lp === 1 ? [[0, 1, 0]] : m.lp === 2 ? [[0, 0.58, 0.82], [0, 0.58, -0.82]] : [];
      return { b, l };
    },
    angle(u, v) { return Math.acos(u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / DEG; }
  };
  MODELS['vsepr'] = {
    init: cfg => ({ mol: cfg.mol ?? 'nh3', turn: cfg.turn ?? 30 }),
    controls: () => [
      { key: 'mol', label: 'Molecule', choices: [['ch4', 'CH₄'], ['nh3', 'NH₃'], ['h2o', 'H₂O'], ['bf3', 'BF₃'], ['co2', 'CO₂']] },
      { key: 'turn', label: 'Turn it', min: 0, max: 360, step: 1, d: 0, unit: '°' }],
    scene(cfg, s) {
      const m = SHAPE[s.mol], { b, l } = vs.dirs(m), a = s.turn * DEG, tilt = 18 * DEG, L = 88;
      const P = ([x, y, z]) => { const x1 = x * Math.cos(a) + z * Math.sin(a), z1 = -x * Math.sin(a) + z * Math.cos(a), y2 = y * Math.cos(tilt) - z1 * Math.sin(tilt), z2 = y * Math.sin(tilt) + z1 * Math.cos(tilt); return [180 + x1 * L, 108 - y2 * L, z2]; };
      const items = b.map(v => ({ k: 'b', p: P(v) })).concat(l.map(v => ({ k: 'l', p: P(v.map(c => c * 0.75)) }))).sort((u, v) => u.p[2] - v.p[2]);
      let svg = '';
      const centre = `<circle cx="180" cy="108" r="19" style="fill:var(--ink);stroke:var(--card);stroke-width:2"/><text x="180" y="114" text-anchor="middle" style="fill:var(--card);font-size:16px;font-weight:700">${m.o}</text>`;
      const draw = it => it.k === 'b'
        ? `<line x1="180" y1="108" x2="${it.p[0]}" y2="${it.p[1]}" ${st('--ink', 4)}/><circle cx="${it.p[0]}" cy="${it.p[1]}" r="${15 + it.p[2] * 3}" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><text x="${it.p[0]}" y="${it.p[1] + 5}" text-anchor="middle" style="fill:var(--ink);font-size:15px">${m.t}</text>`
        : `<ellipse cx="${(180 + it.p[0]) / 2 + (it.p[0] - 180) * 0.15}" cy="${(108 + it.p[1]) / 2 + (it.p[1] - 108) * 0.15}" rx="17" ry="27" transform="rotate(${(Math.atan2(it.p[1] - 108, it.p[0] - 180) / DEG + 90).toFixed(1)} ${(180 + it.p[0]) / 2 + (it.p[0] - 180) * 0.15} ${(108 + it.p[1]) / 2 + (it.p[1] - 108) * 0.15})" style="fill:var(--a2);fill-opacity:.3;stroke:var(--a2);stroke-width:1.5"/>`;
      items.filter(i => i.p[2] < 0).forEach(i => (svg += draw(i)));
      svg += centre;
      items.filter(i => i.p[2] >= 0).forEach(i => (svg += draw(i)));
      return {
        viewBox: '0 0 360 216', svg,
        readout: `<b>${m.name}: ${m.shape}, bonds ${fmt(m.ang, 1)}° apart</b> · ${m.why}`,
        tex: `\\text{${m.n + (m.top ? 1 : 0)} bonds} + \\text{${m.lp} lone pair${m.lp === 1 ? '' : 's'}} \\Rightarrow ${fmt(m.ang, 1)}^\\circ`
      };
    },
    drag: (cfg, s, x) => ({ ...s, turn: clamp(Math.round(((x - 20) / 320) * 360), 0, 360) }),
    checks: [
      ['the tetrahedral angle is arccos(−1/3) = 109.47°', vs.angle(...vs.dirs(SHAPE.ch4).b.slice(0, 2)), 109.47, 0.01],
      ['all four CH₄ bonds are equally apart', vs.angle(vs.dirs(SHAPE.ch4).b[1], vs.dirs(SHAPE.ch4).b[2]), 109.47, 0.01],
      ['the drawn NH₃ bonds are 106.7° apart', vs.angle(...vs.dirs(SHAPE.nh3).b.slice(0, 2)), 106.7, 0.01],
      ['the drawn H₂O bonds are 104.5° apart', vs.angle(...vs.dirs(SHAPE.h2o).b), 104.5, 0.01],
      ['BF₃ lies flat at 120°', vs.angle(...vs.dirs(SHAPE.bf3).b.slice(1, 3)), 120, 0.01]
    ]
  };

  /* ---------- Between molecules: boiling points of the hydrides, and hydrogen bonds. ---------- */
  const HYD = {
    14: { lab: 'CH₄ family', f: ['CH₄', 'SiH₄', 'GeH₄', 'SnH₄'], c: [-161.5, -111.9, -88.5, -51.8] },
    15: { lab: 'NH₃ family', f: ['NH₃', 'PH₃', 'AsH₃', 'SbH₃'], c: [-33.3, -87.7, -62.5, -17.0] },
    16: { lab: 'H₂O family', f: ['H₂O', 'H₂S', 'H₂Se', 'H₂Te'], c: [100.0, -60.3, -41.3, -2.2] },
    17: { lab: 'HF family', f: ['HF', 'HCl', 'HBr', 'HI'], c: [19.5, -85.1, -66.8, -35.4] }
  };
  const hy1 = {
    K: (g, p) => HYD[g].c[p - 2] + 273.15,
    lin: (g, x) => { const i = clamp(Math.floor(x), 2, 4), t = x - i; return hy1.K(g, i) * (1 - t) + hy1.K(g, i + 1) * t; },
    trend(g) { const ys = [3, 4, 5].map(p => hy1.K(g, p)), my = (ys[0] + ys[1] + ys[2]) / 3, sl = (ys[2] - ys[0]) / 2; return my + sl * (2 - 4); }
  };
  MODELS['boiling-points'] = {
    init: cfg => ({ g: cfg.g ?? '16', p: cfg.p ?? 2 }),
    controls: () => [
      { key: 'g', label: 'Family', choices: [['14', 'CH₄'], ['15', 'NH₃'], ['16', 'H₂O'], ['17', 'HF']] },
      { key: 'p', label: 'Row of the table', min: 2, max: 5, step: 1, d: 0 }],
    scene(cfg, s) {
      const g = +s.g, p = Math.round(s.p), k = hy1.K(g, p), tr = hy1.trend(g), name = HYD[g].f[p - 2];
      return {
        x: [1.7, 5.3], y: [80, 400], xticks: [[2, 'row 2'], [3, '3'], [4, '4'], [5, '5']], yticks: [[150, '150'], [273.15, '273'], [373.15, '373']],
        curves: Object.keys(HYD).filter(q => q !== s.g).map(q => ({ f: x => hy1.lin(+q, x), cls: 'ghost', from: 2, to: 5 })).concat([
          { f: x => tr + ((hy1.K(g, 5) - tr) * (x - 2)) / 3, cls: 'second', from: 2, to: 3 },
          { f: x => hy1.lin(g, x), cls: 'main', from: 2, to: 5 }]),
        dots: [{ x: 2, y: tr, cls: 'fixed' }, { x: p, y: k, cls: 'handle' }],
        legend: [['second', 'the trend of the heavier ones, carried back']],
        readout: `<b>${name} boils at ${fmt(k, 0)} K (${fmt(k - 273.15, 0)} °C)</b> · the trend predicts ${fmt(tr, 0)} K for row 2; ${HYD[g].f[0]} boils ${fmt(hy1.K(g, 2) - tr, 0)} K ${hy1.K(g, 2) > tr ? 'higher' : 'lower'}`,
        tex: `T_b(\\mathrm{${HYD[g].f[0].replace(/₂/g, '_2').replace(/₃/g, '_3').replace(/₄/g, '_4')}}) - T_{\\text{trend}} = ${fmt(hy1.K(g, 2) - tr, 0)}\\ \\text{K}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, p: clamp(Math.round(x), 2, 5) }),
    checks: [
      ['water boils at 373 K', hy1.K(16, 2), 373.15, 1e-9],
      ['carried back, the H₂S, H₂Se, H₂Te trend predicts 180 K (−93 °C) for water', hy1.trend(16), 180.4, 0.5],
      ['so hydrogen bonds lift water\'s boiling point by about 193 K', hy1.K(16, 2) - hy1.trend(16), 192.7, 0.5],
      ['methane needs no hydrogen bonds: it sits below its family\'s trend', hy1.K(14, 2) < hy1.trend(14) + 20 ? 1 : 0, 1, 0]
    ]
  };

  /* ======================= C3 Solutions, electrochemistry and analytical methods ======================= */
  const F = 96485.33212, KW = 1e-14;

  /* ---------- Acids and bases: titrating 25 mL of 0.1 M acid with 0.1 M NaOH (exact charge balance). ---------- */
  const ACID = { hcl: { name: 'hydrochloric acid', pKa: null }, acetic: { name: 'acetic acid (vinegar)', pKa: 4.76 }, nh4: { name: 'ammonium', pKa: 9.25 } };
  const ti = {
    V0: 25, C: 0.1, Cb: 0.1,
    pH(acid, Vb) {
      const p = ACID[acid], V = ti.V0 + Vb, CA = (ti.C * ti.V0) / V, Na = (ti.Cb * Vb) / V, Ka = p.pKa === null ? Infinity : 10 ** -p.pKa;
      const bal = h => h + Na - KW / h - (Ka === Infinity ? CA : (CA * Ka) / (Ka + h)); // rises with h
      let lo = -15, hi = 1; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; bal(10 ** m) > 0 ? (hi = m) : (lo = m); }
      return -(lo + hi) / 2;
    }
  };
  MODELS['titration'] = {
    init: cfg => ({ acid: cfg.acid ?? 'acetic', Vb: cfg.Vb ?? 12.5 }),
    controls: () => [
      { key: 'acid', label: 'Acid', choices: [['hcl', 'HCl'], ['acetic', 'Acetic'], ['nh4', 'Ammonium']] },
      { key: 'Vb', label: 'NaOH added', min: 0, max: 50, step: 0.1, d: 1, unit: 'mL' }],
    scene(cfg, s) {
      const p = ACID[s.acid], ph = ti.pH(s.acid, s.Vb), weak = p.pKa !== null, buf = weak && s.Vb > 1 && s.Vb < 24;
      const zone = s.Vb < 24.9 ? (buf ? 'buffer zone: acid and its partner both present' : 'acid in excess') : s.Vb <= 25.1 ? 'equivalence: all the acid used up' : 'excess base';
      return {
        x: [-1, 51], y: [0, 14], xticks: [[12.5, '12.5'], [25, '25'], [50, '50 mL']], yticks: [[4, '4'], [7, '7'], [10, '10']],
        curves: [{ f: v => ti.pH(s.acid, v), cls: 'main', from: 0, to: 50 }],
        lines: [{ x1: -1, y1: 7, x2: 51, y2: 7, cls: 'ghost' }],
        dots: (weak ? [{ x: 12.5, y: ti.pH(s.acid, 12.5), cls: 'fixed' }] : []).concat([{ x: 25, y: ti.pH(s.acid, 25), cls: 'fixed' }, { x: s.Vb, y: ph, cls: 'handle' }]),
        readout: `<b>pH ${fmt(ph, 2)}</b> after ${fmt(s.Vb, 1)} mL · ${zone} · at equivalence pH ${fmt(ti.pH(s.acid, 25), 2)}`,
        tex: buf ? `\\begin{gathered}\\text{pH} = \\text{p}K_a + \\log\\frac{[\\text{A}^-]}{[\\text{HA}]}\\\\ = ${fmt(p.pKa, 2)} + \\log\\frac{${fmt(s.Vb, 1)}}{${fmt(25 - s.Vb, 1)}} = ${fmt(p.pKa + Math.log10(s.Vb / (25 - s.Vb)), 2)}\\end{gathered}` : `\\text{pH} = -\\log_{10}[\\text{H}^+] = ${fmt(ph, 2)}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, Vb: clamp(Math.round(x * 10) / 10, 0, 50) }),
    checks: [
      ['0.1 M HCl has pH 1', ti.pH('hcl', 0), 1, 1e-3],
      ['0.1 M acetic acid has pH 2.88', ti.pH('acetic', 0), 2.88, 0.01],
      ['halfway, pH equals the pKa, 4.76', ti.pH('acetic', 12.5), 4.76, 0.01],
      ['acetic acid\'s equivalence point is at pH 8.72', ti.pH('acetic', 25), 8.72, 0.01],
      ['a strong acid\'s equivalence point is neutral, pH 7', ti.pH('hcl', 25), 7, 1e-6],
      ['by hand: 0.05 M acetate, [OH⁻] = √(0.05 × 10⁻¹⁴/10⁻⁴·⁷⁶), pH 8.72', 14 + Math.log10(Math.sqrt((0.05 * KW) / 10 ** -4.76)), 8.72, 0.01]
    ]
  };

  /* ---------- Colligative properties: freezing point against how much is dissolved (ideal, dilute). ---------- */
  const SOLUTE = { nacl: { name: 'table salt (NaCl)', M: 58.44, i: 2 }, cacl2: { name: 'calcium chloride (CaCl₂)', M: 110.98, i: 3 }, sugar: { name: 'sugar (sucrose)', M: 342.3, i: 1 } };
  const KF = 1.86, KB = 0.512;
  const cg = { m: (k, g) => g / SOLUTE[k].M, dT: (k, g) => SOLUTE[k].i * KF * cg.m(k, g) };
  MODELS['freezing-point'] = {
    init: cfg => ({ sol: cfg.sol ?? 'nacl', g: cfg.g ?? 50 }),
    controls: () => [
      { key: 'sol', label: 'Dissolve', choices: [['nacl', 'Salt'], ['cacl2', 'CaCl₂'], ['sugar', 'Sugar']] },
      { key: 'g', label: 'Grams per kg of water', min: 0, max: 150, step: 1, d: 0, unit: 'g' }],
    scene(cfg, s) {
      const p = SOLUTE[s.sol], d = cg.dT(s.sol, s.g), m = cg.m(s.sol, s.g);
      return {
        x: [-4, 154], y: [-16, 1.4], xticks: [[50, '50'], [100, '100'], [150, '150 g']], yticks: [[-5, '−5'], [-10, '−10'], [-15, '−15']],
        curves: Object.keys(SOLUTE).filter(k => k !== s.sol).map(k => ({ f: g => Math.max(-cg.dT(k, g), -16), cls: 'ghost', from: 0, to: 150 })).concat([{ f: g => -cg.dT(s.sol, g), cls: 'main', from: 0, to: Math.min(150, (16 * p.M) / (p.i * KF)) }]),
        dots: [{ x: s.g, y: Math.max(-d, -16), cls: 'handle' }],
        readout: `${p.name}: ${fmt(m, 3)} mol per kg, ${fmt(m * p.i, 3)} mol of particles · <b>freezes at ${fmt(-d, 2)} °C</b> · boils ${fmt(p.i * KB * m, 2)} °C higher`,
        tex: `\\begin{gathered}\\Delta T_f = i\\,K_f\\,m\\\\ = ${p.i}\\times 1.86\\times ${fmt(m, 3)} = ${fmt(d, 2)}\\ \\text{K}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, g: clamp(Math.round(x), 0, 150) }),
    checks: [
      ['one mole of sugar per kg lowers the freezing point 1.86 K', cg.dT('sugar', 342.3), 1.86, 1e-9],
      ['the same mass of salt does 11.7 times as much as sugar', cg.dT('nacl', 100) / cg.dT('sugar', 100), 11.71, 0.01],
      ['Kf from water\'s melting heat: R T² M / ΔH = 1.86 K kg/mol', (R * 273.15 ** 2 * 0.018015) / 6010, 1.86, 0.01],
      ['10 g of salt in 1 kg of pasta water boils only 0.18 K hotter', 2 * KB * (10 / 58.44), 0.175, 1e-3]
    ]
  };

  /* ---------- Cells: the Nernst equation, cell voltage against the reaction quotient. ---------- */
  const CELL = {
    daniell: { name: 'Zn | Cu (Daniell)', E0: 1.10, n: 2, q: '[Zn^{2+}]/[Cu^{2+}]' },
    agcu: { name: 'Cu | Ag', E0: 0.46, n: 2, q: '[Cu^{2+}]/[Ag^+]^2' },
    conc: { name: 'Cu | Cu (concentration cell)', E0: 0, n: 2, q: '[Cu^{2+}]_{\\text{dilute}}/[Cu^{2+}]_{\\text{strong}}' }
  };
  const ne = { slope: (n, T = 298.15) => (R * T * Math.LN10) / (n * F), E: (c, lq) => c.E0 - ne.slope(c.n) * lq };
  MODELS['nernst'] = {
    init: cfg => ({ cell: cfg.cell ?? 'daniell', lq: cfg.lq ?? 2 }),
    controls: () => [
      { key: 'cell', label: 'Cell', choices: [['daniell', 'Zn | Cu'], ['agcu', 'Cu | Ag'], ['conc', 'Cu | Cu']] },
      { key: 'lq', label: 'log₁₀ Q', min: -8, max: 8, step: 0.1, d: 1 }],
    scene(cfg, s) {
      const c = CELL[s.cell], e = ne.E(c, s.lq), dG = (-c.n * F * e) / 1000, lK = (c.n * c.E0) / ne.slope(1);
      return {
        x: [-8.4, 8.4], y: [-0.6, 1.5], xticks: [[-8, '−8'], [-4, '−4'], [4, '4'], [8, '8']], yticks: [[0.5, '0.5'], [1, '1 V']],
        curves: [{ f: q => ne.E(c, q), cls: 'main', from: -8, to: 8 }],
        dots: [{ x: 0, y: c.E0, cls: 'fixed' }, { x: s.lq, y: e, cls: 'handle' }],
        readout: `<b>${fmt(e, 3)} V</b> · free energy ${fmt(dG, 1)} kJ/mol · flat at Q = K = 10<sup>${fmt(lK, 1)}</sup>`,
        tex: `\\begin{gathered}E = ${fmt(c.E0, 2)} - ${fmt(ne.slope(c.n), 4)}\\log_{10} Q\\\\ = ${fmt(e, 3)}\\ \\text{V}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, lq: clamp(Math.round(x * 10) / 10, -8, 8) }),
    checks: [
      ['RT ln 10 / F at 25 °C is 0.0592 V', ne.slope(1), 0.05916, 1e-5],
      ['Daniell cell: free energy −nFE° = −212 kJ/mol', (-2 * F * 1.1) / 1000, -212.3, 0.1],
      ['Daniell cell: K = 10^(2 × 1.10 / 0.0592) = 10^37.2', (2 * 1.1) / ne.slope(1), 37.19, 0.01],
      ['a copper concentration cell 10 times diluted on one side gives 29.6 mV', ne.E(CELL.conc, -1), 0.0296, 1e-4]
    ]
  };

  /* ---------- Fuel cells against heat engines: the most each can turn into work. ---------- */
  const FC = { dH: -241.8, dS: -44.4, Tc: 300 }; // H2 + 1/2 O2 -> H2O (gas), kJ and J/K per mole
  const fcl = { eff: T => 1 - (T * FC.dS) / 1000 / FC.dH, carnot: T => 1 - FC.Tc / T, E: T => -(FC.dH - (T * FC.dS) / 1000) * 1000 / (2 * F), cross: () => Math.sqrt((FC.Tc * -FC.dH * 1000) / -FC.dS) };
  MODELS['fuel-cell'] = {
    init: cfg => ({ T: cfg.T ?? 350 }),
    controls: () => [{ key: 'T', label: 'Operating temperature', min: 300, max: 1500, step: 10, d: 0, unit: 'K' }],
    scene(cfg, s) {
      const e = fcl.eff(s.T), c = fcl.carnot(s.T);
      return {
        x: [260, 1540], y: [-4, 105], xticks: [[300, '300'], [600, '600'], [900, '900'], [1200, '1200'], [1500, '1500 K']], yticks: [[50, '50'], [90, '90']],
        curves: [{ f: T => 100 * fcl.carnot(T), cls: 'second', from: 300, to: 1500 }, { f: T => 100 * fcl.eff(T), cls: 'main', from: 300, to: 1500 }],
        dots: [{ x: s.T, y: 100 * c, cls: 'fixed' }, { x: s.T, y: 100 * e, cls: 'handle' }],
        readout: `<b>Fuel cell at most ${fmt(e * 100, 1)}%</b> (ideal ${fmt(fcl.E(s.T), 3)} V) · heat engine at most ${fmt(Math.max(0, c) * 100, 1)}%`,
        tex: `\\begin{gathered}\\eta_{\\max} = \\frac{\\Delta G}{\\Delta H} = 1 - \\frac{T\\Delta S}{\\Delta H}\\\\ = ${fmt(e, 3)}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, T: clamp(Math.round(x / 10) * 10, 300, 1500) }),
    checks: [
      ['with liquid water at 25 °C: 237.1 / 285.8 = 83%', 237.1 / 285.8, 0.83, 0.001],
      ['and an ideal voltage of 1.229 V', (237.1e3) / (2 * F), 1.229, 0.001],
      ['with steam at 25 °C: 1.185 V', fcl.E(298.15), 1.185, 0.001],
      ['fuel cell and heat engine limits meet at 1280 K', fcl.cross(), 1278, 2],
      ['a real cell at 0.7 V delivers 0.7 / 1.48 = 47% of the heat of burning', 0.7 / (285.8e3 / (2 * F)), 0.473, 0.002]
    ]
  };

  /* ---------- Infrared spectra: dips where bonds vibrate (typical positions). ---------- */
  const IRS = {
    hexane: { name: 'hexane', pk: [[2960, 35, 70, 'C–H stretch'], [2870, 30, 50, 'C–H stretch'], [1465, 18, 35, 'C–H bend'], [1378, 14, 25, 'CH₃ bend'], [725, 14, 15, 'CH₂ rock']] },
    ethanol: { name: 'ethanol', pk: [[3350, 160, 70, 'O–H stretch, broadened by hydrogen bonds'], [2975, 35, 55, 'C–H stretch'], [2890, 28, 30, 'C–H stretch'], [1380, 18, 25, 'C–H bend'], [1050, 25, 75, 'C–O stretch'], [880, 18, 30, 'C–C stretch']] },
    acetone: { name: 'acetone', pk: [[3000, 30, 20, 'C–H stretch'], [1715, 22, 90, 'C=O stretch'], [1360, 18, 50, 'CH₃ bend'], [1220, 22, 60, 'C–C–C stretch']] },
    acetic: { name: 'acetic acid', pk: [[3000, 330, 55, 'O–H stretch, very broad in acid pairs'], [1710, 22, 90, 'C=O stretch'], [1290, 22, 55, 'C–O stretch'], [940, 28, 35, 'O–H bend']] }
  };
  const irs = {
    T: (m, nu) => { let a = 0; for (const [c, w, d] of IRS[m].pk) a += (d / 100) * Math.exp(-(((nu - c) / w) ** 2)); return 100 * Math.exp(-a * 1.2); },
    near: (m, nu) => IRS[m].pk.filter(([c, w]) => Math.abs(nu - c) < Math.max(40, w)).sort((a, b) => Math.abs(nu - a[0]) - Math.abs(nu - b[0]))[0]
  };
  MODELS['ir-spectrum'] = {
    init: cfg => ({ mol: cfg.mol ?? 'acetone', nu: cfg.nu ?? 1715 }),
    controls: () => [
      { key: 'mol', label: 'Sample', choices: [['hexane', 'Hexane'], ['ethanol', 'Ethanol'], ['acetone', 'Acetone'], ['acetic', 'Acetic acid']] },
      { key: 'nu', label: 'Wavenumber', min: 500, max: 4000, step: 5, d: 0, unit: '/cm' }],
    scene(cfg, s) {
      const X = nu => 4000 - nu, t = irs.T(s.mol, s.nu), pk = irs.near(s.mol, s.nu), lam = 1e4 / s.nu;
      return {
        x: [-60, 3560], y: [0, 108], xticks: [[0, '4000'], [1000, '3000'], [2000, '2000'], [2500, '1500'], [3000, '1000'], [3500, '500']], yticks: [[50, '50'], [100, '100']],
        curves: [{ f: x => irs.T(s.mol, 4000 - x), cls: 'main', from: 0, to: 3500 }],
        lines: [{ x1: X(s.nu), y1: 0, x2: X(s.nu), y2: 108, cls: 'tool' }],
        dots: [{ x: X(s.nu), y: t, cls: 'handle' }],
        readout: `${fmt(s.nu, 0)} waves per cm (${fmt(lam, 2)} µm) · ${fmt(t, 0)}% let through · <b>${pk ? pk[3] + ' (near ' + pk[0] + ')' : 'no strong absorption here'}</b>`,
        tex: `\\begin{gathered}A = -\\log_{10}\\frac{I}{I_0} = ${fmt(-Math.log10(t / 100), 2)}\\\\ A = \\varepsilon\\,c\\,\\ell\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, nu: clamp(Math.round((4000 - x) / 5) * 5, 500, 4000) }),
    checks: [
      ['acetone lets through only 34% at its C=O band', irs.T('acetone', 1715), 34.0, 0.5],
      ['hexane has no C=O band', irs.T('hexane', 1715), 100, 0.5],
      ['1715 waves per cm is 5.83 micrometres', 1e4 / 1715, 5.831, 1e-3],
      ['the C=O stretch is stiffer than C–O: (1715/1050)² = 2.7 times, with similar masses', (1715 / 1050) ** 2, 2.67, 0.01]
    ]
  };

  /* ---------- Fourier-transform spectroscopy: record a signal in time, turn it into a spectrum. ---------- */
  const ft = {
    f1: 40, f2: 43, T2: 0.8, dt: 1 / 512,
    sig: t => (Math.cos(2 * PI * ft.f1 * t) + 0.7 * Math.cos(2 * PI * ft.f2 * t)) * Math.exp(-t / ft.T2),
    spec(T) { // |integral of sig(t) e^(-2 pi i f t) dt| from 0 to T, on a 0.05 Hz grid from 30 to 53 Hz
      const n = Math.max(2, Math.round(T / ft.dt)), xs = [], ys = [], sv = []; for (let k = 0; k <= n; k++) sv.push(ft.sig(k * ft.dt) * (k === 0 || k === n ? 0.5 : 1));
      for (let f = 30; f <= 53.0001; f += 0.05) { let re = 0, im = 0; for (let k = 0; k <= n; k++) { const a = 2 * PI * f * k * ft.dt; re += sv[k] * Math.cos(a); im -= sv[k] * Math.sin(a); } xs.push(f); ys.push(Math.hypot(re, im) * ft.dt); }
      const mx = Math.max(...ys); return { xs, ys: ys.map(y => y / mx) };
    },
    at: (sp, f) => { const i = clamp(Math.floor((f - 30) / 0.05), 0, sp.xs.length - 2), t = (f - sp.xs[i]) / 0.05; return sp.ys[i] * (1 - t) + sp.ys[i + 1] * t; },
    resolved(T) { const sp = ft.spec(T); return ft.at(sp, 41.6) < 0.9 * Math.min(ft.at(sp, 40), ft.at(sp, 43)); }
  };
  MODELS['ft-spectrum'] = {
    init: cfg => ({ view: cfg.view ?? 'spec', T: cfg.T ?? 0.2 }),
    controls: () => [
      { key: 'view', label: 'Show', choices: [['sig', 'Signal'], ['spec', 'Spectrum']] },
      { key: 'T', label: 'Recording time', min: 0.05, max: 2, step: 0.01, d: 2, unit: 's' }],
    scene(cfg, s) {
      const ok = ft.resolved(s.T), rd = `<b>40 and 43 Hz ${ok ? 'resolved' : 'not yet resolved'}</b> after ${fmt(s.T, 2)} s`;
      if (s.view === 'sig') return {
        x: [-0.05, 2.05], y: [0.05, 3.85], xticks: [[0.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2 s']], yticks: [],
        curves: [{ f: t => 1.9 + ft.sig(t), cls: 'ghost', from: 0, to: 2 }, { f: t => 1.9 + ft.sig(t), cls: 'main', from: 0, to: s.T }],
        lines: [{ x1: s.T, y1: 0.05, x2: s.T, y2: 3.85, cls: 'tool' }],
        dots: [{ x: s.T, y: 1.9 + ft.sig(s.T), cls: 'handle' }],
        readout: rd, tex: `\\begin{gathered}s(t) = [\\cos 2\\pi f_1 t + 0.7\\cos 2\\pi f_2 t]\\\\ \\times e^{-t/0.8}\\end{gathered}`
      };
      const sp = ft.spec(s.T);
      return {
        x: [29.5, 53.5], y: [0, 1.15], xticks: [[30, '30'], [40, '40'], [50, '50 Hz']], yticks: [],
        curves: [{ f: f => ft.at(sp, f), cls: 'main', from: 30, to: 53 }],
        dots: [{ x: 40, y: ft.at(sp, 40), cls: 'fixed' }, { x: 43, y: ft.at(sp, 43), cls: 'fixed' }],
        readout: rd, tex: `\\Delta f \\approx \\frac{1}{T} = ${fmt(1 / s.T, 1)}\\ \\text{Hz}`
      };
    },
    drag: (cfg, s, x) => (s.view === 'sig' ? { ...s, T: clamp(Math.round(x * 100) / 100, 0.05, 2) } : s),
    checks: [
      ['after 2 s the spectrum peaks at 40 Hz', (() => { const sp = ft.spec(2); return sp.xs[sp.ys.indexOf(1)]; })(), 40, 0.06],
      ['0.2 s is too short to separate lines 3 Hz apart', ft.resolved(0.2) ? 1 : 0, 0, 0],
      ['0.5 s separates them', ft.resolved(0.5) ? 1 : 0, 1, 0],
      ['an FT-IR mirror moving 1 cm (2 cm of path difference) resolves 0.5 waves per cm', 1 / (2 * 1), 0.5, 0]
    ]
  };

  /* ======================= C4 Materials science ======================= */
  const NAV = 6.02214076e23, KBEV = 8.617333262e-5;

  /* ---------- Crystals: atoms packed in a unit cell you can turn (simple, body-centred, face-centred cubic). ---------- */
  const LAT = {
    sc: { name: 'simple cubic', n: 1, pf: PI / 6, ex: ['polonium', 208.98, 3.359], pos: [] },
    bcc: { name: 'body-centred cubic', n: 2, pf: (PI * Math.sqrt(3)) / 8, ex: ['iron', 55.845, 2.8665], pos: [[0.5, 0.5, 0.5]] },
    fcc: { name: 'face-centred cubic', n: 4, pf: PI / (3 * Math.sqrt(2)), ex: ['copper', 63.546, 3.6149], pos: [[0.5, 0.5, 0], [0.5, 0.5, 1], [0.5, 0, 0.5], [0.5, 1, 0.5], [0, 0.5, 0.5], [1, 0.5, 0.5]] }
  };
  const xt = { rho: L => (L.n * L.ex[1]) / (NAV * (L.ex[2] * 1e-8) ** 3) };
  MODELS['unit-cell'] = {
    init: cfg => ({ lat: cfg.lat ?? 'fcc', turn: cfg.turn ?? 25 }),
    controls: () => [
      { key: 'lat', label: 'Packing', choices: [['sc', 'Simple'], ['bcc', 'Body-centred'], ['fcc', 'Face-centred']] },
      { key: 'turn', label: 'Turn it', min: 0, max: 90, step: 1, d: 0, unit: '°' }],
    scene(cfg, s) {
      const L = LAT[s.lat], a = s.turn * DEG, tilt = 22 * DEG, S = 105;
      const P = ([x, y, z]) => { x -= 0.5; y -= 0.5; z -= 0.5; const x1 = x * Math.cos(a) + z * Math.sin(a), z1 = -x * Math.sin(a) + z * Math.cos(a), y2 = y * Math.cos(tilt) - z1 * Math.sin(tilt), z2 = y * Math.sin(tilt) + z1 * Math.cos(tilt); return [180 + x1 * S, 110 - y2 * S, z2]; };
      const corners = []; for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) corners.push([x, y, z]);
      let svg = '';
      for (const c of corners) for (const d of corners) { const diff = c.reduce((t, v, i) => t + Math.abs(v - d[i]), 0); if (diff === 1 && c < d) { const p = P(c), q = P(d); svg += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" ${st('--rule', 1.5)}/>`; } }
      const atoms = corners.map(c => ({ p: P(c), k: 'c' })).concat(L.pos.map(c => ({ p: P(c), k: 'i' }))).sort((u, v) => u.p[2] - v.p[2]);
      for (const t of atoms) svg += `<circle cx="${t.p[0].toFixed(1)}" cy="${t.p[1].toFixed(1)}" r="${(12 + t.p[2] * 4).toFixed(1)}" style="fill:var(${t.k === 'c' ? '--a1' : '--a2'});stroke:var(--card);stroke-width:2"/>`;
      return {
        viewBox: '0 0 360 220', svg,
        readout: `${L.name}: <b>${L.n} atom${L.n > 1 ? 's' : ''} per cell, ${fmt(L.pf * 100, 1)}% of the space filled</b> · ${L.ex[0]}: cell ${fmt(L.ex[2], 3)} Å, density ${fmt(xt.rho(L), 2)} g/cm³`,
        tex: `\\begin{gathered}\\rho = \\frac{n\\,M}{N_A\\,a^3}\\\\ = \\frac{${L.n}\\times ${fmt(L.ex[1], 2)}}{6.022\\times 10^{23}\\,(${fmt(L.ex[2], 3)}\\times 10^{-8})^3}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, turn: clamp(Math.round(((x - 40) / 280) * 90), 0, 90) }),
    checks: [
      ['face-centred packing fills 74.0% of space, the most possible for equal spheres', LAT.fcc.pf, 0.7405, 1e-4],
      ['body-centred fills 68.0%', LAT.bcc.pf, 0.6802, 1e-4],
      ['iron from its cell: 7.87 g/cm³ (measured 7.87)', xt.rho(LAT.bcc), 7.874, 0.005],
      ['copper from its cell: 8.93 g/cm³ (measured 8.96)', xt.rho(LAT.fcc), 8.935, 0.005],
      ['polonium from its cell: 9.16 g/cm³ (measured 9.20)', xt.rho(LAT.sc), 9.16, 0.01]
    ]
  };

  /* ---------- X-ray diffraction: Bragg peaks from a cubic metal with copper K-alpha X-rays. ---------- */
  const XMET = { cu: { name: 'copper', a: 3.6149, t: 'fcc' }, al: { name: 'aluminium', a: 4.0495, t: 'fcc' }, fe: { name: 'iron', a: 2.8665, t: 'bcc' } };
  const XLAM = 1.5406;
  const xr = {
    peaks(m) {
      const M = XMET[m], out = [], seen = {};
      for (let h = 0; h <= 4; h++) for (let k = 0; k <= h; k++) for (let l = 0; l <= k; l++) {
        const q = h * h + k * k + l * l; if (!q || seen[q]) continue;
        const ok = M.t === 'fcc' ? (h % 2 === k % 2 && k % 2 === l % 2) : (h + k + l) % 2 === 0; if (!ok) continue;
        const d = M.a / Math.sqrt(q), sn = XLAM / (2 * d); if (sn >= 1) continue;
        const th = Math.asin(sn), tt = (2 * th) / DEG; if (tt > 100) continue;
        const mult = [h, k, l].every(v => v) ? (h === k && k === l ? 8 : h === k || k === l ? 24 : 48) : [h, k, l].filter(v => v).length === 1 ? 6 : (h === k ? 12 : 24);
        const I = (mult * (1 + Math.cos(2 * th) ** 2)) / (Math.sin(th) ** 2 * Math.cos(th)) * Math.exp(-2 * (sn / XLAM) ** 2 * 1.2);
        seen[q] = 1; out.push({ hkl: `${h}${k}${l}`, d, tt, I });
      }
      const mx = Math.max(...out.map(p => p.I)); out.forEach(p => (p.I /= mx)); return out.sort((p, q) => p.tt - q.tt);
    },
    I: (pk, x) => pk.reduce((t, p) => t + p.I * Math.exp(-(((x - p.tt) / 0.35) ** 2)), 0)
  };
  MODELS['xrd'] = {
    init: cfg => ({ met: cfg.met ?? 'cu', tt: cfg.tt ?? 43.3 }),
    controls: () => [
      { key: 'met', label: 'Metal', choices: [['cu', 'Copper'], ['al', 'Aluminium'], ['fe', 'Iron']] },
      { key: 'tt', label: 'Detector angle 2θ', min: 20, max: 100, step: 0.05, d: 2, unit: '°' }],
    scene(cfg, s) {
      const pk = xr.peaks(s.met), near = pk.slice().sort((p, q) => Math.abs(p.tt - s.tt) - Math.abs(q.tt - s.tt))[0], on = Math.abs(near.tt - s.tt) < 0.6;
      const d = XLAM / (2 * Math.sin((s.tt / 2) * DEG));
      return {
        x: [19, 101], y: [0, 1.25], xticks: [[20, '20'], [40, '40'], [60, '60'], [80, '80'], [100, '100°']], yticks: [],
        curves: [{ f: x => xr.I(pk, x), cls: 'main', from: 20, to: 100 }],
        lines: [{ x1: s.tt, y1: 0, x2: s.tt, y2: 1.25, cls: 'tool' }],
        dots: [{ x: s.tt, y: xr.I(pk, s.tt), cls: 'handle' }],
        readout: `2θ = ${fmt(s.tt, 2)}° · <b>${on ? `(${near.hkl}) planes, ${fmt(near.d, 3)} Å apart` : 'no planes reflect here'}</b>`,
        tex: `\\begin{gathered}\\lambda = 2d\\sin\\theta\\\\ d_{hkl} = \\frac{a}{\\sqrt{h^2 + k^2 + l^2}}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, tt: clamp(Math.round(x * 20) / 20, 20, 100) }),
    checks: [
      ['copper\'s first peak, (111), at 43.3°', xr.peaks('cu')[0].tt, 43.30, 0.02],
      ['then (200) at 50.4°', xr.peaks('cu')[1].tt, 50.45, 0.02],
      ['iron\'s first peak, (110), at 44.7°', xr.peaks('fe')[0].tt, 44.67, 0.02],
      ['aluminium\'s (111) at 38.5°', xr.peaks('al')[0].tt, 38.47, 0.02],
      ['face-centred cubic skips (100) and (110): copper\'s peaks run 111, 200, 220, 311, 222', xr.peaks('cu').slice(0, 5).map(p => p.hkl).join(' ') === '111 200 220 311 222' ? 1 : 0, 1, 0]
    ]
  };

  /* ---------- Stress and strain: stretch a bar until it breaks. ---------- */
  const MAT = {
    steel: { name: 'mild steel', E: 200, y: 250, u: 400, eu: 0.18, ef: 0.25 },
    al: { name: 'aluminium alloy 6061-T6', E: 69, y: 276, u: 310, eu: 0.08, ef: 0.12 },
    cu: { name: 'annealed copper', E: 117, y: 70, u: 220, eu: 0.35, ef: 0.45 }
  };
  const ss = {
    sig(m, e) { // stress in MPa at strain e (a fraction)
      const M = MAT[m], ey = M.y / (M.E * 1000);
      if (e <= ey) return M.E * 1000 * e;
      if (e <= M.eu) { const c = (M.eu - ey) / 3; return M.y + ((M.u - M.y) * (1 - Math.exp(-(e - ey) / c))) / (1 - Math.exp(-3)); }
      if (e <= M.ef) return M.u - 0.25 * M.u * ((e - M.eu) / (M.ef - M.eu)) ** 2;
      return 0;
    },
    tough: m => simpson(e => ss.sig(m, e), 0, MAT[m].ef, 4000) // MJ per cubic metre
  };
  MODELS['stress-strain'] = {
    init: cfg => ({ mat: cfg.mat ?? 'steel', view: cfg.view ?? 'all', e: cfg.e ?? 10 }),
    controls: () => [
      { key: 'mat', label: 'Material', choices: [['steel', 'Steel'], ['al', 'Aluminium'], ['cu', 'Copper']] },
      { key: 'view', label: 'Show', choices: [['all', 'To breaking'], ['start', 'First 0.5%']] },
      { key: 'e', label: 'Stretch', min: 0, max: 50, step: 0.05, d: 2, unit: '%' }],
    scene(cfg, s) {
      const M = MAT[s.mat], zoom = s.view === 'start', xm = zoom ? 0.5 : 50, e = Math.min(s.e, xm), sg = ss.sig(s.mat, e / 100), broke = e / 100 > M.ef;
      const stage = broke ? 'broken' : e / 100 <= M.y / (M.E * 1000) ? 'springs back when let go' : e / 100 <= M.eu ? 'stretched for good, and harder now' : 'necking: thinning at one spot';
      return {
        x: [-xm * 0.02, xm * 1.02], y: [-15, 450], xticks: zoom ? [[0.1, '0.1'], [0.25, '0.25'], [0.5, '0.5%']] : [[10, '10'], [25, '25'], [50, '50%']], yticks: [[100, '100'], [200, '200'], [400, '400']],
        curves: Object.keys(MAT).filter(k => k !== s.mat).map(k => ({ f: x => ss.sig(k, x / 100), cls: 'ghost', from: 0, to: Math.min(xm, MAT[k].ef * 100) })).concat([{ f: x => ss.sig(s.mat, x / 100), cls: 'main', from: 0, to: Math.min(xm, M.ef * 100) }]),
        dots: [{ x: e, y: broke ? 0 : sg, cls: 'handle' }],
        area: broke || zoom ? undefined : { f: x => ss.sig(s.mat, x / 100), a: 0, b: e },
        readout: `${M.name} at ${fmt(e, 2)}%: <b>${broke ? 'broken' : fmt(sg, 0) + ' MPa'}</b>, ${stage} · yields at ${M.y}, strongest ${M.u} MPa`,
        tex: `\\int_0^{\\varepsilon_f}\\sigma\\,d\\varepsilon = ${fmt(ss.tough(s.mat), 0)}\\ \\text{MJ/m}^3`
      };
    },
    drag: (cfg, s, x) => ({ ...s, e: clamp(Math.round(x * (s.view === 'start' ? 2000 : 20)) / (s.view === 'start' ? 2000 : 20), 0, 50) }),
    checks: [
      ['steel yields at a stretch of only 0.125%', MAT.steel.y / (MAT.steel.E * 1000), 0.00125, 1e-9],
      ['the curve is continuous at the yield point', ss.sig('steel', 0.00125 + 1e-9) - ss.sig('steel', 0.00125), 0, 1e-3],
      ['it reaches its strongest, 400 MPa, at 18%', ss.sig('steel', 0.18), 400, 1e-6],
      ['copper stores more energy before breaking than the stronger aluminium alloy', ss.tough('cu') > ss.tough('al') ? 1 : 0, 1, 0],
      ['a 1 m steel bar 1 cm² in section stretches 0.5 mm under 1 tonne', (9.81e3 / 1e-4) / 200e9 * 1000, 0.49, 0.005]
    ]
  };

  /* ---------- Grain size and strength: Hall-Petch for mild steel. ---------- */
  const HPT = { s0: 70, k: 0.74 }; // MPa, MPa m^(1/2)
  const hp = { sy: d => HPT.s0 + HPT.k / Math.sqrt(d * 1e-6) };
  MODELS['hall-petch'] = {
    init: cfg => ({ d: cfg.d ?? 20 }),
    controls: () => [{ key: 'd', label: 'Grain size', min: 1, max: 200, step: 0.5, d: 1, unit: 'µm', scale: 'log' }],
    scene(cfg, s) {
      const x = 1 / Math.sqrt(s.d), y = hp.sy(s.d);
      return {
        x: [0, 1.05], y: [0, 900], xticks: [[0.1, '100 µm'], [1 / Math.sqrt(10), '10'], [0.5, '4'], [1, '1 µm']], yticks: [[200, '200'], [400, '400'], [800, '800']],
        curves: [{ f: q => HPT.s0 + HPT.k * 1000 * q, cls: 'main', from: 1 / Math.sqrt(200), to: 1 }],
        lines: [{ x1: 0, y1: HPT.s0, x2: 1.05, y2: HPT.s0, cls: 'ghost' }],
        dots: [{ x: 0, y: HPT.s0, cls: 'fixed' }, { x, y, cls: 'handle' }],
        readout: `Grains ${fmt(s.d, 1)} µm across: <b>yields at ${fmt(y, 0)} MPa</b> · with no grain boundaries: about ${HPT.s0} MPa`,
        tex: `\\begin{gathered}\\sigma_y = ${HPT.s0} + \\frac{0.74}{\\sqrt{${fmt(s.d, 1)}\\times 10^{-6}}}\\\\ = ${fmt(y, 0)}\\ \\text{MPa}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, d: clamp(Math.round(1 / Math.max(x, 0.07) ** 2 * 2) / 2, 1, 200) }),
    checks: [
      ['10 µm grains: 304 MPa', hp.sy(10), 304, 1],
      ['refining grains from 100 to 10 µm doubles the yield strength', hp.sy(10) / hp.sy(100), 2.1, 0.02],
      ['iron\'s ideal shear strength, G over 2π with G = 82 GPa, is 13 GPa', 82 / (2 * PI), 13.05, 0.01]
    ]
  };

  /* ---------- Semiconductors: carriers across the band gap against temperature. ---------- */
  const SEMI = { si: { name: 'silicon', Eg: 1.12, Nc: 2.8e19, Nv: 1.04e19 }, ge: { name: 'germanium', Eg: 0.66, Nc: 1.04e19, Nv: 6.0e18 }, gaas: { name: 'gallium arsenide', Eg: 1.42, Nc: 4.7e17, Nv: 9.0e18 } };
  const sc = { ni: (m, T) => { const p = SEMI[m], f = (T / 300) ** 1.5; return Math.sqrt(p.Nc * f * p.Nv * f) * Math.exp(-p.Eg / (2 * KBEV * T)); }, lam: m => 1239.84 / SEMI[m].Eg };
  MODELS['band-gap'] = {
    init: cfg => ({ m: cfg.m ?? 'si', T: cfg.T ?? 300 }),
    controls: () => [
      { key: 'm', label: 'Crystal', choices: [['si', 'Silicon'], ['ge', 'Germanium'], ['gaas', 'GaAs']] },
      { key: 'T', label: 'Temperature', min: 200, max: 600, step: 5, d: 0, unit: 'K' }],
    scene(cfg, s) {
      const n = sc.ni(s.m, s.T), L = Math.log10(n), e = Math.floor(L);
      return {
        x: [190, 610], y: [-1, 19], xticks: [[200, '200'], [300, '300'], [400, '400'], [600, '600 K']], yticks: [[5, '10⁵'], [10, '10¹⁰'], [15, '10¹⁵']],
        curves: Object.keys(SEMI).filter(k => k !== s.m).map(k => ({ f: T => Math.log10(sc.ni(k, T)), cls: 'ghost', from: 200, to: 600 })).concat([{ f: T => Math.log10(sc.ni(s.m, T)), cls: 'main', from: 200, to: 600 }]),
        lines: [{ x1: 190, y1: 16, x2: 610, y2: 16, cls: 'ghost' }],
        dots: [{ x: s.T, y: L, cls: 'handle' }],
        readout: `Gap ${SEMI[s.m].Eg} eV: <b>${fmt(n / 10 ** e, 1)} × 10<sup>${e}</sup> per cm³</b> at ${fmt(s.T, 0)} K · absorbs light below ${fmt(sc.lam(s.m), 0)} nm`,
        tex: `\\begin{gathered}n_i = \\sqrt{N_c N_v}\\;e^{-E_g/2k_BT}\\\\ = ${fmt(n / 10 ** e, 1)}\\times 10^{${e}}\\ \\text{cm}^{-3}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, T: clamp(Math.round(x / 5) * 5, 200, 600) }),
    checks: [
      ['silicon at 300 K: about 10¹⁰ free electrons per cm³ (measured 1.0 × 10¹⁰)', Math.log10(sc.ni('si', 300)), 9.83, 0.02],
      ['germanium: about 2.3 × 10¹³ (measured 2.4 × 10¹³)', Math.log10(sc.ni('ge', 300)), 13.35, 0.02],
      ['gallium arsenide: about 2.4 × 10⁶ (measured 2.1 × 10⁶)', Math.log10(sc.ni('gaas', 300)), 6.39, 0.02],
      ['warming silicon from 300 to 350 K multiplies them by about 28', sc.ni('si', 350) / sc.ni('si', 300), 27.8, 0.5],
      ['silicon absorbs light shorter than 1107 nm', sc.lam('si'), 1107, 1]
    ]
  };

  /* ---------- Rubber: elasticity from entropy. Ideal network stress against stretch. ---------- */
  const RB = { G300: 0.5 }; // MPa at 300 K
  const rb = { G: T => (RB.G300 * T) / 300, s: (T, l) => rb.G(T) * (l - 1 / (l * l)) };
  MODELS['rubber'] = {
    init: cfg => ({ l: cfg.l ?? 2, T: cfg.T ?? 300 }),
    controls: () => [
      { key: 'l', label: 'Stretch ratio', min: 1, max: 4, step: 0.05, d: 2, unit: '×' },
      { key: 'T', label: 'Temperature', min: 250, max: 370, step: 5, d: 0, unit: 'K' }],
    scene(cfg, s) {
      const sg = rb.s(s.T, s.l);
      return {
        x: [0.9, 4.1], y: [-0.08, 2.5], xticks: [[1, '1×'], [2, '2×'], [3, '3×'], [4, '4×']], yticks: [[1, '1'], [2, '2']],
        curves: [{ f: l => rb.s(300, l), cls: 'ghost', from: 1, to: 4 }, { f: l => rb.s(s.T, l), cls: 'main', from: 1, to: 4 }],
        dots: [{ x: s.l, y: sg, cls: 'handle' }],
        readout: `<b>${fmt(sg, 3)} MPa</b> at ${fmt(s.l, 2)}× and ${fmt(s.T, 0)} K`,
        tex: `\\begin{gathered}\\sigma = nk_BT\\left(\\lambda - \\frac{1}{\\lambda^2}\\right)\\\\ = ${fmt(rb.G(s.T), 3)}\\times ${fmt(s.l - 1 / (s.l * s.l), 3)} = ${fmt(sg, 3)}\\ \\text{MPa}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, l: clamp(Math.round(x * 20) / 20, 1, 4) }),
    checks: [
      ['doubling the length of rubber with G = 0.5 MPa takes 0.875 MPa', rb.s(300, 2), 0.875, 1e-9],
      ['warming from 300 to 360 K raises the pull by a fifth', rb.s(360, 2) / rb.s(300, 2), 1.2, 1e-9],
      ['a shear modulus of 0.5 MPa at 300 K means 1.2 × 10²⁶ chain pieces per cubic metre', (0.5e6 / (1.380649e-23 * 300)) / 1e26, 1.207, 0.002]
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
