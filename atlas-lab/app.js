/* Atlas Lab. Each case is a data file in cases/; this file only knows how to run one. */
import {makeGlobe, esriKey, miles, heading, TEXT} from './globe.js?v=2';
const $ = id => document.getElementById(id);
const INFO = window.APP_VERSION;
const LEVELS = {easy: 'Easy', usual: 'Usual', tough: 'Tough'};
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const day = s => new Date(s + 'T12:00').toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric'});

/* ---------- What is kept on this iPad ---------- */
const STORE = 'atlas-lab.v1';
let save = {level: 'usual', cases: {}, warmups: []};
try { save = {...save, ...JSON.parse(localStorage.getItem(STORE) || '{}')}; } catch {}
const keep = () => { try { localStorage.setItem(STORE, JSON.stringify(save)); } catch {} };
const progress = id => save.cases[id] ||= {step: 0, tiles: [], levels: [], hints: 0};

/* ---------- Small building helpers. Text is always set as text, never as HTML. ---------- */
function h(tag, props = {}, ...kids) {
  const [name, ...classes] = tag.split('.'), e = document.createElement(name || 'div');
  if (classes.length) e.className = classes.join(' ');
  for (const [k, v] of Object.entries(props)) k in e && k !== 'list' ? e[k] = v : e.setAttribute(k, v);
  e.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
  return e;
}
const button = (text, onclick, cls = '', more = {}) => h('button' + cls, {type: 'button', onclick, ...more}, text);
const link = (text, href, cls = '') => h('a' + cls, {href, target: '_blank', rel: 'noopener'}, text);
function icon(ok) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  for (const [k, v] of Object.entries({width: 22, height: 22, viewBox: '0 0 22 22', 'aria-hidden': 'true'})) s.setAttribute(k, v);
  s.innerHTML = ok ? '<path d="M3 12 L9 18 L19 5" fill="none" stroke="currentColor" stroke-width="3"/>' : '<circle cx="11" cy="11" r="7.5" fill="none" stroke="currentColor" stroke-width="3"/>';
  return s;
}
const note = (ok, text) => h(`p.note.${ok ? 'yes' : 'no'}`, {}, icon(ok), h('span', {}, text));
const host = mood => h('.host', {}, h('img', {src: `images/host-${mood}.webp`, alt: {side: 'A blue fish with rainbow fins', surprised: 'The fish, surprised', happy: 'The fish, happy', grumpy: 'The fish, grumpy'}[mood]}), h('span.small', {}, 'DS · BWS'));
const head = (title, mood) => h('.head', {}, h('div', {}, button('Hide this card', () => tuck(true), '.hide'), h('h1', {}, title)), mood && host(mood));
const tiles = (list, n = 5) => h('.tiles', {role: 'img', 'aria-label': `${list.filter(Boolean).length} of ${n} tiles`}, Array.from({length: n}, (_, i) => h('span.tile' + (list[i] ? '.' + list[i] : ''))));

/* ---------- Screen state ---------- */
let cases = [], globe = null, screen = 'home', C = null, step = null, play = null, lastScreen = 'home', tucked = false;

function pad() {
  const stage = $('window').getBoundingClientRect(), card = $('card').getBoundingClientRect(), none = {top: 0, right: 0, bottom: 0, left: 0};
  if (tucked) return none;
  return matchMedia('(orientation:portrait)').matches ? {...none, bottom: stage.bottom - card.top} : {...none, right: stage.right - card.left};
}
function tuck(on) {
  tucked = on;
  $('card').hidden = on; $('tuck').hidden = !on;
  (on ? $('tuck') : $('card').querySelector('.hide'))?.focus({preventScroll: true});
  sizePark();
}
function card(body, foot = []) {
  const keepAt = card.of === screen ? $('body').scrollTop : 0; card.of = screen;
  $('body').replaceChildren(...body.flat(Infinity).filter(Boolean));
  $('foot').replaceChildren(...foot.flat(Infinity).filter(Boolean));
  $('body').scrollTop = keepAt;
  if (tucked) tuck(false);
}
function frame({title, caption, steps = false, left = ['Back to cases', home]}) {
  document.title = `${INFO.app}: ${title}`;
  $('plate').firstElementChild.textContent = title;
  $('plate').lastElementChild.textContent = caption;
  $('left').textContent = left[0]; $('left').onclick = left[1];
  $('steps').replaceChildren(...(steps ? C.steps.map((s, i) => h('li', i === play.index ? {'aria-current': 'step'} : {}, `${i + 1} ${s.name}`)) : []));
  $('passport').hidden = screen === 'passport';
}
const casePlate = (more = {}) => frame({title: `Case ${C.number}: ${C.title}`, caption: `${C.plate} ${INFO.app}`, ...more});

