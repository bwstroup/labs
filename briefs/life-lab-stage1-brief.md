# Life Lab: Stage 1 brief for Claude Code

Date: 2026-12-04. From: Claude chat. For: Claude Code, working in `github.com/bwstroup/labs`.

(Saved here by Code on 2026-12-16, as Bryan pasted it, so the brief lives in the repository. Decisions made since, on 2026-12-16: accents patina and dusk purple, title font Zilla Slab, no WGT code yet, no concept tags yet. See `life-lab-stage1-plan.md`.)

Life Lab is a new grown-up study app for Bryan: biology from molecules to populations. Stage 0 (planning) is done and recorded below. This brief is Stage 1: the shell on the shared engine, content as data, and one pilot module (Cell biology).

Read `CLAUDE.md` and `BATON.md` first. Add a `BATON.md` row for Life Lab (`life-lab`), take the baton as Code, and start at v1.

## Order of work

Life Lab reuses the shared engine (shell plus card format) defined in `claude/matter-and-motion-stage1-brief.md`. As of today the repo has no `matter-and-motion/` folder, so that engine does not exist yet.

1. If the Matter and Motion engine is built, use it as is. Do not fork it.
2. If it is not built, build Matter and Motion Stage 1 first, then this. If Bryan asks for Life Lab first, build the engine to the Matter and Motion brief's spec, keeping app content out of it, so both apps use the same engine.

## Who it is for

Bryan has a master's in organic chemistry and biochemical/molecular nutrition and graduate physics. He chose to start every domain at L1, including biochemistry, so the cards must be complete at L1 and not assume graduate knowledge. He learns by seeing things: a figure or model before text. Long scrolling pages were hard for him in the Science Ladder. He uses an iPhone and a large iPad with Apple Pencil.

## Stage 0 decisions (recorded)

| Decision | Choice |
|---|---|
| Name | Life Lab |
| Folder | `life-lab/` in the labs repo |
| Builder | Code. Chat plans, designs and reviews only, through the baton |
| Overlap with the Science Ladder | Option A: one content file per topic, homed here. The Science Ladder links to Life Lab's topic files rather than keeping its own copies |
| Psychology and sociology | Not in Life Lab. They stay in the Science Ladder only. Threads to them are chips that link out |
| Domains | 12 (the original 14 minus psychology and sociology). No new domains added |
| Topics | All seed topics kept: 91 across the 12 domains |
| Starting level | L1 in every domain |
| Pilot | Cell biology. Second module: Evolutionary biology |
| Engine | Shared with Matter and Motion and the standalone math app |
| Gates | Soft: chips that link to prerequisite cards, never a lock |
| Levels | L1 orientation, L2 mechanics, L3 rigor and frontier. One level tag per concept |
| Medical content | Human anatomy and physiology, and immunology, carry the label "Education, not medical advice" |

## App shape

Four rungs, twelve modules. Every module opens from any rung. Any card must be reachable in three taps.

| Rung | Modules | Target level |
|---|---|---|
| 1. Chemistry of life | B1 Biochemistry; B2 Genetics and molecular biology | L3, L3 |
| 2. The cell | B3 Cell biology; B4 Developmental biology | L2, L2 |
| 3. Organisms | B5 Microbiology (with viruses); B6 Botany; B7 Zoology; B8 Human anatomy and physiology; B9 Immunology | L2 each |
| 4. Populations | B10 Ecology; B11 Evolutionary biology; B12 Methods and measurement | L2, L3, L2 |

In Stage 1 only B3 has content. Every other module shows its title, its starting level (L1) and "Coming in a later stage".

### Topic list (all kept)

