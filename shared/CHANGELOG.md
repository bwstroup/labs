# Shared engine: changelog

Parts every app can use. Newest first. The release number in `VERSION` goes up with each change here; each app notes in its own changelog which release it was tested with.

- 2026-12-05 · Code · 1.1.0: optional card parts, so older cards render exactly as before: Predict (a guess before the lab), a lab goal line, app tools registered in window.MMTools (any interactive or figure tool besides the graph), captioned code boxes in place of an equation, Practice (fresh questions until three right in a row, saved as mastered), custom Try and mission headings, and missions without the Pencil pad. Phone layout keeps long words inside the column for Code Lab. Code Lab v1 uses it. Checks: node matter-and-motion/tests/check.js (554 passed), node code-lab/tests/check.js; Matter and Motion opened in Chromium at iPhone and iPad size, all 7 cards draw with no errors.
- 2026-12-05 · Code · 1.0.0: study-app engine moved here from `matter-and-motion/engine/` with no code changes (engine.js, graph.js, models.js, pad.js, engine.css). Matter and Motion v2 uses it. Checks: node matter-and-motion/tests/check.js.
