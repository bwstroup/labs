# Vroom Garage review: the object generator, efficiency, and lessons for every app

Target: `/home/user/word-lab/vroom-garage/index.html` (268,786 bytes, 2,343 lines, 82.8 KB gzipped). Compared with `/home/user/word-lab/vehicle-lot/index.html` (63 KB) and, unplanned, `/home/user/word-lab/dino-world/index.html`, which turned out to contain a full copy of the Vroom vehicle library.
This was a read-only review: nothing in the repo was changed. The measurement scripts are in `tools/vroom/` (`sizes.js`, `measure.js`, `stats.js`, `prim.js`, `texmem.js`, `anim.js`, `thumbsz.js`, `cmp*.js`, `stats.json`).

**Caveat on numbers:** headless Chromium draws WebGL in software (SwiftShader). Its frame rate (3 fps at 2x on a full-screen stage) says nothing about an iPad. Triangle counts, texture counts, draw calls, bytes and JS build times are real. The timings are only good for comparing vehicles with each other.

---

## 1. Architecture map

| Lines | Bytes | Section |
|---|---|---|
| 1–17 | | head. Google Fonts (Saira, Saira Condensed) load over the network; there is no service worker |
| 18–379 | 33.8 KB | CSS. One `<style>`. Screens are `position:absolute` and inactive ones are hidden with `opacity:0; visibility:hidden` (l.36–39), not `display:none` |
| 380–492 | 9.0 KB | HTML. One `<section class="screen">` per screen: loading, home, garage, show, match, park, count, order, rescue, call, fire, letters, puzzle. Overlays: win, book, grown |
| 494–677 | 17.5 KB | **`E`, the 3D engine.** Matrix math, geometry builders (`rbox`, `lathe`, `cyl`, `sphere`, `rod`, `plane`, `disc`, `loft`), scene-graph `Node`, `mat()`, a WebGL1/2 `Renderer` with one PBR-like shader and a procedural studio environment, `fit()` camera framing, `project()` |
| 679–766 | 9.4 KB | **`VM` preamble.** Shared materials `MT` (l.685), canvas decal textures `tex.*` (l.706), helpers `P/box/cylZ/decal/sides/roofDecal/arch/wheel/shadow/lightbar/flasher`, the `sedan` body generator (l.761) |
| 767–1535 | 89.6 KB | **60 hand-written vehicle builders `B.xxx`**, with family helpers mixed in (`tracks` l.878, `convCab` l.887, `wing` l.1066, `spray` l.1069, motorcycle kit l.1385–1395, `cruiser`, `tourer`) |
| 1536–1611 | 5.5 KB | `CATALOG` (66 entries: 1–59, 70–75, 80) and `build()`, which measures bounds and adds the shadow |
| 1612–1799 | 26 KB | App shell. `$`, `store`, `S` state, `GENTLE`, icons `IC` (l.1628), synthesized sound `AU/SFX` (l.1673–1712), 3D glue `model()` with an 8-model LRU (l.1719), thumbnail render + IndexedDB cache (l.1724–1736), router `go()` (l.1744), `win()`, `boot()` (l.1762), home tiles |
| 1800–1843 | 5.3 KB | Showroom. `SH` state, `turntable`, `frame()` rAF loop (l.1815), count bubbles, play, drag-to-spin |
| 1844–1953 | 14 KB | Match, Park It, How Many?, In Order, Puzzle |
| 1954–2169 | 34 KB | Rescue hub and Who Do We Call? (hand-written 2D SVG string kit: `kPerson`, `kCar`, `kPup`… and 18 scenes in `KS`) |
| 2170–2237 | 11 KB | Fire Rescue (`MIS` missions, `flameSVG`) |
| 2238–2342 | 13 KB | Letters worksite, Letter Book, Grown-ups panel, `visibilitychange`, `window.__vg` test hook, `boot()` |

