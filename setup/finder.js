/* Setup's fastener finder. Registered in window.MMTools as "finder" and loaded through settings.scripts.
   MMFinder.solve(data, input) is the whole decision, with no page involved, so tests/check.js can run it.
   This file holds no sizes, loads or rules: they live in content/fasteners.json, each with its source. */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const EPS = 1e-9;

  /* ---------- Fractions of an inch, written the way a tape measure reads ---------- */
  const PLAIN = { '1/2': '½', '1/4': '¼', '3/4': '¾', '1/8': '⅛', '3/8': '⅜', '5/8': '⅝', '7/8': '⅞' };
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', SUB = '₀₁₂₃₄₅₆₇₈₉';
  const frac = t => {
    if (PLAIN[t]) return PLAIN[t];
    const [a, b] = t.split('/');
    return [...a].map(d => SUP[d]).join('') + '⁄' + [...b].map(d => SUB[d]).join('');
  };
  function inches(x) {
    const den = 16, n = Math.round(x * den), whole = Math.floor(n / den);
    let a = n % den, b = den;
    while (a && a % 2 === 0) { a /= 2; b /= 2; }
    return (whole || !a ? String(whole) : '') + (a ? frac(a + '/' + b) : '');
  }
  const ceilTo = (x, step) => Math.ceil(x / step - EPS) * step;

  /* ---------- The decision ---------- */
  function defaults(D) {
    const v = { wood: 'soft', place: 'dry', look: 'flush', dir: 'slide', bolt: D.bolts.start };
    for (const [k, i] of Object.entries(D.inputs)) v[k] = i.value;
    return v;
  }
  const screwOf = (D, id) => (id === D.lag.id ? D.lag : D.screws.find(s => s.id === id));

  /* Length = top piece + layers between + depth into the base.
     Depth = the larger of so many shank diameters and so many top-piece thicknesses. */
  function screwLength(D, id, v) {
    const s = screwOf(D, id);
    const by = s.depthDiameters ? s.depthDiameters[v.wood] : D.rules.depthDiameters.value;
    const fromShank = by * s.shank, fromTop = D.rules.depthTop.value * v.top;
    const depth = Math.max(fromShank, fromTop);
    const exact = v.top + v.between + depth, length = ceilTo(exact, D.rules.roundUpTo.value);
    return { id, name: s.name, isLag: s === D.lag, shank: s.shank, by, fromShank, fromTop, depth, exact, length, rounded: length - exact > 1e-6, top: v.top, between: v.between, pilot: s.pilot };
  }

  function anchorLoad(D, key, v) {
    const A = D.anchors[key], each = v.weight / v.count;
    const cap = s => {
      if (s.allow) return s.allow[v.dir];
      const b = A.useLower ? Math.min(s.breaks.pull, s.breaks.slide) : s.breaks[v.dir];
      return Math.floor(b * A.share.value);
    };
    const sizes = A.sizes.map(s => ({ ...s, cap: cap(s) }));
    if (A.ratedWall && Math.abs(v.wall - A.ratedWall.value) > EPS) return { A, each, sizes, size: sizes[0], up: sizes[1], checked: false };
    let i = sizes.findIndex(s => s.cap >= each - EPS);
    const enough = i >= 0;
    if (!enough) i = sizes.length - 1;
    return { A, each, sizes, size: sizes[i], up: sizes[i + 1] || null, checked: true, enough, need: enough ? v.count : Math.ceil(v.weight / sizes[i].cap - EPS) };
  }

  /* path: the options picked so far, as option numbers, from D.start. v: the sizes and choices. */
  function walk(D, path) {
    let q = D.start; const steps = [];
    for (const i of path) {
      const o = D.questions[q].opts[i];
      if (!o) break;
      steps.push({ q, i, text: o.t });
      if (o.stop) return { steps, stop: o.stop };
      if (o.answer) return { steps, answer: o.answer };
      q = o.to;
    }
    return { steps, ask: q };
  }
  /* The longest road from a question to an answer, for "Question 2 of 4". */
  function left(D, q) { return 1 + Math.max(0, ...D.questions[q].opts.map(o => (o.to ? left(D, o.to) : 0))); }

  function solve(D, input) {
    const v = { ...defaults(D), ...(input.values || {}) }, w = walk(D, input.path || []);
    if (w.ask) return { type: 'ask', ask: w.ask, steps: w.steps, v };
    if (w.stop) return { type: 'stop', stop: D.stops[w.stop], steps: w.steps, v };
    const a = D.answers[w.answer], out = { type: 'answer', key: w.answer, answer: a, kind: a.kind, steps: w.steps, v, place: D.places[v.place], look: D.looks[v.look] };
    if (a.kind === 'wood') { out.size = screwLength(D, a.pick, v); out.up = screwLength(D, a.up, v); out.own = out.size.id; out.ownUp = out.up.id; }
    if (a.kind === 'anchor') {
      out.load = anchorLoad(D, w.answer, v);
      out.own = out.load.size.id; out.ownUp = out.load.up && out.load.up.id;
      const E = out.load.A.embed;
      if (E) out.length = { min: v.fixture + E.min, max: v.fixture + E.max, hole: E.min + E.extraHole, extra: E.extraHole };
    }
    if (a.kind === 'bolt') {
      const list = D.bolts.sizes, i = Math.max(0, list.findIndex(b => b.id === v.bolt)), b = list[i];
      out.bolt = b; out.upBolt = list[i + 1] || null; out.own = b.id; out.ownUp = out.upBolt && out.upBolt.id;
      out.stack = v.top + v.between + v.back; out.end = D.bolts.end[v.wood] * b.d; out.edge = D.bolts.edge.value * b.d;
    }
    if (a.kind === 'simple') out.own = a.own || null;
    return out;
  }

  window.MMFinder = { solve, walk, defaults, inches, frac, screwLength };
  if (typeof document === 'undefined') return;

  /* ---------- The screens ---------- */
  const load = () => (load.p = load.p || fetch('content/fasteners.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }));
  const mem = { path: [], values: {}, tab: 'size', shelf: false }; // kept while the page is open, so changing tabs keeps the job

  const seg = (name, opts, cur, label) => `<div class="seg f-seg" role="group" aria-label="${esc(label)}"><span class="seglab">${esc(label)}</span>${opts.map(([k, t]) => `<button type="button" data-set="${name}" data-v="${esc(k)}" aria-pressed="${k === cur}">${esc(t)}</button>`).join('')}</div>`;
  function stepper(D, k, v) {
    const i = D.inputs[k], unit = i.unit === undefined ? ' in' : i.unit ? ' ' + i.unit : '';
    const shown = i.unit === undefined ? inches(v[k]) : String(v[k]);
    return `<div class="f-step"><span class="f-lab">${esc(i.label)}</span><button type="button" data-dec="${k}" aria-label="${esc(i.label)}: less"${v[k] <= i.min + EPS ? ' disabled' : ''}>−</button><output>${v[k] === 0 ? 'none' : shown + unit}</output><button type="button" data-inc="${k}" aria-label="${esc(i.label)}: more"${v[k] >= i.max - EPS ? ' disabled' : ''}>+</button></div>`;
  }
  const rows = list => `<dl class="f-rows">${list.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
  const srcLine = (D, ids, open) => {
    const list = [...new Set(ids.filter(Boolean))].map(id => D.sources[id]);
    return `<details class="f-srcs"${open ? ' open' : ''}><summary>Where this comes from</summary><ul>${list.map(s => `<li>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>` : esc(s.name)}</li>`).join('')}</ul></details>`;
  };

  /* A cut through the joint, drawn to scale: the pieces in order, and the fastener through them. */
  function section(bands, f) {
    const W = 320, H = 112, x0 = 26, y0 = 26, h = 66, total = bands.reduce((n, b) => n + b.w, 0), k = (W - x0 - 14) / total, mid = y0 + h / 2;
    let x = x0, out = '';
    for (const b of bands) {
      const w = b.w * k;
      out += `<rect x="${x}" y="${y0}" width="${w}" height="${h}" class="f-${b.m}"/>`;
      if (b.m === 'wood' || b.m === 'base') for (let i = 1; i < 5; i++) out += `<path d="M${x + 1} ${y0 + i * h / 5}h${Math.max(0, w - 2)}" class="f-grain"/>`;
      if (b.t) out += `<text x="${x + w / 2}" y="18" text-anchor="middle" class="f-num">${esc(b.t)}</text>`;
      x += w;
    }
    const L = f.length * k, r = Math.min(h / 2 - 15, Math.max(3, f.shank * k / 2)), end = x0 + L;
    if (f.kind === 'screw') {
      out += `<path class="f-metal" d="M${x0} ${mid - r}H${end - 2 * r}L${end} ${mid}L${end - 2 * r} ${mid + r}H${x0}Z"/>`;
      let t = ''; for (let p = x0 + f.smooth * k + 4; p < end - 2 * r; p += 6) t += `M${p} ${mid - r - 2.5}l3 ${2 * r + 5}`;
      out += `<path class="f-thread" d="${t}"/>`;
      out += f.flush ? `<path class="f-metal" d="M${x0} ${mid - r - 7}L${x0 + 8} ${mid - r}V${mid + r}L${x0} ${mid + r + 7}Z"/>` : `<rect class="f-metal" x="${x0 - 7}" y="${mid - r - 7}" width="7" height="${2 * r + 14}"/>`;
    } else {
      out += `<rect class="f-metal" x="${x0}" y="${mid - r}" width="${L}" height="${2 * r}"/><rect class="f-metal" x="${x0 - 9}" y="${mid - r - 9}" width="9" height="${2 * r + 18}"/>`;
      if (f.kind === 'toggle') out += `<rect class="f-metal" x="${x0 + bands.slice(0, -1).reduce((n, b) => n + b.w, 0) * k}" y="${mid - 27}" width="8" height="54"/>`;
      if (f.kind === 'bolt') out += `<rect class="f-metal" x="${end - 10}" y="${mid - r - 9}" width="10" height="${2 * r + 18}"/><path class="f-metal" d="M${x0 - 1} ${mid - r - 15}h3v${2 * r + 30}h-3zM${end - 14} ${mid - r - 15}h3v${2 * r + 30}h-3z"/>`;
    }
    return `<figure class="fig f-fig"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(f.alt)}">${out}</svg><figcaption>${esc(f.cap)}</figcaption></figure>`;
  }

  function sizeTab(D, r) {
    const v = r.v;
    if (r.kind === 'wood') {
      const s = r.size, up = r.up, rule = s.fromTop >= s.fromShank ? `twice the top piece` : `${s.by} times the shank`;
      const sum = `${inches(s.top)}${s.between ? ' + ' + inches(s.between) : ''} + ${s.fromTop >= s.fromShank ? inches(s.depth) : s.depth.toFixed(2)} = ${s.rounded ? s.exact.toFixed(2) + ', so ' : ''}${inches(s.length)} in`;
      const bands = [{ w: s.top, m: 'wood', t: inches(s.top) }];
      if (s.between) bands.push({ w: s.between, m: 'wall', t: inches(s.between) });
      bands.push({ w: s.length - s.top - s.between + 0.4, m: 'base', t: 'base' });
      return `<p class="f-big">${esc(s.name)}${s.isLag ? '' : ' ' + esc(r.answer.name)}, <b>${inches(s.length)} in</b></p>
        ${stepper(D, 'top', v)}${stepper(D, 'between', v)}
        ${section(bands, { kind: 'screw', length: s.length, shank: s.shank, smooth: s.top, flush: v.look === 'flush', alt: `A screw ${s.length} inches long through the pieces and into the base`, cap: `${sum}. Top${s.between ? ' + between' : ''} + depth in the base, which is ${rule}.` })}
        <p class="f-note"><b>Load:</b> ${esc(D.woodRows.load)}</p>
        <p class="f-up"><b>One size up:</b> ${esc(up.name)}, ${inches(up.length)} in. ${esc(up.isLag ? 'Use it when people will pull on it.' : 'Your shop rule says take it, if the wood is wide enough not to split.')}</p>`;
    }
    if (r.kind === 'anchor') {
      const L = r.load, s = L.size;
      const verdict = !L.checked ? L.A.ratedWall.other
        : L.enough ? `Each carries ${fmt(L.each)} lb if they share evenly. Plan for ${s.cap} lb or less on each.`
          : `Too much for ${v.count}. Plan for ${s.cap} lb or less on each, so use at least ${L.need}, or find a stud or a pro.`;
      return `<p class="f-big">${esc(s.name)} ${esc(r.answer.name)}${r.length ? `, <b>${inches(r.length.min)} to ${inches(r.length.max)} in</b>` : ''}</p>
        ${stepper(D, 'weight', v)}${stepper(D, 'count', v)}${r.answer.wall ? stepper(D, 'wall', v) : stepper(D, 'fixture', v)}
        ${seg('dir', [['slide', 'Slides down'], ['pull', 'Pulls out']], v.dir, 'The load')}
        <p class="f-verdict${L.checked && L.enough ? '' : ' no'}">${esc(verdict)}</p>
        <p class="f-note">${esc(L.A.note)} A shelf or hook that sticks out pulls harder than its weight, so leave plenty to spare.</p>
        ${L.up ? `<p class="f-up"><b>One size up:</b> ${esc(L.up.name)}${L.checked ? `, ${L.up.cap} lb or less each` : ''}.</p>` : ''}`;
    }
    if (r.kind === 'bolt') {
      const b = r.bolt, bands = [{ w: v.top, m: 'wood', t: inches(v.top) }];
      if (v.between) bands.push({ w: v.between, m: 'wall', t: inches(v.between) });
      bands.push({ w: v.back, m: 'base', t: inches(v.back) }); bands.push({ w: 0.6, m: 'air' });
      return `<p class="f-big">${esc(b.name)} bolt, longer than <b>${inches(r.stack)} in</b></p>
        ${seg('bolt', D.bolts.sizes.map(x => [x.id, x.name]), v.bolt, 'Bolt')}
        ${stepper(D, 'top', v)}${stepper(D, 'back', v)}
        ${section(bands, { kind: 'bolt', length: r.stack + 0.5, shank: b.d, alt: `A bolt through ${r.stack} inches of wood with a washer on each side`, cap: `The wood is ${inches(r.stack)} in. Add two washers, the lock nut and a little thread.` })}
        <p class="f-note">Which bolt size is strong enough: not checked. Match the hole already there, or the bigger one that fits.</p>
        ${r.upBolt ? `<p class="f-up"><b>One size up:</b> ${esc(r.upBolt.name)}.</p>` : ''}`;
    }
    return `<p class="f-big">${esc(r.answer.name)}</p>${rows(r.answer.rows)}`;
  }
  const fmt = x => (Math.abs(x - Math.round(x)) < 0.05 ? String(Math.round(x)) : x.toFixed(1));

  function holeTab(D, r) {
    const v = r.v, woodSeg = seg('wood', Object.entries(D.woods), v.wood, 'Base');
    if (r.kind === 'wood') {
      const s = r.size, p = s.pilot;
      return `${woodSeg}${seg('look', Object.entries(D.looks).map(([k, l]) => [k, l.label]), v.look, 'Head')}
        ${rows([['Pilot hole', `${frac(p[v.wood])} in, as deep as the screw goes`], ['Hole in the top piece', `${frac(p.clear)} in, so the screw spins freely and pulls tight`], ['Head', r.look.text], ['Tool', D.woodRows.driver]])}
        <p class="f-note">Try the hole in scrap first. ${esc(D.woodRows.never)}</p>`;
    }
    if (r.kind === 'anchor') {
      const A = r.load.A, s = r.load.size, list = A.rows ? [...A.rows] : [['Hole', `${frac(s.drill)} in bit, at least ${inches(r.length.hole)} in deep: the screw plus ${inches(r.length.extra)} in for dust`], ...D.masonryRows.rows, ['Keep apart', `${A.apart[s.id]} between screws, ${A.edge[s.id]} from an edge, for the full load`]];
      return rows(list);
    }
    if (r.kind === 'bolt') return `${woodSeg}${rows([['Hole', 'Straight through, the same size as the bolt, so it taps in lightly.'], ['From the end', `${inches(ceilTo(r.end, D.rules.tape.value))} in or more from the end of the board`], ['From the edge', `${inches(ceilTo(r.edge, D.rules.tape.value))} in or more, measured to the middle of the hole`], ['Order', 'Bolt, washer, wood, washer, lock nut.'], ['Tool', 'Drill, then two wrenches.']])}`;
    return '';
  }
  const placeTab = (D, r) => `${seg('place', Object.entries(D.places).map(([k, p]) => [k, p.label]), r.v.place, 'It lives')}<p class="f-big">${esc(r.place.title)}</p><p>${esc(r.place.text)}</p>`;

  function srcs(D, r, tab) {
    if (tab === 'place') return [r.place.src];
    if (r.kind === 'wood') return tab === 'size' ? ['handbook', 'shop'] : [r.size.pilot.src, 'drivers', 'drywall-screws', 'types', 'handbook'];
    if (r.kind === 'anchor') return tab === 'size' ? r.answer.src : [r.load.A.rowsSrc || 'tapcon', r.load.A.rowsSrc ? null : 'tapcon-install'];
    if (r.kind === 'bolt') return tab === 'size' ? r.answer.src : ['handbook'];
    return r.answer.src;
  }

  function mount(el, cfg, opt = {}) {
    const get = () => (opt.store ? opt.store.get('own', {}) : {});
    el.classList.add('finder');
    el.innerHTML = '<p>Loading the finder…</p>';
    load().then(D => { if (el.isConnected) draw(D, false); }).catch(() => { el.innerHTML = '<p class="err">Could not load the fastener list. Check the connection and reload.</p>'; });

    function ownLine(r) {
      const own = get();
      if (!Object.values(own).some(Boolean)) return '<button type="button" class="btn f-shelfbtn" data-shelf="1">Tick what I own</button>';
      const t = !r.own ? '' : own[r.own] ? 'You have this size. Check the length.' : r.ownUp && own[r.ownUp] ? 'You don’t have this one, but you have one size up.' : 'Not on your list, so it’s one to buy.';
      return `<p class="f-own">${t ? `<i class="tile ${own[r.own] || own[r.ownUp] ? 'on' : ''}"></i> ${t}` : ''}</p><button type="button" class="btn f-shelfbtn" data-shelf="1">What I own</button>`;
    }

    function draw(D, focus) {
      if (mem.shelf) return drawShelf(D);
      const r = solve(D, mem), n = r.steps.length;
      const bar = `<div class="f-bar">${n ? '<button type="button" class="btn back" data-back="1">Back</button><button type="button" class="btn" data-restart="1">Start over</button>' : ''}</div>`;
      if (r.type === 'ask') {
        const q = D.questions[r.ask];
        el.innerHTML = `<p class="f-count">Question ${n + 1} of ${n + left(D, r.ask) > n + 1 ? 'up to ' + (n + left(D, r.ask)) : n + 1}</p><h3 class="f-q" tabindex="-1">${esc(q.q)}</h3>${q.hint ? `<p class="f-note">${esc(q.hint)}</p>` : ''}
          <div class="f-opts">${q.opts.map((o, i) => `<button type="button" data-pick="${i}">${esc(o.t)}</button>`).join('')}</div>${bar}${n ? '' : '<button type="button" class="btn f-shelfbtn" data-shelf="1">What I own</button>'}`;
      } else if (r.type === 'stop') {
        el.innerHTML = `<div class="f-stop"><h3 class="f-q" tabindex="-1">${esc(r.stop.title)}</h3>${r.stop.text.map(t => `<p>${esc(t)}</p>`).join('')}${r.stop.src.includes('guide') ? '' : srcLine(D, r.stop.src, true)}</div>${bar}`;
      } else {
        const tabs = r.kind === 'simple' ? [['size', 'Pick']] : [['size', 'Size'], ['hole', 'Hole and tool'], ['place', 'Coating']];
        if (r.kind === 'simple' && r.key !== 'hanger' && r.key !== 'unknown') tabs.push(['place', 'Coating']);
        const tab = tabs.find(t => t[0] === mem.tab) ? mem.tab : 'size';
        const body = tab === 'hole' ? holeTab(D, r) : tab === 'place' ? placeTab(D, r) : sizeTab(D, r);
        el.innerHTML = `<h3 class="vh" tabindex="-1">Your fastener</h3>${tabs.length > 1 ? `<div class="f-tabs" role="tablist" aria-label="Parts of the answer">${tabs.map(([k, t]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${k === tab}">${t}</button>`).join('')}</div>` : ''}
          <div class="f-body">${body}${tab === 'size' ? `<p class="f-why">${esc(r.answer.why)}</p>` : ''}${r.key === 'unknown' ? '' : srcLine(D, srcs(D, r, tab))}</div>
          ${tab === 'size' && r.own !== null ? ownLine(r) : ''}${bar}`;
        if (opt.onGoal && r.key !== 'unknown') opt.onGoal();
      }
      if (focus) { const h = el.querySelector('h3'); if (h) h.focus({ preventScroll: true }); if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' }); }
    }
    function drawShelf(D) {
      const own = get();
      el.innerHTML = `<h3 class="f-q" tabindex="-1">What I own</h3><p class="f-note">Tick what’s in the garage. The list stays on this device and goes nowhere else.</p>
        ${Object.entries(D.shelf).map(([g, list]) => `<p class="f-group">${esc(g)}</p><div class="f-ticks">${list.map(([id, t]) => `<button type="button" data-own="${id}" aria-pressed="${!!own[id]}"><i class="tile ${own[id] ? 'on' : ''}"></i> ${esc(t)}</button>`).join('')}</div>`).join('')}
        <div class="f-bar"><button type="button" class="btn back" data-shelf="0">Back to the finder</button></div>`;
    }
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !el.contains(b)) return;
      load().then(D => {
        const d = b.dataset, v = { ...defaults(D), ...mem.values };
        const nudge = (k, dir) => { const i = D.inputs[k]; mem.values[k] = Math.min(i.max, Math.max(i.min, Math.round((v[k] + dir * i.step) * 1e6) / 1e6)); };
        let focus = false, again = '';
        if (d.pick !== undefined) { mem.path.push(+d.pick); mem.tab = 'size'; focus = true; }
        else if (d.back) { mem.path.pop(); focus = true; }
        else if (d.restart) { mem.path = []; mem.values = {}; mem.tab = 'size'; focus = true; }
        else if (d.tab) { mem.tab = d.tab; again = `[data-tab="${d.tab}"]`; }
        else if (d.set) { mem.values[d.set] = d.v; again = `[data-set="${d.set}"][data-v="${d.v}"]`; }
        else if (d.inc) { nudge(d.inc, 1); again = `[data-inc="${d.inc}"]`; }
        else if (d.dec) { nudge(d.dec, -1); again = `[data-dec="${d.dec}"]`; }
        else if (d.shelf !== undefined) { mem.shelf = d.shelf === '1'; focus = true; }
        else if (d.own) { const own = get(); own[d.own] = !own[d.own]; if (opt.store) opt.store.set('own', own); again = `[data-own="${d.own}"]`; }
        else return;
        draw(D, focus);
        if (again) { const n = el.querySelector(again); if (n && !n.disabled) n.focus({ preventScroll: true }); }
      });
    });
  }
  (window.MMTools = window.MMTools || {}).finder = mount;

  /* The home screen opens the finder in one tap. The engine's own home needs two (module, then card),
     so Setup adds one button to its home screen here. The shared engine is not changed. */
  const view = document.getElementById('view');
  if (view) new MutationObserver(() => {
    const home = view.querySelector('.home'), at = home && home.querySelector('.homegrid');
    if (!at || home.querySelector('.f-go')) return;
    const p = document.createElement('p');
    p.className = 'f-go';
    p.innerHTML = '<a class="btn" href="#/c/f1-finder">Find a fastener</a>';
    home.insertBefore(p, at);
  }).observe(view, { childList: true, subtree: true });
})();
