/* Shared card engine: the graph playground.
   MMGraph.mount(el, cfg)          interactive: graph, controls, readout and a live boxed equation
   MMGraph.mount(el, cfg, {still:true})  a still figure (no controls), used beside a boxed equation
   cfg comes from a topic file: {tool:"graph", model:"tangent", caption:"...", eqCaption:"...", ...model settings}
   1.2.0 (all optional, older models draw as before):
     scene.tex            the live equation as TeX, drawn by KaTeX (scene.eq is the plain fallback)
     scene.svg, scene.viewBox   a picture the app's model draws itself instead of axes; drag gives SVG coordinates
     control.scale "log"  a slider that moves evenly through powers of ten (for 1 to 100 µm and the like) */
(function () {
  const { MODELS, fmt } = window.MMModels;
  const NS = 'http://www.w3.org/2000/svg';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let uid = 0;

  function layout(sc) {
    const circ = !!sc.circle;
    const W = circ ? 520 : 360;
    const X0 = circ ? 210 : 34, X1 = W - 12;
    let H = 220, Y0 = 10, Y1 = H - 10;
    if (sc.equal) { H = Math.round(((X1 - X0) * (sc.y[1] - sc.y[0])) / (sc.x[1] - sc.x[0])) + 20; Y1 = H - 10; }
    const px = x => X0 + ((x - sc.x[0]) / (sc.x[1] - sc.x[0])) * (X1 - X0);
    const py = y => Y1 - ((y - sc.y[0]) / (sc.y[1] - sc.y[0])) * (Y1 - Y0);
    const ix = p => sc.x[0] + ((p - X0) / (X1 - X0)) * (sc.x[1] - sc.x[0]);
    const iy = p => sc.y[0] + ((Y1 - p) / (Y1 - Y0)) * (sc.y[1] - sc.y[0]);
    return { W, H, X0, X1, Y0, Y1, px, py, ix, iy, circ };
  }

  function curvePath(f, L, sc, c) {
    const a = Math.max(sc.x[0], c.from ?? -Infinity), b = Math.min(sc.x[1], c.to ?? Infinity);
    if (b <= a) return '';
    const n = c.n || 360, span = sc.y[1] - sc.y[0], lo = sc.y[0] - span * 0.05, hi = sc.y[1] + span * 0.05;
    let d = '', pen = false, prev = null;
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n, y = f(x);
      const ok = isFinite(y) && y >= lo && y <= hi && !(prev !== null && Math.abs(y - prev) > span * 0.5);
      if (ok) { d += (pen ? 'L' : 'M') + L.px(x).toFixed(1) + ',' + L.py(y).toFixed(1); pen = true; }
      else pen = false;
      prev = y;
    }
    return d;
  }

  function draw(svg, sc, still) {
    if (sc.svg !== undefined) {
      const [, , W, H] = (sc.viewBox || '0 0 360 220').split(/\s+/).map(Number);
      svg.setAttribute('viewBox', sc.viewBox || '0 0 360 220');
      svg.innerHTML = sc.svg;
      return { W, H, custom: true, ix: x => x, iy: y => y };
    }
    const L = layout(sc);
    svg.setAttribute('viewBox', `0 0 ${L.W} ${L.H}`);
    const cid = svg.dataset.cid || (svg.dataset.cid = 'clip' + ++uid);
    let o = `<defs><clipPath id="${cid}"><rect x="${L.X0 - 2}" y="${L.Y0 - 2}" width="${L.X1 - L.X0 + 4}" height="${L.Y1 - L.Y0 + 4}"/></clipPath></defs>`;
    const ax0 = sc.y[0] <= 0 && sc.y[1] >= 0 ? L.py(0) : L.Y1;
    const ay0 = sc.x[0] <= 0 && sc.x[1] >= 0 ? L.px(0) : L.X0;
    o += `<line class="axis" x1="${L.X0}" y1="${ax0}" x2="${L.X1}" y2="${ax0}"/><line class="axis" x1="${ay0}" y1="${L.Y0}" x2="${ay0}" y2="${L.Y1}"/>`;
    for (const [v, t] of sc.xticks || []) o += `<line class="tick" x1="${L.px(v)}" y1="${ax0 - 4}" x2="${L.px(v)}" y2="${ax0 + 4}"/><text class="tl" x="${L.px(v)}" y="${Math.min(L.H - 2, ax0 + 18)}" text-anchor="middle">${esc(t)}</text>`;
    for (const [v, t] of sc.yticks || []) o += `<line class="tick" x1="${ay0 - 4}" y1="${L.py(v)}" x2="${ay0 + 4}" y2="${L.py(v)}"/><text class="tl" x="${ay0 - 7}" y="${L.py(v) + 4}" text-anchor="end">${esc(t)}</text>`;
    o += `<g clip-path="url(#${cid})">`;
    if (sc.area) {
      const { f, a, b } = sc.area;
      if (b > a) {
        let d = `M${L.px(a)},${L.py(0)}`;
        for (let i = 0; i <= 120; i++) { const x = a + ((b - a) * i) / 120; d += `L${L.px(x).toFixed(1)},${L.py(f(x)).toFixed(1)}`; }
        o += `<path class="area" d="${d}L${L.px(b)},${L.py(0)}Z"/>`;
      }
    }
    for (const c of sc.curves || []) {
      if (c.to !== undefined && c.from === undefined && c.cls === 'main') {
        o += `<path class="c-${c.cls}" d="${curvePath(c.f, L, sc, { ...c, from: sc.x[0] })}"/>`;
      } else o += `<path class="c-${c.cls}" d="${curvePath(c.f, L, sc, c)}"/>`;
    }
    for (const l of sc.lines || []) o += `<line class="l-${l.cls}" x1="${L.px(l.x1)}" y1="${L.py(l.y1)}" x2="${L.px(l.x2)}" y2="${L.py(l.y2)}"/>`;
    o += '</g>';
    if (L.circ) {
      const cx = 100, cy = L.py(0), r = L.py(0) - L.py(1), a = sc.circle.angle;
      const qx = cx + r * Math.cos(a), qy = cy - r * Math.sin(a);
      o += `<line class="axis" x1="${cx - r - 10}" y1="${cy}" x2="${cx + r + 10}" y2="${cy}"/><line class="axis" x1="${cx}" y1="${cy - r - 10}" x2="${cx}" y2="${cy + r + 10}"/>`;
      o += `<circle class="wheel" cx="${cx}" cy="${cy}" r="${r}"/>`;
      const large = a > Math.PI ? 1 : 0;
      if (a > 0.001) o += `<path class="arc" d="M${cx + r * 0.32},${cy} A${r * 0.32},${r * 0.32} 0 ${large} 0 ${cx + r * 0.32 * Math.cos(a)},${cy - r * 0.32 * Math.sin(a)}"/>`;
      o += `<line class="l-tool" x1="${cx}" y1="${cy}" x2="${qx}" y2="${qy}"/><line class="l-height" x1="${qx}" y1="${cy}" x2="${qx}" y2="${qy}"/>`;
      o += `<line class="l-link" x1="${qx}" y1="${qy}" x2="${L.px(a)}" y2="${qy}"/>`;
      o += `<circle class="d-handle" cx="${qx}" cy="${qy}" r="9"/>`;
    }
    for (const d of sc.dots || []) {
      if (d.y < sc.y[0] || d.y > sc.y[1]) continue;
      o += `<circle class="d-${d.cls}" cx="${L.px(d.x)}" cy="${L.py(d.y)}" r="${d.cls === 'handle' ? 9 : 5}"/>`;
      if (d.label) o += `<text class="dl" x="${L.px(d.x) + (d.lx ?? 9)}" y="${L.py(d.y) + (d.ly ?? -9)}">${esc(d.label)}</text>`;
    }
    svg.innerHTML = o;
    return L;
  }

  function mount(el, cfg, opt = {}) {
    const model = MODELS[cfg.model];
    if (!model) { el.textContent = 'Unknown graph model: ' + cfg.model; return; }
    const id = 'g' + ++uid;
    let state = model.init(cfg);
    const still = !!opt.still;
    el.classList.add('gp');
    el.innerHTML = `<figure class="fig"><svg class="plot" role="img" aria-label="${esc(cfg.alt || cfg.caption || 'Graph')}"></svg>${cfg.caption ? `<figcaption>${esc(cfg.caption)}</figcaption>` : ''}</figure>` +
      (still ? '' : `<div class="legend" aria-hidden="true"></div><div class="ctl"></div><p class="readout" aria-live="polite"></p>
      <figure class="eqbox live"><div class="m"></div><figcaption>${esc(cfg.eqCaption || 'This box updates as you drag.')}</figcaption></figure>`);
    const svg = el.querySelector('svg');
    let L;
    const ctl = el.querySelector('.ctl');
    const controls = still ? [] : model.controls(cfg);
    if (!still) {
      ctl.innerHTML = controls.map((c, i) => c.choices
        ? `<div class="seg" role="group" aria-label="${esc(c.label)}"><span class="seglab">${esc(c.label)}</span>${c.choices.map(([v, t]) => `<button type="button" data-k="${c.key}" data-v="${esc(v)}">${esc(t)}</button>`).join('')}</div>`
        : c.scale === 'log'
          ? `<label class="sl" for="${id}-${i}"><span>${esc(c.label)}</span><output id="${id}-o${i}"></output></label><input type="range" id="${id}-${i}" data-k="${c.key}" data-log="${i}" min="0" max="1000" step="1">`
          : `<label class="sl" for="${id}-${i}"><span>${esc(c.label)}</span><output id="${id}-o${i}"></output></label><input type="range" id="${id}-${i}" data-k="${c.key}" min="${c.min}" max="${c.max}" step="${c.step}">`).join('');
      ctl.addEventListener('input', e => {
        const k = e.target.dataset.k; if (!k) return;
        const c = e.target.dataset.log !== undefined ? controls[+e.target.dataset.log] : null;
        set({ ...state, [k]: c ? logValue(c, +e.target.value) : parseFloat(e.target.value) });
      });
      ctl.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b) set({ ...state, [b.dataset.k]: b.dataset.v }); });
    }
    function render() {
      const sc = model.scene(cfg, state);
      L = draw(svg, sc, still);
      if (still) return;
      controls.forEach((c, i) => {
        if (c.choices) ctl.querySelectorAll(`button[data-k="${c.key}"]`).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === state[c.key])));
        else { const r = ctl.querySelector(`#${id}-${i}`); if (document.activeElement !== r) r.value = c.scale === 'log' ? logPos(c, state[c.key]) : state[c.key]; ctl.querySelector(`#${id}-o${i}`).textContent = fmt(state[c.key], c.d) + (c.unit ? ' ' + c.unit : ''); }
      });
      el.querySelector('.readout').innerHTML = sc.readout || '';
      const m = el.querySelector('.eqbox .m');
      if (sc.tex && window.MMTex) window.MMTex.render(m, sc.tex, sc.eq);
      else m.innerHTML = sc.eq || '';
      m.parentNode.hidden = !(sc.tex || sc.eq);
      el.querySelector('.legend').innerHTML = (sc.legend || []).map(([k, t]) => `<span class="lg lg-${k}"><i></i>${esc(t)}</span>`).join('');
    }
    function set(s) { state = s; render(); }
    if (!still) {
      let drag = false;
      const pt = e => {
        const r = svg.getBoundingClientRect();
        return [((e.clientX - r.left) * L.W) / r.width, ((e.clientY - r.top) * L.H) / r.height];
      };
      const move = e => {
        const [x, y] = pt(e);
        if (L.custom) { if (model.drag) set(model.drag(cfg, state, x, y)); }
        else if (L.circ && x < L.X0 - 10 && model.dragCircle) {
          const cx = 100, cy = L.py(0);
          set(model.dragCircle(cfg, state, Math.atan2(cy - y, x - cx)));
        } else set(model.drag(cfg, state, L.ix(x), L.iy(y)));
      };
      svg.addEventListener('pointerdown', e => { drag = true; svg.setPointerCapture(e.pointerId); move(e); e.preventDefault(); });
      svg.addEventListener('pointermove', e => { if (drag) move(e); });
      const stop = () => { drag = false; };
      svg.addEventListener('pointerup', stop); svg.addEventListener('pointercancel', stop);
    }
    render();
    return { get state() { return state; }, set };
  }

  /* Log slider: position 0..1000 <-> value from min to max, rounded to the control's step. */
  function logValue(c, p) { const v = c.min * Math.pow(c.max / c.min, p / 1000); const st = c.step || 0; return st ? Math.max(c.min, Math.min(c.max, Math.round(v / st) * st)) : v; }
  function logPos(c, v) { return Math.round((1000 * Math.log(v / c.min)) / Math.log(c.max / c.min)); }

  window.MMGraph = { mount, logValue, logPos };
})();
