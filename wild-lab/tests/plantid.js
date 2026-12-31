/* What Plant Is This? checks.  Run from the labs folder:  node wild-lab/tests/plantid.js
   Walks every answer path at every level and checks the plants, photos, credits and wording. No browser needed. */
const fs = require('fs'), path = require('path');
const APP = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(APP, f), 'utf8');
global.self = global;
for (const f of ['plant-data.js', 'plant-photos.js', 'plantid.js']) (0, eval)(read(f));
const D = self.WILD_PLANTS, PH = self.WILD_PLANT_PHOTOS, E = self.PlantEngine, page = read('index.html');
const bad = [], no = (ok, msg) => { if (!ok && !bad.includes(msg)) bad.push(msg); };
const say = a => Object.entries(a).map(([k, v]) => `${k}=${v}`).join(' > ');

/* 1. every path */
const totals = {};
for (const [name, level, wide] of [['level 1', 1, false], ['level 1, all trees', 1, true], ['level 2', 2, false], ['level 3', 3, false]]) {
  const seen = new Set(), t = totals[name] = { paths: 0, three: 0, longest: 0, screens: 0 };
  (function walk(ans, depth) {
    const n = E.next(ans, level, wide), at = `${name}: ${say(ans)}`;
    if (n.ask) {
      const vs = n.groups ? n.groups.map(g => g.v) : n.opts.map(o => o.v);
      no(vs.length > 1, `a question with one answer at ${at}`);
      no(ans[n.ask.id] === undefined, `asks the same thing twice at ${at}`);
      if (n.groups) no(vs.length <= 10, `too many pictures (${vs.length}) at ${at}`);
      if (depth > 12) return no(false, `too deep at ${at}`);
      return [...vs, E.UNSURE].forEach(v => walk({ ...ans, [n.ask.id]: v }, depth + 1));
    }
    t.paths++; t.longest = Math.max(t.longest, depth); t.screens = Math.max(t.screens, n.end.length);
    no(n.end.length > 0 && n.end.every(p => p.length > 0), `an empty ending at ${at}`);
    no(n.end.every(p => p.length <= 4), `more than 4 plants at ${at}`);
    const all = n.end.flat(), ids = all.map(p => p.id); ids.forEach(id => seen.add(id));
    no(new Set(ids).size === ids.length, `a plant twice at ${at}`);
    if (ans.blade === 'three') { t.three++; no(ids[0] === 'poisonivy', `three leaflets, but ${ids[0]} comes first at ${at}`); }
    no(!all.some((p, i) => p.danger && i && !all[i - 1].danger), `a dangerous plant after a tree at ${at}`);
    /* dangerous twins: always beside their look-alike, unless an answer rules them out */
    if (ans.leaf !== 'bare') all.forEach(p => (p.twins || []).forEach(w => {
      if (!Object.entries(w.unless || {}).some(([k, v]) => ans[k] === v)) no(ids.includes(w.id), `${p.id} without its twin ${w.id} at ${at}`);
    }));
    /* the plants shown must agree with every answer given, apart from the twins */
    const twins = new Set(['poisonivy', ...all.flatMap(p => (p.twins || []).map(w => w.id))]), fit = new Set(E.fits(ans).map(p => p.id));
    ids.forEach(id => no(fit.has(id) || twins.has(id), `${id} does not fit its answers at ${at}`));
  })({}, 0);
  D.plants.filter(p => level > 1 || wide || p.level1 || p.danger).forEach(p => no(seen.has(p.id), `${name}: ${p.id} can never be reached`));
  t.reached = seen.size;
}

/* 2. honest answers always lead to the plant, with "I can't tell" allowed at any one or two questions */
for (const p of D.plants) (function walk(ans, unsure) {
  const n = E.next(ans, 2, false);
  if (n.end) return no(n.end.flat().some(x => x.id === p.id), `right answers for ${p.id} miss it: ${say(ans)}`);
  if (unsure < 2) walk({ ...ans, [n.ask.id]: E.UNSURE }, unsure + 1);
  if (n.groups) { if (E.fits(ans).includes(p)) walk({ ...ans, [n.ask.id]: E.PICTURES[n.ask.id](p, ans) }, unsure); return; }
  const vs = p.a[n.ask.id] === undefined ? [] : [].concat(p.a[n.ask.id]);
  vs.forEach(v => { no(n.opts.some(o => o.v === v), `${n.ask.id}=${v} is missing for ${p.id} at ${say(ans)}`); walk({ ...ans, [n.ask.id]: v }, unsure); });
})({}, 0);

