/* Life Lab's own models (B3 Cell biology, Stage 1; B11 Evolutionary biology). Loaded through settings.json "scripts".
   Each model: init, controls, scene, drag (optional) and checks [what, got, want, tolerance],
   which node tools/check_numbers.js runs before publishing. Sources for the numbers are in each card's reading. */
(function (root) {
  const { MODELS, fmt } = root.MMModels;
  const PI = Math.PI;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const st = (c, w = 2.5) => `style="fill:none;stroke:var(${c});stroke-width:${w};stroke-linecap:round;stroke-linejoin:round"`;
  const fill = (c, o = 1) => `style="fill:var(${c});fill-opacity:${o}"`;
  const txt = (x, y, s, o = '', c = '--ink-2') => `<text x="${x}" y="${y}" style="fill:var(${c});font-size:16px" ${o}>${s}</text>`;
  const arrow = (x1, y1, x2, y2, c, w = 3) => {
    const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 4) return '';
    const h = 9, p1 = [x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45)], p2 = [x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)];
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${st(c, w)}/><path d="M${p1}L${x2},${y2}L${p2}" ${st(c, w)}/>`;
  };
  /* a whole number with thin groups: 1 000 000 */
  const big = n => (n >= 1e9 ? fmt(n / 1e9, n >= 1e10 ? 0 : 1) + ' billion' : n >= 1e6 ? fmt(n / 1e6, n >= 1e7 ? 0 : 1) + ' million' : Math.round(n).toLocaleString('en-US'));
  /* powers of ten in plain text: 10 to the 8 */
  const pow = n => { const e = Math.round(Math.log10(n)); return e === 0 ? '1' : e === 1 ? '10' : `10<sup>${e}</sup>`; };

  /* ---------- B3 Membranes: a bare bilayer barely lets ions through; protein doors and pumps do the work. ----------
     Bare-bilayer permeability to the nearest power of ten (Alberts 4th ed., Ch. 11, Fig. 11-4), in cm/s.
     Flux J = P (C_out - C_in). 1 mM is 6.02 x 10^5 molecules per cubic micrometre; 1 cm/s is 10^4 µm/s. */
  const MEM = {
    mols: { urea: { name: 'urea', P: 1e-6 }, glucose: { name: 'glucose', P: 1e-7 }, sodium: { name: 'sodium ions', P: 1e-12 } },
    perUm3: mM => mM * 6.022e5,
    flux: (P, cOut, cIn) => P * 1e4 * MEM.perUm3(cOut - cIn) // molecules per µm² per second, inward positive
  };
  MODELS['membrane-transport'] = {
    init: cfg => ({ mol: cfg.mol ?? 'glucose', route: cfg.route ?? 'bilayer', cOut: cfg.cOut ?? 10, cIn: cfg.cIn ?? 2 }),
    controls: () => [
      { key: 'mol', label: 'Molecule', choices: [['urea', 'Urea'], ['glucose', 'Glucose'], ['sodium', 'Sodium']] },
      { key: 'route', label: 'Way across', choices: [['bilayer', 'Bilayer'], ['door', 'Channel'], ['pump', 'Pump']] },
      { key: 'cOut', label: 'Outside', min: 0, max: 20, step: 0.5, d: 1, unit: 'mM' },
      { key: 'cIn', label: 'Inside', min: 0, max: 20, step: 0.5, d: 1, unit: 'mM' }],
    scene(cfg, s) {
      const m = MEM.mols[s.mol], dC = s.cOut - s.cIn, J = MEM.flux(m.P, s.cOut, s.cIn);
      // dots: a fixed scatter, as many as the concentration asks
      const dots = (x0, n, seed) => { let o = '', r = seed; for (let i = 0; i < n; i++) { r = (r * 9301 + 49297) % 233280; const x = x0 + 8 + (r / 233280) * 124; r = (r * 9301 + 49297) % 233280; o += `<circle cx="${x.toFixed(1)}" cy="${(22 + (r / 233280) * 108).toFixed(1)}" r="4" ${fill('--a2')}/>`; } return o; };
      const wall = `<rect x="160" y="12" width="40" height="128" ${fill('--rule', 0.6)}/><line x1="160" y1="12" x2="160" y2="140" ${st('--ink', 2)}/><line x1="200" y1="12" x2="200" y2="140" ${st('--ink', 2)}/>`;
      const door = s.route === 'bilayer' ? '' : `<rect x="166" y="56" width="28" height="40" ${fill(s.route === 'pump' ? '--a2' : '--a1', 0.9)}/>` + (s.route === 'pump' ? txt(180, 81, 'ATP', 'text-anchor="middle" style="fill:var(--card);font-size:13px"') : `<rect x="176" y="56" width="8" height="40" ${fill('--card')}/>`);
      let dir = '', say;
      if (s.route === 'pump') {
        dir = arrow(150, 118, 210, 118, '--a1');
        say = `A pump spends ATP to push ${m.name} one way, <b>even uphill</b>: here into the cell, whatever the gradient.`;
      } else if (Math.abs(dC) < 1e-9) {
        say = `Equal on both sides: molecules still cross, but as many go each way. <b>Net flow 0.</b>`;
      } else {
        const inward = dC > 0;
        dir = inward ? arrow(140, 118, 220, 118, '--a1') : arrow(220, 118, 140, 118, '--a1');
        say = s.route === 'bilayer'
          ? `<b>${Math.abs(J) < 10 ? fmt(Math.abs(J), Math.abs(J) < 0.1 ? 3 : 1) : big(Math.abs(J))} per µm² per second</b>, ${inward ? 'inward' : 'outward'}: downhill.${Math.abs(J) < 1 ? ` One every ${fmt(1 / Math.abs(J), 0)} s.` : ''}`
          : `A channel or carrier lets ${m.name} through far faster, but only downhill: <b>${inward ? 'inward' : 'outward'}</b>.`;
      }
      return {
        viewBox: '0 0 360 172',
        svg: dots(18, Math.round(s.cOut * 1.5), 7) + dots(214, Math.round(s.cIn * 1.5), 3) + wall + door + dir +
          txt(80, 162, 'outside', 'text-anchor="middle"') + txt(282, 162, 'inside the cell', 'text-anchor="middle"'),
        readout: say,
        tex: s.route === 'bilayer' ? `\\begin{gathered}J = P\\,(C_{out} - C_{in})\\\\ P_{\\text{${m.name}}} \\approx 10^{${Math.round(Math.log10(m.P))}}\\ \\text{cm/s}\\end{gathered}` : '',
        eq: s.route === 'bilayer' ? `J = P (C<sub>out</sub> − C<sub>in</sub>), P ≈ 10<sup>${Math.round(Math.log10(m.P))}</sup> cm/s` : ''
      };
    },
    checks: [
      ['equal concentrations give no net flow', MEM.flux(1e-7, 5, 5), 0, 0],
      ['glucose, 10 mM outside and 0 inside: 6022 molecules per µm² per s', MEM.flux(1e-7, 10, 0), 6022, 1e-6],
      ['sodium crosses a bare bilayer 100 000 times slower than glucose', MEM.flux(1e-7, 10, 0) / MEM.flux(1e-12, 10, 0), 1e5, 1e-6],
      ['flow reverses when the gradient does', MEM.flux(1e-6, 2, 10), -MEM.flux(1e-6, 10, 2), 1e-9]
    ]
  };

  /* ---------- B3 Cytoskeleton: three filaments drawn to scale (Alberts 4th ed., Ch. 16). ---------- */
  const FIL = {
    actin: { name: 'Actin filament', d: 7, made: 'two twisted strands of actin', job: 'cell shape at the edge, crawling, muscle (with myosin), pinching a dividing cell in two' },
    inter: { name: 'Intermediate filament', d: 10, made: 'rope-like coiled proteins such as keratin', job: 'strength: they take the strain when a cell is stretched' },
    micro: { name: 'Microtubule', d: 25, made: 'a hollow tube of tubulin, usually 13 strands around', job: 'tracks for motor proteins, and the spindle that pulls chromosomes apart' }
  };
  MODELS['filaments'] = {
    init: cfg => ({ f: cfg.f ?? 'micro' }),
    controls: () => [{ key: 'f', label: 'Filament', choices: [['actin', 'Actin'], ['inter', 'Intermediate'], ['micro', 'Microtubule']] }],
    scene(cfg, s) {
      const k = 5; // 5 drawing units per nm
      const sec = (x, key) => {
        const F = FIL[key], r = (F.d * k) / 2, on = key === s.f, c = on ? '--a1' : '--ink-2';
        let shape;
        if (key === 'micro') { shape = ''; for (let i = 0; i < 13; i++) { const a = (2 * PI * i) / 13; shape += `<circle cx="${(x + (r - 11) * Math.cos(a)).toFixed(1)}" cy="${(100 + (r - 11) * Math.sin(a)).toFixed(1)}" r="10.5" ${fill(c, on ? 0.9 : 0.35)}/>`; } }
        else if (key === 'actin') shape = `<circle cx="${x - 8.5}" cy="100" r="9" ${fill(c, on ? 0.9 : 0.35)}/><circle cx="${x + 8.5}" cy="100" r="9" ${fill(c, on ? 0.9 : 0.35)}/>`;
        else { shape = ''; for (let i = 0; i < 8; i++) { const a = (2 * PI * i) / 8; shape += `<circle cx="${(x + 16 * Math.cos(a)).toFixed(1)}" cy="${(100 + 16 * Math.sin(a)).toFixed(1)}" r="8.5" ${fill(c, on ? 0.9 : 0.35)}/>`; } }
        return shape + `<line x1="${x - r}" y1="${100 + r + 12}" x2="${x + r}" y2="${100 + r + 12}" ${st(c, on ? 2.5 : 1.5)}/>` + txt(x, 100 + r + 32, F.d + ' nm', `text-anchor="middle"`, on ? '--ink' : '--ink-2');
      };
      const F = FIL[s.f];
      return {
        viewBox: '0 0 360 220',
        svg: sec(48, 'actin') + sec(132, 'inter') + sec(262, 'micro') + txt(180, 20, 'Cross-sections, drawn to the same scale', 'text-anchor="middle"'),
        readout: `<b>${F.name}: about ${F.d} nm across.</b> Made of ${F.made}. Job: ${F.job}.`,
        eq: `A microtubule is ${fmt(FIL.micro.d / FIL[s.f].d, 1)} times as wide as ${s.f === 'micro' ? 'itself' : 'this'}. A hair is about 80 000 nm wide.`
      };
    },
    checks: [
      ['widths run actin < intermediate < microtubule', FIL.actin.d < FIL.inter.d && FIL.inter.d < FIL.micro.d ? 1 : 0, 1, 0],
      ['a microtubule is about 3.6 actin filaments wide', FIL.micro.d / FIL.actin.d, 3.57, 0.01]
    ]
  };

  /* ---------- B3 Cell cycle: a 24-hour human cell in culture: G1 11 h, S 8 h, G2 4 h, M 1 h (Cooper, The Cell). ----------
     DNA content is counted in C: 2C after division, doubling to 4C through S, back to 2C in each daughter. */
  const CYC = {
    phases: [['G1', 11, 'growing, doing its job, checking it is ready to copy'], ['S', 8, 'copying all its DNA'], ['G2', 4, 'growing more, checking the copy'], ['M', 1, 'mitosis: sorting the copies and dividing']],
    at(h) { let t = 0; for (const [p, d, what] of CYC.phases) { if (h < t + d || p === 'M') return { p, what, into: h - t, d }; t += d; } },
    dna(h) { return h < 11 ? 2 : h < 19 ? 2 + (2 * (h - 11)) / 8 : 4; }
  };
  MODELS['cell-cycle'] = {
    init: cfg => ({ h: cfg.h ?? 14 }),
    controls: () => [{ key: 'h', label: 'Hours since the cell was born', min: 0, max: 23.9, step: 0.1, d: 1, unit: 'h' }],
    scene(cfg, s) {
      const cx = 110, cy = 110, R = 78, pt = (hh, r) => [cx + r * Math.sin((2 * PI * hh) / 24), cy - r * Math.cos((2 * PI * hh) / 24)];
      let arcs = '', t = 0;
      CYC.phases.forEach(([p, d], i) => {
        const [x1, y1] = pt(t, R), [x2, y2] = pt(t + d, R), [lx, ly] = pt(t + d / 2, p === 'M' ? R + 26 : R - 30);
        arcs += `<path d="M${x1.toFixed(1)},${y1.toFixed(1)} A${R},${R} 0 ${d > 12 ? 1 : 0} 1 ${x2.toFixed(1)},${y2.toFixed(1)}" ${st(i % 2 ? '--a2' : '--a1', 14)} stroke-linecap="butt"/>` +
          txt(lx.toFixed(1), (ly + 6).toFixed(1), p, 'text-anchor="middle" font-weight="700"', '--ink');
        t += d;
      });
      // gaps between arcs, so each phase reads as its own piece
      [0, 11, 19, 23].forEach(hh => { const [a, b] = pt(hh, R - 9), [c, d] = pt(hh, R + 9); arcs += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" style="stroke:var(--card);stroke-width:3"/>`; });
      const [hx, hy] = pt(s.h, R - 14), now = CYC.at(s.h), dna = CYC.dna(s.h), bh = (dna / 4) * 140;
      return {
        viewBox: '0 0 360 220',
        svg: arcs + `<line x1="${cx}" y1="${cy}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" ${st('--ink', 3)}/><circle cx="${cx}" cy="${cy}" r="5" ${fill('--ink')}/>` +
          `<rect x="262" y="${(180 - bh).toFixed(1)}" width="40" height="${bh.toFixed(1)}" ${fill('--a1', 0.85)}/><rect x="262" y="40" width="40" height="140" ${st('--ink', 1.5)}/>` +
          txt(282, 30, 'DNA', 'text-anchor="middle"') + txt(312, 46, '4C') + txt(312, 116, '2C') + `<line x1="262" y1="110" x2="302" y2="110" ${st('--ink-2', 1)} stroke-dasharray="4 4"/>` +
          txt(282, 204, fmt(dna, 2) + 'C', 'text-anchor="middle"', '--ink'),
        readout: `<b>${now.p}</b>, ${fmt(now.into, 1)} of its ${now.d} hours: ${now.what}. DNA content ${fmt(dna, 2)}C. The chromosome count stays 2n throughout.`,
        eq: `G1 11 h + S 8 h + G2 4 h + M 1 h = 24 h`
      };
    },
    drag(cfg, s, x, y) { let a = Math.atan2(x - 110, 110 - y); if (a < 0) a += 2 * PI; return { ...s, h: clamp((a / (2 * PI)) * 24, 0, 23.9) }; },
    checks: [
      ['the four phases add to 24 hours', CYC.phases.reduce((a, p) => a + p[1], 0), 24, 0],
      ['halfway through S, DNA is at 3C', CYC.dna(15), 3, 1e-12],
      ['in G2, DNA is at 4C', CYC.dna(20), 4, 0],
      ['in G1, DNA is at 2C', CYC.dna(5), 2, 0],
      ['hour 23.5 is mitosis', CYC.at(23.5).p === 'M' ? 1 : 0, 1, 0]
    ]
  };

  /* ---------- B3 Signaling: each step of a cascade multiplies the signal. ---------- */
  const amp = (g, n) => g ** n;
  MODELS['cascade'] = {
    init: cfg => ({ g: cfg.g ?? 10, n: cfg.n ?? 3 }),
    controls: () => [
      { key: 'g', label: 'Each molecule switches on', min: 1, max: 100, step: 1, d: 0, scale: 'log', unit: 'next' },
      { key: 'n', label: 'Steps in the cascade', min: 1, max: 5, step: 1, d: 0 }],
    scene(cfg, s) {
      const g = Math.round(s.g), n = Math.round(s.n), top = Math.log10(amp(100, 5));
      let bars = `<rect x="20" y="${180 - 8}" width="40" height="8" ${fill('--a2')}/>` + txt(40, 204, '1', 'text-anchor="middle"');
      for (let i = 1; i <= n; i++) {
        const v = amp(g, i), h = 8 + (150 * Math.log10(v)) / top, x = 20 + i * 62;
        bars += `<rect x="${x}" y="${(180 - h).toFixed(1)}" width="40" height="${h.toFixed(1)}" ${fill('--a1', 0.5 + (0.5 * i) / n)}/>` + txt(x + 20, 204, v >= 1e5 ? pow(v) : big(v), 'text-anchor="middle"') + arrow(x - 18, 160, x - 4, 160, '--ink-2', 2);
      }
      return {
        viewBox: '0 0 360 220',
        svg: bars + txt(20, 24, 'Molecules switched on at each step (heights on a log scale)'),
        readout: `One signal molecule, ${n} step${n > 1 ? 's' : ''}, each molecule switching on ${g}: <b>${big(amp(g, n))} molecules at the end.</b>`,
        tex: `\\text{output} = \\text{gain}^{\\,\\text{steps}} = ${g}^{${n}} = \\text{${big(amp(g, n))}}`,
        eq: `output = gain<sup>steps</sup> = ${g}<sup>${n}</sup> = ${big(amp(g, n))}`
      };
    },
    checks: [
      ['three steps of tenfold give 1000', amp(10, 3), 1000, 0],
      ['one step of any gain gives that gain', amp(37, 1), 37, 0],
      ['a gain of 1 never amplifies', amp(1, 5), 1, 0]
    ]
  };

  /* ---------- B3 Diffusion and cell size (the brief's check lives here). ----------
     A sphere of radius r: SA:V = 3/r. Mean squared distance grows with time: <x^2> = 2Dt in one dimension, <r^2> = 6Dt in three,
     so the time to spread about r is t = r^2/2D (1D) or r^2/6D (3D). D in µm²/s: oxygen in water about 2000, glucose about 600
     (BioNumbers 100615, 109504), a small protein in cytoplasm about 25 (GFP, BioNumbers 101997), and 1000 as a round test value. */
  const DIF = { sav: r => 3 / r, t1: (r, D) => (r * r) / (2 * D), t3: (r, D) => (r * r) / (6 * D) };
  const tfmt = t => (t < 1e-3 ? fmt(t * 1e6, 0) + ' µs' : t < 1 ? fmt(t * 1e3, t < 0.01 ? 2 : 0) + ' ms' : t < 120 ? fmt(t, 1) + ' s' : fmt(t / 60, 1) + ' min');
  MODELS['cell-size'] = {
    init: cfg => ({ r: cfg.r ?? 10, D: cfg.D ?? '1000' }),
    controls: () => [
      { key: 'r', label: 'Cell radius', min: 1, max: 100, step: 0.1, d: 1, scale: 'log', unit: 'µm' },
      { key: 'D', label: 'D in µm²/s', choices: [['2000', 'Oxygen 2000'], ['600', 'Glucose 600'], ['25', 'Protein 25'], ['1000', 'Test 1000']] }],
    scene(cfg, s) {
      const r = s.r, D = +s.D, t1 = DIF.t1(r, D), t3 = DIF.t3(r, D);
      // left: the cell, its radius on a log scale so 1 µm and 100 µm both fit
      const R = 10 + 32 * Math.log10(r);
      // right: log-log plot of the 1D time against radius, 1 to 100 µm across, 10 µs to 1000 s up
      const X = rr => 190 + 150 * Math.log10(rr) / 2, Y = tt => 180 - 150 * (Math.log10(tt) + 5) / 8;
      let curve = '';
      for (let i = 0; i <= 40; i++) { const rr = 10 ** (i / 20); curve += (i ? 'L' : 'M') + X(rr).toFixed(1) + ',' + Y(DIF.t1(rr, D)).toFixed(1); }
      const axes = `<line x1="190" y1="180" x2="345" y2="180" ${st('--rule', 1.5)}/><line x1="190" y1="30" x2="190" y2="180" ${st('--rule', 1.5)}/>` +
        [1, 10, 100].map(v => txt(X(v), 200, v, 'text-anchor="middle"')).join('') + txt(345, 216, 'radius, µm', 'text-anchor="end"') +
        [[1e-4, '0.1 ms'], [1e-1, '0.1 s'], [100, '100 s']].map(([v, l]) => `<line x1="186" y1="${Y(v)}" x2="194" y2="${Y(v)}" ${st('--ink-2', 1)}/>` + txt(184, Y(v) + 5, l, 'text-anchor="end" style="fill:var(--ink-2);font-size:13px"')).join('');
      return {
        viewBox: '0 0 360 220',
        svg: `<circle cx="70" cy="105" r="${R.toFixed(1)}" style="fill:var(--a1);fill-opacity:0.18;stroke:var(--a1);stroke-width:2.5"/><line x1="70" y1="105" x2="${(70 + R).toFixed(1)}" y2="105" ${st('--ink', 2)}/>` +
          txt(70, 204, fmt(r, 1) + ' µm', 'text-anchor="middle"', '--ink') + axes + `<path d="${curve}" ${st('--a2', 2.5)}/>` +
          `<circle cx="${X(r).toFixed(1)}" cy="${Y(t1).toFixed(1)}" r="7" style="fill:var(--a1);stroke:var(--card);stroke-width:2.5"/>`,
        readout: `SA:V ${fmt(DIF.sav(r), 3)} per µm · <b>time to spread r: ${tfmt(t1)} in one dimension</b>, ${tfmt(t3)} in three`,
        tex: `\\begin{gathered}\\tfrac{SA}{V} = \\tfrac{3}{r} = \\tfrac{3}{${fmt(r, 1)}} = ${fmt(DIF.sav(r), 3)}\\ \\mu\\text{m}^{-1}\\\\ t \\approx \\frac{r^2}{2D} = \\frac{${fmt(r, 1)}^2}{2 \\times ${D}} = ${fmt(t1, 4)}\\ \\text{s}\\end{gathered}`,
        eq: `SA:V = 3/r = ${fmt(DIF.sav(r), 3)} per µm · t ≈ r²/2D = ${fmt(t1, 4)} s`
      };
    },
    drag(cfg, s, x) { if (x < 190) return s; return { ...s, r: clamp(10 ** (((x - 190) * 2) / 150), 1, 100) }; },
    checks: [
      ['r = 10 µm: SA:V is 0.3 per µm', DIF.sav(10), 0.3, 1e-12],
      ['r = 10 µm, D = 1000: the 1D time is 0.05 s', DIF.t1(10, 1000), 0.05, 1e-12],
      ['r = 10 µm, D = 1000: the 3D time is 0.01667 s', DIF.t3(10, 1000), 0.016667, 1e-6],
      ['ten times the radius takes a hundred times as long', DIF.t1(100, 600) / DIF.t1(10, 600), 100, 1e-9],
      ['ten times the radius gives a tenth the SA:V', DIF.sav(100) / DIF.sav(10), 0.1, 1e-12]
    ]
  };

  /* ---------- B3 Motor proteins: kinesin walks a microtubule 8 nm per step, one ATP per step, about 100 steps a second
     with a light load (BioNumbers 101857, 105241). ---------- */
  const KIN = { step: 8, rate: 100, dist: n => (n * 8) / 1000 /* µm */ };
  MODELS['kinesin'] = {
    init: cfg => ({ n: cfg.n ?? 6 }),
    controls: () => [{ key: 'n', label: 'Steps taken', min: 0, max: 12, step: 1, d: 0 }],
    scene(cfg, s) {
      const n = Math.round(s.n), u = 24, x0 = 30, kx = x0 + n * u; // 24 drawing units per 8 nm step
      let track = '';
      for (let i = 0; i < 14; i++) track += `<rect x="${x0 - 12 + i * u}" y="150" width="11" height="14" ${fill('--a1', 0.8)}/><rect x="${x0 - 1 + i * u}" y="150" width="11" height="14" ${fill('--a1', 0.45)}/>`;
      const lead = n % 2 === 0;
      const foot = (x, c) => `<ellipse cx="${x}" cy="143" rx="10" ry="7" ${fill(c)}/>`;
      return {
        viewBox: '0 0 360 220',
        svg: track + foot(kx - 12, lead ? '--a2' : '--ink-2') + foot(kx + 12, lead ? '--ink-2' : '--a2') +
          `<path d="M${kx - 12},138 L${kx},100 L${kx + 12},138" ${st('--ink', 3)}/><line x1="${kx}" y1="100" x2="${kx}" y2="66" ${st('--ink', 2)}/>` +
          `<circle cx="${kx}" cy="44" r="24" style="fill:var(--a2);fill-opacity:0.25;stroke:var(--a2);stroke-width:2.5"/>` + txt(kx, 50, 'cargo', 'text-anchor="middle" style="fill:var(--ink);font-size:14px"') +
          arrow(250, 196, 340, 196, '--ink-2', 2) + txt(20, 202, 'microtubule track, one block = 8 nm'),
        readout: `${n} steps: <b>${n * KIN.step} nm</b>, ${n} ATP used, about ${fmt(n / KIN.rate * 1000, 0)} ms at 100 steps a second.`,
        eq: `distance = 8 nm × ${n} = ${n * KIN.step} nm`
      };
    },
    drag(cfg, s, x) { return { ...s, n: clamp(Math.round((x - 30) / 24), 0, 12) }; },
    checks: [
      ['100 steps carry the cargo 0.8 µm', KIN.dist(100), 0.8, 1e-12],
      ['at 100 steps a second, the speed is 0.8 µm/s', KIN.dist(KIN.rate), 0.8, 1e-12],
      ['10 µm takes 1250 steps and 1250 ATP', 10 / KIN.dist(1), 1250, 1e-9]
    ]
  };

  /* ======================= B11 Evolutionary biology, Batch A ======================= */
  const pct = (v, d = 0) => fmt(v * 100, d) + '%';
  /* a small seeded random generator, so a setting always draws the same chance lines */
  const seeded = seed => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const axes = (x0, y0, x1, y1) => `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" ${st('--rule', 1.5)}/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" ${st('--rule', 1.5)}/>`;
  const small = (x, y, s, o = '') => `<text x="${x}" y="${y}" style="fill:var(--ink-2);font-size:14px" ${o}>${s}</text>`;

  /* ---------- B11 Hardy-Weinberg: with random mating and nothing else acting, genotypes sit at p², 2pq, q². ---------- */
  const HW = { g: p => [p * p, 2 * p * (1 - p), (1 - p) ** 2] };
  MODELS['hardy-weinberg'] = {
    init: cfg => ({ p: cfg.p ?? 0.7 }),
    controls: () => [{ key: 'p', label: 'Share of allele A (p)', min: 0, max: 1, step: 0.01, d: 2 }],
    scene(cfg, s) {
      const p = s.p, g = HW.g(p), n = g.map(v => Math.round(v * 100));
      n[1] = 100 - n[0] - n[2]; // 100 people exactly
      // left: 100 people as a 10 by 10 grid, coloured by genotype
      let grid = '', k = 0;
      for (const [i, c] of [[0, '--a1'], [1, '--a1'], [2, '--a2']].entries()) for (let j = 0; j < n[i]; j++, k++) {
        const x = 14 + (k % 10) * 16, y = 30 + Math.floor(k / 10) * 16, o = i === 1 ? 0.4 : 0.9;
        grid += `<rect x="${x}" y="${y}" width="13" height="13" ${fill(c[1], o)}/>`;
      }
      // right: three bars
      const names = ['AA', 'Aa', 'aa'], cols = ['--a1', '--a1', '--a2'], op = [0.9, 0.4, 0.9];
      let bars = '';
      g.forEach((v, i) => { const x = 210 + i * 50, h = 150 * v; bars += `<rect x="${x}" y="${(180 - h).toFixed(1)}" width="36" height="${h.toFixed(1)}" ${fill(cols[i], op[i])}/>` + txt(x + 18, 204, names[i], 'text-anchor="middle"') + small(x + 18, (174 - h).toFixed(1), fmt(v, 2), 'text-anchor="middle"'); });
      return {
        viewBox: '0 0 360 220',
        svg: small(14, 20, '100 people') + grid + axes(200, 180, 356, 26) + bars,
        readout: `p = ${fmt(p, 2)}, q = ${fmt(1 - p, 2)}: <b>AA ${fmt(g[0], 2)} · Aa ${fmt(g[1], 2)} · aa ${fmt(g[2], 2)}</b>. In 100 people, about ${n[1]} carry one a without showing it.`,
        tex: `\\begin{gathered}p^2 + 2pq + q^2 = 1\\\\ ${fmt(g[0], 2)} + ${fmt(g[1], 2)} + ${fmt(g[2], 2)} = 1\\end{gathered}`,
        eq: `p² + 2pq + q² = ${fmt(g[0], 2)} + ${fmt(g[1], 2)} + ${fmt(g[2], 2)} = 1`
      };
    },
    drag(cfg, s, x) { return x < 200 ? s : { ...s, p: clamp(Math.round(((x - 210) / 140) * 100) / 100, 0, 1) }; },
    checks: [
      ['p = 0.7 gives AA 0.49', HW.g(0.7)[0], 0.49, 1e-12],
      ['p = 0.7 gives Aa 0.42', HW.g(0.7)[1], 0.42, 1e-12],
      ['p = 0.7 gives aa 0.09', HW.g(0.7)[2], 0.09, 1e-12],
      ['the three shares add to 1 for any p', HW.g(0.37).reduce((a, b) => a + b), 1, 1e-12],
      ['9 in 100 recessive means q = 0.3 and 42 in 100 carriers', HW.g(1 - Math.sqrt(0.09))[1], 0.42, 1e-12],
      ['carriers are most common at p = 0.5, half of everyone', HW.g(0.5)[1], 0.5, 1e-12]
    ]
  };

  /* ---------- B11 Selection: each copy of the better allele leaves 1 + s copies for every 1 the other leaves.
     Its odds p/q grow by (1 + s) a generation: the S-shaped climb. A new single copy still usually dies out by chance;
     in a large population it survives with chance about 2s (Haldane 1927; Kimura 1962). ---------- */
  const SEL = {
    p: (p0, s, t) => { const o = (p0 / (1 - p0)) * (1 + s) ** t; return o / (1 + o); },
    span: (s, a = 0.01, b = 0.99) => Math.log((b / (1 - b)) / (a / (1 - a))) / Math.log(1 + s),
    fix: (s, N) => (1 - Math.exp(-2 * s)) / (1 - Math.exp(-2 * N * s)) // one copy among N, Kimura's formula
  };
  MODELS['selection'] = {
    init: cfg => ({ s: cfg.s ?? 0.01, f: cfg.f ?? 0.5 }),
    controls: () => [
      { key: 's', label: 'Advantage s', min: 0.001, max: 0.1, step: 0.001, d: 3, scale: 'log' },
      { key: 'f', label: 'Moment in the climb', min: 0, max: 1, step: 0.01, d: 2 }],
    scene(cfg, s) {
      const T = SEL.span(s.s) * 1.3, t = s.f * T, p = SEL.p(0.01, s.s, t), X = g => 40 + (g / T) * 300, Y = v => 180 - v * 150;
      let d = ''; for (let i = 0; i <= 80; i++) { const g = (T * i) / 80; d += (i ? 'L' : 'M') + X(g).toFixed(1) + ',' + Y(SEL.p(0.01, s.s, g)).toFixed(1); }
      const tick = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000].find(k => T / k <= 5);
      let ticks = ''; for (let g = 0; g <= T; g += tick) ticks += `<line x1="${X(g).toFixed(1)}" y1="180" x2="${X(g).toFixed(1)}" y2="186" ${st('--ink-2', 1)}/>` + small(X(g).toFixed(1), 200, g, 'text-anchor="middle"');
      return {
        viewBox: '0 0 360 220',
        svg: axes(40, 180, 350, 24) + small(34, 35, '1', 'text-anchor="end"') + small(34, 184, '0', 'text-anchor="end"') + small(46, 20, 'share of the better allele') + ticks + small(350, 216, 'generations', 'text-anchor="end"') +
          `<line x1="40" y1="${Y(0.5)}" x2="350" y2="${Y(0.5)}" ${st('--rule', 1)}/><path d="${d}" ${st('--a1', 3)}/>` +
          `<circle cx="${X(t).toFixed(1)}" cy="${Y(p).toFixed(1)}" r="7" style="fill:var(--a2);stroke:var(--card);stroke-width:2.5"/>`,
        readout: `s = ${pct(s.s, 1)}: generation ${fmt(t, 0)}, the better allele is <b>${pct(p, 1)}</b>. From 1% to 99% takes <b>${fmt(SEL.span(s.s), 0)} generations</b>.`,
        tex: `\\begin{gathered}\\frac{p_t}{q_t} = \\frac{p_0}{q_0}\\,(1+s)^t\\\\ t_{1\\%\\to99\\%} = \\frac{\\ln 99^2}{\\ln(1+s)} = ${fmt(SEL.span(s.s), 0)}\\end{gathered}`,
        eq: `p/q grows by (1 + s) each generation: 1% to 99% in ${fmt(SEL.span(s.s), 0)} generations`
      };
    },
    drag(cfg, s, x) { return { ...s, f: clamp((x - 40) / 300, 0, 1) }; },
    checks: [
      ['s = 1%: from 1% to 99% takes 924 generations', SEL.span(0.01), 923.6, 0.1],
      ['halfway, at 50%, after 462 generations', SEL.p(0.01, 0.01, SEL.span(0.01) / 2), 0.5, 1e-9],
      ['ten times the advantage: about a tenth of the time (9.6 times faster)', SEL.span(0.01) / SEL.span(0.1), 9.58, 0.01],
      ['a single new copy with s = 1% survives with chance about 2s', SEL.fix(0.01, 1e4), 0.0198, 1e-4],
      ['the climb is fastest at p = 0.5 (s p q is largest there)', [0.3, 0.5, 0.7].map(p => p * (1 - p)).indexOf(0.25), 1, 0]
    ]
  };

  /* ---------- B11 Drift: N gene copies, each generation a random draw of N from the last. A neutral allele wanders until it
     is lost or fixed. It is fixed with chance equal to its starting share, so a new mutation (1 copy) wins 1 time in N. ---------- */
  const DRIFT = {
    gens: 150,
    line(N, p0, rnd, gens = DRIFT.gens) {
      const out = [p0]; let k = Math.round(p0 * N);
      for (let g = 0; g < gens; g++) { if (k > 0 && k < N) { const p = k / N; let c = 0; for (let i = 0; i < N; i++) if (rnd() < p) c++; k = c; } out.push(k / N); }
      return out;
    },
    fixedShare(N, p0, runs, seed) { const r = seeded(seed); let w = 0; for (let i = 0; i < runs; i++) { let k = Math.round(p0 * N); while (k > 0 && k < N) { const p = k / N; let c = 0; for (let j = 0; j < N; j++) if (r() < p) c++; k = c; } if (k === N) w++; } return w / runs; }
  };
  MODELS['drift'] = {
    init: cfg => ({ N: cfg.N ?? 20, run: String(cfg.run ?? 1) }),
    controls: () => [
      { key: 'N', label: 'Gene copies in the population', min: 10, max: 1000, step: 1, d: 0, scale: 'log' },
      { key: 'run', label: 'Run', choices: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']] }],
    scene(cfg, s) {
      const N = Math.round(s.N), rnd = seeded(N * 7919 + +s.run * 104729), X = g => 40 + (g / DRIFT.gens) * 310, Y = v => 180 - v * 150;
      let paths = '', ended = 0;
      for (let L = 0; L < 5; L++) {
        const ln = DRIFT.line(N, 0.5, rnd);
        paths += `<path d="${ln.map((v, g) => (g ? 'L' : 'M') + X(g).toFixed(1) + ',' + Y(v).toFixed(1)).join('')}" ${st(L % 2 ? '--a2' : '--a1', 2)}/>`;
        if (ln[ln.length - 1] === 0 || ln[ln.length - 1] === 1) ended++;
      }
      return {
        viewBox: '0 0 360 220',
        svg: axes(40, 180, 350, 24) + small(34, 35, '1', 'text-anchor="end"') + small(34, 184, '0', 'text-anchor="end"') + small(46, 20, 'share of one neutral allele, 5 populations') +
          `<line x1="40" y1="${Y(0.5)}" x2="350" y2="${Y(0.5)}" ${st('--rule', 1)}/>` + paths + [0, 50, 100, 150].map(g => small(X(g), 200, g, 'text-anchor="middle"')).join('') + small(350, 216, 'generations', 'text-anchor="end"'),
        readout: `${N} gene copies, all starting at 50%: after ${DRIFT.gens} generations <b>${ended} of 5</b> populations have lost the allele or fixed it. A new mutation wins about 1 time in ${N}.`,
        tex: `\\begin{gathered}P(\\text{fixed}) = p_0\\\\ \\text{new mutation: } \\tfrac{1}{N} = \\tfrac{1}{${N}}\\end{gathered}`,
        eq: `chance of fixing = starting share; for a new mutation 1/N = 1/${N}`
      };
    },
    drag(cfg, s, x) { return { ...s, N: clamp(Math.round(10 ** (1 + ((x - 40) / 310) * 2)), 10, 1000) }; },
    checks: [
      ['the same setting draws the same lines (seeded)', DRIFT.line(30, 0.5, seeded(5)).join() === DRIFT.line(30, 0.5, seeded(5)).join() ? 1 : 0, 1, 0],
      ['a neutral allele starting at 25% is fixed about 25% of the time (2000 runs)', DRIFT.fixedShare(20, 0.25, 2000, 11), 0.25, 0.03],
      ['a new mutation among 20 copies is fixed about 1 time in 20 (4000 runs)', DRIFT.fixedShare(20, 0.05, 4000, 12), 0.05, 0.012],
      ['small populations fix or lose faster: 10 copies, all 5 ended within 150 generations', (() => { const r = seeded(3); let e = 0; for (let i = 0; i < 5; i++) { const l = DRIFT.line(10, 0.5, r); if (l[l.length - 1] % 1 === 0) e++; } return e; })(), 5, 0]
    ]
  };

  /* ---------- B11 Hamilton's rule: helping a relative spreads when r B > C (Hamilton 1964).
     r is the chance that a gene in you is in them by descent. ---------- */
  const HAM = { r: { twin: 1, sibling: 0.5, 'half-sibling': 0.25, cousin: 0.125 }, net: (r, B, C) => r * B - C };
  MODELS['hamilton'] = {
    init: cfg => ({ who: cfg.who ?? 'sibling', B: cfg.B ?? 3, C: cfg.C ?? 1 }),
    controls: () => [
      { key: 'who', label: 'Helping a', choices: [['twin', 'identical twin, 1'], ['sibling', 'sibling, ½'], ['half-sibling', 'half-sibling, ¼'], ['cousin', 'cousin, ⅛']] },
      { key: 'B', label: 'Benefit to them, B', min: 0, max: 10, step: 0.1, d: 1, unit: 'offspring' },
      { key: 'C', label: 'Cost to you, C', min: 0, max: 5, step: 0.1, d: 1, unit: 'offspring' }],
    scene(cfg, s) {
      const r = HAM.r[s.who], L = r * s.B, R = s.C, tilt = clamp((R - L) * 14, -18, 18), a = (tilt * PI) / 180;
      const lx = 180 - 110 * Math.cos(a), ly = 92 - 110 * Math.sin(a), rx = 180 + 110 * Math.cos(a), ry = 92 + 110 * Math.sin(a);
      const pan = (x, y, v, lab, c) => `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + 34).toFixed(1)}" ${st('--ink-2', 1.5)}/><path d="M${(x - 40).toFixed(1)},${(y + 34).toFixed(1)} q40,22 80,0 z" style="fill:var(${c});fill-opacity:.35;stroke:var(--ink);stroke-width:2"/>` +
        txt(x.toFixed(1), (y + 66).toFixed(1), lab, 'text-anchor="middle"', '--ink') + small(x.toFixed(1), (y + 84).toFixed(1), fmt(v, 2), 'text-anchor="middle"');
      const ok2 = L > R + 1e-9, even = Math.abs(L - R) < 1e-9;
      return {
        viewBox: '0 0 360 220',
        svg: `<path d="M180,92 L165,200 L195,200 Z" ${fill('--ink-2', 0.5)}/><line x1="${lx.toFixed(1)}" y1="${ly.toFixed(1)}" x2="${rx.toFixed(1)}" y2="${ry.toFixed(1)}" ${st('--ink', 4)}/>` +
          pan(lx, ly, L, 'r × B', '--a1') + pan(rx, ry, R, 'C', '--a2'),
        readout: `${s.who === 'twin' ? 'Identical twin' : s.who[0].toUpperCase() + s.who.slice(1)}, r = ${fmt(r, 3)}: r × B = ${fmt(L, 2)} against C = ${fmt(R, 2)}. <b>${even ? 'Exactly balanced: no push either way.' : ok2 ? 'A gene for helping spreads.' : 'A gene for helping does not spread.'}</b>`,
        tex: `r B ${ok2 ? '>' : even ? '=' : '<'} C:\\quad ${fmt(r, 3)} \\times ${fmt(s.B, 1)} ${ok2 ? '>' : even ? '=' : '<'} ${fmt(s.C, 1)}`,
        eq: `rB ${ok2 ? '>' : even ? '=' : '<'} C: ${fmt(r, 3)} × ${fmt(s.B, 1)} vs ${fmt(s.C, 1)}`
      };
    },
    drag(cfg, s, x) { return x < 180 ? { ...s, B: clamp(Math.round(((180 - x) / 150) * 100) / 10, 0, 10) } : { ...s, C: clamp(Math.round(((x - 180) / 150) * 50) / 10, 0, 5) }; },
    checks: [
      ['a full sibling shares a gene by descent with chance 1/2', HAM.r.sibling, 0.5, 0],
      ['a first cousin, 1/8', HAM.r.cousin, 0.125, 0],
      ['saving two brothers balances losing your own life', HAM.net(0.5, 2, 1), 0, 1e-12],
      ['and so does saving eight cousins', HAM.net(0.125, 8, 1), 0, 1e-12],
      ['helping a sibling for B = 3, C = 1 pays: rB - C = 0.5', HAM.net(0.5, 3, 1), 0.5, 1e-12]
    ]
  };

  /* ---------- B11 Hawks and doves (Maynard Smith and Price 1973). Prize V, cost of losing a fight C.
     Hawk meets hawk: (V - C)/2 each. Hawk meets dove: V to the hawk, 0 to the dove. Dove meets dove: V/2 each.
     If V < C, the stable mix has a share V/C of hawks; if V >= C, all hawks. ---------- */
  const HD = { wH: (h, V, C) => h * (V - C) / 2 + (1 - h) * V, wD: (h, V) => (1 - h) * V / 2, ess: (V, C) => (V >= C ? 1 : V / C) };
  MODELS['hawk-dove'] = {
    init: cfg => ({ V: cfg.V ?? 2, C: cfg.C ?? 10, h: cfg.h ?? 0.6 }),
    controls: () => [
      { key: 'V', label: 'Prize V', min: 1, max: 10, step: 0.5, d: 1 },
      { key: 'C', label: 'Cost of a lost fight C', min: 1, max: 20, step: 0.5, d: 1 },
      { key: 'h', label: 'Share of hawks now', min: 0, max: 1, step: 0.01, d: 2 }],
    scene(cfg, s) {
      const { V, C, h } = s, lo = Math.min(0, (V - C) / 2), hi = V, X = v => 40 + v * 300, Y = w => 176 - ((w - lo) / (hi - lo)) * 146;
      const line = (f, c) => `<path d="M${X(0)},${Y(f(0)).toFixed(1)}L${X(1)},${Y(f(1)).toFixed(1)}" ${st(c, 3)}/>`;
      const e = HD.ess(V, C), wh = HD.wH(h, V, C), wd = HD.wD(h, V), dir = Math.abs(wh - wd) < 1e-9 ? 0 : wh > wd ? 1 : -1;
      return {
        viewBox: '0 0 360 220',
        svg: axes(40, 176, 350, 24) + (lo < 0 ? `<line x1="40" y1="${Y(0).toFixed(1)}" x2="340" y2="${Y(0).toFixed(1)}" ${st('--rule', 1)}/>` : '') +
          line(v => HD.wH(v, V, C), '--a2') + line(v => HD.wD(v, V), '--a1') + small(X(0.55) - 4, Y(HD.wH(0.55, V, C)) + 20, 'hawk', 'text-anchor="end"') + small(344, Y(0) - 6, 'dove', 'text-anchor="end"') +
          `<line x1="${X(e).toFixed(1)}" y1="24" x2="${X(e).toFixed(1)}" y2="176" ${st('--ink', 1.5)}/>` + small(X(e) + 4, 36, 'stable') +
          (dir ? arrow(X(h), 196, X(h) + dir * 30, 196, '--ink', 2.5) : '') + `<circle cx="${X(h).toFixed(1)}" cy="196" r="6" ${fill('--ink')}/>` +
          small(40, 18, 'average payoff') + small(350, 216, 'share of hawks', 'text-anchor="end"'),
        readout: `With ${pct(h)} hawks, a hawk averages ${fmt(wh, 2)} and a dove ${fmt(wd, 2)}: <b>${dir > 0 ? 'hawks do better, so their share grows' : dir < 0 ? 'doves do better, so hawks fall' : 'equal: no push'}</b>. The stable share is <b>${pct(e)}</b>.`,
        tex: V >= C ? `V \\ge C:\\ \\text{all hawks}` : `h^{*} = \\frac{V}{C} = \\frac{${fmt(V, 1)}}{${fmt(C, 1)}} = ${fmt(e, 2)}`,
        eq: V >= C ? 'V ≥ C: all hawks' : `stable share of hawks = V/C = ${fmt(e, 2)}`
      };
    },
    drag(cfg, s, x) { return { ...s, h: clamp(Math.round(((x - 40) / 300) * 100) / 100, 0, 1) }; },
    checks: [
      ['V = 2, C = 10: the stable share of hawks is 0.2', HD.ess(2, 10), 0.2, 1e-12],
      ['there, hawks and doves earn the same, 0.8', HD.wH(0.2, 2, 10) - HD.wD(0.2, 2), 0, 1e-12],
      ['with few hawks, a hawk does better (V = 2, C = 10, 10% hawks)', HD.wH(0.1, 2, 10) > HD.wD(0.1, 2) ? 1 : 0, 1, 0],
      ['with many hawks, a dove does better (60% hawks)', HD.wD(0.6, 2) > HD.wH(0.6, 2, 10) ? 1 : 0, 1, 0],
      ['a prize worth the fight: all hawks', HD.ess(10, 6), 1, 0]
    ]
  };

  /* ---------- B11 Fisher's sex ratio (Fisher 1930). Every child has one mother and one father, so all sons together
     have as many grandchildren as all daughters together. Per child, a son is worth 1/(2m) and a daughter 1/(2(1 - m)),
     where m is the share of males: the rarer sex is worth more, which pulls m back to one half. ---------- */
  const FSR = { son: m => 1 / (2 * m), daughter: m => 1 / (2 * (1 - m)) };
  MODELS['sex-ratio'] = {
    init: cfg => ({ m: cfg.m ?? 0.4 }),
    controls: () => [{ key: 'm', label: 'Share of males', min: 0.1, max: 0.9, step: 0.01, d: 2 }],
    scene(cfg, s) {
      const m = s.m, so = FSR.son(m), da = FSR.daughter(m), Y = v => 180 - Math.min(v, 5) * 30;
      let people = '';
      for (let i = 0; i < 20; i++) { const male = i < Math.round(m * 20), x = 20 + (i % 10) * 15, y = 70 + Math.floor(i / 10) * 40; people += `<circle cx="${x + 6}" cy="${y}" r="5" ${fill(male ? '--a1' : '--a2', 0.85)}/><rect x="${x + 2}" y="${y + 7}" width="8" height="16" rx="3" ${fill(male ? '--a1' : '--a2', 0.85)}/>`; }
      const bar = (x, v, c, lab) => `<rect x="${x}" y="${Y(v).toFixed(1)}" width="44" height="${(180 - Y(v)).toFixed(1)}" ${fill(c, 0.8)}/>` + txt(x + 22, 204, lab, 'text-anchor="middle"') + small(x + 22, (Y(v) - 6).toFixed(1), fmt(v, 2), 'text-anchor="middle"');
      return {
        viewBox: '0 0 360 220',
        svg: small(20, 40, `${Math.round(m * 20)} males in 20`) + people + axes(200, 180, 356, 24) + `<line x1="200" y1="${Y(1)}" x2="356" y2="${Y(1)}" ${st('--rule', 1)}/>` + small(196, Y(1) + 5, 'average', 'text-anchor="end"') +
          bar(222, so, '--a1', 'a son') + bar(290, da, '--a2', 'a daughter'),
        readout: `${pct(m)} males: a son is worth <b>${fmt(so, 2)}</b> and a daughter <b>${fmt(da, 2)}</b> of an average child in grandchildren. ${Math.abs(m - 0.5) < 1e-9 ? '<b>Equal: no push.</b>' : `<b>Parents who make more ${m < 0.5 ? 'sons' : 'daughters'} do better</b>, pulling the ratio to 1 to 1.`}`,
        tex: `\\begin{gathered}\\text{son} = \\frac{1}{2m} = ${fmt(so, 2)}\\\\ \\text{daughter} = \\frac{1}{2(1-m)} = ${fmt(da, 2)}\\end{gathered}`,
        eq: `son = 1/(2m) = ${fmt(so, 2)} · daughter = 1/(2(1 − m)) = ${fmt(da, 2)}`
      };
    },
    drag(cfg, s, x) { return x > 180 ? s : { ...s, m: clamp(Math.round(((x - 20) / 150) * 100) / 100, 0.1, 0.9) }; },
    checks: [
      ['at 40% males, a son is worth 1.25', FSR.son(0.4), 1.25, 1e-12],
      ['and a daughter 0.83', FSR.daughter(0.4), 0.8333, 1e-4],
      ['at 50%, both are worth exactly the average', FSR.son(0.5) - FSR.daughter(0.5), 0, 1e-12],
      ['the average child is always worth 1', 0.3 * FSR.son(0.3) + 0.7 * FSR.daughter(0.3), 1, 1e-12]
    ]
  };

  /* ======================= B11 Evolutionary biology, Batch B ======================= */
  /* ---------- B11 Molecular clock: neutral changes pile up at a steady rate on both branches after a split, so the share
     of sites that differ is d = 2 u t (u per site per year, t years). Human and chimpanzee DNA differ at about 1.2% of
     sites (Chimpanzee Sequencing and Analysis Consortium 2005); at about 1 change per site per billion years that is
     about 6 million years. Good for small d only: at large d one site can change twice. ---------- */
  const CLK = { d: (u, t) => 2 * u * t, t: (d, u) => d / (2 * u) };
  MODELS['molecular-clock'] = {
    init: cfg => ({ u: String(cfg.u ?? 1), t: cfg.t ?? 6 }),
    controls: () => [
      { key: 'u', label: 'Changes per site per billion years', choices: [['0.5', '0.5'], ['1', '1'], ['2', '2']] },
      { key: 't', label: 'Time since the split', min: 0, max: 20, step: 0.5, d: 1, unit: 'million years' }],
    scene(cfg, s) {
      const u = +s.u * 1e-9, t = s.t * 1e6, d = CLK.d(u, t), bot = 190;
      // left: a tree. The split sits higher the longer ago it was; each branch carries its marks of change
      const yS = bot - (s.t / 20) * 140, marks = Math.round(d * 1000);
      let tree = `<line x1="105" y1="${(yS - 18).toFixed(1)}" x2="105" y2="${yS.toFixed(1)}" ${st('--ink-2', 2)}/>`;
      tree += `<path d="M105,${yS.toFixed(1)} L50,${bot} M105,${yS.toFixed(1)} L160,${bot}" ${st('--ink', 3)}/>`;
      const nm = Math.min(marks, 24), per = Math.ceil(nm / 2);
      for (let i = 0; i < nm; i++) { const f = (Math.floor(i / 2) + 0.5) / per, left = i % 2 === 0; const x = 105 + (left ? -55 : 55) * f, y = yS + (bot - yS) * f; tree += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" ${fill(left ? '--a1' : '--a2')}/>`; }
      tree += small(50, 210, 'species 1', 'text-anchor="middle"') + small(160, 210, 'species 2', 'text-anchor="middle"') + small(112, Math.max(yS - 4, 20).toFixed(1), fmt(s.t, 1) + ' My ago');
      // right: difference against time, a straight line
      const X = tt => 210 + (tt / 20) * 140, Y = dd => 180 - (dd / 0.08) * 150;
      const line = `<path d="M${X(0)},${Y(0)} L${X(20)},${Y(CLK.d(u, 20e6)).toFixed(1)}" ${st('--a1', 2.5)}/>`;
      return {
        viewBox: '0 0 360 220',
        svg: tree + axes(210, 180, 352, 24) + `<line x1="210" y1="${Y(0.012).toFixed(1)}" x2="352" y2="${Y(0.012).toFixed(1)}" ${st('--rule', 1)}/>` + small(352, Y(0.012) + 16, '1.2%', 'text-anchor="end"') + line +
          `<circle cx="${X(s.t).toFixed(1)}" cy="${Y(d).toFixed(1)}" r="6" style="fill:var(--a2);stroke:var(--card);stroke-width:2"/>` + small(352, 16, 'sites that differ', 'text-anchor="end"') + small(352, 200, '20 My', 'text-anchor="end"') + small(210, 200, '0', 'text-anchor="middle"'),
        readout: `Split ${fmt(s.t, 1)} million years ago, ${s.u} change per site per billion years: <b>${pct(d, 2)} of sites differ</b>.`,
        tex: `\\begin{gathered}d = 2ut\\\\ = 2 \\times ${s.u}\\times10^{-9} \\times ${fmt(s.t, 1)}\\times10^{6}\\\\ = ${pct(d, 2).replace('%', '\\%')}\\end{gathered}`,
        eq: `d = 2ut = ${pct(d, 2)}`
      };
    },
    drag(cfg, s, x) { return x < 200 ? s : { ...s, t: clamp(Math.round(((x - 210) / 140) * 40) / 2, 0, 20) }; },
    checks: [
      ['1.2% at 1 change per site per billion years gives 6 million years', CLK.t(0.012, 1e-9) / 1e6, 6, 1e-9],
      ['6 million years at that rate gives 1.2%', CLK.d(1e-9, 6e6), 0.012, 1e-12],
      ['twice the rate, twice the difference', CLK.d(2e-9, 6e6) / CLK.d(1e-9, 6e6), 2, 1e-12],
      ['no time, no difference', CLK.d(1e-9, 0), 0, 0]
    ]
  };

  /* ---------- B11 The coalescent (Kingman 1982). Trace n gene copies back in time: while k lineages remain, two of them
     share an ancestor after about 4N / (k(k - 1)) generations (N people, 2N copies). Adding up, the common ancestor of
     all n lies 4N (1 - 1/n) generations back, and the last two take half of the most it can be. ---------- */
  const COA = { wait: (k, N) => (4 * N) / (k * (k - 1)), total: (n, N) => 4 * N * (1 - 1 / n), N: 10000 };
  MODELS['coalescent'] = {
    init: cfg => ({ n: cfg.n ?? 6 }),
    controls: () => [{ key: 'n', label: 'Gene copies sampled', min: 2, max: 12, step: 1, d: 0 }],
    scene(cfg, s) {
      const n = Math.round(s.n), N = COA.N, H = 4 * N, Y = g => 190 - (g / H) * 160;
      // expected tree: lineages sit in a row; at each merge the two rightmost join (a drawing, not a single history)
      let xs = Array.from({ length: n }, (_, i) => 30 + (i * 200) / (n - 1)), ys = xs.map(() => 0), g = 0, o = '';
      for (let k = n; k >= 2; k--) {
        g += COA.wait(k, N);
        const a = xs.length - 2, b = xs.length - 1, xm = (xs[a] + xs[b]) / 2;
        for (const i of [a, b]) o += `<path d="M${xs[i].toFixed(1)},${Y(ys[i]).toFixed(1)} L${xs[i].toFixed(1)},${Y(g).toFixed(1)} L${xm.toFixed(1)},${Y(g).toFixed(1)}" ${st(k === 2 ? '--a2' : '--a1', 2.5)}/>`;
        xs.splice(a, 2, xm); ys.splice(a, 2, g);
      }
      o += `<line x1="${xs[0].toFixed(1)}" y1="${Y(g).toFixed(1)}" x2="${xs[0].toFixed(1)}" y2="${(Y(g) - 10).toFixed(1)}" ${st('--a2', 2.5)}/>`;
      for (let i = 0; i < n; i++) o += `<circle cx="${(30 + (i * 200) / (n - 1)).toFixed(1)}" cy="190" r="4.5" ${fill('--ink')}/>`;
      const T = COA.total(n, N), last = COA.wait(2, N);
      return {
        viewBox: '0 0 360 220',
        svg: o + `<line x1="250" y1="190" x2="250" y2="${Y(H)}" ${st('--rule', 1.5)}/>` + [0, 1, 2, 3, 4].map(k => small(256, Y(k * N) + 4, k ? `${k * 10} 000` : 'now')).join('') + small(256, 210, 'generations back') +
          `<line x1="246" y1="${Y(T).toFixed(1)}" x2="254" y2="${Y(T).toFixed(1)}" ${st('--a2', 3)}/>` + small(30, 210, `${n} copies today`),
        readout: `${n} copies, N = 10 000 people: the common ancestor lies about <b>${big(T)} generations</b> back. The last two lineages alone take ${big(last)}, ${pct(last / T)} of it.`,
        tex: `\\begin{gathered}T = 4N\\left(1-\\tfrac{1}{n}\\right)\\\\ = 4 \\times 10^4 \\times \\left(1-\\tfrac{1}{${n}}\\right) = ${Math.round(T)}\\end{gathered}`,
        eq: `T = 4N(1 − 1/n) = ${big(T)} generations`
      };
    },
    drag(cfg, s, x) { return x > 240 ? s : { ...s, n: clamp(Math.round(2 + ((x - 30) / 200) * 10), 2, 12) }; },
    checks: [
      ['two copies: about 2N generations back', COA.total(2, 1), 2, 1e-12],
      ['the waits add up to 4N(1 - 1/n) (n = 10)', [...Array(9)].reduce((a, _, i) => a + COA.wait(i + 2, 1), 0), 3.6, 1e-12],
      ['many copies: never more than 4N', COA.total(1e6, 1), 4, 1e-5],
      ['the last two lineages take at least half of it (n = 12)', COA.wait(2, 1) / COA.total(12, 1) >= 0.5 ? 1 : 0, 1, 0],
      ['four copies, N = 10 000: 30 000 generations', COA.total(4, 1e4), 30000, 1e-9]
    ]
  };

  /* ---------- B11 Counting trees. Each new species can join any branch of the tree so far, so the counts multiply:
     rooted trees for n species (2n - 3)!! = 1 x 3 x 5 x ... x (2n - 3), unrooted (2n - 5)!! (Felsenstein 1978). ---------- */
  const TREES = { dfact: k => { let p = 1; for (let i = k; i > 1; i -= 2) p *= i; return p; }, rooted: n => TREES.dfact(2 * n - 3), unrooted: n => TREES.dfact(2 * n - 5) };
  const sci = v => { const e = Math.floor(Math.log10(v)); return `${fmt(v / 10 ** e, 1)} × 10<sup>${e}</sup>`; };
  MODELS['counting-trees'] = {
    init: cfg => ({ n: cfg.n ?? 10 }),
    controls: () => [{ key: 'n', label: 'Species', min: 3, max: 20, step: 1, d: 0 }],
    scene(cfg, s) {
      const n = Math.round(s.n), R = TREES.rooted(n), X = k => 40 + ((k - 3) / 17) * 300, Y = v => 180 - (Math.log10(v) / 22) * 150;
      let bars = '';
      for (let k = 3; k <= 20; k++) bars += `<rect x="${(X(k) - 6).toFixed(1)}" y="${Y(TREES.rooted(k)).toFixed(1)}" width="12" height="${(180 - Y(TREES.rooted(k))).toFixed(1)}" ${fill(k === n ? '--a2' : '--a1', k === n ? 0.9 : 0.35)}/>`;
      const ticks = [[1, '1'], [1e6, 'a million'], [1e12, '10¹²'], [1e18, '10¹⁸']].map(([v, l]) => `<line x1="36" y1="${Y(v).toFixed(1)}" x2="40" y2="${Y(v).toFixed(1)}" ${st('--ink-2', 1)}/>` + small(44, (Y(v) - 3).toFixed(1), l)).join('');
      const exact = v => (v < 1e9 ? Math.round(v).toLocaleString('en-US') : sci(v)), say = exact(R);
      return {
        viewBox: '0 0 360 220',
        svg: axes(40, 180, 350, 24) + bars + ticks + [3, 10, 20].map(k => small(X(k), 198, k, 'text-anchor="middle"')).join('') + small(350, 214, 'species', 'text-anchor="end"') + small(40, 16, 'possible rooted trees, on a scale of powers of ten'),
        readout: `${n} species: <b>${say} rooted trees</b> and ${exact(TREES.unrooted(n))} unrooted. One more species multiplies the rooted count by ${2 * n - 1}.`,
        tex: `(2n-3)!! = 1 \\times 3 \\times \\dots \\times ${2 * n - 3}`,
        eq: `rooted trees = 1 × 3 × 5 × … × ${2 * n - 3}`
      };
    },
    drag(cfg, s, x) { return { ...s, n: clamp(Math.round(3 + ((x - 40) / 300) * 17), 3, 20) }; },
    checks: [
      ['3 species: 3 rooted trees', TREES.rooted(3), 3, 0],
      ['4 species: 15 rooted trees', TREES.rooted(4), 15, 0],
      ['4 species: 3 unrooted trees', TREES.unrooted(4), 3, 0],
      ['10 species: 34 459 425 rooted trees', TREES.rooted(10), 34459425, 0],
      ['20 species: about 8.2 x 10^21 rooted trees', TREES.rooted(20) / 1e21, 8.2, 0.05]
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