/* ---------- Home ---------- */
/* One earlier landmark comes back, on a later day than it was last seen: the one not seen for longest. */
const dueForWarmUp = () => cases.filter(c => save.cases[c.id]?.lastSeen && save.cases[c.id].lastSeen < today()).sort((a, b) => save.cases[a.id].lastSeen.localeCompare(save.cases[b.id].lastSeen))[0];
function home() {
  leave(); screen = 'home'; C = null; step = null;
  frame({title: INFO.app, caption: 'Landmark cases', left: ['Grown-ups', grownUps]});
  const due = dueForWarmUp();
  globe?.go({lat: 25, lon: -60, zoom: globe.whole + .4}, pad());
  card([head(INFO.app, 'side'),
    due && h('div', {}, h('p.label', {}, 'Warm-up'), h('p', {}, 'You have found this one before. This time there are no clues.')),
    due && button(`Pin ${due.landmark.short}`, () => warmUp(due)),
    h('p.label', {}, 'Cases'),
    cases.map(c => { const p = save.cases[c.id], on = p && !p.done && p.step > 0;
      return h('button.case', {type: 'button', onclick: () => on ? openStep(c, p.step) : intro(c)}, `Case ${c.number}: ${c.title}`, h('small', {}, p?.done ? 'Solved. Play it again' : on ? `Carry on at step ${p.step + 1}: ${c.steps[p.step].name}` : 'Start this case')); })]);
}
function leave() {
  globe?.allowPin(false); globe?.setPin(null); globe?.endTrace(); globe?.setMarks();
  showPark(false); play = null;
}
function intro(c) {
  leave(); screen = 'intro'; C = c; step = null;
  casePlate();
  card([head(c.title, 'side'), h('p', {}, c.intro), h('p.label', {}, 'Pick a level. You can switch at any step.'), levelPicker(() => intro(c))],
    [button('Start: Find it', () => { const old = save.cases[c.id]; save.cases[c.id] = {...old, step: 0, tiles: [], levels: [], hints: 0, done: false, solvedBefore: old?.done || old?.solvedBefore || false}; keep(); openStep(c, 0); }, '.main')]);
}
const levelPicker = after => h('.levels', {role: 'group', 'aria-label': 'Level'}, Object.entries(LEVELS).map(([k, name]) => button(name, () => { if (save.level === k) return; save.level = k; keep(); after(); }, '', {'aria-pressed': save.level === k})));

/* ---------- Warm-up ---------- */
function warmUp(c) {
  leave(); screen = 'warmup'; C = c;
  const spot = c.landmark; let pin = null, tries = 0, done = false, message = null;
  frame({title: 'Warm-up', caption: `One you have found before. ${INFO.app}`});
  globe?.allowPin(true); globe?.go({lat: 25, lon: -40, zoom: globe.whole + .8}, pad());
  play = {onPin: p => { pin = p; message = null; draw(); }};
  const finish = text => {
    done = true; message = note(true, text); globe.allowPin(false);
    globe.setMarks({spots: [{...spot, name: spot.short, dot: true}]}); globe.go({...spot, zoom: 5.5}, pad());
    save.cases[c.id].lastSeen = today(); keep();
  };
  const check = () => {
    if (!pin) { message = note(false, 'Tap the globe to drop your pin first.'); return draw(); }
    const off = miles(pin, spot), close = off <= spot.within;
    if (!tries++) { save.warmups.push({id: c.id, date: today(), miles: Math.round(off), tile: close ? 'brass' : 'copper'}); keep(); }
    close ? finish(`Your pin was ${far(off)} away. That counts.`) : message = miss(pin, off, spot);
    draw();
  };
  const draw = () => card([head(`Where is ${spot.short}?`, done ? 'happy' : 'side'), !done && h('p', {}, 'No clues this time. Tap the globe to drop your pin.'), message],
    done ? [button('Back to cases', home, '.main')] : [button('Check my pin', check, '.main'), tries > 0 && button('Show me where it is', () => { finish('Here it is.'); draw(); })]);
  draw();
}
const far = m => m < 1 ? 'less than a mile' : m < 1.5 ? '1 mile' : `${(m < 100 ? Math.round(m) : m < 1000 ? Math.round(m / 10) * 10 : Math.round(m / 100) * 100).toLocaleString('en-US')} miles`;
const miss = (pin, off, spot) => note(false, `Not yet. The spot is about ${far(off)} ${heading(pin, spot)} of your pin.`);

