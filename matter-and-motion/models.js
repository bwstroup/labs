/* Matter and Motion's own models (P1 Mechanics). Loaded through settings.json "scripts".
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
})(typeof window !== 'undefined' ? window : globalThis);
