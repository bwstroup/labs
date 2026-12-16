/* Life Lab's own models (B3 Cell biology, Stage 1). Loaded through settings.json "scripts".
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
})(typeof window !== 'undefined' ? window : globalThis);
