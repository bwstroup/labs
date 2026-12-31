/* The bench scene for Set up the job. Registered in window.MMTools as "bench".
   Seven troubles sit in one drawing. Tap one, name the principle it breaks, and that part of the scene is put right.
   All the words are in content/bench.json. */
(function () {
  if (typeof document === 'undefined') return;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const load = () => (load.p = load.p || fetch('content/bench.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }));
  const mem = { fixed: {}, at: null, say: null }; // kept while the page is open

  /* ---------- The drawing: each part as it is (off) and put right (on) ---------- */
  const screw = (x, y, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path class="b-metal" d="M-3 0h6v3h-2v9l-1 4-1-4v-9h-2z"/></g>`;
  const panel = (x, up) => `<g transform="translate(${x} 104)"><rect class="b-wood" width="30" height="104"/>${(up ? [12, 26] : [78, 92]).map(y => `<circle class="b-hole" cx="${x < 300 ? 22 : 8}" cy="${y}" r="3.5"/>`).join('')}<rect class="b-label" x="9" y="${up ? 84 : 8}" width="12" height="9"/></g>`;
  const clock = (h, m) => { const a = (h % 12 + m / 60) * 30, b = m * 6; return `<circle class="b-paper" cx="322" cy="30" r="20"/><path class="b-ink" d="M322 30L${322 + 10 * Math.sin(a * Math.PI / 180)} ${30 - 10 * Math.cos(a * Math.PI / 180)}M322 30L${322 + 16 * Math.sin(b * Math.PI / 180)} ${30 - 16 * Math.cos(b * Math.PI / 180)}"/>`; };
  const note = (a, b) => `<rect class="b-paper" x="276" y="55" width="80" height="36"/><text class="b-t" x="316" y="70" text-anchor="middle">${a}</text><text class="b-t" x="316" y="85" text-anchor="middle">${b}</text>`;
  const glasses = (x, y) => `<g transform="translate(${x} ${y})"><path class="b-line" d="M0 0h6M18 2q3-3 6 0M42 0h-6"/><rect class="b-glass" x="3" y="-3" width="16" height="11" rx="4"/><rect class="b-glass" x="23" y="-3" width="16" height="11" rx="4"/></g>`;
  const gloves = (x, y) => `<g transform="translate(${x} ${y})"><path class="b-glove" d="M0 26V9q0-4 3-4v-3q0-3 3-3t3 3v-1q0-3 3-3t3 3v13l4-4q3-1 3 2l-7 10v6z"/></g>`;
  const stool = x => `<g transform="translate(${x} 262)"><path class="b-line2" d="M8 6L2 52M32 6l6 46M5 32h30"/><rect class="b-stool" width="40" height="8" rx="3"/></g>`;
  const PARTS = {
    see: {
      off: '<path class="b-ink" d="M180 0v22"/><path class="b-shade" d="M160 42q2-20 20-20t20 20z"/><circle class="b-bulb" cx="180" cy="44" r="6"/>',
      on: '<path class="b-glow" d="M162 44L96 214H268L198 44z"/><path class="b-ink" d="M180 0v22"/><path class="b-shade" d="M160 42q2-20 20-20t20 20z"/><circle class="b-bulb lit" cx="180" cy="44" r="6"/>',
      hit: [148, 0, 64, 62]
    },
    time: { off: clock(5, 50) + note('Guests', 'at 6:00'), on: clock(9, 0) + note('Saturday', 'morning'), hit: [272, 4, 84, 90] },
    comfort: {
      off: glasses(20, 36) + gloves(24, 58) + gloves(50, 58) + stool(306),
      on: glasses(16, 203) + gloves(34, 246) + gloves(56, 246) + stool(96),
      hit: [10, 18, 88, 76]
    },
    symmetry: { off: panel(262, true) + panel(306, false), on: panel(262, true) + panel(306, true), hit: [256, 100, 88, 112] },
    gravity: {
      off: `<rect class="b-wood" x="150" y="132" width="84" height="12"/><path class="b-line2" d="M156 144v68M228 144v68"/>${screw(192, 160, 180)}<path class="b-metal" d="M190 162h4v20h-4z"/><rect class="b-handle" x="185" y="182" width="14" height="28" rx="5"/>${screw(214, 197, 70)}`,
      on: `<rect class="b-wood" x="146" y="198" width="90" height="14"/><rect class="b-wood" x="152" y="186" width="78" height="12"/>${screw(191, 178, 0)}<path class="b-metal" d="M189 156h4v22h-4z"/><rect class="b-handle" x="184" y="126" width="14" height="30" rx="5"/>`,
      hit: [144, 122, 96, 92]
    },
    tools: {
      off: '<path class="b-key" d="M60 210h38v-14"/>',
      on: '<g transform="translate(66 208)"><rect class="b-handle" x="0" y="-6" width="26" height="11" rx="4"/><path class="b-metal" d="M26 -3h32v5h-32z"/></g>',
      hit: [50, 176, 60, 44]
    },
    stage: {
      off: `<path class="b-box" d="M232 296l34-8 8 24-36 6z"/>${screw(222, 306, 80)}${screw(206, 300, 20)}${screw(190, 310, 110)}${screw(170, 303, 60)}<path class="b-metal" d="M282 312h16v-14h4v18h-20zM150 316h14v-10h4v14h-18z"/>`,
      on: `<rect class="b-tray" x="160" y="260" width="116" height="12"/>${[172, 184, 196, 208].map(x => screw(x, 244)).join('')}<path class="b-metal" d="M222 260v-14h4v10h12v4zM246 260v-14h4v10h12v4z"/>`,
      hit: [144, 282, 160, 42]
    }
  };
  const ORDER = ['see', 'symmetry', 'comfort', 'time', 'stage', 'gravity', 'tools'];

  function scene(D, fixed, at, fresh) {
    const T = Object.fromEntries(D.troubles.map(t => [t.id, t]));
    const n = D.troubles.filter(t => fixed[t.id]).length;
    let s = `<rect class="b-wall" width="360" height="262"/><rect class="b-floor" y="262" width="360" height="62"/>
      <rect class="b-peg" x="8" y="14" width="92" height="82"/><g class="b-dots">${[0, 1, 2, 3, 4].map(i => [0, 1, 2, 3].map(j => `<circle cx="${18 + i * 18}" cy="${24 + j * 20}" r="1.5"/>`).join('')).join('')}</g>`;
    const put = id => `<g class="b-part${fresh === id ? ' fresh' : ''}">${PARTS[id][fixed[id] ? 'on' : 'off']}</g>`;
    s += put('see') + put('time') + put('symmetry');
    s += '<rect class="b-bench" x="4" y="212" width="352" height="11"/><path class="b-leg" d="M14 223h12v96h-12zM334 223h12v96h-12z"/><rect class="b-bench" x="26" y="272" width="308" height="7"/>';
    s += '<g class="b-part"><path class="b-mug" d="M120 192h18v20h-18zM138 196h5v11h-5"/></g>';
    s += ['stage', 'comfort', 'gravity', 'tools'].map(put).join('');
    // tap areas on top
    s += ORDER.filter(id => !fixed[id]).map(id => { const h = PARTS[id].hit; return `<rect class="b-hit${at === id ? ' at' : ''}" data-hit="${id}" role="button" tabindex="0" aria-label="${esc(T[id].see)}" x="${h[0]}" y="${h[1]}" width="${h[2]}" height="${h[3]}"/>`; }).join('');
    s += '<rect class="b-hit quiet" data-mug="1" x="112" y="176" width="32" height="38"/>';
    return `<figure class="fig b-fig"><svg viewBox="0 0 360 324" role="group" aria-label="A workbench, ${n} of ${D.troubles.length} troubles fixed">${s}</svg></figure>`;
  }

  /* Three names to choose from: the right one and two others, in an order that depends on the trouble, not on luck. */
  function choices(D, id) {
    const all = Object.keys(D.principles), i = all.indexOf(id);
    const three = [id, all[(i + 2) % all.length], all[(i + 5) % all.length]];
    const turn = i % three.length;
    return three.slice(turn).concat(three.slice(0, turn));
  }

  function mount(el, cfg, opt = {}) {
    el.classList.add('bench');
    el.innerHTML = '<p>Setting out the bench…</p>';
    load().then(D => { if (el.isConnected) draw(D); }).catch(() => { el.innerHTML = '<p class="err">Could not load the bench. Check the connection and reload.</p>'; });
    function draw(D, fresh) {
      const n = D.troubles.filter(t => mem.fixed[t.id]).length, all = n === D.troubles.length;
      const t = D.troubles.find(x => x.id === mem.at), said = mem.say && D.troubles.find(x => x.id === mem.say);
      let msg;
      if (t) msg = `<p class="b-see" tabindex="-1">${esc(t.see)} <b>${esc(D.ask)}</b></p><div class="b-opts">${choices(D, t.id).map(k => `<button type="button" data-p="${k}"${mem.wrong && mem.wrong[k] ? ' disabled' : ''}>${esc(D.principles[k].name)}</button>`).join('')}</div>${mem.wrong ? '<p class="b-note">Not that one. Look again.</p>' : ''}`;
      else if (said) msg = `<p class="b-see" tabindex="-1"><b>${esc(D.principles[said.id].name)}.</b> “${esc(D.principles[said.id].words)}”</p><p class="b-note">${esc(said.fixed)}</p>${all ? `<p class="b-see"><b>${esc(D.done)}</b></p>` : ''}`;
      else msg = `<p class="b-see" tabindex="-1">${esc(mem.mug ? D.fine.mug : D.intro)}</p>`;
      el.innerHTML = `${scene(D, mem.fixed, mem.at, fresh)}<div class="b-msg" aria-live="polite">${msg}</div>
        <p class="b-stat"><span class="tiles">${D.troubles.map((x, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span> ${n} of ${D.troubles.length} fixed ${n ? '<button type="button" class="btn" data-again="1">Start over</button>' : ''}</p>`;
      if (all && opt.onGoal) opt.onGoal();
    }
    function act(node) {
      load().then(D => {
        let fresh = null;
        if (node.dataset.hit) { mem.at = node.dataset.hit; mem.wrong = null; mem.mug = false; }
        else if (node.dataset.mug) { mem.mug = true; mem.at = null; mem.say = null; mem.wrong = null; }
        else if (node.dataset.p) {
          if (node.dataset.p === mem.at) { mem.fixed[mem.at] = true; fresh = mem.say = mem.at; mem.at = null; mem.wrong = null; }
          else (mem.wrong = mem.wrong || {})[node.dataset.p] = true;
        } else if (node.dataset.again) { mem.fixed = {}; mem.at = mem.say = mem.wrong = null; mem.mug = false; }
        else return;
        draw(D, fresh);
        const f = el.querySelector('.b-see'); if (f) f.focus({ preventScroll: true });
      });
    }
    el.addEventListener('click', e => { const n = e.target.closest('[data-hit],[data-mug],button'); if (n && el.contains(n)) act(n); });
    el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset && e.target.dataset.hit) { e.preventDefault(); act(e.target); } });
  }
  (window.MMTools = window.MMTools || {}).bench = mount;
})();
