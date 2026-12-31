# Life Lab B11 Evolutionary biology: build plan

Date: 2026-12-20. From: Claude Code. For: Bryan, and Chat to review. Built on: the Life Lab Stage 1 brief (Dec 4), which names B11 the second module; `life-lab-stage1-plan.md`; and Life Lab v2 as it is on main today.

## In one line

B11 can be built on the engine as it is. It is content only: twelve cards, one for each seed topic, with eight slider models and four figure cards. Nothing changes in the app until you approve this plan. Five decisions from you come first (section 6).

## 1. Where Life Lab stands

- **On main:** v2, code WGT-145. The baton is free.
- **Built so far:** twelve modules on four rungs, all starting at L1, with the 91 seed topics kept as data. B3 Cell biology has eight cards.
- **Checks:** all pass today: Life Lab's own tests 719 of 719, content, numbers, and the iPhone and iPad device test.
- **B11 now:** its title, starting level L1, target level L3 and 12 seed topics, with "Coming in a later stage".

## 2. The twelve cards

Each card opens on something to move or look at. Then come the idea in two lines, how it works with the equation boxed, Try it, a Pencil mission, threads and reading, as in B3.

| # | Card | Level | Opens on | Pencil mission | Numbers checked by script |
|---|---|---|---|---|---|
| 1 | Hardy-Weinberg | L1 | Slider: allele frequency p; bars for the three genotypes, p², 2pq, q² | 9 in 100 people show a recessive trait. Find how many carry it. | p = 0.7 gives 0.49, 0.42, 0.09; the three add to 1; 9% recessive gives 42% carriers |
| 2 | Selection and fixation | L2 | Slider: advantage s and starting frequency; the S-shaped climb of a better allele over generations | Sketch the climb and mark where it is fastest | With s = 1%, from 1% to 99% takes about 920 generations; a new helpful mutant survives with chance about 2s |
| 3 | Drift | L1 | Slider: population size; five chance-driven lines of one neutral allele, the same each time for one setting | Draw what drift does in a small and a large population | A neutral allele's chance of winning equals its frequency; a new mutation's chance is 1 in 2N |
| 4 | Hamilton's rule | L1 | Sliders: relatedness r, benefit B, cost C; a balance that tips when rB > C | Work out whether to help a sibling and a cousin | Sibling r = 1/2, cousin 1/8; "two brothers or eight cousins" balances one's own life |
| 5 | Evolutionarily stable strategy | L2 | Sliders: prize V and cost of a fight C; hawk-dove payoffs and the stable share of hawks | Find the stable share of hawks for V = 2, C = 10 | The stable share is V/C when V < C: 0.2; all hawks when V ≥ C |
| 6 | Fisher's sex ratio | L1 | Slider: share of males; the value of a son against a daughter | Explain why 1 to 1 is stable, in your own sketch | At 40% males, a son is worth 1.25 and a daughter 0.83 of the average; equal at 50% |
| 7 | Molecular clock | L1 | Sliders: mutation rate and time since two species split; percent difference | Date the human-chimp split from 1.2% difference | Difference = 2 × rate × time; 1.2% at 10⁻⁹ per site per year gives 6 million years |
| 8 | The coalescent | L3 | Slider: sample size n; a gene tree traced back to one ancestor | Draw a gene tree for four samples | Expected time to the common ancestor is 4N(1 − 1/n) generations: 2N for two samples, close to 4N for many |
| 9 | Counting trees | L2 | Slider: number of species; how many possible family trees | Draw all three trees for four species | Rooted trees: 3 for 3 species, 15 for 4, 34,459,425 for 10; unrooted for 4: 3 |
| 10 | The Red Queen | L1 | Figure: host and parasite types rising and falling in turn | Draw the chase as two waves | None (figure card) |
| 11 | The RNA world | L1 | Figure: RNA as both gene and enzyme, with the ribosome's RNA core | Label RNA's two jobs | None (figure card) |
| 12 | Convergent evolution | L1 | Figure: wings of a bird, a bat and an insect; the camera eyes of an octopus and a human | Label which parts match by descent and which by convergence | None (figure card) |

**Notes on the models**

