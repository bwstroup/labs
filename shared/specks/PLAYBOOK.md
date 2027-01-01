# Playbook: a new speck effect

1. **Say what it is in one line.** Where do specks start, which way do they go, how long do they last, how do they end? ("Rain: starts along the top, falls fast and straight, gone at the bottom.")
2. **Copy the nearest preset** in `presets.js` and rename it. Falls: snow. Rises: fire. Hangs in the air: dust.
3. **Set the path first**, with one plain color: `from`, `go`, `life`. Open `preview.html`; the new preset has a button already.
4. **Then the look:** `size`, `fade`, `colors`, `glow`. Colors come from `design/tokens.json`.
5. **Add a second layer only if one can't do it** (fire has three: outer flame, pale heart, sparks).
6. **Look at it still.** Press Hold still. Children with reduced motion see exactly that one picture.
7. **Run** `node tools/specks/check.js`. Then the release number (`VERSION` and `Specks.VERSION`), `CHANGELOG.md`, and the baton.

If it needs specks that bump into things, pile up or steer around each other, a preset can't do it: nothing is remembered between frames. Use `Specks.live` and work out the places in the app.

## Every setting of a layer

The picture is 2 tall with 0,0 in the middle, so the top is 1 and the bottom is -1.

| Setting | Means | Example |
|---|---|---|
| `count` | how many specks, up to 20,000 | `420` |
| `life` | shortest and longest life, seconds | `[11, 18]` |
| `from` | start: middle x, middle y, half width, half height | `[0, 1.05, 1.08, 0]` |
| `wide` | `true`: sideways start stretches with the picture | `true` |
| `bell` | `true`: more start near the middle than at the edges | `true` |
| `go` | how far in one life: sideways, up, then random extra for each | `[.1, -2.1, .12, 0]` |
| `peak` | 0 to 1: how much lower the outside ones go (a flame's point) | `.75` |
| `pinch` | 0 to 1: how much they draw in to the middle | `.7` |
| `sway` | how far from side to side, and how many times a second | `[.035, .16]` |
| `swayGrows` | `true`: no sway at the start, full at the end | `true` |
| `size` | width at the start and the end, pixels on a picture 560 tall | `[84, 12]` |
| `variety` | 0 to 1: how different the sizes are | `.4` |
| `fade` | share of its life spent appearing, and disappearing | `[.25, .75]` |
| `colors` | 1 to 4 colors, from the start of life to the end | `['#F4A259', '#8A4B2E']` |
| `each` | `true`: every speck keeps one color from that range | `true` |
| `glow` | 0 to 1: how solid. Many big specks need very little | `.05` |
| `light` | 0 solid, 1 adds up like light where specks overlap | `.75` |
| `soft` | 0 hard edge, 1 soft | `.6` |
| `twinkle` | 0 to 1: how much it dims and brightens | `.5` |

## Learned so far

- Fire turned into a white block at `glow: .085` with 1,400 specks: overlapping light adds up. Big, faint and fewer looks better than small, bright and many.
- Snow needs two layers, small and dim behind, large and bright in front, or it looks flat.
- Snow and dust are made for a dark ground. On light paper they hardly show.
