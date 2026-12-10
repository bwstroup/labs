/* Sound Atlas checks. Run from the repository root: node sound-atlas/tests/check.js
   Checks the content files, the save migration and the Shorthand grammar. Prints each failure and exits 1 if any. */
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else { fails++; console.log("FAIL", msg); } };

/* ---------- content ---------- */
const app = J("content/app.json"), snd = J("content/sounds.json"), u1 = J("content/unit-1.json"), scr = J("content/scripts.json"), cred = J("credits.json");
const ids = new Set(app.languages.map(l => l.id));
ok(app.order.length === 8 && app.order.every(id => ids.has(id)), "order lists the eight languages");
for (const r of app.matrix) for (const id of app.order) ok(r.values[id], `matrix "${r.feature}" has ${id}`);
for (const f of app.families) for (const id of f.ours) ok(ids.has(id), `family ${f.name} points to a real language (${id})`);
for (const id of app.order) ok(Array.isArray(snd.sounds[id]) && snd.sounds[id].length, `sounds for ${id}`);
for (const [id, sets] of Object.entries(snd.drills)) { ok(ids.has(id), `drill language ${id}`); for (const s of sets) ok(s.it.length >= 2, `drill ${id}: ${s.t} has at least two words`); }
for (const s of u1.sentences) { ok(ids.has(s.l), `sentence language ${s.l}`); ok(s.id === "sound-atlas/unit-1/" + s.l, `sentence id ${s.id}`); }
for (const h of scr.hanzi) ok(h.trace || (h.s && h.s.length), `hanzi ${h.c} has strokes or is a trace`);
for (const page of ["atlas", "sounds", "scripts"]) ok(cred.credits.some(c => c.page === page), `credit line for ${page}`);
for (const m of app.modules) ok(fs.existsSync(path.join(ROOT, "modules", m, "module.js")), `module ${m} exists`);

/* ---------- Unit 13 ---------- */
const u13 = J("content/unit-13.json");
const primes = u13.primes.groups.flatMap(g => g.items);
ok(primes.length === 65, `65 semantic primes listed (found ${primes.length})`);
ok(new Set(primes.map(p => p[0])).size === 65, "each prime listed once");
ok(primes.every(p => p[1] && p[1].length > 5), "every prime is explained");
ok(u13.levels.map(l => l.n).join() === "0,1,2,3,4,5,6", "levels 0 to 6, lowest first");
ok(u13.levels.every(l => l.id.startsWith("sound-atlas/unit-13/") && l.words.length && l.facts.length && l.shorthand), "every level has id, words, facts and a shorthand note");
const S = u13.safety;
ok(S.spelling.length === 36 && S.spelling.slice(0, 26).map(x => x[0]).join("") === "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "spelling alphabet covers A to Z and 0 to 9");
ok(Object.keys(S.morse).length === 36 && Object.values(S.morse).every(m => /^[.-]{1,5}$/.test(m)), "Morse covers A to Z and 0 to 9");
ok(new Set(Object.values(S.morse)).size === 36, "every Morse code is different");
const { morseOf } = require(path.join(ROOT, "unit-13.js"));
ok(morseOf("sos", S.morse) === "... --- ...", "SOS encodes as ... --- ...");
ok(morseOf("hi you", S.morse) === ".... .. / -.-- --- ..-", "words are split with /");
ok(u1.units.some(u => u.n === 13 && u.open), "Unit 13 is open on the roadmap");

/* ---------- saves ---------- */
const makeStore = require(path.join(ROOT, "store.js"));
const mem = init => { const m = new Map(Object.entries(init)); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), m }; };
{ // old artifact saves carry over, and old keys stay for the chat copy
  const ls = mem({ "sa-page": '"units"', "sa-tlang": '"fi"', "sa-drills": '{"fi:Length":[3,4]}', "sa-hanzi": '{"一":2}' });
  const st = makeStore(ls);
  ok(st.get("page") === "units" && st.get("tlang") === "fi", "migration keeps page and trainer language");
  ok(JSON.stringify(st.get("drills")) === '{"fi:Length":[3,4]}', "migration keeps ear-trainer scores");
  ok(st.get("hanzi")["一"] === 2, "migration keeps hanzi scores");
  ok(ls.m.has("sa-drills"), "old keys are left in place");
  ok(JSON.parse(ls.getItem("sa-save")).v === 1, "record saved at version 1");
  st.set("shorthand", { right: 1, tries: 2 });
  const again = makeStore(ls);
  ok(again.get("shorthand").tries === 2 && again.get("page") === "units", "second load reads the record, no re-migration");
  again.reset();
  ok(!ls.m.has("sa-drills") && again.get("page", "x") === "x", "reset clears saves");
}
{ const st = makeStore(mem({})); ok(st.get("page", "atlas") === "atlas", "fresh start with no saves"); }
{ const st = makeStore(mem({ "sa-save": "not json" })); ok(st.get("page", "atlas") === "atlas", "damaged save does not break start"); }

