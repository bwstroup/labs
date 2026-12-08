/* Shared card engine: the shell (home, module, card and about screens) and the card format.
   Nothing here is specific to one app. The app passes its settings in window.MM_APP:
     { config: "content/app.json", topics: "content/topics/", store: "mm" }
   app.json lists the rungs, modules, starting levels and card order.
   Each topic card is one JSON file in the topics folder (see content/topics/README.md).
   Release 1.1.0 adds optional parts, so older cards render exactly as before:
     predict   {q, opts, a, why}       a guess before the lab (shown first)
     interactive.goal                  a lab challenge line; the tool calls opt.onGoal() when it is met
     interactive.tool other than graph an app tool registered in window.MMTools[name](el, cfg, opt)
     mechanism.equation {code, caption} a captioned code or path box instead of maths; equation and figure may be left out
     practice  {need, bank:[{q, opts, a, why}]}  fresh questions until `need` right in a row
     try.heading, mission.heading, mission.pad:false   labels and no Pencil pad for off-screen tasks
   Release 1.2.0 adds a settings file. Apps without one draw exactly as before.
     window.MM_APP = {settings: "settings.json"}  turns it on. See shared/engine/README.md for every field:
     engine version check, look (accents, title font, ground colours from design/tokens.json), block order,
     one part of the card per screen ("layout": "steps"), the address book (shared/content/index.json),
     link-out modules, module notices, KaTeX equations, generated practice, label-the-diagram missions,
     figures with credit lines, a credits list, and progress saved under labs:<app>:engine-v1. */
