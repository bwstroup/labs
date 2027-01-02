# Baton

One row per app. Only the holder edits that app. **Code** is the app's permanent number (WGT series, issued by the Systems Binder, SOP-012); it never changes or gets reused, even when apps merge. `—` means the row is part of the site, not an app. **free** means nobody is editing it.

- **Taking the baton:** set Holder to `Code` or `Chat` and Date to today, then commit (Chat: ask Bryan to pass the change to Code, or note it in the hand-off).
- **Handing it back:** bump Version by one, set Date to the day of the change, set Holder to `free`.
- **Version** is the number shown on the grown-ups screen. If two copies disagree, the higher version is newer. If they have the same version but different content, someone forgot to bump: merge, never overwrite.
- **`chess-lab-share`** is a copy of Chess Lab for sharing by link. `tools/share_copies.py` makes it. Never edit it: change Chess Lab, and the copy follows when `sync_versions.py` runs.

Code copies Version and Date into each app with `python3 tools/sync_versions.py`. That script also rebuilds the launchers, whose Grown-ups sheet lists every app's version.

| App | Code | Folder | Holder | Version | Date |
|---|---|---|---|---|---|
| Front page | — | `/` (top level) | free | v1 | 2026-12-02 |
| Word Lab | WGT-124 | `word-lab` | free | v2 | 2026-12-02 |
| Build Lab | WGT-118 | `build-lab` | free | v1 | 2026-11-08 |
| Orbit Lab | WGT-109 | `orbit-lab` | free | v30 | 2027-01-02 |
| Logic Lab | WGT-125 | `logic-lab` | free | v1 | 2026-10-31 |
| Gizmo Lab | WGT-117 | `gizmo-lab` | free | v5 | 2026-11-04 |
| Culture Lab | WGT-122 | `culture-lab` | free | v2 | 2026-12-24 |
| History Lab | WGT-121 | `history-lab` | free | v9 | 2026-12-25 |
| Data Lab | WGT-110 | `data-lab` | free | v2 | 2026-12-17 |
| Time Lab | WGT-111 | `time-lab` | free | v4 | 2026-12-27 |
| Wild Lab | WGT-119 | `wild-lab` | free | v12 | 2026-12-27 |
| Science Lab | WGT-114 | `science-exploration` | free | v1 | 2026-11-18 |
| Body Lab | WGT-120 | `body-lab` | free | v14 | 2026-11-15 |
| Chess Lab | WGT-126 | `chess-lab` | free | v6 | 2026-12-27 |
| Energy Lab | WGT-115 | `energy-lab` | free | v2 | 2026-12-31 |
| Earth Lab | WGT-116 | `earth-lab` | free | v9 | 2026-12-31 |
| Behavior Lab | WGT-123 | `behavior-lab` | free | v1 | 2026-11-23 |
| Money Lab | WGT-112 | `money-lab` | free | v3 | 2026-12-27 |
| Vroom Garage | WGT-103 | `vroom-garage` | free | v6 | 2027-01-01 |
| Dino World | WGT-104 | `dino-world` | free | v6 | 2026-12-12 |
| Observatory forward page | WGT-102 | `everetts-observatory` | free | v2 | 2026-12-12 |
| Vehicle Lot forward page | WGT-105 | `vehicle-lot` | free | v2 | 2026-12-12 |
| Letter Lookout | WGT-101 | `alphabet-zoo` | free | v5 | 2026-12-20 |
| Launchers | — | `launcher` | free | v10 | 2026-12-31 |
| Matter and Motion | WGT-128 | `matter-and-motion` | free | v15 | 2027-01-01 |
| Shared engine | ENG-01 | `shared/engine` | free | v7 | 2026-12-30 |
| Sound Atlas | WGT-135 | `sound-atlas` | free | v5 | 2026-12-09 |
| Code Lab | WGT-129 | `code-lab` | free | v9 | 2026-12-30 |
| Relationships Lab | WGT-108 | `relationships-lab` | free | v5 | 2026-12-20 |
| Wellness Lab | WGT-107 | `wellness-lab` | free | v7 | 2026-12-20 |
| Engineering Lab | WGT-127 | `engineering-lab` | free | v3 | 2026-12-10 |
| Life Lab | WGT-145 | `life-lab` | free | v5 | 2026-12-28 |
| Pattern Lab | WGT-146 | `pattern-lab` | free | v2 | 2026-12-20 |
| Card Room | WGT-147 | `card-room` | free | v15 | 2026-12-31 |
| Atlas Lab | WGT-148 | `atlas-lab` | free | v2 | 2027-01-01 |
| Setup | WGT-149 | `setup` | free | v2 | 2026-12-30 |
| Systems Lab | WGT-150 | `systems-lab` | free | v2 | 2027-01-01 |
| Parts rig (animator) | — | `shared/rig` | free | v9 | 2026-12-31 |
| Specks (particles) | — | `shared/specks` | free | v1 | 2027-01-01 |

## Where the starting versions came from (December 2, 2026)

These numbers start the stamps; they do not reset any work.

- Orbit Lab v12, Gizmo Lab v5, Dino World v5: the last numbered batch in the history.
- Wild Lab v11, Body Lab v14: the artifact version that was imported.
- Every other app: v1. If Chat has a higher artifact number for one of these, use Chat's number on the next hand-off.
- Launchers v2: this change added the version list to their Grown-ups sheet.
- Word Lab v2, Launchers v3, Front page v1 (later that day): Word Lab moved from the top of the site into `word-lab/`, and a front page with Felix and Everett buttons took its place.

## Design sheet

- `design/tokens.json`: Lab Design Sheet version 1, received from Chat on 2026-12-03 (with its `README.md`). Chat holds the master; replace both files when Chat sends a newer version.
- First Lab to get the new look: **Money Lab** (Bryan's choice, 2026-12-03). Done in Money Lab v3 (2026-12-27): frame, label plates, 8px controls, mosaic counter, quieter motion, no text under 16px. Day only; Dusk not yet.
