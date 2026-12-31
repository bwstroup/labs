---
name: parts-rig-engine
description: Use when Bryan brings a new flat cartoon picture (a rider, an animal, a machine) to be taken apart into moving parts and animated with the shared rig engine in shared/rig, or when a rig kit has seams, cramped joints or parts that need replacing.
---

# Parts rig engine: picture → parts → motion

Follow the eight steps in `shared/rig/PLAYBOOK.md`; each has a gate. The method and the numbers live in `shared/rig/DESIGN.md` (read sections 2, 7 and 8 first) and the worked example is `shared/rig/kits/bike-rider-flat/`. This skill adds only what is easy to miss.

## Order of work

1. **Picture check before anything.** Flat colours with dark outlines, plain background, no floor shadow, no shading or gradients on the subject. A shaded picture fails later in the spin (the shadow turns with the wheel). If it is shaded, ask Bryan for a flat version first (Bryan's decision 1).
2. **Markers:** run `tools/rig/detect.py`, then look at `detected.png` yourself and fix wrong joints in `markers.json`. Bryan does not place markers (decision 2). Record each detector miss in DESIGN.md §8.
3. **Disassemble → render → round trip** (`disassemble.py`, `render.js`, `roundtrip.py`). Report the per-part difference numbers, not just "it worked".
4. **Watch the full cycle**, not one pose.
5. **Hidden or damaged parts:** fill-in first (rotate, tubes, blend). If that fails, ask Playground for that part on its own (`playground-runs/prompts.json` plus a reference picture). Redraw only as the last resort (decision 4).
6. **Swap a part in** with a variant kit (`kit-<name>.json` with `"extends": "kit.json"`). The proportion checker decides: joints other parts hang on within 3%, joints the rider is posed onto within the kit's follow tolerance. A refused part is reported to Bryan with its numbers. Don't loosen the tolerance to make it pass.

## Fixes that are already known

| Symptom | Fix |
|---|---|
| Triangle gap or dark specks at knee or elbow | Round joint caps (`caps` in markers) and draw the lower limb under the upper (`rig.order`) |
| Elbow bends the wrong way ("chicken wing") | Set the elbow side (`elbow: "down"`); disassemble picks the side by testing the marked elbow against the shoulder–hand line |
| Shoe floats off the pedal | Adjust `ankle_from_pedal` |
| Wheel wobbles when spinning | `true_round` on the wheel part |
| Leg locks straight or arms can't reach | Change limb lengths or lean; never switch off the check |
| Knee closes under about 50° at the top of the stroke | Counts as a failure (looks cramped), even when the checker's 25° limit passes. Say so to Bryan. |
| A circle search picks a tiny ring | Dense outlines; score the ring against lighter pixels just inside and outside it |
| Playground part comes out too thin or lumpy | It copies the reference's proportions: draw a clean reference (flat colour, dark outline) with the right length-to-thickness ratio measured from the cut part, and name the file with the prompt |
| A limb from Playground ends square at the hip or shoulder ("no hips") | `round_end` in the cutout recipe: a disc centred on the joint, a little wider than the limb, looks the same at every angle |
| Waist narrower than the stomach, or a gap between shirt and legs | A join part behind the near leg plus a soft-edged fill in front of it (`13-hips`, `14-hips-front`); see `drawn-parts.js` |
| A hand shows the wrong side | Say which side the viewer sees. On a rider facing right, the near hand shows its heel and little finger, never the thumb |
| Playground part is a slightly different colour | `match` in the cutout recipe: sample its colour and the neighbouring part's |
| `cutout.py` frame kind puts an axle in the wrong place | Measure the centres of the grey axle dots, then use the `points` kind (see `pg-frame-b` in `cutout.json`). Always look at the numbers: `bb` off by more than 1% usually means a bad axle |
| Rider sits on the saddle nose | Mark the saddle where the source rider sits (about a quarter of the way from the back), not above the post |

## Motion (decision 3)

A new motion is a clip in the kit (`Rig.clip`), not new code. Write it, then look at a whole cycle with `node tools/rig/still.js <kit.json> out.png <clip>`. Add it to the list in `PLAYBOOK.md`.

There is one driver number per motion (crank angle, step phase). Smoothness comes from pace easing (built in), then secondary motion from the same number, then blended key poses. Video is used only to measure numbers once, never as a live driver.

## Finishing

Follow `CLAUDE.md`: baton, `shared/rig/VERSION` (and `Rig.VERSION` in `v1/rig.js`), `shared/rig/CHANGELOG.md`, and credits in `kit.json` (Danielle's art is "DS · BWS"). Re-run `node tools/rig/preview_test.js` and `render.js` on every kit after an engine change.
