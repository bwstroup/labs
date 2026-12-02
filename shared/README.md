# shared/kit.js

One small, dependency-free helper file for the word-lab family of single-file iPad apps. It holds audio, settings, versioned saves, randomness, a few UI helpers, the animation kit from the December 2026 code review, a fixed-timestep helper, a WebGL leak counter and a content hash.

Each app stays a single offline `index.html`: the kit is **inlined at publish time** by `inline.py`, never pasted by hand.

| File | What it is |
|---|---|
| `kit.js` | The kit (ES2017, classic `<script>`; `module.exports = Kit` in Node). `Kit.VERSION = '1.0.0'`. |
| `kit.test.js` | Node tests for the pure parts: `node shared/kit.test.js` (exits 1 on failure). |
| `demo.html` | Browser demo: sounds, a pedaling two-bone IK rider on one loop, toast, hold to confirm, live GL counts. Serve the repo root and open `/shared/demo.html`. |
| `inline.py` | Copies the kit into an app's marker block; `--check` says whether an app's copy is current. |

Background: `docs/code-review-2026-12/README.md` (problem 10), the `kids-app-performance-and-resources` skill (sections 3, 6, 7 and 8) and `reports/energy-lab.md` section 2.

## API

### `Kit.audio`
One lazy `AudioContext` for the page. It is created on first use, resumed if iOS suspended it, and sets `navigator.audioSession.type = 'playback'` so sound ignores the silent switch. Every call is a safe no-op (returns `false`) when Web Audio is missing or sound is off.

```js
Kit.audio.link(S, 'sound');            // sound on/off follows a settings field (true = on)
Kit.audio.unlockOnFirstTap();          // create the context in the first tap (iOS rule)
Kit.audio.tone(440, 0.15);                                   // one note
Kit.audio.tone([523, 659, 784], 0.2, {type: 'triangle'});    // a rising run (notes 0.8*dur apart; set gap)
Kit.audio.tone(300, 0.3, {slideTo: 120, vol: 0.05, when: 0.1});
Kit.audio.play('chime');               // presets: chime, pop, buzz, tap
Kit.audio.presets.zap = () => Kit.audio.tone(900, 0.1, {type: 'sawtooth', slideTo: 200});
const c = Kit.audio.on();              // context or null (sound off/unavailable) for custom effects;
                                       // connect them to Kit.audio.out (master gain)
Kit.audio.muted = true;                // page-level mute, on top of the setting
```
Options for `tone`: `type` ('sine'), `vol` (0.1), `when` (seconds from now), `slideTo` (Hz at the end), `gap`, `attack` (0.015 s).

### `Kit.settings(key, schema, opts)`
One JSON localStorage entry with defaults, validation, legacy migration and a session-only layer. Every storage access is in try/catch.

```js
const S = Kit.settings('energylab.settings', {
  sound: true,                                          // default only: type is taken from it
  level: {def: 1, min: 1, max: 5, int: true},
  theme: {def: 'auto', oneOf: ['auto', 'light', 'dark']},
  name:  {def: '', max: 20},                            // string max length
  pin:   {def: '', check: v => /^\d{0,4}$/.test(v)},
}, {legacy: {sound: 'energylab.v1#sound', level: 'energylab.v1#level'}});  // 'key' or 'key#field'

S.get('sound'); S.get();               // one field, or a copy of all
S.set('sound', false); S.set({level: 3, theme: 'dark'});   // false if any value was rejected
S.reset(['level']); S.reset();         // listed fields, or everything
S.session('mode', 'classic');          // automatic fallback: visible to get(), never saved
S.clearSession(); S.persisted(); S.fields(); S.onChange(fields => ...);
```
Rules: invalid stored values fall back to the default, and unknown fields are dropped. Legacy keys are read only for fields the new entry lacks. They are kept unless `dropLegacy: true`. An explicit `set` clears that field's session override. Pass `{storage}` to inject a fake in tests.

