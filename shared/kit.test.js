// Plain Node tests for the pure parts of shared/kit.js. Run: node shared/kit.test.js
'use strict';
const Kit = require('./kit.js');

let pass = 0, fail = 0;
// Run one named test, catching assertion errors.
function test(name, fn) {
  try { fn(); pass++; console.log('  ok   ' + name); }
  catch (e) { fail++; console.log('  FAIL ' + name + '\n       ' + (e && e.stack ? e.stack.split('\n').slice(0, 2).join('\n       ') : e)); }
}
// Assert truthy.
function ok(c, msg) { if (!c) throw new Error(msg || 'assertion failed'); }
// Assert deep equality via JSON.
function eq(a, b, msg) { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error((msg || 'not equal') + ': ' + x + ' !== ' + y); }
// Assert numbers are close.
function near(a, b, tol, msg) { if (!(Math.abs(a - b) <= tol)) throw new Error((msg || 'not near') + ': ' + a + ' vs ' + b + ' (tol ' + tol + ')'); }
// In-memory localStorage stand-in; `broken` makes every call throw like Safari private mode.
function fakeStorage(init, broken) {
  const m = new Map(Object.entries(init || {}));
  const chk = () => { if (broken) throw new Error('SecurityError'); };
  return { getItem: k => (chk(), m.has(k) ? m.get(k) : null), setItem: (k, v) => { chk(); m.set(k, String(v)); }, removeItem: k => { chk(); m.delete(k); }, _m: m };
}

console.log('kit ' + Kit.VERSION);

// ---------- settings ----------
const SCHEMA = { sound: true, level: { def: 1, min: 1, max: 5, int: true }, theme: { def: 'auto', oneOf: ['auto', 'light', 'dark'] }, name: { def: '', max: 12 }, mode: { def: 'fancy', oneOf: ['fancy', 'classic'] } };

test('settings: defaults on first run', () => {
  const st = fakeStorage();
  const S = Kit.settings('t.settings', SCHEMA, { storage: st });
  eq(S.get(), { sound: true, level: 1, theme: 'auto', name: '', mode: 'fancy' });
  ok(!st._m.has('t.settings'), 'nothing written until a change');
});

test('settings: set persists; reload sees it', () => {
  const st = fakeStorage();
  const S = Kit.settings('t.settings', SCHEMA, { storage: st });
  ok(S.set('level', 3)); ok(S.set({ sound: false, theme: 'dark' }));
  const S2 = Kit.settings('t.settings', SCHEMA, { storage: st });
  eq([S2.get('level'), S2.get('sound'), S2.get('theme')], [3, false, 'dark']);
});

test('settings: validation rejects bad values on set and on load', () => {
  const st = fakeStorage({ 't.settings': JSON.stringify({ sound: 'yes', level: 9, theme: 'neon', name: 'Felix', junk: 1 }) });
  const S = Kit.settings('t.settings', SCHEMA, { storage: st });
  eq(S.get(), { sound: true, level: 1, theme: 'auto', name: 'Felix', mode: 'fancy' });
  ok(!S.set('level', 2.5), 'non-integer rejected'); ok(!S.set('level', 0), 'below min rejected');
  ok(!S.set('name', 'a very long name indeed'), 'too long rejected'); ok(!S.set('nope', 1), 'unknown field rejected');
  eq(S.get('level'), 1);
});

test('settings: corrupt JSON falls back to defaults', () => {
  const st = fakeStorage({ 't.settings': '{not json' });
  const S = Kit.settings('t.settings', SCHEMA, { storage: st });
  eq(S.get('level'), 1);
});

test('settings: legacy keys migrate once (whole key and key#field)', () => {
  const st = fakeStorage({ 'old.sound': 'false', 'oldapp.v1': JSON.stringify({ level: 4, stars: {} }), 'old.theme': 'dark' });
  const S = Kit.settings('t.settings', SCHEMA, { storage: st, legacy: { sound: 'old.sound', level: 'oldapp.v1#level', theme: 'old.theme' } });
  eq([S.get('sound'), S.get('level'), S.get('theme')], [false, 4, 'dark']);
  ok(st._m.has('t.settings'), 'migrated values were saved');
  ok(st._m.has('old.sound'), 'legacy keys kept by default');
  st.setItem('old.sound', 'true');
  const S2 = Kit.settings('t.settings', SCHEMA, { storage: st, legacy: { sound: 'old.sound' } });
  eq(S2.get('sound'), false, 'new entry wins over legacy after migration');
});

