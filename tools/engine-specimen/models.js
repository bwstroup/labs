/* Specimen models: one picture-drawing slider model and one practice generator, to exercise the engine. */
(function (root) {
  const { MODELS, fmt } = root.MMModels;
  const circ = r => 2 * Math.PI * r, area = r => Math.PI * r * r;
  MODELS['circle-measure'] = {
    init: cfg => ({ r: cfg.r ?? 10 }),
    controls: () => [{ key: 'r', label: 'Radius', min: 1, max: 100, step: 0.1, d: 1, scale: 'log', unit: 'cm' }],
    scene(cfg, s) {
      const r = s.r, R = 20 + (80 * Math.log10(r)) / 2;
      return {
        viewBox: '0 0 360 220',
        svg: `<circle cx="180" cy="110" r="${R}" style="fill:none;stroke:var(--a1);stroke-width:3"/><line x1="180" y1="110" x2="${180 + R}" y2="110" style="stroke:var(--ink);stroke-width:2"/><text x="${180 + R / 2}" y="102" text-anchor="middle" style="fill:var(--ink);font-size:15px">r</text>`,
        readout: `Radius ${fmt(r, 1)} cm · circumference ${fmt(circ(r), 1)} cm · <b>area ${fmt(area(r), 1)} cm²</b>`,
        tex: `A = \\pi r^2 = \\pi \\times ${fmt(r, 1)}^2 = ${fmt(area(r), 1)}\\ \\text{cm}^2`
      };
    },
    checks: [
      ['circumference at r = 1 is 2 pi', circ(1), 2 * Math.PI, 1e-12],
      ['area at r = 10 is 314.159', area(10), 314.159265, 1e-6]
    ]
  };
  root.MMGenerators = root.MMGenerators || {};
  root.MMGenerators['add-tenths'] = () => {
    const a = (1 + Math.floor(Math.random() * 90)) / 10, b = (1 + Math.floor(Math.random() * 90)) / 10;
    const ans = Math.round((a + b) * 10) / 10;
    return { q: `What is ${a} + ${b}?`, answer: ans, tol: 1e-9, why: `${a} + ${b} = ${ans}.` };
  };
})(typeof window !== 'undefined' ? window : globalThis);