/* ---------- A step ---------- */
function openStep(c, index) {
  leave(); screen = 'step'; C = c; step = c.steps[index];
  play = {index, part: 0, wrong: 0, hints: 0, message: null, work: {}, solved: false};
  const L = step.levels[save.level];
  casePlate({steps: true});
  drawStep();
  if (step.surface === 'parkMap') showPark(true);
  else if (L.parts[0].type === 'pin') { globe?.setMarks(L.marks); globe?.allowPin(true); globe?.go({lat: 25, lon: -70, zoom: globe.whole + .8}, pad()); play.onPin = p => { play.work.pin = p; play.message = null; drawStep(); }; }
  else if (L.parts[0].type === 'trace') startTrace();
  else closeUp();
}
function closeUp() {
  // With no pictures there is nothing to see from close up, so the plain map stays further out.
  globe?.setMarks({spots: globe.plain ? [{...C.landmark, name: C.landmark.short, dot: true}] : C.upClose.labels, states: false});
  const p = pad(), open = $('window').clientWidth - p.right, narrow = open < 600 ? Math.log2(open / 900) : 0; // a narrow screen stands further back, so both labels fit
  globe?.go(globe.plain ? {...C.landmark, zoom: 5.5} : {...C.upClose.view, zoom: C.upClose.view.zoom + narrow}, p, screen === 'step' && play?.index === 0 ? 5000 : 1600);
}
function startTrace() {
  const from = C.home, to = C.landmark;
  globe?.setMarks({states: true, stateNames: true, riverLines: true, cities: [from.name], spots: [{...to, name: to.short, dot: true}]});
  globe?.fit(from, to, pad());
  globe?.trace(from, to, what => {
    if (what === 'done') return partDone();
    play.message = note(false, what === 'start' ? `Start with your finger on ${from.name}.` : `The line has to end on ${to.short}. Start again from ${from.name}.`);
    drawStep();
  });
}
function partDone() {
  const L = step.levels[save.level];
  play.part++; play.work = {}; play.message = play.part < L.parts.length ? note(true, 'That’s it.') : null;
  if (play.part >= L.parts.length) {
    play.solved = true;
    const p = progress(C.id);
    p.tiles[play.index] = play.wrong ? 'copper' : 'brass';
    p.levels[play.index] = save.level; p.step = Math.min(play.index + 1, C.steps.length - 1);
    if (play.index === C.steps.length - 1) { p.done = true; }
    if (play.index === 0 || p.done) p.lastSeen = today();
    keep();
    if (play.index === 0) { globe.allowPin(false); closeUp(); }
    $('body').scrollTop = 0;
  }
  drawStep();
}
function notYet(text) { play.wrong++; play.message = note(false, `Not yet. ${text}`); drawStep(); $('body').querySelector('.note')?.scrollIntoView({block: 'nearest'}); }
function hint() {
  const list = step.levels[save.level].hints, x = list[play.hints++];
  progress(C.id).hints++; keep();
  if (x.view) globe?.go(x.view, pad());
  if (x.strip) { drawStrip(true); tuckHintIntoView(); }
  drawStep();
  $('body').querySelector('.hint:last-of-type')?.scrollIntoView({block: 'nearest'});
}
const HINTS = ['Show me where to look', 'Show me an example', 'Give me one piece'];

