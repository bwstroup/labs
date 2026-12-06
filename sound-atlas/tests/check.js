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

/* Characters off the first two iPhone keyboard pages need an extra tap (#+=). Listed, not failed. */
const EASY = /^[A-Za-z0-9\-\/:;()$&@".,?!']*$/;
const extra = codes.filter(c => !EASY.test(c));
if (extra.length) console.log("Note: these commands need the #+= keyboard page:", extra.join(" "));

console.log(`${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
