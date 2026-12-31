# Life Lab Stage 1: build plan

Date: 2026-12-16. From: Claude Code. For: Bryan, and Chat to review. Built on: the Life Lab Stage 1 brief (Dec 4), the shared engine plan (Dec 6, step 4), and the engine as it is today (release 1.4.0).

## In one line

Life Lab is ready to build. The shared engine already has every part it needs, so Stage 1 is content only: the app shell, the 12 modules as data, and eight B3 Cell biology cards with hand-built figures and checked numbers. Five decisions from you come first (section 6).

## 1. The engine today, matched to what Life Lab needs

| Life Lab needs (brief) | Engine part (release) | Status |
|---|---|---|
| 4 rungs, 12 modules, any card in three taps | Home, rung tabs, module, card; three-tap device test (1.2.0) | Ready |
| One card per screen, no long scrolling | `"layout": "steps"`, model pinned left on iPad (1.2.0) | Ready; Matter and Motion v9 uses it |
| Figure or model first | Block order in settings | Ready |
| Equations boxed and captioned | KaTeX boxes with captions (1.2.0) | Ready |
| Try-it behind a reveal | `try` | Ready |
| "Draw the pathway or label the diagram, then check" | Pencil pad with label-the-diagram and answer figure (1.2.0) | Ready; Life Lab is its first real user |
| iPhone: mission as text, "best done on the iPad" | Built into the mission block | Ready |
| Slider: radius 1 to 100 µm, choice of molecule | Slider models that draw their own picture, log slider, choice buttons (1.2.0) | Ready |
| Hand-built SVG cell and organelles, following Day and Dusk | Inline SVG figures (1.2.0) | Ready |
| Credit lines and a credits list | Picture credits, About screen credits (1.2.0) | Ready |
| "Education, not medical advice" on B8 and B9 | Module `notice` (1.2.0) | Ready |
| Soft gates, threads live or "coming" | Chips with addresses, "coming" chips (1.2.0) | Ready |
| Link-outs to the Science Ladder | `outside` links in the address book | Waiting: the Science Ladder is not in the repo yet (plan step 5) |
| Back after following a chip | `"backButton": true` (1.3.0) | Ready |
| Phones get the new files after an update | Version-stamped scripts (1.4.0) | Ready |

No engine change is planned. If one turns up, it goes through the "Shared engine" baton, never a copy.

## 2. What gets built

```
life-lab/
  index.html          engine page, like Matter and Motion's
  settings.json       engine v1, steps layout, accents, title font, block order, backButton, models.js, credits
  view.json           register entry: code, learner, domains, concepts (see decision 4)
  CHANGELOG.md
  content/app.json    4 rungs, 12 modules, starting levels, notices, the 91 seed topics as data
  content/topics/     the eight B3 cards, one JSON file each
  models.js           Life Lab's own slider models, each with known-value checks
  figures/            hand-built SVGs: blank and answer versions for every label mission
  credits.json
  tests/check.js      Life Lab's own rules (below)
```

Plus a `BATON.md` row (Life Lab, `life-lab`, Code, v1), the address book rebuilt, and the launcher and register updated by `sync_versions.py`.

**Modules.**
- **Rungs:** 1 Chemistry of life (B1, B2), 2 The cell (B3, B4), 3 Organisms (B5 to B9), 4 Populations (B10 to B12).
- **Levels:** every module starts at L1. B3 has eight cards; the other eleven show "Coming in a later stage".
- **Notices:** B8 and B9 carry the notice "Education, not medical advice".
- **Topic lists:** each module's seed topics sit in `app.json` as data for later stages. They are not shown yet.

## 3. The eight B3 cards

All are tagged L1 unless a concept needs L2. Each opens on something to look at or move. The block order is model or figure, idea (two lines), how it works (boxed equations), try it, Pencil mission, threads, reading.

| # | Card | Opens on | Pencil mission (iPad) | Numbers checked by script |
|---|---|---|---|---|
| 1 | Membranes and transport | Slider model: concentration on each side of a membrane; choose diffusion, channel or pump; net flow arrow and rate | Label a membrane: bilayer, channel, carrier, pump, ATP | Fick's law: flow direction and size for a set gradient; zero flow at equal concentrations |
| 2 | Cytoskeleton | Figure: actin, microtubule, intermediate filament, side by side at scale | Label the three filaments and their widths | Widths in the figure (about 7, 10 and 25 nm) against the text |
| 3 | Organelles | Hand-built animal cell | Label the cell: nucleus, nucleolus, rough and smooth ER, Golgi, mitochondrion, lysosome, ribosomes, membrane | None (figure card) |
| 4 | Cell cycle | Slider model: a 24-hour clock through G1, S, G2 and M, with DNA content going from 2n to 4n | Draw the cycle as a circle with the checkpoints | Phase lengths add to 24 h; DNA doubles only during S |
| 5 | Signaling | Slider model: a cascade where each step activates N more; output = N to the power of the number of steps | Draw a receptor-to-gene pathway from memory | For example, 3 steps at 10 each gives 1,000 |
| 6 | Apoptosis | Figure: apoptosis beside necrosis, stage by stage | Put the stages in order and label them | None (figure card) |
| 7 | Diffusion and cell size | The brief's slider model: radius 1 to 100 µm (log scale), molecule choice; sphere drawn to scale; SA:V = 3/r; time t ≈ r²/2D | Sketch time against radius and say why cells stay small | **r = 10 µm gives SA:V = 0.3 per µm; with D = 1000 µm²/s the time is 0.05 s.** The caption says this is the one-dimensional estimate (r²/2D); the three-dimensional one is r²/6D, about 0.017 s |
| 8 | Motor proteins | Slider model: kinesin walking along a microtubule, 8 nm per step; ATP supply sets the speed | Draw kinesin's hand-over-hand step | 100 steps of 8 nm is 0.8 µm; typical speed about 0.8 µm/s |

