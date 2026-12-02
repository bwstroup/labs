# Generator review: Dino World (dinosaur object generator) and Gizmo Lab (Rube Goldberg chain generator)

Repo: `/home/user/word-lab` (read-only review, nothing edited). Line numbers refer to the files as of commit `6da3216`.
Measurement scripts and raw output: `tools/gen/`
(`gizmo-load.js`, `gizmo-run.js` (+ `gizmo-run.out`), `gizmo-rebuild.js`, `gizmo-screw.js`, `dino-run.js` (+ `dino-run.out`), `dino-skin.js`, `dino-tex.js`, `dino-len.js`).
Timings are headless Chromium on a desktop CPU. WebGL ran on SwiftShader (software). Treat absolute numbers as relative. An iPad is probably 2 to 4 times slower on CPU-bound work and much faster at GPU raster.

## What I checked against existing skills

- **creature-engine-characters**: Dino World does not use the Creature Studio engine. `grep Creature` finds nothing in either app. That engine is a 2D SVG engine for four-legged mammals. Dino World has its own 3D WebGL generator, a lofted body built on a parametric skeleton. It already follows several of that skill's construction lessons: skeleton first (the spine and joint points come from parameters), and one merged silhouette per material. The guide characters (`CAST`) in both apps are pre-rendered SVG strings, not engine output.
- **kids-app-animated-drawings** rule 3 says to stop the loop when the screen goes away. Both apps already do this. I verified it below, so I don't repeat that rule except to confirm it.
- **kids-ipad-app**: it says to cache expensive first-run work behind a progress screen. Dino World does this (IndexedDB `pics-v2`). The findings below cover its cache-invalidation and GPU-memory gaps.

---

# A. Dino World: the dinosaur object generator (`dino-world/index.html`, 560,790 B, 135,859 B gzipped)

## A1. How it works

**Layers.** Each layer is an IIFE inside one `<script>` block, lines 742 to 2688:

| Layer | Lines | Bytes | Role |
|---|---|---|---|
| `E` engine | 743–915 | 16.8 KB | Matrices, primitive meshes (`rbox`, `cyl`, `sphere`, `lathe`, `loft`). `Node` (826) **pre-transforms and merges geometry by material** in `add()`. `mat()` (830). A WebGL1 PBR-ish `Renderer` (860–902). `fit()` auto-frames the camera (903). It is a fork of Vroom Garage's engine (`vroom-garage/index.html:495`) and has since diverged. |
| `D3` | 918–1013 | 5.7 KB | `sweep(path)` (934) sweeps elliptical cross-sections `[x,y,z,ry,rz]` along a Catmull-Rom spine. `skin(back, belly, {pattern})` (966) paints a 256×256 procedural texture pixel by pixel in JS: a back-to-belly gradient plus stripes, bands, saddles, dorsal, speckle, mottle or spots, plus a plain "limb" texture. |
| `F3` dinosaurs | 1015–1400 | 41.2 KB | Builder `B(scale)` (1028): `tube`, `limb`, `flat`, `ball`, `horn`, `eye`, `shadow`, `mark`. Shared `head()` (1066) and `headSize()` (1095). Two **body plans**, `biped(p)` (1203) and `quad(p)` (1244). `PAL` palettes (1105–1188). `SP0` species table (1312–1393). |
| `FR` "friends" | 1402–1563 | 15.5 KB | More body plans: `mammal`, `swimmer`, `flyer`, `trilobite`, `ammonite`, `dragonfly`. 21 specs, some of which reuse `F3.quad`. |
| `TC` time car | 1566–1753 | 13.3 KB | Three rover designs. |
| `VM` vehicles | 1755–2687 | **104.4 KB** | A copy of Vroom Garage's 66-vehicle catalog (`CATALOG` 2612–2679). Dino World uses 7 of them (`DRV` 3518, 3642). |
| `CAST` | 2690 | **137 KB** | 6 guide characters × 3 moods, stored as full SVG strings. |
| app | 2693–3858 | 143 KB | Screens, showroom, games. |

**Schema versus code.** Dinosaurs are already *mostly data*. Each species is a thunk that passes a literal parameter object to a body plan:

```js
stegosaurus: () => quad(Object.assign(C('#77744f','#cbc39b'), {H:2.3, Sh:.58, Bl:1.0, bd:1.15, bw:.95, T:1.9, top:1.05, nr:.12,
   neck:[[.2,-.12],[.15,-.08]], head:{hl:.38, hd:.14, drop:.05}, fl:.75, hlg:1.05,
   plates:{n:15, from:.6, to:.8, h:.52, m: skin('#a2603a','#c98a52',{noLimb:true})}, tailSpikes:true})),   // line ~1321
```

The units are "hip height = 1", scaled by `H` metres (comment at 1014). The parameter vocabulary is:

