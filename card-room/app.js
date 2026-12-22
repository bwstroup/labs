'use strict';
/* Card Room: Bryan's flashcards, drawn from his own apps.
   Content lives in decks/*.json (one per bucket) and in the generators
   (arith.js, music.js). This file is the engine: screens, sessions, spacing. */
(function () {
  const TILES = [
    { id: 'math', name: 'Math', line: 'Facts, shapes, trig, calculus and special numbers', decks:
      ['math-add', 'math-sub', 'math-mul', 'math-div', 'math-number', 'math-algebra', 'math-shapes', 'math-trig', 'math-calculus', 'math-linalg', 'math-stats', 'math-structures', 'math-special'] },
    { id: 'language', name: 'Language', line: 'Japanese, the sounds of languages, Toki Pona and English words', decks:
      ['lang-hiragana', 'lang-katakana', 'lang-kanji-n5', 'lang-kanji-n4', 'lang-kanji-n3', 'lang-jp-words', 'lang-sounds', 'lang-tokipona', 'lang-wordplay', 'lang-origins'] },
    { id: 'arts', name: 'Arts', line: 'Paintings, eras, composers, chords and music terms', decks:
      ['arts-paintings', 'arts-eras', 'arts-looking', 'arts-chords', 'arts-staff', 'arts-keys', 'arts-terms', 'arts-composers', 'arts-messiaen', 'arts-literature'] },
    { id: 'science', name: 'Science', line: 'Physics, reactions, life, plants, the Earth and engineering', decks:
      ['sci-physics', 'sci-reactions', 'sci-life', 'sci-plants', 'sci-earth', 'sci-engineering'] }
  ];
  const INTERVALS = [0, 1, 3, 7, 14, 30, 60]; // days until a card comes back, by box
  const KNOWN_BOX = 3;                         // a card counts as known from box 3 (a week apart)
  const STORE = 'labs:card-room:v1';
  const SIZES = [10, 15, 25];

  const $paper = document.getElementById('paper');
  const $plate = document.getElementById('plate');
  const DECKS = {};       // id -> deck
  let store = load();
  let session = null;
  let deckOnScreen = null;
  const currentDeck = () => deckOnScreen;

  /* ---------- saved progress ---------- */
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE) || '{}');
      return { v: 1, cards: s.cards || {}, settings: Object.assign({ size: 15, mode: 'recall', theme: 'auto' }, s.settings || {}), days: s.days || {} };
    } catch (e) { return { v: 1, cards: {}, settings: { size: 15, mode: 'recall', theme: 'auto' }, days: {} }; }
  }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* private mode: progress lasts this visit */ } }
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function addDays(iso, n) { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  const key = (deck, card) => deck + '/' + card;
  const rec = (deck, card) => store.cards[key(deck, card)];

  /* ---------- theme ---------- */
  function applyTheme() {
    const t = store.settings.theme;
    const dusk = t === 'dusk' || (t === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dusk ? 'dusk' : 'day';
  }
  if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
  applyTheme();

  /* ---------- safe text: plain text with <b> <i> <sub> <sup> <br>, and TeX in \( \) ---------- */
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const allowTags = s => s.replace(/&lt;(\/?)(b|i|sub|sup|br)\s*\/?&gt;/g, '<$1$2>');
  let katexState = 'none';
  const katexWaiters = [];
  function needKatex() {
    if (katexState !== 'none') return;
    katexState = 'loading';
    const base = window.FC_KATEX || '../shared/vendor/katex/';
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = base + 'katex.min.css'; document.head.appendChild(css);
    const js = document.createElement('script'); js.src = base + 'katex.min.js';
    js.onload = () => { katexState = 'ready'; katexWaiters.splice(0).forEach(f => f()); };
    js.onerror = () => { katexState = 'failed'; };
    document.head.appendChild(js);
  }
  function rich(s) {
    if (s == null) return '';
    const parts = String(s).split(/\\\(([\s\S]+?)\\\)/);
    let out = '';
    parts.forEach((p, i) => {
      if (i % 2 === 0) { out += allowTags(esc(p)); return; }
      if (katexState === 'ready') {
        try { out += window.katex.renderToString(p, { throwOnError: false }); return; } catch (e) { /* fall through */ }
      } else { needKatex(); if (katexState === 'loading') katexWaiters.push(() => rerender()); }
      out += '<span class="tex-raw">' + esc(p) + '</span>';
    });
    return out;
  }
  let lastRender = null;
  function rerender() { if (lastRender) lastRender(); }

  /* ---------- loading ---------- */
  // The stamp comes from BATON.md by way of tools/sync_versions.py: {app, code, version, date}.
  const VERSION = window.APP_VERSION ? window.APP_VERSION.version + ' · ' + window.APP_VERSION.date : '';
  async function loadDecks() {
    (window.FC_GEN || []).forEach(d => (DECKS[d.id] = d));
    const ids = TILES.flatMap(t => t.decks).filter(id => !DECKS[id]);
    await Promise.all(ids.map(id => fetch('decks/' + id + '.json?v=' + encodeURIComponent(VERSION))
      .then(r => r.ok ? r.json() : null).then(d => { if (d && d.cards) DECKS[id] = d; }).catch(() => null)));
    // Choice pools: short backs that share a pool lend each other wrong options.
    const pools = {};
    Object.values(DECKS).forEach(d => d.cards.forEach(c => { if (c.pool) (pools[d.id + '|' + c.pool] = pools[d.id + '|' + c.pool] || new Set()).add(c.back); }));
    Object.values(DECKS).forEach(d => d.cards.forEach(c => { if (c.pool) c._pool = [...pools[d.id + '|' + c.pool]]; }));
  }

  /* ---------- counts ---------- */
  function stats(deckIds) {
    const t = today();
    let total = 0, seen = 0, due = 0, known = 0;
    deckIds.forEach(id => {
      const d = DECKS[id]; if (!d) return;
      d.cards.forEach(c => {
        total++;
        const r = rec(id, c.id);
        if (r) { seen++; if (r.d <= t) due++; if (r.b >= KNOWN_BOX) known++; }
      });
    });
    return { total, seen, due, known, fresh: total - seen };
  }
  const allDeckIds = () => TILES.flatMap(t => t.decks).filter(id => DECKS[id]);

  /* ---------- screens ---------- */
  function setPlate(title, caption) {
    $plate.innerHTML = `<b>${esc(title)}</b>${caption ? '<span>' + esc(caption) + '</span>' : ''}`;
  }
  function screen(html, plateTitle, plateCaption, after) {
    lastRender = null;
    $paper.innerHTML = html;
    setPlate(plateTitle, plateCaption);
    $paper.scrollTop = 0; window.scrollTo(0, 0);
    if (after) after();
  }
  const btn = (label, act, cls = '', extra = '') => `<button class="${cls}" data-act="${act}" ${extra}>${label}</button>`;

  function home() {
    const all = stats(allDeckIds());
    const tiles = TILES.map((t, i) => {
      const s = stats(t.decks.filter(id => DECKS[id]));
      return `<button class="tile" data-act="tile" data-id="${t.id}">
        <span class="tile-num">${i + 1}</span>
        <span class="tile-name">${esc(t.name)}</span>
        <span class="tile-line">${esc(t.line)}</span>
        <span class="tile-count">${s.due ? `<b>${s.due} due</b> · ` : ''}${s.known} known of ${s.total}</span>
      </button>`;
    }).join('');
    const reviewLabel = all.due ? `Review ${all.due} due card${all.due === 1 ? '' : 's'}` : 'Nothing due yet';
    screen(`
      <header class="top"><h1>Card Room</h1>${btn('About', 'about', 'quiet')}</header>
      <p class="hook">What can you still recall today?</p>
      <div class="row">${btn(reviewLabel, 'review', 'primary', all.due ? '' : 'disabled')}</div>
      <p class="small muted">${all.due ? 'A mixed set from every tile, oldest first.' : 'Pick a tile and start. Cards come back on a schedule: tomorrow, then in 3, 7, 14, 30 and 60 days as you keep getting them.'}</p>
      <div class="tiles">${tiles}</div>`,
      'Card Room', `${all.total} cards from Bryan's apps · ${all.known} known`);
  }

  function tileScreen(tid) {
    const t = TILES.find(x => x.id === tid);
    const ids = t.decks.filter(id => DECKS[id]);
    const s = stats(ids);
    const rows = ids.map(id => {
      const d = DECKS[id], ds = stats([id]);
      return `<button class="bucket" data-act="deck" data-id="${id}">
        <span class="b-name">${esc(d.name)}</span>
        <span class="b-line">${esc(d.blurb || '')}</span>
        <span class="b-count">${ds.due ? `<b>${ds.due} due</b> · ` : ''}${ds.known} known · ${ds.fresh} new · ${ds.total} cards</span>
        <span class="meter" aria-hidden="true"><i style="width:${ds.total ? Math.round(100 * ds.known / ds.total) : 0}%"></i></span>
      </button>`;
    }).join('');
    screen(`
      <header class="top">${btn('← Home', 'home', 'quiet')}<h1>${esc(t.name)}</h1></header>
      <div class="row">${btn(`Mix all of ${esc(t.name)}`, 'mix', 'primary', `data-id="${tid}"`)}</div>
      <p class="small muted">${s.due} due · ${s.known} known of ${s.total}. A mix brings due cards first, then new ones from every bucket.</p>
      <div class="buckets">${rows}</div>`,
      t.name, t.line);
  }

  function deckScreen(id) {
    deckOnScreen = id;
    const d = DECKS[id], s = stats([id]);
    const t = TILES.find(x => x.decks.includes(id));
    const canChoose = d.cards.some(c => c.pool || c.choices);
    const typed = d.cards.every(c => c.input);
    const sizeBtns = SIZES.map(n => `<button class="seg ${store.settings.size === n ? 'on' : ''}" data-act="size" data-n="${n}" aria-pressed="${store.settings.size === n}">${n}</button>`).join('');
    const modeBtns = typed ? '<p class="small muted">Type each answer.</p>' : canChoose ? `
      <div class="set"><span class="set-label">Answer by</span>
        <button class="seg ${store.settings.mode === 'recall' ? 'on' : ''}" data-act="mode" data-m="recall" aria-pressed="${store.settings.mode === 'recall'}">Recall</button>
        <button class="seg ${store.settings.mode === 'choose' ? 'on' : ''}" data-act="mode" data-m="choose" aria-pressed="${store.settings.mode === 'choose'}">Choose from 4</button>
      </div><p class="small muted">Recall makes it stick better: say the answer to yourself, then check. Choose is quicker for a first pass.</p>` : '';
    screen(`
      <header class="top">${btn('← ' + esc(t.name), 'tile', 'quiet', `data-id="${t.id}"`)}<h1>${esc(d.name)}</h1></header>
      <p>${esc(d.blurb || '')}</p>
      <p class="small muted">${s.due} due · ${s.known} known · ${s.fresh} new · ${s.total} cards. From ${esc((d.sources || []).join(', '))}.</p>
      <div class="set"><span class="set-label">Cards this round</span>${sizeBtns}</div>
      ${modeBtns}
      <div class="row">${btn('Start', 'start', 'primary', `data-id="${id}"`)}${btn('Look through the cards', 'browse', '', `data-id="${id}"`)}</div>`,
      d.name, 'From ' + (d.sources || []).join(', '));
  }

  function browse(id, page = 0) {
    const d = DECKS[id], per = 30, n = d.cards.length;
    const slice = d.cards.slice(page * per, page * per + per);
    // Built on every render, so equations appear once KaTeX has loaded.
    const items = () => slice.map(c => `<li class="peek">
      ${c.img ? `<img src="${esc(c.img)}" alt="${esc(c.imgAlt || '')}" loading="lazy">` : ''}
      ${c.svg ? `<div class="pic">${c.svg}</div>` : ''}
      <div><div class="peek-q">${rich(c.front)}</div><div class="peek-a">${rich(c.back)}</div></div></li>`).join('');
    const pages = Math.ceil(n / per);
    const render = () => screen(`
      <header class="top">${btn('← ' + esc(d.name), 'deck', 'quiet', `data-id="${id}"`)}<h1>Look through</h1></header>
      <p class="small muted">Cards ${page * per + 1}–${Math.min(n, page * per + per)} of ${n}. Looking is a warm-up; recalling is what makes it stick.</p>
      <ol class="peeks">${items()}</ol>
      <div class="row">${page > 0 ? btn('Previous', 'browse', '', `data-id="${id}" data-p="${page - 1}"`) : ''}${page < pages - 1 ? btn('Next 30', 'browse', '', `data-id="${id}" data-p="${page + 1}"`) : ''}${btn('Start a round', 'start', 'primary', `data-id="${id}"`)}</div>`,
      d.name, 'Look through');
    render();
    lastRender = () => { const y = window.scrollY; render(); window.scrollTo(0, y); };
  }

  /* ---------- sessions ---------- */
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function shuffle(a, seed) { let x = seed || 1; for (let i = a.length - 1; i > 0; i--) { x = (Math.imul(x, 1103515245) + 12345) >>> 0; const j = x % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function buildRound(deckIds, size, dueOnly) {
    const t = today(), due = [], fresh = [];
    deckIds.forEach(id => {
      const d = DECKS[id]; if (!d) return;
      const f = [];
      d.cards.forEach(c => { const r = rec(id, c.id); if (r) { if (r.d <= t) due.push({ id, c, r }); } else f.push({ id, c }); });
      fresh.push(f);
    });
    due.sort((p, q) => (p.r.d < q.r.d ? -1 : p.r.d > q.r.d ? 1 : p.r.b - q.r.b));
    const pick = due.slice(0, size);
    if (!dueOnly) {
      // New cards: in each deck's own order (easiest first), taken in turn across decks.
      let k = 0;
      while (pick.length < size && fresh.some(f => f.length)) { const f = fresh[k % fresh.length]; if (f.length) pick.push(f.shift()); k++; }
    }
    return shuffle(pick, hash(t + deckIds.join()));
  }

  function startRound(deckIds, title, dueOnly) {
    const cards = buildRound(deckIds, store.settings.size, dueOnly);
    if (!cards.length) { message(title, dueOnly ? 'Nothing is due. Pick a tile to learn something new.' : 'Every card here is scheduled for later. Come back tomorrow, or look through the cards.'); return; }
    session = { title, deckIds, queue: cards.map(x => ({ id: x.id, c: x.c, again: false })), i: 0, results: [], firstTry: {} };
    showCard();
  }

  function message(title, text) {
    screen(`<header class="top">${btn('← Home', 'home', 'quiet')}<h1>${esc(title)}</h1></header><p>${esc(text)}</p>`, title, '');
  }

  function choicesFor(item) {
    const c = item.c;
    if (c.choices) return { opts: c.choices, answer: c.answer };
    if (store.settings.mode !== 'choose' || !c._pool || c._pool.length < 4) return null;
    const others = c._pool.filter(b => b !== c.back);
    const wrong = shuffle(others.slice(), hash(c.id + today())).slice(0, 3);
    const opts = shuffle([c.back, ...wrong], hash(c.id));
    return { opts, answer: opts.indexOf(c.back) };
  }

  function showCard() {
    const s = session, item = s.queue[s.i];
    if (!item) return finish();
    const c = item.c, d = DECKS[item.id];
    const ch = c.input ? null : choicesFor(item);
    const big = /^lang-(hiragana|katakana|kanji|jp-words)/.test(item.id) && String(c.front).length <= 4;
    const pic = c.img ? `<figure class="pic"><img src="${esc(c.img)}" alt="${esc(c.imgAlt || '')}"></figure>` : c.svg ? `<div class="pic">${c.svg}</div>` : '';
    const progress = `<div class="progress" aria-label="Card ${s.i + 1} of ${s.queue.length}">${s.queue.map((_, k) => `<i class="${k < s.i ? 'done' : k === s.i ? 'now' : ''}"></i>`).join('')}</div>`;
    const answerArea = () => {
      if (c.input) return `<form class="typed" data-act="check"><label class="sr" for="ans">Your answer</label>
        <input id="ans" inputmode="${c.input === 'number' ? 'numeric' : 'text'}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done">
        <button class="primary" type="submit">Check</button></form>`;
      if (ch) return `<div class="opts">${ch.opts.map((o, k) => `<button class="opt" data-act="pick" data-k="${k}">${rich(o)}</button>`).join('')}</div>`;
      return `<div class="row">${btn('Show answer', 'reveal', 'primary')}</div><p class="small muted">Say or picture the answer first.</p>`;
    };
    const render = () => {
      screen(`
        <header class="top">${btn('End round', 'end', 'quiet')}<span class="count">${s.i + 1} of ${s.queue.length}</span></header>
        ${progress}
        <article class="card ${c.input ? 'card-typed' : ''} ${big ? 'lang-big' : ''}">
          ${pic}
          <div class="front">${rich(c.front)}</div>
          <div id="answer">${answerArea()}</div>
        </article>`,
        d.name, c.from || '');
      const inp = document.getElementById('ans'); if (inp) inp.focus();
    };
    item.ch = ch;
    render();
    lastRender = () => { if (!item.revealed) render(); else reveal(item.lastPick); };
  }

  function reveal(pick, typed) {
    const s = session, item = s.queue[s.i], c = item.c;
    item.revealed = true; item.lastPick = pick;
    const ch = item.ch;
    let html = '', auto = null;
    if (c.input) {
      const ok = normalise(typed) === normalise(c.back);
      auto = ok;
      html = `<p class="verdict ${ok ? 'good' : 'not-yet'}"><span class="mark" aria-hidden="true">${ok ? '✓' : '○'}</span>${ok ? 'Right' : 'Not yet'}: ${rich(c.front)} = <b>${rich(c.back)}</b>${ok ? '' : ` <span class="muted">(you typed ${esc(typed || 'nothing')})</span>`}</p>`;
    } else if (ch) {
      const ok = pick === ch.answer;
      auto = ok;
      html = `<div class="opts">${ch.opts.map((o, k) => {
        const cls = k === ch.answer ? 'opt right' : k === pick ? 'opt wrong' : 'opt dim';
        const mark = k === ch.answer ? '<span class="mark" aria-hidden="true">✓</span>' : k === pick ? '<span class="mark" aria-hidden="true">○</span>' : '';
        return `<div class="${cls}">${mark}${rich(o)}</div>`;
      }).join('')}</div>
      <p class="verdict ${ok ? 'good' : 'not-yet'}">${ok ? 'Right.' : 'Not yet. The answer is marked with a check.'}</p>`;
    } else {
      html = `<div class="back">${c.backSvg ? `<div class="pic">${c.backSvg}</div>` : ''}${rich(c.back)}</div>`;
    }
    if (c.why) html += `<p class="why">${rich(c.why)}</p>`;
    if (c.credit) html += `<p class="credit">${esc(c.credit)}</p>`;
    if (auto === null) {
      html += `<p class="small muted">Did you have it?</p><div class="row grade">${btn('Not yet', 'grade', 'notyet', 'data-ok="0"')}${btn('Got it', 'grade', 'primary', 'data-ok="1"')}</div>`;
    } else {
      html += `<div class="row">${btn('Next', 'next', 'primary', `data-ok="${auto ? 1 : 0}"`)}</div>`;
    }
    document.getElementById('answer').innerHTML = html;
    const first = document.querySelector('#answer button.primary'); if (first) first.focus({ preventScroll: true });
  }
  const normalise = s => String(s || '').replace(/<[^>]+>/g, '').replace(/[\s,]/g, '').replace(/−/g, '-').toLowerCase();

  function grade(ok) {
    const s = session, item = s.queue[s.i], k = key(item.id, item.c.id);
    const r = store.cards[k] || { b: 0, n: 0, g: 0 };
    if (!item.again) {
      // Only the first try in a round moves the schedule.
      r.n++; if (ok) r.g++;
      r.b = ok ? Math.min(r.b + 1, INTERVALS.length - 1) : 0;
      r.d = addDays(today(), ok ? INTERVALS[r.b] : 0);
      r.s = today();
      store.cards[k] = r;
      s.results.push(ok);
    }
    if (!ok && !item.again) {
      // Bring it back once, a few cards later in this round.
      const copy = { id: item.id, c: item.c, again: true };
      s.queue.splice(Math.min(s.i + 4, s.queue.length), 0, copy);
    }
    store.days[today()] = (store.days[today()] || 0) + 1;
    save();
    s.i++;
    showCard();
  }

  function finish() {
    const s = session, got = s.results.filter(Boolean).length, n = s.results.length;
    const missed = n - got;
    const tiles = s.results.map(ok => `<i class="${ok ? 'won' : ''}"></i>`).join('');
    screen(`
      <header class="top">${btn('← Home', 'home', 'quiet')}<h1>Round done</h1></header>
      <div class="mosaic" aria-hidden="true">${tiles}</div>
      <p class="hook">${got} of ${n} on the first try.</p>
      <p>${missed ? `${missed} card${missed === 1 ? '' : 's'} you didn't have yet come back tomorrow. ` : ''}The ones you had come back in a day or more, spaced out further each time you get them.</p>
      <div class="row">${btn('Another round', 'again', 'primary')}${btn('Home', 'home')}</div>`,
      s.title, `${got} of ${n} recalled`);
    session.done = true;
  }

  /* ---------- about and progress ---------- */
  function about() {
    const rows = TILES.map(t => {
      const lines = t.decks.filter(id => DECKS[id]).map(id => {
        const s = stats([id]);
        return `<tr><td>${esc(DECKS[id].name)}</td><td>${s.known}</td><td>${s.seen}</td><td>${s.total}</td></tr>`;
      }).join('');
      return `<h3>${esc(t.name)}</h3><table class="prog"><thead><tr><th>Bucket</th><th>Known</th><th>Seen</th><th>Cards</th></tr></thead><tbody>${lines}</tbody></table>`;
    }).join('');
    const credits = [];
    Object.values(DECKS).forEach(d => d.cards.forEach(c => { if (c.credit && !credits.some(x => x[1] === c.img)) credits.push([c.credit, c.img]); }));
    const days = Object.keys(store.days).sort().slice(-14);
    const sources = [...new Set(Object.values(DECKS).flatMap(d => d.sources || []))].sort();
    const themeBtn = (v, label) => `<button class="seg ${store.settings.theme === v ? 'on' : ''}" data-act="theme" data-v="${v}" aria-pressed="${store.settings.theme === v}">${label}</button>`;
    screen(`
      <header class="top">${btn('← Home', 'home', 'quiet')}<h1>About</h1></header>
      <p>Card Room turns what Bryan's own apps teach into flashcards. Every card comes from one of those apps, or is worked out by this app (arithmetic facts, piano chords, notes on the staff, key signatures). Each card comes back on a schedule: tomorrow, then 3, 7, 14, 30 and 60 days later as long as you keep getting it. Miss it and it starts again tomorrow. A card counts as known once it has come back a week apart.</p>
      <div class="set"><span class="set-label">Look</span>${themeBtn('auto', 'Match this device')}${themeBtn('day', 'Day')}${themeBtn('dusk', 'Dusk')}</div>
      <h2>What you can recall</h2>${rows}
      <p class="small muted">Rounds on the last days: ${days.length ? days.map(d => `${d.slice(5)} (${store.days[d]})`).join(', ') : 'none yet'}.</p>
      <h2>Sources</h2><p class="small">${esc(sources.join(' · '))}</p>
      <h2>Picture credits</h2><ul class="credits">${credits.map(c => `<li>${esc(c[0])}</li>`).join('')}</ul>
      <h2>Start over</h2><p class="small">Press and hold for two seconds to clear all saved progress on this device.</p>
      <div class="row"><button class="notyet hold" data-hold="reset">Hold to clear progress</button></div>
      <p class="small muted">Version ${esc(VERSION)}</p>`,
      'About', 'Card Room ' + VERSION);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled || b.tagName === 'FORM') return;
    const a = b.dataset.act, id = b.dataset.id;
    if (a === 'home') home();
    else if (a === 'about') about();
    else if (a === 'tile') tileScreen(id);
    else if (a === 'deck') deckScreen(id);
    else if (a === 'browse') browse(id, +(b.dataset.p || 0));
    else if (a === 'size') { store.settings.size = +b.dataset.n; save(); deckScreen(currentDeck()); }
    else if (a === 'mode') { store.settings.mode = b.dataset.m; save(); deckScreen(currentDeck()); }
    else if (a === 'theme') { store.settings.theme = b.dataset.v; save(); applyTheme(); about(); }
    else if (a === 'start') startRound([id], DECKS[id].name);
    else if (a === 'mix') { const t = TILES.find(x => x.id === id); startRound(t.decks.filter(x => DECKS[x]), t.name); }
    else if (a === 'review') startRound(allDeckIds(), 'Review', true);
    else if (a === 'reveal') reveal();
    else if (a === 'pick') { if (!session.queue[session.i].revealed) reveal(+b.dataset.k); }
    else if (a === 'grade' || a === 'next') grade(b.dataset.ok === '1');
    else if (a === 'end') { if (session && session.results.length) finish(); else home(); }
    else if (a === 'again') startRound(session.deckIds, session.title, session.title === 'Review');
  });
  document.addEventListener('submit', e => {
    const f = e.target.closest('form[data-act="check"]'); if (!f) return;
    e.preventDefault();
    const item = session.queue[session.i]; if (item.revealed) return;
    reveal(null, f.querySelector('input').value);
  });
  // Press-and-hold to clear progress.
  let holdTimer = null;
  const holdStart = e => {
    const b = e.target.closest('[data-hold]'); if (!b) return;
    e.preventDefault();
    b.classList.add('holding');
    holdTimer = setTimeout(() => { store = { v: 1, cards: {}, settings: store.settings, days: {} }; save(); b.textContent = 'Progress cleared'; b.classList.remove('holding'); }, 2000);
  };
  const holdEnd = () => { clearTimeout(holdTimer); document.querySelectorAll('.holding').forEach(x => x.classList.remove('holding')); };
  document.addEventListener('pointerdown', holdStart);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => document.addEventListener(ev, holdEnd));
  // Keyboard: space shows the answer; 1 and 2 grade.
  document.addEventListener('keydown', e => {
    if (!session || session.done || e.target.tagName === 'INPUT') return;
    const item = session.queue[session.i]; if (!item) return;
    if (!item.revealed && e.key === ' ' && document.querySelector('[data-act="reveal"]')) { e.preventDefault(); reveal(); }
    else if (item.revealed && (e.key === '1' || e.key === '2') && document.querySelector('[data-act="grade"]')) grade(e.key === '2');
  });

  /* ---------- start ---------- */
  $paper.innerHTML = '<p class="muted">Opening the cards…</p>';
  setPlate('Card Room', '');
  loadDecks().then(home);
  window.CardRoom = { DECKS, TILES, stats, get store() { return store; } }; // for checks
})();
