# Code review, December 2026: generators, animation and efficiency

A read-only review of Vroom Garage, Energy Lab, Dino World and Gizmo Lab's Rube Goldberg Workshop. It measured the apps in headless Chromium with Playwright. **No app code was changed.** Headless WebGL frame rates mean nothing for an iPad, but counts, bytes, triangles, build times and raster costs are real.

- `reports/`: one full report per app. Each has an architecture map with line numbers, a measured efficiency section, confirmed bugs, a proposed data-driven design with a worked conversion, and a top-10 list with effort and risk.
- `skills/`: two new skills and an addendum to `kids-app-animated-drawings`, ready to add to Claude.
- `tools/`: the Playwright measurement scripts. Serve the repo root with `python3 -m http.server 8765` and run `node tools/energy/measure.js`. The `tools/gen/` scripts expect instrumented copies of the pages served on port 8766; see the comments at the top of each script.

## Biggest problems, all apps
| # | Problem | Where | Effort |
|---|---|---|---|
| 1 | **GPU textures are never deleted.** 616 created and 0 deleted after two showroom swipes; 268 created and 0 deleted at Dino World boot. This is the likeliest cause of a blank 3D view on the iPad. | Vroom, Dino | S |
| 2 | **62 infinite CSS animations keep running on hidden screens** once Fire Rescue or Who Do We Call? has been opened. One CSS rule fixes it. | Vroom | S |
| 3 | **Machines play twice as fast on a 120 Hz iPad**, because the loop takes 2 physics steps per frame. | Gizmo | S |
| 4 | **Boiler chain lags going up but snaps going down**, so houses go dark while the turbine still turns. | Energy `index.html:902` | S |
| 5 | **Cached pictures are keyed by hand-bumped versions**, so iPads keep stale pictures. A slow first build never caches when offline (10–20 s every launch). | Vroom, Dino | S–M |
| 6 | **Screw lift only carries the plain marble.** The bell never swings after a win. Saves have no version. | Gizmo | S |
| 7 | **The vehicle library is copied whole into Dino World** (104–120 KB for 4–7 vehicles) and has drifted. | Dino | M |
| 8 | **three.js and cannon (711 KB, 48% of the page) parse at every launch** for one screen. Deferring them cuts startup work by about 35%. | Gizmo | S–M |
| 9 | **Geometry budget**: the median vehicle has 63k triangles, the Grader 334k (249k of it tyre knobs). A 3–5x cut is possible with no visible change at thumbnail size. | Vroom | M |
| 10 | **Helpers re-written in every app**: `ac()`/`tone()` in 12+ apps with different signatures, plus `shuffle`, `toast` and the save code. The animation loop is copied 11 times in Energy Lab alone. | all | M |

## The generators: where each stands
- **Vroom vehicles**: a good primitive kit, but 60 hand-coded builders (89.5 KB, about 9,900 numbers). The next step is a part library plus JSON specs. The Police Car is converted in the report.
- **Dino World**: already mostly parameters (about 360 B per dinosaur, two body plans). The next steps are pure builders, a feature registry, named joints (needed for walking) and a skin memo. The Stegosaurus is converted.
- **Energy Lab animations**: the motion rules work, but about 85% of the scene code is copied. The next step is a shared animation kit plus rigs as data. `pdRider` is rewritten on the kit.
- **Rube Goldberg**: a solid deterministic core where machines are already JSON. The next step is one module per part plus level JSON, with 4 goal predicates and 4 reaction verbs. "Ring the bell" is converted. Record golden event logs of the 12 reference solutions before any refactor.

## Suggested order
1. The small bug fixes above (1–6), one release each, each with its measure script re-run.
2. A shared `shared/kit.js` (audio, settings, loop, ease, shuffle, toast, animation kit), inlined at publish time.
3. Safety nets: a contact sheet per object generator and golden logs for Gizmo.
4. The part library and spec conversion, family by family.
5. New powers: walking dinosaurs, new rigs and kid-built levels as data.