- **Skeleton and proportions**: `H, T` (tail), `Bl` (body length), `bd/bw` (depth and width), `nr` (neck radius), `neck` (list of `[dx,dy]` segments), `head{hl,hd,hw,drop,snoutD,snoutW,eyeR,jaw,beak,long}`, plus `al/lt/chest/spread` for bipeds and `Sh/top/fl/hlg/tailY` for quadrupeds.
- **Features**: free-form flags. Bipeds use the `extra:[…]` list (`crest2, nasal, browHorns, beakCrest, dome, sail, fuzz`), plus `feathers/tailFan`. Quadrupeds use typed fields (`plates{}`, `frill{}`, `horns[{at,len,r,fwd,out}]`, `armor{}`, `club`, `crest:'tube'|'helmet'|'hatchet'|'brow'|'nasal'`, `tailSpikes`, `shoulderSpikes`, `neckSpines`, `sail`, and `extra:['thumb']`).
- **Skin**: `PAL[key] = [back, belly, pattern(s), patternColor, accentColor?]`.

Across the 67 `SP0` species the ranges are: `H` 0.12–6.0, `T` 1.3–4.4, `Bl` 0.62–1.15, `bd` 0.65–1.35, `bw` 0.65–1.45, `nr` 0.07–0.22, `Sh` 0.58–1.25. These make good validation bounds.

**Composition.** A body plan builds a spine array, then:

1. `b.tube` sweeps the body, neck and tail as one tube.
2. `head()` attaches at the neck end, auto-sized by `headSize()` so heads never look pinned on.
3. Legs are 4-point `limb` sweeps.
4. Features are appended by an `if` chain inside the plan (biped 1225–1238, quad 1264–1306).
5. `b.mark(kind, …)` records 3D points for the counting game (`root.cnt.legs/horns/plates/spikes`), which the showroom projects to screen bubbles (3136).

`Node.add` bakes every transform and merges by material. **A finished dinosaur is one `Node` with no children.** I confirmed this for `trex`: `{nodes:1}`. Drawing is cheap, but there are no joints.

**Rendering pipeline.**

- First launch: `boot()` (2800) renders every animal (53 in play, filtered by `CAST_KEEP` at 2708), 6 rovers and 7 vehicles to PNG. It uses `render34` (2764) and, for dinosaurs, `renderSide` (2766, which auto-crops by alpha) on a shared WebGL canvas. The images are stored in IndexedDB under key `pics-v2` (2777, 2806–2820).
- Later: the showroom (`frame`, 2880) uploads the live model and spins it as a turntable. `modelFor()` (3122) keeps an LRU of 5 GPU models. Modes `kid/baby/rover` (`composeModel` 3115) add a child figure, a hatchling or the rover beside the dinosaur.
- "Play" (`animateMove` 3143) slides and bobs the **whole** model. Legs can't move because nothing is jointed.
- "Fossil" (3127) swaps opaque materials for a bone material.
- The paint game (`paintDino` 3693) temporarily rewrites `F3.PAL[k]` and re-renders.

## A2. Duplication and size

- **The per-species cost is already small.** `SP0` is 18.7 KB and `PAL` 5.2 KB for 67 species, about 360 B per species. The reusable engine (`E` + `D3` + `B/head/headSize` + `biped/quad`) is about 38 KB. The generator itself isn't bloated.
- **Colours are stored twice and one copy is dead.** Every one of the 67 `SP0` keys has a `PAL` entry, so `palette()` (1189) always uses `PAL`. The `C(back,belly,{stripe})` colours in all 67 `SP0` lines, and the `plates.m`/`frill.m` skins whenever `PAL` has an accent, are never used. Only `p.stripes` survives, as the stripe count. Anyone editing an `SP0` colour sees no change.
- **The feature vocabulary differs between plans.**
  - `'nasal'` means a horn in a biped (1227) but a bump in a quadruped (`crest:'nasal'`, 1302).
  - A biped sail is `extra:['sail']` plus `p.sail` (1236). A quadruped sail is `p.sail` alone (1304).
  - Horns are `extra:['browHorns']` in a biped but `horns:[{at:'brow'}]` in a quadruped.
  - Features live inside plan functions, so a crest written for `quad` can't be used on `biped`.
- **Helpers are copied.**
  - `blob()` shadow texture appears 3 times (1023, 1606, 1774).
  - `C()` appears twice (1311, 1528).
  - `nrm/cross` are redefined in `D3` (920–921) and duplicate `E` (757–758).
  - The `E` engine is forked from Vroom Garage.
- **The `VM` vehicle catalog is mostly unused.** It is 104 KB for 66 vehicles, and the app uses vehicles n = 3, 11, 12, 15, 21, 24 and 58. That's the biggest block of dead weight in the file (about 32 KB gzipped).
- **`CAST` moods are near-copies.** Each character stores 3 full SVGs that are 71–96% identical (difflib ratio). That's 137 KB raw but only 7.4 KB gzipped, so the cost is mostly parse and memory, not download.
- **Dead code**: `model(k)` (2874) is unused because `modelFor` replaced it. Its LRU limit of 4 also conflicts with `modelFor`'s 5 on the shared `SH.live`.
- **Benched species**: 35 species in `ANIMALS_ALL` and `SP0`/`FR` are kept on purpose but not in play (the `CAST_KEEP` comment at 2706). This is fine, just worth knowing.

## A3. Efficiency (measured)

