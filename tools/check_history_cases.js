/* History Lab daily cases: builds 3,000 cases (case numbers 1000 to 1999 on Easy, Usual and Tough) with the case engine
   inside history-lab/index.html, and checks that each lock has exactly one answer and that a code always builds the same case.
   Since Stage 3 it also builds every level from 1 to 5 of each lock type.
   Since Stage 4 it builds from all objects (the 10 Night Case objects and the more objects list), and builds
   every object's case on purpose for 100 numbers, so each object's clue list is checked.
   Since Stage 6 it builds 5-lock and 8-lock cases with the six new lock types, checks that each has one right answer,
   and checks that 3-lock codes still read back the same way.
   Since Stage 7 it builds fossil cases (codes that start with F) with 3 and 5 locks at every level, checks the same things,
   and checks that every fossil in history-lab/fossils/fossils.js has its photo, credit and place on the time road.
   Run: node tools/check_history_cases.js   (no packages needed). Exit code 1 if anything fails. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'history-lab', 'index.html'), 'utf8');
const eng = html.match(/<script id="case-engine">([\s\S]*?)<\/script>/)[1];
const box = {}; vm.runInNewContext(eng, { globalThis: box, window: undefined, module: undefined });
const E = box.CaseEngine;
const i = html.indexOf('const CASES = ['), j = html.indexOf('\n  ];', i);
const CASES = vm.runInNewContext('(' + html.slice(i + 'const CASES = '.length, j) + '\n])');
const m0 = html.indexOf('const MORE_OBJ = ['), m1 = html.indexOf('\n  ];', m0);
const ALL = CASES.concat(m0 < 0 ? [] : vm.runInNewContext('(' + html.slice(m0 + 'const MORE_OBJ = '.length, m1) + '\n])'));
let fail = 0, n = 0;
const SPECS = ['sieve', 'trowel', 'brush', ...[1, 2, 3, 4, 5].map(r => ({ logic: r, route: r, layers: r }))];
const JOBS = [];
for (let num = 1000; num < 2000; num++) for (const lv of SPECS) JOBS.push([num, lv, null]);
for (const o of ALL) for (let num = 3000; num < 3100; num++) JOBS.push([num, SPECS[num % SPECS.length], o.id]);
if (E.SIZES) for (let num = 1000; num < 2000; num++) for (const size of [5, 8]) for (let r = 1; r <= 5; r++) JOBS.push([num, Object.fromEntries(E.TYPES.map(t => [t, r])), null, size]);
for (const [num, lv, force, size] of JOBS) {
  const K = E.make(num, lv, ALL, force, size); n++;
  if (size && (K.locks.length !== size || new Set(K.locks.map(l => l.type)).size !== size)) { fail++; console.log(`#${num} size ${size}: wrong locks`); }
  if (size) { const P = E.parseCode(K.code); if (!P || P.size !== size || E.codeOf(num, P.rungs, size) !== K.code) { fail++; console.log(`${K.code}: code does not read back`); } }
  if (E.check) for (const L of K.locks) if (!E.check(L)) { fail++; console.log(`#${num} ${L.type}: not exactly one right answer`); }
  if (force && K.obj.id !== force) { fail++; console.log(`#${num}: asked for ${force}, got ${K.obj.id}`); }
  if (JSON.stringify(K) !== JSON.stringify(E.make(num, lv, ALL, force, size))) { fail++; console.log(`#${num} ${JSON.stringify(lv)}: not the same case twice`); }
  for (const L of K.locks) {
    if (L.type === 'logic') { const s = E.logicSolutions(L); if (s.length !== 1) { fail++; console.log(`#${num} ${JSON.stringify(lv)}: logic grid has ${s.length} answers`); } }
    if (L.type === 'route') { const P = E.routePaths(L).sort((a, b) => a.len - b.len); if (!P.length || P[0].len !== L.len || (P[1] && P[1].len === L.len)) { fail++; console.log(`#${num} ${JSON.stringify(lv)}: route has no single best trip`); } }
    if (L.type === 'layers' && new Set(L.answer).size !== L.answer.length) { fail++; console.log(`#${num} ${JSON.stringify(lv)}: layer finds repeat`); }
  }
}
/* fossil cases */
const FDIR = path.join(__dirname, '..', 'history-lab'), W = {};
vm.runInNewContext(fs.readFileSync(path.join(FDIR, 'fossils', 'fossils.js'), 'utf8'), { window: W });
const FOS = W.FOSSIL_DATA.fossils;
for (const f of FOS) {
  for (const k of ['photo', 'thumb']) if (!fs.existsSync(path.join(FDIR, f[k])) || fs.statSync(path.join(FDIR, f[k])).size < 2000) { fail++; console.log(`${f.id}: no ${k} file`); }
  if (!f.credit || /TRIKE_|TODO/.test(JSON.stringify(f))) { fail++; console.log(`${f.id}: credit or facts not filled in`); }
  if (E.periodOf(f) < 0) { fail++; console.log(`${f.id}: not on the time road`); }
}
const same = K => JSON.stringify({ ...K, rungs: 0 });   // rungs also lists lock types the case does not use
const FJOBS = [];
for (let num = 1000; num < 1500; num++) for (const size of [3, 5]) for (let r = 1; r <= 5; r++) FJOBS.push([num, r, size, null]);
for (const f of FOS) for (let num = 3000; num < 3050; num++) FJOBS.push([num, 1 + num % 5, 3, f.id]);
for (const [num, r, size, force] of FJOBS) {
  const R = Object.fromEntries(E.ALLTYPES.map(t => [t, r])), K = E.makeFossil(num, R, FOS, force, size); n++;
  if (K.locks.length !== size || new Set(K.locks.map(l => l.type)).size !== size) { fail++; console.log(`F#${num} size ${size}: wrong locks`); }
  const P = E.parseCode(K.code);
  if (!P || !P.fossil || P.size !== size || E.codeOf(num, P.rungs, size, true) !== K.code) { fail++; console.log(`${K.code}: code does not read back`); }
  else if (!force && same(E.makeFossil(num, P.rungs, FOS, null, size)) !== same(K)) { fail++; console.log(`${K.code}: typed code builds another case`); }
  if (force && K.obj.id !== force) { fail++; console.log(`F#${num}: asked for ${force}, got ${K.obj.id}`); }
  for (const L of K.locks) if (!E.check(L)) { fail++; console.log(`F#${num} ${L.type}: not exactly one right answer`); }
}
console.log(`${n} cases built from ${ALL.length} objects and ${FOS.length} fossils, ${fail} problems.`);
process.exitCode = fail ? 1 : 0;
