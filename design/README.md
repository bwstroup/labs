# Lab Design Sheet

The frame, not the painting. Every Lab is a different picture; this sheet is the mat, the label and the manners they share. Version 1, December 2, 2026. Draft for Bryan's review.

## Who it is for

Bryan's family apps, starting with the kids' Labs. Each Lab keeps its own world, crew, display typeface and two accent colors. This sheet fixes everything around them.

## Principles

1. **The subject is the star.** Bring out the best in the ingredients; never impose on them. If a detail draws attention to the app instead of the idea, remove it.
2. **Simple, effective, efficient.** No bells and whistles. One job per screen.
3. **No ambiguity.** Every control says what it does. Every state looks different from every other state.
4. **Quality you can feel.** Things align. Things click into place. Nothing wobbles.
5. **Serious most of the time.** Wit is a reward for looking closely, not a decoration.

## The frame: museum mat and label

Every screen is a hung picture.

- **Mat**: the `mat` color fills the page. Width `space-9` at the sides on iPad, 16px on a phone.
- **Paper**: the picture surface, `paper`, with a 1px `ink` line and a 6px inner bevel drawn in `line`. Square corners (`radius-frame`). Padding `space-6`.
- **Label plate**: bottom-left under the picture, `space-3` below it. `paper` fill, 1px `brass` edge, square. Line one in `plate-title`: the station name and number. Line two in `caption`, `ink-muted`: medium and Lab, museum style.
- One picture per screen. Nothing floats outside the mat except the top bar.

A Lab may recolor `mat` and `paper` to its own ground (sand for Time Lab, patina for Money Lab). The construction never changes.

## Color

Warm paper, dark ink, earth and metal. The family is **patina green, copper and dusk purple**. Brass and glow are for small metal details only.

- At most two accent hues on a screen, plus ink.
- No pure primaries and no red with blue or red with yellow pairings. They are loud.
- `copper` is for marks and large numerals. Use `copper-deep` for small text.
- Right and wrong are `good` and `not-yet`, each with its own shape. Wrong is never red.
- **Dusk theme**: the Parrish hour. A deep blue-teal ground with warm copper light. Use it for night episodes and home scenes at dusk. A single `glow` window or lamp is enough.

## Type

- **Reading**: Atkinson Hyperlegible everywhere. `body` is 18px; never smaller than `small` (16px) for anything a child reads.
- **Frame**: Zilla Slab for label plates and station numerals in every Lab.
- **Title**: each Lab chooses its own display face for `title`. Zilla Slab is the default until it does.
- Sentence case. No all-caps words longer than a label.

## Rewards: mosaic

The only shimmer in the system. Everything else is matte.

- A reward is a 3 by 3 tile of 7px squares with 1px gaps, in `brass`, `copper` and a lighter brass, with one `patina` tile at the center.
- The newest tile carries one `glow` square for a moment, then settles.
- Tiles collect in a row and state the count in words: "3 of 5 tiles earned".
- No confetti, fireworks or bouncing stars.

## Motion and sound

Low event density. One thing moves at a time.

- Slow and exact: 240 to 320ms, ease-out, no bounce or overshoot.
- For the three-year-old: slower still (400ms) and nothing that moves without a touch.
- The signature moment is an object clicking softly into place: a 2px settle and one quiet click.
- No looping animation while someone is reading. No sound without an action.

## Voice and humor

Plain and exact first. Then, where there is room, dry.

- **Deadpan understatement** and **absurd logic followed seriously**. A plate that reads "Glass, coins, self-control."
- **Clever wordplay**, never groaners. If it needs an exclamation mark, cut it.
- **Homophones and odd spellings** are welcome in Felix's Labs: cents, sense, scents.
- Humor lives in **names and titles** and in **hidden details**. It never sits on a control, and a wrong answer is never the joke.

## What each Lab decides for itself

World and setting, crew, display typeface, its ground colors and two accents from its own palette, illustration style. Danielle's art keeps her own hand and signature.

## Open items

- Culture Lab's airmail red and blue should be reworked under this sheet.
- Dusk values are a first pass and need a look on a real iPad at night.
- Buttons, the top bar and the level dial are not yet built as components.
