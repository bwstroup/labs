/* Code Lab: real Python in the browser, run in a worker so a stuck loop can be stopped.
   Python is Pyodide (CPython compiled for the web), loaded from the jsDelivr copy of its npm package
   the first time someone presses Run. Nothing is installed on the device.
   Messages in:  {id, type:'run', code, inputs:[...], tests:[...]}   run a program in a fresh namespace
                 {id, type:'call', fn, args:[...]}                    call a function from the last run (games)
   Messages out: {type:'ready'} once, then {id, out, error, tests:[true|false...], value} */
const VERSION = '314.0.8';
const BASE = `https://cdn.jsdelivr.net/npm/pyodide@${VERSION}/`;
let py = null, ns = null;
const dec = new TextDecoder();

const ready = import(BASE + 'pyodide.mjs')
  .then(m => m.loadPyodide({ indexURL: BASE }))
  .then(p => { py = p; postMessage({ type: 'ready', version: p.version }); })
  .catch(e => postMessage({ type: 'failed', error: String(e && e.message || e) }));

// Keep the lines a learner wrote; drop Pyodide's own frames from tracebacks.
function cleanError(msg) {
  const lines = String(msg).split('\n');
  const out = [];
  let skip = false;
  for (const l of lines) {
    if (/^\s+File "\/lib\/python|_pyodide|pyodide\/|^\s+File "<frozen/.test(l)) { skip = true; continue; }
    if (skip && /^\s{4}/.test(l)) continue;
    skip = false;
    out.push(l.replace('File "<exec>"', 'File "main.py"'));
  }
  return out.join('\n').trim();
}

onmessage = async e => {
  const m = e.data;
  await ready;
  if (!py) return postMessage({ id: m.id, error: 'Python could not load. Check the internet connection and reload the page.' });
  let out = '';
  const write = buf => { out += dec.decode(buf, { stream: true }); return buf.length; };
  py.setStdout({ write });
  py.setStderr({ write });
  const inputs = (m.inputs || []).slice();
  py.setStdin({ stdin: () => { if (!inputs.length) return undefined; const v = inputs.shift(); out += v + '\n'; return v + '\n'; } });
  const res = { id: m.id };
  try {
    if (m.type === 'run') {
      if (ns) ns.destroy();
      ns = py.globals.get('dict')();
      ns.set('__name__', '__main__');
      await py.runPythonAsync(m.code, { globals: ns, filename: 'main.py' });
    } else if (m.type === 'call') {
      const f = ns && ns.get(m.fn);
      if (!f) throw new Error(`NameError: there is no function called ${m.fn}. Run your program first.`);
      const v = f(...(m.args || []));
      res.value = v === undefined || v === null ? '' : String(v);
      if (v && v.destroy) v.destroy();
      f.destroy();
    }
  } catch (err) {
    let msg = cleanError(err.message || err);
    if (/EOFError/.test(msg)) msg += '\n(The program asked for more input() answers than the answer box holds. Add a line there.)';
    res.error = msg;
  }
  out += dec.decode();
  // Checks run after the program, in its namespace, each on its own.
  res.tests = (m.tests || []).map(t => {
    if (res.error && m.type === 'run') return false;
    try {
      const keep = out;
      const v = py.runPython(t, { globals: ns });
      out = keep;
      const ok = !!(v && v.toJs ? v.toJs() : v);
      if (v && v.destroy) v.destroy();
      return ok;
    } catch (x) { return false; }
  });
  res.out = out;
  postMessage(res);
};