function drawStep() {
  const L = step.levels[save.level], part = L.parts[play.part];
  if (play.solved) return drawSolved(L);
  const q = part && PARTS[part.type](part);
  card([head(step.title, play.hints ? 'surprised' : step.key === 'find' ? 'surprised' : 'side'),
    levelPicker(() => openStep(C, play.index)),
    h('p', {}, step.say),
    L.clues?.map((c, i) => h('.clue', {}, h('b', {}, `Clue ${i + 1}`), c)),
    L.ask && h('p', {}, L.ask),
    L.parts.length > 1 && h('p.label', {}, `Part ${play.part + 1} of ${L.parts.length}`),
    q.body, play.message,
    L.hints.slice(0, play.hints).map(x => h('p.hint', {}, x.text))],
  [q.foot, play.hints < 3 && button(HINTS[play.hints], hint)]);
}

/* Each kind of question returns what goes in the card and its one main button. */
const PARTS = {
  pin: () => ({body: h('p.quiet', {}, 'Drag the globe to turn it. Pinch to go closer. Tap to drop your pin.'), foot: button('Check my pin', () => {
    const pin = play.work.pin, spot = C.landmark;
    if (!globe) return;
    if (!pin) { play.message = note(false, 'Tap the globe to drop your pin first.'); return drawStep(); }
    const off = miles(pin, spot), p = progress(C.id);
    if (!play.wrong) { p.firstPins ||= []; p.firstPins.push({date: today(), level: save.level, miles: Math.round(off)}); }
    if (off <= spot.within) { play.pinText = `Your pin was ${far(off)} away. That counts.`; return partDone(); }
    play.wrong++; play.message = miss(pin, off, spot); keep(); drawStep();
  }, '.main')}),
  trace: () => ({body: h('p.quiet', {}, `Put your finger on ${C.home.name}, slide to ${C.landmark.short}, then let go.`), foot: button('Draw the line for me', () => globe ? globe.finishLine() : partDone())}),
  choice: part => ({body: [h('p.label', {}, part.question), h('.options', {}, part.options.map((o, i) => button(o, () => i === part.answer ? partDone() : notYet(part.notYet))))]}),
  pick: part => {
    const on = play.work.on ||= new Set();
    return {body: [h('p.label', {}, part.question), h('.options', {}, part.options.map((o, i) => button(o, () => { on.has(i) ? on.delete(i) : on.add(i); play.message = null; drawStep(); }, '', {'aria-pressed': on.has(i)})))],
      foot: button('Check my picks', () => {
        if (on.size !== part.count) { play.message = note(false, `Pick ${part.count} first. You have ${on.size}.`); return drawStep(); }
        part.answer.every(i => on.has(i)) ? partDone() : notYet(part.notYet);
      }, '.main')};
  },
  order: part => {
    const got = play.work.got ||= [], n = part.items.length;
    return {body: [h('p.label', {}, part.question),
      h('ol.slots', {}, Array.from({length: n}, (_, i) => h('li', {}, i < got.length ? button(`${i + 1}. ${part.items[got[i]]}`, () => { got.splice(i, 1); play.message = null; drawStep(); }, '', {'aria-label': `Take back ${part.items[got[i]]}`}) : h('span', {}, `${i + 1}.`)))),
      got.length > 0 && h('p.quiet', {}, 'Tap one in the list to take it back.'),
      h('.options', {}, part.items.map((t, i) => got.includes(i) ? null : button(t, () => { got.push(i); play.message = null; drawStep(); })))],
    foot: button('Check my order', () => {
      if (got.length < n) { play.message = note(false, `Put all ${n} in the list first.`); return drawStep(); }
      const right = got.filter((x, i) => x === part.answer[i]).length;
      right === n ? partDone() : notYet(right ? `${right} of them ${right === 1 ? 'is' : 'are'} in the right place.` : 'None of them is in the right place. Start with the oldest.');
    }, '.main')};
  },
  number: part => {
    const v = play.work.v ||= [];
    return {body: [h('p', {}, part.question), h('.fields', {}, part.fields.map((f, i) => h('label', {}, h('input', {inputMode: 'numeric', autocomplete: 'off', maxLength: 6, value: v[i] || '', oninput: e => { v[i] = e.target.value; }}), f.label)))],
      foot: button('Check my answer', () => {
        const n = part.fields.map((_, i) => (v[i] || '').replace(/[,\s]/g, ''));
        if (n.some(x => !/^\d+$/.test(x))) { play.message = note(false, `Type a number${n.length > 1 ? ' in each box' : ''} first.`); return drawStep(); }
        const ok = part.fields.map((f, i) => +n[i] === f.answer), some = ok.findIndex(Boolean);
        ok.every(Boolean) ? partDone() : notYet((some >= 0 ? `The ${part.fields[some].label} are right. ` : '') + part.notYet);
      }, '.main')};
  },
  compare: part => ({body: [h('p.label', {}, ...(part.emphasis ? part.question.split(part.emphasis).flatMap((t, i) => i ? [h('em', {}, part.emphasis), t] : [t]) : [part.question])),
      play.work.open ? h('p', {}, part.answer) : h('p', {}, 'Say your answer out loud. Then see mine.')],
    foot: play.work.open ? button('Done', partDone, '.main') : button('Show the answer', () => { play.work.open = true; drawStep(); }, '.main')}),
  blanks: part => {
    const got = play.work.got ||= part.answer.map(() => null);
    const bits = part.text.split('{}');
    return {body: [h('p.blanks', {}, bits.flatMap((t, i) => i < got.length ? [t, button(got[i] || '____', () => { got[i] = null; play.message = null; drawStep(); }, '', {'aria-label': got[i] ? `Take back ${got[i]}` : `Blank ${i + 1}, empty`, disabled: !got[i]})] : [t])),
      h('p.quiet', {}, 'Tap a word to fill the next blank. Tap a filled blank to take it back.'),
      h('.words', {}, part.words.map(w => got.includes(w) ? null : button(w, () => { got[got.indexOf(null)] = w; play.message = null; drawStep(); })))],
    foot: button('Check my plate', () => {
      if (got.includes(null)) { play.message = note(false, 'Fill every blank first.'); return drawStep(); }
      const right = got.filter((w, i) => w === part.answer[i]).length;
      if (right === got.length) return partDone();
      got.forEach((w, i) => { if (w !== part.answer[i]) got[i] = null; });
      notYet(`${right} of ${got.length} ${right === 1 ? 'is' : 'are'} right. The others went back to the list.`);
    }, '.main')};
  },
  write: part => {
    const w = play.work; w.ticks ||= part.checks.map(() => false);
    const count = () => (w.text || '').trim().split(/\s+/).filter(Boolean).length, line = h('p.quiet', {});
    const tell = () => { line.textContent = `${count()} of ${part.max} words`; };
    tell();
    return {body: [h('label.label', {htmlFor: 'mine'}, part.question), h('textarea', {id: 'mine', value: w.text || '', maxLength: 300, oninput: e => { w.text = e.target.value; tell(); }}), line,
      h('p', {}, 'Read it back. Tick what it says.'), part.checks.map((t, i) => h('label.tick', {}, h('input', {type: 'checkbox', checked: w.ticks[i], onchange: e => { w.ticks[i] = e.target.checked; }}), t))],
    foot: button('Save my plate', () => {
      const n = count(), stop = !n ? 'Write your plate first.' : n > part.max ? `That’s ${n} words. Take out ${n - part.max}.` : !w.ticks.every(Boolean) ? 'Read it back and tick both boxes. If one isn’t true yet, add to your plate.' : '';
      if (stop) { play.message = note(false, stop); return drawStep(); }
      progress(C.id).plate = w.text.trim(); keep(); partDone();
    }, '.main')};
  }
};