test('settings: invalid legacy values are ignored; dropLegacy removes keys', () => {
  const st = fakeStorage({ 'old.level': '99', 'old.sound': 'false' });
  const S = Kit.settings('t.settings', SCHEMA, { storage: st, legacy: { level: 'old.level', sound: 'old.sound' }, dropLegacy: true });
  eq([S.get('level'), S.get('sound')], [1, false]);
  ok(!st._m.has('old.sound'), 'dropped');
});

test('settings: session layer overrides get() but is never saved', () => {
  const st = fakeStorage();
  const S = Kit.settings('t.settings', SCHEMA, { storage: st });
  S.session('mode', 'classic');
  eq(S.get('mode'), 'classic'); eq(S.get().mode, 'classic'); eq(S.persisted().mode, 'fancy');
  S.set('level', 2);
  eq(JSON.parse(st.getItem('t.settings')).mode, 'fancy', 'fallback not persisted');
  eq(Kit.settings('t.settings', SCHEMA, { storage: st }).get('mode'), 'fancy', 'reload forgets fallback');
  S.set('mode', 'fancy'); S.session('mode', 'classic'); S.clearSession(); eq(S.get('mode'), 'fancy');
});

test('settings: reset(fields) only touches listed fields; onChange fires', () => {
  const st = fakeStorage(); const S = Kit.settings('t.settings', SCHEMA, { storage: st });
  const seen = []; S.onChange(ks => seen.push(ks.join()));
  S.set({ level: 5, sound: false }); S.reset(['level']);
  eq([S.get('level'), S.get('sound')], [1, false]);
  eq(seen, ['level,sound', 'level']);
  S.reset(); eq(S.get('sound'), true);
});

test('settings: broken storage never throws', () => {
  const S = Kit.settings('t.settings', SCHEMA, { storage: fakeStorage({}, true), legacy: { sound: 'x' } });
  ok(S.set('level', 2)); eq(S.get('level'), 2); S.reset();
  const S2 = Kit.settings('t.settings', SCHEMA, { storage: null }); eq(S2.get('sound'), true);
});

// ---------- save ----------
const MIG = {
  0: d => ({ parts: d.parts || [], name: d.title || '' }),          // unversioned -> v1
  1: d => ({ parts: d.parts.map(p => Object.assign({ rot: 0 }, p)), name: d.name }) // v1 -> v2 adds rot
};

test('save: fresh defaults, store/load round trip, v stamped', () => {
  const st = fakeStorage(); const SV = Kit.save('t.save', { v: 2, migrate: MIG, defaults: { parts: [], name: '' }, storage: st });
  eq(SV.load(), { parts: [], name: '', v: 2 });
  ok(SV.store({ parts: [{ id: 'gear' }], name: 'm' }));
  eq(JSON.parse(st.getItem('t.save')).v, 2); eq(SV.load().parts[0].id, 'gear');
});

test('save: migrates v0 and v1 data up to v2 and writes it back', () => {
  const st = fakeStorage({ 'a': JSON.stringify({ parts: [{ id: 'ball' }], title: 'old' }), 'b': JSON.stringify({ v: 1, parts: [{ id: 'cup' }], name: 'x' }) });
  const A = Kit.save('a', { v: 2, migrate: MIG, storage: st }).load();
  eq(A, { parts: [{ rot: 0, id: 'ball' }], name: 'old', v: 2 });
  eq(JSON.parse(st.getItem('a')).v, 2, 'written back');
  eq(Kit.save('b', { v: 2, migrate: MIG, storage: st }).load().parts[0], { rot: 0, id: 'cup' });
});

test('save: unmigratable or future data is backed up, not lost', () => {
  const st = fakeStorage({ 'c': JSON.stringify({ v: 7, parts: [1] }) });
  const d = Kit.save('c', { v: 2, migrate: MIG, defaults: { parts: [] }, storage: st }).load();
  eq(d, { parts: [], v: 2 }); ok(JSON.parse(st.getItem('c.bak')).v === 7, 'backup kept');
  const st2 = fakeStorage({ 'd': JSON.stringify({ v: 1, parts: [] }) });
  Kit.save('d', { v: 3, migrate: MIG, storage: st2 }).load(); ok(st2._m.has('d.bak'), 'missing step -> backup');
});