- **Drift (card 3):** the chance part uses a fixed seed, so a setting always draws the same lines and the checks can test them. A "run" choice (1 to 5) gives other draws. This needs no engine change.
- **Hand-built figures:** every figure is a hand-built SVG drawn by `figures/make_figures.py`, as in B3. Every label mission gets a blank version and an answer figure.

**Threads (chips)**

- **Mutation:** to B2 mutation and repair ("coming").
- **Growth curves:** to B10 logistic growth ("coming"), the same S-curve as selection.
- **Probability:** to Math Lab, if it has a probability card (to check).
- **Scaling and kin:** to B7 Zoology ("coming").
- **The RNA world:** to B2 translation ("coming").
- **The cell cycle:** from B11's clock card to B3 cell cycle (live).

## 3. Sources for the numbers and facts

- **Population genetics:** Gillespie, *Population Genetics: A Concise Guide*, and Futuyma and Kirkpatrick, *Evolution*.
- **Hamilton:** Hamilton (1964), *Journal of Theoretical Biology*.
- **Hawk-dove:** Maynard Smith and Price (1973), *Nature*.
- **Tree counts:** Felsenstein, *Inferring Phylogenies*.
- **Human-chimp difference:** the Chimpanzee Sequencing Consortium (2005), *Nature*.
- **The ribosome is an RNA enzyme:** Nissen and others (2000), *Science*.
- **Checking:** papers are checked on PubMed. Book values are taken from open sources where I can reach them, and the cards say so (decision 5).

## 4. Checks before anything ships

1. **`node tools/check_numbers.js`:** every value in the table above, and every equation through KaTeX.
2. **`node life-lab/tests/check.js`:** extended for B11.
   - 12 cards, one for each seed topic.
   - Two-line ideas.
   - Every mission has an answer figure or a worked solution.
   - Every slider at both ends draws without a broken number.
   - The drift lines are the same on every run.
3. **`python3 tools/check_content.py`:** captions, credits, label positions and chips.
4. **`node tools/device_test.js life-lab`:**
   - Every card within three taps.
   - No screen taller than 1.5 screens.
   - 44px touch targets.
   - No page errors.
5. **Screenshots:** every card at iPhone and iPad size, which I look at before reporting.

## 5. Order of work

1. Take the baton, save a commit.
2. **Batch A, the population-genetics core:** cards 1 to 6. Run every check. Version v3.
3. **Batch B, history and trees:** cards 7 to 12. Run every check. Version v4.
4. After each batch: changelog line, `sync_versions.py`, baton free, report with the iPhone and iPad test list.

## 6. Decisions needed before building

1. **Life Lab's look.** On Dec 16 you chose patina and dusk purple, with Zilla Slab titles. Main's Life Lab has patina and copper, with Atkinson Hyperlegible titles, the same as Matter and Motion. CLAUDE.md says Labs must not look alike.
   - **Recommendation:** switch Life Lab to your Dec 16 choice. This is a small settings change, done as its own version.
   - **Other option:** keep it as it is.
2. **Batches.** Build in two batches of six (recommended), or all twelve at once?
3. **Levels.** Are the levels in the table right? B11's target is L3. Only the coalescent is L3; most cards start at L1.
4. **Drift seeds.** Are fixed seeds with a run choice (recommended) fine, or should each visit draw new lines?
5. **Fact check.** The Stage 1 cards were checked against Alberts. For B11, will Chat check the card texts against Futuyma or Gillespie? Or should I cite open sources and the PubMed papers only?

## 7. Test list Bryan will get (draft)

1. From home, reach any B11 card in three taps or fewer.
2. Hardy-Weinberg: set p to 0.7. The bars read 0.49, 0.42 and 0.09.
3. Drift: set the population to 10, then to 1000. Small populations lose or fix the allele quickly; large ones wander slowly.
4. Hamilton's rule: set r to 1/2 and B to twice C. The balance just tips.
5. Counting trees: set 10 species. The readout says 34,459,425 rooted trees.
6. On the iPad, the Convergent evolution label mission: place the labels, tap Check my labels, then open the answer figure.
7. On the iPhone, the same mission shows as text with "Best done on the iPad".
8. Read each card part by part; no screen should need a long scroll.
