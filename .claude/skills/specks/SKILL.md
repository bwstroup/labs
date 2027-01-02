---
name: specks
description: Use when an app needs particles (fire, snow, dust, smoke, rain, sparks, stars, a cloud that changes shape), when adding a preset to shared/specks, or when updating the speck tool inside the Existence Model artifact.
---

# Specks: particles from the shared tool

Never write a new particle system in an app. Use `shared/specks` (its `README.md` picks between the four ways; `PLAYBOOK.md` lists the steps and every preset setting).

## Order of work

1. Check `BATON.md`: the "Specks (particles)" row for the tool, the app's row for the app.
2. Load the tool only when its screen opens (`loadPart` in Orbit Lab is the pattern), with a version on the address so iPads fetch the new file.
3. Try a preset with `amount` and `speed` before writing a new one. A new effect is a preset (numbers), not code.
4. Call `stop()` on leaving the screen. Test that `Specks.stats.made` equals `Specks.stats.freed` afterwards.
5. Run `node tools/specks/check.js`. If `v1/specks.js` changed, run Orbit Lab's two tests too.

## Easy to miss

- The position formula is written twice, in the shader and in `at()`. Change both; the check compares them.
- A WebGL picture can only be read back in the same frame it was drawn in. An empty reading in a test usually means one frame too late.
- `Specks.live().draw()` may return a different canvas after the chip is lost. Use what it returns; don't keep the old one.
- No `</script` anywhere in `specks.js`: `inline.py` pastes it into pages.
- Headless speed means nothing for an iPad. Say "not tried on a real iPad" until Bryan has.

## Updating the Existence Model

It is a private Claude artifact (title "Existence Model Visualizer"), and its page stays out of this public repository. Read the live version, save it to a scratch folder, run `python3 tools/specks/inline.py page.html`, compare pictures before and after, then publish over the same artifact with its current version as the base.

## Finishing

Follow `CLAUDE.md`: release number in `shared/specks/VERSION` and `Specks.VERSION`, `shared/specks/CHANGELOG.md`, the baton.
