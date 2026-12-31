/* Code Lab tools. Each one is registered in window.MMTools and set up by data in a topic card:
     sorter    tap each item into the right bin (which app opens a file; mine, system or ask first)
     tree      a folder tree to open, tap and type paths into
     terminal  a pretend terminal over a pretend disk; nothing real can break
     git       save points (commits), branches, merges and conflicts on one small file
     remote    your computer and GitHub side by side: clone, commit, push, pull
     pr        a real pull request taken apart, then merged
     python    a real Python editor with Run; checks run in Python after each run; optional TI-82 column and game buttons
     web       a real web page (HTML, CSS and JavaScript in one index.html) shown beside its editor; checks run in a hidden copy
   Every tool takes (el, cfg, opt). opt.still draws a figure with no controls. opt.onGoal() is called
   when the lab's tasks are all done. Content (names, tasks, explanations) lives in the topic files. */
(function () {
  const T = (window.MMTools = window.MMTools || {});
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const noop = () => {};
  const WORKER_URL = typeof document === 'undefined' ? '' : new URL('py-worker.js', (document.currentScript && document.currentScript.src) || location.href).href;

  /* ---------- Tasks list shared by every tool ---------- */
  function taskList(el, tasks, onAll) {
    const box = document.createElement('ol');
    box.className = 'tasks';
    el.appendChild(box);
    const done = tasks.map(() => false);
    let fired = false;
    function draw() {
      const cur = done.indexOf(false);
      box.innerHTML = tasks.map((t, i) => `<li class="${done[i] ? 'ok' : i === cur ? 'cur' : ''}"><i class="tile ${done[i] ? 'on' : ''}"></i><span>${esc(t.text)}</span></li>`).join('');
      if (cur < 0 && !fired) { fired = true; onAll(); }
    }
    draw();
    return {
      // Tasks are done in order: only the current one can be ticked (then the next is tried at once).
      check(pred) { let ch = false, i; while ((i = done.indexOf(false)) >= 0 && pred(tasks[i], i)) { done[i] = true; ch = true; } if (ch) draw(); },
      get current() { const i = done.indexOf(false); return i < 0 ? null : tasks[i]; },
      get all() { return done.every(Boolean); }
    };
  }

  /* ---------- Pretend disk: {"Users": {"bryan": {"notes.txt": "hello"}}} ---------- */
  // A key whose value is an object is a folder; any other value is a file (a string is its contents).
  function parseFs(obj, name = '') {
    if (obj && typeof obj === 'object') return { n: name, k: Object.entries(obj).map(([n, v]) => parseFs(v, n)) };
    return { n: name, text: typeof obj === 'string' ? obj : '' };
  }
  const isDir = n => !!(n && n.k);
  function norm(parts) {
    const out = [];
    for (const p of parts) { if (!p || p === '.') continue; if (p === '..') out.pop(); else out.push(p); }
    return '/' + out.join('/');
  }
  function resolve(cwd, home, s) {
    s = String(s || '').trim();
    if (!s) return cwd;
    if (s === '~' || s.startsWith('~/')) s = home + s.slice(1);
    return norm((s.startsWith('/') ? [] : cwd.split('/')).concat(s.split('/')));
  }
  function lookup(root, path) {
    let n = root;
    for (const p of path.split('/').filter(Boolean)) { if (!isDir(n)) return null; n = n.k.find(c => c.n === p); if (!n) return null; }
    return n;
  }
  const parentOf = p => norm(p.split('/').slice(0, -1));
  const baseOf = p => p.split('/').filter(Boolean).pop() || '/';
  const tilde = (p, home) => (p === home ? '~' : p.startsWith(home + '/') ? '~' + p.slice(home.length) : p);

  // Draw a tree as nested rows. open: Set of folder paths shown open. mark: {path: class}.
  function treeHtml(root, open, mark, opt = {}) {
    const rows = [];
    (function walk(n, path, depth) {
      for (const c of n.k) {
        const p = (path === '/' ? '' : path) + '/' + c.n;
        const dir = isDir(c), isOpen = dir && open.has(p);
        const cls = ['row', dir ? 'dir' : 'file', mark[p] || ''].join(' ');
        const badge = opt.here === p ? '<span class="here">you are here</span>' : '';
        const note = opt.notes && opt.notes[p] && opt.showNotes ? `<span class="tnote">${esc(opt.notes[p])}</span>` : '';
        // A still tree is a picture: its rows are plain text, not buttons, so nothing looks tappable that isn't.
        const inner = `<span class="ic">${dir ? (isOpen ? '▾' : '▸') : ''}</span><span class="nm">${esc(c.n)}${dir ? '/' : ''}</span>${badge}`;
        rows.push(opt.still
          ? `<li><span class="${cls}" style="padding-left:${10 + depth * 18}px">${inner}</span>${note}</li>`
          : `<li><button type="button" class="${cls}" data-p="${esc(p)}" style="padding-left:${10 + depth * 18}px" aria-expanded="${dir ? isOpen : ''}">${inner}</button>${note}</li>`);
        if (isOpen) walk(c, p, depth + 1);
      }
    })(root, '/', 0);
    return `<ul class="tree"${opt.still ? '' : ' role="tree"'}>${rows.join('')}</ul>`;
  }
  const openTo = (set, p) => { const parts = p.split('/').filter(Boolean); for (let i = 1; i <= parts.length; i++) set.add('/' + parts.slice(0, i).join('/')); };
  const fig = (body, caption) => `<figure class="fig cl">${body}${caption ? `<figcaption>${esc(caption)}</figcaption>` : ''}</figure>`;

  /* ---------- tree ---------- */
  T.tree = function (el, cfg, opt = {}) {
    const root = parseFs(cfg.fs), home = cfg.home || '/', here = cfg.here || null;
    const open = new Set(cfg.open || []);
    if (here) openTo(open, here);
    if (opt.still) {
      (cfg.openAll ? allDirs(root) : []).forEach(p => open.add(p));
      const mark = {}; (cfg.highlight || []).forEach(p => { openTo(open, parentOf(p)); mark[p] = 'hit'; });
      el.innerHTML = fig(treeHtml(root, open, mark, { still: true, here, notes: cfg.notes, showNotes: true }) +
        (cfg.highlight && cfg.highlight[0] ? `<p class="pathline"><code>${esc(cfg.highlight[0])}</code></p>` : ''), cfg.caption);
      return;
    }
    let sel = null, typed = null;
    el.innerHTML = fig('<div class="treebox"></div><div class="pathbar" aria-live="polite"></div>', cfg.caption) +
      (cfg.typing ? `<form class="typer"><label for="ty-${opt.id}">Type a path${here ? ` (you are in <code>${esc(tilde(here, home))}</code>)` : ''}</label>
        <div class="trow"><input id="ty-${opt.id}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="for example ~/Documents"><button class="btn" type="submit">Go</button></div></form>` : '') +
      '<div class="tk"></div>';
    const tasks = taskList(el.querySelector('.tk'), cfg.tasks || [], opt.onGoal || noop);
    function draw() {
      const mark = {}; if (sel) mark[sel] = 'sel'; if (typed && typed.ok) mark[typed.path] = 'sel';
      el.querySelector('.treebox').innerHTML = treeHtml(root, open, mark, { here, notes: cfg.notes });
      const bar = el.querySelector('.pathbar');
      if (typed) {
        bar.innerHTML = typed.ok ? `<b>Points to</b> <code>${esc(typed.path)}</code> · a ${typed.dir ? 'folder' : 'file'}`
          : `<b>Nothing lives at</b> <code>${esc(typed.path)}</code>. Check the spelling, capitals and slashes.`;
      } else if (sel) {
        const n = lookup(root, sel);
        bar.innerHTML = `<b>Path</b> <code>${esc(sel)}</code>${home !== '/' && sel.startsWith(home) ? ` · short form <code>${esc(tilde(sel, home))}</code>` : ''}` +
          (cfg.notes && cfg.notes[sel] ? `<span class="tnote">${esc(cfg.notes[sel])}</span>` : '') + (n && !isDir(n) && n.text ? `<span class="tnote">${esc(n.text)}</span>` : '');
      } else bar.innerHTML = '<span class="hint">Tap a folder to open it. Tap a file to see its path.</span>';
    }
    el.querySelector('.treebox').addEventListener('click', e => {
      const b = e.target.closest('button[data-p]'); if (!b) return;
      const p = b.dataset.p, n = lookup(root, p);
      if (isDir(n)) { if (open.has(p)) open.delete(p); else open.add(p); }
      sel = p; typed = null;
      tasks.check(t => !t.how || t.how === 'tap' ? t.target === p : false);
      draw();
    });
    const form = el.querySelector('.typer');
    if (form) form.addEventListener('submit', e => {
      e.preventDefault();
      const raw = form.querySelector('input').value.trim();
      if (!raw) return;
      const path = resolve(here || home, home, raw), n = lookup(root, path);
      typed = { path, ok: !!n, dir: isDir(n) };
      sel = null;
      if (n) openTo(open, isDir(n) ? path : parentOf(path));
      const form_ = raw.startsWith('~') ? 'home' : raw.startsWith('/') ? 'full' : 'relative';
      tasks.check(t => t.how === 'type' && t.target === path && !!n && (!t.form || t.form === form_));
      draw();
    });
    draw();
  };
  function allDirs(root) {
    const out = [];
    (function walk(n, p) { for (const c of n.k || []) if (isDir(c)) { const q = (p === '/' ? '' : p) + '/' + c.n; out.push(q); walk(c, q); } })(root, '/');
    return out;
  }

  /* ---------- sorter ---------- */
  T.sorter = function (el, cfg, opt = {}) {
    if (opt.still) {
      const cols = cfg.bins.map((b, i) => `<div class="bin"><h3>${esc(b)}</h3><ul>${cfg.items.filter(x => x.a === i).slice(0, cfg.stillCount || 3).map(x => `<li><code>${esc(x.name)}</code></li>`).join('')}</ul></div>`).join('');
      el.innerHTML = fig(`<div class="bins" style="--n:${cfg.bins.length}">${cols}</div>`, cfg.caption);
      return;
    }
    const queue = cfg.items.map((_, i) => i);
    let right = 0, cur = null;
    el.innerHTML = fig(`<div class="sortbox"><p class="sprompt">${esc(cfg.prompt)}</p><div class="item" aria-live="polite"></div><div class="opts sb" role="group" aria-label="Bins">${cfg.bins.map((b, i) => `<button type="button" data-i="${i}">${esc(b)}</button>`).join('')}</div><p class="why" hidden></p></div>`, cfg.caption) + '<p class="score"></p>';
    const fire = opt.onGoal || noop;
    function show() {
      el.querySelector('.score').innerHTML = `<span class="tiles">${cfg.items.map((_, i) => `<i class="${i < right ? 'on' : ''}"></i>`).join('')}</span> ${right} of ${cfg.items.length} sorted`;
      const why = el.querySelector('.why'); why.hidden = true;
      el.querySelectorAll('.sb button').forEach(b => { b.disabled = false; b.className = ''; });
      if (!queue.length) { el.querySelector('.item').innerHTML = `<b>All sorted.</b> ${esc(cfg.doneText || '')}`; el.querySelectorAll('.sb button').forEach(b => b.disabled = true); fire(); return; }
      cur = queue[0];
      const it = cfg.items[cur];
      el.querySelector('.item').innerHTML = `<code class="big">${esc(it.name)}</code>${it.sub ? `<span class="sub">${esc(it.sub)}</span>` : ''}`;
    }
    el.querySelector('.sb').addEventListener('click', e => {
      const b = e.target.closest('button[data-i]'); if (!b || b.disabled) return;
      const it = cfg.items[cur], ok = +b.dataset.i === it.a;
      queue.shift();
      if (ok) right++; else queue.push(cur);
      el.querySelectorAll('.sb button').forEach(x => { x.disabled = true; x.classList.toggle('right', +x.dataset.i === it.a); x.classList.toggle('picked', x === b); });
      const why = el.querySelector('.why');
      why.innerHTML = `<b>${ok ? 'Yes.' : 'This one goes in “' + esc(cfg.bins[it.a]) + '”. It comes back later.'}</b> ${esc(it.why)} <button type="button" class="btn nexti">Next</button>`;
      why.hidden = false;
      why.querySelector('.nexti').onclick = show;
      why.querySelector('.nexti').focus();
    });
    show();
  };

  /* ---------- terminal ---------- */
  T.terminal = function (el, cfg, opt = {}) {
    const root = parseFs(cfg.fs), home = cfg.home || '/';
    let cwd = cfg.start || home;
    const user = cfg.user || 'you';
    let user_ = '';
    const prompt = () => `${user_}${user}@codelab ${tilde(cwd, home)} %`;
    if (opt.still) {
      el.innerHTML = fig(`<pre class="term still">${(cfg.demo || []).map(([c, out]) => `<span class="pr">${esc(c[0])}</span> ${esc(c[1])}\n${out ? esc(out) + '\n' : ''}`).join('')}</pre>`, cfg.caption);
      return;
    }
    const log = [];
    const flags = { ran: new Set() };
    el.innerHTML = `<div class="termwrap"><div>${fig('<pre class="term" aria-live="polite"></pre><form class="tline"><label class="pr" for="tm-' + opt.id + '"></label><input id="tm-' + opt.id + '" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"></form>', cfg.caption)}
      <div class="chipsrow">${(cfg.chips || ['help', 'pwd', 'ls', 'cd ..', 'cd ~']).map(c => `<button type="button" class="chip" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div></div>
      <div class="minitree"><p class="mtl">The same disk as a tree</p><div class="mt"></div></div></div><div class="tk"></div>`;
    const tasks = taskList(el.querySelector('.tk'), cfg.tasks || [], opt.onGoal || noop);
    const out = el.querySelector('.term'), inp = el.querySelector('.tline input');
    const hist = []; let hi = 0;
    const say = s => log.push(s);
    const kids = n => n.k.map(c => c.n + (isDir(c) ? '/' : '')).join('   ') || '(empty folder)';
    const CMDS = {
      help() { say((cfg.helpText || [
        'pwd          print where you are (print working directory)',
        'ls           list what is in this folder',
        'ls NAME      list what is in another folder',
        'cd NAME      go into a folder      cd ..  go up one      cd ~  go home',
        'mkdir NAME   make a new folder',
        'touch NAME   make a new empty file',
        'cat NAME     show what is in a file',
        'mv A B       move A into folder B, or rename A to B',
        'rm NAME      delete a file for good (no Trash)',
        'clear        clear the screen']).join('\n')); },
      pwd() { say(cwd); },
      ls(a) { const p = resolve(cwd, home, a[0]), n = lookup(root, p); if (!n) return say(`ls: ${a[0]}: No such file or directory`); say(isDir(n) ? kids(n) : n.n); },
      cd(a) { const p = resolve(cwd, home, a[0] || '~'), n = lookup(root, p); if (!n) return say(`cd: no such file or directory: ${a[0]}`); if (!isDir(n)) return say(`cd: not a directory: ${a[0]}`); cwd = p; },
      mkdir(a) { return make(a, true); },
      touch(a) { return make(a, false); },
      cat(a) { const p = resolve(cwd, home, a[0]), n = lookup(root, p); if (!n) return say(`cat: ${a[0]}: No such file or directory`); if (isDir(n)) return say(`cat: ${a[0]}: Is a directory`); say(n.text || '(this file is empty)'); },
      rm(a) {
        if (!a[0]) return say('usage: rm NAME');
        const p = resolve(cwd, home, a[a.length - 1]), n = lookup(root, p);
        if (!n) return say(`rm: ${a[a.length - 1]}: No such file or directory`);
        if (isDir(n)) return say(`rm: ${a[a.length - 1]}: is a directory. (Real terminals can delete whole folders with rm -r. This one will not.)`);
        if ((cfg.protect || []).some(x => p.startsWith(x))) return say(`rm: ${a[0]}: Operation not permitted. (That belongs to the system.)`);
        const par = lookup(root, parentOf(p)); par.k = par.k.filter(c => c !== n);
        say('(gone: no Trash, no undo)');
      },
      mv(a) {
        if (a.length < 2) return say('usage: mv FROM TO');
        const src = resolve(cwd, home, a[0]), n = lookup(root, src);
        if (!n) return say(`mv: ${a[0]}: No such file or directory`);
        if ((cfg.protect || []).some(x => src.startsWith(x))) return say(`mv: ${a[0]}: Operation not permitted. (That belongs to the system.)`);
        let dst = resolve(cwd, home, a[1]), d = lookup(root, dst);
        if (isDir(d)) { if (dst === src || dst.startsWith(src + '/')) return say('mv: cannot move a folder inside itself'); if (d.k.find(c => c.n === n.n)) return say(`mv: ${n.n} already exists there`); }
        else { if (d) return say(`mv: ${a[1]} already exists`); const dp = lookup(root, parentOf(dst)); if (!isDir(dp)) return say(`mv: ${a[1]}: No such file or directory`); d = dp; n.n = baseOf(dst); }
        const par = lookup(root, parentOf(src)); par.k = par.k.filter(c => c !== n); d.k.push(n);
      },
      clear() { log.length = 0; }
    };
    function make(a, dir) {
      if (!a[0]) return say(`usage: ${dir ? 'mkdir' : 'touch'} NAME`);
      const p = resolve(cwd, home, a[0]), par = lookup(root, parentOf(p));
      if (!isDir(par)) return say(`${dir ? 'mkdir' : 'touch'}: ${a[0]}: No such file or directory`);
      if (lookup(root, p)) { if (dir) say(`mkdir: ${a[0]}: File exists`); return; }
      par.k.push(dir ? { n: baseOf(p), k: [] } : { n: baseOf(p), text: '' });
    }
    function run(line) {
      say(`${prompt()} ${line}`);
      const words = line.trim().split(/\s+/).filter(Boolean);
      if (!words.length) return;
      const [cmd, ...args] = words;
      const fake = (cfg.fake || []).find(f => new RegExp('^' + f.cmd + '$').test(line.trim()));
      if (fake) {
        const where = !fake.cwd || cwd === fake.cwd;
        say(where ? fake.out : (fake.elsewhere || `${cmd}: cannot find that from here (${tilde(cwd, home)})`));
        if (where) { flags.ran.add(cmd); flags.last = line.trim(); } else flags.failed = line.trim();
        if (where && fake.prompt) user_ = fake.prompt;
      }
      else if (CMDS[cmd]) { CMDS[cmd](args.filter(x => !x.startsWith('-'))); flags.ran.add(cmd); flags.last = line.trim(); }
      else if (/^(sudo|format|diskutil|del|rmdir)$/.test(cmd)) say(`${cmd}: not in this pretend terminal. Some real commands like this can wipe a disk, so check before you copy one from the internet.`);
      else say(`command not found: ${cmd}. Type help for the list.`);
      tasks.check(t => {
        const c = t.check || {};
        if (c.ran && !flags.ran.has(c.ran)) return false;
        if (c.failed && !(flags.failed && new RegExp('^' + c.failed + '$').test(flags.failed))) return false;
        if (c.cmd && !(flags.last && new RegExp('^' + c.cmd + '$').test(flags.last))) return false;
        if (c.cwd && cwd !== c.cwd) return false;
        if (c.exists && !lookup(root, c.exists)) return false;
        if (c.gone && lookup(root, c.gone)) return false;
        if (c.dir && !isDir(lookup(root, c.dir))) return false;
        return true;
      });
    }
    function draw() {
      out.textContent = log.join('\n');
      out.scrollTop = out.scrollHeight;
      el.querySelector('.tline .pr').textContent = prompt();
      const open = new Set(allDirs(root));
      el.querySelector('.mt').innerHTML = treeHtml(root, open, { [cwd]: 'sel' }, { still: true });
    }
    el.querySelector('.tline').addEventListener('submit', e => { e.preventDefault(); const v = inp.value; inp.value = ''; if (v.trim()) { hist.push(v); hi = hist.length; } run(v); draw(); });
    inp.addEventListener('keydown', e => {
      if (e.key === 'ArrowUp' && hi > 0) { inp.value = hist[--hi]; e.preventDefault(); }
      if (e.key === 'ArrowDown') { hi = Math.min(hist.length, hi + 1); inp.value = hist[hi] || ''; e.preventDefault(); }
    });
    el.querySelector('.chipsrow').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; run(b.dataset.c); draw(); });
    say(cfg.welcome || 'Pretend terminal. Nothing here touches your real computer. Type help and press Go.');
    draw();
  };

  /* ---------- git ---------- */
  // One small file with numbered lines. Edits replace a line. Commits keep a copy of every line.
  function Repo(cfg) {
    const S = { commits: [], br: { main: 'c1' }, order: ['main'], head: { b: 'main' }, work: null, n: 1, flags: {}, conflict: null };
    S.commits.push({ id: 'c1', p: [], msg: cfg.firstMsg || 'First save', lines: cfg.lines.slice(), lane: 'main' });
    S.work = cfg.lines.slice();
    const C = id => S.commits.find(c => c.id === id);
    const headId = () => (S.head.b ? S.br[S.head.b] : S.head.c);
    const dirty = () => S.work.join('\n') !== C(headId()).lines.join('\n');
    const ancestors = id => { const seen = new Set(), st = [id]; while (st.length) { const x = st.pop(); if (seen.has(x)) continue; seen.add(x); st.push(...C(x).p); } return seen; };
    const R = {
      S, C, headId, dirty,
      edit(i) {
        if (S.conflict) return 'Finish the merge first.';
        const e = cfg.edits[i]; S.work[e.line] = e.text; S.flags.edited = true; return null;
      },
      undo() { S.work = C(headId()).lines.slice(); return null; },
      commit(msg) {
        if (S.conflict) return 'Pick a side for every clash first.';
        if (!S.head.b) return 'You are visiting an old save. Switch back to a branch before you save new work.';
        if (!dirty()) return 'Nothing to save: the file is the same as the last save. Make an edit first.';
        const id = 'c' + ++S.n;
        S.commits.push({ id, p: [headId()], msg: msg || 'Save ' + S.n, lines: S.work.slice(), lane: S.head.b });
        S.br[S.head.b] = id; return null;
      },
      branch(name) {
        if (S.conflict) return 'Finish the merge first.';
        if (S.br[name]) return `There is already a branch called ${name}.`;
        S.br[name] = headId(); S.order.push(name); S.head = { b: name }; S.flags.branched = true; return null;
      },
      go(target) {
        if (S.conflict) return 'Finish the merge first.';
        if (dirty()) return 'You have an edit that is not saved. Commit it, or undo it, before you switch.';
        if (S.br[target]) { if (!S.head.b) S.flags.back = true; S.head = { b: target }; }
        else if (C(target)) { if (S.head.b && S.br[S.head.b] === target) return null; S.head = { c: target }; S.flags.visited = true; }
        S.work = C(headId()).lines.slice(); return null;
      },
      merge(name) {
        if (!S.head.b) return 'Switch to the branch you want to merge into first.';
        if (name === S.head.b) return 'A branch cannot merge into itself.';
        if (dirty()) return 'Commit or undo your edit before merging.';
        const ours = headId(), theirs = S.br[name];
        const aOurs = ancestors(ours);
        if (aOurs.has(theirs)) return `Nothing to merge: ${S.head.b} already has everything in ${name}.`;
        const aTheirs = ancestors(theirs);
        // nearest common save: the shared ancestor with the highest number
        const base = [...aOurs].filter(x => aTheirs.has(x)).sort((x, y) => +y.slice(1) - +x.slice(1))[0];
        const o = C(base).lines, a = C(ours).lines, b = C(theirs).lines;
        const lines = [], clash = [];
        o.forEach((ol, i) => {
          if (a[i] === b[i]) lines.push(a[i]);
          else if (a[i] === ol) lines.push(b[i]);
          else if (b[i] === ol) lines.push(a[i]);
          else { lines.push(null); clash.push({ i, ours: a[i], theirs: b[i], pick: null }); }
        });
        S.conflict = { from: name, into: S.head.b, theirs, lines, clash };
        if (!clash.length) return R.finish();
        S.flags.clashed = true; return null;
      },
      pick(k, side) { const c = S.conflict.clash[k]; c.pick = side; S.conflict.lines[c.i] = side === 'ours' ? c.ours : c.theirs; return null; },
      finish() {
        const M = S.conflict; if (!M) return null;
        if (M.clash.some(c => !c.pick)) return 'Pick a side for every clash first.';
        const id = 'c' + ++S.n;
        S.commits.push({ id, p: [headId(), M.theirs], msg: `Merge ${M.from} into ${M.into}`, lines: M.lines.slice(), lane: M.into, merge: true });
        S.br[M.into] = id; S.work = M.lines.slice(); S.flags.merged = true; if (M.clash.length) S.flags.resolved = true;
        S.conflict = null; return null;
      }
    };
    return R;
  }
  function replay(R, ops) {
    for (const op of ops || []) {
      const [k, v] = op.split(':');
      if (k === 'edit') R.edit(+v); else if (k === 'commit') R.commit(v); else if (k === 'branch') R.branch(v);
      else if (k === 'go') R.go(v); else if (k === 'merge') R.merge(v); else if (k === 'pick') R.S.conflict.clash.forEach((_, i) => R.pick(i, v)); else if (k === 'finish') R.finish();
    }
    R.S.flags = {};
  }
  function graphSvg(R, opt = {}) {
    const S = R.S, lanes = S.order, X = 26, DX = 44, Y = 22, DY = 40;
    const pos = {}; S.commits.forEach((c, i) => pos[c.id] = [X + i * DX, Y + lanes.indexOf(c.lane) * DY]);
    const W = X * 2 + (S.commits.length - 1) * DX + 90, H = Y * 2 + (lanes.length - 1) * DY + 8;
    let s = '';
    S.commits.forEach(c => c.p.forEach(p => {
      const [x1, y1] = pos[p], [x2, y2] = pos[c.id];
      s += y1 === y2 ? `<line class="e" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>` : `<path class="e" d="M${x1},${y1} C${x1 + DX * 0.7},${y1} ${x2 - DX * 0.7},${y2} ${x2},${y2}"/>`;
    }));
    const hid = R.headId();
    S.commits.forEach(c => {
      const [x, y] = pos[c.id];
      s += `<circle class="cm ${c.merge ? 'mg' : ''} ${c.id === hid ? 'hd' : ''}" cx="${x}" cy="${y}" r="${c.id === hid ? 9 : 7}"><title>${esc(c.id + ': ' + c.msg)}</title></circle>`;
      s += `<text class="cid" x="${x}" y="${y + 22}" text-anchor="middle">${c.id}</text>`;
    });
    lanes.forEach(b => {
      const [x, y] = pos[S.br[b]];
      const on = S.head.b === b;
      s += `<text class="bl ${on ? 'on' : ''}" x="${x + 14}" y="${y - 8}">${esc(b)}${on ? ' ← you' : ''}</text>`;
    });
    if (!S.head.b) { const [x, y] = pos[hid]; s += `<text class="bl on" x="${x + 14}" y="${y + 6}">← you (visiting)</text>`; }
    return `<svg class="gitg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(opt.alt || 'Commit graph')}">${s}</svg>`;
  }
  T.git = function (el, cfg, opt = {}) {
    const R = Repo(cfg);
    replay(R, cfg.setup);
    if (opt.still) {
      replay(R, cfg.demo);
      el.innerHTML = fig(`<div class="gscroll">${graphSvg(R, { alt: cfg.alt })}</div>`, cfg.caption);
      return;
    }
    const allow = new Set(cfg.allow || ['edit', 'commit']);
    el.innerHTML = fig('<div class="gscroll"></div>', cfg.caption) + '<div class="gpanel"></div><p class="gmsg" aria-live="polite"></p><div class="tk"></div>';
    const tasks = taskList(el.querySelector('.tk'), cfg.tasks || [], opt.onGoal || noop);
    let msg = cfg.intro || '';
    const S = R.S;
    function check() {
      const sideCommits = Object.keys(S.br).filter(b => b !== 'main').map(b => { const m = new Set(); (function w(id) { if (m.has(id)) return; m.add(id); R.C(id).p.forEach(w); })(S.br.main); let k = 0; (function w(id, seen = new Set()) { if (seen.has(id) || m.has(id)) return; seen.add(id); k++; R.C(id).p.forEach(p => w(p, seen)); })(S.br[b]); return k; });
      tasks.check(t => {
        const c = t.check || {};
        if (c.commits && S.commits.length < c.commits) return false;
        if (c.visited && !S.flags.visited) return false;
        if (c.back && !S.flags.back) return false;
        if (c.branched && !S.flags.branched) return false;
        if (c.ahead && !sideCommits.some(k => k >= c.ahead)) return false;
        if (c.on && S.head.b !== c.on) return false;
        if (c.merged && !S.flags.merged) return false;
        if (c.clashed && !S.flags.clashed) return false;
        if (c.resolved && !S.flags.resolved) return false;
        if (c.edited && !(S.flags.edited && R.dirty())) return false;
        return true;
      });
    }
    function act(fn) { const err = fn(); msg = err || ''; check(); draw(); }
    function draw() {
      el.querySelector('.gscroll').innerHTML = graphSvg(R);
      const g = el.querySelector('.gscroll'); g.scrollLeft = g.scrollWidth;
      const M = S.conflict, hid = R.headId(), base = R.C(hid).lines;
      const where = S.head.b ? `On branch <b>${esc(S.head.b)}</b>` : `<b>Visiting old save ${hid}</b>. Your branches are untouched.`;
      const file = M ? '' : `<div class="file"><div class="fh"><code>${esc(cfg.file)}</code> ${R.dirty() ? '<span class="dirty">edited, not saved yet</span>' : '<span class="clean">same as the last save</span>'}</div>
        <ol>${S.work.map((l, i) => `<li class="${l !== base[i] ? 'chg' : ''}"><code>${esc(l)}</code></li>`).join('')}</ol></div>`;
      let ctl = '';
      if (M) {
        ctl = `<div class="clash"><p><b>Merge clash.</b> ${esc(M.from)} and ${esc(M.into)} both changed the same line. Git cannot guess which you want, so it asks.</p>
          ${M.clash.map((c, k) => `<pre class="mark">&lt;&lt;&lt;&lt;&lt;&lt;&lt; ${esc(M.into)} (yours)\n${esc(c.ours)}\n=======\n${esc(c.theirs)}\n&gt;&gt;&gt;&gt;&gt;&gt;&gt; ${esc(M.from)}</pre>
          <div class="opts" role="group" aria-label="Pick a side"><button type="button" data-pick="${k}:ours" aria-pressed="${c.pick === 'ours'}">Keep ${esc(M.into)}'s line</button><button type="button" data-pick="${k}:theirs" aria-pressed="${c.pick === 'theirs'}">Keep ${esc(M.from)}'s line</button></div>`).join('')}
          <button type="button" class="btn primary" data-a="finish">Finish the merge</button></div>`;
      } else {
        const btn = (a, t, extra = '') => `<button type="button" class="btn" data-a="${a}" ${extra}>${esc(t)}</button>`;
        const rows = [];
        if (allow.has('edit')) rows.push(`<div class="grow"><span class="gl">Edit the file</span>${cfg.edits.map((e, i) => `<button type="button" class="btn" data-edit="${i}">${esc(e.label)}</button>`).join('')}${R.dirty() ? btn('undo', 'Undo the edit') : ''}</div>`);
        if (allow.has('commit')) rows.push(`<div class="grow"><span class="gl">Save it</span>${btn('commit', 'Commit (make a save point)')}</div>`);
        if (allow.has('branch')) { const free = (cfg.branchNames || []).filter(n => !S.br[n]); if (free.length) rows.push(`<div class="grow"><span class="gl">New branch</span>${free.map(n => btn('branch', n, `data-v="${esc(n)}"`)).join('')}</div>`); }
        if (allow.has('switch') && S.order.length > 1) rows.push(`<div class="grow"><span class="gl">Switch to</span>${S.order.filter(b => b !== S.head.b).map(b => btn('go', b, `data-v="${esc(b)}"`)).join('')}</div>`);
        if (allow.has('merge') && S.head.b) rows.push(`<div class="grow"><span class="gl">Merge into ${esc(S.head.b)}</span>${S.order.filter(b => b !== S.head.b).map(b => btn('merge', 'Merge ' + b, `data-v="${esc(b)}"`)).join('')}</div>`);
        if (allow.has('visit')) rows.push(`<div class="grow"><span class="gl">Go back to a save</span>${S.commits.map(c => btn('go', c.id + ': ' + c.msg, `data-v="${c.id}" ${c.id === hid ? 'disabled' : ''}`)).join('')}${!S.head.b ? btn('go', 'Back to main', 'data-v="main"') : ''}</div>`);
        ctl = rows.join('');
      }
      el.querySelector('.gpanel').innerHTML = `<p class="where">${where}</p>${file}${ctl}`;
      el.querySelector('.gmsg').textContent = msg;
    }
    let saves = 0;
    el.querySelector('.gpanel').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.edit) return act(() => R.edit(+b.dataset.edit));
      if (b.dataset.pick) { const [k, side] = b.dataset.pick.split(':'); return act(() => R.pick(+k, side)); }
      const a = b.dataset.a, v = b.dataset.v;
      if (a === 'commit') { const last = cfg.edits.find(x => R.S.work[x.line] === x.text && R.C(R.headId()).lines[x.line] !== x.text); return act(() => R.commit(last ? last.msg || last.label : 'Save ' + ++saves)); }
      if (a === 'undo') return act(R.undo);
      if (a === 'branch') return act(() => R.branch(v));
      if (a === 'go') return act(() => R.go(v));
      if (a === 'merge') return act(() => R.merge(v));
      if (a === 'finish') return act(R.finish);
    });
    draw();
  };

  /* ---------- remote: your computer and GitHub ---------- */
  T.remote = function (el, cfg, opt = {}) {
    const S = { gh: ['c1', 'c2'], me: null, n: 2, flags: {} };
    const chain = (list, cls) => list ? `<div class="chain">${list.map((c, i) => `${i ? '<i class="ln"></i>' : ''}<span class="dot ${cls(c)}">${c}</span>`).join('')}</div>` : '<p class="hint">No copy here yet.</p>';
    if (opt.still) {
      const me = ['c1', 'c2', 'c3'];
      el.innerHTML = fig(`<div class="remote"><div class="side"><h3>Your computer</h3>${chain(me, c => c === 'c3' ? 'new' : '')}</div><div class="arrows"><span>push →</span><span>← pull</span></div><div class="side"><h3>GitHub</h3>${chain(S.gh, () => '')}</div></div>`, cfg.caption);
      return;
    }
    el.innerHTML = fig('<div class="remote"></div>', cfg.caption) + '<div class="rbtns"></div><p class="gmsg" aria-live="polite"></p><div class="tk"></div>';
    const tasks = taskList(el.querySelector('.tk'), cfg.tasks || [], opt.onGoal || noop);
    let msg = '';
    const has = (list, c) => list && list.includes(c);
    function draw() {
      const onlyMe = c => (has(S.me, c) && !has(S.gh, c) ? 'new' : ''), onlyGh = c => (has(S.gh, c) && !has(S.me, c) ? 'new' : '');
      el.querySelector('.remote').innerHTML = `<div class="side"><h3>Your computer</h3>${chain(S.me, onlyMe)}</div><div class="arrows"><span>push →</span><span>← pull</span></div><div class="side"><h3>GitHub</h3>${chain(S.gh, onlyGh)}</div>`;
      const b = (a, t, dis) => `<button type="button" class="btn" data-a="${a}" ${dis ? 'disabled' : ''}>${esc(t)}</button>`;
      el.querySelector('.rbtns').innerHTML = [b('clone', 'Clone (copy GitHub to your computer)', !!S.me), b('commit', 'Commit on your computer', !S.me), b('push', 'Push (send your saves up)', !S.me), b('pull', 'Pull (bring new saves down)', !S.me), b('other', cfg.otherLabel || 'Claude pushes a change from the cloud', false)].join('');
      el.querySelector('.gmsg').textContent = msg;
    }
    const next = () => 'c' + ++S.n;
    el.querySelector('.rbtns').addEventListener('click', e => {
      const bt = e.target.closest('button[data-a]'); if (!bt || bt.disabled) return;
      const a = bt.dataset.a;
      const bump = k => { S.flags[k] = (S.flags[k] || 0) + 1; };
      if (a === 'clone') { S.me = S.gh.slice(); bump('cloned'); msg = 'Cloned. Your computer now has its own full copy, history and all.'; }
      if (a === 'commit') { S.me.push(next()); bump('committed'); msg = 'Saved on your computer only. GitHub does not know yet.'; }
      if (a === 'other') { S.gh.push(next()); bump('other'); msg = 'Someone else pushed. GitHub moved ahead of your copy.'; }
      if (a === 'push') {
        const missing = S.gh.filter(c => !S.me.includes(c));
        const mine = S.me.filter(c => !S.gh.includes(c));
        if (missing.length) { bump('rejected'); msg = 'Push refused: GitHub has saves you do not have yet. Pull first, then push.'; }
        else if (!mine.length) msg = 'Nothing to push: GitHub already has all your saves.';
        else { S.gh = S.me.slice(); bump('pushed'); msg = 'Pushed. GitHub now matches your computer.'; }
      }
      if (a === 'pull') {
        const missing = S.gh.filter(c => !S.me.includes(c)), mine = S.me.filter(c => !S.gh.includes(c));
        if (!missing.length) msg = 'Already up to date.';
        else if (mine.length) { S.me = S.gh.concat(mine); const m = next(); S.me.push(m); bump('pulled'); msg = `Pulled, and git joined the two lines of work with a merge save (${m}). Now push.`; }
        else { S.me = S.gh.slice(); bump('pulled'); msg = 'Pulled. Your computer now matches GitHub.'; }
      }
      tasks.check(t => Object.entries(t.check || {}).every(([k, v]) => (S.flags[k] || 0) >= (v === true ? 1 : v)));
      draw();
    });
    draw();
  };

  /* ---------- pr: a pull request taken apart ---------- */
  T.pr = function (el, cfg, opt = {}) {
    const P = cfg.pr;
    const seen = new Set();
    let merged = false;
    const part = (k, body) => { const p = cfg.parts.find(x => x.k === k); return `<button type="button" class="prpart ${seen.has(k) ? 'seen' : ''}" data-k="${k}" aria-expanded="false"><span class="pl">${esc(p.label)}</span>${body}</button>`; };
    function html() {
      return `<div class="prpage">
        ${part('title', `<span class="prt">${esc(P.title)} <span class="num">#${P.number}</span></span>`)}
        ${part('state', `<span class="st ${merged ? 'm' : ''}">${merged ? 'Merged' : 'Open'}</span> <span>${esc(P.author)} ${merged ? 'merged' : 'wants to merge'} ${P.commits.length} commits into <code>${esc(P.to)}</code> from <code>${esc(P.from)}</code></span>`)}
        ${part('body', `<span class="prb">${P.body.map(esc).join('<br>')}</span>`)}
        ${part('commits', `<span>${P.commits.map(c => `<span class="ci">● ${esc(c)}</span>`).join('')}</span>`)}
        ${part('files', `<span>${P.fileCount || P.files.length} files changed: ${P.files.slice(0, 4).map(f => `<code>${esc(f)}</code>`).join(' ')}${(P.fileCount || P.files.length) > 4 ? ' and ' + ((P.fileCount || P.files.length) - 4) + ' more' : ''}</span>`)}
        ${part('checks', `<span>${P.checks.map(esc).join('<br>')}</span>`)}
        ${part('merge', merged ? `<span>${esc(P.mergedText)}</span>` : '<span class="mbtn">Merge pull request</span>')}
      </div>`;
    }
    if (opt.still) {
      el.innerHTML = fig(`<svg class="gitg" viewBox="0 0 360 110" width="360" height="110" role="img" aria-label="A branch leaves main and comes back in a merge">
        <line class="e" x1="20" y1="30" x2="330" y2="30"/><path class="e" d="M70,30 C110,30 100,80 140,80"/><line class="e" x1="140" y1="80" x2="220" y2="80"/><path class="e" d="M220,80 C260,80 250,30 290,30"/>
        <circle class="cm" cx="70" cy="30" r="7"/><circle class="cm" cx="140" cy="80" r="7"/><circle class="cm" cx="220" cy="80" r="7"/><circle class="cm mg hd" cx="290" cy="30" r="9"/>
        <text class="bl" x="20" y="18">main</text><text class="bl" x="132" y="104">${esc(P.from)}</text><text class="bl on" x="262" y="18">merge</text></svg>`, cfg.caption);
      return;
    }
    el.innerHTML = fig('<div class="prwrap"></div><div class="prexp" aria-live="polite"><p class="hint">Tap any part of the pull request to see what it is.</p></div>', cfg.caption) + '<div class="tk"></div>';
    const tasks = taskList(el.querySelector('.tk'), cfg.tasks || [], opt.onGoal || noop);
    function draw() { el.querySelector('.prwrap').innerHTML = html(); }
    el.querySelector('.prwrap').addEventListener('click', e => {
      const b = e.target.closest('.prpart'); if (!b) return;
      const k = b.dataset.k, p = cfg.parts.find(x => x.k === k);
      if (k === 'merge' && seen.size >= cfg.parts.length - 1) merged = true;
      seen.add(k);
      el.querySelector('.prexp').innerHTML = `<p><b>${esc(p.label)}.</b> ${esc(k === 'merge' && !merged ? p.early : p.explain)}</p>`;
      tasks.check(t => (t.check.seen ? seen.size >= t.check.seen : true) && (t.check.merged ? merged : true));
      draw();
      const again = el.querySelector(`.prpart[data-k="${k}"]`); if (again) { again.setAttribute('aria-expanded', 'true'); again.focus(); }
    });
    draw();
  };

  /* ---------- python: a real Python editor (Pyodide in a worker, loaded on first Run) ---------- */
  const Py = (() => {
    let w = null, readyP = null, n = 0;
    const q = new Map();
    function boot() {
      if (readyP) return readyP;
      readyP = new Promise((res, rej) => {
        try { w = new Worker(WORKER_URL, { type: 'module' }); } catch (e) { readyP = null; return rej(e); }
        w.onmessage = e => {
          const m = e.data;
          if (m.type === 'ready') return res();
          if (m.type === 'failed') { readyP = null; w.terminate(); w = null; return rej(new Error(m.error)); }
          const cb = q.get(m.id); if (cb) { q.delete(m.id); cb(m); }
        };
        w.onerror = e => { readyP = null; rej(new Error(e.message || 'The Python worker failed to start.')); };
      });
      return readyP;
    }
    async function send(msg, limit = 5000) {
      await boot();
      return new Promise(res => {
        const id = ++n;
        const t = setTimeout(() => {
          q.delete(id); if (w) w.terminate(); w = null; readyP = null;
          res({ id, out: '', error: `Stopped after ${limit / 1000} seconds. The program may be stuck in a loop that never ends.`, tests: [], stopped: true });
        }, limit);
        q.set(id, m => { clearTimeout(t); res(m); });
        w.postMessage({ ...msg, id });
      });
    }
    return { boot, send, get loaded() { return !!w && !!readyP; } };
  })();
  T.python = function (el, cfg, opt = {}) {
    const ti = cfg.ti82 ? `<figure class="ti"><figcaption>On the TI-82</figcaption><pre>${esc(cfg.ti82)}</pre></figure>` : '';
    if (opt.still) {
      el.innerHTML = fig(`<div class="pystill ${cfg.ti82 ? 'two' : ''}">${ti}<div><pre class="code">${esc(cfg.code)}</pre>${cfg.output !== undefined ? `<pre class="pyout">${esc(cfg.output)}</pre>` : ''}</div></div>`, cfg.caption);
      return;
    }
    const rows = Math.max(4, Math.min(18, cfg.code.split('\n').length + 1));
    el.innerHTML = fig(`<div class="pylab ${cfg.ti82 ? 'two' : ''}">${ti}<div class="pyed">
        <label class="pyl" for="py-${opt.id}">main.py</label>
        <textarea id="py-${opt.id}" class="code" rows="${rows}" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" wrap="off"></textarea>
        ${cfg.inputs !== undefined ? `<label class="pyl" for="pyin-${opt.id}">Answers for input(), one per line</label><textarea id="pyin-${opt.id}" class="code pyin" rows="2" spellcheck="false" autocapitalize="off" autocorrect="off"></textarea>` : ''}
        <div class="pybar"><button type="button" class="btn primary" data-a="run">Run</button><button type="button" class="btn" data-a="reset">Start over</button>${cfg.solution ? '<button type="button" class="btn" data-a="sol">Show a solution</button>' : ''}</div>
        <p class="pystat" aria-live="polite"></p>
        <pre class="pyout" aria-live="polite" aria-label="Output"></pre>
        ${cfg.game ? `<div class="game" hidden><pre class="screen" aria-live="polite"></pre><div class="gbtns">${cfg.game.buttons.map(([label, arg]) => `<button type="button" class="btn" data-move="${esc(arg)}">${esc(label)}</button>`).join('')}</div></div>` : ''}
      </div></div>`, cfg.caption) + '<div class="tk"></div>';
    const ed = el.querySelector('textarea.code:not(.pyin)'), inp = el.querySelector('.pyin');
    const key = 'code-' + opt.id;
    const saved = opt.store ? opt.store.get(key, null) : null;
    ed.value = saved || cfg.code;
    if (inp) inp.value = cfg.inputs || '';
    const tasks = taskList(el.querySelector('.tk'), cfg.tasks || [], opt.onGoal || noop);
    const stat = el.querySelector('.pystat'), outEl = el.querySelector('.pyout');
    ed.addEventListener('keydown', e => {
      if (e.key === 'Tab') { e.preventDefault(); const s = ed.selectionStart; ed.setRangeText('    ', s, ed.selectionEnd, 'end'); }
    });
    ed.addEventListener('input', () => opt.store && opt.store.set(key, ed.value));
    let busy = false;
    async function run() {
      if (busy) return; busy = true;
      const btn = el.querySelector('[data-a="run"]'); btn.disabled = true;
      stat.textContent = Py.loaded ? 'Running…' : 'Loading Python. The first run takes a few seconds…';
      const code = ed.value;
      const tests = (cfg.tasks || []).map(t => (t.check && t.check.test) || 'True');
      let r;
      try { r = await Py.send({ type: 'run', code, inputs: inp ? inp.value.split('\n').filter((l, i, a) => i < a.length - 1 || l !== '') : [], tests }, Py.loaded ? 5000 : 60000); }
      catch (e) { r = { out: '', error: 'Python could not load: ' + e.message + '. Check the internet connection and try again.', tests: [] }; }
      outEl.textContent = (r.out || '') + (r.error ? (r.out ? '\n' : '') + r.error : '');
      outEl.classList.toggle('err', !!r.error);
      stat.textContent = r.error ? (r.stopped ? 'Stopped.' : 'Python stopped with a message. Read the last line first.') : (r.out ? 'Done.' : 'Done. Nothing was printed.');
      tasks.check((t, i) => {
        const c = t.check || {};
        if (r.error && !c.error) return false;
        if (c.error && !(r.error && new RegExp(c.error).test(r.error))) return false;
        if (c.out && !new RegExp(c.out, 'm').test(r.out || '')) return false;
        if (c.code && !new RegExp(c.code, 'm').test(code)) return false;
        if (c.notcode && new RegExp(c.notcode, 'm').test(code)) return false;
        return c.error ? true : !!r.tests[i];
      });
      if (cfg.game && !r.error) startGame();
      busy = false; btn.disabled = false;
    }
    async function call(fn, args) {
      const r = await Py.send({ type: 'call', fn, args });
      const scr = el.querySelector('.screen');
      scr.textContent = r.error ? r.error : r.value;
      if (r.out) { outEl.textContent = r.out; outEl.classList.remove('err'); }
      if (r.error) outEl.classList.add('err');
      const g = cfg.game;
      if (!r.error && g.win && new RegExp(g.win).test(r.value)) tasks.check(t => !!(t.check && t.check.played));
    }
    function startGame() { el.querySelector('.game').hidden = false; call(cfg.game.start, []); }
    el.querySelector('.pybar').addEventListener('click', e => {
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'run') run();
      if (a.dataset.a === 'reset') { ed.value = cfg.code; opt.store && opt.store.set(key, null); outEl.textContent = ''; stat.textContent = ''; }
      if (a.dataset.a === 'sol') { ed.value = cfg.solution; opt.store && opt.store.set(key, ed.value); stat.textContent = 'A solution is in the editor. Press Run to try it.'; }
    });
    if (cfg.game) el.querySelector('.gbtns').addEventListener('click', e => { const b = e.target.closest('[data-move]'); if (b) call(cfg.game.fn, [b.dataset.move]); });
  };

  /* ---------- web: one index.html, shown in a sealed frame ---------- */
  // The page runs in an iframe with sandbox="allow-scripts" and no same-origin, so it cannot read this app,
  // its saved progress or anything else on the device. Checks run in a second, hidden copy of the page, so a
  // check that taps a button never changes the page you are looking at. Each check is a JavaScript expression
  // that must come out true; the copy reports back with postMessage.
  function webDoc(code, tests, nonce) {
    const send = `function(m){m.nonce=${JSON.stringify(nonce)};m.mm='web';parent.postMessage(m,'*')}`;
    const head = `<script>(function(){var send=${send};var sh=function(a){return Array.prototype.map.call(a,function(x){return typeof x==='string'?x:(function(){try{return JSON.stringify(x)}catch(e){return String(x)}})()}).join(' ')};` +
      `['log','warn','error'].forEach(function(k){var o=console[k];console[k]=function(){send({log:(k==='log'?'':k+': ')+sh(arguments)});o.apply(console,arguments)}});` +
      `window.addEventListener('error',function(e){send({log:'Error: '+e.message+(e.lineno?' (line '+e.lineno+')':'')})});})();<\/script>`;
    const tail = tests ? `<script>window.addEventListener('load',function(){setTimeout(function(){var T=${JSON.stringify(tests)};` +
      `var r=T.map(function(t){try{return !!(new Function('return ('+t+')'))()}catch(e){return false}});` +
      `parent.postMessage({mm:'web',nonce:${JSON.stringify(nonce)},tests:r},'*')},60)});<\/script>` : '';
    // the log catcher goes first inside <head> (or at the very top), the checks after everything else
    const m = /<head[^>]*>/i.exec(code);
    const withHead = m ? code.slice(0, m.index + m[0].length) + head + code.slice(m.index + m[0].length) : head + code;
    return withHead + tail;
  }
  T.web = function (el, cfg, opt = {}) {
    if (opt.still) {
      el.innerHTML = fig(`<div class="webstill"><pre class="code">${esc(cfg.code)}</pre><iframe class="webview" sandbox="" title="The page this code makes" style="height:${cfg.height || 220}px"></iframe></div>`, cfg.caption);
      el.querySelector('iframe').srcdoc = cfg.code;
      return;
    }
    const rows = Math.max(6, Math.min(22, cfg.code.split('\n').length + 1));
    el.innerHTML = fig(`<div class="weblab"><div class="pyed">
        <label class="pyl" for="web-${opt.id}">index.html</label>
        <textarea id="web-${opt.id}" class="code" rows="${rows}" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" wrap="off"></textarea>
        <div class="pybar"><button type="button" class="btn primary" data-a="run">Show the page</button><button type="button" class="btn" data-a="reset">Start over</button>${cfg.solution ? '<button type="button" class="btn" data-a="sol">Show a solution</button>' : ''}</div>
        <p class="pystat" aria-live="polite"></p></div>
        <div class="webside"><p class="pyl">The page</p><iframe class="webview" sandbox="allow-scripts" title="Your page" style="height:${cfg.height || 260}px"></iframe>
        <p class="pyl">Console</p><pre class="pyout webcon" aria-live="polite" aria-label="Console"></pre></div>
        <iframe class="webtest" sandbox="allow-scripts" title="A hidden copy for the checks" aria-hidden="true" tabindex="-1"></iframe>
      </div>`, cfg.caption) + '<div class="tk"></div>';
    const ed = el.querySelector('textarea.code'), view = el.querySelector('.webview'), probe = el.querySelector('.webtest');
    const con = el.querySelector('.webcon'), stat = el.querySelector('.pystat');
    const key = 'code-' + opt.id;
    const saved = opt.store ? opt.store.get(key, null) : null;
    ed.value = saved || cfg.code;
    const tasks = taskList(el.querySelector('.tk'), cfg.tasks || [], opt.onGoal || noop);
    ed.addEventListener('keydown', e => {
      if (e.key === 'Tab') { e.preventDefault(); const s = ed.selectionStart; ed.setRangeText('  ', s, ed.selectionEnd, 'end'); }
    });
    ed.addEventListener('input', () => opt.store && opt.store.set(key, ed.value));
    let nonce = '', timer = null;
    window.addEventListener('message', e => {
      const m = e.data;
      if (!m || m.mm !== 'web' || m.nonce !== nonce) return;
      if (m.log !== undefined && e.source === view.contentWindow) { con.textContent += (con.textContent ? '\n' : '') + m.log; con.classList.toggle('err', /^Error: /m.test(con.textContent)); }
      if (m.tests && e.source === probe.contentWindow) {
        clearTimeout(timer);
        const code = ed.value;
        tasks.check((t, i) => {
          const c = t.check || {};
          if (c.code && !new RegExp(c.code, 'm').test(code)) return false;
          if (c.notcode && new RegExp(c.notcode, 'm').test(code)) return false;
          return !!m.tests[i];
        });
        stat.textContent = con.classList.contains('err') ? 'The page has an error. Read the console under the page: it names the line.' : tasks.all ? 'Done. Every task is ticked.' : 'Shown. ' + (tasks.current ? 'Next: ' + tasks.current.text : '');
      }
    });
    function show() {
      nonce = Math.random().toString(36).slice(2);
      con.textContent = ''; con.classList.remove('err');
      const tests = (cfg.tasks || []).map(t => (t.check && t.check.test) || 'true');
      view.srcdoc = webDoc(ed.value, null, nonce);
      probe.srcdoc = webDoc(ed.value, tests, nonce);
      stat.textContent = 'Showing the page…';
      clearTimeout(timer);
      timer = setTimeout(() => { stat.textContent = 'The page did not finish loading. Look in the console for an error.'; }, 4000);
    }
    el.querySelector('.pybar').addEventListener('click', e => {
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'run') show();
      if (a.dataset.a === 'reset') { ed.value = cfg.code; opt.store && opt.store.set(key, null); con.textContent = ''; stat.textContent = ''; }
      if (a.dataset.a === 'sol') { ed.value = cfg.solution; opt.store && opt.store.set(key, ed.value); stat.textContent = 'A solution is in the editor. Press Show the page to try it.'; }
    });
  };

  window.CodeLabTools = { parseFs, resolve, lookup, Repo, replay, webDoc };
  if (typeof module !== 'undefined') module.exports = window.CodeLabTools;
})();