**Threads (chips).**
- **Diffusion:** to B7 and B10. These show as "coming".
- **Entropy and energy:** to B1 and B10 ("coming"), and to Matter and Motion's P2 entropy card, which is live today.
- **Feedback:** to B8 homeostasis ("coming").
- **Scaling laws:** to B7 Kleiber ("coming").

**Every number and fact gets a source.**
- **Molecule diffusion values:** each D (oxygen, glucose, a small protein) gets a cited source. I'll use open references such as BioNumbers and PubMed.
- **Cell facts:** these should be checked against Alberts, *Molecular Biology of the Cell*. I don't have the book, so that check needs Chat or you (decision 5).
- **Outside figures:** Stage 1 uses none; all figures are hand-built. If one is ever used, it gets its author, licence and credit line.

## 4. Checks before anything ships

1. `node tools/check_numbers.js`: every Life Lab model's known values, including the brief's 0.3 per µm and 0.05 s. Every equation goes through KaTeX.
2. `python3 tools/check_content.py`: captions, credits, label positions inside the figure, chips, the address book, and no "taster".
3. `node life-lab/tests/check.js`, Life Lab's own rules:
   - 12 modules on 4 rungs, every one starting at L1
   - notices on B8 and B9
   - 91 seed topics
   - two-line ideas
   - every mission has an answer figure
   - no Greek or maths symbols in running text
4. `node tools/device_test.js life-lab` at iPhone and iPad sizes:
   - every card within three taps
   - no screen taller than 1.5 screens
   - 44px touch targets
   - no page errors
5. Screenshots of every card at iPhone and iPad size, which I look at myself before reporting.

## 5. Order of work

1. Take the baton: add the Life Lab row to `BATON.md`, save a commit.
2. Shell: `index.html`, `settings.json`, `app.json` with all 12 modules, and `view.json`. Run the checks with zero cards.
3. Card 7 (Diffusion and cell size) first, because the brief's number check lives there. It proves the slider, the log scale and the molecule choice.
4. Card 3 (Organelles) next, because it proves the hand-built cell and label-the-diagram.
5. The other six cards.
6. Every check, then screenshots, then fixes.
7. Version v1, changelog, `sync_versions.py`, baton free. Report to you: what changed, what was checked, what wasn't, and the iPhone and iPad test list.

## 6. Decisions needed before building

1. **Accent colours.**
   - The brief says to use Matter and Motion's choice (patina and copper).
   - CLAUDE.md says each Lab keeps its own two accents and the Labs must not look alike.
   - My recommendation: **patina and dusk purple**, so Life Lab is told apart at a glance and still stays in the family.
   - Other options: copper and dusk purple, or the same as Matter and Motion.
2. **Title font.** The design sheet's default is Zilla Slab. Matter and Motion uses Atkinson Hyperlegible. Life Lab can keep Zilla Slab or name its own face.
3. **Register code.** Every app now has a WGT code from the Systems Binder (Matter and Motion is WGT-128). Life Lab needs one. Please give me its code.
4. **Concept tags.** The concept library (SOP-012) has only one life-science concept, for the three-year-old. Should Stage 1 add cell-biology concept records, such as an `LS.CEL` set, and set your life-science level (your learner file has only MA 5 today)? Or should Life Lab's `view.json` list no concepts for now? I recommend no concepts for now, with Chat drafting the LS records later.
5. **Fact check.** Will Chat check the card texts against Alberts on the published site? Or should I cite open sources only and mark the cards "checked against open sources"?

**Still open from earlier steps, not blocking Stage 1:**
- **Science Ladder link-outs:** these need the Science Ladder in the repo (step 5) or its link. Until then, the psychology and action-potential chips show as "coming".
- **Second module, B11 Evolutionary biology:** planned for Stage 2.

## 7. Test list Bryan will get (draft)

1. From home, reach any B3 card in three taps or fewer.
2. Read a whole card part by part; no screen should need a long scroll.
3. On Diffusion and cell size:
   - drag the radius to 10 µm and pick the molecule with D = 1000. The readout says SA:V 0.30 per µm and 0.05 s
   - drag to 100 µm and watch the time grow a hundredfold.
4. On the iPad, Organelles mission: drag the labels onto the cell, tap Check my labels, then open the answer figure. Rest your palm and draw with the Pencil.
5. On the iPhone, the same mission shows as text with "Best done on the iPad".
6. Open B8 and B9: the notice "Education, not medical advice" shows. Open any other module: "Coming in a later stage".
7. Tap the entropy thread chip; it opens Matter and Motion's entropy card. Tap Back to return.
8. Switch to Dusk on the About screen; the cell figures change colour with it.