- **B1 Biochemistry:** Michaelis-Menten; inhibition; allostery and Hill; ATP; electron transport; protein folding; metabolic control; nutrition energetics
- **B2 Genetics and molecular biology:** genetic code; replication fidelity; transcription control; translation; mutation and repair; epigenetics; CRISPR basics; Mendel to linkage
- **B3 Cell biology:** membranes and transport; cytoskeleton; organelles; cell cycle; signaling; apoptosis; diffusion and cell size; motor proteins
- **B4 Developmental biology:** gastrulation; morphogen gradients; Turing patterns; Hox genes; stem cells; regeneration
- **B5 Microbiology:** bacterial growth curve; cell wall and Gram stain; antibiotics and resistance; biofilms; viruses and replication; the microbiome; archaea
- **B6 Botany:** photosynthesis (light and Calvin); stomata and water transport; phyllotaxis; plant hormones; seeds and germination; mycorrhizae; plant defense
- **B7 Zoology:** body plans; Kleiber's law and allometry; locomotion; sensory systems; metamorphosis; migration; the major phyla in one tour
- **B8 Human anatomy and physiology:** heart and circulation; lungs and gas exchange; kidney and nephron; digestion; endocrine control; muscle contraction; bone; homeostasis loops
- **B9 Immunology:** innate vs adaptive; antibodies; clonal selection; MHC and T cells; vaccines; inflammation; autoimmunity (concept level)
- **B10 Ecology:** logistic growth; predator-prey cycles; niches; food webs; succession; island biogeography; nutrient cycles
- **B11 Evolutionary biology:** Hardy-Weinberg; selection and fixation; drift; Hamilton's rule; ESS; Fisher's sex ratio; molecular clock; coalescent; counting trees; Red Queen; RNA world; convergent evolution
- **B12 Methods and measurement:** microscopy; PCR and sequencing; controls and bias; experimental design; reading a paper; error bars and p-values

The action potential card (from psychology) stays in the Science Ladder; B8 links to it.

## Card format

Use the engine's card order: interactive or figure first, then the idea in two lines, mechanism (equations boxed and captioned), try-it with the answer behind a reveal, Apple Pencil mission, threads, reading. For biology, the mission is "draw the pathway or label the diagram from memory, then check" against a revealed answer figure. On iPhone, show the mission as text and say it is best done on the iPad. One card per screen; move between cards by tapping.

## Look and feel

Same rules as Matter and Motion: museum mat and label frame, Paper theme with Slate dark mode, Atkinson Hyperlegible only, body at least 16px, no dashed borders, every equation in its own captioned box, quiet motion, mosaic shimmer for rewards only, humor only in names and hidden details. Bryan's colors are orange, green and purple; no loud primary pairings. `design/tokens.json` is still waiting on Chat: do not invent values. If Matter and Motion's look-options page has been chosen from, use that choice; otherwise make `life-lab/look-options.html` with two or three accent pairs so Bryan can choose by looking.

## B3 Cell biology pilot

Eight cards, all tagged L1 for this stage unless a concept truly needs L2: membranes and transport; cytoskeleton; organelles; cell cycle; signaling; apoptosis; diffusion and cell size; motor proteins.

Slider model: surface-to-volume and diffusion time. One slider for cell radius (about 1 to 100 micrometres) and a choice of molecule. Show the sphere's surface-to-volume ratio (3/r) and the diffusion time across the radius (t ≈ r²/2D in one dimension, or r²/6D in three; state which one in the caption). Check in code before publishing: for r = 10 µm, SA:V = 0.3 per µm, and with D = 1000 µm²/s the 1D time is 0.05 s.

Figures: hand-built SVG for the cell and organelles. Any Wikimedia Commons image must carry its author, license and credit line, recorded in the app's credits.

Threads to seed now (as chips, live or "coming"): diffusion (B7, B10); entropy and energy (B1, B10); feedback (B8 homeostasis); scaling laws (B7 Kleiber).

## To verify before content ships

- Cell facts against a standard cell biology text (Alberts or similar).
- Every slider number checked by script against a known value.
- Credit lines for any outside figure.

## Process rules

- Save a commit before any overwrite. Change only what is in this brief.
- Home project only; nothing from Bryan's employer.
- End with a plain test list for iPhone and iPad. Chat turns it into Bryan's step cards. Usability test first: can he reach any card in three taps and read it without long scrolling?

## When finished

Bump to v1 with today's date, add a `CHANGELOG.md` line, run `python3 tools/sync_versions.py`, set the baton to free, and give Bryan: what changed, what was checked, what was not, and the iPhone and iPad test list.