| Measurement | Result |
|---|---|
| Page load (warm, 4 runs) | DCL 140–180 ms, load 470–700 ms, script 24–36 ms, heap 3.5–7 MB |
| **First-run boot to home** (empty IndexedDB) | **36.9 s** (headless, software GL) |
| Cached boot to home | 0.75 s |
| Heap after boot | 20.7 MB |
| `buildModel` CPU only, one pass over the 53 animals | 6.4 s total; slowest brachiosaurus 398 ms, psittacosaurus 389 ms, carnotaurus 375 ms |
| `D3.skin()` by pattern | spots **295 ms**, stripes 114 ms, bands 50, speckle 47, saddles 42, mottle 37, plain/dorsal 34 |
| GPU textures created during first-run boot | **268 created, 0 deleted** |
| After browsing 30 animals in the showroom | +71 created, 0 deleted (only 5 models live) |
| Showroom loop after leaving | 0 rAF callbacks in 2 s (it stops correctly, `stopShow` 2882 via `go` 2785) |

The findings behind these numbers:

1. **The skin texture generator dominates CPU.** `skin()` runs a JS loop over 65,536 pixels and allocates several arrays per pixel (`A.map`, `col.map`). `spots` also scans every cell centre for every pixel (≈ 6 × 19 centres × 65 k pixels). Each build makes 2 or 3 textures (body, limb, and accent if present).
2. **Boot builds each dinosaur twice.** `render34` and `renderSide` each call `buildModel`, upload, render and free (2764–2768). Both views could come from one upload.
3. **Showroom modes also rebuild.** `composeModel` (3115) calls `buildModel(k)` again, regenerating every skin. So tapping "Me" (kid, rover) or "Hatch" causes a 50–400 ms main-thread stall the first time for each animal and mode.
4. **Textures are never deleted.** `R.free` (901) deletes vertex and index buffers but not `m._t` textures. Memory is reclaimed only when JS garbage collection finalises the `WebGLTexture` objects, and GC doesn't see GPU pressure. 268 textures of 256² RGBA with mipmaps is about 90 MB if they are all still alive at the end of first-run boot. On an iPad that is a real risk of WebGL context loss. The handler at 2890–2891 recovers, but by rebuilding everything.
5. The turntable redraws every frame at up to 2× device pixel ratio while the screen is open (2880), even when the child isn't touching it. Pausing the spin after about 20 s idle would save battery.

## A4. Bugs and fragile code

1. **The picture cache isn't keyed to the spec (high impact for "extend the generator").** `CACHE='pics-v2'` (2777). `boot` accepts a cached picture whenever `c.q` exists (2815). If he edits a species' proportions or palette, or adds a feature, iPads that already ran the app keep the old picture until someone bumps `'pics-v2'` by hand or uses the grown-ups "Pictures" reset (3841). The showroom shows the new model while the cards show the old one.
2. **GPU texture leak**: A3 item 4 above. `free()` at 901 has no `gl.deleteTexture`.
3. **Specs are mutated during the build.** `biped` and `quad` assign `p.head = headSize(p.head, …); p.head.hd *= 1.15` (1212, 1256). This is harmless today because each thunk builds a fresh object. Once specs become static JSON, every rebuild would grow the head by 15–18% again. Clone the spec in the adapter.
4. **`paintDino` mutates the global `F3.PAL` across an `await`** (3693–3694). `render34` builds synchronously and then awaits `canvasBlob`. Until the `finally` runs, any other build of the same key would get the painted colours.
5. **The rover-mode cache key ignores the era** (3122). The key is `k+'|'+mode` and leaves out the era. In `composeModel` (3120), `String(MYA[…])||'230'` can never fall back, because `String(undefined)` is the truthy `'undefined'`. So the same animal shown in rover mode at two stops reuses the first era's rover until the LRU evicts it.
6. **Colours set in `SP0` are ignored**: see A2.
7. **Drawing is welded to the build step.** Nodes are merged at build time, so no limb, jaw or tail can ever be animated. This is a structural limit, not a bug, but it blocks the obvious next feature (walking, roaring, tail swish).

## A5. Proposed extensible design: a dinosaur spec schema

The goal is that a new dinosaur is a JSON object, and the engine is the only code.

**Spec (v1)**, with `stegosaurus` converted. Every value comes from lines 1114 (PAL), ~1321 (SP0) and `ANIMALS_ALL` (2691):

```json
{
  "id": "stegosaurus", "v": 1,
  "name": "Stegosaurus", "facts": { "stop": "jur", "len_m": 6.5, "diet": "plant" },
  "plan": "quad",
  "size":  { "hipHeight_m": 2.3 },
  "body":  { "length": 1.0, "tail": 1.9, "depth": 1.15, "width": 0.95, "shoulder": 0.58, "backTop": 1.05 },
  "neck":  { "radius": 0.12, "segments": [[0.2, -0.12], [0.15, -0.08]] },
  "head":  { "length": 0.38, "depth": 0.14, "drop": 0.05 },
  "legs":  { "fore": 0.75, "hind": 1.05 },
  "skin":  { "back": "#5f7f5a", "belly": "#e2e2bc", "pattern": ["mottle"], "patternColor": "#3f5a3c",
             "accent": "#d9683a", "repeat": 12 },
  "features": [
    { "type": "plates", "n": 15, "from": 0.6, "to": 0.8, "height": 0.52, "skin": "accent" },
    { "type": "tailSpikes", "pairs": 2 }
  ]
}
```

**Engine changes needed so new dinosaurs are data, not code**:

