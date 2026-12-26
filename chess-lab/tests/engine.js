/* Checks the computer opponent. Run: node chess-lab/tests/engine.js [games per level, 40] [level or all]
   The real game-worker.js plays itself. chess.js must accept every move. Reports the longest thinking time for each level.
   node chess-lab/tests/engine.js ladder [games, 20]: each level plays the one below it, to show the levels get harder in order. */
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), fs = require('fs'), path = require('path'), os = require('os'), vm = require('vm');
const HERE = path.join(__dirname, '..');
if (!isMainThread) {
  const { Chess } = require('../chess.js'), { openingMove } = require('../openings.js');
  const brain = () => { // a browser-like worker: no Node features inside
    let got; const box = vm.createContext({ postMessage: m => { got = m; if (m.from) rounds.push(m); } }), rounds = [];
    box.importScripts = f => vm.runInContext(fs.readFileSync(path.join(HERE, f), 'utf8'), box);
    vm.runInContext(fs.readFileSync(path.join(HERE, 'game-worker.js'), 'utf8'), box);
    return d => { rounds.length = 0; box.onmessage({ data: d }); return got.from ? got : rounds.pop(); };
  };
  const ask = { w: brain(), b: brain() };
  parentPort.on('message', ({ w, b, n }) => {
    const g = new Chess(), level = { w, b }, out = { w, b, n, bad: [], max: 0, slowFen: '', over1: 0, over2: 0, plies: 0, first: '' };
    while (!g.game_over() && out.plies < 400) {
      const known = openingMove(g);
      if (known) { if (!g.move(known)) { out.bad.push(known); break; } out.plies++; continue; }
      const fen = g.fen(), t = performance.now(), a = ask[g.turn()]({ id: 1, fen, level: level[g.turn()] }), ms = performance.now() - t;
      if (ms > out.max) { out.max = ms; out.slowFen = fen; } if (ms > 1000) out.over1++; if (ms > 2000) out.over2++;
      if (!g.move({ from: a.from, to: a.to, promotion: 'q' })) { out.bad.push(`${fen} ${a.from}${a.to}`); break; }
      out.plies++;
    }
    out.end = g.in_checkmate() ? 'mate' : g.in_stalemate() ? 'stalemate' : g.insufficient_material() ? 'too few pieces' : g.in_threefold_repetition() ? 'repetition' : g.in_draw() ? 'fifty moves' : 'stopped at 400';
    out.win = g.in_checkmate() ? (g.turn() === 'w' ? 'b' : 'w') : ''; out.first = g.history().slice(0, 8).join(' ');
    parentPort.postMessage(out);
  });
} else {
  const ladder = process.argv[2] === 'ladder', games = +process.argv[ladder ? 3 : 2] || (ladder ? 20 : 40), only = +process.argv[ladder ? 4 : 3];
  const jobs = [], res = [];
  for (let n = 0; n < games; n++) for (const l of [5, 4, 3, 2, 1]) {
    if (only && l !== only) continue;
    if (ladder) { if (l > 1) jobs.push(n % 2 ? { w: l, b: l - 1, n } : { w: l - 1, b: l, n }); } else jobs.push({ w: l, b: l, n });
  }
  const total = jobs.length;
  const report = () => {
    let bad = 0;
    for (const l of [1, 2, 3, 4, 5]) {
      const r = res.filter(x => Math.max(x.w, x.b) === l); if (!r.length) continue;
      bad += r.reduce((a, x) => a + x.bad.length, 0);
      const plies = r.reduce((a, x) => a + x.plies, 0);
      if (ladder) { const won = r.filter(x => x.win && x[x.win] === l).length, lost = r.filter(x => x.win && x[x.win] !== l).length; console.log(`Level ${l} against ${l - 1}: won ${won}, lost ${lost}, drew ${r.length - won - lost}`); continue; }
      const slow = r.reduce((a, x) => x.max > a.max ? x : a), ends = {}; r.forEach(x => { ends[x.end] = (ends[x.end] || 0) + 1; });
      console.log(`Level ${l}: ${r.length} games, ${plies} moves, longest think ${Math.round(slow.max)} ms, over 1 s ${r.reduce((a, x) => a + x.over1, 0)}, over 2 s ${r.reduce((a, x) => a + x.over2, 0)}, ${new Set(r.map(x => x.first)).size} different openings, ${JSON.stringify(ends)}\n  slowest at ${slow.slowFen}`);
    }
    res.flatMap(x => x.bad).forEach(b => console.log('  FAIL illegal move', b));
    console.log(bad ? `${bad} illegal moves` : `All ${total} games: every move accepted by chess.js`); process.exit(bad ? 1 : 0);
  };
  for (let i = 0; i < Math.min(total, Math.max(1, os.cpus().length - 1)); i++) {
    const w = new Worker(__filename);
    const next = r => { if (r) { res.push(r); if (res.length === total) return report(); } const j = jobs.shift(); if (j) w.postMessage(j); };
    w.on('message', next); w.on('error', e => { console.log('FAIL', e); process.exit(1); }); next();
  }
}
