/* Code Lab checks. Run: node code-lab/tests/check.js
   1. The path and git logic behind the labs, against known answers.
   2. Every topic card against the card format, and every lab task against its own data (each target must exist). */
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
global.window = {};
const { parseFs, resolve, lookup, Repo, replay, webDoc } = require(path.join(ROOT, 'tools.js'));
const HW = require(path.join(ROOT, 'hw.js'));
let fails = 0, passes = 0;
const ok = (name, cond) => { if (cond) passes++; else { fails++; console.log('FAIL ' + name); } };
const eq = (name, got, want) => ok(`${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`, JSON.stringify(got) === JSON.stringify(want));

// --- paths
const H = '/Users/bryan', D = H + '/Documents';
eq('relative name', resolve(D, H, 'taxes'), D + '/taxes');
eq('dot dot', resolve(D, H, '../Downloads/homework1.cpp'), H + '/Downloads/homework1.cpp');
eq('two dot dots', resolve(D + '/taxes', H, '../..'), H);
eq('tilde', resolve(D, H, '~/Pictures'), H + '/Pictures');
eq('tilde alone', resolve(D, H, '~'), H);
eq('full path', resolve(D, H, '/Users/bryan/Documents/resume.docx'), D + '/resume.docx');
eq('dot', resolve(D, H, './notes.txt'), D + '/notes.txt');
eq('above root stays at root', resolve('/', H, '../../x'), '/x');
eq('trailing slash', resolve(H, H, 'Documents/'), D);
const disk = parseFs({ Users: { bryan: { Documents: { 'a.txt': 'hi' } } } });
ok('lookup finds a file', lookup(disk, D + '/a.txt').text === 'hi');
ok('lookup finds a folder', !!lookup(disk, D).k);
ok('lookup misses', lookup(disk, D + '/b.txt') === null);
ok('lookup through a file fails', lookup(disk, D + '/a.txt/x') === null);

// --- git: clean merge, conflict, refusing unsafe moves
const lines = ['a', 'b', 'c'];
const edits = [{ line: 0, text: 'A' }, { line: 2, text: 'C' }, { line: 0, text: 'Z' }];
let R = Repo({ lines, edits });
eq('nothing to commit', R.commit('x') !== null, true);
R.edit(0); eq('edit makes dirty', R.dirty(), true);
eq('commit works', R.commit('A'), null);
eq('two commits', R.S.commits.length, 2);
R.edit(1); ok('cannot switch with unsaved edit', R.go('c1') !== null); R.undo();
eq('visit old commit', R.go('c1'), null); eq('file is old again', R.S.work, lines);
R.edit(1); ok('cannot commit while visiting', R.commit('x') !== null); R.undo();
R.go('main'); eq('back to new', R.S.work, ['A', 'b', 'c']);
R = Repo({ lines, edits });
replay(R, ['branch:x', 'edit:1', 'commit:C', 'go:main', 'edit:0', 'commit:A']);
eq('clean merge has no clash', R.merge('x'), null);
eq('clean merge result', R.C(R.headId()).lines, ['A', 'b', 'C']);
eq('merge commit has two parents', R.C(R.headId()).p.length, 2);
ok('merge again is refused', R.merge('x') !== null);
R = Repo({ lines, edits });
replay(R, ['branch:x', 'edit:2', 'commit:Z', 'go:main', 'edit:0', 'commit:A']);
eq('conflict found', R.merge('x'), null);
eq('one clash', R.S.conflict.clash.length, 1);
ok('cannot finish before picking', R.finish() !== null);
R.pick(0, 'theirs'); eq('finish', R.finish(), null);
eq('picked theirs', R.C(R.headId()).lines, ['Z', 'b', 'c']);
ok('resolved flag', R.S.flags.resolved);