/* 3. winter: the six trees named in the plan, by bark and fallen seeds, at every level */
const WINTER = ['beech', 'sycamore', 'shagbark', 'hackberry', 'honeylocust', 'sweetgum'];
for (const level of [1, 2, 3]) {
  const got = new Set(); (function walk(ans) { const n = E.next(ans, level, false); if (n.end) return n.end.flat().forEach(p => got.add(p.id)); [...(n.groups ? n.groups.map(g => g.v) : n.opts.map(o => o.v)), '?'].forEach(v => walk({ ...ans, [n.ask.id]: v })); })({ kind: 'tree', leaf: 'bare' });
  no(WINTER.every(id => got.has(id)) && got.size === 6, `winter at level ${level} gives ${[...got]}`);
}

/* 4. every plant has a photo, a credit and a clue */
const ids = new Set();
D.plants.forEach(p => {
  no(!ids.has(p.id), `two plants called ${p.id}`); ids.add(p.id);
  no(p.name && p.sci && p.a.kind, `${p.id}: name, scientific name or answers missing`);
  no(p.clues.length && p.clues.every(Boolean), `${p.id}: no clue`); no(p.photos.length, `${p.id}: no photo`);
  if (p.danger) no(p.rule, `${p.id}: no warning`); else no(typeof p.warn === 'string', `${p.id}: warning not filled in (use '' if the pages list none)`);
  (p.twins || []).forEach(w => no(D.plants.find(x => x.id === w.id && x.danger), `${p.id}: unknown twin ${w.id}`));
});
no(D.plants[0].id === 'poisonivy', 'poison ivy must be the first plant in the file');
const used = new Set([...D.plants.flatMap(p => p.photos), ...D.safety.map(s => s.photo), ...D.questions.flatMap(q => q.opts.map(o => o.photo).filter(Boolean))]);
const appPhotos = id => { const m = page.match(new RegExp(`"${id}": ?(\\{[^}]*\\})`)); return m && (0, eval)('(' + m[1] + ')'); };
used.forEach(id => {
  const f = path.join(APP, 'img', id + '.webp'), c = PH[id] || appPhotos(id);
  no(fs.existsSync(f) && fs.statSync(f).size > 5000, `${id}: picture file missing`);
  no(c && c.what && c.file && c.credit, `${id}: no credit`);
  no(c && /^(CC0( \(public domain\))?|CC BY(-SA)? \d\.\d( \w\w)?|Public domain)$/i.test(c.license), `${id}: license not accepted (${c && c.license})`);
});
Object.keys(PH).forEach(id => { no(used.has(id), `${id}: credited but never shown`); no(PH[id].id === true, `${id}: would be missing from the grown-ups page`); });
D.safety.forEach(s => s.shows.forEach(id => no(D.plants.find(p => p.id === id && p.danger), `safety picture: unknown ${id}`)));

/* 5. twins cases */
no(D.twins[0].a === 'poisonivy' && D.twins[0].b === 'boxelder', 'the first Twins case must be poison ivy and boxelder');
D.twins.forEach(c => { no(ids.has(c.a) && ids.has(c.b), `twins: unknown plant in ${c.a}/${c.b}`); no(c.not.length === 2 && !c.not.includes(c.clue) && c.why, `twins: ${c.a}/${c.b} is not complete`); });

/* 6. safety wording: nothing says a plant is safe, or gives a use as food or medicine */
const words = JSON.stringify(D) + JSON.stringify(PH) + read('plantid.js').slice(read('plantid.js').indexOf('Part 2: the screens'));
[/\bsafe to\b/i, /\bis safe\b/i, /\bharmless\b/i, /\bedible\b/i, /\brecipe/i, /\btasty|delicious\b/i, /\bmedicin/i, /\bremedy|remedies|cures?\b/i, /\bherbal\b/i, /\bsyrup\b/i, /\byou can (eat|touch|pick|taste)/i, /\b(make|brew) (a )?tea\b/i]
  .forEach(r => { const m = words.match(r); no(!m, `wording to check: "${m && words.slice(Math.max(0, m.index - 30), m.index + 40)}"`); });
no(D.help.number === '1-800-222-1222' && D.help.tel === '+18002221222', 'Poison Help number changed');

for (const [k, t] of Object.entries(totals)) console.log(`${k}: ${t.paths} paths, ${t.reached} plants reached, ${t.three} three-leaflet paths, at most ${t.longest} questions and ${t.screens} screens of plants`);
console.log(`${D.plants.length} plants, ${used.size} photos in use, ${D.twins.length} Twins pairs`);
if (bad.length) { console.log(`\nFAILED: ${bad.length}`); bad.slice(0, 40).forEach(b => console.log(' - ' + b)); process.exit(1); }
console.log('All checks passed.');