1. **An adapter first (low risk).** Write `toLegacy(spec)` to map field names to today's keys (`H, Bl, T, bd, bw, Sh, top, nr, neck, head.hl/hd/drop, fl, hlg`, PAL tuple). It must deep-clone the spec (bug 3). Then call today's `biped`/`quad` unchanged and confirm the output is pixel-identical: render all 53 animals before and after and diff the PNGs. Delete the dead `C()` colours at the same time.
2. **A feature registry** to replace the `if` chains:

   ```js
   FEATURES = {
     plates:    (b, ctx, f) => …,
     frill:     …,
     horn:      (b, ctx, {at:'brow'|'nose'|'cheek', len, r, fwd, out}) => …,
     crest:     (b, ctx, {shape:'tube'|'helmet'|'hatchet'|'bump'|'blade'}) => …,
     sail:      …,
     armor:     …,
     club:      …,
     tailSpikes: …,
     fuzz:      …,
     tailFan:   …,
     wingArms:  …
   }
   ```

   `ctx = {h: headFrame, spine, topAt, midAt, Bl, T, Sh, bw, skins:{body, accent, horn}}`. Every plan calls `for (f of spec.features) FEATURES[f.type](b, ctx, f)`, so any feature works on any plan. Use one unambiguous name per feature (end the `'nasal'` double meaning).
3. **Joints.** Have the plans emit named child `Node`s with pivots: `root → hips → {tail, legL, legR, torso → shoulders → {armL, armR, neck → head → jaw}}`. Keep merging inside each node. The renderer already walks `n.k` and applies `n.p/n.r` (`collect`, 884). `animateMove` can then drive `legL.r[2] = sin(t)` instead of bobbing a rigid block. That is the obvious next "big plan" and can't be done in the current design.
4. **Skin memo**: `skinCache[JSON.stringify(spec.skin)+seed]`. Also make the texture loop allocation-free (typed arrays, no per-pixel `.map`, a spot grid lookup instead of scanning every centre). A larger step is to move the patterns into the fragment shader as procedural functions of UV, which needs no texture at all.
5. **Spec hash as the cache key**: `pics:${hash(spec)+ENGINE_VERSION}`. Changed dinosaurs re-render on their own and unchanged ones stay cached.
6. **Validation**: a `check(spec)` that clamps to the observed ranges (A1), warns on unknown feature types, and checks `facts.len_m` against the model's bounds length (excluding the shadow plane). Run it at build time, the same way `tools/verify.js` is used for Gizmo Lab.
7. **Where the source lives.** Comments say the source is `claude/dino-world-families.js`, `-friends.js` and `-3d.js` (lines 1014, 1401, 917). The repo holds only build output, so the specs should live as a JSON file in that project, inlined at build time.

## A6. Top recommendations: Dino World

| # | Change | Effort | Risk |
|---|---|---|---|
| 1 | Add `gl.deleteTexture(m._t)` in `R.free` (walk `n.d` materials; skip shared materials such as `SHADOW`, `EYE` and `HORN` by refcount or a `shared` flag) | S | Low; check with the create/delete counter in `dino-tex.js` |
| 2 | Key the IndexedDB pictures by a spec hash plus engine version instead of `'pics-v2'` | S | Low |
| 3 | Memoize `skin()` by parameters; make `composeModel` reuse the cached base model instead of rebuilding | S | Low |
| 4 | Boot: one build and upload per animal, render the 3/4 and side views from it (roughly halves CPU at first run) | S | Low |
| 5 | Make `skin()` allocation-free; spot grid lookup | M | Low (pixel-diff test) |
| 6 | JSON specs plus `toLegacy` adapter; delete the dead `C()` colours; clone specs | M | Low–Med |
| 7 | Feature registry shared by all plans | M | Med |
| 8 | Jointed node hierarchy for walking, jaw and tail animation | L | Med–High |
| 9 | Cut `VM` down to the 7 vehicles used (about 90 KB raw); later share one versioned engine file across Vroom, Vehicle Lot and Dino World | M / L | Low / Med |
| 10 | Remove dead `model()`; add the era to the rover-mode cache key; pause the turntable after idle | S | Low |

---

# B. Gizmo Lab: Jules's Rube Goldberg Workshop (`gizmo-lab/index.html`, 1,483,762 B, 368,047 B gzipped)

## B0. How the vendored code is included

Everything is inline. One `<script>` block per bundle:

| Block | Lines | Bytes |
|---|---|---|
| Matter.js 0.20.0 (minified) | 341–348 | 83 KB |
| **Rube Goldberg core** (`GizmoCore`, UMD, also runs in the Node verifier) | 349–1133 | 53.7 KB |
| Content `GIZMO_CONTENT` (all zones) | 1134–2283 | 131 KB |
| `GIZMO_CAST` SVGs | 2284–2287 | 170 KB (6.4 KB gzipped) |
| Other zones' sims | 2288–3696 | 138 KB |
| **three.js r170 subset** (3698–10220, 515 KB) + **cannon-es 0.20.0** (10221–10222, 124 KB) + `Gizmo3DCore` (10224, 19 KB) + `Gizmo3D` UI (10227, 53 KB) | 3697–10229 | **711 KB (48% of the page; 194 KB gzipped)** |
| App | 10230–11965 | 170 KB (workshop 11085–11928 ≈ 71 KB, of which `draw` is 30.7 KB) |