test('save: share code round trip incl. unicode and emoji', () => {
  const SV = Kit.save('gizmo.gallery', { v: 2, migrate: MIG, storage: null });
  const data = { parts: [{ id: 'bell', rot: 90 }], name: 'Félix’s machine 🚂 日本 "quotes" / + =' };
  const code = SV.encode(data);
  ok(code.indexOf(SV.prefix) === 0, 'prefix'); ok(/^[A-Za-z0-9_-]+$/.test(code.slice(SV.prefix.length)), 'url-safe');
  eq(SV.decode(code), Object.assign({}, data, { v: 2 }));
  eq(SV.decode('  ' + code.slice(0, 20) + '\n' + code.slice(20) + ' '), Object.assign({}, data, { v: 2 }), 'whitespace tolerated');
  eq(SV.decode(code.slice(SV.prefix.length)).name, data.name, 'no prefix');
  eq(SV.decode('junk'), null); eq(SV.decode(SV.prefix + 'eyJ2'), null); eq(SV.decode(42), null);
});

test('save: decoding an older-version code migrates it', () => {
  const V1 = Kit.save('gizmo.gallery', { v: 1, migrate: MIG, storage: null });
  const V2 = Kit.save('gizmo.gallery', { v: 2, migrate: MIG, storage: null });
  const old = V1.encode({ parts: [{ id: 'ramp' }], name: 'r' });
  eq(V2.decode(old).parts[0], { rot: 0, id: 'ramp' });
});

// ---------- rand ----------
test('rand: shuffle does not mutate and keeps elements', () => {
  const a = [1, 2, 3, 4, 5, 6, 7, 8], b = Kit.rand.shuffle(a);
  eq(a, [1, 2, 3, 4, 5, 6, 7, 8]); eq(b.slice().sort(), a);
});

test('rand: seeded PRNG is deterministic (number and string seeds)', () => {
  const r1 = Kit.rand.seeded(42), r2 = Kit.rand.seeded(42), r3 = Kit.rand.seeded(43);
  const s1 = Array.from({ length: 5 }, r1), s2 = Array.from({ length: 5 }, r2), s3 = Array.from({ length: 5 }, r3);
  eq(s1, s2); ok(JSON.stringify(s1) !== JSON.stringify(s3)); ok(s1.every(x => x >= 0 && x < 1));
  eq(Kit.rand.shuffle([1, 2, 3, 4, 5, 6], Kit.rand.seeded('level-3')), Kit.rand.shuffle([1, 2, 3, 4, 5, 6], Kit.rand.seeded('level-3')));
  const r = Kit.rand.seeded(1); const ints = Array.from({ length: 2000 }, () => Kit.rand.int(1, 6, r));
  ok(Math.min(...ints) === 1 && Math.max(...ints) === 6, 'int inclusive range');
  eq(Kit.rand.pick([], r), undefined); ok(['a', 'b'].includes(Kit.rand.pick(['a', 'b'], r)));
});

// ---------- anim (pure parts) ----------
// Run approach for `secs` at a given frame rate.
function runApproach(hz, secs, fn) { let v = 0; const dt = 1 / hz; for (let i = 0; i < Math.round(secs * hz); i++) v = fn(v, dt); return v; }

test('approach: 60 Hz and 120 Hz agree after 1 s', () => {
  const a = runApproach(60, 1, (v, dt) => Kit.anim.approach(v, 1, dt, 3)), b = runApproach(120, 1, (v, dt) => Kit.anim.approach(v, 1, dt, 3));
  near(a, b, 1e-9, '60 vs 120'); near(a, 1 - Math.exp(-3), 1e-9, 'closed form');
  // the old `x += (t-x)*min(1, dt*k)` ease does NOT agree; keep this as the reason the kit exists
  const old = (hz) => runApproach(hz, 1, (v, dt) => v + (1 - v) * Math.min(1, dt * 3));
  ok(Math.abs(old(60) - old(120)) > 1e-4, 'naive ease differs');
});

