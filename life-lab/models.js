/* Life Lab's own models (B3 Cell biology). Loaded through settings.json "scripts".
   Each model: init, controls, scene, drag and checks [what, got, want, tolerance],
   which node tools/check_numbers.js runs before publishing. */
(function (root) {
  const { MODELS, fmt } = root.MMModels;
  const PI = Math.PI;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const st = (c, w = 2.5) => `style="fill:none;stroke:var(${c});stroke-width:${w};stroke-linecap:round;stroke-linejoin:round"`;
  const fill = (c, o = 1) => `style="fill:var(${c});fill-opacity:${o}"`;
  const txt = (x, y, s, o = '', size = 14) => `<text x="${x}" y="${y}" style="fill:var(--ink-2);font-size:${size}px" ${o}>${s}</text>`;
  const arrow = (x1, y1, x2, y2, c, w = 2.5) => {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 8, p1 = [x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45)], p2 = [x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)];
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${st(c, w)}/><path d="M${p1}L${x2},${y2}L${p2}" ${st(c, w)}/>`;
  };
  const mulberry = seed => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const big = n => n < 1e6 ? Math.round(n).toLocaleString('en-US') : `${fmt(n / 10 ** Math.floor(Math.log10(n)), 1)} × 10${String(Math.floor(Math.log10(n))).split('').map(c => SUP[c]).join('')}`;

  /* ---------- Membranes: sodium across the membrane of a nerve cell at 37 °C, inside at −70 mV. ---------- */
  const R = 8.314462618e-3, T37 = 310.15, F = 96.48533212, VM = -0.070; // kJ/(mol K), K, kJ/(mol V), V
  const na = {
    RT: R * T37,
    dGin: (cin, cout, z = 1, v = VM) => R * T37 * Math.log(cin / cout) + z * F * v, // kJ/mol to move one mole in
    pump: (cin, cout) => 3 * -na.dGin(cin, cout) + 2 * na.dGin(140, 4), // 3 Na out, 2 K in (K inside 140 mM, outside 4 mM)
    nernst: (cin, cout) => ((R * T37) / F) * Math.log(cout / cin) * 1000 // mV
  };
  MODELS['sodium'] = {
    init: cfg => ({ route: cfg.route ?? 'channel', co: cfg.co ?? 145, ci: cfg.ci ?? 12 }),
    controls: () => [
      { key: 'route', label: 'Way across', choices: [['channel', 'open channel'], ['pump', 'sodium-potassium pump']] },
      { key: 'co', label: 'Sodium outside', min: 50, max: 150, step: 1, d: 0, unit: 'mM' },
      { key: 'ci', label: 'Sodium inside', min: 5, max: 50, step: 1, d: 0, unit: 'mM' }],
    scene(cfg, s) {
      const r = mulberry(7), dots = (n, y0, y1) => { let o = ''; for (let i = 0; i < n; i++) o += `<circle cx="${(12 + r() * 336).toFixed(1)}" cy="${(y0 + r() * (y1 - y0)).toFixed(1)}" r="3.2" ${fill('--a2', 0.75)}/>`; return o; };
      const pump = s.route === 'pump', g = na.dGin(s.ci, s.co), cost = na.pump(s.ci, s.co);
      let svg = `<rect x="0" y="0" width="360" height="92" ${fill('--a1', 0.06)}/>` + dots(Math.round(s.co / 5), 30, 84) + dots(Math.round(s.ci / 5), 134, 210);
      svg += `<rect x="0" y="94" width="360" height="36" ${fill('--a1', 0.35)}/>`;
      svg += `<rect x="104" y="88" width="12" height="48" rx="5" ${fill('--ink-2', pump ? 0.3 : 0.8)}/><rect x="124" y="88" width="12" height="48" rx="5" ${fill('--ink-2', pump ? 0.3 : 0.8)}/>`;
      svg += `<rect x="228" y="84" width="56" height="56" rx="14" ${fill('--a2', pump ? 0.7 : 0.25)}/>`;
      svg += pump ? arrow(244, 150, 244, 66, '--a2') + arrow(256, 150, 256, 66, '--a2') + arrow(268, 150, 268, 66, '--a2') + arrow(300, 66, 300, 150, '--ink-2', 2) + arrow(312, 66, 312, 150, '--ink-2', 2) +
        `<circle cx="256" cy="176" r="15" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><text x="256" y="181" text-anchor="middle" style="fill:var(--ink);font-size:11px;font-weight:700">ATP</text>` + txt(320, 112, 'K⁺', '', 13)
        : arrow(120, 60, 120, 168, '--a1', 3.5);
      svg += txt(8, 20, 'outside', '', 12) + txt(8, 214, 'inside, −70 mV', '', 12);
      return {
        viewBox: '0 0 360 220', svg,
        readout: pump ? `Pump: 3 sodium out and 2 potassium in for each ATP, <b>${fmt(cost, 1)} kJ per mole</b> of ATP; one ATP gives about 50` :
          `Sodium <b>flows in</b>, down its gradient: <b>${fmt(-g, 1)} kJ</b> released per mole, no ATP needed`,
        tex: `\\begin{gathered}\\Delta G = 2.58\\ln\\frac{${fmt(s.ci, 0)}}{${fmt(s.co, 0)}} - 6.75\\\\ = ${fmt(g, 1)}\\ \\text{kJ/mol}\\end{gathered}`
      };
    },
    drag: (cfg, s, x, y) => (y < 92 ? { ...s, co: clamp(Math.round(50 + (x / 360) * 100), 50, 150) } : y > 130 ? { ...s, ci: clamp(Math.round(5 + (x / 360) * 45), 5, 50) } : s),
    checks: [
      ['RT at body temperature is 2.58 kJ/mol', na.RT, 2.5787, 1e-4],
      ['equal concentrations and no voltage: no push either way', na.dGin(20, 20, 1, 0), 0, 1e-12],
      ['sodium entering a nerve cell (145 out, 12 in, −70 mV) releases 13.2 kJ/mol', na.dGin(12, 145), -13.18, 0.01],
      ['one pump cycle (3 sodium out, 2 potassium in) needs 44.4 kJ/mol', na.pump(12, 145), 44.4, 0.1],
      ['which one ATP (about 50 kJ/mol in a cell) can pay for', na.pump(12, 145) < 50 ? 1 : 0, 1, 0],
      ['sodium\'s equilibrium potential is +67 mV', na.nernst(12, 145), 66.6, 0.1]
    ]
  };

  /* ---------- The cell cycle: a typical human cell in culture, 24 hours. DNA content in C, one genome's worth. ---------- */
  const cc = {
    P: [['G1', 0, 11, 'grows and checks it is ready'], ['S', 11, 19, 'copies its DNA'], ['G2', 19, 23, 'grows more and checks the copies'], ['M', 23, 24, 'divides: mitosis, then the split']],
    phase: t => cc.P.find(([, a, b]) => t >= a && t < b) || cc.P[3],
    dna: t => (t < 11 ? 2 : t < 19 ? 2 + (2 * (t - 11)) / 8 : t < 24 ? 4 : 2)
  };
  MODELS['cell-cycle'] = {
    init: cfg => ({ t: cfg.t ?? 6 }),
    controls: () => [{ key: 't', label: 'Hours since the last division', min: 0, max: 23.9, step: 0.1, d: 1, unit: 'h' }],
    scene(cfg, s) {
      const cx = 96, cy = 112, r = 80, pt = (h, rr) => [cx + rr * Math.sin((2 * PI * h) / 24), cy - rr * Math.cos((2 * PI * h) / 24)];
      const [nm, , , what] = cc.phase(s.t);
      let svg = '';
      cc.P.forEach(([n, a, b], i) => {
        const [x0, y0] = pt(a, r), [x1, y1] = pt(b, r), on = n === nm;
        svg += `<path d="M${cx},${cy}L${x0.toFixed(1)},${y0.toFixed(1)}A${r},${r} 0 ${b - a > 12 ? 1 : 0} 1 ${x1.toFixed(1)},${y1.toFixed(1)}Z" style="fill:var(${i % 2 ? '--a2' : '--a1'});fill-opacity:${on ? 0.6 : 0.2};stroke:var(--card);stroke-width:2"/>`;
        const [lx, ly] = pt((a + b) / 2, r * 0.7);
        svg += `<text x="${lx.toFixed(1)}" y="${(ly + 5).toFixed(1)}" text-anchor="middle" style="fill:var(--ink);font-size:14px;font-weight:700">${n}</text>`;
      });
      const [hx, hy] = pt(s.t, r + 6);
      svg += `<line x1="${cx}" y1="${cy}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" ${st('--ink', 3)}/><circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="8" style="fill:var(--a1);stroke:var(--card);stroke-width:2.5"/>`;
      // DNA content against time
      const X = h => 206 + h * 6, Y = c => 186 - (c - 1) * 40;
      let d = ''; for (let i = 0; i <= 240; i++) { const h = i / 10; d += (i ? 'L' : 'M') + X(h).toFixed(1) + ',' + Y(h >= 24 ? 2 : cc.dna(h)).toFixed(1); }
      svg += `<line x1="206" y1="190" x2="352" y2="190" ${st('--rule', 1.5)}/><line x1="206" y1="40" x2="206" y2="190" ${st('--rule', 1.5)}/>` +
        `<path d="${d}" ${st('--ink', 2.5)}/><circle cx="${X(s.t).toFixed(1)}" cy="${Y(cc.dna(s.t)).toFixed(1)}" r="6" ${fill('--a2')}/>` +
        txt(200, Y(2) + 5, '2C', 'text-anchor="end"', 12) + txt(200, Y(4) + 5, '4C', 'text-anchor="end"', 12) + txt(206, 208, '0', 'text-anchor="middle"', 12) + txt(350, 208, '24 h', 'text-anchor="end"', 12) + txt(212, 30, 'DNA in the cell', '', 12);
      return {
        viewBox: '0 0 360 220', svg,
        readout: `${fmt(s.t, 1)} h: <b>${nm}</b>, the cell ${what} · DNA <b>${fmt(cc.dna(s.t), 2)}C</b>`,
        tex: `\\begin{gathered}\\underbrace{11}_{G_1} + \\underbrace{8}_{S} + \\underbrace{4}_{G_2} + \\underbrace{1}_{M} = 24\\ \\text{h}\\\\ \\text{DNA} = ${fmt(cc.dna(s.t), 2)}\\,C\\end{gathered}`
      };
    },
    drag(cfg, s, x, y) { if (x > 196) return { ...s, t: clamp(Math.round(((x - 206) / 6) * 10) / 10, 0, 23.9) }; let a = Math.atan2(x - 96, 112 - y); if (a < 0) a += 2 * PI; return { ...s, t: clamp(Math.round(((a / (2 * PI)) * 24) * 10) / 10, 0, 23.9) }; },
    checks: [
      ['the four phases add up to 24 hours', cc.P.reduce((a, [, x, y]) => a + y - x, 0), 24, 0],
      ['DNA stays at 2C through G1', cc.dna(10.9), 2, 0],
      ['DNA is copied only in S: 3C halfway through', cc.dna(15), 3, 1e-12],
      ['and 4C from the end of S until division', cc.dna(19) + cc.dna(23.5), 8, 0],
      ['each daughter cell starts again at 2C', cc.dna(24), 2, 0]
    ]
  };

  /* ---------- Signaling: a cascade where each active molecule switches on g of the next. ---------- */
  const cas = { out: (g, k) => g ** k, names: ['receptor', 'G protein', 'enzyme', 'messenger', 'kinase', 'target'] };
  MODELS['cascade'] = {
    init: cfg => ({ k: String(cfg.k ?? 3), g: cfg.g ?? 10 }),
    controls: () => [
      { key: 'k', label: 'Steps that amplify', choices: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']] },
      { key: 'g', label: 'Molecules each one switches on', min: 1, max: 20, step: 1, d: 0 }],
    scene(cfg, s) {
      const k = +s.k, rows = k + 1, top = Math.max(1, Math.log10(cas.out(s.g, k)));
      let svg = '';
      for (let i = 0; i < rows; i++) {
        const n = cas.out(s.g, i), y = 18 + i * (190 / rows), h = Math.min(26, 190 / rows - 8), w = 20 + (Math.log10(n) / Math.max(top, 1)) * 150;
        svg += `<text x="104" y="${(y + h / 2 + 5).toFixed(1)}" text-anchor="end" style="fill:var(--ink-2);font-size:13px">${i === 0 ? 'signal' : i === rows - 1 && k > 1 ? 'output' : 'step ' + i}</text>` +
          `<rect x="112" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="3" ${fill(i === rows - 1 ? '--a2' : '--a1', i === rows - 1 ? 0.7 : 0.35)}/>` +
          `<text x="${(118 + w).toFixed(1)}" y="${(y + h / 2 + 5).toFixed(1)}" style="fill:var(--ink);font-size:13px;font-weight:700">${big(n)}</text>`;
      }
      const N = cas.out(s.g, k);
      return {
        viewBox: '0 0 360 220', svg,
        readout: `One signal molecule ends as <b>${big(N)}</b> active molecules after ${k} step${k > 1 ? 's' : ''}`,
        tex: `N = g^{k} = ${fmt(s.g, 0)}^{${k}} = ${N < 1e6 ? Math.round(N) : `${fmt(N / 10 ** Math.floor(Math.log10(N)), 1)}\\times10^{${Math.floor(Math.log10(N))}}`}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, g: clamp(Math.round(1 + ((x - 112) / 220) * 19), 1, 20) }),
    checks: [
      ['3 steps that each switch on 10 give 1000', cas.out(10, 3), 1000, 0],
      ['one step gives just the number switched on', cas.out(7, 1), 7, 0],
      ['5 steps of 2 give 32', cas.out(2, 5), 32, 0],
      ['twice the gain at each of 3 steps gives 8 times the output', cas.out(20, 3) / cas.out(10, 3), 8, 1e-12]
    ]
  };

  /* ---------- Diffusion and cell size: a sphere of radius r; how long a molecule takes to cross it. ---------- */
  const DIF = { oxygen: [2100, 'oxygen in water'], glucose: [670, 'glucose in water'], protein: [27, 'a small protein (GFP) in cytoplasm'] };
  const dz = { sav: r => 3 / r, t1: (r, D) => (r * r) / (2 * D), t3: (r, D) => (r * r) / (6 * D) };
  const time = t => (t < 1 ? `${fmt(t * 1000, t < 0.01 ? 2 : t < 0.1 ? 1 : 0)} ms` : t < 120 ? `${fmt(t, t < 10 ? 2 : 0)} s` : `${fmt(t / 60, 1)} min`);
  MODELS['diffusion-size'] = {
    init: cfg => ({ r: cfg.r ?? 10, m: cfg.m ?? 'glucose' }),
    controls: () => [
      { key: 'm', label: 'Molecule', choices: [['oxygen', 'oxygen'], ['glucose', 'glucose'], ['protein', 'a protein']] },
      { key: 'r', label: 'Cell radius', min: 1, max: 100, step: 0.5, d: 1, unit: 'µm', scale: 'log' }],
    scene(cfg, s) {
      const D = DIF[s.m][0], t = dz.t1(s.r, D);
      // left: the cell to scale (1 µm = 0.85 px), with a 10 µm bar
      let svg = `<circle cx="96" cy="104" r="${(s.r * 0.85).toFixed(2)}" style="fill:var(--a1);fill-opacity:.18;stroke:var(--ink);stroke-width:2"/>` +
        `<line x1="56" y1="204" x2="${56 + 8.5}" y2="204" ${st('--ink', 3)}/>` + txt(70, 208, '10 µm', '', 12);
      // right: time against radius, both on powers of ten
      const X = r => 200 + (Math.log10(r) / 2) * 150, Y = tt => 190 - ((Math.log10(tt) + 4) / 7) * 170;
      svg += `<line x1="200" y1="190" x2="352" y2="190" ${st('--rule', 1.5)}/><line x1="200" y1="20" x2="200" y2="190" ${st('--rule', 1.5)}/>`;
      for (const [m, [d]] of Object.entries(DIF)) svg += `<path d="M${X(1)},${Y(dz.t1(1, d)).toFixed(1)}L${X(100)},${Y(dz.t1(100, d)).toFixed(1)}" ${st(m === s.m ? '--ink' : '--rule', 2.5)}/>`;
      svg += `<circle cx="${X(s.r).toFixed(1)}" cy="${Y(t).toFixed(1)}" r="7" style="fill:var(--a2);stroke:var(--card);stroke-width:2"/>`;
      for (const [r, l] of [[1, '1'], [10, '10'], [100, '100 µm']]) svg += txt(X(r), 206, l, `text-anchor="${r === 100 ? 'end' : 'middle'}"`, 12);
      for (const [tt, l] of [[1e-3, '1 ms'], [1, '1 s'], [1e3, '1000 s']]) svg += txt(196, Y(tt) + 4, l, 'text-anchor="end"', 11);
      return {
        viewBox: '0 0 360 220', svg,
        readout: `Radius ${fmt(s.r, 1)} µm: surface to volume <b>${fmt(dz.sav(s.r), 2)} per µm</b> · ${DIF[s.m][1]} crosses in <b>${time(t)}</b>`,
        tex: `\\begin{gathered}\\frac{A}{V} = \\frac{4\\pi r^2}{\\tfrac43\\pi r^3} = \\frac{3}{r} = ${fmt(dz.sav(s.r), 2)}\\ \\mu\\text{m}^{-1}\\\\ t \\approx \\frac{r^2}{2D} = \\frac{${fmt(s.r, 1)}^2}{2 \\times ${D}} = ${fmt(t, t < 1 ? 4 : 1)}\\ \\text{s}\\end{gathered}`
      };
    },
    drag(cfg, s, x) { return x < 196 ? s : { ...s, r: clamp(Math.round(10 ** (((x - 200) / 150) * 2) * 2) / 2, 1, 100) }; },
    checks: [
      ['at r = 10 µm, surface to volume is 0.3 per µm', dz.sav(10), 0.3, 1e-12],
      ['with D = 1000 µm²/s, crossing 10 µm takes 0.05 s (one dimension)', dz.t1(10, 1000), 0.05, 1e-12],
      ['in three dimensions, a third of that: 0.017 s', dz.t3(10, 1000), 0.01667, 1e-5],
      ['oxygen crosses a 10 µm cell in 24 ms', dz.t1(10, 2100) * 1000, 23.8, 0.1],
      ['ten times the radius takes a hundred times as long', dz.t1(100, 670) / dz.t1(10, 670), 100, 1e-9],
      ['a protein crossing a 100 µm cell takes about 3 minutes', dz.t1(100, 27) / 60, 3.09, 0.01]
    ]
  };

  /* ---------- Motor proteins: kinesin steps 8 nm per ATP along a microtubule. ---------- */
  const kn = { VMAX: 800, KM: 60, STEP: 8, v: atp => (800 * atp) / (60 + atp) }; // nm/s, µM, nm
  MODELS['kinesin'] = {
    init: cfg => ({ atp: cfg.atp ?? 1000, t: cfg.t ?? 1 }),
    controls: () => [
      { key: 'atp', label: 'ATP supply', min: 1, max: 2000, step: 1, d: 0, unit: 'µM', scale: 'log' },
      { key: 't', label: 'Time walking', min: 0, max: 2, step: 0.05, d: 2, unit: 's' }],
    scene(cfg, s) {
      const v = kn.v(s.atp), dist = v * s.t, steps = Math.floor(dist / kn.STEP), X = nm => 20 + nm * 0.19, x = X(dist);
      let svg = `<rect x="20" y="150" width="324" height="20" rx="8" style="fill:var(--a1);fill-opacity:.2;stroke:var(--ink);stroke-width:1.5"/>`;
      for (let nm = 0; nm <= 1600; nm += 400) svg += `<line x1="${X(nm)}" y1="174" x2="${X(nm)}" y2="182" ${st('--ink-2', 1.5)}/>` + txt(X(nm), 198, nm ? `${nm / 1000} µm` : '0', 'text-anchor="middle"', 12);
      const lead = steps % 2 ? -1 : 1;
      svg += `<ellipse cx="${x - 7 * lead}" cy="141" rx="9" ry="7" ${fill('--a2', 0.35)}/><ellipse cx="${x + 7 * lead}" cy="141" rx="9" ry="7" ${fill('--a2', 0.85)}/>` +
        `<line x1="${x - 7}" y1="134" x2="${x}" y2="104" ${st('--ink-2', 2)}/><line x1="${x + 7}" y1="134" x2="${x}" y2="104" ${st('--ink-2', 2)}/><line x1="${x}" y1="104" x2="${x}" y2="76" ${st('--ink-2', 2)}/>` +
        `<circle cx="${x}" cy="60" r="16" style="fill:var(--a1);fill-opacity:.35;stroke:var(--ink);stroke-width:1.5"/>` + txt(x, 34, 'cargo', 'text-anchor="middle"', 12) +
        txt(20, 214, 'microtubule track', '', 12);
      return {
        viewBox: '0 0 360 220', svg,
        readout: `<b>${fmt(v, 0)} nm/s</b>, ${fmt(v / kn.STEP, 0)} steps a second · after ${fmt(s.t, 2)} s: <b>${steps} steps, ${fmt(steps * kn.STEP / 1000, 2)} µm</b>, ${steps} ATP used`,
        tex: `\\begin{gathered}v = \\frac{v_{\\max}[\\text{ATP}]}{K_m + [\\text{ATP}]} = \\frac{800 \\times ${fmt(s.atp, 0)}}{60 + ${fmt(s.atp, 0)}}\\\\ = ${fmt(v, 0)}\\ \\text{nm/s}\\end{gathered}`
      };
    },
    drag: (cfg, s, x) => ({ ...s, t: clamp(Math.round(((x - 20) / 0.19 / Math.max(kn.v(s.atp), 1)) * 20) / 20, 0, 2) }),
    checks: [
      ['100 steps of 8 nm carry the cargo 0.8 µm', 100 * kn.STEP / 1000, 0.8, 1e-12],
      ['with plenty of ATP, kinesin walks about 0.8 µm a second', kn.v(1e9) / 1000, 0.8, 1e-6],
      ['that is about 100 steps, and 100 ATP, a second', kn.v(1e9) / kn.STEP, 100, 1e-4],
      ['at ATP equal to Km, half speed', kn.v(kn.KM) / kn.VMAX, 0.5, 1e-12]
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