function drawSolved(L) {
  const next = C.steps[play.index + 1], p = progress(C.id), up = C.upClose, first = play.index === 0;
  const more = next ? button(`Next: ${next.name}`, () => openStep(C, play.index + 1), '.main') : button('Next: Record Book', records, '.main');
  if (first) return card([head(C.landmark.name, 'happy'), note(true, play.pinText), h('p', {}, up.text),
      h('figure', {}, h('img', {src: up.photo.src, alt: up.photo.alt}), h('figcaption', {}, up.photo.caption), h('p.small', {}, up.photo.credit)),
      globe && !globe.plain && h('.clue', {}, h('b', {}, 'Look closer'), up.lookCloser), link('Open in Google Earth', up.googleEarth, '.button'), tiles(p.tiles)],
    [more]);
  card([head(step.title, 'happy'), note(true, play.wrong ? 'Solved.' : 'Solved, first try.'),
    step.key === 'label' && save.level === 'tough' ? h('p.made', {}, p.plate) : h('p', {}, L.answer),
    step.road && road(), step.key === 'trace' && h('p.stamp', {}, C.stamp), tiles(p.tiles)], [more]);
}
/* A time road: one straight scale from the oldest thing to today, so the gaps are true. */
function road() {
  const t = C.timeRoad, s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), at = a => 12 + (1 - a / t.from) * 272;
  s.setAttribute('viewBox', '0 0 300 46'); s.setAttribute('role', 'img');
  s.setAttribute('aria-label', `A time road from ${t.from} million years ago to today. ${t.items.map(i => `${i.name}, ${i.label}`).join('. ')}.`);
  s.innerHTML = `<path d="M12 14H284" stroke="#55645D" stroke-width="3"/>${t.items.map((i, n) => `<circle cx="${at(i.ago)}" cy="14" r="6" fill="${n % 2 ? '#B39A5A' : '#8A4B2E'}" stroke="#1D2924" stroke-width="1.5"/>`).join('')}<text x="6" y="42" font-size="16" fill="#1D2924">330 million years ago</text><text x="294" y="42" font-size="16" text-anchor="end" fill="#1D2924">Today</text>`;
  return h('div', {}, h('p.label', {}, 'Time road'), s, h('ol', {style: 'padding-left:24px;font-size:16px;line-height:24px'}, t.items.map(i => h('li', {}, `${i.name}: ${i.label}`))));
}

