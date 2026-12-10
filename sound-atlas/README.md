# Sound Atlas

Grown-up study app: seven languages compared one idea at a time, with English as the control. Open it at https://bwstroup.github.io/labs/sound-atlas/

| Path | What it is |
|---|---|
| `index.html` | The page shell and version stamp |
| `app.js`, `app.css` | The app code and look. They draw the content; they hold none of it |
| `store.js` | Saves: one versioned record with a migration step (shaped for the planned `shared/core/store.js`) |
| `content/` | Languages, families, the comparison table, sounds and drills, Unit 1, scripts |
| `unit-13.js` | Unit 13, Building a language: the level ladder, primes, speller and Morse player. Content in `content/unit-13.json` |
| `credits.json` | Every credit line, shown on each page and in About |
| `modules/<id>/` | Add-ons with their own tab and data. Listed in `content/app.json` under `modules`; remove a name there to switch one off |
| `tests/check.js` | `node sound-atlas/tests/check.js` from the repository root |

## Modules

- `shorthand`: the token-saving command language for talking with Claude (v0.1). Its words live in `modules/shorthand/shorthand.json`; every command has an id like `sound-atlas/shorthand/fix` and an empty `glyph` slot for the later alphabet.
- `toki-pona`: Sonja Lang's Toki Pona, all 137 essential words and the full grammar, with a reader, dictionary and quiz. Data in `modules/toki-pona/toki-pona.json`.
