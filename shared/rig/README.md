# shared/rig: the parts rig (animator)

Rigid parts joined at pivots, assembled from a joint map and animated in a canvas. First use: the Pedal Power riders in Energy Lab. A second motion, a walk, is a clip in the kit rather than new code.

Own baton row in `BATON.md`: "Parts rig (animator)", folder `shared/rig`.

## What is here

| Path | What it is |
|---|---|
| `v1/rig.js` | The module. `Rig.loadKit`, `Rig.motions.pedal`, `Rig.checkMotion`, `Rig.player`, `Rig.ik2`. No libraries. |
| `kits/bike-rider/kit.json` | The bike-and-rider kit: parts with box and joints, limb lengths, rig settings, checks, cutout recipes, credits. |
| `kits/bike-rider/drawn/` | Claude's 12 drawn parts as SVG. The geometry source and the fallback for every part. |
| `kits/bike-rider/playground-src/` | Bryan's Image Playground pictures as they came out, plus the whole-rider style guide. |
| `kits/bike-rider/playground/` | Those pictures cut out as transparent WebP, and `measured.json` (where each picture's joints are). |
| `kits/bike-rider/preview.html` | The preview: pace buttons, Playground or drawn parts, joint dots, the checks. |
| `kits/bike-rider/review/` | The latest still pictures and GIF for review. |
| `kits/bike-rider-flat/` | The rider taken apart from one whole picture: `markers.json` (joints placed by eye), `parts/` (made by the disassembler), `kit.json`, variant kits `kit-frame-*.json` that swap in a Playground frame, and `review/`. |
| `v1/stage.html` | Shows any kit: `stage.html?kit=../kits/bike-rider-flat/kit.json&pace=1`. |
| `PLAYBOOK.md` | **Start here for a new subject:** the eight steps from picture to moving parts, and the list of motions. |
| `kits/bike-rider-flat/kit-walk.json` | The same rider walking: a motion written as data. |
| `DESIGN.md` | Design notes: what is parameterized, the film comparison, public engines, lessons, open questions. |

Tools, in `tools/rig/`:

- `parts_kit.py` draws the parts and writes the joint map into `kit.json` (keeps the other sections).
- `cutout.py` turns the Playground pictures into WebP parts and measures their joints. Needs numpy and Pillow only.
- `preview_test.js` opens the preview at iPad size, prints the checks, times the drawing, and saves stills and GIF frames.
- `disassemble.py` takes a whole picture apart into parts from a marker file: claim, drop, fill in, round joints, save.
- `render.js` renders any kit at its source size: the source pose (for the round trip) and one turn of frames.
- `still.js` draws one cycle of any kit on a sheet and runs the checks, with no browser (`@napi-rs/canvas`).
- `roundtrip.py` compares the reassembled source pose with the source picture, part by part.

## How a part is chosen

Each part has drawn art. If it also has a Playground cutout, the checker compares the cutout's measured joints with the joint map:

- Joints that other parts hang on (axles, bottom bracket) must match within 3%.
- Attachment points the rider is posed onto (saddle, bar) may differ by up to 8%; the rig then uses the art's position.
- A part that fails is drawn instead, and the preview's Checks list says which and why.

The motion check runs a full crank turn: knees open no more than 165°, elbows no more than 172°, and no limb ever fails to reach.

## Adding a new Playground part

1. Save the picture as `kits/bike-rider/playground-src/<part>.png` (for example `06-head.png`).
2. Add a recipe under `cutout` in `kit.json` and a `playground` entry (how to fit it) on the part.
3. Run `python3 tools/rig/cutout.py shared/rig/kits/bike-rider <part>`, then `node tools/rig/preview_test.js <folder>` and look at the stills.

## Rules

- Content stays in the kit (art, joints, settings, credits); code stays in `v1/rig.js`.
- A breaking change makes `v2/`. `VERSION` is the release within it.
- Far-side limbs reuse the near art, darkened once at load (canvas filters are not on every iPad).
- The player stops when the page is hidden or the canvas is off screen, and does not animate if the device asks for reduced motion.