- **Globals.** `E` and `VM` are top-level `const`s, so tests can reach them. Everything else is inside one IIFE (l.1612–2341). Each game keeps its state in a small object: `SH`, `MA`, `PA`, `CO`, `OR`, `PZ`, `K`/`KL`, `FR`, `LT`.
- **Routing.** `go(id,arg)` toggles `.on` on the screens and calls `starters[id]`. `[data-go]` clicks go through one delegated document listener (l.1745). There is no history or hash routing.
- **Storage.**
  - localStorage, with each read and write wrapped in try/catch: `vg.sound`, `vg.stars`, `vg.gentle`, `vg.mmode`, `vg.msize`, `vg.prange`, `vg.clevel`, `vg.orange4`, `vg.pzsize`, `vg.klvl`, `vg.flames`, `vg.fmis`, `vg.lfl`, `vg.lmode`, `vg.lsp`, `vg.lab`, `vg.lbook`.
  - IndexedDB `vroom-garage`, store `t`, key `thumbs-v6`: one record holding every thumbnail PNG as an ArrayBuffer (66 × about 133 KB, 8.8 MB in all).
- **Audio.** Web Audio only (oscillators, a shared noise buffer, filters, LFOs) in `SFX` (l.1682). There is no voice by design. A global sound toggle exists. `navigator.audioSession.type='playback'` is **not** set (0 matches), although the kids-ipad-app skill requires it.
- **Event handling** is mostly delegated to persistent containers. Per-element pointer listeners are attached only to freshly created elements, so I found no listener leaks.

## 2. The vehicle generator

### How a vehicle is specified and rendered
- **Rendering.** Real WebGL with a custom engine (no three.js). Each `Node` holds a `Map(material -> [geometry])`. `upload()` (l.635) merges the geometry per node and material into 32-byte interleaved VBOs (position, normal, uv) with Uint16 indices, chunked at 65k vertices. `render()` draws three passes: shadow, opaque, and decals with polygon offset.
- **Thumbnails.** Each vehicle is rendered once into the shared `#gl` canvas at 560×420, saved as PNG with `toBlob`, and cached in IndexedDB. Every game outside the showroom uses these `<img>`/`<image>` thumbnails. Only the showroom renders live 3D.
- **Specification.** There is no data schema. Each vehicle is a JS function (`B.policeCar`, `B.excavator`, …) that calls a parametric primitive kit with literal coordinates:
  - lofts with control rings `[x, yBottom, yTop, halfWidth]`
  - `box(n, mat, x, y, z, w, h, d, r)`
  - `rod(a, b, r)`
  - `wheel(...)`
  - canvas decals from `tex.*`

  Each builder also writes its own `v.update=(t,a)=>{…}` animation closure (60 of them) and sets `v.sound`, `v.kind` (what the Count button counts: wheels, tracks, blades, floats) and `v.count` anchor nodes.
- **`CATALOG` (l.1537)** holds metadata only (`n`, `w` word, `name`, `g` group) plus a thunk `b:()=>B.x(num, options)`.

### Shared code versus duplicated code (measured with `sizes.js`)
- **Reusable: about 32 KB.** That is the engine (17.5 KB), the VM preamble (9.4 KB) and the catalog/build code (5.5 KB). The kit is good: `loft` with Catmull-Rom rings, `wheel` with 5 rim styles and knobby tires, `lightbar` with `flasher`, `sedan`, `tracks`, `convCab`, `wing` and the motorcycle kit.
- **Bespoke: 89.5 KB of the 268.8 KB file (33%) is per-vehicle builder code**, about 1.5 KB per builder. The median is 1.4 KB. The largest are `sportBike` 3.4 KB, `formula` 3.4 KB, `trailRover` 2.8 KB and `scooter` 2.8 KB.
- **Little parameter reuse.** Only a few builders take options: `suv` (2, 5), `monster` (6, 7, 8), `heli` (19, 20, 21), `prop` (34, 35), and `cruiser`/`tourer` (72, 74, 75, 59). Those cover 13 of the 66 entries. The other 53 vehicles each have their own builder.
- **Magic numbers.** The builders section holds 9,920 numeric literals. Calls in that section:

  | Call | Count |
  |---|---|
  | `box(` | 459 |
  | `P(` | 328 |
  | `rod(` | 127 |
  | `loft(` | 108 |
  | `paint(` | 103 |
  | `wheel(` | 64 |
  | `sides(` | 64 |

  Mirror loops `for(const s of [1,-1])` / `for(const z of [1,-1])` appear 130 times.
