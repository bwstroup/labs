# Parts rig: changelog

Newest first. One line per change: date, who (Code or Chat), what changed.

- 2026-12-12 · Code · v2 (release 1.1.0). Disassembly practice: `tools/rig/disassemble.py` takes Bryan's whole-rider picture apart into 12 parts from a marker file, with fill-in for covered areas, round joint caps and a trued wheel; `render.js` and `roundtrip.py` check the parts back together against the source. Engine: cut-out art, variant kits that swap a part (`extends`), layer order per kit, spin measured from the picture's own pose. Assembly practice: three Playground frames tried on the rider (plain clay accepted, race and orange refused by the checker). `DESIGN.md` started.

- 2026-12-12 · Code · v1 (release 1.0.0). Shared module `v1/rig.js` (joint map, assembler, 2-bone IK, proportion checker, canvas player), the bike-and-rider kit, the cutout script and a preview. From the chat handoff of 2026-12-10. Cutout fixes: no floor left inside the wheel, smooth saddle edge, silver chainring, invented handlebar removed. Proportion fixes the checker asked for: thigh 210 → 230 and shin 200 → 215 (the leg locked straight at the bottom of the stroke), hip 15 units above the saddle instead of 22, torso lean 40° → 35° (the arms could not reach the bar). Playground frame used, with the rider posed onto its saddle and bar.
