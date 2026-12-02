---
name: "kids-app-generators"
description: "Design, extend or refactor the object generators (Vroom Garage vehicles, Dino World dinosaurs) and machine/animation generators (Energy Lab riders and process chains, Gizmo Lab Rube Goldberg) in Bryan's kids' apps so new objects, rigs and levels are data, not code. Use when adding a vehicle, dinosaur, rig, contraption part or level, or planning a generator upgrade."
---

# Object and machine generators for the kids' apps

Bryan has big plans for these generators. The rule that makes those plans cheap is this: **a new object, figure or level is a data file, and the engine is the only code.** This skill comes from the Dec 2, 2026 review. The worked conversions are in `docs/code-review-2026-12/reports/` in the word-lab repo:

| Generator | Report | Worked conversion |
|---|---|---|
| Vroom vehicles | `vroom-garage.md` §2 | Police Car spec |
| Dino World | `dino-gizmo.md` A5 | Stegosaurus spec |
| Rube Goldberg | `dino-gizmo.md` B5 | Ring the bell level |
| Energy Lab | `energy-lab.md` §2 | animation kit, `pdRider` on a rig |

Use it with `kids-app-performance-and-resources` (resource and cache rules), `kids-app-animated-drawings` (motion) and `creature-engine-characters` (four-legged animal guides).

## Where each generator stands (Dec 2026)
| Generator | Engine | Per-object definition | Main gap |
|---|---|---|---|
| Vroom Garage vehicles | Its own WebGL kit: `loft`, `wheel`, `rbox`, `lathe`, `rod`, decals | 60 hand-written builder functions, 89.5 KB, about 9,900 typed numbers | No spec format. 130 copied mirror loops. Far too many triangles (a bolt is 768) |
| Dino World dinosaurs | Its own WebGL lofts on a parametric skeleton, plus a pixel skin painter | About 360 B of parameters each, fed to `biped` or `quad` | Builders mutate specs. Features are `if` chains. One rigid mesh with no joints. A dead colour table |
| Energy Lab scenes | SVG, one loop per lab, two-bone IK legs | Hand-coded scenes; about 85% of the scene code is copied between labs | No shared kit. Rigs are hard-coded in 3 functions. Lag runs one way in the Boiler |
| Gizmo Lab Rube Goldberg | Matter.js, fixed 60 Hz, deterministic, 4-colour signal bus | Machines are already JSON lists of parts | A part is defined in up to 7 places. Goals are hard-coded in 4. Saves are unversioned. Speed depends on the display's refresh rate |

## 1. Three layers, always
1. **Primitives**: what the engine draws, such as `loft`, `lathe`, `wheel`, an SVG path or a Matter body. These already exist and are good; keep them.
2. **Part library**: named, parametric parts that call the primitives, such as `headlights`, `pushBar`, `axles`, `lightbar`, `plates`, `frill`, `trapdoor` or `rider`.
   - Each part is one module: `meta` (name, icon, tip, category), `params` (with defaults and ranges), `tune` (its numbers, in one place), `build`, `draw` and, if it moves, `tick`.
   - Menus, icons, tips and the inspector are generated from `meta`. A part never lives in 7 places.
3. **Spec**: plain JSON with no functions. It lists parts with parameters, paints by name, named animation behaviours (`flash`, `spin`, `bounce`, `tilt`, `extend`, `wheelsRoll`) and facts. Rare unique geometry uses a `custom:` escape hatch to a named function in a registry.

When the same three lines appear in a second object, make them a part.

## 2. Spec rules
- **Specs are data, and builders are pure.** A builder never mutates its spec; clone at the boundary. Dino World's `biped`/`quad` mutate `p.head` today.
- **One source of truth per fact.** If two tables can set a colour, one is dead and will mislead the next edit. Dino World's `SP0` colours are always overridden by `PAL`.
- **One name per concept across all body plans and part families.** For example, `nasal` must not mean a horn in one plan and a bump in another, and `ball`/`marble` must not differ between the 2D and 3D labs.
- **Mirror by default.** Symmetric parts take `mirror:true`, which removes the 130 `[1,-1]` loops in Vroom.
- **Name what you will need later.** Give anchors and parts an `id`; drawing and other apps address `named.lid`, never `parts[2]` or copied coordinates. Dino World's drivers currently point into Vroom vehicles by typed-in coordinates.
- **Anything that might move is its own node with a pivot.** Merging into one mesh is only for things that never move. Dino World needs `root → hips → {tail, legL, legR, torso → shoulders → {armL, armR, neck → head → jaw}}` before dinosaurs can walk.
- **Validate specs** against ranges taken from the existing content (e.g. dino hip height 0.12–6, body depth 0.65–1.35). Warn on unknown part or feature types. Check stated facts against generated geometry: the dinosaur's length against its bounding box, a vehicle's number against its word, wheels touching the ground. This keeps Claude-made and kid-made objects sane.
- **Version specs** (`"v":1`) and keep a migration table.

