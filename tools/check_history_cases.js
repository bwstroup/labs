/* History Lab daily cases: builds 3,000 cases (case numbers 1000 to 1999 on Easy, Usual and Tough) with the case engine
   inside history-lab/index.html, and checks that each lock has exactly one answer and that a code always builds the same case.
   Since Stage 3 it also builds every level from 1 to 5 of each lock type.
   Run: node tools/check_history_cases.js   (no packages needed). Exit code 1 if anything fails. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'history-lab', 'index.html'), 'utf8');
const eng = html.match(/<script id="case-engine">([\s\S]*?)<\/script>/)[1];
const box = {}; vm.runInNewContext(eng, { globalThis: box, window: undefined, module: undefined });
const E = box.CaseEngine;
const i = html.indexOf('const CASES = ['), j = html.indexOf('\n  ];', i);
const CASES = vm.runInNewContext('(' + html.slice(i + 'const CASES = '.length, j) + '\n])');
let fail = 0, n = 0;
const SPECS = ['sieve', 'trowel', 'brush', ...[1, 2, 3, 4, 5].map(r => ({ logic: r, route: r, layers: r }))];
for (let num = 1000; num < 2000; num++) for (const lv of SPECS) {
  const K = E.make(num, lv, CASES); n++;
  if (JSON.stringify(K) !== JSON.stringify(E.make(num, lv, CASES))) { fail++; console.log(`#${num} ${JSON.stringify(lv)}: not the same case twice`); }
  for (const L of K.locks) {
    if (L.type === 'logic') { const s = E.logicSolutions(L); if (s.length !== 1) { fail++; console.log(`#${num} ${JSON.stringify(lv)}: logic grid has ${s.length} answers`); } }
    if (L.type === 'route') { const P = E.routePaths(L).sort((a, b) => a.len - b.len); if (!P.length || P[0].len !== L.len || (P[1] && P[1].len === L.len)) { fail++; console.log(`#${num} ${JSON.stringify(lv)}: route has no single best trip`); } }
    if (L.type === 'layers' && new Set(L.answer).size !== L.answer.length) { fail++; console.log(`#${num} ${JSON.stringify(lv)}: layer finds repeat`); }
  }
}
console.log(`${n} cases built, ${fail} problems.`);
process.exitCode = fail ? 1 : 0;