- **The same idioms are re-typed in every vehicle:**
  - headlights `box(r, MT.head, …)` 21 times, tail lights 13 times
  - glass lofts 66 times
  - the play-window check `a>=0&&a<N` 47 times
  - push bars: `policeCar` l.779–780 and `suv` l.903–904 repeat the same four `rod` calls with slightly different numbers
  - mirrors, door handles and side trim strips are re-typed the same way
- **Animation** is bespoke per vehicle. The only shared behaviours are `flasher` and `bikeRide`.

### Geometry cost (`stats.js`, `prim.js`)

| Measure | Sum over 66 | Median | Maximum |
|---|---|---|---|
| Triangles | 5.80 M | 63 k | **334 k** (Grader); Dumper 305 k |
| Draw calls per frame | 2,051 | 29 | 92 (Fireboat) |
| JS build time | 2.3 s | 23 ms | 171 ms (Telehandler) |
| Upload time | 1.1 s | 12 ms | 105 ms (Skid Steer) |

- 20 vehicles are over 100 k triangles.
- **One primitive explains most of it: `rbox` always subdivides 8×8 per face**, flat centre included, so every box is 768 triangles and 486 vertices. A bolt or a tyre knob costs as much as a cab. `rbox(...,m=1)` is 192 triangles, and a plain box would be 12.
- **Knobby tyres are the worst case.** They make `2·round(2πR/(0.34W))` rounded boxes per wheel. The Grader's 6 wheels have 54 knobs each, which is about 249 k of its 334 k triangles. The monster trucks (207 k each) are the same story.
- `cyl` is 616 triangles and every `rod` is 352, even for thin rails.
- A 560×420 thumbnail cannot show any of this detail.

### A cleaner design for this codebase: part library + spec

Keep the engine and the primitive kit; they are good. Add a layer above it:

```
VehicleSpec  ->  PART library (named, parametric, auto-mirrored)  ->  existing E primitives
             ->  ANIM library (named behaviours)  ->  v.update
```

**Rules for the spec format**
1. A spec is JSON-like data: no functions and no closures. Colors are named in `paints`, and materials are referenced by name (`'alu'`, `'dark'`).
2. Every part is mirrored across z by default (`mirror:true`). That removes the 130 `[1,-1]` loops.
3. Parts can carry an `id`, so other code addresses them by name and not by coordinates. Dino World's `DRV` (dino-world l.3518) currently hard-codes `['turret',.95,.95,1.205,…]` positions inside Vroom builders.
4. Animation is a list of named behaviours with parameters. The behaviours are `flash`, `spin`, `bounce`, `tilt`, `extend`, `spray` and `wheelsRoll`.
5. A global `detail` level ('thumb' | 'show' | 'hero') sets `rbox` subdivision, lathe segments and knob count in one place.
6. A small `custom:` escape hatch (a function name in a registry) covers the rare truly unique geometry, such as the Trail Rover clock.

**Example: `B.policeCar` (l.769–783, 1,414 bytes of code) converted**

