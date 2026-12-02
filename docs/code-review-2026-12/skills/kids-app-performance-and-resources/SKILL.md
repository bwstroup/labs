---
name: "kids-app-performance-and-resources"
description: "Keep Bryan's single-file web apps fast and stable on iPad: free every GPU and audio resource, pause what is hidden, cache by content hash, lazy-load heavy libraries, one settings object, versioned saves, and a Playwright check that measures it. Use when building, extending or speeding up any of his apps, or when one goes blank, stutters or loads slowly."
---

# Performance and resources for the kids' apps

These rules come from a measured review of Vroom Garage, Energy Lab, Dino World, Gizmo Lab and the Music Visualizer (Dec 2, 2026; the full reports are in `docs/code-review-2026-12/` in the word-lab repo). Each rule names the bug that taught it. Use this skill with `kids-ipad-app` (shell, delivery), `kids-app-animated-drawings` (motion) and `kids-app-generators` (object and machine generators).

## 1. Every create has a delete
- For each `gl.createTexture`, `createBuffer`, `URL.createObjectURL`, `AudioNode`, `setInterval` or `requestAnimationFrame`, write down who frees it, and when.
- Vroom Garage created 616 textures in two showroom swipes and deleted none. Dino World created 268 at boot and deleted none. iPad Safari does not garbage-collect GPU memory in time, so the 3D view goes blank. This is the most likely cause of a "blank 3D" report.
- Cache shared resources by a content key, and free per-object resources in that object's `free()`.
- Test it with counters. Wrap `createTexture` and `deleteTexture`; after two laps through a screen, "created minus deleted" must stay flat.

## 2. Only the visible screen may move
- `requestAnimationFrame` loops stop on leave (`if (!root.isConnected) return;`) and on `visibilitychange`. Energy Lab and Gizmo Lab get this right; keep it that way.
- CSS animations count too. In Vroom Garage, 62 infinite CSS animations kept running on hidden screens. Hidden screens get `display:none`, or `animation-play-state:paused` under a `.screen:not(.active)` rule.
- Pause a scene that has scrolled off screen (IntersectionObserver).
- When nothing changes (paused audio, idle showroom), don't redraw at 60 fps. The Music Visualizer used half a CPU core while paused.

## 3. Simulate on a fixed timestep, play back in real time
- Use an accumulator: `acc += min(dt, 0.1); while (acc >= STEP) { step(); acc -= STEP; }`.
- Never use "N physics steps per frame". Gizmo Lab's machines ran twice as fast on a 120 Hz iPad.
- Use frame-rate-independent easing: `v += (target - v) * (1 - Math.exp(-k * dt))`.
- Within a scene, read time only from the loop's clock, never from `performance.now()` or `Date.now()`.

## 4. Cache derived assets by content hash, never by a hand-bumped version
- Key each cached picture, thumbnail or mesh by a hash of everything that made it: the spec, the engine version and the font.
- `'pics-v2'` (Dino World) and Vroom's thumbnail version left iPads showing old pictures after an edit.
- Memoize expensive procedural textures by their parameters. Mode buttons must not regenerate them; Dino World stalls 50–400 ms per tap.
- First runs that build many assets must:
  - yield between items;
  - cache each item as soon as it is made;
  - draw the visible items first;
  - never let caching wait on a network font. Vroom never cached when it launched offline, so it took 10–20 s on every start.

## 5. Load heavy code only where it is used
- Gizmo Lab parses three.js and cannon (711 KB, 48% of the page) at every launch for one screen.
- Keep single-file offline delivery, but store such libraries as `<script type="text/plain" id="lib-three">`. Run the library the first time its screen opens (`new Function(el.textContent)()` or a Blob URL). That cut Gizmo Lab's startup work by about 35%.
- Never paste one app's library into another. Dino World carries Vroom's whole 104–120 KB vehicle catalogue to use 4–7 vehicles, and the two copies have already drifted. Either copy only what is used, or keep one shared file in the repo that a build step inlines.

## 6. The draw loop only draws
- Analysis and layout happen when data changes, not every frame.
- Write a DOM attribute only when its value changed. Keep the last string per node. In Energy Lab, about 69% of per-frame writes set the value already there.
- Never set `textContent` every frame.
- Canvas:
  - Cache colour strings and gradients, and batch draws by style.
  - Avoid allocations in the frame.
  - Avoid `shadowBlur`.
  - Caching colour strings cut the Music Visualizer's Flat view by 21%.
- SVG: the cost is paint, not JS. Many small changing shapes cost raster time in proportion to count times area. Give crowds, background rotors and twinkles 15–30 fps, and keep main characters at 60.
- No SVG or CSS blur filters for glows on iPad. Stack translucent shapes instead.

## 7. State and storage
- Use one settings object per app: schema, defaults, validation, migration, a single `load()` and `save()`. Don't scatter `try { localStorage... }` blocks; the Music Visualizer has 20.
- An automatic fallback is session state, never a saved preference. One model failure saved "Classic mode" permanently.
- Every reset button lists its keys from one table. Vroom's "Game levels" reset missed `vg.klvl`.
- Version every saved artifact (`{v:2, parts:[...]}`) and keep a migration table. Retuning a Gizmo part otherwise silently changes every saved machine.
- Version split files' URLs (`content.js?v=12`), so a deploy cannot pair new code with old data.
- If a file says "generated, do not edit", commit its generator next to it. Energy Lab's `split.py` is missing.

## 8. One helper, one place
- Today `ac()`/`tone()` exists in 12+ apps with different signatures, and `shuffle`, `toast` and the save code are copied too.
- When a third app or lab needs a helper, move it to the shared kit (`shared/kit.js`: audio, settings, loop, ease, shuffle, toast). Inline it at publish time; don't paste it.
- Set `navigator.audioSession.type = 'playback'` in the shared audio helper. Some apps do and some forget, so sound stops with the silent switch.

## 9. Measure it, every time
- Keep a test hook per app (`window.__vg`, `window.__mv`) that exposes state and a few actions.
- Keep a standing Playwright script per app (models are in `docs/code-review-2026-12/tools/`). It reports, per screen:
  - load time and long tasks (over 50 ms);
  - JS heap;
  - GL create and delete counts;
  - running rAF loops and CSS animations;
  - rAF callbacks after leaving the screen (must be 0);
  - fps at 4x CPU throttle (target 55 or more).
- Headless WebGL frame rates mean nothing; real smoothness needs the iPad. Counts, bytes, triangles and build times are real.
- Before any visual refactor, render every object to a contact sheet. Diff it pixel by pixel afterwards. For physics, replay the reference solutions and require identical event logs.
- Turn measured numbers written in comments into tests ("tested on Mahler 2/V: catches 101.8 s, 113.6 s...").

## 10. Release discipline
- One behaviour change per release, with a one-line change note and a test that pins it.
- Report fps, load and leak numbers before and after any efficiency change. Never claim a speed-up without them.
