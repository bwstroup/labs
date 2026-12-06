/* Code Lab checks. Run: node code-lab/tests/check.js
   1. The path and git logic behind the labs, against known answers.
   2. Every topic card against the card format, and every lab task against its own data (each target must exist). */
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
global.window = {};
const { parseFs, resolve, lookup, Repo, replay } = require(path.join(ROOT, 'tools.js'));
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
const TOOLS = ['sorter', 'tree', 'terminal', 'git', 'remote', 'pr', 'python'];
const linkOk = r => cards[r.id] || app.modules[r.id.split('-')[0].toUpperCase()];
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
