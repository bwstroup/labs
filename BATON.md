# Baton

One row per app. Only the holder edits that app. **free** means nobody is editing it.

- **Taking the baton:** set Holder to `Code` or `Chat` and Date to today, then commit (Chat: ask Bryan to pass the change to Code, or note it in the hand-off).
- **Handing it back:** bump Version by one, set Date to the day of the change, set Holder to `free`.
- **Version** is the number shown on the grown-ups screen. If two copies disagree, the higher version is newer. If they have the same version but different content, someone forgot to bump: merge, never overwrite.

Code copies Version and Date into each app with `python3 tools/sync_versions.py`. That script also rebuilds the launchers, whose Grown-ups sheet lists every app's version.

| App | Folder | Holder | Version | Date |
|---|---|---|---|---|
| Front page | `/` (top level) | free | v1 | 2026-12-02 |
| Word Lab | `word-lab` | free | v2 | 2026-12-02 |
| Build Lab | `build-lab` | free | v1 | 2026-11-08 |
| Orbit Lab | `orbit-lab` | free | v12 | 2026-11-20 |
| Logic Lab | `logic-lab` | free | v1 | 2026-10-31 |
| Gizmo Lab | `gizmo-lab` | free | v5 | 2026-11-04 |
| Culture Lab | `culture-lab` | free | v1 | 2026-11-04 |
| History Lab | `history-lab` | free | v1 | 2026-11-04 |
| Data Lab | `data-lab` | free | v1 | 2026-11-04 |
| Time Lab | `time-lab` | free | v1 | 2026-11-24 |
| Wild Lab | `wild-lab` | free | v11 | 2026-11-18 |
| Science Lab | `science-exploration` | free | v1 | 2026-11-18 |
| Body Lab | `body-lab` | free | v14 | 2026-11-15 |
| Chess Lab | `chess-lab` | free | v1 | 2026-11-04 |
| Energy Lab | `energy-lab` | free | v1 | 2026-11-23 |
| Behavior Lab | `behavior-lab` | free | v1 | 2026-11-23 |
| Money Lab | `money-lab` | free | v1 | 2026-11-26 |
| Vroom Garage | `vroom-garage` | free | v1 | 2026-11-04 |
| Dino World | `dino-world` | free | v5 | 2026-11-07 |
| Observatory | `everetts-observatory` | free | v1 | 2026-11-01 |
| Vehicle Lot | `vehicle-lot` | free | v1 | 2026-11-21 |
| Alphabet Zoo | `alphabet-zoo` | free | v2 | 2026-12-09 |
| Launchers | `launcher` | free | v4 | 2026-12-08 |
| Matter and Motion | `matter-and-motion` | free | v8 | 2026-12-10 |
| Shared engine | `shared/engine` | free | v5 | 2026-12-08 |
| Sound Atlas | `sound-atlas` | free | v5 | 2026-12-09 |
| Code Lab | `code-lab` | free | v6 | 2026-12-10 |
| Relationships Lab | `relationships-lab` | free | v3 | 2026-12-10 |
| Engineering Lab | `engineering-lab` | free | v3 | 2026-12-10 |
| Parts rig (animator) | `shared/rig` | Code | v0 | 2026-12-12 |

## Where the starting versions came from (December 2, 2026)

These numbers start the stamps; they do not reset any work.

- Orbit Lab v12, Gizmo Lab v5, Dino World v5: the last numbered batch in the history.
- Wild Lab v11, Body Lab v14: the artifact version that was imported.
- Every other app: v1. If Chat has a higher artifact number for one of these, use Chat's number on the next hand-off.
- Launchers v2: this change added the version list to their Grown-ups sheet.
- Word Lab v2, Launchers v3, Front page v1 (later that day): Word Lab moved from the top of the site into `word-lab/`, and a front page with Felix and Everett buttons took its place.

## Design sheet

- `design/tokens.json`: Lab Design Sheet version 1, received from Chat on 2026-12-03 (with its `README.md`). Chat holds the master; replace both files when Chat sends a newer version.
- First Lab to get the new look: **Money Lab** (Bryan's choice, 2026-12-03). Not started yet; Money Lab's baton is still free.
