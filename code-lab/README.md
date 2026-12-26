# Code Lab

Bryan's study app for learning to code: Unit 00 "How computers work" (switches, gates, the adder, memory, a calculator, a tiny CPU, game loops and game-tree search), Unit 0 "Where things live" (files, folders, paths, the terminal, git and GitHub), then Unit 1 Python, then Unit 2 "Keeping data safe" (ciphers and keys, XOR and the one-time pad, hashes and passwords, Diffie-Hellman key agreement, keeping secrets out of git), then Unit 3 "The web" (HTML, CSS, JavaScript, content in JSON files, how the Labs apps load).

- `index.html` loads the shared card engine (`../shared/engine/v1/`) and this app's labs.
- `tools.js` holds the labs. Each is set up by data in a card: `sorter`, `tree`, `terminal`, `git`, `remote`, `pr`. All are pretend; none touches a real file.
- `hw.js` holds the Unit 00 labs: `gates`, `binary`, `adder`, `latch`, `calc`, `cpu`, `chase`, `ttt`, `noise`. Their logic is also exported for the checks.
- `content/app.json` lists units (rungs), modules and card order. `content/topics/` has one JSON file per card, in the shared card format plus the 1.1.0 parts (predict, practice, code boxes, lab goal and tasks).
- `py-worker.js` runs real Python (Pyodide, from jsDelivr) in a web worker for the `python` lab, so a stuck loop can be stopped.
- `tests/check.js` checks the path and git logic and every card. Run `node code-lab/tests/check.js`.
- `tests/check_python.py` runs every Python lab's starter, solution and checks, and every figure's output, in real Python. Run `python3 code-lab/tests/check_python.py`.
- `tests/check_web.js` runs every web lab's starter and solution in Chromium, through the same sealed frame the page uses. Run `node code-lab/tests/check_web.js`.

Card ids: `f0-...` Files and folders, `g0-...` Git and GitHub, `p1-...` First programs, `p2-...` the game, `t1-...` tools at work, `s1-...` data security and encryption, `w1-...` the web.
