# Animation engine: the sequence

The same eight steps every time, for any picture: a rider, a dinosaur, a windmill. Steps 1 to 6 take a picture apart and put it back together. Steps 7 and 8 make it move and put it in an app. Each step has a gate; don't go on until it passes.

| # | Step | How | Gate |
|---|---|---|---|
| 1 | **Pick the picture.** Flat colours, dark outlines, side view, plain background. | By eye | No shading on the subject, no floor shadow |
| 2 | **Mark the joints.** Where each part turns: hip, knee, axle. | `tools/rig/detect.py`, then fix `markers.json` | Every joint sits on the picture's own joint |
| 3 | **Break it apart.** One picture per rigid part. | `tools/rig/disassemble.py <kit folder>` | The report lists no large unclaimed area |
| 4 | **Replace the weak parts.** Ask Playground for one part at a time; draw it in code only if that fails. | `tools/rig/cutout.py`, or a script like `kits/bike-rider-flat/drawn-parts.js` | Joints within 3% of the map |
| 5 | **Fill the joins.** Anything that was hidden in the picture: hips, shoulders, round knees. | Round ends, or a join part such as `13-hips` | No gap in any pose |
| 6 | **Put it back together.** | `node tools/rig/still.js <kit.json> out.png` | Every line of the check says Pass |
| 7 | **Choose the motion.** Use one from the list below, or write a clip in the kit. | `kit.clips` | A whole cycle on one sheet, looked at frame by frame |
| 8 | **Put it in an app.** Load the kit, dress it to size, draw it. | `Rig.loadKit`, `Rig.dress`, `Rig.player` or `Rig.drawPose` | It still works if the kit can't load; tried on a real iPad |

Bryan sees the picture at steps 6 and 7. His notes go to one part or one number, never a rebuild.

## Motions

Every motion has one driver, a number that runs from 0 to a full turn and repeats. That is why it loops without a jump.

| Motion | State | What it needs in the kit |
|---|---|---|
| Pedal | Ready, in Energy Lab | `rig` settings, `Rig.motions.pedal` |
| Walk | First draft, `kit-walk.json` | a clip with two limbs on `step` paths, half a cycle apart |
| Spin (windmill, gear, wheel) | Built, not yet used on its own | a move with `spin` |
| Swing (wave, pendulum, tail, wing) | Built, used for the walk's arms | a move with `swing` |
| Bob (breathing, floating) | Built, used in the walk | `bob` on the root |
| Crank a handle, turn a wheel by hand | Built, not yet used | a limb on a `circle` path |
| Run, hop, sit down, get on the bike | Not built | run and hop: new path numbers. Sit and get on: blended poses, new code |

## Writing a clip

A clip is data, so a new motion does not touch `rig.js`. The full list of settings is in the comment above `Rig.clip` in `v1/rig.js`. A windmill is this:

```json
"clips": { "turn": {
  "root": { "at": [0, 0] },
  "moves": [
    { "key": "tower", "part": "01-tower", "on": "root" },
    { "key": "blades", "part": "02-blades", "on": "tower:hub", "spin": 1 } ] } }
```

## Outfits

`Rig.dress(kit, {scale, recolor})` makes a copy in other colours and at the size it is shown. One set of parts gave Energy Lab three kinds of rider in four skin tones.

## Known weak spots

- **Shirt and upper arm** are still cut from the first picture. The outline is ragged close up, and the chest that the arm used to hide shows when he walks. A Playground shirt is the next part to make.
- **Hips when standing.** `13-hips` was drawn for sitting on a bike, so the walk shows a small notch at the front.
- **The joint finder** has been tried on one picture.