Licences are in `*-LICENSE.txt`, and the grown-ups page credits Matter (line ~5072).

## B1. How it works

**Data model.** A machine is a plain array of placements: `{type, x, y, angle?, flip?, color?, power?, on?, held?}`. The core (comment 350–353) "builds a Matter.js world from a scene + a list of placed parts (plain data), steps it, and reports what happened. The same file runs in the browser and in the Node verifier." That's a strong foundation.

- **Part catalogue**: `PARTS` (363–408) holds metadata for 43 parts: name, `base` (in the starter kit), `rotate`, `flip`, `machine` (which simple machine it counts as), `from` (the lab that earns it), `sig` (`'trigger'` or `'powered'`), `onoff`, `power`, `hold`, `angle0`. The inspector UI is generated from these flags (`inspector` 11246: angle slider if `rotate`, colour buttons if `sig`, strength if `power` and so on). `CATS` (410) are the tray tabs.
- **Builders.** There are two styles:
  - The 15 original parts use an `if/else` chain in `buildPart` (764–853).
  - The 28 "batch 5" parts use a registry `NEW[type](M, p, out, info)` (486–744). It has helpers `frame(p)` (local-to-world with flip), `segs()` (compound bodies from local rectangles), `arc()`, `kin()` (kinematic statics) and `xyloBody`.

  A builder returns `{bodies, constraints, tick(st), hit(other, speed, st), busy()}`.
- **Scenes and goals.** `SCENES` (427–436) holds positions only. The goal props are hard-coded per goal in `sceneBodies` (855–915: bell, balloon, plant can/pot, bowl hopper/latch/kibble, xylophone, lamp switch). Win detection is hard-coded in the `collisionStart` handler (948–975) and in `step` (can tipping and drops 1049–1060, latch/door 1079).
- **The chain.**
  - Physical causation is Matter collisions.
  - **Signals** are a 4-colour broadcast bus. Trigger parts (`button` 664, `lever` 681) call `st.fire(color)`. Powered parts (spring, fan, jack, elevator, trapdoor, pendulum, hopper and others) poll `sigNew(out, st)` (483) once.
  - **Links**, meaning "parts used in the chain", come from `activate(pt)` (930). A static part counts when something hits it at speed > 1.2 (957). A dynamic part counts when it moves 8 px or turns 0.18 rad from its settled pose (1039–1046). Builders can also activate explicitly.
  - Activated parts with a `machine` tag fill `st.machines`.
  - `judge()` (1122) checks the win, the link count, the part count and the machines against `LEVELS` (442).
- **Stepping.** `st.step()` (977) does the following, in order:
  1. Runs every part's `tick`.
  2. Applies special-case logic for **pipe** (988–1009), **screw** (1011–1033) and **conveyor** (1063–1077) inside the core loop.
  3. Calls `M.Engine.update(engine, 1000/60)` (1081): a **fixed 16.67 ms step**, 10 position and 8 velocity iterations, no sleeping.
  4. Detects settling.
  5. Culls bodies that fell out of the room.

  `done()` (1091) means won, or 40 simulated seconds, or 90 still steps. **Matter.Runner and Matter.Render are not used.** The app steps the engine by hand.
- **Rendering.** Canvas 2D (`draw` 11579). The physics world *is* the scene graph:
  - Scenery is drawn by `plugin.gz.role` (11596–11652).
  - Parts are drawn by `pt.type` (11655–11888), reading body vertices and positions and often specific compound sub-parts by index (`cp[1]`, `sp[2]`, `pt.bodies[0].parts[2]`: lines 11675, 11694, 11730).
  - The marble is drawn last. There's a dark-mode palette, and a "sketch level" dashed line from a trigger to its listeners (11889).
  - In edit mode, `preview` is an unstepped `createRun` that is rebuilt on every change and on every drag frame (11151, 11345).
- **Loop** (11421–11431): `per = replaying ? 1 : 2` fixed steps per `requestAnimationFrame`, then `sounds()` turns new `run.events` into synthesized SFX (11406), then `draw()`. On `done`, `finishRun` judges and awards stamps.
- **Free build and serialization.** `scene='sandbox'` is a 2400×1400 board (438). Placements are saved on every rebuild to `localStorage['gizmolab.v1'].builds[key]` (11151, 10256). "My machines" (11510–11520) stores `{id, name, key, scene, parts, thumb (240 px JPEG data URL), date}` in `localStorage['gizmolab.gallery.v1']`, up to 20 entries (11086). It falls back to no thumbnail when storage is full. Undo and redo keep up to 50 JSON snapshots (11153). Loading passes through `clean()`, which drops parts the child hasn't earned (11145). There is **no per-build schema version** and no import/export or share code.
- **Reference solutions**: `K.workshop.solutions` (1356–1384), with base and patent per goal. The comment says `tools/verify.js` replays them with nudges. That tool isn't in this repo.
- **The 3D tabletop** (`workshop3d` screen 11102, Patent level only, 11062) is a *separate* engine: `Gizmo3DCore` uses cannon-es with a fixed 1/120 s step, its **own 9-part catalogue** (`marble`, `ramp`, `launcher` instead of `ball`, `chute`, `spring`) and its own jobs (`bell`, `cup`). Its part shapes are already data (`ae(type)` returns `[{k:'box', h, o, role}]`) and its tuning constants sit in one object `b`. That is the cleaner pattern to copy into 2D.