/* ---------- Shorthand ---------- */
const SH = require(path.join(ROOT, "modules/shorthand/module.js"));
const sh = J("modules/shorthand/shorthand.json");
const all = SH.entries(sh);
const codes = all.map(e => e.code), shIds = all.map(e => e.id).concat(sh.modifiers.map(m => m.id));
ok(new Set(codes).size === codes.length, "every command is spelled differently");
ok(new Set(shIds).size === shIds.length && shIds.every(i => /^sound-atlas\/shorthand\/[a-z0-9-]+$/.test(i)), "shorthand ids are unique app/module/card ids");
ok(all.every(e => /^[\x21-\x7e]+$/.test(e.code)), "every command is plain ASCII");
ok(all.every(e => !/[\/@]/.test(e.code)), "no command uses the join marks / or @");
ok(all.every(e => "glyph" in e), "every command has a glyph slot for the later alphabet");
for (const e of all) ok(SH.parse(e.code, sh)[0].entry === e, `"${e.code}" reads as itself`);
for (const x of sh.examples) ok(SH.parse(x.code, sh).every(s => s.entry), `example "${x.code}" fully understood`);
const T = (line, want) => { const got = SH.translate(line, sh); ok(got === want, `"${line}" → "${got}" (wanted "${want}")`); };
T("fix@SA/chk/pub", "Fix Sound Atlas, then test or double-check it, then publish it");
T("x-@ergative", "Explain ergative more simply");
T("alt3.@logo", "Give me 3 options for logo (a rough draft is fine)");
T("alt", "Give me some options for this");
T("ex1", "Show me an example of this");
T("chk!/?", "Right now: test or double-check it, then what's the status of the work?");
T("?!", "I'm confused about this");
T("go", "Go ahead with it");
ok(SH.parse("good", sh)[0].entry === null, "unknown words are reported, not guessed");

/* ---------- Toki Pona ---------- */
const TPm = require(path.join(ROOT, "modules/toki-pona/module.js"));
const tp = J("modules/toki-pona/toki-pona.json");
const PU = "a akesi ala alasa ale anpa ante anu awen e en esun ijo ike ilo insa jaki jan jelo jo kala kalama kama kasi ken kepeken kili kiwen ko kon kule kulupu kute la lape laso lawa len lete li lili linja lipu loje lon luka lukin lupa ma mama mani meli mi mije moku moli monsi mu mun musi mute nanpa nasa nasin nena ni nimi noka o olin ona open pakala pali palisa pan pana pi pilin pimeja pini pipi poka poki pona pu sama seli selo seme sewi sijelo sike sin sina sinpin sitelen sona soweli suli suno supa suwi tan taso tawa telo tenpo toki tomo tu unpa uta utala walo wan waso wawa weka wile".split(" ");
const KU = "kin namako oko kipisi leko monsuta tonsi jasima kijetesantakalu soko meso epiku kokosila lanpan n misikeke ku".split(" ");
const tpw = Object.fromEntries(tp.words.map(w => [w.word, w]));
ok(PU.length === 120 && PU.every(w => tpw[w] && tpw[w].set === "pu"), "all 120 pu words present");
ok(KU.every(w => tpw[w] && tpw[w].set !== "pu"), "all 17 ku suli additions present");
ok(tp.words.length === 137, `137 essential words (found ${tp.words.length})`);
ok(tp.words.every(w => w.gloss && w.group && w.id === "sound-atlas/toki-pona/" + w.word), "every word has a meaning, group and id");
ok(tp.words.every(w => TPm.wellFormed(w.word) || w.word === "n"), "every word follows Toki Pona spelling rules");
ok(!TPm.wellFormed("ti") && !TPm.wellFormed("wuta") && !TPm.wellFormed("sinmo") && TPm.wellFormed("Pelin"), "spelling checker rejects ti, wu, nm");
ok(tp.grammar.length === 12 && tp.grammar.every(g => g.examples.length), "12 grammar lessons with examples");
for (const g of tp.grammar) for (const [s] of g.examples) { const gl = TPm.gloss(s.replace("...", ""), tp); ok(gl.every(t => !t.unknown), `lesson example "${s}" uses only dictionary words`); }
const g1 = TPm.gloss("jan Ana o, o kama!", tp);
ok(g1[1].name && g1[0].word.word === "jan" && g1.length === 5, "reader marks names and splits punctuation");

/* Characters off the first two iPhone keyboard pages need an extra tap (#+=). Listed, not failed. */
const EASY = /^[A-Za-z0-9\-\/:;()$&@".,?!']*$/;
const extra = codes.filter(c => !EASY.test(c));
if (extra.length) console.log("Note: these commands need the #+= keyboard page:", extra.join(" "));

console.log(`${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
