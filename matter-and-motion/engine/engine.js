/* Shared card engine: the shell (home, module, card and about screens) and the card format.
   Nothing here is specific to one app. The app passes its settings in window.MM_APP:
     { config: "content/app.json", topics: "content/topics/", store: "mm" }
   app.json lists the rungs, modules, starting levels and card order.
   Each topic card is one JSON file in the topics folder (see content/topics/README.md). */
(function () {
  const APP = window.MM_APP;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const view = $('#view');
  let CFG = null;
  const CARDS = {}; // id -> topic data
  const WIDE = matchMedia('(min-width: 700px)');

  const store = {
    get(k, d) { try { const v = localStorage.getItem(APP.store + '-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(APP.store + '-' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const done = () => store.get('done', {});

  async function load() {
    const r = await fetch(APP.config, { cache: 'no-cache' });
    CFG = await r.json();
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

  /* ---------- Home ---------- */
  function home() {
    const rungs = CFG.rungs, side = CFG.side;
    const allTabs = WIDE.matches ? rungs : [...rungs, side];
    let cur = store.get('rung', rungs[0].id);
    if (!allTabs.find(r => r.id === cur)) cur = rungs[0].id;
    const r = allTabs.find(x => x.id === cur);
    const tile = code => {
      const m = moduleOf(code), cards = m.cards || [];
      return `<a class="mod" href="#/m/${code}"><span class="code">${code}</span><span class="mt">${esc(m.title)}</span>
        <span class="meta">Starts at ${esc(levelName(m.start))}</span>
        <span class="meta">${cards.length ? cards.length + ' cards ' + tiles(cards) : esc(CFG.comingText)}</span></a>`;
    };
    const v = window.APP_VERSION;
    view.innerHTML = `<div class="home">
      <header class="apptitle"><h1><span class="w">${esc(CFG.title.toUpperCase())}</span><span class="s">${esc(CFG.subtitle)}</span></h1></header>
      <div class="homegrid"><section class="rungsec">
        <div class="rungtabs" role="tablist" aria-label="Rungs">${allTabs.map(x => `<button type="button" role="tab" data-rung="${x.id}" aria-selected="${x.id === cur}">${esc(x.name)}</button>`).join('')}</div>
        <h2 class="rungname">${esc(r.name)}</h2>
        <div class="mods">${r.modules.map(tile).join('')}</div>
      </section>
      ${WIDE.matches ? `<aside class="sidesec"><h2 class="rungname">${esc(side.name)}</h2><p class="hint">${esc(side.note || '')}</p><div class="mods">${side.modules.map(tile).join('')}</div></aside>` : ''}
      </div>
      <footer class="foot"><a href="#/about">About this app${v ? ` · ${esc(v.version)} · ${esc(v.date)}` : ''}</a></footer></div>`;
    view.querySelectorAll('[data-rung]').forEach(b => b.onclick = () => { store.set('rung', b.dataset.rung); home(); });
  }

  /* ---------- Module ---------- */
  function moduleScreen(code) {
    const m = moduleOf(code);
    if (!m) return home();
    const cards = m.cards || [];
    view.innerHTML = `<div class="module">
      <nav class="topbar"><a class="btn back" href="#/">Home</a></nav>
      <header class="mhead"><span class="code">${code}</span><h1>${esc(m.title)}</h1><p class="meta">Starts at ${esc(levelName(m.start))}</p>${m.intro ? `<p>${esc(m.intro)}</p>` : ''}</header>
      ${cards.length ? `<ol class="cardlist">${cards.map((id, i) => { const t = CARDS[id]; return `<li><a href="#/c/${id}"><span class="num">${i + 1}</span><span class="ct">${esc(t.title)}</span><span class="lv">${t.level}</span><i class="tile ${done()[id] ? 'on' : ''}" aria-label="${done()[id] ? 'done' : 'not done yet'}"></i></a></li>`; }).join('')}</ol>`
        : `<p class="coming">${esc(CFG.comingText)}.</p>`}
    </div>`;
  }

  /* ---------- Card ---------- */
  const eqbox = e => `<figure class="eqbox"><div class="m">${e.html}</div><figcaption>${esc(e.caption)}</figcaption></figure>`;
  const steps = list => list.map(s => s.eq ? eqbox(s.eq) : `<p>${esc(s.t)}</p>`).join('');

  function cardScreen(id) {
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
        <section class="sec inter" aria-label="Interactive"><div class="tool"></div></section>
        <section class="sec idea"><h2>The idea</h2>${t.idea.map(l => `<p>${esc(l)}</p>`).join('')}</section>
        <section class="sec mech"><h2>How it works</h2>${t.mechanism.text.map(l => `<p>${esc(l)}</p>`).join('')}
          <div class="eqrow">${eqbox(t.mechanism.equation)}<div class="still"></div></div></section>
      </div><div class="ccol">
        <section class="sec try"><h2>Try it</h2><p>${esc(t.try.q)}</p><details><summary>Show the answer</summary><div class="rev">${t.try.a.map(a => typeof a === 'string' ? `<p>${esc(a)}</p>` : eqbox(a.eq)).join('')}</div></details></section>
        <section class="sec mission"><h2>Pencil mission</h2><p>${esc(t.mission.task)}</p>
          ${wide ? '<div class="padwrap"></div>' : '<p class="hint">Best done on the iPad with the Pencil. Paper works too.</p>'}
          <details><summary>Show the worked solution</summary><div class="rev">${steps(t.mission.solution)}</div></details></section>
        <section class="sec threads"><h2>Threads</h2><div class="chips">${(t.threads || []).map(p => `<a class="chip" href="${link(p)}"><b>${esc(p.id.split('-')[0].toUpperCase())}</b> ${esc(p.label)}</a>`).join('')}</div></section>
        <section class="sec reading"><h2>Reading</h2><ul>${(t.reading || []).map(r => `<li>${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.cite)}</a>` : esc(r.cite)}${r.note ? `<span class="note">${esc(r.note)}</span>` : ''}</li>`).join('')}</ul></section>
        <div class="donebar"><button type="button" class="donebtn" aria-pressed="${isDone}">${isDone ? '<i class="tile on"></i>Done. Tap to undo.' : '<i class="tile"></i>Mark this card done'}</button></div>
        <nav class="bottomnav">${prev ? `<a class="btn" href="#/c/${prev}">Previous: ${esc(CARDS[prev].title)}</a>` : '<span></span>'}${next ? `<a class="btn" href="#/c/${next}">Next: ${esc(CARDS[next].title)}</a>` : `<a class="btn" href="#/m/${t.module}">Back to ${t.module} cards</a>`}</nav>
      </div></div></article>`;
    window.MMGraph.mount($('.inter .tool', view), t.interactive);
    window.MMGraph.mount($('.still', view), t.mechanism.figure, { still: true });
    if (wide) window.MMPad.mount($('.padwrap', view), APP.store + '-pad-' + id);
    $('.donebtn', view).onclick = () => { const d = done(); if (d[id]) delete d[id]; else d[id] = true; store.set('done', d); cardScreen(id); };
  }

  /* ---------- About ---------- */
  function about() {
    const v = window.APP_VERSION || {};
    view.innerHTML = `<div class="about"><nav class="topbar"><a class="btn back" href="#/">Home</a></nav>
      <h1>About ${esc(CFG.title)}</h1>
      <p class="stamp">Version ${esc(v.version || '?')} · ${esc(v.date || '?')}</p>
      ${(CFG.about || []).map(p => `<p>${esc(p)}</p>`).join('')}
      <h2>Levels</h2><ul>${Object.entries(CFG.levels).map(([k, n]) => `<li><b>${k}</b> ${esc(n)}</li>`).join('')}</ul></div>`;
  }

  /* ---------- Router ---------- */
  function route() {
    const h = location.hash.replace(/^#\/?/, '').split('/');
    view.classList.remove('in'); void view.offsetWidth; view.classList.add('in');
    if (h[0] === 'm') moduleScreen(h[1]);
    else if (h[0] === 'c') cardScreen(h[1]);
    else if (h[0] === 'about') about();
    else home();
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
  window.MMEngine = { cards: CARDS, get config() { return CFG; } };
})();
