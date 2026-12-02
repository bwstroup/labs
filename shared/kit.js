/* Kit: shared helpers for the word-lab family of single-file iPad apps.
 * One dependency-free file (ES2017). Works as a classic <script> (defines window.Kit)
 * and in Node (module.exports = Kit) for tests. Inline it at publish time with
 * shared/inline.py; never paste a hand-edited copy into an app.
 * Modules: audio, settings, save, rand, ui, anim, sim, gl, hash. See shared/README.md.
 */
var Kit = (function () {
  'use strict';
  var G = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : {});
  var hasDOM = typeof document !== 'undefined';

  // ---------- small shared bits ----------
  // Clamp x into [lo, hi].
  function clamp(x, lo, hi) { return x < lo ? lo : x > hi ? hi : x; }
  // Deep copy of plain JSON data (defaults must never be shared by reference).
  function copy(x) { return x === undefined ? undefined : JSON.parse(JSON.stringify(x)); }
  // True for a plain {} object (not an array or null).
  function isObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  // localStorage or null; Safari private mode and sandboxed iframes can throw on access.
  function defaultStorage() { try { return G.localStorage || null; } catch (e) { return null; } }
  // JSON.parse that returns `fallback` instead of throwing.
  function parse(s, fallback) { try { return s == null ? fallback : JSON.parse(s); } catch (e) { return fallback; } }
  // storage.getItem in a try/catch.
  function sget(st, k) { try { return st ? st.getItem(k) : null; } catch (e) { return null; } }
  // storage.setItem in a try/catch; false when full or blocked.
  function sset(st, k, v) { try { if (!st) return false; st.setItem(k, v); return true; } catch (e) { return false; } }
  // storage.removeItem in a try/catch.
  function sdel(st, k) { try { if (st) st.removeItem(k); } catch (e) { /* ignore */ } }

  // ---------- hash ----------
  // JSON with object keys sorted, so {a,b} and {b,a} hash alike.
  function stableStringify(x) {
    if (x === null || typeof x !== 'object') return x === undefined ? 'null' : JSON.stringify(x);
    if (Array.isArray(x)) return '[' + x.map(stableStringify).join(',') + ']';
    return '{' + Object.keys(x).filter(function (k) { return x[k] !== undefined && typeof x[k] !== 'function'; }).sort()
      .map(function (k) { return JSON.stringify(k) + ':' + stableStringify(x[k]); }).join(',') + '}';
  }
  // FNV-1a 32-bit over a string (or a key-sorted JSON of an object); returns 8 hex chars.
  function hash(x) {
    var s = typeof x === 'string' ? x : stableStringify(x), h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }

  // ---------- rand ----------
  // Seeded PRNG (mulberry32). Seed may be a number or a string. Returns () => [0,1).
  function seeded(seed) {
    var a = typeof seed === 'number' ? seed >>> 0 : parseInt(hash(String(seed)), 16);
    return function () {
      a = (a + 0x6D2B79F5) >>> 0; var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var rand = {
    seeded: seeded,
    // Integer in [lo, hi] inclusive.
    int: function (lo, hi, rnd) { return lo + Math.floor((rnd || Math.random)() * (hi - lo + 1)); },
    // One random element (undefined for an empty array).
    pick: function (a, rnd) { return a.length ? a[Math.floor((rnd || Math.random)() * a.length)] : undefined; },
    // Fisher-Yates on a copy; the input array is never mutated.
    shuffle: function (a, rnd) {
      var r = rnd || Math.random, b = Array.prototype.slice.call(a);
      for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = b[i]; b[i] = b[j]; b[j] = t; }
      return b;
    }
  };

  // ---------- audio ----------
  var audio = (function () {
    var AC = null, master = null, failed = false, muted = false, isOn = null, vol = 1;
    // Mark the page as media playback so sound ignores the iPhone/iPad silent switch.
    function session() { try { if (G.navigator && G.navigator.audioSession) G.navigator.audioSession.type = 'playback'; } catch (e) { /* ignore */ } }
    // The shared AudioContext (created lazily, resumed if suspended), or null when unavailable.
    function ctx() {
      if (!AC && !failed) {
        try {
          var C = G.AudioContext || G.webkitAudioContext;
          if (!C) { failed = true; return null; }
          session(); AC = new C(); master = AC.createGain(); master.gain.value = vol; master.connect(AC.destination);
        } catch (e) { failed = true; AC = null; return null; }
      }
      if (AC && AC.state === 'suspended') { try { AC.resume(); } catch (e) { /* ignore */ } }
      return AC;
    }
    // Sound currently allowed? (mute flag, then the linked setting if any).
    function enabled() { return !muted && (!isOn || isOn() !== false); }
    // ctx() if sound is on, else null; use it to build custom effects.
    function on() { return enabled() ? ctx() : null; }
    // Play one note, or a rising sequence when freq is an array. dur in s.
    // opts: type, vol, when (s from now), slideTo (Hz at end), gap (s between notes, default 0.8*dur), attack.
    function tone(freq, dur, opts) {
      var c = on(); if (!c) return false;
      var o = opts || {}, d = dur || 0.15, fs = Array.isArray(freq) ? freq : [freq];
      var gap = o.gap != null ? o.gap : d * 0.8, att = Math.min(o.attack || 0.015, d / 2), v = o.vol != null ? o.vol : 0.1;
      try {
        var t0 = c.currentTime + (o.when || 0);
        fs.forEach(function (f, i) {
          var t = t0 + i * gap, osc = c.createOscillator(), g = c.createGain();
          osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t);
          if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.slideTo), t + d);
          g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
          osc.connect(g); g.connect(master); osc.start(t); osc.stop(t + d + 0.03);
          osc.onended = function () { try { g.disconnect(); } catch (e) { /* ignore */ } };
        });
        return true;
      } catch (e) { return false; }
    }
    // Ready-made sounds. Apps may add their own: Kit.audio.presets.zap = () => Kit.audio.tone(...)
    var presets = {
      chime: function () { return tone([523, 659, 784, 1047], 0.2, { vol: 0.08 }); },
      pop: function () { return tone([660, 880], 0.12, { vol: 0.07 }); },
      buzz: function () { return tone(180, 0.25, { type: 'square', vol: 0.04, slideTo: 120 }); },
      tap: function () { return tone(520, 0.06, { type: 'triangle', vol: 0.05 }); }
    };
    // Play a preset by name (no-op for unknown names).
    function play(name) { return presets[name] ? presets[name]() : false; }
    // Create/resume the context on the first tap (iOS only allows it inside a user gesture).
    function unlockOnFirstTap() {
      if (!hasDOM) return;
      var h = function () { ctx(); document.removeEventListener('pointerdown', h, true); document.removeEventListener('keydown', h, true); };
      document.addEventListener('pointerdown', h, true); document.addEventListener('keydown', h, true);
    }
    // Tie sound on/off to a settings field (true = on). Kit.audio.link(S, 'sound').
    function link(settings, field) { isOn = function () { return settings.get(field || 'sound'); }; }
    // Master volume 0..1.
    function volume(x) { vol = clamp(x, 0, 1); if (master) master.gain.value = vol; }
    session();
    return {
      ctx: ctx, on: on, tone: tone, play: play, presets: presets, link: link, volume: volume, unlockOnFirstTap: unlockOnFirstTap,
      get muted() { return muted; }, set muted(b) { muted = !!b; },
      get enabled() { return enabled(); },
      // The node effects should connect to (master gain), or null before ctx().
      get out() { return master; }
    };
  })();

  // ---------- settings ----------
  // Check one value against a schema rule; returns [ok, cleanValue].
  function checkRule(rule, v) {
    var t = typeof rule.def;
    if (rule.check) return rule.check(v) ? [true, v] : [false];
    if (rule.oneOf) return rule.oneOf.indexOf(v) >= 0 ? [true, v] : [false];
    if (t === 'boolean') return typeof v === 'boolean' ? [true, v] : [false];
    if (t === 'number') {
      if (typeof v !== 'number' || !isFinite(v)) return [false];
      if (rule.int && Math.round(v) !== v) return [false];
      if ((rule.min != null && v < rule.min) || (rule.max != null && v > rule.max)) return [false];
      return [true, v];
    }
    if (t === 'string') return typeof v === 'string' && (rule.max == null || v.length <= rule.max) ? [true, v] : [false];
    return JSON.stringify(v) !== undefined && (Array.isArray(rule.def) ? Array.isArray(v) : isObj(rule.def) ? isObj(v) : true) ? [true, copy(v)] : [false];
  }
  // Read a legacy value: 'old.key' (whole entry) or 'old.key#field' (a field of a JSON entry).
  function readLegacy(st, spec) {
    var i = spec.indexOf('#'), key = i < 0 ? spec : spec.slice(0, i), raw = sget(st, key);
    if (raw == null) return undefined;
    var v = parse(raw, raw);
    if (i < 0) return v;
    return isObj(v) ? v[spec.slice(i + 1)] : undefined;
  }
  // One settings object for an app: a single JSON localStorage entry with defaults and validation.
  // schema: {field: default} or {field: {def, min, max, int, oneOf, check}}.
  // opts: {legacy: {field: 'old.key' | 'old.key#field'}, storage, dropLegacy}.
  function settings(key, schema, opts) {
    var o = opts || {}, st = o.storage !== undefined ? o.storage : defaultStorage(), rules = {}, vals = {}, sess = {}, subs = [];
    Object.keys(schema).forEach(function (k) { var r = schema[k]; rules[k] = isObj(r) && 'def' in r ? r : { def: r }; });
    // Try a candidate value for a field; keep it only if valid.
    function accept(k, v) { var r = checkRule(rules[k], v); if (r[0]) vals[k] = r[1]; return r[0]; }
    // Write the persisted layer only.
    function write() { return sset(st, key, JSON.stringify(vals)); }
    // Tell listeners which fields changed.
    function emit(ks) { subs.forEach(function (f) { try { f(ks); } catch (e) { /* ignore */ } }); }
    Object.keys(rules).forEach(function (k) { vals[k] = copy(rules[k].def); });
    var raw = sget(st, key), stored = parse(raw, null), migrated = false;
    if (isObj(stored)) Object.keys(rules).forEach(function (k) { if (k in stored) accept(k, stored[k]); });
    if (o.legacy) Object.keys(o.legacy).forEach(function (k) {
      if (!rules[k] || (isObj(stored) && k in stored)) return;
      var v = readLegacy(st, o.legacy[k]);
      if (v !== undefined && accept(k, v)) migrated = true;
    });
    if (migrated || (raw != null && !isObj(stored))) write();
    if (migrated && o.dropLegacy) Object.keys(o.legacy).forEach(function (k) { sdel(st, o.legacy[k].split('#')[0]); });
    var api = {
      key: key,
      // One field (session override first), or a copy of everything when called with no field.
      get: function (k) {
        if (k === undefined) { var all = copy(vals); Object.keys(sess).forEach(function (s) { all[s] = copy(sess[s]); }); return all; }
        return k in sess ? sess[k] : vals[k];
      },
      // Persist one field (set('sound', false)) or several (set({sound:false})). Returns false if any value was rejected.
      // An explicit choice clears that field's session override.
      set: function (k, v) {
        var patch = isObj(k) ? k : (function () { var p = {}; p[k] = v; return p; })(), ok = true, changed = [];
        Object.keys(patch).forEach(function (f) {
          if (!rules[f] || !accept(f, patch[f])) { ok = false; return; }
          delete sess[f]; changed.push(f);
        });
        if (changed.length) { write(); emit(changed); }
        return ok;
      },
      // Back to defaults: all fields, or just the listed ones. Returns the list reset.
      reset: function (fields) {
        var ks = fields || Object.keys(rules);
        ks.forEach(function (f) { if (rules[f]) { vals[f] = copy(rules[f].def); delete sess[f]; } });
        write(); emit(ks); return ks;
      },
      // Session-only override (automatic fallbacks): visible through get(), never saved.
      session: function (k, v) { if (!rules[k]) return false; if (v === undefined) delete sess[k]; else sess[k] = v; emit([k]); return true; },
      // Drop all session overrides.
      clearSession: function () { var ks = Object.keys(sess); sess = {}; emit(ks); },
      // The persisted values only (what a reload will see).
      persisted: function () { return copy(vals); },
      // Subscribe to changes; returns an unsubscribe function.
      onChange: function (f) { subs.push(f); return function () { subs = subs.filter(function (x) { return x !== f; }); }; },
      // The schema field names (for reset menus that list their keys from one table).
      fields: function () { return Object.keys(rules); }
    };
    return api;
  }

  // ---------- save (versioned data + share codes) ----------
  // UTF-8 safe base64url of a string.
  function b64e(s) {
    var bin = '';
    if (typeof TextEncoder !== 'undefined') { var u = new TextEncoder().encode(s); for (var i = 0; i < u.length; i++) bin += String.fromCharCode(u[i]); }
    else bin = unescape(encodeURIComponent(s));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  // Inverse of b64e (also accepts standard base64).
  function b64d(s) {
    var t = s.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '=';
    var bin = atob(t);
    if (typeof TextDecoder !== 'undefined') { var u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new TextDecoder('utf-8', { fatal: true }).decode(u); }
    return decodeURIComponent(escape(bin));
  }
  // Versioned saved data under one key. Stored shape: {v: N, ...fields}. Data without a numeric v is version 0.
  // opts: {v: current version, migrate: {0: d => d, 1: d => d}  (migrate[n] turns version n into n+1),
  //        defaults: {...}, prefix: share-code prefix, storage}.
  function save(key, opts) {
    var o = opts || {}, V = o.v || 1, mig = o.migrate || {}, st = o.storage !== undefined ? o.storage : defaultStorage();
    var prefix = o.prefix || (key.replace(/[^A-Za-z0-9]/g, '').slice(0, 6).toUpperCase() + V + '-');
    // Bring any object up to version V; returns null when it cannot.
    function upgrade(d) {
      if (!isObj(d)) return null;
      d = copy(d); var n = typeof d.v === 'number' ? d.v : 0;
      if (n > V) return null;
      while (n < V) {
        if (!mig[n]) return null;
        try { d = mig[n](d); } catch (e) { return null; }
        if (!isObj(d)) return null;
        n += 1; d.v = n;
      }
      if (o.defaults) Object.keys(o.defaults).forEach(function (k) { if (!(k in d)) d[k] = copy(o.defaults[k]); });
      d.v = V; return d;
    }
    // A fresh copy of the defaults at version V.
    function fresh() { var d = copy(o.defaults || {}); d.v = V; return d; }
    return {
      key: key, v: V, prefix: prefix, upgrade: upgrade,
      // Load and migrate. Unreadable data is copied to key+'.bak' (never lost) and defaults are returned.
      load: function () {
        var raw = sget(st, key); if (raw == null) return fresh();
        var d = upgrade(parse(raw, null));
        if (!d) { sset(st, key + '.bak', raw); return fresh(); }
        if (d.v !== (parse(raw, {}) || {}).v) sset(st, key, JSON.stringify(d));
        return d;
      },
      // Save (stamps v). Returns false when storage is full or blocked.
      store: function (d) { var c = copy(d); c.v = V; return sset(st, key, JSON.stringify(c)); },
      // Remove the saved entry.
      clear: function () { sdel(st, key); },
      // Share code: prefix + base64url(JSON). Unicode safe.
      encode: function (d) { var c = copy(d); c.v = V; return prefix + b64e(JSON.stringify(c)); },
      // Decode a share code (whitespace, no prefix or an older prefix tolerated: the JSON always starts 'ey'); null if invalid.
      decode: function (code) {
        if (typeof code !== 'string') return null;
        var s = code.replace(/\s+/g, ''), m = /^[A-Za-z0-9]*?-(?=ey)/.exec(s);
        if (s.indexOf(prefix) === 0) s = s.slice(prefix.length); else if (m) s = s.slice(m[0].length);
        try { return upgrade(JSON.parse(b64d(s))); } catch (e) { return null; }
      }
    };
  }

  // ---------- write-if-changed DOM setters ----------
  var lastAttr = new WeakMap();
  // Format numbers to at most 2 decimals; strings pass through.
  function fmt(v) { return typeof v === 'number' ? String(Math.round(v * 100) / 100) : String(v); }
  // Last-written cache for a node.
  function memo(n) { var c = lastAttr.get(n); if (!c) { c = {}; lastAttr.set(n, c); } return c; }
  // setAttribute only when the value changed. Returns true if written.
  function set(n, a, v) { if (!n) return false; var s = fmt(v), c = memo(n); if (c['@' + a] === s) return false; c['@' + a] = s; n.setAttribute(a, s); return true; }
  // textContent only when it changed.
  function text(n, v) { if (!n) return false; var s = String(v), c = memo(n); if (c.$t === s) return false; c.$t = s; n.textContent = s; return true; }
  // CSS custom property only when it changed (numbers keep 3 decimals).
  function cssVar(n, k, v) { if (!n) return false; var s = typeof v === 'number' ? String(Math.round(v * 1000) / 1000) : String(v), c = memo(n); if (c['-' + k] === s) return false; c['-' + k] = s; n.style.setProperty(k, s); return true; }

  // ---------- ui ----------
  var ui = (function () {
    var box = null, timer = 0;
    // Fallback look; :where() has zero specificity so an app's own .toast CSS wins.
    function style() {
      if (document.getElementById('kit-css')) return;
      var s = document.createElement('style'); s.id = 'kit-css';
      s.textContent = ':where(.kit-toast){position:fixed;left:50%;bottom:24px;transform:translateX(-50%);max-width:min(90vw,480px);background:#2E2A26;color:#fff;padding:12px 18px;border-radius:14px;font:600 17px/1.3 system-ui,sans-serif;z-index:9999;box-shadow:0 4px 16px #0004;pointer-events:none}'
        + ':where(.kit-toast[hidden]){display:none}';
      document.head.appendChild(s);
    }
    // Show a short message (one reused live region). Returns the element.
    function toast(msg, ms) {
      if (!hasDOM) return null;
      style();
      if (!box || !box.isConnected) { box = document.createElement('div'); box.className = 'toast kit-toast'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
      box.textContent = msg; box.hidden = false; clearTimeout(timer);
      timer = setTimeout(function () { box.hidden = true; }, ms || 2600);
      return box;
    }
    // Press-and-hold to confirm (reset buttons). Progress 0..1 goes to the --hold CSS variable and, if given,
    // opts.fill's width. opts.before() may return false to refuse (e.g. nothing ticked). Returns a detach function.
    function holdToConfirm(btn, ms, onDone, opts) {
      var o = opts || {}, dur = ms || 1600, t0 = 0, raf = 0, busy = false;
      // Paint progress.
      function show(p) { cssVar(btn, '--hold', p); if (o.fill) o.fill.style.width = (p * 100).toFixed(1) + '%'; }
      // Advance the hold.
      function tick() { var p = Math.min(1, (performance.now() - t0) / dur); show(p); if (p >= 1) finish(); else raf = requestAnimationFrame(tick); }
      // Start holding.
      function begin(e) { if (e && e.preventDefault) e.preventDefault(); if (busy || t0) return; if (o.before && o.before() === false) return; t0 = performance.now(); raf = requestAnimationFrame(tick); }
      // Let go early: cancel.
      function stop() { cancelAnimationFrame(raf); raf = 0; t0 = 0; show(0); }
      // Completed: run onDone once.
      function finish() { cancelAnimationFrame(raf); raf = 0; t0 = 0; busy = true; Promise.resolve().then(function () { return onDone && onDone(); }).catch(function () { /* ignore */ }).then(function () { busy = false; show(0); }); }
      // Keyboard: Enter/Space hold works like a press.
      function key(e) { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) begin(e); }
      // Keyboard release.
      function keyUp(e) { if (e.key === 'Enter' || e.key === ' ') stop(); }
      // No long-press menu on iPad.
      function noMenu(e) { e.preventDefault(); }
      var ev = [['pointerdown', begin], ['pointerup', stop], ['pointerleave', stop], ['pointercancel', stop], ['keydown', key], ['keyup', keyUp], ['contextmenu', noMenu]];
      ev.forEach(function (p) { btn.addEventListener(p[0], p[1]); });
      btn.style.touchAction = 'none';
      return function () { stop(); ev.forEach(function (p) { btn.removeEventListener(p[0], p[1]); }); };
    }
    return { toast: toast, holdToConfirm: holdToConfirm, set: set, text: text, cssVar: cssVar };
  })();

  // ---------- anim ----------
  var anim = (function () {
    var forced = null, mq = null, live = 0;
    try { mq = G.matchMedia ? G.matchMedia('(prefers-reduced-motion: reduce)') : null; } catch (e) { mq = null; }
    // Reduced motion is on (live; follows the system setting unless forced).
    function reduced() { return forced != null ? forced : !!(mq && mq.matches); }
    // Frame-rate-independent ease of v toward target at rate k (1/s).
    function approach(v, target, dt, k) { return v + (target - v) * (1 - Math.exp(-k * dt)); }
    // Same with separate rates for rising (kUp) and falling (kDown).
    function approach2(v, target, dt, kUp, kDown) { return approach(v, target, dt, target > v ? kUp : kDown); }
    // Smoothstep on [0,1] (input clamped).
    function smooth(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
    // Linear interpolation.
    function lerp(a, b, t) { return a + (b - a) * t; }

    // One rAF loop per scene, tied to `root`. step(dt, T, loop) gets a clamped dt and the scene clock T.
    // Stops for good when root leaves the DOM or stop() is called; pauses while the page is hidden or root is off-screen.
    // opts: {maxDt=0.05, offscreenPause=true, fps=0 (cap; 0 = display rate)}.
    function loop(root, step, opts) {
      var o = opts || {}, maxDt = o.maxDt || 0.05, minDt = o.fps ? 1 / o.fps - 0.002 : 0;
      var last = 0, T = 0, acc = 0, id = 0, onScreen = true, dead = false, io = null, frames = 0;
      // Is the loop allowed to run now?
      function canRun() { return !dead && onScreen && !(hasDOM && document.hidden); }
      // Request the next frame if allowed and not already pending.
      function kick() { if (!id && canRun()) id = requestAnimationFrame(kitLoop); }
      // The frame callback (named for measure scripts).
      function kitLoop(ts) {
        id = 0;
        if (dead) return;
        if (!root.isConnected) { stop(); return; }
        if (!canRun()) { last = 0; return; }
        var dt = last ? Math.min(maxDt, (ts - last) / 1000) : 0; last = ts;
        acc += dt;
        if (!minDt || acc >= minDt || T === 0) { var d = Math.min(acc, maxDt); acc = 0; T += d; frames++; step(d, T, api); }
        if (!dead) kick();
      }
      // Page visibility changed.
      function vis() { if (!root.isConnected) { stop(); return; } last = 0; kick(); }
      // Permanent stop: cancel the frame and drop all observers.
      function stop() {
        if (dead) return; dead = true; live--;
        if (id) cancelAnimationFrame(id); id = 0;
        if (io) io.disconnect();
        if (hasDOM) document.removeEventListener('visibilitychange', vis);
      }
      if (o.offscreenPause !== false && typeof IntersectionObserver !== 'undefined') {
        io = new IntersectionObserver(function (es) {
          if (!root.isConnected) { stop(); return; }
          onScreen = es[es.length - 1].isIntersecting; last = 0; kick();
        });
        io.observe(root);
      }
      if (hasDOM) document.addEventListener('visibilitychange', vis);
      var api = {
        stop: stop,
        get T() { return T; }, get frames() { return frames; }, get running() { return !dead && !!id; }, get stopped() { return dead; }
      };
      live++; kick();
      return api;
    }
    // Per-part throttle: wrap fn(dt, T) so it runs at most hz times a second with the summed dt.
    function every(hz, fn) { var acc = 0, p = 1 / hz; return function (dt, T) { acc += dt; if (acc + 1e-9 >= p) { var d = acc; acc = 0; fn(d, T); } }; }

    // Spinning part around (cx, cy). Returns update(dt, degPerSec) -> angle. Holds still under reduced motion.
    function rotor(node, cx, cy, ang) {
      var a = ang || 0;
      return function (dt, degPerSec) { if (!reduced()) a = (a + degPerSec * dt) % 360; set(node, 'transform', 'rotate(' + a.toFixed(1) + ' ' + cx + ' ' + cy + ')'); return a; };
    }
    // Flowing dashes (wires, pipes). Returns update(dt, speed, dir=1). Still under reduced motion.
    function dashFlow(node, ph) {
      var p = ph || 0;
      return function (dt, speed, dir) { if (reduced()) return; p = (p + dt * speed) % 1e4; set(node, 'stroke-dashoffset', (-(dir == null ? 1 : dir) * p).toFixed(1)); };
    }
    // Rising puffs (steam, smoke). opts {x, y, rise, drift, r0, r1, period}. Returns update(T, strength 0..1).
    function puffs(nodes, opts) {
      var o = Object.assign({ x: 0, y: 0, rise: 30, drift: 10, r0: 5, r1: 12, period: 4 }, opts || {});
      return function (T, strength) {
        nodes.forEach(function (c, i) {
          if (reduced()) { set(c, 'opacity', i ? 0 : strength * 0.6); return; }
          var p = ((T / o.period + i / nodes.length) % 1 + 1) % 1;
          set(c, 'cy', o.y - p * o.rise); set(c, 'cx', o.x + p * o.drift); set(c, 'r', o.r0 + p * (o.r1 - o.r0)); set(c, 'opacity', strength * (1 - p));
        });
      };
    }
    // Lights lit by count (windows, houses). Returns update(level 0..1) -> number lit.
    function countLights(nodes, on, off) {
      var a = on || '#FFD23F', b = off || '#33434D';
      return function (level) { var n = Math.round(clamp(level, 0, 1) * nodes.length + 1e-4); nodes.forEach(function (w, k) { set(w, 'fill', k < n ? a : b); }); return n; };
    }
    // Appliance glow: eases to target, flickers when under-powered (0<target<1), stutters on at full, steady after.
    // Returns update(dt, T, target) -> brightness 0..1.
    function glow(seed, k) {
      var s = seed || 0, rate = k || 3.2, lvl = 0, fullAt = -1;
      return function (dt, T, target) {
        lvl = approach(lvl, target, dt, rate);
        if (target >= 1) { if (fullAt < 0) fullAt = T; } else fullAt = -1;
        var f = 1;
        if (!reduced() && target > 0) {
          if (target < 1) f = (0.72 + 0.28 * Math.sin(T * 13 + s * 1.7) * Math.sin(T * 4.3 + s)) * (Math.sin(T * 2.1 + s * 3) > 0.93 ? 0.45 : 1);
          else if (T - fullAt < 0.8) f = [1, 0.45, 1, 0.65][Math.floor((T - fullAt) / 0.2)] || 1;
        }
        return clamp(lvl * f, 0, 1);
      };
    }
    // Fixed particle pool hopping between targets [{x,y}]. opts {speed, onArrive(i), rnd}. Returns update(dt, active).
    function pool(nodes, targets, opts) {
      var o = opts || {}, sp = o.speed || 1.6, r = o.rnd || Math.random, n = targets.length;
      var P = nodes.map(function (node, k) { return { n: node, a: k % n, b: (k * 5 + 3) % n, p: r() }; });
      return function (dt, active) {
        P.forEach(function (u, i) {
          if (i >= active || reduced()) { set(u.n, 'opacity', 0); return; }
          u.p += dt * sp;
          if (u.p >= 1) { if (o.onArrive) o.onArrive(u.b); u.a = u.b; u.b = n > 1 ? (u.a + 1 + Math.floor(r() * (n - 1))) % n : 0; u.p = 0; }
          var A = targets[u.a], B = targets[u.b];
          set(u.n, 'cx', A.x + (B.x - A.x) * u.p); set(u.n, 'cy', A.y + (B.y - A.y) * u.p); set(u.n, 'opacity', 1);
        });
      };
    }

    // Two-bone IK from root A to end B with bone lengths l1, l2. Screen coordinates (y down).
    // bend=+1 puts the joint on the +x side of a limb hanging straight down (knees forward for a figure facing right); -1 mirrors.
    // slack keeps the limb from locking straight. Returns [jointX, jointY, endX, endY]; end is B pulled into reach.
    function twoBoneIK(ax, ay, bx, by, l1, l2, bend, slack) {
      var sgn = bend === -1 ? -1 : 1, dx = bx - ax, dy = by - ay, d0 = Math.hypot(dx, dy);
      var ux = d0 > 1e-9 ? dx / d0 : 0, uy = d0 > 1e-9 ? dy / d0 : 1;
      var d = clamp(d0, Math.abs(l1 - l2) + 1e-6, l1 + l2 - (slack || 0));
      var x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
      return [ax + ux * x + sgn * uy * h, ay + uy * x - sgn * ux * h, ax + ux * d, ay + uy * d];
    }
    // Pose a "foot on a circle" limb from a rig: {hip:[x,y], crank:[x,y], crankR, crankRy?, thigh, shin, bend, slack, foot}.
    // Writes nodes.leg 'd' (hip-knee-foot plus a foot/pedal tick) and nodes.crank 'd' if present. The foot stays on the pedal
    // even at the rare phase it is just out of reach (the shin stretches a hair, as in Energy Lab). Returns {kx,ky,fx,fy,reach}.
    function poseLimb(rig, phase, nodes) {
      var cx = rig.crank[0], cy = rig.crank[1], hx = rig.hip[0], hy = rig.hip[1];
      var px = cx + rig.crankR * Math.cos(phase), py = cy + (rig.crankRy != null ? rig.crankRy : rig.crankR) * Math.sin(phase);
      var k = twoBoneIK(hx, hy, px, py, rig.thigh, rig.shin, rig.bend, rig.slack), f = function (v) { return v.toFixed(1); };
      var fl = rig.foot == null ? 8 : rig.foot;
      if (nodes && nodes.leg) set(nodes.leg, 'd', 'M' + hx + ',' + hy + 'L' + f(k[0]) + ',' + f(k[1]) + 'L' + f(px) + ',' + f(py) + (fl ? 'M' + f(px - fl * 0.375) + ',' + f(py) + 'h' + fl : ''));
      if (nodes && nodes.crank) set(nodes.crank, 'd', 'M' + cx + ',' + cy + 'L' + f(px) + ',' + f(py));
      return { kx: k[0], ky: k[1], fx: px, fy: py, reach: Math.hypot(k[2] - px, k[3] - py) < 1e-6 };
    }
    // Build once: put markup in box, return a handle map. sel {name: 'css'} or {name: 'css*'} for all matches.
    function mount(box, markup, sel) {
      box.innerHTML = markup; var N = {};
      Object.keys(sel || {}).forEach(function (k) { var s = sel[k]; N[k] = s.slice(-1) === '*' ? Array.prototype.slice.call(box.querySelectorAll(s.slice(0, -1))) : box.querySelector(s); });
      return N;
    }
    return {
      get reduced() { return reduced(); },
      // Force reduced motion on/off (tests, a grown-ups toggle); null follows the system again.
      setReduced: function (b) { forced = b == null ? null : !!b; },
      get live() { return live; },
      loop: loop, every: every, approach: approach, approach2: approach2, smooth: smooth, lerp: lerp, clamp: clamp,
      set: set, text: text, cssVar: cssVar,
      rotor: rotor, dashFlow: dashFlow, puffs: puffs, countLights: countLights, glow: glow, pool: pool,
      twoBoneIK: twoBoneIK, poseLimb: poseLimb, mount: mount
    };
  })();

  // ---------- sim ----------
  // Fixed-timestep accumulator: update(frameDt) runs stepFn(h) as many times as real time allows and returns the count.
  // Playback speed is the same at 60 and 120 Hz. opts {hz=120, maxFrameDt=0.1, maxSteps=20}. update.alpha = leftover fraction.
  function fixedStep(stepFn, opts) {
    var o = opts || {}, h = 1 / (o.hz || 120), maxF = o.maxFrameDt || 0.1, maxS = o.maxSteps || 20, acc = 0;
    function update(frameDt) {
      acc += Math.min(Math.max(0, frameDt), maxF);
      var n = 0;
      while (acc >= h - 1e-9 && n < maxS) { stepFn(h); acc -= h; n++; }
      if (n === maxS && acc > h) acc = 0;
      if (acc < 0) acc = 0;
      update.alpha = acc / h; return n;
    }
    update.alpha = 0; update.h = h;
    update.reset = function () { acc = 0; update.alpha = 0; };
    return update;
  }

  // ---------- gl ----------
  var KINDS = ['Texture', 'Buffer', 'Framebuffer', 'Renderbuffer'];
  // Count create/delete of GPU resources on a WebGL context (idempotent). Returns the tracker.
  function track(gl) {
    if (gl.__kitTrack) return gl.__kitTrack;
    var t = { created: {}, deleted: {}, liveSet: {}, orig: {} };
    KINDS.forEach(function (K) {
      var c = 'create' + K, d = 'delete' + K, k = K.toLowerCase();
      if (typeof gl[c] !== 'function') return;
      t.created[k] = 0; t.deleted[k] = 0; t.liveSet[k] = new Set();
      t.orig[c] = gl[c]; t.orig[d] = gl[d];
      gl[c] = function () { var r = t.orig[c].apply(gl, arguments); if (r) { t.created[k]++; t.liveSet[k].add(r); } return r; };
      gl[d] = function (obj) { if (obj && t.liveSet[k].delete(obj)) t.deleted[k]++; return t.orig[d].apply(gl, arguments); };
    });
    // Snapshot: {texture: {created, deleted, live}, buffer: {...}, ...}.
    t.counts = function () { var o = {}; Object.keys(t.created).forEach(function (k) { o[k] = { created: t.created[k], deleted: t.deleted[k], live: t.liveSet[k].size }; }); return o; };
    // Restore the original methods.
    t.untrack = function () { Object.keys(t.orig).forEach(function (m) { gl[m] = t.orig[m]; }); delete gl.__kitTrack; };
    gl.__kitTrack = t; return t;
  }
  // Resource owner: create through it, then dispose() frees everything it made (one per screen or object).
  function owner(gl) {
    var held = [];
    // Create a resource of kind 'texture' | 'buffer' | 'framebuffer' | 'renderbuffer' and remember it.
    function make(kind) { var K = kind[0].toUpperCase() + kind.slice(1), r = gl['create' + K](); if (r) held.push([K, r]); return r; }
    return {
      texture: function () { return make('texture'); },
      buffer: function () { return make('buffer'); },
      make: make,
      // Adopt a resource created elsewhere.
      adopt: function (kind, r) { if (r) held.push([kind[0].toUpperCase() + kind.slice(1), r]); return r; },
      get size() { return held.length; },
      // Delete everything held (safe to call twice).
      dispose: function () { held.forEach(function (p) { try { gl['delete' + p[0]](p[1]); } catch (e) { /* ignore */ } }); held = []; }
    };
  }

  return {
    VERSION: '1.0.0',
    audio: audio, settings: settings, save: save, rand: rand, ui: ui, anim: anim,
    sim: { fixedStep: fixedStep },
    gl: { track: track, owner: owner },
    hash: hash, stableStringify: stableStringify,
    b64: { encode: b64e, decode: b64d }
  };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Kit;
