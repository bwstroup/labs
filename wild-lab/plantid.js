/* What Plant Is This? A station in Wild Lab's Potting House (Kiki).
   Part 1 is the question engine: plain functions that also run in the tests (tests/plantid.js).
   Part 2 is the screens. All content is in plant-data.js; photos and credits are in plant-photos.js. */

/* ================= Part 1: the engine ================= */
self.PlantEngine = (function () {
  'use strict';
  const D = self.WILD_PLANTS, MAX = 4, UNSURE = '?';
  const byId = id => D.plants.find(p => p.id === id);
  const list = v => [].concat(v);
  const isTree = p => p.a.kind === 'tree';
  const when = (q, ans) => Object.entries(q.when || {}).every(([k, vs]) => vs.includes(ans[k]));

  /* Which picture group a plant is in, for the "which looks most like yours?" question. */
  function groupOf(p, ans) {
    if (!isTree(p)) return 'other:' + list(p.a.notice)[0];
    if (ans.leaf === 'bare') return 'bark:' + p.a.bark;
    return ['needle', 'pair', 'blade', 'size', 'shape'].map(k => p.a[k] ? k + '=' + list(p.a[k]).join('/') : '').filter(Boolean).join(' ');
  }
  /* The same thing in fewer, bigger groups, for when most questions got "I can't tell". */
  const BIG = { round: 'lobes', pointed: 'lobes', odd: 'lobes', even: 'teeth', lopsided: 'teeth', heart: 'teeth' };
  function familyOf(p) {
    if (!isTree(p)) return 'other:' + list(p.a.notice)[0];
    if (p.a.needle) return 'needles';
    return p.a.shape ? BIG[p.a.shape] || p.a.shape : 'blade:' + list(p.a.blade).pop();
  }
  const PICTURES = { family: familyOf, look: groupOf };
  /* The plants that still fit. "I can't tell" and an answer a plant doesn't have never rule it out.
     Anyone who has answered a question about flat leaves is not looking at needles. */
  function fits(ans) {
    const flat = ['pair', 'blade', 'shape'].some(k => ans[k] && ans[k] !== UNSURE);
    return D.plants.filter(p => !(flat && p.a.needle) && Object.entries(ans).every(([k, v]) =>
      v === UNSURE || (PICTURES[k] ? PICTURES[k](p, ans) === v : p.a[k] === undefined || list(p.a[k]).includes(v))));
  }
  function optionsFor(q, ans) {
    return q.opts.filter(o => o.always || fits({ ...ans, [q.id]: o.v }).length > 0);
  }
  /* Dangerous twins: always added, always first. */
  function withTwins(plants, ans) {
    const add = new Set();
    if (ans.blade === 'three') add.add('poisonivy');
    if (ans.leaf !== 'bare') plants.forEach(p => (p.twins || []).forEach(t => {
      if (!Object.entries(t.unless || {}).some(([k, v]) => ans[k] === v)) add.add(t.id);
    }));
    const all = new Set([...plants.map(p => p.id), ...add]);
    const inOrder = D.plants.filter(p => all.has(p.id));   // the data file lists dangerous plants first, poison ivy at the top
    return inOrder.filter(p => p.danger).concat(inOrder.filter(p => !p.danger));
  }
  /* Level 1 shows its ten trees when any of them fits; otherwise every plant that fits. Bare winter trees are for every level. */
  function forLevel(plants, ans, level, wide) {
    if (level !== 1 || wide || ans.leaf === 'bare') return { plants, narrowed: false };
    const easy = plants.filter(p => p.level1 || p.danger);
    return easy.some(p => p.level1) && easy.length < plants.length ? { plants: easy, narrowed: true } : { plants, narrowed: false };
  }
  /* Split a long list into screens of at most four, with the dangerous plants on the first ones. */
  function pages(plants) {
    const out = []; for (let i = 0; i < plants.length; i += MAX) out.push(plants.slice(i, i + MAX)); return out;
  }
  /* What comes next: a question, or the plants to compare. */
  function next(ans, level, wide) {
    for (const q of D.questions) {
      if (ans[q.id] !== undefined || !when(q, ans)) continue;
      const opts = optionsFor(q, ans); if (opts.length < 2) continue;
      const now = fits(ans).length;
      if (!opts.some(o => o.always || fits({ ...ans, [q.id]: o.v }).length < now)) continue;   // this question would not help
      return { ask: q, opts };
    }
    const found = fits(ans), lv = forLevel(found, ans, level, wide), shown = withTwins(lv.plants, ans);
    const byPicture = id => {
      const seen = new Map();
      lv.plants.forEach(p => { const k = PICTURES[id](p, ans); if (!seen.has(k)) seen.set(k, p); });
      return { ask: { id, ask: 'Which picture looks most like yours?', hint: 'Match the shape. Color changes with the season.' }, groups: [...seen].map(([v, plant]) => ({ v, plant })) };
    };
    if (shown.length > MAX && ans.look === undefined && ans.family !== UNSURE) {
      const fine = byPicture('look');
      if (fine.groups.length > 8 && ans.family === undefined) return byPicture('family');
      if (fine.groups.length > 1) return fine;
    }
    return { end: pages(shown), narrowed: lv.narrowed, total: shown.length };
  }
  return { MAX, UNSURE, byId, fits, next, isTree, PICTURES };
})();

