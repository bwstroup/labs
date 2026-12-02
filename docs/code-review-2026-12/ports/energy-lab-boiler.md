# Energy Lab Boiler fix: port to build/app.tpl.txt

The live Energy Lab artifact is built from `build/app.tpl.txt` (published inside the artifact, not in this repo). The fix below was made in `energy-lab/index.html` (commit "Energy Lab: Boiler chain lags both ways"); apply the same five edits to `rBoiler` in the template before the next artifact build, or the next build will undo it.

See `git show <commit> -- energy-lab/index.html` for the exact diff. Summary:
1. State: `lastTxt=''` replaced by `rdT=0`.
2. `elec()` reads `spin`, `co2()` reads `fire` (each via `Math.round(x*100)` so steady values are unchanged).
3. `refresh()` split into `readout()` (write-if-changed, never per frame) and `refresh()`.
4. Chain easing has separate down rates: fire 4, steam 2.5, turbine 2.5 (up rates unchanged).
5. Lit houses: rising uses the old formula; falling follows the coasting turbine, capped so lowering never lights more houses. Removes the dead `*0+0`.