/* ---------- Record Book, mission, Passport ---------- */
const recordList = c => h('div', {}, h('h2', {}, c.records.name), h('p.quiet', {}, c.records.holder), c.records.entries.map(r => h('.record', {}, h('p.big', {}, r.beaten ? h('s', {}, r.value) : r.value), h('p.quiet', {}, r.beaten ? `${r.when}. Beaten.` : `${r.when}. Still the record.`), h('p.small', {}, 'Source: ', link(r.source, r.url)))));
function records() {
  screen = 'records'; play = {index: -1}; casePlate();
  card([head('Record Book', 'grumpy'), h('p', {}, 'An old record got broken.'), recordList(C), h('p', {}, C.records.text), h('p', {}, C.records.question)], [button('Next: Paper mission', mission, '.main')]);
}
function mission() {
  screen = 'mission'; casePlate();
  const go = (text, to) => h('a.button', {href: to}, text);
  card([head(C.mission.title, 'happy'), h('p.label', {}, 'Paper mission'), h('p', {}, C.mission.text), tiles(progress(C.id).tiles),
    h('p.label', {}, 'More in the other labs'), go('Old maps: History Lab', '../history-lab/'), go('How land is shaped: Science Lab', '../science-exploration/'), go('Water, weather and soil: Earth Lab', '../earth-lab/')], [button('Case closed. Back to cases', home, '.main')]);
}
function aside(name, draw) { // Passport and Grown-ups open over the game and go back to it
  if (!['passport', 'grown'].includes(screen)) lastScreen = screen;
  screen = name; draw();
}
function back() {
  screen = lastScreen;
  const again = {intro: () => intro(C), warmup: () => warmUp(C), records, mission}[screen];
  if (screen === 'step') { casePlate({steps: true}); drawStep(); } else again ? again() : home();
}
function passport() {
  aside('passport', () => {
    const old = [C, step, play];
    frame({title: 'Passport', caption: INFO.app, left: ['Back', back]});
    [C, step, play] = old;
    const found = cases.filter(c => save.cases[c.id]?.firstPins && (save.cases[c.id].done || save.cases[c.id].solvedBefore || save.cases[c.id].tiles.length));
    card([head('Passport', 'side'),
      !found.length && h('p', {}, 'No stamps yet. Solve a case to get the first one.'),
      found.map(c => { const p = save.cases[c.id], traced = p.tiles[3] || p.solvedBefore, over = p.done || p.solvedBefore;
        return [h('h2', {}, c.landmark.name), traced && h('p.stamp', {}, c.stamp), tiles(p.tiles), p.plate && h('p.made', {}, p.plate), over && h('p.label', {}, 'Record Book'), over && recordList(c)]; }),
      save.warmups.length > 0 && [h('p.label', {}, 'Warm-ups'), tiles(save.warmups.slice(-7).map(w => w.tile), Math.min(7, save.warmups.length))],
      found.length > 0 && h('p.quiet', {}, 'Brass tile: first try. Copper tile: more than one try.')].flat(2), [button('Back', back, '.main')]);
  });
}