test('approach2: rises slowly, falls fast (asymmetric)', () => {
  const up = runApproach(60, 0.5, (v, dt) => Kit.anim.approach2(v, 1, dt, 1, 6));
  let v = 1; for (let i = 0; i < 30; i++) v = Kit.anim.approach2(v, 0, 1 / 60, 1, 6);
  near(up, 1 - Math.exp(-0.5), 1e-9); near(v, Math.exp(-3), 1e-9); ok(1 - v > up, 'down faster than up');
});

test('smooth/every: smoothstep clamps; every() throttles with summed dt', () => {
  eq([Kit.anim.smooth(-1), Kit.anim.smooth(0.5), Kit.anim.smooth(2)], [0, 0.5, 1]);
  const got = []; const f = Kit.anim.every(20, d => got.push(d));
  for (let i = 0; i < 120; i++) f(1 / 120, i / 120);
  ok(got.length === 20, '20 calls in 1 s at 20 Hz, got ' + got.length); near(got.reduce((a, b) => a + b, 0), 1, 1e-9);
});

// ---------- sim ----------
test('fixedStep: same steps at 60 Hz and 120 Hz over equal wall time', () => {
  let a = 0, b = 0, c = 0;
  const u60 = Kit.sim.fixedStep(() => a++, { hz: 120 }), u120 = Kit.sim.fixedStep(() => b++, { hz: 120 }), u144 = Kit.sim.fixedStep(() => c++, { hz: 120 });
  for (let i = 0; i < 600; i++) u60(1 / 60);
  for (let i = 0; i < 1200; i++) u120(1 / 120);
  for (let i = 0; i < 1440; i++) u144(1 / 144);
  eq([a, b], [1200, 1200]); ok(Math.abs(c - 1200) <= 1, '144 Hz within one step: ' + c);
  ok(u60.alpha >= 0 && u60.alpha < 1);
});

test('fixedStep: long frame clamped (tab switch does not fast-forward)', () => {
  let n = 0; const u = Kit.sim.fixedStep(() => n++, { hz: 60, maxFrameDt: 0.1 });
  const steps = u(5); ok(steps === 6 && n === 6, 'clamped to 0.1 s -> 6 steps, got ' + steps);
});

// ---------- IK ----------
test('twoBoneIK: bone lengths preserved when reachable', () => {
  const r = Kit.rand.seeded(7);
  for (let i = 0; i < 200; i++) {
    const ax = r() * 100, ay = r() * 100, l1 = 10 + r() * 20, l2 = 10 + r() * 20, ang = r() * 6.283, d = Math.abs(l1 - l2) + 0.5 + r() * (l1 + l2 - Math.abs(l1 - l2) - 1);
    const bx = ax + d * Math.cos(ang), by = ay + d * Math.sin(ang);
    const [kx, ky, ex, ey] = Kit.anim.twoBoneIK(ax, ay, bx, by, l1, l2, i % 2 ? 1 : -1);
    near(Math.hypot(kx - ax, ky - ay), l1, 1e-6, 'thigh'); near(Math.hypot(ex - kx, ey - ky), l2, 1e-6, 'shin');
    near(ex, bx, 1e-6); near(ey, by, 1e-6);
  }
});

test('twoBoneIK: bend side respected (+1 = +x for a hanging limb, -1 mirrors)', () => {
  const [kx1] = Kit.anim.twoBoneIK(0, 0, 0, 30, 19, 21, 1), [kx2] = Kit.anim.twoBoneIK(0, 0, 0, 30, 19, 21, -1);
  ok(kx1 > 0 && kx2 < 0, 'kx ' + kx1 + ', ' + kx2);
  // Energy Lab pdKnee: hip 49,44, pedal near 58,74 -> knee forward (right), as in the app today
  const [kx] = Kit.anim.twoBoneIK(49, 44, 58 + 9, 74, 19, 21, 1, 0.2); ok(kx > 58, 'knee forward of the pedal line: ' + kx);
  // side via cross product: bend=+1 => cross(B-A, K-A) < 0 for any direction
  for (const ang of [0, 1, 2, 3, 4, 5]) { const bx = 30 * Math.cos(ang), by = 30 * Math.sin(ang), [kx3, ky3] = Kit.anim.twoBoneIK(0, 0, bx, by, 19, 21, 1); ok(bx * ky3 - by * kx3 < 0, 'side at ' + ang); }
});

