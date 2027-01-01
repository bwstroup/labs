# shared/specks: the speck tool (particles)

Clouds of small specks: fire, snow, dust, stars, or one shape turning into another. The graphics chip draws them (WebGL2). Without a chip, a plain version with fewer dots takes over by itself. Lifted from Stardust in Orbit Lab; first used by Orbit Lab and the Existence Model.

Own baton row in `BATON.md`: "Specks (particles)", folder `shared/specks`. See it: [`preview.html`](https://bwstroup.github.io/labs/shared/specks/preview.html).

## What is here

| Path | What it is |
|---|---|
| `v1/specks.js` | The code. One file, no libraries. |
| `presets.js` | The content: each effect as a list of numbers and colors. |
| `preview.html` | Shows every preset, with how many and how fast, plus the shape changer. |
| `PLAYBOOK.md` | **Start here for a new effect:** the steps, and what every setting does. |
| `VERSION`, `CHANGELOG.md` | The release, and what changed. |

Tools, in `tools/specks/`: `check.js` (run after any change), `inline.py` (puts a copy in a Claude artifact, which can't load files from this site).

## Four ways to use it

| You want | Use |
|---|---|
| Fire, snow or dust over a picture | `const fx = Specks.effect(box, 'snow', {amount: .6})` |
| One cloud that turns into another shape | `const m = Specks.morph(box, {shapes: ['cloud', 'ring'], colors: ['#B79CE0', '#D9C58A']}); m.go(1)` |
| Your app's own rules decide where each speck is | `const sp = Specks.live({max: 1800})`, fill `sp.data`, then lay `sp.draw(n)` into your canvas |
| Your own shaders | `Specks.chip(canvas, {vert, frag, P, names}, onLost)` |

`box` is any element with a size. The effect lays a see-through canvas over it that ignores taps. Call `stop()` (or `free()` for live and chip) when leaving the screen.

## What it does by itself (effect and morph)

- Stops when the page is hidden or the box is scrolled out of sight; draws nothing when nothing moves.
- Shows one still picture if the device asks for reduced motion. `fx.calm(true)` does the same from an app's own switch.
- Drops to half, then a quarter of the specks if frames come slowly, and puts them back if that did not help.
- Carries on with the plain version if the iPad takes the graphics chip away.

## Rules

- Nothing that loops while a child reads. Use an effect as a short scene or on a screen without text to read.
- A few at a time: iPad Safari allows a limited number of graphics pictures on one page. Stop one before starting the next.
- Presets hold numbers and colors only; code stays in `v1/specks.js`. A breaking change makes `v2/`.
- Orbit Lab and the Existence Model both depend on this. After a change run `node tools/specks/check.js`, `node orbit-lab/tests/check.js` and `node orbit-lab/tests/device.js`.
- The Existence Model page is not in this public repository. It carries a copy of this file, so it gets a change only when `inline.py` is run on it and it is published again.