/* ---------- Grown-ups ---------- */
const RESULT = {ok: "The key works. Showing Esri's pictures.", refused: TEXT.refused, other: TEXT.other, offline: 'No internet, so the key can’t be checked.'};
function grownUps() {
  aside('grown', () => {
    frame({title: 'Grown-ups', caption: INFO.app, left: ['Back', back]});
    const result = h('p', {role: 'status'}), keyBox = h('div', {style: 'display:grid;gap:8px'});
    const check = async () => { result.textContent = 'Checking the key…'; const a = globe ? await globe.begin() : 'offline'; if (a) result.textContent = RESULT[a] || ''; };
    const drawKey = () => {
      const input = h('input.key', {id: 'key', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: false});
      const ends = h('input', {id: 'ends', type: 'date', value: esriKey.ends, onchange: e => { esriKey.ends = e.target.value; }});
      keyBox.replaceChildren(...(esriKey.saved
        ? [h('p', {id: 'saved'}, `${esriKey.kept ? 'Key saved on this iPad' : 'This browser would not save the key. It works until this page closes'}. Ends in ${esriKey.lastFour}.`), button('Check key', check), button('Remove key', () => { esriKey.remove(); drawKey(); globe?.begin(); result.textContent = 'Key removed from this iPad.'; })]
        : [h('label', {htmlFor: 'key'}, 'Paste the Esri key once, then tap Save.'), input, button('Save key', () => {
            const typed = input.value.trim(); input.value = '';
            if (!typed) { result.textContent = 'Paste the key first, then tap Save key.'; return; }
            esriKey.save(typed); drawKey(); check(); })]), h('label', {htmlFor: 'ends'}, 'Key’s end date (optional)'), ends);
    };
    drawKey();
    const seen = cases.filter(c => save.cases[c.id]);
    card([head('Grown-ups'), h('h2', {}, 'Esri key'), keyBox, result,
      h('h2', {}, 'How it’s going'),
      !seen.length && h('p', {}, 'No case started yet.'),
      seen.map(c => { const p = save.cases[c.id]; return h('ul.sources', {},
        h('li', {}, `${c.landmark.short}: ${p.done ? 'solved' : `on step ${p.step + 1} of ${c.steps.length}`}`),
        (p.firstPins || []).map(f => h('li', {}, `First pin, ${day(f.date)}, ${LEVELS[f.level]}: ${f.miles} miles off`)),
        save.warmups.filter(w => w.id === c.id).map(w => h('li', {}, `Warm-up, ${day(w.date)}: ${w.miles} miles off`)),
        p.levels.length > 0 && h('li', {}, `Levels: ${p.levels.map((l, i) => `${c.steps[i].name}, ${LEVELS[l]}`).join('; ')}`),
        h('li', {}, `Hints used: ${p.hints}`), p.lastSeen && h('li', {}, `Last seen: ${day(p.lastSeen)}`)); }),
      cases.map(c => [h('p', {}, c.watchFor), h('h2', {}, `Sources for Case ${c.number}`), h('ul.sources', {}, c.sources.map(([fact, name, url]) => h('li', {}, `${fact}: `, url ? link(name, url) : name)))]).flat(),
      h('h2', {}, 'Pictures'),
      h('ul.sources', {}, h('li', {}, 'The fish: DS · BWS'), cases.map(c => [h('li', {}, `${c.upClose.photo.caption} ${c.upClose.photo.credit}. `, link('Where it came from', c.upClose.photo.source)), h('li', {}, `${c.parkMap.credit} `, link('Where it came from', c.parkMap.source))]).flat(), h('li', {}, 'State lines, rivers and the plain map: Natural Earth')),
      h('a.button', {href: 'globe-test/'}, 'Open the globe test'),
      h('p.quiet', {}, `${INFO.app} · ${INFO.code} · ${INFO.version} · ${INFO.date}`)], [button('Back', back, '.main')]);
  });
}