```js
{
  n:1, word:'POLICE', name:'Police Car', group:'help', sound:'siren',
  paints:{ blk:'#121417', wht:'#f4f5f6' },
  hw:.95,                                   // half width, used by side decals and arches
  parts:[
    { part:'sedanBody',
      sect:[[-2.45,.42,.80,.80],[-2.38,.33,.98,.9],[-1.9,.3,1.02,.93],[-1.2,.29,1.02,.95],[0,.29,1.0,.95],
            [1.1,.29,.95,.94],[1.9,.3,.88,.92],[2.35,.34,.78,.86],[2.45,.42,.68,.76]],
      bands:[[-3,-1.25,'blk'],[-1.25,1.05,'wht'],[1.05,3,'blk']],          // two-tone paint along x
      glass:[[-1.5,.97,1.0,.86],[-1.05,.97,1.33,.86],[-.7,.97,1.43,.86],[.2,.97,1.45,.86],[.55,.97,1.38,.86],[1.15,.95,.99,.88]],
      roof:{ ctrl:[[-.78,1.38,1.468,.68],[.32,1.38,1.468,.68]], paint:'wht' },
      bPillar:{ x:-.25, paint:'wht' } },
    { part:'axles', x:[1.45,-1.45], y:.34, track:.86, r:.34, w:.25, rim:'alu', style:'spoke', arch:.43 },
    { part:'headlights', at:[2.37,.72,.6],  size:[.14,.13,.36] },          // mirrored
    { part:'taillights', at:[-2.4,.84,.62], size:[.1,.12,.38] },
    { part:'sideTrim',   y:.34, len:2.9 },
    { part:'mirrors',    at:[.8,1.07,1.0], paint:'blk' },
    { part:'doorHandle', at:[-.35,.86,.955] },
    { part:'grille',     x:2.43, y:.55, w:1.1 },
    { part:'pushBar',    x:2.47, bottom:.36, top:.86, half:.38 },           // shared with suv, ambulance…
    { part:'lightbar',   id:'bar', x:-.3, y:1.5, len:1.3, colors:['RED','BLUE'] },
    { part:'sideText',   top:'POLICE', num:true, x:-.1, y:.62, w:1.6, h:.8 },
    { part:'roofNumber', x:-.25, y:1.472, size:.55 }
  ],
  anim:[ { type:'flash', target:'bar', rate:4, seconds:6 } ]
}
```

The interpreter is about 40 lines:

```js
function buildSpec(s, detail='show'){
  const v = Veh(); v.sound = s.sound; const ctx = {v, s, paint: k => PAINT(s.paints[k] ?? k), detail};
  for (const p of s.parts) {
    const fn = PART[p.part] || CUSTOM[p.part];
    for (const side of (p.mirror === false ? [1] : PART[p.part]?.mirrors ? [1,-1] : [1])) fn(ctx, p, side);
  }
  v.update = composeAnims(v, s.anim);
  return v;
}
```

