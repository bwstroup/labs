# Parts rig: design notes

A working document for designing the engine with Bryan, as an exercise. Plain language first; the code is in `v1/rig.js` and `tools/rig/`.

## 1. The idea in one paragraph

A picture is taken apart into rigid parts. Each part keeps a pivot (where it joins its parent) and the positions of its other joints. A few driver numbers, such as the crank angle, say where everything goes; inverse kinematics (IK) works out the in-between joints, such as knees and elbows. The parts are redrawn in their new places many times a second. Checks catch parts that don't fit and poses a body can't make.

## 2. The pipeline

| Step | What happens | Tool |
|---|---|---|
| Markers | Joints placed on the picture by eye, like mocap dots; a shape and allowed colours for each part | `kits/<kit>/markers.json` |
| Disassemble | Pixels claimed by part, hidden ones dropped, covered gaps filled in, round joints added | `tools/rig/disassemble.py` |
| Cut out | Single-part pictures (Playground runs) made see-through; their joints measured or placed | `tools/rig/cutout.py` |
| Assemble | Each part placed at its parent's joint; variant kits swap a part | `Rig.loadKit` |
| Check | Joints match the map; limbs reach without locking; the round trip matches the source | `Rig.checkMotion`, `tools/rig/roundtrip.py` |
| Animate | One driver moves everything | `Rig.motions.pedal`, `Rig.player` |

## 3. What is parameterized (the bike-and-rider kit)

**Per part, per frame (what the screen needs):** position x, y and angle. 21 drawn pieces (12 parts, with the wheel and the far limbs drawn twice) × 3 = **63 numbers a frame**.

**What actually drives them:** **1 number**, the crank angle θ, plus the pace (how fast θ turns). Everything else follows:

- chainring and cranks turn with θ; wheels with θ × gear (1.6);
- pedals stay level; feet stay on the pedals;
- knees from 2-bone IK (hip to ankle), elbows from 2-bone IK (shoulder to the bar);
- the body bobs by sin(2θ), a few pixels.

**Fixed settings, set once per kit (about 30 numbers):** limb lengths (5), hip offset from the saddle (2), torso lean (1), ankle offset from the pedal (2), far-side offset and shade (3), gear and bob (2), which way elbows and knees bend (2), the source picture's crank angle (1), and the frame's joints (10).

**Markers placed by hand:** 14 joints × 2 = 28 numbers, plus the outline shapes.

## 4. The film comparison (performance capture)

Andy Serkis as Gollum and Lupita Nyong'o as Maz Kanata wore suits and face rigs with dots. Cameras follow the dots, typically a few dozen on the body and a hundred or more on the face. Software then solves a skeleton from them: a few dozen joints, each with three rotations. That comes to roughly 60 to 100 numbers per frame for the body, recorded around 120 times a second. A digital character's own rig then has many more controls than the suit had dots: face shapes, muscle bulges and cloth.

Our engine is the same idea, much smaller:

| Film | Ours |
|---|---|
| Dots on the suit | Markers on the picture (`markers.json`) |
| Solving the skeleton from the dots | Disassembly: joints and part shapes from the markers |
| Retargeting onto Gollum's body | Assembly: parts placed on the joint map, IK for knees and elbows |
| The performance (recorded numbers) | The driver: θ from the pace dial. Could be recorded numbers instead |

**Where the smoothness comes from.** The pedal motion is already smooth because θ changes a little every screen refresh; nothing is skipped. Most roughness is in the art, not the numbers. These are the parameters that would add polish, roughly in order of value:

1. **Lighting kept separate from shape.** Bryan's wheel looked odd because its shading turned with it. The fix is two layers: the wheel's shape and spokes turn, and a light-and-shadow layer stays still on top. The same goes for clay-style parts: the light should come from one fixed direction.
2. **Ease in pace changes.** Speed up and slow down over a quarter second instead of jumping.
3. **Secondary motion.** The head lags the body a little, with a small spring. One extra number per part.
4. **Contact.** Feet that never leave the pedals, hands that never leave the bar. This is done now.
5. **Depth swaps.** A part that passes behind another partway through the turn (layer order as a parameter).
6. **Motion blur on fast parts.** Spokes blur at Flat out.

## 5. Public engines that do this (for the Mac mini)

| Engine | What it is | Cost / licence |
|---|---|---|
| **Meta AnimatedDrawings** (GitHub: facebookresearch/AnimatedDrawings) | A research project that does almost exactly our pipeline for a child's drawing of a person: finds the figure, cuts it out, finds the joints, rigs it, and drives it with motion-capture clips. Runs in Python. | Open source (MIT) |
| **Rive** | Editor for bones, IK and state machines; small web players | Editor free tier; players open source |
| **Spine** | The standard 2D skeletal tool for games: bones, IK, mesh bending | Paid; players source-available |
| **Godot** | Full open-source game engine with 2D bones and IK | Open source (MIT) |
| **Blender** | 3D and 2D (Grease Pencil) rigging and animation | Open source (GPL) |
| **Live2D Cubism** | Bends one illustration in place, used for anime-style avatars | Free tier, paid pro |
| **Lottie** | Plays After Effects animations on the web | Open source player |
| **MediaPipe Pose** (Google) | Finds 33 body points in a video with no dots: markerless capture | Open source |

Why keep our own small engine anyway: no libraries to load on an iPad, it fits the apps' single-file style, and the parts of most interest here are ours: disassembling Playground pictures, the checker, and kits as data. AnimatedDrawings is the best one to study on the Mac mini. MediaPipe could record a real child pedaling and drive this rig.

## 6. Lessons from the first practice (2026-12-12)

- **Flat outline art takes apart well.** Colour plus bone shapes decide who owns each pixel. The parts the engine keeps from the picture came back within 0.3–4.5% of the source in the round trip.
- **Disassembly must invent what was hidden.** Wheels and chainrings can be filled by turning a visible copy; tubes by continuing their cross-section; limbs by spreading nearby colour. The far leg can't be recovered, so it is redrawn from the near leg.
- **Joints need round ends.** Straight cut edges open a gap when a knee bends past the drawn pose. Round caps and drawing the shin under the thigh fix it.
- **The artist's wheel was oval (304 × 315).** It was trued to a circle so it spins without a wobble. This trades a closer still for a better spin.
- **A checker pass isn't the same as looking right.** The clay frame passes, but its low saddle closes the knee to 47°. Next rule to add: a comfort range, not just a possible range.
- **Strict joints and loose joints.** Joints other parts hang on (axles, bottom bracket) must match within 3%. Joints the rider is posed onto (saddle, bar) may move further.

## 7. Open design questions

1. Which art style to aim for: flat with outlines (easy to take apart) or clay 3D (needs separate light layers)?
2. Where markers come from: placed by Claude by eye, tapped by Bryan on the iPad, or found automatically (pose detection)?
3. What drives the motion: a crank or walk cycle, hand-set key poses, or recorded movement from a video?
4. How far to go on hidden parts: redraw from the visible side, or ask Playground for each part separately?