## B2. Duplication

- **One part is spread over up to 7 places**: `PARTS` metadata (363) + builder (`NEW` or the legacy chain) + special cases in `step` (pipe, screw, conveyor) + `draw` branch (11655+) + `ICON` SVG (10330) + `partTips` (1385+) + `CATS` tray (410) + kit (`baseKit` 1354, or `from` lab rewards). Adding a part means touching all of them.
- **Two builder styles.** 6.1 KB of legacy `if/else` versus 19.8 KB of the `NEW` registry.
- **Goals are hard-coded in four places**: `sceneBodies` (873–913), `collisionStart` (955–971), `step` (1049–1060, 1079) and `draw` (11603–11650). Adding a job means editing all four plus content.
- **Drawing is coupled to builder internals.** It indexes compound sub-parts by position. Reordering a `segs()` list in a builder silently draws the wrong pieces.
- **The 2D and 3D workshops share nothing.** Separate catalogues, names, jobs and level rules (`he={patent:{links:4,machines:2,maxParts:10}}` in 3D versus `maxParts:12` in 2D `LEVELS.patent`).
- **Size split.** About 26 KB of per-part builder code, about 20 KB of per-part drawing and about 9 KB of per-goal code, against about 14 KB of reusable run/scene machinery. Most growth will come from per-part code, so the part-module structure matters more than the engine.

## B3. Efficiency (measured)

| Measurement | Result |
|---|---|
| Page load, full (4 runs) | DCL 148–476 ms (first run cold), main-thread task 138–164 ms, heap 2.8 MB |
| **Page load without the three/cannon/3D block** | DCL 122–148 ms, task 93–131 ms, heap 2.1 MB (about **35% less startup work** and 0.7 MB heap). On an iPad that's an estimated 100–200 ms saved per launch, plus 711 KB less to parse. |
| All 12 reference solutions (in-page, no drawing) | All win and pass. 206–363 steps each, 0.015–0.13 ms per step, worst single step 11 ms (collision-heavy moments), 11–49 bodies |
| Determinism | The same solution twice gives an identical step count and identical marble position to 6 decimals |
| Robustness | Every base solution still wins with each part nudged ±6 px (9/9 per goal) |
| Preview rebuild (`createRun`) / `overlaps` | 12 parts: 0.6 / 0.8 ms; 24 parts: 1.0 / 1.2 ms; 43 parts (99 bodies): 2.9 / 3.0 ms |
| Step cost at 99 bodies | 0.27 ms. `allBodies()` is called 8 times per step with 2 screws |
| In-app bell run | 206 `Engine.update` calls, 2.5 ms total physics, 1.78 s wall (≈ 2× real time at 60 Hz) |
| Idle workshop / after a run ends / after leaving mid-run / 3D idle / after leaving 3D | **0 rAF callbacks and 0 engine updates** in each 1.5–2 s window. The loops stop correctly, and the 3D view renders on demand. |

Notes:

- **Physics cost is negligible.** No sleeping is needed at these body counts. A free build with hundreds of dominoes would be the first place to feel it. Even then, the per-step `allBodies()` calls and the O(parts × bodies) settle check (1083–1086) would show up before Matter itself.
- **The biggest efficiency item is the 711 KB 3D bundle**, which is parsed and evaluated on every launch for a Patent-only screen. The page credits inlining as the way it "works without a connection". To keep that while skipping the parse, wrap the bundle in `<script type="text/plain" id="g3d-src">` and run it with `new Function(...)` or a blob-URL `<script>` the first time `workshop3d` opens. The download stays the same (the size is unchanged; gzip already makes it 194 KB) but startup is cheaper. Alternatively move it to `gizmo-lab/g3d.js` and cache it with a service worker.
- **Playback speed depends on the display's refresh rate**, because the loop takes 2 fixed steps per frame (11423). On a 120 Hz ProMotion iPad Pro the machine runs twice as fast, and "half-speed replay" runs at real time. On a frame-dropping device it slows down. Results stay the same (the stepping is deterministic); only the timing changes.

## B4. Bugs and fragile code

1. **The screw lift only carries `type 'ball'` and kibble** (1016). Steel balls, super-bouncy balls and ping-pong balls roll into the mouth and nothing happens, while the bendy pipe accepts any small ball (`ballish`, 481/994). Verified with `gizmo-screw.js`: ball gives 1 lift event; steel, superball and pingpong give 0. A child who builds "steel ball into screw" will think the machine is broken. Fix: use `ballish(b)` (plus kibble).
2. **The bell never swings after a win.** `draw` animates the bell with `w.steps - w.wonAt` (11605), but `done()` returns true on the win step (1091) and the loop stops. In all 6 goal runs, `wonAt === steps`. The swing code never runs, and the bell freezes at one tilt. The same applies to any "after the win" flourish. Fix: keep stepping and drawing for about 60 more steps after a win before calling `finishRun`.
3. **Refresh-rate-dependent playback**: B3 note above. Fix: a time accumulator with `while (acc >= 1000/60 * speed) step()`, clamped to about 4 steps per frame.
4. **Drawing reads compound sub-parts by array index** (11675, 11694, 11705, 11730, 11794). This is fragile coupling. Name the sub-bodies in the builder (`out.named.lid = …`).
5. **Saves have no schema version.** Saved machines (`S.builds`, the gallery) carry no part-semantics version. Changing a part's size or tuning (for example plank length 180 at 769, spring speeds at 488) silently changes every saved machine. Changing a part's id would make `clean()` drop it without warning on the next load (`S.builds`) or with a generic "left out" message (gallery).
6. **Special-case parts live in the core loop.** Pipe, screw and conveyor are handled in `step` rather than in their own `tick`, so they don't get the `tick/hit/busy` lifecycle. The settle check only knows about `pt.carry` (1084), which only the screw sets. A pipe-carried marble is kept "moving" only by gravity's residual speed (about 0.28 px per step against a 0.15 threshold), which is a coincidence.
7. **"Links" don't record order or cause.** The judge counts activated parts but not which part triggered which, so the 2D workshop can't show "your chain in order" the way the 3D overlay does.
8. **The `tools/verify.js` verifier isn't in the repo.** The repo is build output, so the guarantee in the comment (353) depends on an external tool.