/* ---------- The park map (step 3) ---------- */
let parkZoom = 1, parkOn = false, globeCredits = '';
const drawCredits = () => { $('credits').firstElementChild.textContent = parkOn ? C.parkMap.credit : globeCredits; };
function showPark(on) {
  parkOn = on; $('park').hidden = $('zoomers').hidden = !on; $('globe').style.visibility = on ? 'hidden' : '';
  if (on) {
    const m = C.parkMap;
    $('park').replaceChildren(h('div', {}, h('img', {src: m.src, alt: m.alt, draggable: false})));
    drawStrip(false); parkZoom = 1; sizePark(); $('park').scrollTo(0, 0);
  }
  drawCredits();
}
function sizePark() {
  if (!parkOn) return;
  const p = pad(), box = $('window').getBoundingClientRect(), m = C.parkMap, img = $('park').querySelector('img');
  const w = Math.max(280, box.width - p.right) * parkZoom;
  img.style.width = w + 'px'; img.style.height = w * m.height / m.width + 'px';
  img.parentElement.style.margin = `0 ${p.right}px ${p.bottom}px 0`; // so every corner can be scrolled out from under the card
  $('smaller').disabled = parkZoom <= 1; $('bigger').disabled = parkZoom >= 3;
}
function zoomPark(by) {
  const s = $('park'), p = pad(), vw = s.clientWidth - p.right, vh = s.clientHeight - p.bottom, x = (s.scrollLeft + vw / 2) / parkZoom, y = (s.scrollTop + vh / 2) / parkZoom;
  parkZoom = Math.min(3, Math.max(1, parkZoom * by)); sizePark(); s.scrollTo(x * parkZoom - vw / 2, y * parkZoom - vh / 2);
}
/* The worked example: a paper strip marked in scale bars, laid along the map. */
function drawStrip(on) {
  const d = $('park').firstElementChild; d?.querySelector('svg')?.remove();
  if (!on || !d) return;
  const m = C.parkMap, [x, y] = m.strip.from, [X, Y] = m.strip.to, a = Math.atan2(Y - y, X - x) * 180 / Math.PI, n = Math.hypot(X - x, Y - y), b = m.strip.bar;
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', `0 0 ${m.width} ${m.height}`); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'A paper strip from the Visitor Center to Sunset Point, one scale bar and a bit long');
  s.innerHTML = `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="0" y="0" width="${n}" height="34" fill="#F6F7F3" stroke="#1D2924" stroke-width="3"/><rect x="0" y="0" width="${b}" height="12" fill="#8A4B2E"/><path d="M${b} 0V34" stroke="#1D2924" stroke-width="4"/></g>`;
  d.append(s);
}
function tuckHintIntoView() { const s = $('park'), m = C.parkMap, k = s.querySelector('img').clientWidth / m.width, p = pad(); s.scrollTo({left: m.strip.to[0] * k - 40, top: m.strip.from[1] * k - (s.clientHeight - p.bottom) / 2}); }

/* ---------- Start ---------- */
$('tuck').onclick = () => tuck(false);
$('passport').onclick = passport;
$('bigger').onclick = () => zoomPark(1.5);
$('smaller').onclick = () => zoomPark(1 / 1.5);
$('credits').lastElementChild.onclick = e => { const open = $('credits').classList.toggle('open'); e.target.textContent = open ? 'Fewer' : 'All credits'; e.target.setAttribute('aria-expanded', open); };
addEventListener('resize', () => sizePark());
const say = (text, retry) => { $('say').firstElementChild.textContent = text; $('say').hidden = !text; $('again').hidden = !retry; };
try {
  const names = await fetch('cases/index.json').then(r => r.json());
  cases = await Promise.all(names.map(n => fetch(`cases/${n}`).then(r => r.json())));
  home();
  try {
    globe = await makeGlobe({box: $('globe'), onMessage: say, onCredit: t => { globeCredits = t; drawCredits(); if (screen === 'step' && play?.solved) { closeUp(); drawStep(); } }, onTap: p => play?.onPin?.(p)});
    $('again').onclick = () => globe.begin();
    if (new URLSearchParams(location.search).has('test')) window.__map = globe.map; // for tests/check-case.js
    if (screen === 'step' && !play.solved) openStep(C, play.index); // he was quicker than the globe
    else if (screen === 'warmup') warmUp(C);
    else if (screen === 'home') home();
    await globe.begin();
  } catch { say("The globe can't start in this browser.", false); }
} catch { say('The lab could not open its files. Check the Wi-Fi, then close this page and open it again.', false); }
try { if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {}