// --- Unit 00 logic: gates, adder, display, tiny CPU, chasers, game-tree search
const G = HW.GATES;
eq('AND table', [[0,0],[0,1],[1,0],[1,1]].map(([a,b]) => G.AND.f(a,b)), [0,0,0,1]);
eq('OR table', [[0,0],[0,1],[1,0],[1,1]].map(([a,b]) => G.OR.f(a,b)), [0,1,1,1]);
eq('XOR table', [[0,0],[0,1],[1,0],[1,1]].map(([a,b]) => G.XOR.f(a,b)), [0,1,1,0]);
eq('NAND table', [[0,0],[0,1],[1,0],[1,1]].map(([a,b]) => G.NAND.f(a,b)), [1,1,1,0]);
eq('NOT table', [0,1].map(a => G.NOT.f(a)), [1,0]);
const nand = G.NAND.f;
ok('NAND makes NOT, AND and OR', [0,1].every(a => nand(a,a) === 1-a) && [[0,0],[0,1],[1,0],[1,1]].every(([a,b]) => nand(nand(a,b),nand(a,b)) === (a&b) && nand(nand(a,a),nand(b,b)) === (a|b)));
eq('2 + 2 in the adder', HW.addBits(2, 2, 4).sum, 4);
let addAll = true; for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) { const r = HW.addBits(a, b, 4); if (r.sum + (r.carry << 4) !== a + b) addAll = false; }
ok('adder right for all 256 pairs', addAll);
eq('9 + 9 overflows 4 bits', HW.addBits(9, 9, 4).carry, 1);
eq('segments for 4', HW.SEG[4], 'bcfg');
eq('segments for 8 use all seven', HW.SEG[8].length, 7);
eq('every digit has distinct segments', new Set(Object.values(HW.SEG)).size, 10);
eq('tiny CPU adds', HW.cpuRun([['LOAD',2],['ADD',2],['OUT',0],['HALT',0]]), [4]);
eq('tiny CPU counts down', HW.cpuRun([['LOAD',3],['OUT',0],['SUB',1],['JNZ',1],['HALT',0]]), [3,2,1]);
{ // chasers: the direct chaser closes in; nobody walks through walls
  const M = HW.chase.maze(11, 15); const ch = { r: 1, c: 1, dir: null }; const P = { r: 5, c: 7, dir: 'left' };
  let okWalls = true, reached = false; for (let i = 0; i < 20; i++) { HW.chase.chaseStep(M, ch, HW.chase.chaseTarget('direct', ch, P)); if (M[ch.r][ch.c]) okWalls = false; if (ch.r === 5 && ch.c === 7) reached = true; }
  ok('direct chaser stays in the open', okWalls);
  ok('direct chaser reaches you when you stand still', reached);
  eq('ambusher aims 4 ahead', HW.chase.chaseTarget('ambush', ch, { r: 5, c: 7, dir: 'right' }), [5, 11]);
  eq('shy one heads home when close', HW.chase.chaseTarget('shy', { r: 5, c: 8 }, P, 11, 15, [9, 1]), [9, 1]);
  eq('shy one chases when far', HW.chase.chaseTarget('shy', { r: 1, c: 13 }, P, 11, 15, [9, 1]), [5, 7]);
}
{ // game tree: the full search never loses; the shallow ones can be beaten
  const T3 = HW.ttt;
  function play(depth, xMoves) { // X tries every line of play; returns true if X can win somewhere
    const b = Array(9).fill(null);
    function xTurn() { for (let i = 0; i < 9; i++) if (!b[i]) { b[i] = 'X'; let w = T3.winner(b); if (w === 'X') { b[i] = null; return true; } if (!w) { const m = T3.bestMove(b, depth).move; b[m] = 'O'; const w2 = T3.winner(b); const r = !w2 && xTurn(); b[m] = null; if (r) { b[i] = null; return true; } } b[i] = null; } return false; }
    return xTurn();
  }
  ok('full search (depth 9) never loses', !play(9));
  ok('one move ahead can be beaten', play(1));
  ok('two moves ahead can be beaten', play(2));
}