**What this buys**
- Each vehicle shrinks from about 1.4 KB of code to about 0.9 KB of data.
- The part library replaces the duplicated idioms. My estimate is that it absorbs 25–35% of the builder bytes.
- Specs can be validated by script: every vehicle has a number, wheels touch the ground, the count matches the word.
- Recolours (Dino World's `recolorVeh`) become `paints` overrides.
- New vehicles can be generated by Claude as data, with no new code.
- Specs can be diffed, cached by hash (see recommendation 4) and shared across apps.

**Migration path:** start by moving the repeated parts (lights, push bars, mirrors, axles plus arches, side text and lightbar) into `PART` and calling them from the existing builders. That is safe and gives the bytes back immediately. Convert whole vehicles to specs family by family afterwards: road cars, then trucks, then boats.

### Vehicle Lot and the other apps
- **Vehicle Lot** shares no code with Vroom. It is a different technique: flat 2D SVG path strings, 15 vehicles in `V[]` (l.233–252), each `d:()=>'<path …>'`, with a small `wheel()`, `ladder()` and `containers()` kit.
  - The duplication is in concept. The same vehicles (sailboat, speedboat, tow, ice cream, dump, bus, tug, fire engine, helicopter, ferry, seaplane, cargo ship) are drawn twice, by two unrelated generators.
  - Vroom's own Rescue scenes hold a third 2D kit (`kCar` l.1995, `kPerson`, …), although they use 3D thumbnails for the rescue vehicles themselves.
- **Dino World carries the whole Vroom library.** `dino-world/index.html` contains it verbatim:
  - engine: 15,906 of 16,935 bytes
  - VM helpers: 100%
  - all 60 builders: 88,409 of 88,409 bytes
  - catalog: 100%

  It uses 4 of those vehicles (11, 3, 15, 24 in `DRV`, dino-world l.3518). So Dino World ships about 120 KB of code it does not use, and it already has a diverging engine (12 lines differ). `build-lab` and `gizmo-lab` use their own WebGL code with no verbatim overlap.

## 3. Efficiency and performance (measured)

| Measure | Result |
|---|---|
| Page weight | 269 KB HTML (83 KB gzip), 37 KB icon PNG, Google Fonts from the network. No base64 blobs and no libraries; this is lean |
| First run, load event | 0.73 s |
| First run, home appears (66 thumbnails rendered) | 12.0 s in headless. 61 long tasks totalling 9.0 s, longest 431 ms. Builders and uploads alone take 3.4 s of JS |
| Cached boot | 0.79 s, 0 long tasks |
| JS heap | 12.7 MB after boot, 27.6 MB after browsing every vehicle, stable after that |
| Thumbnail cache | 66 PNGs, 8.8 MB total (average 133 KB, maximum 238 KB) in **one** IndexedDB record. The garage shows all 66 at once, which is about 62 MB of decoded bitmaps |
| Showroom JS per frame | about 0.11 ms median (`update` + `collect`). The CPU side is cheap; the cost is on the GPU |
| Showroom GPU load | median 63 k triangles and 29 draw calls, up to 334 k / 92. Full-screen canvas at devicePixelRatio 2, MSAA on, `preserveDrawingBuffer:true`, a heavy fragment shader (`env()` runs twice when clear-coat is on), rendering every frame at the display rate |
| **GL textures** | **0 `deleteTexture` calls, ever.** First-run boot uploads 306 textures (about 60 MB including mipmaps). Each full swipe through the showroom (66 vehicles) uploads about 310 more (about 60 MB); after two laps, 616 textures and 120 MB. `free()` (l.664) deletes vertex buffers but never `m._t`, and `tex.*` makes a new canvas every time a model is built, so evicted models' textures are only reclaimed if and when the browser's GC frees the wrapper objects |
| **Hidden CSS animations** | Once Fire Rescue or Who Do We Call? has been opened, **62 infinite CSS animations keep running on Home and every other screen** (flames, smoke, water streams, pings, honks). Hidden screens use `visibility:hidden` and the scene SVG is never cleared |
| rAF when idle | Good. The loop stops when leaving the showroom (`go`, l.1744) and on `visibilitychange` (l.2337); there were 0 rAF calls on Home |
| Layout thrash | Minor. `wiggle`/`popEl` force reflow on purpose; `spotAt` calls `getBoundingClientRect` per spot on drop only. Nothing runs per frame except the `placeBubbles` style writes while counting |

**iPad Safari concerns, in priority order**
1. GPU memory growth from the textures. Safari kills the WebGL context or the tab under memory pressure. There is a context-restore path (l.1723), but a child sees a blank stage.
2. 200–330 k triangles at 2x DPR with MSAA, continuously, on older iPads. Heat and battery, not correctness.
3. `preserveDrawingBuffer:true` stops the iOS compositor swapping buffers and forces an extra copy every frame. It is only needed for the thumbnail `toBlob`.
4. First run is a 10–20 s main-thread grind. It is behind a progress screen, but a background tab or a low-power iPad can stretch it.
5. The fonts come from the network. If they fail to load (offline at first launch), `boot` renders the thumbnails anyway but **does not cache them** (`if(dirty&&fontOK)`, l.1772), so every launch repeats the whole first-run build until the fonts load once.

## 4. Bugs and fragile code (with evidence)

1. **GL textures are never released** (l.664 `free()`, l.627 `texOf`). Measured: 616 created and 0 deleted after two showroom laps. Two things make it worse:
   - `shadow()` (l.754) creates a new material, and so a new GL texture, per wheel contact for the same `MT.shadow.map` canvas.
   - `dm()` caches by canvas, but every build makes new canvases, so nothing is ever shared.
2. **Infinite CSS animations run in hidden screens** (measured 62 on Home). The cause is `.screen` using `visibility:hidden` (l.36–38) while the fire and call scenes stay in the DOM.
3. **The "Game levels" reset misses Who Do We Call?.** `LVKEYS` (l.2317) leaves out `vg.klvl` (used at l.2119), so its level survives a reset.
4. **Thumbnail cache staleness is manual.** `CACHE='thumbs-v6'` (l.1624) has to be bumped by hand whenever any builder, material or the shader changes. A forgotten bump shows stale pictures on every iPad until a grown-up uses "Reset pictures". Two smaller problems:
   - Adding a vehicle works only because of the missing-key path.
   - The whole 8.8 MB record is read and rewritten by each `repair()` (l.1730–1732).
5. **Offline first launch never caches** (l.1772, see section 3, point 5).
6. **Reduced motion is ignored in the showroom.** `frame()` (l.1815) spins the turntable and the vehicles animate on Play regardless of `reduce`. Elsewhere the app honours it.
7. **No `navigator.audioSession.type='playback'`**, which the skill requires. Without it, iOS can route Web Audio as ambient and silence it with the ring/silent switch on devices that have one.
8. **Cross-app coupling by coordinates.** Dino World's copy of the library is patched with hard-coded positions and node names (`DRV.wins`, `pts`, `'turret'`, `'tip'`, `'bed'`). Any re-sync from Vroom after a builder change will quietly misplace dinosaurs in windows.
9. **Stale copy.**
   - README l.27 says "57 realistic 3D vehicles"; the catalog has 66.
   - The garage section headings show ranges like "58–69", "70–79" and "80–89" (l.1796), but only 58, 59, 70–75 and 80 exist. For a child learning numbers, "80–89" over one car is confusing.
   - `ldT` is hard-coded to 58 in the HTML (overwritten at boot, so harmless).

## 5. Top 10 recommendations (prioritized)

| # | What | Why | Effort | Risk |
|---|---|---|---|---|
| 1 | In `free()`, also `gl.deleteTexture(m._t)` for non-shared materials. Make `shadow()` reuse one contact-shadow material. Cache `tex.*` canvases by a key such as `'stack|POLICE|1|#fff'` | Stops GPU memory growth of about 60 MB per garage lap (measured), the likeliest cause of iPad context loss | S | Low. Do not delete `MT` (shared) textures |
| 2 | Pause hidden screens: `.screen:not(.on) *{animation-play-state:paused!important}`, or clear `#fScene`/`#kScene` in `go()` when leaving | 62 animations run on every other screen; a one-line fix | S | Very low |
| 3 | Fix the geometry budget. Make `rbox` subdivide only the rounded edges (flat faces as one quad), use `m=1` or a plain box under about 0.15 m, cap knobs at about 16 per wheel or merge them into one lathe tread, and set rod segments by radius. Add a `DETAIL` switch for thumbnails versus showroom | 63 k median and 334 k max triangles. I expect a 3–5x cut with no visible change at thumbnail size. Big wins for GPU, build time, first-run time and memory | S–M | Medium (visual). Guard with #4's contact-sheet diff |
| 4 | Build a render-regression harness: a node or Playwright script that renders every vehicle to a contact sheet and pixel-diffs it against the last approved one. Then key thumbnails by a hash of `builder.toString()` + shader + `MT` + spec, stored one per IndexedDB key | Makes #3, #6 and #7 safe. Ends manual `thumbs-vN` bumps and stale pictures, and only changed vehicles re-render | M | Low |
| 5 | Showroom renderer hygiene. Use `preserveDrawingBuffer:false` for the live view (thumbnails on a separate offscreen canvas, or `toBlob` right after the render). Cap DPR at about 1.5 on large stages. Render the turntable and vehicle in one `render()` pass. Reuse matrices in `collect()` and cache attribute setup per buffer (VAOs on WebGL2) | Lower GPU and battery cost on the one screen that animates continuously | M | Low–medium |
| 6 | Extract the shared vehicle library: `engine.js` + `parts.js` + `vehicles.js` as the source of truth in a `/shared/` folder, inlined into each app by a tiny build script that includes only the catalog numbers the app uses | Dino World carries 120 KB of Vroom code to use 4 vehicles and is already diverging. Bug fixes (#1, #3) should land once | M | Medium. Single-file Artifact delivery needs the inline build step |
| 7 | Bring in the part library and spec format of section 2 step by step. Start with headlights, taillights, mirrors, pushBar, axles+arch, sideText, lightbar and the `flash`/`spin`/`bounce` animations. Convert whole vehicles to specs family by family | About 30% fewer builder bytes, stable named anchors for other apps, validation by script, and new vehicles authored as data (or by Claude) | L (incremental) | Medium. Each family step is checked with #4 |
| 8 | First-run robustness. Self-host or inline the one Saira Condensed weight used in decals (or always cache and re-key on a font change). Yield with `await` and `requestIdleCallback` between vehicles. Render visible garage thumbnails first and the rest lazily | Avoids a 10–20 s rebuild on every offline launch and long tasks of up to 431 ms | S–M | Low |
| 9 | Honour reduced motion in the showroom (no auto-spin; Play shows the end state) and set `navigator.audioSession.type='playback'` | Matches the house rules in kids-ipad-app | S | Very low |
| 10 | Housekeeping: add `vg.klvl` to `LVKEYS`, fix the README count (66), make the garage headings show the real numbers present (for example "58–59"), and drop the hard-coded `58` | Correctness and number-learning clarity | S | Very low |

## 6. Lessons that apply to every app, written as rules

1. **Describe objects as data; keep code for the parts.** A picture is a spec (parts, colours, numbers, animation names). Drawing code lives in a named, parametric part library. When the same three lines appear in a second object, make them a part.
2. **Mirror by default, and name your anchors.** Symmetric parts take a `mirror` flag. Anything another screen or app points at (a window, a hose, a seat) gets an `id`, never copied coordinates.
3. **Set a detail budget per output size.** One `DETAIL` constant sets subdivisions and segment counts. A 560 px thumbnail and a full-screen hero get different budgets. Log triangles and draw calls per object in a test, and fail the test when an object goes over budget (for example 80 k triangles).
4. **Every create has a delete.** For each `createTexture`, `createBuffer`, object URL, `AudioNode` or rAF, write down who frees it. Shared resources are cached by a content key. Per-object resources are freed in `free()`. Check it with a counter in a test: create minus delete stays flat after two laps.
5. **Cache derived assets by content hash, not by a hand-bumped version.** Key each cached picture by a hash of its inputs (source, shader, font, spec), one cache entry per item.
6. **Only the visible screen may move.** Inactive screens use `display:none` or `content-visibility:hidden`, or are paused with `animation-play-state`. rAF loops stop on leave and on `visibilitychange` (Vroom already does this for rAF; do it for CSS too).
7. **One source of truth across apps.** Shared engines and libraries live once in the repo and are inlined per app by a build step that includes only what the app uses. Never paste a library into another app.
8. **Make visual refactors safe with a contact-sheet diff.** Before touching a generator, render every object to a sheet and keep it. After the change, diff it pixel by pixel and look at the changed ones. This is what makes efficiency work low-risk.
9. **Expensive first runs must be resumable, yielding and offline-safe.** Yield between items, cache each item as soon as it is made, render what is visible first, and never make caching depend on a network resource (fonts) being present.
10. **Measure on a test hook.** Keep a `window.__app` hook like `__vg` and a standing Playwright script that reports load time, long tasks, heap, GL create/delete counts, draw calls and running animations per screen. Remember that headless WebGL frame rates are meaningless; real smoothness needs an iPad.