### `Kit.save(key, {v, migrate, defaults, prefix})`
Versioned saved data (progress, kid creations), stored as `{v: N, ...fields}`. Data without a numeric `v` is version 0, and `migrate[n]` turns version n into n+1.

```js
const GAL = Kit.save('gizmolab.machine', {
  v: 2, defaults: {parts: [], name: ''},
  migrate: {0: d => ({parts: d.parts || [], name: ''}), 1: d => ({...d, parts: d.parts.map(p => ({rot: 0, ...p}))})},
  prefix: 'GZ2-',                              // share-code prefix (default from the key + v)
});
let M = GAL.load();          // migrated (and written back), or defaults; unreadable data goes to key+'.bak'
GAL.store(M);                // false if storage is full
const code = GAL.encode(M);  // 'GZ2-eyJ2Ijoy...' : base64url JSON, unicode safe
GAL.decode(code);            // object at v2 (older codes are migrated), or null
```
Data must be a plain object; wrap arrays as `{items: [...]}`.

### `Kit.rand`
`shuffle(a, rnd?)` returns a shuffled **copy** (vehicle-lot's shuffle mutates its input). Also `pick(a, rnd?)`, `int(lo, hi, rnd?)` (inclusive) and `seeded(seed)`, a mulberry32 generator seeded by a number or a string. Pass `rnd` for deterministic levels and tests.

### `Kit.ui`
```js
Kit.ui.toast('Saved!', 2600);                     // one reused role=status element (.toast.kit-toast);
                                                  // the app's own .toast CSS wins over the fallback look
const off = Kit.ui.holdToConfirm(btn, 1600, () => resetChosen(), {fill: btn.querySelector('i'), before: () => anyTicked()});
// progress 0..1 goes to the --hold CSS var (and fill's width); pointer, Enter/Space, no long-press menu; off() detaches
Kit.ui.set(node, 'opacity', 0.5); Kit.ui.text(node, '3 stars'); Kit.ui.cssVar(node, '--a', 0.72);  // write only if changed
```

### `Kit.anim`
This is the Energy Lab sketch, corrected (see "Changes from the sketch" below). Scene code reads time only from the loop clock `T`.

```js
const N = Kit.anim.mount(box, svgString, {svg: 'svg', blades: '.blade', wins: '.win*'});  // '*' = all matches
const spin = Kit.anim.rotor(N.blades, 60, 40);
const lights = Kit.anim.countLights(N.wins);
const steam = Kit.anim.puffs(N.puffs, {x: 30, y: 20, rise: 30});
const bulb = Kit.anim.glow(1);                     // flicker below full power, stutter on at full, then steady
const slowParts = Kit.anim.every(20, (dt, T) => twinkle(dt, T));   // throttle a part to 20 fps
let w = 0;
const L = Kit.anim.loop(N.svg, (dt, T) => {
  w = Kit.anim.approach2(w, target, dt, 0.9, 3);   // spin up slowly, brake fast
  spin(dt, w * 360);
  lights(level); steam(T, strength); slowParts(dt, T);
  Kit.anim.cssVar(N.svg, '--a', bulb(dt, T, power));
}, {maxDt: 0.05, fps: 0, offscreenPause: true});
// L.T, L.frames, L.running, L.stopped, L.stop()
```
- `loop(root, step, opts)` runs one rAF loop per scene. It stops for good when `root` leaves the DOM, and pauses on `visibilitychange` and when `root` is scrolled off screen (IntersectionObserver). `fps` caps the whole loop. The callback is named `kitLoop`, so the measure scripts can count it. `Kit.anim.live` counts loops that have not stopped.
- `approach(v, target, dt, k)` and `approach2(v, target, dt, kUp, kDown)` are frame-rate independent, and `smooth(x)`, `lerp` and `clamp` are also here.
- `Kit.anim.reduced` is a live reduced-motion flag; `setReduced(true|false|null)` forces it. The rotor, dashFlow, puffs and pool helpers all honour it.
- `rotor(node, cx, cy)`, `dashFlow(node)`, `puffs(nodes, opts)`, `countLights(nodes, on, off)`, `glow(seed, k)` and `pool(nodes, targets, {speed, onArrive, rnd})` are the reusable motions.
- `twoBoneIK(ax, ay, bx, by, l1, l2, bend = 1, slack = 0)` returns `[kneeX, kneeY, endX, endY]`, with the end pulled into reach. `bend = +1` puts the knee on the +x side of a limb hanging down (forward for a figure facing right); `-1` mirrors it.
- `poseLimb(rig, phase, {leg, crank})` reads a rig object, `{hip, crank, crankR, crankRy?, thigh, shin, bend, slack, foot}`. It writes the leg and crank paths and returns `{kx, ky, fx, fy, reach}`. Use an ellipse (`crankRy`) for walking.

`demo.html` shows `pdRider` on the kit, with the rig as data:
```js
const BIKE = {hip: [49, 44], crank: [58, 74], crankR: 9, thigh: 19, shin: 21, bend: 1, slack: 0.2, wheels: [[26, 74], [94, 74]], wheelR: 17, bob: 0.5};
Kit.anim.poseLimb(BIKE, th + Math.PI, {leg: N.lf, crank: N.cf});
Kit.anim.poseLimb(BIKE, th, {leg: N.ln, crank: N.cn});
```

### `Kit.sim.fixedStep(stepFn, {hz = 120, maxFrameDt = 0.1, maxSteps = 20})`
```js
const update = Kit.sim.fixedStep(h => world.step(h), {hz: 120});
Kit.anim.loop(root, dt => { update(dt); draw(update.alpha); });  // same machine speed at 60 and 120 Hz
```
This is the fix for Gizmo Lab running twice as fast at 120 Hz. `update(frameDt)` returns the number of steps taken.

### `Kit.gl`
```js
const T = Kit.gl.track(gl);          // wraps create/delete Texture, Buffer, Framebuffer, Renderbuffer
T.counts();                          // {texture: {created, deleted, live}, buffer: {...}, ...}
const own = Kit.gl.owner(gl);        // one per screen or object
own.texture(); own.buffer(); own.adopt('texture', t);
own.dispose();                       // deletes all it holds; call it in the object's free()
```
For leak tests, live counts must stay flat after two laps through a screen.

### `Kit.hash(stringOrObject)`
FNV-1a 32-bit over the string, or over JSON with sorted keys, so key order does not matter. It returns 8 hex characters. Key cached pictures by `Kit.hash({spec, engine: ENGINE_V, font})`, never by a hand-bumped version.

## Changes from the review's sketch
- **Knee side was backwards.** With the sketch's formula, `bend: 1` put Energy Lab's knees behind the pedal. The kit matches today's `pdKnee` and has a test that pins it.
- `twoBoneIK` also returns the clamped end point, handles zero distance, and clamps reach on both sides (`|l1-l2|` up to `l1+l2-slack`).
- **`poseLimb` signature.** The sketch was `(rig, far, phase, far)`, passing the node object twice; the kit's is `(rig, phase, nodes)`. Its paths no longer depend on `Array.toString`. The foot stays on the pedal when the rig's geometry is a hair out of reach (Energy Lab's bike is, near the bottom of the stroke).
- **`loop` cleanup.** It now also pauses on `visibilitychange`, and disconnects its IntersectionObserver and listeners when it stops (the sketch leaked the observer). It notices a removed root even while paused, and adds `fps` and `every()` throttles.
- **Reduced motion is live** (`matchMedia` read at call time) and can be forced for tests. The sketch read it once at load.
- **`set()` keeps 2 decimals**, so opacity no longer steps in tenths. The write cache is a `WeakMap`, not expando properties.
- `pool()` never picks the same target twice in a row and takes a seeded `rnd`.
- `spriteSheet` was an empty stub in the sketch. It is left out until a crowd scene needs it.

## Adopting it in an app
1. Add the marker block once, before the app's main `<script>`:
   ```html
   <!-- KIT:BEGIN -->
   <script src="../shared/kit.js"></script>
   <!-- KIT:END -->
   ```
   This works on GitHub Pages as is. Before publishing (Pages or the artifact), run `python3 shared/inline.py APP/index.html`. It replaces the block with `<script>/* kit v1.0.0 sha256:… */ … </script>` and keeps the markers, so re-running it is safe. `python3 shared/inline.py --check */index.html` lists stale copies, which is useful in a pre-publish checklist.
2. Replace one helper per release, and re-run the app's measure script (`docs/code-review-2026-12/tools/...`) and tests each time:
   - **Audio.** Replace `ac()` with `Kit.audio.on()`, and `tone(...)` with `Kit.audio.tone(...)` (map the arguments; see the table). Remove the app's own `audioSession` line, and call `Kit.audio.link(S, 'sound')`.
   - **Settings.** `Kit.settings('<app>.settings', schema, {legacy: {sound: '<app>.v1#sound', ...}})`. Keep progress in the old entry, or move it to `Kit.save`.
   - **Saves.** `Kit.save('<app>.v1', {v: 1, migrate: {0: d => d}})`. Old unversioned data is migrated as version 0.
   - **Small helpers.** `shuffle` becomes `Kit.rand.shuffle` (check callers of vehicle-lot's mutating shuffle), `toast` becomes `Kit.ui.toast`, and hold-to-reset code becomes `Kit.ui.holdToConfirm`.
   - **Animation.** One lab at a time: the loop boilerplate becomes `Kit.anim.loop`, the eases `approach`, and the rotors, dashes and puffs the kit versions. Check `rAF callbacks after leaving = 0` and the no-op write count.
3. Do not rename the app's storage keys in the same release as a refactor.

### `tone` argument mapping (current signatures)
| App | Today | Kit |
|---|---|---|
| alphabet-zoo, time-lab, behavior-lab | `tone(f, d, type, vol, when)` | `tone(f, d, {type, vol, when})` |
| energy-lab | `tone(freqs[], dur, type, vol)` | `tone(freqs, dur, {type, vol})` (same 0.8·dur spacing) |
| money-lab | `tone(f, d, type, g, when)` | `tone(f, d, {type, vol: g, when})` |
| vehicle-lot | `tone(f, d, type, g, delay, f2)` | `tone(f, d, {type, vol: g, when: delay, slideTo: f2})` |
| everetts-observatory | `tone(freq, dur, type, vol, slide, delay)` | `tone(freq, dur, {type, vol, slideTo, when: delay})` |
| logic-lab, orbit-lab | `tone(f, t0, d, type, v)` (start time **before** duration) | `tone(f, d, {type, vol: v, when: t0})` |
| culture-lab, history-lab, data-lab, gizmo-lab | `tone(freq, start, dur, type, vol[, slide])` | `tone(freq, dur, {type, vol, when: start, slideTo})` |
| body-lab, wild-lab | `tone(f1, f2, dur, type, vol, delay)` (slide first) | `tone(f1, dur, {slideTo: f2, type, vol, when: delay})` |
| science-exploration | `tone(f, t, type, g)` (t = duration) | `tone(f, t, {type, vol: g})` |
| dino-world, vroom-garage | `SFX` tables on `ac()` / `AU.on()` | keep the tables; get the context from `Kit.audio.on()` and connect to `Kit.audio.out` |

Check each app's `slide` argument by hand: some apps treat it as a target frequency and others as a ratio.

## Migration table: duplicated helpers per app
Counted with grep on 2 Dec 2026. Key: `ac` is its own `function ac()`; `tone` its own `tone()`; `resume` means `tone`/`ac` resumes a suspended context; `aS` means it sets `audioSession`; `gate` is the setting that silences sound; `shuffle` and `toast` are its own copies; `LS` counts `localStorage.` call sites; `ver` means saves carry `v===1`; `hold` means it has hold-to-reset; `rAF` and `RM` count `requestAnimationFrame` and reduced-motion queries.

| App | ac | tone | resume | aS | gate | shuffle | toast | LS | ver | hold | rAF | RM |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| alphabet-zoo | yes | yes | yes | yes | **none** | | | 2 | | yes | 1 | 1 |
| behavior-lab | | yes | **no** | yes | S.sound | copy | yes | 2 | yes | yes | 16 | 3 |
| body-lab | yes | yes | yes | yes (in ac) | S.sound | copy | yes | 4 | | yes | 4 | 5 |
| build-lab | | | | | | copy | yes (Otto) | 3 | | yes (`wireHold`) | 8 | 7 |
| chess-lab | | | | | | | | 2 | | | 0 | 2 |
| culture-lab | inline | yes | yes | yes | S.sound | | yes | 2 | | yes | 6 | 3 |
| data-lab | yes | yes | yes | yes (in ac) | S.sound | 3 copies, seeded | | 3 | | | 0 | 2 |
| dino-world | yes | yes (SFX) | yes | yes (in ac) | S.sound | | | 1 (`store`) | | yes | 6 | 2 |
| energy-lab | inline | yes (freq list) | yes | yes | S.sound | | | 2 | | yes | 23 | 12 |
| everett / felix | | | | | | | | 2 | | gear only | 0 | 1 |
| everetts-observatory | inline | yes | **no** | yes | S.sound | | | 2 | | | 6 | 4 |
| gizmo-lab | yes | yes | yes | yes (in ac) | S.sound | seeded | yes | 4 (+gallery) | yes | yes (`holdButton`) | 23 | 9 |
| history-lab | inline | yes | yes | yes | S.sound | | yes | 2 | | yes | 2 | 1 |
| logic-lab | yes | yes | yes | yes (in ac) | S.sound | | yes | 2 | | yes | 2 | 1 |
| money-lab | inline | yes | **no** | yes | S.sound | copy (own `rnd`) | | 3 | yes | yes (3 s) | 1 | 1 |
| orbit-lab | yes (sound-gated) | yes | yes | yes | S.sound | copy | | 2 | | yes | 8 | 4 |
| science-exploration | inline | yes | partly | yes | **S.mute** (inverted) | copy | yes | 2 | | yes | 2 | 7 |
| time-lab | inline | yes | **no** | yes (in tone) | ST.sound | | | 4 | | | 3 | 2 |
| vehicle-lot | yes | yes (slide) | yes | yes | S.sound | **mutating** | | 2 | yes | yes | 2 | 2 |
| vroom-garage | `AU` object | SFX table | yes | **no** | S.sound | | | 4 (`store`) | | yes | 7 | 3 |
| wild-lab | yes | yes | yes | yes (in ac) | S.sound | copy | yes | 2 | | yes | 0 | 1 |
| word lab (root) | REC ctx | speech | yes | yes | | | yes | 4 (`store`) | | yes | 2 | 2 |

From the table:
- Four apps never resume a suspended context, so after the iPad sleeps their sound can stay silent until reload: behavior-lab, everetts-observatory, money-lab and time-lab.
- vroom-garage never sets `audioSession`.
- alphabet-zoo's tones ignore any sound setting.
- science-exploration stores the inverse flag (`mute`).
- vehicle-lot's `shuffle` mutates its input.

The kit fixes the first four for free. For the fifth, check every caller before swapping.

## Recommendation: which app first
Migrate **Energy Lab** first.
- The kit's animation half was distilled from Energy Lab, and it has 11 copies of the loop, 11 reduced-motion queries and about 10 eases. That is the biggest saving of any app.
- It already has standing measure scripts (`docs/code-review-2026-12/tools/energy/measure.js`, `noop.js`, `boiler.js`), so each step can be checked: rAF after leaving must be 0, and no-op writes must go down.
- `approach2` fixes review bug #4, the boiler chain.

Suggested releases:
1. Audio and settings: `Kit.settings` with `legacy: {sound: 'energylab.v1#sound'}`.
2. Boiler fix with `approach2`.
3. Labs onto `Kit.anim.loop`, one per release.

If a lower-risk pilot is wanted for the non-animation half only, **logic-lab** is small and has `ac`, `tone`, `toast`, hold-to-reset and one storage key.
