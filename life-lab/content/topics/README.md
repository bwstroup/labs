# Topic cards

One JSON file per card, in the format Matter and Motion uses (see `matter-and-motion/content/topics/README.md`).
The file name is the card id: module code in lower case, a dash, a short name (`b3-diffusion.json`).

Threads already point at these future cards, which show as "coming" until a card with that id exists:
b1-atp, b1-electron-transport, b1-allostery-and-hill, b2-translation, b2-replication-fidelity, b4-stem-cells,
b4-regeneration, b7-kleiber, b7-body-plans, b8-homeostasis-loops, b8-endocrine-control, b8-muscle-contraction,
b8-kidney-and-nephron, b9-inflammation, b10-food-webs, b10-nutrient-cycles, b2-mendel-to-linkage, b2-mutation-and-repair,
b10-logistic-growth, b1-protein-folding, b2-translation, b5-antibiotics-and-resistance, b7-body-plans. Use these ids when those cards are written.

Figures are drawn by `figures/make_figures.py`; a label mission's targets come from its printout (`--labels`).
Checks: `node life-lab/tests/check.js`.