(function () {
  const ENGINE = 'v1', RELEASE = '1.4.0';
  const APP = window.MM_APP;
  const HERE = (document.currentScript && document.currentScript.src) || location.href;
  let S = null;            // the app's settings.json (1.2.0), or null for older apps
  let INDEX = { cards: {}, outside: {} }; // the shared address book
  let PLATE = null;        // label plate text for the current screen, framed apps only
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const view = $('#view');
  let CFG = null;
  const CARDS = {}; // id -> topic data
  const WIDE = matchMedia('(min-width: 700px)');

  const skey = k => (S ? `labs:${S.app}:engine-${ENGINE}:${k}` : APP.store + '-' + k);
  const store = {
    get(k, d) { try { const v = localStorage.getItem(skey(k)); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(skey(k), JSON.stringify(v)); } catch (e) {} }
  };
  const done = () => store.get('done', {});
  const flag = (k, id) => { const m = store.get(k, {}); m[id] = true; store.set(k, m); };

  /* A tool by name: the graph playground, or one an app registered in window.MMTools. */
  function mountTool(el, cfg, opt = {}) {
    if (!cfg) return;
    if (!cfg.tool || cfg.tool === 'graph') return window.MMGraph.mount(el, cfg, opt);
    const make = (window.MMTools || {})[cfg.tool];
    if (!make) { el.textContent = 'Unknown tool: ' + cfg.tool; return; }
    return make(el, cfg, opt);
  }

  /* 1.2.0: settings, the app's own scripts, the look and the address book */
  const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('could not load ' + src)); document.head.appendChild(s); });
  /* 1.4.0: an app's own scripts load with its version stamp in the address (models.js?v=v6-2026-12-08), so a phone
     never runs a script saved from an older version. The stamp comes from window.APP_VERSION, which sits below the
     engine in index.html, so wait until the page has been read. Without a stamp the address is unchanged. */
  const pageRead = () => document.readyState !== 'loading' ? Promise.resolve() : new Promise(ok => document.addEventListener('DOMContentLoaded', ok, { once: true }));
  const stamped = src => { const v = window.APP_VERSION; return v && v.version ? src + (src.includes('?') ? '&' : '?') + 'v=' + encodeURIComponent(v.version + '-' + (v.date || '')) : src; };
  function applyLook() {
    const L = S.look || {}, st = document.documentElement.style;
    if (L.accent1) st.setProperty('--a1', `var(--t-${L.accent1})`);
    if (L.accent2) st.setProperty('--a2', `var(--t-${L.accent2})`);
    if (L.accent2) st.setProperty('--a2-text', `var(--t-${L.accent2}-deep, var(--t-${L.accent2}))`);
    if (L.titleFont) {
      if (L.titleFont.css) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = L.titleFont.css; document.head.appendChild(l); }
      st.setProperty('--title-font', L.titleFont.family);
    }
    const g = L.ground || {}, day = [], dusk = [];
    for (const [name, v] of Object.entries(g)) { if (v.day) day.push(`--t-${name}:${v.day}`); if (v.dusk) dusk.push(`--t-${name}:${v.dusk}`); }
    if (day.length || dusk.length) {
      const css = document.createElement('style');
      css.textContent = `:root{${day.join(';')}}:root[data-theme=dusk]{${dusk.join(';')}}@media (prefers-color-scheme:dark){:root:not([data-theme=day]){${dusk.join(';')}}}`;
      document.head.appendChild(css);
    }
    setTheme(localStorage.getItem('labs:theme') || 'device');
    document.body.classList.add('framed');
  }
  function setTheme(v) {
    try { localStorage.setItem('labs:theme', v); } catch (e) {}
    if (v === 'day' || v === 'dusk') document.documentElement.dataset.theme = v; else delete document.documentElement.dataset.theme;
  }

  async function load() {
    if (APP.settings) {
      S = await (await fetch(APP.settings, { cache: 'no-cache' })).json();
      if (S.engine !== ENGINE) throw new Error(`this app was tested with engine ${S.engine}, but this page loads engine ${ENGINE}`);
      APP.config = S.config || 'content/app.json';
      APP.topics = S.topics || 'content/topics/';
      applyLook();
      await pageRead();
      for (const src of S.scripts || []) await loadScript(stamped(src));
    }
    try { INDEX = await (await fetch(new URL('../../content/index.json', HERE).href, { cache: 'no-cache' })).json(); } catch (e) { /* chips to other apps show as coming */ }
    const r = await fetch(APP.config, { cache: 'no-cache' });
    CFG = await r.json();
    if (S) { CFG.levels = CFG.levels || { L1: 'orientation', L2: 'mechanics', L3: 'rigor and frontier' }; CFG.comingText = CFG.comingText || 'Coming in a later stage'; }
    if (S && S.credits) { try { CFG.creditsList = await (await fetch(S.credits, { cache: 'no-cache' })).json(); } catch (e) { CFG.creditsList = []; } }
    const ids = Object.values(CFG.modules).flatMap(m => m.cards || []);
    await Promise.all(ids.map(async id => {
      const t = await (await fetch(APP.topics + id + '.json', { cache: 'no-cache' })).json();
      CARDS[id] = t;
    }));
  }

  const moduleOf = code => CFG.modules[code];
  const levelName = l => (CFG.levels[l] ? `${l} · ${CFG.levels[l]}` : l);
  const tiles = (ids) => `<span class="tiles" aria-label="${ids.filter(i => done()[i]).length} of ${ids.length} cards done">${ids.map(i => `<i class="${done()[i] ? 'on' : ''}"></i>`).join('')}</span>`;

  function link(ref) {
    if (CARDS[ref.id]) return `#/c/${ref.id}`;
    const code = ref.id.split('-')[0].toUpperCase();
    return CFG.modules[code] ? `#/m/${code}` : '#/';
  }

  /* 1.2.0: addresses. An id with slashes is app/module/card; one without is this app's card (as before). */
  function resolve(ref) {
    const id = ref.id || '';
    if (ref.status === 'coming') return { coming: true };
    if (!id.includes('/')) return CARDS[id] || !S ? { href: link(ref) } : { coming: true };
    const [app, mod, card] = id.split('/');
    if (S && app === S.app) {
      if (card && CARDS[card]) return { href: '#/c/' + card };
      if (!card && CFG.modules[mod]) return { href: '#/m/' + mod };
      return { coming: true };
    }
    const e = (INDEX.cards || {})[id] || (INDEX.outside || {})[id];
    if (!e) return { coming: true, app: (INDEX.apps || {})[app] };
    if (e.url) return { href: e.url, ext: true, app: e.app };
    return { href: `${(S && S.root) || '../'}${app}/#/c/${card}`, app: e.app };
  }
  const tagOf = id => (id.includes('/') ? id.split('/')[1] : id.split('-')[0].toUpperCase());
  function chip(ref, kind) {
    const r = resolve(ref);
    const lead = kind === 'need' ? 'Needs: ' : `<b>${esc(tagOf(ref.id || ''))}</b> `;
    const where = r.app && (!S || r.app !== CFG.title) ? ` <span class="in">in ${esc(r.app)}</span>` : '';
    if (r.coming) return `<span class="chip coming"><span>${lead}${esc(ref.label)}${where} <span class="in">· coming</span></span></span>`;
    return `<a class="chip${kind === 'need' ? ' need' : ''}" href="${esc(r.href)}"${r.ext ? ' target="_blank" rel="noopener"' : ''}><span>${lead}${esc(ref.label)}${where}${r.ext ? ' <span class="in">· opens outside</span>' : ''}</span></a>`;
  }

  /* ---------- Home ---------- */
  function home() {
    const rungs = CFG.rungs, side = CFG.side;
    const allTabs = WIDE.matches || !side ? rungs : [...rungs, side];
    let cur = store.get('rung', rungs[0].id);
    if (!allTabs.find(r => r.id === cur)) cur = rungs[0].id;
    const r = allTabs.find(x => x.id === cur);
    const tile = code => {
      const m = moduleOf(code), cards = m.cards || [];
      return `<a class="mod" href="#/m/${code}"><span class="code">${code}</span><span class="mt">${esc(m.title)}</span>
        <span class="meta">Starts at ${esc(levelName(m.start))}</span>
        <span class="meta">${cards.length ? cards.length + ' cards ' + tiles(cards) : m.elsewhere ? 'Lives in ' + esc(m.elsewhere.app) : esc(CFG.comingText)}</span></a>`;
    };
    const v = window.APP_VERSION;
    view.innerHTML = `<div class="home">
      <header class="apptitle"><h1><span class="w">${esc(CFG.title.toUpperCase())}</span><span class="s">${esc(CFG.subtitle)}</span></h1></header>
      <div class="homegrid"><section class="rungsec">
        <div class="rungtabs" role="tablist" aria-label="Rungs">${allTabs.map(x => `<button type="button" role="tab" data-rung="${x.id}" aria-selected="${x.id === cur}">${esc(x.name)}</button>`).join('')}</div>
        <h2 class="rungname">${esc(r.name)}</h2>
        <div class="mods">${r.modules.map(tile).join('')}</div>
      </section>
      ${WIDE.matches && side ? `<aside class="sidesec"><h2 class="rungname">${esc(side.name)}</h2><p class="hint">${esc(side.note || '')}</p><div class="mods">${side.modules.map(tile).join('')}</div></aside>` : ''}
      </div>
      <footer class="foot"><a href="#/about">About this app${v ? ` · ${esc(v.version)} · ${esc(v.date)}` : ''}</a></footer></div>`;
    view.querySelectorAll('[data-rung]').forEach(b => b.onclick = () => { store.set('rung', b.dataset.rung); home(); frame(); });
    PLATE = [CFG.title, CFG.subtitle || ''];
  }

  /* ---------- Module ---------- */
  function moduleScreen(code) {
    const m = moduleOf(code);
    if (!m) return home();
    const cards = m.cards || [];
    view.innerHTML = `<div class="module">
      <nav class="topbar"><a class="btn back" href="#/">Home</a></nav>
      <header class="mhead"><span class="code">${code}</span><h1>${esc(m.title)}</h1><p class="meta">Starts at ${esc(levelName(m.start))}</p>${m.intro ? `<p>${esc(m.intro)}</p>` : ''}</header>${m.notice ? `
      <p class="notice">${esc(m.notice)}</p>` : ''}
      ${m.elsewhere ? `<p class="elsewhere">This module lives in ${esc(m.elsewhere.app)}.${m.elsewhere.note ? ' ' + esc(m.elsewhere.note) : ''}</p><div class="chips linkouts">${(m.elsewhere.topics || []).map(p => chip(p, 'thread')).join('')}</div>` : cards.length ? `<ol class="cardlist">${cards.map((id, i) => { const t = CARDS[id]; return `<li><a href="#/c/${id}"><span class="num">${i + 1}</span><span class="ct">${esc(t.title)}</span><span class="lv">${t.level}</span><i class="tile ${done()[id] ? 'on' : ''}" aria-label="${done()[id] ? 'done' : 'not done yet'}"></i></a></li>`; }).join('')}</ol>`
        : `<p class="coming">${esc(CFG.comingText)}.</p>`}
    </div>`;
    PLATE = [`${code} · ${m.title}`, `${cards.length ? cards.length + ' cards' : m.elsewhere ? 'In ' + m.elsewhere.app : 'Starts at ' + m.start} · ${CFG.title}`];
  }

  /* ---------- Card ---------- */
  const eqbox = e => e.tex !== undefined
    ? `<figure class="eqbox"><div class="m" data-tex="${esc(e.tex)}">${esc(e.tex)}</div><figcaption>${esc(e.caption)}</figcaption></figure>`
    : e.code !== undefined
    ? `<figure class="eqbox codebox"><pre class="m">${esc(e.code)}</pre><figcaption>${esc(e.caption)}</figcaption></figure>`
    : `<figure class="eqbox"><div class="m">${e.html}</div><figcaption>${esc(e.caption)}</figcaption></figure>`;
  const optBtns = (opts, name) => `<div class="opts" role="group" aria-label="${name}">${opts.map((o, i) => `<button type="button" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;

  /* Predict: one guess, then the reason. Nothing is scored. */
  function mountPredict(sec, p) {
    sec.querySelectorAll('.opts button').forEach(b => b.onclick = () => {
      const i = +b.dataset.i;
      sec.querySelectorAll('.opts button').forEach(x => { x.disabled = true; x.classList.toggle('right', +x.dataset.i === p.a); x.classList.toggle('picked', x === b); });
      const why = sec.querySelector('.why');
      why.innerHTML = `<b>${i === p.a ? 'Good call.' : 'Not quite: it is “' + esc(p.opts[p.a]) + '”.'}</b> ${esc(p.why)}`;
      why.hidden = false;
    });
  }

  /* Practice: a fresh question from the bank each time, mastered at `need` right in a row. */
  function mountPractice(sec, id, pr) {
    const need = pr.need || 3, bank = pr.bank || [];
    const gen = pr.generator && (window.MMGenerators || {})[pr.generator];
    let streak = 0, last = -1;
    const mastered = () => !!store.get('mastered', {})[id];
    function ask() {
      let q;
      if (gen) q = gen();
      else {
        let k = Math.floor(Math.random() * bank.length);
        if (bank.length > 1 && k === last) k = (k + 1) % bank.length;
        last = k;
        q = bank[k];
      }
      if (q.answer !== undefined) return askNumber(q);
      sec.querySelector('.pbody').innerHTML = `<p class="pq">${esc(q.q)}</p>${optBtns(q.opts, 'Answers')}<p class="why" hidden></p>`;
      sec.querySelectorAll('.opts button').forEach(b => b.onclick = () => {
        const right = +b.dataset.i === q.a;
        streak = right ? streak + 1 : 0;
        if (streak >= need && !mastered()) flag('mastered', id);
        sec.querySelectorAll('.opts button').forEach(x => { x.disabled = true; x.classList.toggle('right', +x.dataset.i === q.a); x.classList.toggle('picked', x === b); });
        const why = sec.querySelector('.why');
        why.innerHTML = `<b>${right ? 'Right.' : 'Not this time: it is “' + esc(q.opts[q.a]) + '”.'}</b> ${esc(q.why || '')} <button type="button" class="btn nextq">Another question</button>`;
        why.hidden = false;
        why.querySelector('.nextq').onclick = ask;
        status();
      });
      status();
    }
    /* 1.2.0: a question with a number for an answer, checked within q.tol (default: exact to the decimals shown). */
    function askNumber(q) {
      sec.querySelector('.pbody').innerHTML = `<p class="pq">${esc(q.q)}</p><form class="numans"><label><span>Your answer${q.unit ? ' (' + esc(q.unit) + ')' : ''}</span><input type="text" inputmode="decimal" autocomplete="off" required></label><button type="submit" class="btn">Check</button></form><p class="why" hidden></p>`;
      const f = sec.querySelector('.numans');
      f.onsubmit = e => {
        e.preventDefault();
        const v = parseFloat(f.querySelector('input').value.replace('−', '-').replace(',', '.'));
        const right = isFinite(v) && Math.abs(v - q.answer) <= (q.tol ?? 1e-9);
        streak = right ? streak + 1 : 0;
        if (streak >= need && !mastered()) flag('mastered', id);
        f.querySelector('button').disabled = true; f.querySelector('input').readOnly = true;
        const why = sec.querySelector('.why');
        why.innerHTML = `<b>${right ? 'Right.' : 'Not this time: it is ' + esc(q.shown ?? String(q.answer)) + (q.unit ? ' ' + esc(q.unit) : '') + '.'}</b> ${esc(q.why || '')} <button type="button" class="btn nextq">Another question</button>`;
        why.hidden = false;
        why.querySelector('.nextq').onclick = ask;
        status();
      };
      status();
    }
    function status() {
      sec.querySelector('.pstat').innerHTML = mastered()
        ? `<i class="tile on"></i> Mastered. Keep going if you like. Streak: ${streak}`
        : `<span class="tiles">${Array.from({ length: need }, (_, i) => `<i class="${i < streak ? 'on' : ''}"></i>`).join('')}</span> ${streak} of ${need} right in a row`;
    }
    ask();
  }
  const steps = list => list.map(s => s.eq ? eqbox(s.eq) : `<p>${esc(s.t)}</p>`).join('');

  function cardScreen(id, part) {
    if (S && S.layout === 'steps') return stepsCard(id, part);
    const t = CARDS[id];
    if (!t) return home();
    const m = moduleOf(t.module), list = m.cards, i = list.indexOf(id);
    const prev = list[i - 1], next = list[i + 1];
    const isDone = !!done()[id];
    const chips = (t.prereqs || []).map(p => `<a class="chip need" href="${link(p)}">Needs: ${esc(p.label)}</a>`).join('');
    const wide = WIDE.matches;
    view.innerHTML = `<article class="card">
      <nav class="topbar"><a class="btn back" href="#/m/${t.module}">${t.module} cards</a><span class="pos">Card ${i + 1} of ${list.length}</span>
        <span class="pn">${prev ? `<a class="btn" href="#/c/${prev}" aria-label="Previous card">Previous</a>` : ''}${next ? `<a class="btn" href="#/c/${next}" aria-label="Next card">Next</a>` : ''}</span></nav>
      <header class="chead"><h1>${esc(t.title)}</h1><div class="chips"><span class="lv" title="${esc(levelName(t.level))}">${t.level}</span>${chips}</div></header>
      <div class="cgrid"><div class="ccol">
        ${t.predict ? `<section class="sec predict"><h2>Predict</h2><p>${esc(t.predict.q)}</p>${optBtns(t.predict.opts, 'Your guess')}<p class="why" hidden></p></section>` : ''}
        <section class="sec inter" aria-label="Interactive">${t.interactive.goal ? `<h2>Lab</h2><p class="goal"><i class="tile ${store.get('lab', {})[id] ? 'on' : ''}"></i> ${esc(t.interactive.goal)}</p>` : ''}<div class="tool"></div></section>
        <section class="sec idea"><h2>The idea</h2>${t.idea.map(l => `<p>${esc(l)}</p>`).join('')}</section>
        <section class="sec mech"><h2>How it works</h2>${t.mechanism.text.map(l => `<p>${esc(l)}</p>`).join('')}
          ${t.mechanism.equation || t.mechanism.figure ? `<div class="eqrow${t.mechanism.figure ? '' : ' one'}">${t.mechanism.equation ? eqbox(t.mechanism.equation) : ''}${t.mechanism.figure ? '<div class="still"></div>' : ''}</div>` : ''}</section>
      </div><div class="ccol">
        <section class="sec try"><h2>${esc(t.try.heading || 'Try it')}</h2><p>${esc(t.try.q)}</p><details><summary>Show the answer</summary><div class="rev">${t.try.a.map(a => typeof a === 'string' ? `<p>${esc(a)}</p>` : eqbox(a.eq)).join('')}</div></details></section>
        ${t.practice ? `<section class="sec practice"><h2>Practice</h2><p class="pstat"></p><div class="pbody"></div></section>` : ''}
        <section class="sec mission"><h2>${esc(t.mission.heading || 'Pencil mission')}</h2><p>${esc(t.mission.task)}</p>
          ${t.mission.pad === false ? '' : wide ? '<div class="padwrap"></div>' : '<p class="hint">Best done on the iPad with the Pencil. Paper works too.</p>'}
          <details><summary>Show the worked solution</summary><div class="rev">${steps(t.mission.solution)}</div></details></section>
        <section class="sec threads"><h2>Threads</h2><div class="chips">${(t.threads || []).map(p => `<a class="chip" href="${link(p)}"><b>${esc(p.id.split('-')[0].toUpperCase())}</b> ${esc(p.label)}</a>`).join('')}</div></section>
        <section class="sec reading"><h2>Reading</h2><ul>${(t.reading || []).map(r => `<li>${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.cite)}</a>` : esc(r.cite)}${r.note ? `<span class="note">${esc(r.note)}</span>` : ''}</li>`).join('')}</ul></section>
        <div class="donebar"><button type="button" class="donebtn" aria-pressed="${isDone}">${isDone ? '<i class="tile on"></i>Done. Tap to undo.' : '<i class="tile"></i>Mark this card done'}</button></div>
        <nav class="bottomnav">${prev ? `<a class="btn" href="#/c/${prev}">Previous: ${esc(CARDS[prev].title)}</a>` : '<span></span>'}${next ? `<a class="btn" href="#/c/${next}">Next: ${esc(CARDS[next].title)}</a>` : `<a class="btn" href="#/m/${t.module}">Back to ${t.module} cards</a>`}</nav>
      </div></div></article>`;
    mountTool($('.inter .tool', view), t.interactive, {
      store: { get: store.get, set: store.set }, id,
      onGoal() { if (store.get('lab', {})[id]) return; flag('lab', id); const g = $('.goal .tile', view); if (g) g.classList.add('on'); }
    });
    if (t.mechanism.figure) mountTool($('.still', view), t.mechanism.figure, { still: true });
    if (t.predict) mountPredict($('.predict', view), t.predict);
    if (t.practice) mountPractice($('.practice', view), id, t.practice);
    if (wide && t.mission.pad !== false) window.MMPad.mount($('.padwrap', view), APP.store + '-pad-' + id);
    $('.donebtn', view).onclick = () => { const d = done(); if (d[id]) delete d[id]; else d[id] = true; store.set('done', d); cardScreen(id); };
    if (window.MMTex) window.MMTex.renderAll(view);
  }

  /* ---------- 1.2.0: one part of the card per screen ---------- */
  const BLOCK_NAMES = { predict: 'Predict', interactive: 'Model', figure: 'Figure', idea: 'The idea', mechanism: 'How it works', try: 'Try it', practice: 'Practice', mission: 'Pencil mission', extend: 'Extend', threads: 'Threads', reading: 'Reading' };
  const DEFAULT_BLOCKS = ['interactive', 'idea', 'mechanism', 'try', 'mission', 'threads', 'reading'];
  const VISUAL = new Set(['interactive', 'figure']);
  const hasBlock = (t, b) => (b === 'threads' || b === 'reading' ? (t[b] || []).length > 0 : !!t[b]);
  const tries = t => (Array.isArray(t.try) ? t.try : [t.try]);
  const picture = (f, cls = '') => `<figure class="fig pic ${cls}"><img src="${esc(f.src)}" alt="${esc(f.alt || '')}" loading="lazy"><figcaption>${esc(f.caption || '')}${f.credit ? `<span class="credit">${esc(f.credit)}</span>` : ''}</figcaption></figure>`;
  const visualOf = (f, cls) => (!f ? '' : f.src ? picture(f) : `<div class="${cls}"></div>`);

  function blockHTML(b, t, name) {
    const h = `<h2>${esc(name)}</h2>`;
    switch (b) {
      case 'predict': return `${h}<p>${esc(t.predict.q)}</p>${optBtns(t.predict.opts, 'Your guess')}<p class="why" hidden></p>`;
      case 'interactive': return `${t.interactive.goal ? `<h2>${esc(name)}</h2><p class="goal"><i class="tile ${store.get('lab', {})[t.id] ? 'on' : ''}"></i> ${esc(t.interactive.goal)}</p>` : `<h2 class="vh">${esc(name)}</h2>`}<div class="tool"></div>`;
      case 'figure': return `<h2 class="vh">${esc(name)}</h2>${visualOf(t.figure, 'still figtool')}`;
      case 'idea': return `${h}${t.idea.map(l => `<p>${esc(l)}</p>`).join('')}`;
      case 'mechanism': {
        const M = t.mechanism, eqs = M.equations || (M.equation ? [M.equation] : []);
        return `${h}${(M.text || []).map(l => `<p>${esc(l)}</p>`).join('')}${eqs.map(eqbox).join('')}${visualOf(M.figure, 'still mechfig')}${(M.after || []).map(l => `<p>${esc(l)}</p>`).join('')}`;
      }
      case 'try': return `${h}${tries(t).map(q => `<div class="tryq"><p>${esc(q.q)}</p><details><summary>Show the answer</summary><div class="rev">${q.a.map(a => typeof a === 'string' ? `<p>${esc(a)}</p>` : eqbox(a.eq)).join('')}</div></details></div>`).join('')}`;
      case 'practice': return `${h}<p class="pstat"></p><div class="pbody"></div>`;
      case 'mission': {
        const M = t.mission, wide = WIDE.matches;
        return `${h}<p>${esc(M.task)}</p>
          ${M.pad === false ? '' : wide ? '<div class="padwrap"></div>' : `<p class="hint">Best done on the iPad with the Pencil.${M.figure ? ' The blank figure is below; paper works too.' : ' Paper works too.'}</p>${M.figure && !wide ? picture({ ...M.figure, caption: M.figure.caption || 'The figure to label.' }) : ''}`}
          ${M.answer ? `<details><summary>Show the answer figure</summary><div class="rev">${picture(M.answer)}</div></details>` : ''}
          ${(M.solution || []).length ? `<details><summary>Show the worked solution</summary><div class="rev">${steps(M.solution)}</div></details>` : ''}`;
      }
      case 'extend': return `${h}${(t.extend.text || []).map(l => `<p>${esc(l)}</p>`).join('')}<div class="chips">${(t.extend.links || []).map(p => chip(p, 'thread')).join('')}</div>`;
      case 'threads': return `${h}<div class="chips">${t.threads.map(p => chip(p, 'thread')).join('')}</div>`;
      case 'reading': return `${h}<ul>${t.reading.map(r => `<li>${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.cite)}</a>` : esc(r.cite)}${r.note ? `<span class="note">${esc(r.note)}</span>` : ''}</li>`).join('')}</ul>`;
    }
    return '';
  }

  function mountBlock(b, t, sec) {
    const id = t.id;
    if (b === 'interactive') mountTool($('.tool', sec), t.interactive, {
      store: { get: store.get, set: store.set }, id,
      onGoal() { if (store.get('lab', {})[id]) return; flag('lab', id); const g = $('.goal .tile', sec); if (g) g.classList.add('on'); }
    });
    if (b === 'figure' && !t.figure.src) mountTool($('.figtool', sec), t.figure, { still: true });
    if (b === 'mechanism' && t.mechanism.figure && !t.mechanism.figure.src) mountTool($('.mechfig', sec), t.mechanism.figure, { still: true });
    if (b === 'predict') mountPredict(sec, t.predict);
    if (b === 'practice') mountPractice(sec, id, t.practice);
    if (b === 'mission' && WIDE.matches && t.mission.pad !== false) {
      const M = t.mission;
      window.MMPad.mount($('.padwrap', sec), skey('pad-' + id), { figure: M.figure, labels: M.labels, tolerance: M.tolerance });
    }
  }

  /* Hand-built SVG figures are placed inline, so their lines can use the theme's colours (var(--ink) and so on)
     and change with Day and Dusk. Scripts and event attributes are removed. */
  const SVGS = {};
  function inlineSvgs(root) {
    root.querySelectorAll('img[src$=".svg"]').forEach(async img => {
      const src = img.getAttribute('src');
      try {
        SVGS[src] = SVGS[src] || fetch(src, { cache: 'no-cache' }).then(r => (r.ok ? r.text() : Promise.reject(new Error(r.status))));
        const doc = new DOMParser().parseFromString(await SVGS[src], 'image/svg+xml');
        const svg = doc.documentElement;
        if (svg.nodeName !== 'svg') return;
        svg.querySelectorAll('script,foreignObject').forEach(n => n.remove());
        svg.querySelectorAll('*').forEach(n => [...n.attributes].forEach(a => { if (/^on/i.test(a.name) || /javascript:/i.test(a.value)) n.removeAttribute(a.name); }));
        svg.removeAttribute('width'); svg.removeAttribute('height');
        svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', img.alt || '');
        svg.setAttribute('class', (img.getAttribute('class') || '') + ' svgfig');
        if (img.isConnected) img.replaceWith(document.importNode(svg, true));
      } catch (e) { /* the <img> stays: the figure still shows, in its own colours */ }
    });
  }

  function stepsCard(id, part) {
    const t = CARDS[id];
    if (!t) return home();
    const m = moduleOf(t.module), list = m.cards, i = list.indexOf(id);
    const prev = list[i - 1], next = list[i + 1];
    const names = { ...BLOCK_NAMES, ...(S.blockNames || {}) };
    const nm = b => (b === 'try' && !Array.isArray(t.try) && t.try.heading) || (b === 'mission' && t.mission.heading) || names[b];
    const order = (S.blocks || DEFAULT_BLOCKS).filter(b => hasBlock(t, b));
    const pin = matchMedia('(min-width: 900px)').matches && VISUAL.has(order[0]) ? order[0] : null;
    const parts = pin ? order.slice(1) : order;
    const k = Math.max(0, parts.indexOf(part));
    const cur = parts[k], showPin = pin && cur !== 'mission';
    const isDone = !!done()[id], last = k === parts.length - 1;
    const stepLink = (j, label) => `<a class="btn" href="#/c/${id}/${parts[j]}">${label}</a>`;
    view.innerHTML = `<article class="card steps">
      <nav class="topbar"><a class="btn back" href="#/m/${t.module}">${t.module} cards</a><span class="pos">Card ${i + 1} of ${list.length}</span>
        <span class="pn">${prev ? `<a class="btn" href="#/c/${prev}" aria-label="Previous card">Previous card</a>` : ''}${next ? `<a class="btn" href="#/c/${next}" aria-label="Next card">Next card</a>` : ''}</span></nav>
      <header class="chead"><h1>${esc(t.title)}</h1><div class="chips"><span class="lv" title="${esc(levelName(t.level))}">${t.level}</span>${(t.prereqs || []).map(p => chip(p, 'need')).join('')}</div></header>
      ${m.notice ? `<p class="notice">${esc(m.notice)}</p>` : ''}
      <div class="sgrid${showPin ? ' pinned' : ''}">
        ${showPin ? `<section class="sec pinpane ${pin}">${blockHTML(pin, t, nm(pin))}</section>` : ''}
        <div class="stepcol">
          <nav class="steptabs" aria-label="Parts of this card">${parts.map((b, j) => `<a href="#/c/${id}/${b}"${j === k ? ' aria-current="step"' : ''}>${j + 1}. ${esc(nm(b))}</a>`).join('')}</nav>
          <section class="sec step ${cur}">${blockHTML(cur, t, nm(cur))}</section>
          ${last ? `<div class="donebar"><button type="button" class="donebtn" aria-pressed="${isDone}">${isDone ? '<i class="tile on"></i>Done. Tap to undo.' : '<i class="tile"></i>Mark this card done'}</button></div>` : ''}
          <nav class="stepnav">${k > 0 ? stepLink(k - 1, 'Back: ' + esc(nm(parts[k - 1]))) : '<span></span>'}${!last ? stepLink(k + 1, 'Next: ' + esc(nm(parts[k + 1]))) : next ? `<a class="btn" href="#/c/${next}">Next card: ${esc(CARDS[next].title)}</a>` : `<a class="btn" href="#/m/${t.module}">Back to ${t.module} cards</a>`}</nav>
        </div>
      </div></article>`;
    if (showPin) mountBlock(pin, t, $('.pinpane', view));
    mountBlock(cur, t, $('.step', view));
    const db = $('.donebtn', view);
    if (db) db.onclick = () => { const d = done(); if (d[id]) delete d[id]; else d[id] = true; store.set('done', d); stepsCard(id, cur); frame(); };
    if (window.MMTex) window.MMTex.renderAll(view);
    inlineSvgs(view);
    PLATE = [`${t.module} · ${i + 1}  ${t.title}`, `${m.title} · ${CFG.title}`];
  }

  /* ---------- About ---------- */
  function about() {
    const v = window.APP_VERSION || {};
    view.innerHTML = `<div class="about"><nav class="topbar"><a class="btn back" href="#/">Home</a></nav>
      <h1>About ${esc(CFG.title)}</h1>
      <p class="stamp">Version ${esc(v.version || '?')} · ${esc(v.date || '?')}</p>
      ${(CFG.about || []).map(p => `<p>${esc(p)}</p>`).join('')}
      <h2>Levels</h2><ul>${Object.entries(CFG.levels).map(([k, n]) => `<li><b>${k}</b> ${esc(n)}</li>`).join('')}</ul>${S ? aboutMore() : ''}</div>`;
    if (S) view.querySelectorAll('[data-theme-set]').forEach(b => b.onclick = () => { setTheme(b.dataset.themeSet); about(); frame(); });
    PLATE = ['About', CFG.title];
  }
  function aboutMore() {
    const th = localStorage.getItem('labs:theme') || 'device';
    const credits = CFG.creditsList || [];
    return `<h2>Colours</h2><div class="seg" role="group" aria-label="Colours">${[['device', 'Match this device'], ['day', 'Day (light)'], ['dusk', 'Dusk (dark)']].map(([v, l]) => `<button type="button" data-theme-set="${v}" aria-pressed="${th === v}">${l}</button>`).join('')}</div>
      <h2>Credits</h2>${credits.length ? `<ul class="credits">${credits.map(c => `<li><b>${esc(c.what)}</b><span class="note">${esc(c.credit)}${c.license ? ' · ' + esc(c.license) : ''}${c.url ? ` · <a href="${esc(c.url)}" target="_blank" rel="noopener">source</a>` : ''}</span></li>`).join('')}</ul>` : '<p>No outside images or text yet.</p>'}
      <p class="stamp">Engine ${ENGINE} · release ${RELEASE}</p>`;
  }

  /* Framed apps: the screen becomes the paper inside the mat, with a label plate under it. */
  function frame() {
    if (!S) return;
    const paper = document.createElement('div');
    paper.className = 'paper';
    while (view.firstChild) paper.appendChild(view.firstChild);
    view.appendChild(paper);
    if (PLATE) { const pl = document.createElement('p'); pl.className = 'plate'; pl.innerHTML = `<b>${esc(PLATE[0])}</b><span>${esc(PLATE[1])}</span>`; view.appendChild(pl); }
  }

  /* ---------- Back button after following a chip (1.3.0, settings "backButton": true) ----------
     Tapping a chip to another card or module in this app remembers where you were.
     A "Back to ..." button then sits at the top of every screen until you use it or go Home. */
  const TRAIL_KEY = () => 'labs:' + ((S && S.app) || APP.store || 'app') + ':trail';
  const trail = {
    get() { try { return JSON.parse(sessionStorage.getItem(TRAIL_KEY()) || '[]'); } catch (e) { return []; } },
    set(v) { try { sessionStorage.setItem(TRAIL_KEY(), JSON.stringify(v.slice(-10))); } catch (e) {} }
  };
  function hereName() {
    const h = location.hash.replace(/^#\/?/, '').split('/');
    if (h[0] === 'c' && CARDS[h[1]]) return CARDS[h[1]].title;
    if (h[0] === 'm' && CFG.modules[h[1]]) return `${h[1]} · ${CFG.modules[h[1]].title}`;
    if (h[0] === 'about') return 'About';
    return 'Home';
  }
  view.addEventListener('click', e => {
    if (!(S && S.backButton)) return;
    const a = e.target.closest('a');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (a.classList.contains('backto')) { const tr = trail.get(); tr.pop(); trail.set(tr); return; }
    if (a.classList.contains('chip') && href.startsWith('#/') && href !== location.hash) {
      const tr = trail.get(); tr.push({ hash: location.hash || '#/', label: hereName() }); trail.set(tr);
    }
  }, true);
  function backBar() {
    if (!(S && S.backButton)) return;
    const h = location.hash || '#/';
    let tr = trail.get();
    if (h === '#/' || h === '#') tr = [];                       // Home starts afresh
    while (tr.length && tr[tr.length - 1].hash === h) tr.pop(); // came back another way
    trail.set(tr);
    if (!tr.length) return;
    const top = tr[tr.length - 1], bar = document.createElement('nav');
    bar.className = 'backbar';
    bar.innerHTML = `<a class="btn backto" href="${esc(top.hash)}">Back to ${esc(top.label)}</a>`;
    view.insertBefore(bar, view.firstChild);
  }

  /* ---------- Router ---------- */
  function route() {
    const h = location.hash.replace(/^#\/?/, '').split('/');
    view.classList.remove('in'); void view.offsetWidth; view.classList.add('in');
    if (h[0] === 'm') moduleScreen(h[1]);
    else if (h[0] === 'c') cardScreen(h[1], h[2]);
    else if (h[0] === 'about') about();
    else home();
    backBar();
    frame();
    window.scrollTo(0, 0);
    const h1 = view.querySelector('h1'); if (h1) document.title = (h[0] ? h1.textContent + ' · ' : '') + CFG.title;
  }

  load().then(() => {
    window.addEventListener('hashchange', route);
    WIDE.addEventListener('change', route);
    route();
  }).catch(err => {
    view.innerHTML = `<p class="err">Could not load the cards. Check the connection and reload. (${esc(err.message)})</p>`;
  });
  window.MMEngine = { cards: CARDS, mountTool, resolve, ENGINE, RELEASE, get config() { return CFG; }, get settings() { return S; } };
})();
