# shared/

Parts that more than one app uses, kept once. Apps link to them with `../shared/...`, which works on GitHub Pages and on a local server.

| Folder | What it is | Used by |
|---|---|---|
| `engine/` | The study-app engine, by version (`engine/v1/`): shell, card blocks, graph playground and slider models, Pencil pad with label-the-diagram, KaTeX equations, the Lab Design Sheet look. Its own `README.md`, `CHANGELOG.md` and `VERSION`. | Matter and Motion, Code Lab; Life Lab next |
| `concepts/` | The concept library: one file per concept (`ma/MA.CHG.01.json`), with its idea, an I-can line per level 0 to 5, practice numbers, common mix-ups and credits. `concepts/concepts.js` loads concepts and a learner for an app. The single source of truth for what is taught (SOP-012). | Vroom Garage, Orbit Lab (pilot) |
| `learners/` | One small file per learner: level per domain, interests, access needs. Public, so nothing private. | The concept loader |
| `content/index.json` | The address book: every study card's address (`app/module/card`) mapped to its file or an outside link. Built by `tools/build_index.py`. | The engine, for chips between apps |
| `vendor/` | Third-party code, copied in with its licence, never loaded from a CDN. `vendor/katex/` (MIT), `vendor/maplibre/` (BSD-3-Clause). | The engine (KaTeX), Atlas Lab (MapLibre) |
| `rig/` | The parts rig: rigid parts and a joint map, assembled and animated on a canvas (`rig/v1/rig.js`), with kits of parts (`rig/kits/bike-rider/`). Its own `README.md`, `CHANGELOG.md`, `VERSION` and baton row. | Energy Lab (Pedal Power riders) |
| `specks/` | The speck tool (particles): fire, snow, dust, shape changes, or an app's own rules, drawn by the graphics chip (`specks/v1/specks.js`), with presets as data and a preview page. Its own `README.md`, `PLAYBOOK.md`, `CHANGELOG.md`, `VERSION` and baton row. | Orbit Lab (Stardust, Big Bang, star endings); a copy in the Existence Model artifact |

More folders (core, kids, art) come later, one step at a time, following the shared architecture plan.

## Rules

- **One baton.** The engine has its own row in `BATON.md` ("Shared engine", folder `shared/engine`). It covers `shared/content/` and `shared/vendor/` too. Only the holder edits anything in this folder.
- **Code owns engine code.** Chat drafts content, design values and art, and they come back as data files, not engine edits.
- **Three numbers.** The baton version (v1, v2, ...) counts hand-offs, like every other row. The folder (`engine/v1/`) is the engine version an app names in its settings; a breaking change makes `engine/v2/`. `engine/VERSION` (1.2.0) is the release within it. Each app's changelog says which release it was tested with.
- **Nothing private.** This repository is public. No family data goes in `shared/`.
- **Check before publishing.** A change here can break every app that uses it. Run `python3 tools/check_content.py`, `node tools/check_numbers.js` and `node tools/device_test.js`; they cover every app on the engine.
