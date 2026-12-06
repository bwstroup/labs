# shared/

Parts that more than one app uses, kept once. Apps link to them with `../shared/...`, which works on GitHub Pages and on a local server.

| Folder | What it is | Used by |
|---|---|---|
| `study/` | The study-app engine: shell (home, rung, module, card, about), card renderer, graph playground, slider models with their formulas, Pencil pad, and its stylesheet. | Matter and Motion, Code Lab |

More folders (design, core, vendor, kids, art) come later, one step at a time, following the shared architecture plan.

## Rules

- **One baton.** `shared/` has its own row in `BATON.md` ("Shared engine"). Only the holder edits anything in this folder.
- **Code owns engine code.** Chat drafts content, design values and art, and they come back as data files, not engine edits.
- **Two numbers.** The baton version (v1, v2, ...) counts hand-offs, like every other row. `VERSION` (1.0.0) is the engine release. Each app's changelog says which release it was tested with, and apps move to a new release one at a time.
- **Nothing private.** This repository is public. No family data goes in `shared/`.
- **Check before publishing.** A change here can break every app that uses it. Run the checks of every app in the "Used by" column.
