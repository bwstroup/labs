# Code Lab

Bryan's study app for learning to code: Unit 0 "Where things live" (files, folders, paths, the terminal, git and GitHub), then Unit 1 Python.

- `index.html` loads the shared card engine (`../shared/study/`) and this app's labs.
- `tools.js` holds the labs. Each is set up by data in a card: `sorter`, `tree`, `terminal`, `git`, `remote`, `pr`. All are pretend; none touches a real file.
- `content/app.json` lists units (rungs), modules and card order. `content/topics/` has one JSON file per card, in the shared card format plus the 1.1.0 parts (predict, practice, code boxes, lab goal and tasks).
- `tests/check.js` checks the path and git logic and every card. Run `node code-lab/tests/check.js`.

Card ids: `f0-...` Files and folders, `g0-...` Git and GitHub. Coming: P1, P2, T1, S1.