## 3. Registries, not `if` chains
- Features (`plates`, `horn{at}`, `crest{shape}`, `sail`, `club`, `tailSpikes`, `fuzz`), vehicle parts, Rube Goldberg parts, prop kinds, goal types and reaction verbs each live in a registry: `REG[type](ctx, params)`.
- Every body plan runs `for (f of spec.features) FEATURES[f.type](b, ctx, f)`, so any feature works on any plan.
- Adding a type means adding one entry. If it means editing more than one region of the file, the next ten additions will drift.

## 4. Detail and cost budgets
- One `DETAIL` level (`thumb | show | hero`) sets subdivisions, lathe segments and tyre-knob counts in one place.
- Log triangles and draw calls per object in the measure script, and fail when an object goes over budget (e.g. 80k triangles).
  - Today's median vehicle is 63k triangles, and the Grader is 334k, 249k of it tyre knobs.
  - Small parts (bolts, knobs) get low-poly boxes.
- Memoize procedural textures by their parameters (`skinCache[hash(spec.skin)]`), and key cached pictures by `hash(spec) + ENGINE_VERSION`.

## 5. Rigs are data (figures and animation generators)
- A rig names its joints, bone lengths, bend side, pivot and crank centres **once**. Both the drawing and the pose read the rig, so no coordinate is typed twice.
  - Energy Lab's `BIKE` rig: hip, crank, crankR, thigh, shin, bend, wheels.
  - A walker, rower or hand-crank figure is a new rig plus its drawing; posing, loop, easing and reduced motion are reused.
- Two-bone IK takes an explicit `bend` sign and clamps reach at both ends.
- Build every scene on one shared animation kit instead of copying: `loop`, `approach`, `set`, `rotor`, `dashFlow`, `puffs`, `countLights`, `glow`, `pool`, `twoBoneIK`, `poseLimb`, `mount` and `spriteSheet`. The proposed API is in `energy-lab.md` §2.
- In chains (fuel, boiler, turbine, houses), every downstream reading comes from the eased last stage, not from the target. Test lowering the control as well as raising it.
- More than about 10 animated copies: animate the prototype at 15–20 fps, or blit pre-rendered poses on a canvas. A `<use>` crowd repaints every copy.

## 6. Physics chains (Rube Goldberg and any machine lab)
- Use a fixed timestep with an accumulator, played back in real time. Never use "N steps per frame".
- **Goals are declarative predicates over events.** Four cover all six current jobs:
  - `hit`, e.g. `{hit:'bell', minSpeed:1.2}`;
  - `hitBy`, e.g. `{hit:'balloon', by:'wedge'}`;
  - `collect`, e.g. `{collect:{into:'pot', role:'drop', count:8}}`;
  - `notes`, e.g. `{notes:4}`.
- **Scene reactions are verbs**: `tilt`, `emit`, `remove` and `signal`, each with an `on:` event filter. A new level is then a JSON file of room, props, reactions, goal, rules per level and reference solutions.
- **Keep the "after" of a win visible.** Run the sim a second past the win step so the bell swings and the cat eats.
- **Parts must treat every ball type alike**, unless a rule says otherwise. The screw lift only carried the plain marble.
- **Determinism is the test.** Record the event log of every reference solution and require identical logs after each refactor. Nudge part positions by ±6 px to measure robustness; all 12 solutions survive today.
- **Saves**: `{v, partsV, scene, parts}`, plus a migration table and a share code (`gizmo:` + base64 JSON, like Creature Studio's `creature:`). Saved codes double as test fixtures.
- **Show the causal chain.** Record an edge A→B whenever A's body or signal activates B, then show the chain in order on the finish screen.

## 7. Sharing between apps
- Never paste one app's generator into another. Dino World carries Vroom's whole vehicle catalogue (104–120 KB) for 4–7 vehicles, and the two copies have drifted.
- Keep one versioned engine file and one spec file per generator in the repo, under `shared/`. A build step inlines only the parts and specs an app uses.
- Vehicle Lot (2D SVG) and Vroom (3D) draw about 12 of the same vehicles with unrelated code. A shared spec can feed both, with a 2D and a 3D part library.

## 8. Migration order (never breaks the live app)
1. **Safety net first.**
   - Object generators: render every object to a contact sheet and save it.
   - Physics: save golden event logs.
   - Animation: record frame counts and readings.
2. **Fix the confirmed bugs, one per release**, each with a test.
   - Free GPU textures.
   - Cache by spec hash.
   - Boiler lag both ways.
   - Screw lift for all balls.
   - Speed independent of the display's refresh rate.
   - Bell rings after a win.
   - Versioned saves.
3. **Extract the repeated parts into the part library**, called from the existing builders. Bytes come back immediately, and pixels must be identical.
4. **Add an adapter**: `toLegacy(spec)` → today's builders, and confirm the sheet is pixel-identical.
5. **Convert family by family**, e.g. road cars, trucks, boats; theropods, sauropods. Diff the sheet after each family.
6. **Only then add new powers**: joints and walking dinosaurs, new rigs, new goal verbs, kid-made objects saved as codes.

## 9. How Claude adds a new object once a generator is data-driven
1. Read the schema and two existing specs of the nearest family.
2. Write the spec and run `check(spec)`.
3. Render it on the contact sheet next to its neighbours and look at it.
4. State the facts used and their source.
5. Publish, and add one line to the app's change note.