/* ================= Part 2: the screens ================= */
if (self.WILD_API) (function () {
  'use strict';
  const A = self.WILD_API, E = self.PlantEngine, D = self.WILD_PLANTS;
  const { $, esc, photo, sfx, STATIONS } = A;
  const TREES = D.plants.filter(E.isTree).length, DANGER = D.plants.filter(p => p.danger).length;
  Object.assign(A.W.photos, self.WILD_PLANT_PHOTOS);
  Object.keys(self.WILD_PLANT_PHOTOS).forEach(id => { self.WILD_IMG[id] = `img/${id}.webp`; });

  /* ---------- drawings for the answer buttons (diagrams, so a shape reads at a glance in sunlight) ---------- */
  const L = 'fill="#8CC97A" stroke="#1F5634" stroke-width="3" stroke-linejoin="round"', V = 'fill="none" stroke="#1F5634" stroke-width="2.4" stroke-linecap="round"', T = 'fill="none" stroke="#6B4A2E" stroke-width="5" stroke-linecap="round"';
  const leaf = (x, y, r, s, extra) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s || 1})"><path d="M0 0C-13 -9 -13 -26 0 -38C13 -26 13 -9 0 0Z" ${L}/><path d="M0 0V-30" ${V}/>${extra || ''}</g>`;
  const oval = (x, y, r, s) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s || 1})"><ellipse cx="0" cy="-10" rx="7" ry="10" ${L}/></g>`;
  const teeth = 'M50 88C44 84 36 84 32 76L35 75L25 66L30 64L20 54L27 53L20 41L28 42L26 29L34 32L36 19L43 24L50 8L57 24L64 19L66 32L74 29L72 42L80 41L73 53L80 54L70 64L75 66L65 75L68 76C64 84 56 84 50 88Z';
  const DRAW = {
    tree: `<path d="M50 92V52" ${T} stroke-width="9"/><circle cx="50" cy="36" r="28" ${L}/>`,
    other: `<path d="M22 92C22 60 44 66 40 38S56 16 52 8" ${V}/>${leaf(27, 68, -70, .6)}${leaf(39, 52, 60, .6)}${leaf(42, 30, -60, .6)}<path d="M76 92V44" ${V}/><circle cx="76" cy="36" r="11" fill="#fff" stroke="#1F5634" stroke-width="3"/><circle cx="76" cy="36" r="4" fill="#F2B84B"/>`,
    needles: `<path d="M12 84L88 20" ${T}/><path d="M26 72L18 48M40 60L32 34M54 49L46 22M68 37L60 12M26 72L52 78M40 60L66 68M54 49L80 56M68 37L92 44" ${V} stroke-width="3.4"/>`,
    flat: leaf(34, 88, -14, 1.5) + leaf(68, 90, 16, 1.5),
    bare: `<path d="M50 94V46M50 58L26 30M50 50L76 22M36 42L20 44M34 40L36 18M66 32L64 12M66 32L88 34" ${T} stroke-width="4"/>`,
    bundles: `<path d="M50 94V72" ${T}/><path d="M50 74L22 10M50 74L36 6M50 74V4M50 74L64 6M50 74L78 10" ${V} stroke-width="3.6"/>`,
    flat1: `<path d="M50 96V6" ${T}/>${[18, 36, 54, 72].map(y => `<rect x="10" y="${y}" width="34" height="8" rx="4" ${L} stroke-width="2.4"/><rect x="56" y="${y}" width="34" height="8" rx="4" ${L} stroke-width="2.4"/>`).join('')}`,
    four: `<path d="M50 96V30" ${T}/><path d="M50 84L20 64M50 84L80 64M50 68L20 46M50 68L80 46M50 52L24 28M50 52L76 28M50 36L38 8M50 36L62 8" ${V} stroke-width="5"/><g transform="translate(84 84)"><rect x="-8" y="-8" width="16" height="16" transform="rotate(45)" ${L}/></g>`,
    scales: `<path d="M50 96C50 60 50 40 50 8M50 66L24 40M50 66L76 40M50 44L34 20M50 44L66 20" fill="none" stroke="#1F5634" stroke-width="13" stroke-linecap="round"/><path d="M50 96C50 60 50 40 50 8M50 66L24 40M50 66L76 40M50 44L34 20M50 44L66 20" fill="none" stroke="#8CC97A" stroke-width="8" stroke-dasharray="6 3"/>`,
    pairs: `<path d="M50 96V8" ${T}/>${leaf(50, 78, -68, .95)}${leaf(50, 78, 68, .95)}${leaf(50, 42, -68, .95)}${leaf(50, 42, 68, .95)}`,
    turns: `<path d="M50 96V8" ${T}/>${leaf(50, 84, -68, .95)}${leaf(50, 64, 68, .95)}${leaf(50, 44, -68, .95)}${leaf(50, 24, 68, .95)}`,
    one: `<path d="M50 96V80" ${V} stroke-width="4"/>${leaf(50, 84, 0, 2)}`,
    three: `<path d="M50 96V40" ${V} stroke-width="4"/>${leaf(50, 44, 0, 1.05)}${leaf(50, 62, -76, 1.05)}${leaf(50, 62, 76, 1.05)}`,
    feather: `<path d="M50 96V30" ${V} stroke-width="4"/>${leaf(50, 34, 0, .75)}${[46, 64, 82].map(y => leaf(50, y, -72, .85) + leaf(50, y, 72, .85)).join('')}`,
    hand: `<path d="M50 96V66" ${V} stroke-width="4"/>${[-100, -52, 0, 52, 100].map(r => leaf(50, 66, r, r ? 1.1 : 1.35)).join('')}`,
    big: leaf(50, 92, 0, 2.2),
    small: `<path d="M50 96V16" ${V} stroke-width="4"/>${oval(50, 18, 0, .9)}${[28, 44, 60, 76].map(y => oval(48, y, -80, 1.1) + oval(52, y, 80, 1.1)).join('')}`,
    round: `<path d="M50 96V84" ${V} stroke-width="4"/><path d="M50 86C44 80 46 74 38 74C24 76 22 62 36 60C20 60 14 46 32 44C20 40 22 26 38 32C34 18 42 8 50 8C58 8 66 18 62 32C78 26 80 40 68 44C86 46 80 60 64 60C78 62 76 76 62 74C54 74 56 80 50 86Z" ${L}/><path d="M50 84V18" ${V}/>`,
    pointed: `<path d="M50 96V82" ${V} stroke-width="4"/><path d="M50 84L26 88L32 72L8 66L26 54L12 32L34 40L36 22L43 28L50 6L57 28L64 22L66 40L88 32L74 54L92 66L68 72L74 88Z" ${L}/><path d="M50 84V20M50 80L20 42M50 80L80 42" ${V}/>`,
    odd: `<path d="M30 92V78" ${V} stroke-width="4"/><path d="M30 80C16 82 6 74 10 60L18 56C10 48 12 36 20 28L30 34L40 28C48 36 50 48 42 56L50 60C54 74 44 82 30 80Z" ${L}/><path d="M76 92V80" ${V} stroke-width="4"/><path d="M76 82C62 74 60 46 72 24C82 28 86 40 82 52C90 44 96 50 92 60C90 70 84 78 76 82Z" ${L}/>`,
    smooth: `<path d="M50 96V84" ${V} stroke-width="4"/><path d="M50 86C22 76 20 34 50 8C80 34 78 76 50 86Z" ${L}/><path d="M50 84V20M50 68L34 54M50 68L66 54M50 50L36 38M50 50L64 38" ${V}/>`,
    even: `<path d="M50 98V86" ${V} stroke-width="4"/><path d="${teeth}" ${L}/><path d="M50 86V20M50 70L32 58M50 70L68 58M50 50L34 40M50 50L66 40" ${V}/>`,
    lopsided: `<path d="M50 98V80" ${V} stroke-width="4"/><path d="M50 74C44 80 34 76 30 68L33 66L22 58L28 55L20 44L28 43L25 30L34 32L37 19L43 24L50 8L57 24L64 19L66 32L75 30L72 43L81 44L74 55L80 60L72 66L76 74L68 76C66 88 54 92 50 84Z" ${L}/><path d="M50 82V20M50 68L34 56M50 72L68 60M50 48L36 38M50 50L64 38" ${V}/>`,
    heart: `<path d="M50 98V74" ${V} stroke-width="4"/><path d="M50 76C44 88 26 90 18 78L22 76L12 64L18 61L12 48L20 47L20 34L29 36L34 22L41 27L50 8L59 27L66 22L71 36L80 34L80 47L88 48L82 61L88 64L78 76L82 78C74 90 56 88 50 76Z" ${L}/><path d="M50 76V22M50 74L26 60M50 74L74 60M50 54L34 42M50 54L66 42" ${V}/>`,
    umbrella: `<path d="M50 98V52M50 52L14 30M50 52L32 24M50 52V22M50 52L68 24M50 52L86 30" ${V} stroke-width="3.6"/>${[[14, 26], [32, 20], [50, 17], [68, 20], [86, 26]].map(([x, y]) => `<g fill="#fff" stroke="#55665D" stroke-width="2"><circle cx="${x - 6}" cy="${y}" r="5"/><circle cx="${x + 6}" cy="${y}" r="5"/><circle cx="${x}" cy="${y - 5}" r="5"/></g>`).join('')}`,
    berries: `<path d="M20 10C44 16 52 40 50 92" ${V} stroke-width="4"/>${[[36, 40], [58, 36], [38, 58], [62, 54], [42, 76], [60, 74], [51, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#4A3A6E" stroke="#20302A" stroke-width="2.4"/><circle cx="${x - 3}" cy="${y - 3}" r="2" fill="#fff"/>`).join('')}`,
    nettle: `<path d="M50 98V6" ${V} stroke-width="6"/><path d="M44 90h-6M44 80h-6M56 86h6M56 74h6M44 36h-6M56 32h6M44 24h-6M56 20h6" ${V} stroke-width="1.8"/><g transform="translate(48 62) rotate(-72) scale(.56) translate(-50 -88)"><path d="${teeth}" ${L}/></g><g transform="translate(52 62) rotate(72) scale(.56) translate(-50 -88)"><path d="${teeth}" ${L}/></g>`,
    pods: `<path d="M24 10C44 22 6 40 26 54S10 80 26 94" fill="none" stroke="#6B3A22" stroke-width="12" stroke-linecap="round"/><path d="M66 8C86 24 50 38 70 54S54 80 72 94" fill="none" stroke="#6B3A22" stroke-width="12" stroke-linecap="round"/>`,
    nothing: `<path d="M8 74H92" ${T}/><path d="M22 74l6-10M50 74l-5-12M74 74l8-10" ${V}/>`,
    unsure: `<circle cx="50" cy="50" r="40" fill="#F6E6CC" stroke="#6B4508" stroke-width="4"/><path d="M36 40a14 14 0 1122 11c-5 4-8 6-8 13M50 76v1" fill="none" stroke="#6B4508" stroke-width="8" stroke-linecap="round"/>`,
  };
  const draw = k => `<svg viewBox="0 0 100 100" aria-hidden="true">${DRAW[k] || ''}</svg>`;
  const STOP = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M12 2h16l10 10v16L28 38H12L2 28V12z" fill="#8E2A1A" stroke="#fff" stroke-width="2"/><path d="M20 9v14M20 29v1.5" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>';
  const CARE = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4l17 31H3z" fill="#F2B84B" stroke="#20302A" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 15v9M20 29v1" stroke="#20302A" stroke-width="3.6" stroke-linecap="round"/></svg>';
  const dot = inner => `<svg class="pid-dot" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="2.4"/>${inner}</svg>`;
  const SURE = { sure: { t: 'Sure', i: dot('<circle cx="10" cy="10" r="8" fill="currentColor"/>') }, pretty: { t: 'Pretty sure', i: dot('<path d="M10 2a8 8 0 0 0 0 16z" fill="currentColor"/>') }, mystery: { t: 'Mystery', i: dot('<path d="M7.4 8a2.6 2.6 0 1 1 3.6 2.4c-.7.3-1 .7-1 1.6M10 14.6v.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>') } };

  /* ---------- state of this visit ---------- */
  let P = null, forView = null, st = null;
  const fresh = () => ({ screen: 'start', ans: {}, past: [], page: 0, wide: false });
  const lv = () => A.S().level;
  const mine = () => { const S = A.S(); if (!Array.isArray(S.plants)) S.plants = []; return S.plants; };
  const day = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const say = (mood, text) => A.guide('kiki', mood, `${A.g()} ${text}`);
  const show = (screen, more) => { Object.assign(P, { screen }, more || {}); paint(); window.scrollTo(0, 0); const h = $('h3[tabindex]', st); if (h) h.focus({ preventScroll: true }); };
  const head = t => `<h3 tabindex="-1">${esc(t)}</h3>`;
  const optText = (qid, v) => { const q = D.questions.find(x => x.id === qid), o = q && q.opts.find(x => x.v === v); return o ? o.t : ''; };
  const answersText = () => Object.entries(P.ans).map(([k, v]) => v === E.UNSURE ? '' : optText(k, v)).filter(Boolean).join(', ');
  const sci = p => lv() === 3 ? `<i class="pid-sci">${esc(p.sci)}</i>` : '';
  const stopBox = p => `<div class="pid-stop">${STOP}<span><b>STOP. Look, don’t touch.</b> ${esc(p.rule)}</span></div>`;
  const careBox = p => p.warn ? `<div class="pid-care">${CARE}<span><b>Careful.</b> ${esc(p.warn)}</span></div>` : '';
  const pics = p => `<div class="pid-pics n${p.photos.length}">${p.photos.map(id => photo(id, A.W.photos[id].shows || false)).join('')}</div>`;
  const helpLine = () => `<p class="pid-help"><b>For a grown-up:</b> if someone ate or touched a poisonous plant, call Poison Help at <a href="tel:${D.help.tel}">${D.help.number}</a>. Call right away, without waiting for symptoms.</p>`;
  const clueList = p => `<p class="pid-clue"><b>Clue:</b> ${esc(p.clues.join('. '))}.</p>`;

  const SCREENS = {
    start() {
      const n = mine().length, back = dueBack();
      return `${say('happy', lv() === 1 ? 'Found a plant? Let’s work out what it is. Hands off, mouths off, and look closely.' : 'Found a plant you can’t name? Answer a few questions, compare the photos and tell me which clue proved it.')}
        ${back ? revisitCard(back) : ''}
        <div class="pid-big">
          <button class="btn sun" data-act="find">Find my plant</button>
          <button class="btn" data-act="winter">Winter tree: bark and fallen seeds</button>
          <button class="btn alt" data-act="twins">Twins: tell look-alikes apart</button>
          <button class="btn alt" data-act="list">My Plant List (${n})</button>
        </div>
        <ul class="pid-rules"><li>Hands off and mouths off, for every plant.</li><li>Look at leaves on the branch or on the ground. Don’t pick anything.</li><li>Three leaflets? Step back and get a grown-up.</li></ul>
        <p class="muted">This guide knows ${D.plants.length} plants: ${TREES} trees and ${DANGER} to look at but never touch. Wildflowers come later. “Not in my guide yet” is a real answer.</p>
        <p class="pid-off" id="pidOff" role="status"></p>`;
    },
    safety() {
      return `${head('Look before you touch')}<p>Does your plant match one of these?</p>
        <div class="pid-warn">${D.safety.map((s, i) => `<button class="pid-w" data-safe="${i}">${photo(s.photo, false)}<span class="pid-wt">${STOP}<span><b>${esc(s.t)}</b><small>${esc(s.s)}</small></span></span></button>`).join('')}</div>
        <div class="pid-big"><button class="btn" data-act="clear">No, none of these</button><button class="btn alt" data-act="unsafe">I can’t tell</button></div>
        ${P.winter ? '<p class="muted">In winter, a hairy vine on a trunk can be poison ivy. Stay a step back.</p>' : ''}`;
    },
    warning() {
      const ps = P.shows.map(E.byId);
      return `${say('think', 'Stop here. Step back, keep your hands to yourself and call a grown-up.')}
        ${head(ps.length > 1 ? 'It could be one of these' : 'It could be this one')}
        ${cards(ps)}
        ${helpLine()}
        <div class="pid-big"><button class="btn alt" data-act="cleared">A grown-up checked. Keep looking</button></div>`;
    },
    ask() {
      const n = E.next(P.ans, lv(), P.wide); if (n.end) { P.screen = 'compare'; return SCREENS.compare(); }
      const q = n.ask, k = Object.keys(P.ans).length + (P.winter ? -1 : 1);   // the winter button has already answered two
      const opts = n.groups
        ? n.groups.map(x => `<button class="pid-o ph" data-ans="${esc(x.v)}">${x.plant.danger ? `<span class="pid-tag">${STOP} Don’t touch</span>` : ''}${photo(P.ans.leaf === 'bare' || Array.isArray(x.plant.a.blade) ? x.plant.photos[x.plant.photos.length - 1] : x.plant.photos[0], false)}<b>${esc(groupLabel(x.plant, q.id))}</b></button>`)
        : n.opts.map(o => `<button class="pid-o ${o.photo ? 'ph' : ''}" data-ans="${o.v}">${o.photo ? photo(o.photo, false) : draw(o.pic)}<b>${esc(o.t)}</b>${o.s ? `<small>${esc(o.s)}</small>` : ''}</button>`);
      return `<p class="muted">Question ${k}</p>${head(q.ask)}<p class="muted">${esc(q.hint)}</p>
        ${P.unsafe ? '<p class="pid-care">' + CARE + '<span>You weren’t sure about the warning pictures, so stay a step back.</span></p>' : ''}
        <div class="pid-opts">${opts.join('')}${q.id === 'bark' && !n.opts.some(o => o.v === 'other') ? `<button class="pid-o" data-act="none">${draw('nothing')}<b>None of these</b></button>` : ''}<button class="pid-o unsure" data-ans="${E.UNSURE}">${draw('unsure')}<b>I can’t tell</b><small>That’s fine. Both paths stay open</small></button></div>
        ${q.id === 'notice' ? `<div class="row"><button class="btn alt" data-act="ten">See all ${DANGER} look-don’t-touch plants</button></div>` : ''}
        ${bottom()}`;
    },
    ten() {
      return `${head(`The ${DANGER} plants to look at but never touch`)}<div class="pid-ten">${D.plants.filter(p => p.danger).map(p => `<button class="fgcard" data-warn="${p.id}"><span class="pid-tag">${STOP} Don’t touch</span>${photo(p.photos[0], false)}<b>${esc(p.name)}</b></button>`).join('')}</div>${bottom()}`;
    },
    compare() {
      const n = E.next(P.ans, lv(), P.wide), ps = n.end[Math.min(P.page, n.end.length - 1)], many = n.end.length > 1;
      const three = P.ans.blade === 'three';
      return `${three ? say('think', 'Three leaflets! Treat it as poison ivy until a grown-up says otherwise. Step back.') : ''}
        ${head(ps.length === 1 ? 'Does this match?' : `Compare these ${ps.length}`)}
        <p class="muted">${many ? `${n.total} plants still fit. These are ${P.page * E.MAX + 1} to ${P.page * E.MAX + ps.length}. One more clue would help: look for bark, seeds or buds.` : 'Look at the clue, then look at your plant again.'}</p>
        ${cards(ps, true)}
        ${ps.some(p => p.danger) ? helpLine() : ''}
        <div class="pid-big">${P.page + 1 < n.end.length ? '<button class="btn" data-act="more">None of these. Show the next ones</button>' : `<button class="btn alt" data-act="none">None of these match</button>`}</div>${bottom()}`;
    },
    none() {
      const n = E.next(P.ans, lv(), P.wide);
      return `${say('think', 'Not in my guide yet. That is a real answer, and a good botanist says so.')}
        ${head('A mystery plant')}
        <p>This guide knows ${D.plants.length} plants. Ohio has many more.</p>
        <p><b>What to check next:</b> do the leaves come in pairs or take turns? Is there a bud, a seed or a nut nearby? What does the bark look like?</p>
        <div class="pid-big">${n.narrowed ? `<button class="btn" data-act="widen">Look through all ${TREES} trees, not just the first ten</button>` : ''}
          <button class="btn ${n.narrowed ? 'alt' : ''}" data-act="mystery">Put it on my list as a Mystery</button></div>${bottom()}`;
    },
    decide() {
      const p = E.byId(P.pick), three = P.ans.blade === 'three' && !p.danger, own = lv() === 3 && !P.own;
      if (own) return `${p.danger ? stopBox(p) : ''}${pics(p)}${head(p.name)}${sci(p)}
        <label class="pid-own"><b>Write your own clue first.</b> What did you see that proves it?<textarea id="pidOwn" rows="3" maxlength="140"></textarea></label>
        <div class="pid-big"><button class="btn" data-act="own">Now show me the guide’s clue</button></div>${bottom()}`;
      return `${p.danger ? stopBox(p) : ''}${pics(p)}${head(p.name)}${sci(p)}${p.danger ? '' : careBox(p)}
        ${P.own ? `<p class="pid-clue"><b>Your clue:</b> ${esc(P.own)}</p>${clueList(p)}` : `<p><b>Which clue did you see on your plant?</b></p>
        <div class="pid-chips">${p.clues.map((c, i) => `<button class="pid-chip" data-clue="${i}" aria-pressed="${P.clue === i}">${esc(c)}</button>`).join('')}</div>`}
        <p><b>How sure are you?</b></p>
        <div class="pid-big">
          <button class="btn" data-sure="sure" ${ready() ? '' : 'disabled'}>${SURE.sure.i} ${three ? 'Sure, and a grown-up agrees' : 'Sure'}</button>
          ${three ? '' : `<button class="btn alt" data-sure="pretty" ${ready() ? '' : 'disabled'}>${SURE.pretty.i} Pretty sure</button>`}
          <button class="btn alt" data-sure="mystery">${SURE.mystery.i} Still a Mystery</button></div>
        ${ready() ? '' : '<p class="muted">Tap a clue first. If you didn’t see one, it’s still a Mystery.</p>'}${bottom()}`;
    },
    saved() {
      const x = P.last, p = x.id && E.byId(x.id);
      const text = P.stepBack ? 'Pretty sure isn’t enough for a plant on the look-don’t-touch list. I wrote it down as a Mystery. Step back and call a grown-up.'
        : p && p.danger ? 'Good spotting. Now step back, and tell a grown-up where it is.'
        : x.sure === 'mystery' ? 'A good mystery is worth writing down. Look again another day.' : 'Written down. You named it, and you can say why.';
      return `${say(x.sure === 'mystery' ? 'think' : 'happy', text)}${head('On your Plant List')}${row(x)}
        <div class="pid-big"><button class="btn sun" data-act="find">Find another plant</button><button class="btn alt" data-act="list">My Plant List</button><button class="btn alt" data-act="home">Back to the start</button></div>`;
    },
    list() {
      const S = mine();
      return `${head('My Plant List')}<p class="muted">Saved on this device only. ${SURE.sure.i} Sure · ${SURE.pretty.i} Pretty sure · ${SURE.mystery.i} Mystery</p>
        ${S.length ? `<div class="pid-list">${S.map((x, i) => row(x, i)).reverse().join('')}</div>` : '<p>Nothing here yet. Go and find a tree!</p>'}
        <div class="pid-big"><button class="btn" data-act="home">Back to the start</button></div>`;
    },
    twins() {
      const T = P.tw, c = T.deck[T.k];
      if (!c) return `${say('happy', 'You can tell the twins apart, and say how you know.')}${head(`All ${T.deck.length} pairs done`)}<div class="pid-big"><button class="btn" data-act="home">Back to the start</button></div>`;
      const a = E.byId(c.a), step = T.step;
      return `<div class="progress" aria-hidden="true"><i style="width:${100 * T.k / T.deck.length}%"></i></div>
        ${step === 0 ? head(`Which one is ${a.name}?`) : head('What is your clue?')}
        <p class="muted">Pair ${T.k + 1} of ${T.deck.length}${step ? `. You picked ${esc(a.name)}.` : ''}</p>
        <div class="pid-two">${T.order.map((id, i) => { const p = E.byId(id), known = step > 0; return `<button class="pid-t ${known && id === c.a ? 'yes' : ''}" data-twin="${id}" ${known ? 'disabled' : ''}>${known && p.danger ? `<span class="pid-tag">${STOP} Don’t touch</span>` : ''}${photo(p.photos[0], false)}<b>${known ? esc(p.name) : i ? 'The right one' : 'The left one'}</b></button>`; }).join('')}</div>
        ${step === 1 && lv() === 3 && !T.wrote ? `<label class="pid-own"><b>Say it your way first.</b><textarea id="pidOwn" rows="2" maxlength="140"></textarea></label><div class="pid-big"><button class="btn" data-act="twrote">Now show the choices</button></div>` : ''}
        ${step === 1 && (lv() < 3 || T.wrote) ? `<div class="choices">${T.clues.map(x => `<button class="choice" data-tclue="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : ''}
        ${step === 2 ? `<div class="fb good"><b>Yes.</b> ${esc(c.why)}</div><div class="pid-big"><button class="btn" data-act="tnext">${T.k + 1 < T.deck.length ? 'Next pair' : 'Finish'}</button></div>` : ''}
        <div id="pidFb" aria-live="polite"></div>`;
    },
  };
  const ready = () => !!P.own || P.clue !== undefined;
  const bottom = () => `<div class="row pid-bottom">${P.past.length ? '<button class="btn alt" data-act="undo">Go back one step</button>' : ''}<button class="btn alt" data-act="home">Start over</button></div>`;
  const FAMILY = { needles: 'Needles or scales', lobes: 'One piece, with lobes', teeth: 'One piece, with a toothed edge', smooth: 'One piece, with a smooth edge' };
  function groupLabel(p, id) {
    if (id === 'family' && FAMILY[E.PICTURES.family(p)]) return FAMILY[E.PICTURES.family(p)];
    if (p.a.kind !== 'tree') return optText('notice', [].concat(p.a.notice)[0]);
    if (P.ans.leaf === 'bare') return p.a.ground === 'balls' ? optText('ground', 'balls') : optText('bark', p.a.bark);
    if (p.a.needle) return optText('needle', p.a.needle);
    const b = [].concat(p.a.blade), where = P.ans.pair === E.UNSURE ? ', ' + optText('pair', p.a.pair).toLowerCase() : '';
    return (p.a.shape ? optText('shape', p.a.shape) : p.a.size ? optText('size', p.a.size) + ' leaflets' : optText('blade', b[b.length - 1])) + where;
  }
  /* Side-by-side cards. A dangerous plant shows its warning before its picture and its name. */
  function cards(ps, choose) {
    return `<div class="pid-cards n${ps.length}">${ps.map(p => `<article class="pid-card ${p.danger ? 'bad' : ''}" data-plant="${p.id}">
      ${p.danger ? stopBox(p) : ''}${pics(p)}<h4>${esc(p.name)}</h4>${sci(p)}
      ${choose && lv() === 3 ? '<p class="muted">Its clue comes after yours.</p>' : clueList(p)}
      ${p.mix && !(choose && lv() === 3) ? `<p class="pid-mix"><b>Easy to mix up with:</b> ${esc(p.mix)}</p>` : ''}${p.danger ? '' : careBox(p)}
      <button class="btn ${p.danger ? 'alt' : ''}" data-pick="${p.id}">${p.danger ? 'It looks like this one' : 'This is mine'}</button></article>`).join('')}</div>`;
  }
  function row(x, i) {
    const p = x.id && E.byId(x.id), s = SURE[x.sure] || SURE.mystery;
    return `<div class="pid-row">${p ? `<span class="pid-th">${photo(p.photos[0], false)}</span>` : `<span class="pid-th q">${draw('unsure')}</span>`}
      <span class="pid-rt">${p && p.danger ? '<b class="pid-dont">Don’t touch</b>' : ''}<b>${p ? (x.sure === 'mystery' ? 'Maybe ' : '') + esc(p.name) : 'Mystery plant'}</b><span>${day(x.t)} · ${s.i} ${s.t}</span>${x.clue ? `<span>Clue: ${esc(x.clue)}</span>` : ''}</span>
      ${i === undefined ? '' : `<button class="btn alt pid-rm" data-rm="${i}">${P.rm === i ? 'Tap again to remove' : 'Remove'}</button>`}</div>`;
  }

  /* A plant he named comes back three days later as a quick question. */
  const DAY = 864e5;
  const dueBack = () => mine().find(x => x.id && x.sure !== 'mystery' && E.byId(x.id) && Date.now() - (x.seen || x.t) > 3 * DAY);
  function revisitCard(x) {
    const p = E.byId(x.id);
    if (P.rev !== x.t) { P.rev = x.t; P.revOpts = A.shuffle([p, ...A.shuffle(D.plants.filter(q => q.id !== p.id && E.isTree(q) === E.isTree(p))).slice(0, 2)]).map(q => q.id); }
    return `<div class="card pid-rev"><b>You found this on ${day(x.t)}. What is it?</b>${pics(p)}<div class="choices">${P.revOpts.map(id => `<button class="choice" data-rev="${id}">${esc(E.byId(id).name)}</button>`).join('')}</div><div id="pidRev" aria-live="polite"></div></div>`;
  }

  /* ---------- drawing and taps ---------- */
  function paint() { st.innerHTML = SCREENS[P.screen](); if (P.screen === 'start') offlineNote(); }
  const snap = () => { P.past.push(JSON.stringify({ screen: P.screen, ans: P.ans, page: P.page, wide: P.wide, shows: P.shows, unsafe: P.unsafe })); };
  function begin(winter) { P = fresh(); P.winter = winter; show('safety'); }
  function save(id, sure) {
    const p = id && E.byId(id), stepBack = !!(p && p.danger && sure === 'pretty');
    const clue = p ? (P.own || (P.clue !== undefined ? p.clues[P.clue] : '')) : answersText();
    const x = { id: id || null, t: Date.now(), clue, sure: stepBack ? 'mystery' : sure, lv: lv() };
    mine().push(x); A.save();
    show('saved', { last: x, stepBack, past: [] }); sfx.good();
    A.award('whatplant', A.badgeOf('whatplant'), true);
  }
  const fb = (el, html) => { $(el, st).innerHTML = `<div class="fb pid-hint">${html}</div>`; };
  const twinSetup = () => { const T = P.tw, c = T.deck[T.k]; if (!c) return; T.step = 0; T.wrote = false; T.order = A.shuffle([c.a, c.b]); T.clues = A.shuffle([c.clue, ...c.not]); };
  const ACTS = {
    find: () => begin(false), winter: () => begin(true), home: () => { P = fresh(); show('start'); }, list: () => show('list', { rm: undefined }),
    clear: () => { snap(); if (P.winter) P.ans = { kind: 'tree', leaf: 'bare' }; show('ask'); },
    unsafe: () => { P.unsafe = true; ACTS.clear(); },
    cleared: () => { snap(); if (P.winter) P.ans = { kind: 'tree', leaf: 'bare' }; show('ask'); },
    undo: () => { Object.assign(P, { shows: undefined, clue: undefined, own: '' }, JSON.parse(P.past.pop())); show(P.screen); },
    ten: () => { snap(); show('ten'); }, more: () => { snap(); show('compare', { page: P.page + 1 }); }, none: () => { snap(); show('none'); },
    widen: () => { snap(); delete P.ans.look; delete P.ans.family; show('ask', { wide: true, page: 0 }); }, mystery: () => save(null, 'mystery'),
    own: () => { const v = $('#pidOwn', st).value.trim(); if (!v) return $('#pidOwn', st).focus(); show('decide', { own: v }); },
    twins: () => { const c = D.twins.filter(x => x.lv <= lv()), n = [4, 6, 8][lv() - 1]; P.tw = { deck: [c[0], ...A.shuffle(c.slice(1)).slice(0, n - 1)], k: 0 }; twinSetup(); show('twins'); },
    twrote: () => { if (!$('#pidOwn', st).value.trim()) return $('#pidOwn', st).focus(); P.tw.wrote = true; show('twins'); },
    tnext: () => { P.tw.k++; twinSetup(); show('twins'); if (P.tw.k >= P.tw.deck.length) A.award('whatplant', A.badgeOf('whatplant'), true); },
  };
  function tap(e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.act) { sfx.tap(); return ACTS[d.act](); }
    if (d.safe !== undefined) { sfx.oops(); snap(); return show('warning', { shows: D.safety[+d.safe].shows }); }
    if (d.warn) { snap(); return show('warning', { shows: [d.warn] }); }
    if (d.ans !== undefined) { sfx.tap(); snap(); const n = E.next(P.ans, lv(), P.wide); P.ans = { ...P.ans, [n.ask.id]: d.ans }; return show('ask', { page: 0 }); }
    if (d.pick) { sfx.tap(); snap(); return show('decide', { pick: d.pick, clue: undefined, own: '' }); }
    if (d.clue !== undefined) { const y = window.scrollY; sfx.tap(); P.clue = +d.clue; paint(); window.scrollTo(0, y); $(`[data-clue="${d.clue}"]`, st).focus({ preventScroll: true }); return; }
    if (d.sure) return save(P.pick, d.sure);
    if (d.rm !== undefined) { const i = +d.rm; if (P.rm === i) { mine().splice(i, 1); A.save(); P.rm = undefined; } else P.rm = i; return paint(); }
    if (d.twin) { const c = P.tw.deck[P.tw.k]; if (d.twin === c.a) { sfx.good(); P.tw.step = 1; return show('twins'); } sfx.oops(); A.bump(b, 'wiggle'); return fb('#pidFb', `That one is ${esc(E.byId(d.twin).name)}. Look at both again.`); }
    if (d.tclue) { const c = P.tw.deck[P.tw.k]; if (d.tclue === c.clue) { sfx.good(); P.tw.step = 2; return show('twins'); } sfx.oops(); A.bump(b, 'wiggle'); return fb('#pidFb', 'That isn’t true of this one. Check the photo and try another.'); }
    if (d.rev) { const x = dueBack(), p = x && E.byId(x.id); if (!p) return; if (d.rev === p.id) { sfx.good(); x.seen = Date.now(); A.save(); st.querySelectorAll('[data-rev]').forEach(o => { o.disabled = true; }); $('#pidRev', st).innerHTML = `<div class="fb good"><b>Yes, ${esc(p.name)}.</b> ${esc(p.clues.join('. '))}.</div>`; } else { sfx.oops(); A.bump(b, 'wiggle'); fb('#pidRev', `Here is its clue: ${esc(p.clues[0])}. Try again.`); } }
  }

  STATIONS.whatplant = function () {
    if (forView !== A.view() || !P) { P = fresh(); forView = A.view(); }   // a new visit starts over; changing the level keeps your place
    A.stationShell('whatplant', '<div class="pid" id="pid"></div>');
    st = $('#pid'); st.addEventListener('click', tap); paint(); saveForOutdoors();
  };

  /* ---------- works without a signal ---------- */
  let off = 'busy';
  function offlineNote() {
    const el = $('#pidOff'); if (!el) return;
    el.textContent = { yes: '✓ Saved for outdoors. This station works here without a signal.', busy: 'Saving the photos for outdoors. Keep Wi-Fi on for a minute…', no: 'Not saved for outdoors yet. Open this station once on Wi-Fi before your walk.' }[off];
  }
  const swUrl = () => `sw.js?v=${self.APP_VERSION.version}-${self.APP_VERSION.date}`;
  function saveForOutdoors() {
    if (!('serviceWorker' in navigator)) { off = 'no'; return offlineNote(); }
    navigator.serviceWorker.register(swUrl()).then(reg => {
      const done = v => { off = v; offlineNote(); };
      if (reg.active && !reg.installing && !reg.waiting) return done('yes');
      const w = reg.installing || reg.waiting;
      const check = () => { if (w.state === 'activated') done('yes'); else if (w.state === 'redundant') done(reg.active ? 'yes' : 'no'); };
      w.addEventListener('statechange', check); check();
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    }).catch(() => navigator.serviceWorker.getRegistration().then(r => { off = r && r.active ? 'yes' : 'no'; offlineNote(); }).catch(() => { off = 'no'; offlineNote(); }));
  }
  /* If the station was saved here before, keep the saved copy in step with this version. */
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) navigator.serviceWorker.register(swUrl()).catch(() => {});

  /* The direct link: wild-lab/?station=whatplant */
  if (new URLSearchParams(location.search).get('station') === 'whatplant') A.open('plants', 'whatplant');
})();