test('twoBoneIK: reach clamped (too far, too near, zero distance)', () => {
  const far = Kit.anim.twoBoneIK(0, 0, 100, 0, 19, 21, 1, 0.2);
  near(Math.hypot(far[2], far[3]), 39.8, 1e-6, 'end pulled to l1+l2-slack'); ok(far.every(Number.isFinite));
  near(Math.hypot(far[0], far[1]), 19, 1e-6); near(Math.hypot(far[2] - far[0], far[3] - far[1]), 21, 1e-6);
  const nearP = Kit.anim.twoBoneIK(0, 0, 0.5, 0, 10, 30, 1); near(Math.hypot(nearP[2], nearP[3]), 20, 1e-4, 'pushed to |l1-l2|');
  ok(Kit.anim.twoBoneIK(5, 5, 5, 5, 19, 21, 1).every(Number.isFinite), 'zero distance finite');
});

test('poseLimb: reads the rig and returns a foot on the crank circle', () => {
  const rig = { hip: [49, 44], crank: [58, 74], crankR: 9, thigh: 19, shin: 21, bend: 1 };
  for (let k = 0; k < 12; k++) {
    const p = Kit.anim.poseLimb(rig, k * Math.PI / 6, null);
    near(Math.hypot(p.fx - 58, p.fy - 74), 9, 1e-6, 'foot on circle'); near(Math.hypot(p.kx - 49, p.ky - 44), 19, 1e-6);
    if (p.reach) near(Math.hypot(p.fx - p.kx, p.fy - p.ky), 21, 1e-6, 'shin when reachable'); else near(Math.hypot(p.fx - p.kx, p.fy - p.ky), 21, 0.6, 'stretch tiny');
  }
});

// ---------- hash ----------
test('hash: stable across key order, differs on content, 8 hex chars', () => {
  const a = Kit.hash({ b: 1, a: [1, { y: 2, x: 'é' }] }), b = Kit.hash({ a: [1, { x: 'é', y: 2 }], b: 1 });
  eq(a, b); ok(/^[0-9a-f]{8}$/.test(a)); ok(a !== Kit.hash({ b: 2, a: [1, { y: 2, x: 'é' }] }));
  eq(Kit.hash('hello'), '4f9f2cab', 'FNV-1a reference value'); eq(Kit.hash(''), '811c9dc5');
  ok(Kit.hash([1, 2]) !== Kit.hash([2, 1]), 'array order matters');
});

// ---------- gl ----------
test('gl.track counts create/delete; owner.dispose frees everything', () => {
  let n = 0; const gl = { createTexture: () => ({ t: ++n }), deleteTexture: () => {}, createBuffer: () => ({ b: ++n }), deleteBuffer: () => {} };
  const T = Kit.gl.track(gl); ok(Kit.gl.track(gl) === T, 'idempotent');
  const t1 = gl.createTexture(), t2 = gl.createTexture(); gl.createBuffer();
  gl.deleteTexture(t1); gl.deleteTexture(t1); gl.deleteTexture(null);
  eq(T.counts(), { texture: { created: 2, deleted: 1, live: 1 }, buffer: { created: 1, deleted: 0, live: 1 } });
  const O = Kit.gl.owner(gl); O.texture(); O.texture(); O.buffer(); O.adopt('texture', t2);
  eq(O.size, 4); O.dispose(); O.dispose();
  eq(T.counts(), { texture: { created: 4, deleted: 4, live: 0 }, buffer: { created: 2, deleted: 1, live: 1 } });
  T.untrack(); ok(!gl.__kitTrack); gl.createTexture(); eq(T.counts().texture.created, 4, 'untracked');
});

// ---------- audio (Node: no AudioContext) ----------
test('audio: safe no-op without Web Audio; mute and link honoured', () => {
  eq(Kit.audio.ctx(), null); eq(Kit.audio.tone(440, 0.1), false); eq(Kit.audio.play('chime'), false); eq(Kit.audio.play('nope'), false);
  const S = Kit.settings('t.s', { sound: true }, { storage: fakeStorage() }); Kit.audio.link(S, 'sound');
  ok(Kit.audio.enabled); S.set('sound', false); ok(!Kit.audio.enabled); S.set('sound', true);
  Kit.audio.muted = true; ok(!Kit.audio.enabled); Kit.audio.muted = false;
});

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
