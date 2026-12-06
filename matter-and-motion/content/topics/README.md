# Topic cards

One JSON file per topic card. The file name is the card id (`m2-limits.json`). Other apps link to a card by its id.

Parts, in the order they appear on screen:

| Field | What it holds |
|---|---|
| `id`, `module`, `title` | Card id (module code, a dash, a short name), module code, title |
| `level` | One of `L1`, `L2`, `L3`. One level per concept. |
| `prereqs` | Soft-gate chips: `{id, label}`. They link, they never lock. |
| `interactive` | A shared tool set up by data: `{tool: "graph", model, caption, eqCaption, ...model settings}`. Models live in `shared/engine/v1/models.js`. |
| `idea` | Exactly two lines. |
| `mechanism` | `text` (short paragraphs), `equation` `{html, caption}`, `figure` (a still graph set up like `interactive`) shown beside the equation. |
| `try` | `q` (question) and `a` (answer lines, behind a reveal). |
| `mission` | `task` for the Pencil, and `solution` steps `{t: text}` or `{eq: {html, caption}}`, behind a reveal. |
| `threads` | Chips to related cards in other modules: `{id, label}`. An id whose card does not exist yet opens its module. |
| `reading` | One or two sources: `{cite, note, url?}`. |

Rules the checks enforce (`node tests/check.js`): Greek letters and maths symbols go only in equation `html`, never in running text or captions; every equation has a caption; no "taster".
