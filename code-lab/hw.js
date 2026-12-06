/* Code Lab, Unit 00 tools: how computers work, from switches to search. Registered in window.MMTools.
     gates    switches and logic gates, with a truth table that fills in as you try every input
     binary   eight bits with their place values
     adder    a 4-bit ripple-carry adder, column by column
     latch    one bit of memory (set/reset latch) and a clocked flip-flop
     calc     a calculator: keypad, registers, adder and seven-segment display, step by step
     cpu      a tiny computer that fetches, decodes and executes one instruction at a time
     chase    chasers that follow simple target rules in a maze (the idea behind arcade ghosts)
     ttt      tic-tac-toe against a game-tree search with an adjustable depth
     noise    noisy voltages read as clean bits, a parity check, and a logic-analyzer trace
   Content (tasks, captions, programs) lives in the topic files; the logic lives here. */
(function () {
  const T = (window.MMTools = window.MMTools || {});
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const noop = () => {};
  const fig = (body, caption) => `<figure class="fig cl">${body}${caption ? `<figcaption>${esc(caption)}</figcaption>` : ''}</figure>`;
  function taskList(el, tasks, onAll) {
    const box = document.createElement('ol'); box.className = 'tasks'; el.appendChild(box);
    const done = tasks.map(() => false); let fired = false;
    function draw() {
      const cur = done.indexOf(false);
      box.innerHTML = tasks.map((t, i) => `<li class="${done[i] ? 'ok' : i === cur ? 'cur' : ''}"><i class="tile ${done[i] ? 'on' : ''}"></i><span>${esc(t.text)}</span></li>`).join('');
      if (cur < 0 && !fired) { fired = true; onAll(); }
    }
    draw();
    return { check(pred) { let ch = false, i; while ((i = done.indexOf(false)) >= 0 && pred(tasks[i], i)) { done[i] = true; ch = true; } if (ch) draw(); } };
  }
  const bits = (n, w) => n.toString(2).padStart(w, '0');

  /* ---------- logic ---------- */
  const GATES = {
    AND: { f: (a, b) => a & b, n: 2, sw: 'Two switches in a row (series): current needs both closed.' },
    OR: { f: (a, b) => a | b, n: 2, sw: 'Two switches side by side (parallel): either path will do.' },
    NOT: { f: a => 1 - a, n: 1, sw: 'A transistor that shorts the lamp out when its input is on.' },
    NAND: { f: (a, b) => 1 - (a & b), n: 2, sw: 'AND followed by NOT. Every other gate can be built from NANDs.' },
    XOR: { f: (a, b) => a ^ b, n: 2, sw: 'On when the inputs differ: one or the other, not both.' }
  };
  const L = { GATES };

  // Gate symbols, drawn in a 120 by 80 box with inputs on the left and the output on the right.
  function gateSvg(name, a, b, out) {
    const on = v => (v ? 'w on' : 'w');
    const n = GATES[name].n;
    let body = '';
    if (name === 'AND' || name === 'NAND') body = `<path class="g" d="M30,10 H60 A30,30 0 0 1 60,70 H30 Z"/>`;
    if (name === 'OR' || name === 'XOR') body = `<path class="g" d="M28,10 Q50,10 92,40 Q50,70 28,70 Q42,40 28,10 Z"/>` + (name === 'XOR' ? `<path class="g2" d="M20,10 Q34,40 20,70"/>` : '');
    if (name === 'NOT') body = `<path class="g" d="M30,12 L84,40 L30,68 Z"/>`;
    const bubble = name === 'NAND' || name === 'NOT';
    const outX = name === 'NOT' ? 84 : name === 'AND' || name === 'NAND' ? 90 : 92;
    const ins = n === 1 ? `<line class="${on(a)}" x1="0" y1="40" x2="30" y2="40"/>`
      : `<line class="${on(a)}" x1="0" y1="25" x2="${name === 'XOR' || name === 'OR' ? 34 : 30}" y2="25"/><line class="${on(b)}" x1="0" y1="55" x2="${name === 'XOR' || name === 'OR' ? 34 : 30}" y2="55"/>`;
    return `<svg class="gate" viewBox="-4 0 132 80" role="img" aria-label="${name} gate">${ins}${body}${bubble ? `<circle class="g" cx="${outX + 5}" cy="40" r="5"/>` : ''}<line class="${on(out)}" x1="${outX + (bubble ? 10 : 0)}" y1="40" x2="128" y2="40"/><text class="gl" x="${name === 'NOT' ? 40 : 44}" y="45">${name}</text></svg>`;
  }
  // The same gates as switches and a lamp.
  function switchSvg(name, a, b, out) {
    const lit = out ? 'w on' : 'w';
    const sw = (x, y, closed, label, vertical) => vertical
      ? `<line class="w" x1="${x}" y1="${y}" x2="${x}" y2="${y + 10}"/><line class="sw ${closed ? 'on' : ''}" x1="${x}" y1="${y + 10}" x2="${closed ? x : x + 14}" y2="${y + 38}"/><line class="w" x1="${x}" y1="${y + 40}" x2="${x}" y2="${y + 50}"/><circle class="pin" cx="${x}" cy="${y + 10}" r="3"/><circle class="pin" cx="${x}" cy="${y + 40}" r="3"/><text class="lb" x="${x + 18}" y="${y + 30}">${label}</text>`
      : `<line class="sw ${closed ? 'on' : ''}" x1="${x}" y1="${y}" x2="${x + 30}" y2="${closed ? y : y - 14}"/><circle class="pin" cx="${x}" cy="${y}" r="3"/><circle class="pin" cx="${x + 30}" cy="${y}" r="3"/><text class="lb" x="${x + 8}" y="${y + 20}">${label}</text>`;
    const bat = `<line class="bat" x1="20" y1="58" x2="20" y2="82"/><line class="bat" x1="30" y1="64" x2="30" y2="76"/><text class="lb" x="10" y="100">battery</text>`;
    const lamp = `<circle class="lamp ${out ? 'on' : ''}" cx="250" cy="70" r="16"/><path class="w" d="M239,59 L261,81 M261,59 L239,81"/><text class="lb" x="236" y="104">lamp</text>`;
    let wires = '';
    if (name === 'AND') wires = `<path class="${lit}" d="M20,58 V20 H80"/>${sw(80, 20, a, 'A')}<path class="${lit}" d="M110,20 H150"/>${sw(150, 20, b, 'B')}<path class="${lit}" d="M180,20 H250 V54 M250,86 V120 H30 V76"/>`;
    if (name === 'OR') wires = `<path class="${lit}" d="M20,58 V20 H70 M70,20 V0 H100 M70,20 V40 H100"/>${sw(100, 0 + 0, a, 'A').replace(/y1="0"/g, 'y1="0"')}${sw(100, 40, b, 'B')}<path class="${lit}" d="M130,0 H160 V40 M130,40 H160 M160,20 H250 V54 M250,86 V120 H30 V76"/>`;
    if (name === 'NOT') wires = `<path class="${out ? 'w on' : 'w'}" d="M20,58 V20 H250 V54 M250,86 V120 H30 V76"/><path class="${a ? 'w on' : 'w'}" d="M150,20 V40"/>${sw(150, 40, a, 'A', true)}<path class="${a ? 'w on' : 'w'}" d="M150,90 V120"/>`;
    return `<svg class="circ" viewBox="0 -10 290 140" role="img" aria-label="${name} built from switches">${bat}${wires}${lamp}${out ? '<text class="flow" x="60" y="140">electrons flow from the battery’s minus side round to its plus side</text>' : ''}</svg>`;
  }
  T.gates = function (el, cfg, opt = {}) {
    const list = cfg.gates || ['AND', 'OR', 'NOT'];
    let g = list[0], a = 0, b = 0;
    const seen = {}; list.forEach(x => (seen[x] = new Set()));
    const view = () => (cfg.view === 'switch' && GATES[g].sw && ['AND', 'OR', 'NOT'].includes(g) ? 'switch' : 'gate');
    if (opt.still) {
      const s = cfg.state || [1, 1];
      el.innerHTML = fig(`<div class="gpic">${(cfg.view === 'switch' ? switchSvg : gateSvg)(g, s[0], s[1], GATES[g].f(s[0], s[1]))}</div>`, cfg.caption);
      return;
    }
    el.innerHTML = fig(`<div class="seg gtabs" role="group" aria-label="Gate">${list.length > 1 ? list.map(x => `<button type="button" data-g="${x}">${x}</button>`).join('') : ''}</div>
      <p class="gdesc"></p><div class="gpic"></div>
      <div class="gins"></div><table class="tt"><thead></thead><tbody></tbody></table>`, cfg.caption) + '<div class="tk"></div>';
    const tasks = taskList(el.querySelector('.tk'), cfg.tasks || [], opt.onGoal || noop);
    function draw() {
      const G = GATES[g], out = G.f(a, b);
      seen[g].add(G.n === 1 ? String(a) : `${a}${b}`);
      el.querySelectorAll('[data-g]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.g === g)));
      el.querySelector('.gdesc').textContent = (view() === 'switch' ? '' : g + ': ') + G.sw;
      el.querySelector('.gpic').innerHTML = (view() === 'switch' ? switchSvg : gateSvg)(g, a, b, out);
      el.querySelector('.gins').innerHTML = `<button type="button" class="btn bit ${a ? 'on' : ''}" data-in="a" aria-pressed="${!!a}">Input A: ${a ? '1 (on)' : '0 (off)'}</button>` +
        (G.n === 2 ? `<button type="button" class="btn bit ${b ? 'on' : ''}" data-in="b" aria-pressed="${!!b}">Input B: ${b ? '1 (on)' : '0 (off)'}</button>` : '') +
        `<span class="gout ${out ? 'on' : ''}">Output: ${out}</span>`;
      const rows = G.n === 1 ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
      el.querySelector('.tt thead').innerHTML = `<tr>${G.n === 1 ? '<th>A</th>' : '<th>A</th><th>B</th>'}<th>${g}</th></tr>`;
      el.querySelector('.tt tbody').innerHTML = rows.map(r => { const k = r.join(''); const s = seen[g].has(k); const cur = G.n === 1 ? r[0] === a : r[0] === a && r[1] === b;
        return `<tr class="${cur ? 'cur' : ''}">${r.map(v => `<td>${v}</td>`).join('')}<td>${s ? G.f(r[0], r[1] ?? 0) : '?'}</td></tr>`; }).join('');
      tasks.check(t => (t.check.fill ? seen[t.check.fill] && seen[t.check.fill].size === (GATES[t.check.fill].n === 1 ? 2 : 4) : true) && (t.check.lit ? t.check.lit === g && out === 1 : true));
    }
    el.addEventListener('click', e => {
      const x = e.target.closest('[data-g],[data-in]'); if (!x) return;
      if (x.dataset.g) { g = x.dataset.g; a = 0; b = 0; }
      if (x.dataset.in === 'a') a = 1 - a;
      if (x.dataset.in === 'b') b = 1 - b;
      draw();
    });
    draw();
  };

  /* ---------- binary ---------- */
  T.binary = function (el, cfg, opt = {}) {
    const W = cfg.width || 8;
    let v = cfg.start || 0;
    const row = (val, live) => `<div class="bits">${Array.from({ length: W }, (_, i) => { const p = W - 1 - i, on = (val >> p) & 1;
      return `<div class="bcol"><span class="pv">${2 ** p}</span>${live ? `<button type="button" class="bitb ${on ? 'on' : ''}" data-p="${p}" aria-pressed="${!!on}" aria-label="bit worth ${2 ** p}">${on}</button>` : `<span class="bitb ${on ? 'on' : ''}">${on}</span>`}</div>`; }).join('')}</div>`;
    if (opt.still) { el.innerHTML = fig(row(cfg.value, false) + `<p class="bsum">${esc(sumText(cfg.value, W))}</p>`, cfg.caption); return; }
    el.innerHTML = fig('<div class="bwrap"></div><p class="bsum" aria-live="polite"></p>', cfg.caption) + '<div class="tk"></div>';
    const tasks = taskList(el.querySelector('.tk'), cfg.tasks || [], opt.onGoal || noop);
    function draw() {
      el.querySelector('.bwrap').innerHTML = row(v, true);
      el.querySelector('.bsum').textContent = sumText(v, W);
      tasks.check(t => t.check.value === v);
    }
    el.querySelector('.bwrap').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; v ^= 1 << +b.dataset.p; draw(); });
    draw();
  };
  function sumText(v, W) {
    const parts = []; for (let p = W - 1; p >= 0; p--) if ((v >> p) & 1) parts.push(2 ** p);
    return `${bits(v, W)} = ${parts.length ? parts.join(' + ') : '0'}${parts.length > 1 ? ' = ' + v : ''}`;
  }

  /* ---------- adder ---------- */
  function addBits(a, b, w) {
    const cols = []; let c = 0;
    for (let i = 0; i < w; i++) {
      const x = (a >> i) & 1, y = (b >> i) & 1, s = x ^ y ^ c, co = (x & y) | (x & c) | (y & c);
      cols.push({ x, y, cin: c, s, cout: co }); c = co;
    }
    const sum = cols.reduce((t, k, i) => t + (k.s << i), 0);
    return { cols, sum, carry: c };
  }
  L.addBits = addBits;
  T.adder = function (el, cfg, opt = {}) {
    const W = cfg.width || 4;
    let A = cfg.a ?? 2, B = cfg.b ?? 2;
    function table(live) {
      const r = addBits(A, B, W);
      const col = i => r.cols[i];
      const idx = Array.from({ length: W }, (_, k) => W - 1 - k);
      const bit = (n, i, who) => live ? `<button type="button" class="bitb ${(n >> i) & 1 ? 'on' : ''}" data-w="${who}" data-i="${i}" aria-label="${who.toUpperCase()} bit worth ${2 ** i}">${(n >> i) & 1}</button>` : `<span class="bitb ${(n >> i) & 1 ? 'on' : ''}">${(n >> i) & 1}</span>`;
      return `<table class="addt"><tbody>
        <tr class="cr"><th>carry in</th><td class="co ${r.carry ? 'on' : ''}">${r.carry}</td>${idx.map(i => `<td class="${col(i).cin ? 'on' : ''}">${col(i).cin}</td>`).join('')}<td></td></tr>
        <tr><th>A</th><td></td>${idx.map(i => `<td>${bit(A, i, 'a')}</td>`).join('')}<td class="dec">${A}</td></tr>
        <tr><th>+ B</th><td></td>${idx.map(i => `<td>${bit(B, i, 'b')}</td>`).join('')}<td class="dec">${B}</td></tr>
        <tr class="sum"><th>sum</th><td class="${r.carry ? 'on' : ''}">${r.carry}</td>${idx.map(i => `<td><span class="bitb ${col(i).s ? 'on' : ''}">${col(i).s}</span></td>`).join('')}<td class="dec">${r.sum + (r.carry << W)}</td></tr>
        <tr class="pv"><th>worth</th><td>${2 ** W}</td>${idx.map(i => `<td>${2 ** i}</td>`).join('')}<td></td></tr></tbody></table>`;
    }
    function explain() {
      const r = addBits(A, B, W);
      return r.cols.map((k, i) => `Column worth ${2 ** i}: ${k.x} + ${k.y}${k.cin ? ' + carry 1' : ''} = ${k.x + k.y + k.cin} → write ${k.s}${k.cout ? ', carry 1 left' : ''}`).join('<br>') +
        (r.carry ? `<br><b>The last carry falls off a ${W}-bit adder:</b> it keeps only ${r.sum}. A real chip raises a carry (overflow) flag.` : '');
    }
    if (opt.still) { el.innerHTML = fig(`<div class="addwrap">${table(false)}</div>`, cfg.caption); return; }
    el.innerHTML = fig('<div class="addwrap"></div><p class="addx" aria-live="polite"></p><p class="addg">Each column is one full adder: sum = A XOR B XOR carry-in; carry-out = 1 when at least two of the three are 1.</p>', cfg.caption) + '<div class="tk"></div>';
    const tasks = taskList(el.querySelector('.tk'), cfg.tasks || [], opt.onGoal || noop);
    function draw() {
      el.querySelector('.addwrap').innerHTML = table(true);
      el.querySelector('.addx').innerHTML = explain();
      const r = addBits(A, B, W);
      tasks.check(t => { const c = t.check; return (c.a === undefined || c.a === A) && (c.b === undefined || c.b === B) && (c.overflow === undefined || !!r.carry === c.overflow) && (c.sum === undefined || r.sum + (r.carry << W) === c.sum); });
    }
    el.querySelector('.addwrap').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (!b) return; if (b.dataset.w === 'a') A ^= 1 << +b.dataset.i; else B ^= 1 << +b.dataset.i; draw(); });
    draw();
  };

  /* ---------- latch: one bit of memory ---------- */
  T.latch = function (el, cfg, opt = {}) {
    const S = { q: 0, d: 0, ff: 0, power: true, flags: {} };
    const nor = (x, y) => 1 - (x | y);
    function svg(s, r) {
      const q = S.q, nq = nor(s, q);
      const w = v => (v ? 'w on' : 'w');
      return `<svg class="circ latch" viewBox="0 0 300 150" role="img" aria-label="Set-reset latch made of two NOR gates">
        <text class="lb" x="0" y="34">Set</text><line class="${w(s)}" x1="34" y1="30" x2="90" y2="30"/>
        <text class="lb" x="0" y="124">Reset</text><line class="${w(r)}" x1="44" y1="120" x2="90" y2="120"/>
        <path class="g" d="M88,15 Q110,15 140,40 Q110,65 88,65 Q100,40 88,15 Z"/><circle class="g" cx="145" cy="40" r="5"/>
        <path class="g" d="M88,85 Q110,85 140,110 Q110,135 88,135 Q100,110 88,85 Z"/><circle class="g" cx="145" cy="110" r="5"/>
        <path class="${w(nq)}" d="M150,40 H180 V70 L70,80 V100 H92"/>
        <path class="${w(q)}" d="M150,110 H200 M180,110 V90 L70,70 V50 H92"/>
        <text class="lb" x="200" y="45">not Q = ${nq}</text>
        <circle class="lamp ${q ? 'on' : ''}" cx="240" cy="110" r="14"/><text class="lb" x="262" y="115">Q = ${q}</text></svg>`;
    }
    if (opt.still) { S.q = 1; el.innerHTML = fig(svg(0, 0), cfg.caption); return; }
    el.innerHTML = fig(`<div class="lpic"></div>
      <div class="rbtns"><button type="button" class="btn" data-a="set">Press Set</button><button type="button" class="btn" data-a="reset">Press Reset</button><button type="button" class="btn" data-a="power">Power off, then on</button></div>
      <h3 class="lh">A clocked flip-flop: it copies D only on the tick</h3>
      <div class="rbtns"><button type="button" class="btn bit" data-a="d">D: 0</button><button type="button" class="btn primary" data-a="tick">Clock tick</button><span class="gout ffq">Stored: 0</span></div>
      <p class="gmsg" aria-live="polite"></p>`, cfg.caption) + '<div class="tk"></div>';
    const tasks = taskList(el.querySelector('.tk'), cfg.tasks || [], opt.onGoal || noop);
    let msg = '';
    function draw(s = 0, r = 0) {
      el.querySelector('.lpic').innerHTML = svg(s, r);
      const d = el.querySelector('[data-a="d"]'); d.textContent = 'D: ' + S.d; d.classList.toggle('on', !!S.d); d.setAttribute('aria-pressed', String(!!S.d));
      el.querySelector('.ffq').textContent = 'Stored: ' + S.ff; el.querySelector('.ffq').classList.toggle('on', !!S.ff);
      el.querySelector('.gmsg').textContent = msg;
      tasks.check(t => Object.keys(t.check).every(k => S.flags[k]));
    }
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'set') { S.q = 1; draw(1, 0); msg = 'Set pressed: Q turned on. Now it feeds itself through the loop, so it stays on after you let go.'; S.flags.set = true; }
      if (a === 'reset') { S.q = 0; msg = 'Reset pressed: Q turned off, and the loop holds it off.'; if (S.flags.set) S.flags.reset = true; }
      if (a === 'power') { S.q = 0; S.ff = 0; msg = 'Power cut: every gate went dark, so the stored bits are gone. That is why RAM forgets when the computer is off.'; S.flags.power = true; }
      if (a === 'd') { S.d = 1 - S.d; msg = `D is now ${S.d}, but the stored bit waits for the clock.`; S.flags.dwait = S.d !== S.ff; }
      if (a === 'tick') { const old = S.ff; S.ff = S.d; msg = `Tick: the flip-flop copied D (${S.d}).${old !== S.d ? ' It changed only now, on the tick.' : ''}`; if (S.flags.dwait && old !== S.d) S.flags.tick = true; }
      draw(0, 0);
    });
    draw();
  };

  /* ---------- calc: inside a calculator ---------- */
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
  L.SEG = SEG;
  const KEYS = [['7', '8', '9', '+'], ['4', '5', '6', 'C'], ['1', '2', '3', '='], ['0']];
  function segDigit(d, x) {
    const on = s => (d !== null && SEG[d].includes(s) ? 'sg on' : 'sg');
    return `<g transform="translate(${x},0)"><path class="${on('a')}" d="M6,2 H26 L22,6 H10 Z"/><path class="${on('b')}" d="M27,3 V23 L23,20 V7 Z"/><path class="${on('c')}" d="M27,27 V47 L23,43 V30 Z"/>
      <path class="${on('d')}" d="M6,48 H26 L22,44 H10 Z"/><path class="${on('e')}" d="M5,27 V47 L9,43 V30 Z"/><path class="${on('f')}" d="M5,3 V23 L9,20 V7 Z"/><path class="${on('g')}" d="M7,25 L10,22 H22 L25,25 L22,28 H10 Z"/></g>`;
  }
  function display(text, n = 8) {
    const s = String(text).slice(-n).padStart(n, ' ');
    return `<svg class="lcd" viewBox="0 0 ${n * 34 + 6} 52" role="img" aria-label="Display shows ${esc(String(text))}">${[...s].map((c, i) => segDigit(c === ' ' ? null : +c, 4 + i * 34)).join('')}</svg>`;
  }
  T.calc = function (el, cfg, opt = {}) {
    if (opt.still) { el.innerHTML = fig(`<div class="lcdwrap">${display(cfg.show ?? 4)}</div><p class="hint segnote">${esc(segText(cfg.show ?? 4))}</p>`, cfg.caption); return; }
    const S = { x: '', op: null, y: '', shown: '0', log: [], results: [], keys: '' };
    el.innerHTML = fig(`<div class="calc"><div class="lcdwrap"></div>
      <div class="keys">${KEYS.map((r, ri) => r.map((k, ci) => `<button type="button" class="btn key" data-k="${k}" data-r="${ri + 1}" data-c="${ci + 1}">${k}</button>`).join('')).join('')}</div></div>
      <div class="regs"></div><ol class="calclog" aria-live="polite"></ol>`, cfg.caption) + '<div class="tk"></div>';
    const tasks = taskList(el.querySelector('.tk'), cfg.tasks || [], opt.onGoal || noop);
    const say = s => { S.log.push(s); if (S.log.length > 7) S.log.shift(); };
    function draw() {
      el.querySelector('.lcdwrap').innerHTML = display(S.shown);
      const reg = (name, v) => `<div class="reg"><span class="rn">${name}</span><code>${v === '' || v === null ? '----' : bits(+v, 8)}</code><span class="rv">${v === '' || v === null ? 'empty' : v}</span></div>`;
      el.querySelector('.regs').innerHTML = reg('Register X', S.x) + `<div class="reg"><span class="rn">Operation</span><span class="rv">${S.op ? 'add' : 'none yet'}</span></div>` + reg('Register Y', S.y);
      el.querySelector('.calclog').innerHTML = S.log.map(l => `<li>${l}</li>`).join('');
      tasks.check(t => { const c = t.check; return (c.keys === undefined || S.keys.endsWith(c.keys)) && (c.result === undefined || S.results.includes(c.result)) && (c.min === undefined || S.results.some(r => r >= c.min)); });
    }
    function press(b) {
      const k = b.dataset.k;
      S.keys += k;
      const scan = `Key ${k}: the chip scans the keypad grid and finds row ${b.dataset.r} and column ${b.dataset.c} connected.`;
      if (/\d/.test(k)) {
        const target = S.op ? 'y' : 'x';
        if (S[target].length >= 6) return say(scan + ' The register is full; key ignored.');
        S[target] = String(+(S[target] + k));
        S.shown = S[target];
        say(`${scan} Digit ${k} is ${bits(+k, 4)} in binary. Register ${target.toUpperCase()} now holds ${S[target]} = ${bits(+S[target], 8)}.`);
      } else if (k === '+') {
        if (S.x === '') S.x = S.shown === '' ? '0' : S.shown;
        S.op = '+'; say(`${scan} It remembers the operation, add, and switches the next digits to register Y.`);
      } else if (k === 'C') {
        S.x = ''; S.y = ''; S.op = null; S.shown = '0'; say(`${scan} Clear: every register is reset to empty.`);
      } else if (k === '=') {
        if (!S.op || S.y === '') { say(`${scan} Nothing to work out yet.`); return; }
        const a = +S.x, c = +S.y, r = a + c;
        const w = Math.max(bits(r, 4).length, 4);
        say(`${scan} The adder lines up X = ${bits(a, w)} and Y = ${bits(c, w)} and adds column by column, carrying left, the same way as the adder card.`);
        say(`Result: ${bits(r, w)} = ${r}. The display chip turns each decimal digit into segments: ${segText(r)}.`);
        S.results.push(r); S.shown = String(r); S.x = String(r); S.y = ''; S.op = null;
      }
    }
    el.querySelector('.keys').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; press(b); draw(); });
    draw();
  };
  function segText(n) { return [...String(n)].map(d => `${d} lights ${SEG[d].split('').join(', ')}`).join('; '); }

  /* ---------- cpu: a tiny computer ---------- */
  const OPS = ['HALT', 'LOAD', 'ADD', 'SUB', 'OUT', 'JNZ', 'JMP', 'STORE'];
  const HAS_ARG = { LOAD: 1, ADD: 1, SUB: 1, JNZ: 1, JMP: 1, STORE: 1 };
  function cpuRun(mem, limit = 500) { // used by the checks: run to HALT, return outputs
    const S = { pc: 0, acc: 0, out: [] }; let n = 0;
    while (n++ < limit) {
      const [op, arg] = mem[S.pc] || ['HALT', 0]; S.pc = (S.pc + 1) % 16;
      if (op === 'HALT') break;
      if (op === 'LOAD') S.acc = arg; if (op === 'ADD') S.acc = (S.acc + arg) & 255; if (op === 'SUB') S.acc = (S.acc - arg) & 255;
      if (op === 'OUT') S.out.push(S.acc); if (op === 'JNZ' && S.acc !== 0) S.pc = arg; if (op === 'JMP') S.pc = arg;
      if (op === 'STORE') mem[arg] = ['DATA', S.acc];
    }
    return S.out;
  }
  L.cpuRun = cpuRun;
  T.cpu = function (el, cfg, opt = {}) {
    const progs = cfg.programs;
    let pi = 0, mem, S, sel = null;
    const load = () => { mem = Array.from({ length: 16 }, (_, i) => (progs[pi].code[i] ? progs[pi].code[i].slice() : ['HALT', 0])); S = { pc: 0, acc: 0, ir: null, phase: 'fetch', out: [], halted: false, steps: 0 }; };
    load();
    const enc = ([op, arg]) => (op === 'DATA' ? bits(arg, 8) : bits(OPS.indexOf(op), 4) + ' ' + bits(arg & 15, 4));
    const asm = ([op, arg]) => (op === 'DATA' ? `data ${arg}` : HAS_ARG[op] ? `${op} ${arg}` : op);
    if (opt.still) {
      el.innerHTML = fig(`<table class="mem"><tbody>${progs[0].code.map((c, i) => `<tr><td class="ad">${i}</td><td><code>${enc(c)}</code></td><td>${asm(c)}</td></tr>`).join('')}</tbody></table>`, cfg.caption);
      return;
    }
    el.innerHTML = fig(`${progs.length > 1 ? `<div class="seg" role="group" aria-label="Program">${progs.map((p, i) => `<button type="button" data-p="${i}">${esc(p.name)}</button>`).join('')}</div>` : ''}
      <div class="cpu"><div class="cpuregs"></div><table class="mem"><thead><tr><th>Address</th><th>Memory (bits)</th><th>Means</th></tr></thead><tbody></tbody></table></div>
      <div class="rbtns"><button type="button" class="btn primary" data-a="step">Step</button><button type="button" class="btn" data-a="run">Run to the end</button><button type="button" class="btn" data-a="reset">Reset</button>
      <button type="button" class="btn" data-a="minus" disabled>Number −</button><button type="button" class="btn" data-a="plus" disabled>Number +</button></div>
      <p class="gmsg" aria-live="polite"></p>`, cfg.caption) + '<div class="tk"></div>';
    const tasks = taskList(el.querySelector('.tk'), cfg.tasks || [], opt.onGoal || noop);
    let msg = cfg.intro || 'Press Step to watch one phase at a time: fetch, decode, execute.';
    function phase() {
      if (S.halted) return;
      S.steps++;
      if (S.phase === 'fetch') { S.ir = mem[S.pc].slice(); msg = `Fetch: copy memory ${S.pc} (${enc(S.ir)}) into the instruction register, then point the counter at ${(S.pc + 1) % 16}.`; S.pc = (S.pc + 1) % 16; S.phase = 'decode'; return; }
      if (S.phase === 'decode') { msg = `Decode: the first four bits ${enc(S.ir).slice(0, 4)} mean ${S.ir[0]}${HAS_ARG[S.ir[0]] ? `, and the last four mean the number ${S.ir[1]}` : ''}.`; S.phase = 'execute'; return; }
      const [op, arg] = S.ir;
      if (op === 'HALT' || op === 'DATA') { S.halted = true; msg = 'Execute: HALT. The computer stops.'; }
      else if (op === 'LOAD') { S.acc = arg; msg = `Execute: put ${arg} in the accumulator.`; }
      else if (op === 'ADD') { S.acc = (S.acc + arg) & 255; msg = `Execute: the adder adds ${arg}. The accumulator is now ${S.acc}.`; }
      else if (op === 'SUB') { S.acc = (S.acc - arg) & 255; msg = `Execute: subtract ${arg}. The accumulator is now ${S.acc}.`; }
      else if (op === 'OUT') { S.out.push(S.acc); msg = `Execute: send ${S.acc} to the output.`; }
      else if (op === 'JNZ') { if (S.acc !== 0) { S.pc = arg; msg = `Execute: the accumulator is not zero, so jump back to ${arg}.`; } else msg = 'Execute: the accumulator is zero, so carry on to the next instruction.'; }
      else if (op === 'JMP') { S.pc = arg; msg = `Execute: jump to ${arg}.`; }
      S.phase = 'fetch';
    }
    function draw() {
      el.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.p === pi)));
      el.querySelector('.cpuregs').innerHTML = `<div class="reg"><span class="rn">Program counter</span><code>${bits(S.pc, 4)}</code><span class="rv">${S.pc}</span></div>
        <div class="reg"><span class="rn">Instruction</span><code>${S.ir ? enc(S.ir) : '----'}</code><span class="rv">${S.ir ? asm(S.ir) : 'none'}</span></div>
        <div class="reg"><span class="rn">Accumulator</span><code>${bits(S.acc, 8)}</code><span class="rv">${S.acc}</span></div>
        <div class="reg"><span class="rn">Next phase</span><span class="rv">${S.halted ? 'stopped' : S.phase}</span></div>
        <div class="reg outr"><span class="rn">Output</span><span class="rv">${S.out.join(' ') || 'nothing yet'}</span></div>`;
      const used = Math.max(progs[pi].code.length, 1);
      el.querySelector('.mem tbody').innerHTML = mem.slice(0, used + 1).map((c, i) => `<tr class="${i === S.pc && !S.halted ? 'pc' : ''} ${i === sel ? 'sel' : ''}" data-cell="${i}"><td class="ad">${i}</td><td><code>${enc(c)}</code></td><td>${asm(c)}</td></tr>`).join('');
      const can = sel !== null && HAS_ARG[mem[sel][0]];
      el.querySelector('[data-a="minus"]').disabled = !can; el.querySelector('[data-a="plus"]').disabled = !can;
      el.querySelector('.gmsg').textContent = msg;
      tasks.check(t => { const c = t.check; return (c.prog === undefined || c.prog === pi) && (c.steps === undefined || S.steps >= c.steps) && (c.out === undefined || S.out.join(' ') === c.out) && (c.halted === undefined || S.halted); });
    }
    el.addEventListener('click', e => {
      const p = e.target.closest('[data-p]'); if (p) { pi = +p.dataset.p; sel = null; load(); msg = progs[pi].note || ''; return draw(); }
      const cell = e.target.closest('[data-cell]'); if (cell) { sel = +cell.dataset.cell; msg = HAS_ARG[mem[sel][0]] ? `Memory ${sel} selected. Use Number − and Number + to change its last four bits.` : 'That instruction has no number to change.'; return draw(); }
      const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
      const a = b.dataset.a;
      if (a === 'step') phase();
      if (a === 'run') { let n = 0; while (!S.halted && n++ < 600) phase(); if (!S.halted) msg = 'Stopped after 600 steps: the program may loop forever.'; }
      if (a === 'reset') { const keep = mem; load(); mem = keep; msg = 'Reset: counter to 0, accumulator to 0. The program in memory is kept.'; }
      if (a === 'minus' || a === 'plus') { mem[sel][1] = (mem[sel][1] + (a === 'plus' ? 1 : 15)) % 16; const keep = mem; const s = sel; load(); mem = keep; sel = s; msg = `Memory ${sel} now reads ${asm(mem[sel])}: ${enc(mem[sel])}. Program reset to the start.`; }
      draw();
    });
    draw();
  };

  /* ---------- chase: target rules in a maze ---------- */
  function maze(R, C) { const g = []; for (let r = 0; r < R; r++) { const row = []; for (let c = 0; c < C; c++) row.push(r === 0 || c === 0 || r === R - 1 || c === C - 1 || (r % 2 === 0 && c % 2 === 0) ? 1 : 0); g.push(row); } return g; }
  const DIRS = { up: [-1, 0], left: [0, -1], down: [1, 0], right: [0, 1] };
  const ORDER = ['up', 'left', 'down', 'right'];
  const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
  function chaseStep(G, ch, target) {
    let best = null, bd = Infinity;
    for (const d of ORDER) {
      if (ch.dir && d === OPP[ch.dir]) continue;
      const r = ch.r + DIRS[d][0], c = ch.c + DIRS[d][1];
      if (G[r][c]) continue;
      const dist = (r - target[0]) ** 2 + (c - target[1]) ** 2;
      if (dist < bd) { bd = dist; best = d; }
    }
    if (!best) best = OPP[ch.dir];
    ch.dir = best; ch.r += DIRS[best][0]; ch.c += DIRS[best][1];
  }
  function chaseTarget(kind, ch, P, R, C, home) {
    if (kind === 'direct') return [P.r, P.c];
    if (kind === 'ambush') { const d = DIRS[P.dir || 'left']; return [P.r + 4 * d[0], P.c + 4 * d[1]]; }
    if (kind === 'shy') return (ch.r - P.r) ** 2 + (ch.c - P.c) ** 2 > 16 ? [P.r, P.c] : home;
  }
  L.chase = { maze, chaseStep, chaseTarget };
  T.chase = function (el, cfg, opt = {}) {
    const R = 11, C = 15, G = maze(R, C);
    const KIND = { direct: { name: 'Direct', letter: 'D', note: 'aims at your square' }, ambush: { name: 'Ambusher', letter: 'A', note: 'aims four squares ahead of you' }, shy: { name: 'Shy', letter: 'S', note: 'chases when far, heads home when within four squares' } };
    const HOMES = [[1, 1], [1, C - 2], [R - 2, 1], [R - 2, C - 2]];
    let P, chasers, turns, caught, showT = true;
    const flags = { has: new Set(), maxTurns: 0, caught: false };
    function reset() { P = { r: 5, c: 7, dir: 'left' }; chasers = []; turns = 0; caught = false; }
    reset();
    function svgMaze(still) {
      const s = 24; let out = '';
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (G[r][c]) out += `<rect class="wall" x="${c * s}" y="${r * s}" width="${s}" height="${s}"/>`;
      if (showT && !still) chasers.forEach(ch => { const t = chaseTarget(ch.kind, ch, P, R, C, ch.home); out += `<g class="tgt k-${ch.kind}"><path d="M${t[1] * s + 5},${t[0] * s + 5} l14,14 M${t[1] * s + 19},${t[0] * s + 5} l-14,14"/></g>`; });
      out += `<circle class="you" cx="${P.c * s + 12}" cy="${P.r * s + 12}" r="9"/>`;
      chasers.forEach(ch => { out += `<rect class="chaser k-${ch.kind}" x="${ch.c * s + 3}" y="${ch.r * s + 3}" width="18" height="18"/><text class="cl" x="${ch.c * s + 12}" y="${ch.r * s + 17}" text-anchor="middle">${KIND[ch.kind].letter}</text>`; });
      return `<svg class="maze" viewBox="0 0 ${C * s} ${R * s}" role="img" aria-label="Maze with you and the chasers">${out}</svg>`;
    }
    if (opt.still) { (cfg.demo || ['direct', 'ambush']).forEach((k, i) => chasers.push({ kind: k, r: HOMES[i][0], c: HOMES[i][1], dir: null, home: HOMES[i] })); el.innerHTML = fig(svgMaze(true), cfg.caption); return; }
    el.innerHTML = fig(`<div class="mzwrap"></div><p class="gmsg" aria-live="polite"></p>
      <div class="pad4"><button type="button" class="btn" data-m="up" aria-label="Move up">▲</button><button type="button" class="btn" data-m="left" aria-label="Move left">◀</button><button type="button" class="btn" data-m="down" aria-label="Move down">▼</button><button type="button" class="btn" data-m="right" aria-label="Move right">▶</button></div>
      <div class="rbtns">${Object.entries(KIND).map(([k, v]) => `<button type="button" class="btn" data-add="${k}">Add ${v.name} (${v.letter})</button>`).join('')}<button type="button" class="btn" data-a="targets">Show targets: on</button><button type="button" class="btn" data-a="reset">Start over</button></div>
      <p class="hint">${Object.values(KIND).map(v => `${v.letter} = ${v.name}: ${v.note}.`).join(' ')} The X marks show where each chaser is aiming.</p>`, cfg.caption) + '<div class="tk"></div>';
    const tasks = taskList(el.querySelector('.tk'), cfg.tasks || [], opt.onGoal || noop);
    let msg = 'Add a chaser, then move with the arrows. Each time you move, every chaser moves one square.';
    function hit() { return chasers.some(ch => ch.r === P.r && ch.c === P.c); }
    function draw() {
      el.querySelector('.mzwrap').innerHTML = svgMaze(false);
      el.querySelector('[data-a="targets"]').textContent = 'Show targets: ' + (showT ? 'on' : 'off');
      el.querySelector('.gmsg').textContent = msg;
      tasks.check(t => { const c = t.check; return (c.has === undefined || flags.has.has(c.has)) && (c.turns === undefined || flags.maxTurns >= c.turns) && (c.endsWith === undefined || (caught || turns >= c.endsWith) && chasers.length >= 3); });
    }
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.add) {
        if (chasers.length >= 4) msg = 'Four chasers is the most.';
        else { const h = HOMES[chasers.length]; chasers.push({ kind: b.dataset.add, r: h[0], c: h[1], dir: null, home: h }); flags.has.add(b.dataset.add); msg = `${KIND[b.dataset.add].name} added in a corner.`; }
      }
      if (b.dataset.a === 'targets') showT = !showT;
      if (b.dataset.a === 'reset') { reset(); msg = 'Board cleared.'; }
      if (b.dataset.m && !caught) {
        const d = DIRS[b.dataset.m], r = P.r + d[0], c = P.c + d[1];
        if (G[r][c]) msg = 'A wall is in the way.';
        else {
          P.r = r; P.c = c; P.dir = b.dataset.m;
          if (hit()) caught = true;
          if (!caught) chasers.forEach(ch => chaseStep(G, ch, chaseTarget(ch.kind, ch, P, R, C, ch.home)));
          if (hit()) caught = true;
          turns++; if (chasers.length) flags.maxTurns = Math.max(flags.maxTurns, turns);
          msg = caught ? `Caught after ${turns} moves. Start over to try again.` : `Move ${turns}.`;
        }
      }
      draw();
    });
    draw();
  };

  /* ---------- ttt: game-tree search ---------- */
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const winner = b => { for (const [x, y, z] of LINES) if (b[x] && b[x] === b[y] && b[x] === b[z]) return b[x]; return b.every(Boolean) ? 'draw' : null; };
  function minimax(b, turn, depth, stats) { // score from O's view: +1 O wins, -1 X wins, 0 draw or unknown
    stats.n++;
    const w = winner(b);
    if (w === 'O') return 1; if (w === 'X') return -1; if (w === 'draw') return 0;
    if (depth === 0) return 0;
    let best = turn === 'O' ? -2 : 2;
    for (let i = 0; i < 9; i++) if (!b[i]) {
      b[i] = turn; const s = minimax(b, turn === 'O' ? 'X' : 'O', depth - 1, stats); b[i] = null;
      best = turn === 'O' ? Math.max(best, s) : Math.min(best, s);
    }
    return best;
  }
  function bestMove(b, depth) {
    const stats = { n: 0 }, scores = {};
    let best = -1, bs = -2;
    for (let i = 0; i < 9; i++) if (!b[i]) { b[i] = 'O'; const s = minimax(b, 'X', depth - 1, stats); b[i] = null; scores[i] = s; if (s > bs) { bs = s; best = i; } }
    return { move: best, scores, n: stats.n };
  }
  L.ttt = { winner, bestMove };
  T.ttt = function (el, cfg, opt = {}) {
    const DEPTHS = [[1, 'Looks 1 move ahead'], [2, 'Looks 2 moves ahead'], [9, 'Searches to the end']];
    let depth = cfg.depth || 9, b, last, over;
    const flags = { results: [] };
    const reset = () => { b = Array(9).fill(null); last = null; over = null; };
    reset();
    if (opt.still) {
      const pos = cfg.position || ['X', null, null, null, 'O', null, null, null, 'X'];
      const r = bestMove(pos.slice(), 9);
      el.innerHTML = fig(`<div class="tttwrap"><div class="ttt">${pos.map((v, i) => `<span class="cell">${v || `<small>${r.scores[i] === 1 ? 'win' : r.scores[i] === -1 ? 'lose' : 'draw'}</small>`}</span>`).join('')}</div></div>`, cfg.caption);
      return;
    }
    el.innerHTML = fig(`<div class="seg" role="group" aria-label="How far the computer looks">${DEPTHS.map(([d, t]) => `<button type="button" data-d="${d}">${t}</button>`).join('')}</div>
      <div class="tttwrap"><div class="ttt"></div><div class="tttinfo" aria-live="polite"></div></div>
      <div class="rbtns"><button type="button" class="btn" data-a="new">New game</button></div>`, cfg.caption) + '<div class="tk"></div>';
    const tasks = taskList(el.querySelector('.tk'), cfg.tasks || [], opt.onGoal || noop);
    function draw() {
      el.querySelectorAll('[data-d]').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.d === depth)));
      el.querySelector('.ttt').innerHTML = b.map((v, i) => `<button type="button" class="cell" data-i="${i}" ${v || over ? 'disabled' : ''} aria-label="${v || 'empty square ' + (i + 1)}">${v || (!over && last && last.scores[i] !== undefined ? `<small>${last.scores[i] === 1 ? 'win' : last.scores[i] === -1 ? 'lose' : 'draw'}</small>` : '')}</button>`).join('');
      el.querySelector('.tttinfo').innerHTML = over ? `<b>${over === 'draw' ? 'A draw.' : over === 'X' ? 'You win.' : 'The computer wins.'}</b> ${over === 'X' ? 'Its search was too shallow to see that coming.' : ''}`
        : last ? `You are X. The computer (O) checked <b>${last.n.toLocaleString()}</b> positions before its last move. The small words show what it expected from each square it could have taken.` : 'You are X and go first. Tap a square.';
      tasks.check(t => { const c = t.check; return flags.results.some(r => (c.depth === undefined || r.depth === c.depth) && (c.result === undefined || (c.result === 'notwin' ? r.w !== 'X' : r.w === c.result))); });
    }
    function end() { const w = winner(b); if (w) { over = w; flags.results.push({ depth, w }); } return w; }
    el.addEventListener('click', e => {
      const d = e.target.closest('[data-d]'); if (d) { depth = +d.dataset.d; reset(); return draw(); }
      if (e.target.closest('[data-a="new"]')) { reset(); return draw(); }
      const c = e.target.closest('[data-i]'); if (!c || over || b[+c.dataset.i]) return;
      b[+c.dataset.i] = 'X';
      if (!end()) { last = bestMove(b, depth); b[last.move] = 'O'; end(); }
      draw();
    });
    draw();
  };

  /* ---------- noise: why 4 is always 4 ---------- */
  function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  T.noise = function (el, cfg, opt = {}) {
    const word = cfg.bits || '0100';
    const n = 4;
    if (opt.still) {
      // A logic-analyzer trace: clock, then the stored bits of 2, 2 and 4 over a few ticks.
      const rows = cfg.trace;
      const W = 340, H = 30 * rows.length + 10, x0 = 70, dx = (W - x0 - 10) / rows[0].v.length;
      let svg = '';
      rows.forEach((row, k) => {
        const y = 10 + k * 30; let d = `M${x0},${y + (row.v[0] ? 0 : 18)}`;
        row.v.forEach((b, i) => { const yy = y + (b ? 0 : 18); d += ` V${yy} H${x0 + (i + 1) * dx}`; });
        svg += `<text class="lb" x="0" y="${y + 14}">${esc(row.name)}</text><path class="trace" d="${d}"/>`;
      });
      el.innerHTML = fig(`<svg class="la" viewBox="0 0 ${W} ${H}" role="img" aria-label="Logic analyzer trace">${svg}</svg>`, cfg.caption);
      return;
    }
    let amp = 0, parity = false;
    const flags = { clean: false, error: false, caught: false };
    el.innerHTML = fig(`<div class="nzwrap"></div><label class="sl" for="nz-${opt.id}"><span>Noise on the wire</span><output></output></label><input type="range" id="nz-${opt.id}" min="0" max="3" step="0.25" value="0">
      <div class="rbtns"><button type="button" class="btn" data-a="parity" aria-pressed="false">Parity check: off</button></div><p class="gmsg" aria-live="polite"></p>`, cfg.caption) + '<div class="tk"></div>';
    const tasks = taskList(el.querySelector('.tk'), cfg.tasks || [], opt.onGoal || noop);
    function draw() {
      const sent = [...word].map(Number); if (parity) sent.push(sent.reduce((a, b) => a ^ b, 0));
      const r = rng(7), per = 6, samples = [];
      sent.forEach(b => { for (let k = 0; k < per; k++) samples.push(b * 5 + (r() * 2 - 1) * amp); });
      const read = sent.map((_, i) => { const mid = samples[i * per + 3]; return mid > 2.5 ? 1 : 0; });
      const errs = read.filter((v, i) => v !== sent[i]).length;
      const dataRead = read.slice(0, n), wrong = dataRead.join('') !== word;
      const parityBad = parity && read.reduce((a, b) => a ^ b, 0) !== 0;
      const W = 340, H = 172, X0 = 30, sx = (W - X0 - 6) / samples.length, Y = v => 126 - v * 15;
      let svg = `<line class="axis" x1="${X0}" y1="${Y(0)}" x2="${W}" y2="${Y(0)}"/><line class="thr" x1="${X0}" y1="${Y(2.5)}" x2="${W}" y2="${Y(2.5)}"/><text class="lb" x="0" y="${Y(2.5) + 4}">2.5 V</text><text class="lb" x="0" y="${Y(5) + 4}">5 V</text><text class="lb" x="0" y="${Y(0) + 4}">0 V</text>`;
      svg += `<polyline class="sig" points="${samples.map((v, i) => `${(X0 + i * sx + sx / 2).toFixed(1)},${Y(Math.max(-1.5, Math.min(6.5, v))).toFixed(1)}`).join(' ')}"/>`;
      sent.forEach((b, i) => { const x = X0 + (i * per + 3) * sx + sx / 2; svg += `<circle class="rd ${read[i] !== b ? 'bad' : ''}" cx="${x}" cy="${Y(Math.max(-1.5, Math.min(6.5, samples[i * per + 3])))}" r="4"/><text class="lb ${read[i] !== b ? 'bad' : ''}" x="${x - 4}" y="168">${read[i]}</text>`; });
      el.querySelector('.nzwrap').innerHTML = `<svg class="nz" viewBox="0 0 ${W} ${H}" role="img" aria-label="Voltage on a wire with noise">${svg}</svg>
        <p class="readout">Sent <b>${sent.join('')}</b>${parity ? ' (last bit is parity)' : ''} · read <b>${read.join('')}</b> · data ${wrong ? 'WRONG: ' + parseInt(dataRead.join(''), 2) + ' instead of ' + parseInt(word, 2) : 'correct: ' + parseInt(word, 2)}${parity ? (parityBad ? ' · parity says: error detected' : ' · parity says: looks fine') : ''}</p>`;
      el.querySelector('.sl output').textContent = `±${amp.toFixed(2)} V`;
      el.querySelector('[data-a="parity"]').textContent = 'Parity check: ' + (parity ? 'on' : 'off');
      el.querySelector('[data-a="parity"]').setAttribute('aria-pressed', String(parity));
      el.querySelector('.gmsg').textContent = errs === 0 ? (amp ? 'The wire is noisy, but every reading lands on the right side of 2.5 V, so the bits are exact.' : 'A clean wire: 5 V means 1, 0 V means 0.') : `Noise pushed ${errs} reading${errs > 1 ? 's' : ''} across the 2.5 V line.${parity ? (parityBad ? ' Parity caught it: the receiver asks for the data again.' : ' Two flips cancel out in parity, which is why real memory uses stronger codes.') : ''}`;
      if (amp >= 1 && errs === 0) flags.clean = true;
      if (wrong) flags.error = true;
      if (parity && parityBad) flags.caught = true;
      tasks.check(t => Object.keys(t.check).every(k => flags[k]));
    }
    el.querySelector('input[type=range]').addEventListener('input', e => { amp = +e.target.value; draw(); });
    el.querySelector('[data-a="parity"]').addEventListener('click', () => { parity = !parity; draw(); });
    draw();
  };

  window.CodeLabHW = L;
  if (typeof module !== 'undefined') module.exports = L;
})();