## B5. Proposed extensible design: a part catalogue and level JSON

Determinism plus the existing reference solutions give a strong safety net: **record the event log of all 12 solutions now, and after every refactor require identical logs.** For example, `bell/base` gives 206 steps, won at step 206, with links `{…}`.

**Part module** (one object per part, replacing 6–7 scattered definitions):

```js
GizmoParts.define('trapdoor', {
  meta:  { name: 'Trapdoor', cat: 'switches', base: true, rotate: false, flip: true, machine: null,
           sig: 'powered', tip: 'Opens when its color is sent…', icon: '<svg…>' },
  params:{ color: { enum: [0,1,2,3], default: 0 } },
  tune:  { width: 120, openRate: 0.1, openMax: 1.35 },          // numbers in one place, like Gizmo3DCore's `b`
  build(M, p, kit) {                                             // kit = {frame, segs, arc, kin, tag}
    const F = kit.frame(p), shelf = kit.tag(M.Bodies.rectangle(p.x, p.y, this.tune.width, 10, {isStatic:true, friction:.3}));
    return { bodies: [shelf], named: { shelf }, state: { open: 0 },
             tick(st) { … }, busy() { … } };
  },
  draw(g, part, style) { g.body(part.named.shelf, style.wood); g.badge(part.named.shelf, part.data.color); }
});
```

- Move `buildPart`'s 15 legacy branches into this form.
- Move pipe, screw and conveyor `step` logic into their own `tick`, and expose `carrying()` so settle detection asks `busy()` uniformly.
- `CATS`, `ICON`, `partTips` and the inspector are generated from `meta`.

**Level JSON**, with `bell` converted from `SCENES.bell` (430), `sceneBodies` (873–877), the win rule (958), `LEVELS` (442), content (1342) and the solutions (1357–1360):

```json
{
  "id": "bell", "v": 1, "title": "Ring the bell", "blurb": "Get the marble to the bell.",
  "room": { "w": 1200, "h": 800 },
  "start": "starterRamp",
  "props": [
    { "id": "bell",   "kind": "bell",  "x": 1110, "y": 600, "r": 30, "static": true, "restitution": 0.6 },
    { "id": "hanger", "kind": "rope",  "x": 1110, "y": 510, "w": 6, "h": 120, "sensor": true }
  ],
  "reactions": [],
  "goal": { "hit": "bell", "minSpeed": 1.2 },
  "rules": { "sketch": { "links": 2, "maxParts": 16 }, "prototype": { "links": 3, "maxParts": 12 },
             "patent": { "links": 4, "maxParts": 12, "machines": 2 } },
  "needs": [],
  "solutions": {
    "base":   [{ "type": "plank", "x": 420, "y": 300, "angle": 0.25 }, { "type": "plank", "x": 650, "y": 450, "angle": 0.15 },
               { "type": "plank", "x": 900, "y": 570, "angle": 0.1 }],
    "patent": [{ "type": "plank", "x": 420, "y": 440, "angle": 0.35 }, { "type": "screw", "x": 700, "y": 670 },
               { "type": "plank", "x": 805, "y": 580, "angle": 0.22 }, { "type": "plank", "x": 968, "y": 625, "angle": 0.05 }]
  }
}
```

The harder goals fit the same vocabulary:

- **Plant**:
  - `"reactions": [{ "on": { "hit": "can", "minSpeed": 0.6, "notBy": "drop" }, "do": [{ "tilt": "can", "to": 1.1, "rate": 0.04 }, { "emit": "drop", "from": [684, 310], "every": 3, "max": 30, "vel": [1.6, 0.6], "r": 5 }] }]`
  - `"goal": { "collect": { "into": "pot", "role": "drop", "count": 8 } }`
- **Bowl**:
  - `"reactions": [{ "on": { "hit": "latch", "minSpeed": 0.6, "notBy": "kibble" }, "do": [{ "remove": ["door", "latch"] }] }]`
  - `"goal": { "collect": { "into": "bowl", "role": "kibble", "count": 6 } }`
- **Balloon**: `"goal": { "hit": "balloon", "by": "wedge" }`
- **Xylophone**: `"goal": { "notes": 4 }`
- **Lamp**: `"goal": { "hit": "switch", "minSpeed": 0.6 }`

