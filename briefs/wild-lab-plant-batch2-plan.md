# Wild Lab · What Plant Is This? · batch 2 plan (draft for Bryan)

Code, 2026-12-31. This is a plan, not a build. Nothing in Wild Lab changes until Bryan picks.

## Where batch 1 stands (v12, merged 2026-12-27)

- 40 plants from Bryan's "Field guide for Wild Lab" (Plants and Photos tabs, 2026-12-25): 30 trees and 10 look-don't-touch plants.
- The questions branch on: tree or something else, then leaves (needles, flat, bare), pairs or turns, one piece or leaflets, leaf shape, and in winter bark and things on the ground. "Something else" asks only what you notice first: leaflets, flat umbrellas of flowers, berries, or stinging hairs.
- Warnings come before names. Twins (look-alike pairs) put the dangerous plant beside the safe one.
- Not yet checked: a real iPad outdoors, and the questions against real trees.

## Step 1 before batch 2: one outdoor test (Bryan and Felix)

Fifteen minutes on a walk is enough. Take the iPad and:

1. Open `wild-lab/?station=whatplant` once on Wi-Fi, then turn on airplane mode. Does it still open, with photos?
2. Pick five trees you already know, including one maple and one oak. Does the station reach the right one? Note any question Felix could not answer from where he stood.
3. Find one plant with three leaflets (or pretend). Does the poison ivy warning come first?
4. Note anything that took too many taps, or a word Felix didn't know.

Bring those notes back. They decide whether batch 2 is more plants or better questions.

## Step 2: what batch 2 could be (pick one)

### A. Wildflowers and backyard plants (recommended)

Felix meets these more often than trees, and they need one new question ("What colour are the flowers?" with a picture for each). About 20 plants. Candidates, to check against your field guide before any build:

- Everyday: dandelion, white clover, chicory, common violet, black-eyed Susan, goldenrod, purple coneflower, common milkweed (monarchs), Queen Anne's lace (already in, as a twin).
- Ohio woods in spring: large white trillium (Ohio's state wildflower), mayapple, jewelweed, Virginia bluebells.
- New look-don't-touch twins: moonseed beside wild grape (poisonous berries that look like grapes), bittersweet nightshade, white snakeroot, jimsonweed.

### B. More trees

Finish the common Ohio trees: about 15 more, such as hornbeam, hophornbeam, Ohio's other oaks, other hickories, birches, Osage orange, catalpa, ginkgo and crabapple. No new questions are needed, but the leaf-shape question may need one or two more answers.

### C. Seasons, not species

Keep the 40 plants and add what each looks like in other seasons: flowers in spring, fruit and seeds in fall (acorns, helicopters, buckeyes, walnuts), and more winter bark. This is the smallest change for the code, and it uses more photos.

## Rules that carry over from batch 1

- Every fact and every danger warning is checked against a named source before it goes in. A plant with no warning listed is never called safe.
- Photos come from Wikimedia Commons, with the license read on the file page and a credit line for each.
- No screen shows more than four plants. Every question has "I can't tell".
- `node wild-lab/tests/plantid.js` and `node wild-lab/tests/plantid-device.js` must pass, including offline.

## What Code needs from Bryan

1. The notes from the outdoor test.
2. A pick: A, B or C (or a mix).
3. If A or B: the batch 2 rows of the field guide. Or say "use the candidates above", and Code will check each against sources and show you the list before building.
