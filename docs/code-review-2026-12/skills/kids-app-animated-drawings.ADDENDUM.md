# Additions for the `kids-app-animated-drawings` skill (Dec 2, 2026 review)

Measured on Energy Lab (`docs/code-review-2026-12/reports/energy-lab.md`). The existing rules hold up and Energy Lab follows them: after leaving a lab its loop runs zero more times, and repeated re-entry still leaves exactly one loop. Add these as a new section, "8. Lessons from measuring Energy Lab":

1. **Measure paint, not just JS.** The JS frame callback is usually under 1 ms; raster is the cost. Pedal lab raster: 1 rider 104 ms/s, 4 riders 383 ms/s, 40 riders 2,326 ms/s. Profile with a trace at 4x CPU throttle.
2. **`<use>` makes crowds cheap to build, not cheap to draw.** Changing the prototype repaints every copy. For 36 copies, raster was 396 ms/s posed every frame, 166 ms/s posed every 3rd frame, and 0 frozen. Past about 10 copies, pose at 15–20 fps or blit pre-rendered poses on a canvas.
3. **Lower frame rates for small, far or numerous things.** Give the loop a per-part `every` option.
4. **Write only when the value changed.** About 69% of per-frame attribute writes were no-ops. Never set `textContent` every frame.
5. **Lag must run both ways.** The Boiler chain eased up but snapped down (`energy-lab/index.html:902`); houses went dark while the turbine still turned. Every downstream reading comes from the eased last stage. Test lowering as well as raising.
6. **One scene clock.** Use the loop's `T`, never `performance.now()` inside a scene. Drill Down's steam (line 507) runs on a second clock.
7. **Use frame-rate-independent easing**: `v += (t - v) * (1 - Math.exp(-k * dt))`. `Math.min(1, dt * k)` differs at 120 Hz.
8. **Rigs are data.** Hip, crank, bone lengths and bend side live in one object, read by both drawing and posing. The IK `bend` sign is a parameter (it is hard-wired to the bike today).
9. **Charts return their geometry.** Overlays read positions from the function that drew the chart. Power the Town's cursor re-types the chart's sizes (lines 651 and 653).
10. **Every helper exists once.** Use the shared kit (`loop`, `approach`, `set`, `rotor`, `dashFlow`, `puffs`, `countLights`, `glow`, `pool`, `twoBoneIK`, `poseLimb`, `mount`). The proposed API is in the report §2.
11. **The play-test measures performance.** It checks for at least 55 fps at 4x throttle, no long tasks, 0 rAF callbacks after leaving, and one loop after re-entry. The harness is `docs/code-review-2026-12/tools/energy/measure.js`.