So **4 goal predicates** (`hit`, `hitBy`, `collect`, `notes`) and **4 reaction verbs** (`tilt`, `emit`, `remove`, `fire signal`) cover all six jobs. Each prop `kind` gets one `draw` function, the same way parts do.

**Save format**: `{ "v": 1, "partsV": 1, "scene": "sandbox", "parts": [...] }`, with a `migrate(save)` table keyed by `partsV`. Add an export/import string (`gizmo:` + base64 JSON, the same idea as the Creature Studio `creature:` codes) so Felix's machines can be shared and kept as test fixtures.

**Causal chain.** Record an edge `A→B` whenever a body owned by part A (or the marble) produces the collision or signal that activates B, then show "your chain in order" in 2D the way the 3D overlay already does. Its finish sheet says "Here is your chain, in order, so you can spot them" (end of line 10227).

**Needed so new contraptions are data**: the part-module registry, the prop-kind registry with draw functions, the goal and reaction interpreter (replacing the `if` chains at 873–913, 955–971, 1049–1060 and 1079), versioned saves, the golden event-log test, and moving `tools/verify.js` (or a copy) into the repo.

## B6. Top recommendations: Gizmo Lab

| # | Change | Effort | Risk |
|---|---|---|---|
| 1 | Screw lift accepts all small balls (`ballish`) | S | Low; re-run the 12 golden solutions |
| 2 | Keep stepping and drawing about 1 s after a win so the bell and other flourishes animate | S | Low |
| 3 | Time-accumulator playback (refresh-rate independent) | S | Low; results unchanged |
| 4 | Golden test: event logs of the 12 reference solutions plus the nudge grid, kept in the repo | S | None |
| 5 | Defer the 711 KB three/cannon/3D bundle (`type="text/plain"` then evaluate on first open, or a separate cached file) | M | Low–Med (test offline launch on the iPad) |
| 6 | Version the save format (`v`, `partsV`) with migration; export/import codes | S–M | Low |
| 7 | Part modules: fold the legacy `buildPart` chain into the registry; move pipe, screw and belt into ticks; named sub-bodies for drawing | M | Med (the golden test makes it safe) |
| 8 | Level JSON with goal predicates and reactions; draw props by kind | M–L | Med |
| 9 | Causal-chain edges, plus "your chain in order" in 2D | M | Low |
| 10 | Later: one shared part schema for 2D and 3D, or document clearly that they're separate | L | Med |

---

# C. Generalizable rules (for any procedural object generator or physics chain in these apps)

1. **Specs are data and builders are pure.** A builder takes a spec and returns geometry or bodies, and never mutates its input. Clone at the boundary; `biped` and `quad` mutate `p.head` today.
2. **One source of truth per fact.** If two tables can both set a colour, one of them is dead and will mislead the next edit (`SP0` colours versus `PAL`).
3. **Use registries, not `if` chains.** Each feature, part or goal type is one module with meta, build, draw, icon and tip. If adding a thing means editing more than one file region, the next ten additions will drift.
4. **Use one name per concept across body plans or part families** (`nasal` must not mean a horn in one place and a bump in another; `ball` and `marble` should not be different ids in 2D and 3D).
5. **Name what you'll need later.** Drawing code reads named handles (`named.lid`), not `parts[2]`. Anything that might animate is its own node with a pivot. Merging everything into one mesh is fine only for things that will never move.
6. **Key derived caches by a content hash of spec plus engine version**, never by a hand-bumped constant (`'pics-v2'`).
7. **Memoize expensive procedural assets** (textures, meshes) by their parameters. Mode switches and re-renders should never regenerate them.
8. **Every GPU or physics resource has an owner and a free path.** Count create and delete calls in a test (`dino-tex.js` found 268 created and 0 deleted). Don't rely on GC for GPU memory on iPad.
9. **Simulate on a fixed timestep and play back in real time.** Use an accumulator with a clamp, never "N steps per frame", which ties speed to the display (120 Hz ProMotion).
10. **Use determinism for testing.** Replay reference solutions, compare event logs exactly, and nudge positions to measure robustness. Gizmo Lab already has the solutions; add golden logs before refactoring.
11. **Write goals as declarative predicates over events** (`hit`, `hitBy`, `collect N into`, `notes N`), with scene reactions as verbs (`tilt`, `emit`, `remove`, `signal`). New levels then become JSON.
12. **Keep the "after" of an event visible.** Don't end the simulation on the exact win step; let reactions such as a ringing bell or a happy cat play for a beat.
13. **Version every saved artifact** (`v`, `partsV`) and ship a migration table. Make saves shareable as codes; they double as test fixtures.
14. **Load heavy libraries only for the screens that use them.** Inline-but-inert (`type="text/plain"`) keeps offline single-file delivery without paying parse cost at launch.
15. **Don't copy whole catalogues or engines between apps.** Copy only what's used (Dino World carries 66 vehicles for 7), or extract one versioned shared engine file.
16. **Validate specs against ranges taken from the existing content** (for example `H` 0.12–6, `bd` 0.65–1.35), so new or kid-made objects stay sane, and check stated facts (length) against generated geometry.
17. **Loops stop when their screen goes away.** Both apps get this right today (0 rAF after leaving), so keep the pattern (`cancelAnimationFrame` in cleanup, or an `isConnected` check).