// --- cards
const app = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/app.json'), 'utf8'));
const ids = Object.values(app.modules).flatMap(m => m.cards || []);
eq('card ids unique', new Set(ids).size, ids.length);
const cards = {};
for (const id of ids) {
  const f = path.join(ROOT, 'content/topics', id + '.json');
  ok(`${id}: file exists`, fs.existsSync(f));
  if (fs.existsSync(f)) cards[id] = JSON.parse(fs.readFileSync(f, 'utf8'));
}
const files = fs.readdirSync(path.join(ROOT, 'content/topics')).filter(f => f.endsWith('.json'));
eq('no stray card files', files.length, ids.length);
const TOOLS = ['sorter', 'tree', 'terminal', 'git', 'remote', 'pr', 'python', 'web', 'gates', 'binary', 'adder', 'latch', 'calc', 'cpu', 'chase', 'ttt', 'noise'];
const INDEX = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'shared', 'content', 'index.json'), 'utf8'));
// An id with slashes is an address in another app: it must be in the shared address book (a card, or an outside link).
const linkOk = r => r.id.includes('/') ? (INDEX.cards[r.id] || INDEX.outside[r.id]) : (cards[r.id] || app.modules[r.id.split('-')[0].toUpperCase()]);
const choice = (name, q) => { ok(name + ' has options', Array.isArray(q.opts) && q.opts.length >= 2); ok(name + ' answer in range', Number.isInteger(q.a) && q.a >= 0 && q.a < q.opts.length); ok(name + ' has a reason', !!q.why); };
for (const [id, t] of Object.entries(cards)) {
  ok(`${id}: id matches`, t.id === id);
  ok(`${id}: module matches`, app.modules[t.module] && app.modules[t.module].cards.includes(id) && id.startsWith(t.module.toLowerCase() + '-'));
  ok(`${id}: level`, ['L1', 'L2', 'L3'].includes(t.level));
  ok(`${id}: idea is two lines`, Array.isArray(t.idea) && t.idea.length === 2);
  choice(`${id}: predict`, t.predict);
  ok(`${id}: interactive tool known`, TOOLS.includes(t.interactive.tool));
  ok(`${id}: lab goal`, !!t.interactive.goal);
  ok(`${id}: lab caption`, !!t.interactive.caption);
  ok(`${id}: mechanism text`, t.mechanism.text.length >= 2);
  ok(`${id}: boxed code has a caption`, !t.mechanism.equation || !!t.mechanism.equation.caption);
  ok(`${id}: figure tool known`, !t.mechanism.figure || TOOLS.includes(t.mechanism.figure.tool));
  ok(`${id}: figure caption`, !t.mechanism.figure || !!t.mechanism.figure.caption);
  ok(`${id}: try`, t.try.q && t.try.a.length);
  ok(`${id}: practice bank of 5 or more`, t.practice.bank.length >= 5);
  t.practice.bank.forEach((q, i) => choice(`${id}: practice ${i + 1}`, q));
  ok(`${id}: mission`, t.mission.task && t.mission.solution.length);
  (t.prereqs || []).forEach(p => ok(`${id}: prereq ${p.id} exists`, !!cards[p.id]));
  (t.threads || []).forEach(p => ok(`${id}: thread ${p.id} goes somewhere`, !!linkOk(p)));
  ok(`${id}: reading`, (t.reading || []).length >= 1);
  const text = JSON.stringify(t);
  ok(`${id}: no "taster"`, !/taster/i.test(text));
  ok(`${id}: no TODO`, !/TODO|lorem/i.test(text));

  // lab tasks must be reachable from the lab's own data
  const L = t.interactive;
  if (L.tool === 'tree') {
    const disk = parseFs(L.fs);
    L.tasks.forEach((k, i) => ok(`${id}: tree task ${i + 1} target exists (${k.target})`, !!lookup(disk, k.target)));
    (L.highlight || []).forEach(p => ok(`${id}: highlight exists`, !!lookup(disk, p)));
    if (L.here) ok(`${id}: you-are-here exists`, !!lookup(disk, L.here));
  }
  if (L.tool === 'sorter') L.items.forEach((x, i) => ok(`${id}: sorter item ${i + 1} bin in range`, x.a >= 0 && x.a < L.bins.length && !!x.why));
  if (L.tool === 'terminal') {
    const disk = parseFs(L.fs);
    ok(`${id}: terminal start exists`, !!lookup(disk, L.start));
    L.tasks.forEach((k, i) => { const c = k.check; ['cwd', 'exists', 'dir'].forEach(f => { if (c[f]) ok(`${id}: terminal task ${i + 1} parent of ${c[f]} exists`, !!lookup(disk, c[f].split('/').slice(0, -1).join('/') || '/') || /code-lab/.test(c[f])); }); });
  }
  if (L.tool === 'git') {
    for (const cfg of [L, t.mechanism.figure].filter(x => x && x.tool === 'git')) {
      const R = Repo(cfg);
      replay(R, cfg.setup);
      ok(`${id}: git setup ran clean`, !R.S.conflict);
      if (cfg.demo) { replay(R, cfg.demo); ok(`${id}: git demo ends clean`, !R.S.conflict); }
      cfg.edits.forEach((e, i) => ok(`${id}: edit ${i + 1} line in range`, e.line >= 0 && e.line < cfg.lines.length));
    }
  }
  if (L.tool === 'web') {
    ok(`${id}: web lab has starter and solution`, !!L.code && !!L.solution);
    L.tasks.forEach((k, i) => ok(`${id}: web task ${i + 1} has a test`, !!(k.check && k.check.test)));
    const doc = webDoc(L.code, ['true'], 'n');
    ok(`${id}: web checks go after the page`, doc.indexOf('tests') > doc.indexOf('</html>'));
  }
  if (L.tool === 'pr') ok(`${id}: pr has a part for each section`, ['title', 'state', 'body', 'commits', 'files', 'checks', 'merge'].every(k => L.parts.find(p => p.k === k)));
}
// the conflict lab must actually conflict
{
  const t = cards['g0-merge-and-conflicts'], L = t.interactive;
  const R = Repo(L); replay(R, L.setup);
  eq('G0 merge lab: first merge is clean', R.merge('new-title'), null);
  ok('G0 merge lab: first merge made a commit', !R.S.conflict && R.S.flags.merged);
  R.merge('faster-ship');
  ok('G0 merge lab: second merge clashes on the speed line', R.S.conflict && R.S.conflict.clash.length === 1 && R.S.conflict.clash[0].i === 2);
}

console.log(`${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
