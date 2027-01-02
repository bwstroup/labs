# Bryan's family apps

Every app below lives in this repository and is published at https://bwstroup.github.io/labs/. Felix's launcher is at /felix/ and Everett's at /everett/.

## How Claude chat and Claude Code share the apps

- **One current copy.** This repository is the one current copy of every app. A chat artifact is a working draft until it is synced here.
- **A baton, not an owner.** Chat and Code can both work on any app, but only the side holding that app's baton edits it. `BATON.md` lists each app's holder (Code, Chat or free), version and date.
- **Start from the current file.** Before editing, read the app's current file from this repository, not an older artifact.
- **Every hand-off ends with a sync.** A finished chat version comes back here. Code compares version stamps, merges if this copy is newer (never overwrites newer work), commits it as "artifact version of <date>", runs the checks and frees the baton.
- **Version stamps.** Each app carries its version and date, kept in step with `BATON.md` by `python3 tools/sync_versions.py`. The launchers' Grown-ups sheet (press and hold the gear) lists every app's version. The higher number is the newer copy.
- **Changelogs.** Each app folder has a `CHANGELOG.md`: one line per change with date, who (Code or Chat) and what changed.
- **Who does what, change by change.** Design and quick visual changes start in chat. Multi-file work, assets, testing and publishing happen in Code. Every finished change ends up here.
- **Design.** The Lab Design Sheet in chat is the design master. Its values are copied to `design/tokens.json` (version 1, December 3, 2026), with the sheet's text in `design/README.md`. Money Lab is the first Lab to get the new look.

The full working rules for Claude Code are in `CLAUDE.md`.

# Felix's Word Lab

A language app for Felix: word twins, wordplay, sounds, alphabets, spelling, and word origins.

Open it at https://bwstroup.github.io/labs/word-lab/

# Felix's Build Lab

Blueprints, interiors, utilities, maps and city planning, plus real-world Paper Missions.

Open it at https://bwstroup.github.io/labs/build-lab/

# Orbit Lab

Space-station math and science: Flashcard Run, Pattern Nebula, the Fuel Depot (big addition), the Fuel Gauge (rate and total from a graph, the first zone built from the shared concept library), Number Ops (visual multiplication and division), Shortcut Station (a spaced-review Fact Trainer, 14 mental math tricks, Estimate First and Head or Paper?), the Observatory (constellations, star plotting, cone slicing), the Solar System Tour (planet files, line-ups, weigh-ins, scale walk, sidewalk paper mission), Rockets and Orbits (Newton's cannon), Seasons and Eclipses (a year of daylight, Moon phases), Stars and Galaxies (star maker, and Stardust: follow one speck through the life of the Sun or any of ten stars, with record hunts, a black hole to throw specks at, a supernova and a nebula, a Dust Log of six specks to find at home, and the Big Bang: ride a speck and find out why space has no center) and Mission Control (Mars rover planning, and Two Waves: line two waves up to build or cancel, then hear them on an ondes Martenot kind of instrument, and drop pebbles in a pond of real simulated water), with the Orbit Lab crew, station ranks and level-up prompts. The Number Telescope (primes, the Light Board with Palindrome, the Prime Spiral) and the Space Science zones load from their own files when opened. Shape Forge, Pi Vault and Fractals moved to Pattern Lab in December 2026.

Open it at https://bwstroup.github.io/labs/orbit-lab/

# Pattern Lab

Felix's field station for patterns, hosted by Dr. Phyllis Taxis: the Shape Forge (shapes, area, volume, with the π calculator), the Pi Vault, and Fractals (Pascal's triangle, the chaos game, the fractal tree), with a Field Notebook of finds and a Show Dad pile. The fractals are drawn by the shared pattern engine in shared/patterns/. On first open it copies his Shape Forge, Pi Vault and Fractals progress from Orbit Lab, once.

Open it at https://bwstroup.github.io/labs/pattern-lab/

# Logic Lab

Riddles, clues and dragons in Mossy Hollow: Sherlock's Clue Grids, the Sphinx's Picture Riddles and Saying Scroll, Watson's Rhyme Riddles, Elowen's Analogies, Brindle's Bridge (spot the flaw in an argument) and Ember's Dragon Games (Last Gem, Potion Code, Tower of Treasure).

Open it at https://bwstroup.github.io/labs/logic-lab/

# Vroom Garage

Realistic 3D vehicles, each with its own number, with spoken instructions on every game: Garage, Match, Park It, How Many?, In Order, Rescue (Who Do We Call? and Fire Rescue) and Puzzle. The Lot (from Vehicle Lot, December 2026): wash or fill up vehicles to earn coins, then buy vehicles for his own lot. Where Is It?: bigger, smaller, above, below, left and right, said aloud; missed words come back on later days. Number Lot (December 2026): every number dark on its tile, picture buttons light odd, even, counting by 2s, 5s and 10s, or his own number, said aloud, from 1–20 up to 1–2,000. Vehicle Lot's old address forwards to The Lot; the original is in archive/vehicle-lot/.

Open it at https://bwstroup.github.io/labs/vroom-garage/

# Everett's Letter Lookout

Everett's letters app (called Alphabet Zoo until December 12, 2026; the folder keeps that name so home-screen icons still work), with Keeper Lucy, a human zookeeper, and a recorded Kokoro voice (Heart) that says each letter's name and sound: "B. B says buh. B is for bear!" Two wings, switched on the home screen. Animals: real animal photos for every letter A to Z and five games (Letter Book with 26 stickers, First Letter, Find It, Trace It, Name Builder). Sky (from Everett's Observatory, December 2026): Sky Spotter, The Sun's Family (with a guided trip from the Sun outward), Star Pictures (14 constellations, Match the Stars, Connect the Stars), First Letter, Spell It and a sky Letter Book. Letters Everett misses come back first on later days, and the Grown-ups screen lists them. Photo credits and a press-and-hold reset are under Grown-ups.

Open it at https://bwstroup.github.io/labs/alphabet-zoo/

# Everett's Wellness Lab

Everett's health center (formerly Move Lab, with Check-Up Clinic folded in). A hallway with eight rooms: the gym (his two prescribed PT moves with a daily log and family move night), the doctor (a picture-by-picture visit, Find it body words, and Heartbeat counting with a stethoscope), the dentist (a picture visit and Brush with me, four sides on a timer), How I feel (a check-in with 13 feeling faces, Find the face, Belly breath), the kitchen (Rainbow plate and a Food shelf where he marks foods he tried) bedtime (a picture routine), play time (everyday play) and Friends with Ollie the sea otter (Look! and Help Ollie, moved here from Relationships Lab). Every line is spoken (Kokoro, af_heart; Ollie is bm_fable). Pictures are Bryan's Image Playground art; striped "Picture coming" boxes mark art still on the way. Content lives in `content.js`; the grown-ups back office (press and hold the gear) has the weekly move log, therapist notes, feelings, brushing and foods tried.

Open it at https://bwstroup.github.io/labs/wellness-lab/

# Everett's Observatory (archived)

Folded into Letter Lookout's Sky wing on December 12, 2026. Its old address forwards there. The original app is kept at https://bwstroup.github.io/labs/archive/everetts-observatory/

# Gizmo Lab

Felix's engineering and design lab in the Sprocket family's cutaway house. Ozzie's Simple Machines backyard (Lever Lab, Pulley Hoist, Ramp Test, Wedge and Screw, Wheel and Axle, plus the ruler-and-pencil seesaw paper mission), Pim's Home Machines kitchen and bathroom (The Flush, The Fridge with Ride the Loop, Keep It Cold and Pack the Fridge, Under the Sink, Locks and Latches, and an on-screen-only look inside the washer and toaster, plus the tank-and-trap paper mission), Rafa's On the Move garage (Gear Lab, Bike Anatomy, and on-screen-only looks at a four-stroke engine and an electric motor, plus the gear-teeth-and-wheel-turns paper mission), Tansy's Take It Apart basement (Exploded View, Parts Drawer and Mystery Gadget, plus the click-pen paper mission) and Jules's Rube Goldberg Workshop (ring the bell, pop the balloon, water the plant, fill the cat's bowl, and free build). Physics by Matter.js (MIT, see gizmo-lab/MATTER-LICENSE.txt), included in the page so it works offline.

Open it at https://bwstroup.github.io/labs/gizmo-lab/

# Atlas Lab (in test)

A geography lab for Felix, not on his launcher yet. Case 1, The Whole Hole (Mammoth Cave), is built: find it on a real globe, date it, read the park map, trace the way, write the plate. The plan is in `briefs/atlas-lab-build-note.md`.

Open it at https://bwstroup.github.io/labs/atlas-lab/ (the globe test is at `globe-test/`).

- Each case is a data file in `atlas-lab/cases/`, with its clues, answers, hints, records and sources. `app.js` runs a case; `globe.js` runs the globe, the pictures and the Esri key.
- With no internet it shows a plain Natural Earth map. `sw.js` keeps the lab's own files on the iPad; a new file must be added to its list. It never stores Esri's pictures.
- Checks: `node atlas-lab/tests/check-case.js` plays the case at every level, and `node atlas-lab/tests/check.js` checks the globe test page. Add `--live` for the real free pictures.

# Setup

Bryan's DIY app, phase 1. **Fastener finder:** up to four questions, safety first, then the fastener, its length with the sum shown, the hole, the tool and the coating. Jobs that could hurt someone stop with no size. **Set up the job:** his seven setup principles on a bench with seven troubles to spot and fix. Runs on the shared study engine. Sizes, loads and rules live in `setup/content/fasteners.json`, each with its source; a number with no source shows as "not checked". What he owns is a tick list saved on the device, never in this repository. Checks: `node setup/tests/check.js`. The plan is in `briefs/2026-12-30-WGT-149-setup-phase-1.md`.

Open it at https://bwstroup.github.io/labs/setup/ or straight at the finder: https://bwstroup.github.io/labs/setup/#/c/f1-finder

# Culture Lab

The Pen Pal Club: nine kid pen pals plus Wren the pigeon share living cultures (China, India, Thailand, Israel, Morocco, Ghana, France, Mexico, USA). Ten zones: Say It, Write It, Wear It, Mark the Days, Taste It, Pattern It, Play It, Live It, Side by Side and Big Questions. The Mailbag drives it: 26 letters ask Felix for help, he writes back in each pal's script, pays postage, watches Wren fly the letter across the map and collects reply postcards, some with secret words to decode.

Open it at https://bwstroup.github.io/labs/culture-lab/

# History Lab

The Museum After Dark: Felix is a junior curator with Nefertiti the museum cat and an eight-person night crew. Eight rooms (Dig Pit, Hall of Writing, Numbers and Stars, Time Road, Hall of Buildings, Map Room, Exhibit Workshop, Living Cultures wing) and ten Night Cases: find, date, read, trace and label a mystery object, then add it to his own wing with a time-road chart and a map. Daily cases build a new puzzle case from any case number, the Globetrotter map follows where things came from, and Fossil Hall adds 15 real fossils (credited photos, in history-lab/fossils/) with cases of their own.

Open it at https://bwstroup.github.io/labs/history-lab/

# Chess Lab

Felix's guided chess training on a cream-and-brown marble board: Think Like a Player (strategy), Tactics, Checkmate Nets, Endgame Mastery (with a perfect king-and-pawn coach), Three Simple Openings, and Bonus Openings (French Defense, Danish Gambit). Short lessons with a For Dad panel. In The Board Room, Felix picks from six house boards and seven piece sets, or designs his own board. In Piece Work he draws his own chess pieces and plays with them. Real games against the computer or for two players. Move rules by chess.js (BSD, see chess-lab/CHESS-JS-LICENSE.txt). Computer opponent by js-chess-engine 2.4.6 (MIT, see chess-lab/engine/LICENSE.txt). The Symbols pieces are from DejaVu Sans (see chess-lab/DEJAVU-LICENSE.txt).

Open it at https://bwstroup.github.io/labs/chess-lab/

A copy for sharing by link is at https://bwstroup.github.io/labs/chess-lab-share/. It is made from Chess Lab every time `tools/sync_versions.py` runs, so never edit it by hand. Check it with `node chess-lab/tests/share.js`.

# Data Lab

Spectrum Works, a rainbow robot workshop for data. Seven bays, one robot each: Tally's Count It, Zola's Ask It (fair surveys), Grid's Table It, Fern's Chart It (with the Chart Studio, Letter Counter and My Charts), Ari's Track It (line graphs and scatter plots), Nia's Crunch It (mean, median, mode, range, outliers) and Vio's Make Sense of It (tricky graphs, chance, cause or coincidence, claim checks). Each bay has three levels and a paper mission. Chief Prism posts a new Data Case every day, and the rainbow meter fills as stamps come in.

Open it at https://bwstroup.github.io/labs/data-lab/

# Time Lab

Portal Mesa, a desert at sunset with a glowing time portal. Seven zones, three levels each (Sand, Mesa, Summit): Clockmaker's Adobe (clocks through history), Sundial Plaza (reading time, a.m. and p.m., 24-hour time, sundials), the Oasis (life spans and tree rings), Night Mesa (the Moon, sunrise and the planets), the Portal (deep time, from Grand Canyon layers to Halley's Comet), the Radio Tower (time zones, the Date Line, Daylight Saving) and Calendar Rock (month lengths, leap years, weekday names, world calendars). Old Tula the tortoise, Dash the roadrunner, Saguaro Sam and Pip the kangaroo rat guide. Paper missions, 27 badges and a grown-ups reset. The Oasis uses real photos (Wikimedia Commons, plus averaged faces from the Face Research Lab London Set for the human card); credits are under Grown-ups.

Open it at https://bwstroup.github.io/labs/time-lab/

# Body Lab

Felix's human body atlas: the Body Map with the Map Crew (Marco, Priya, Ollie, Zara and Nia) and five zones (Pump & Breathe, Move Crew, Fuel Factory, Command Center, Defense Squad), plus the Inner Space finale that opens once every zone is visited. Every diagram is a real Wikimedia Commons file, credited in the grown-ups area. 156 stars, three levels, a paper mission in every zone and a PIN-locked grown-ups area.

Open it at https://bwstroup.github.io/labs/body-lab/

# Science Exploration

Felix's physics, chemistry and earth-science expedition on Base Camp Ridge: eight camps (Push and Pull, Light and Sound, Magnets and Electricity, Matter and Mixtures, Reactions, Rocks and Minerals, Restless Earth, Erosion and Fossils) with real specimen photos, a Demo Bench of 20 hands-on demos, paper missions, an Expedition Challenge, a Chart Room and Free Labs.

Open it at https://bwstroup.github.io/labs/science-exploration/

# Wild Lab

Felix's life-science lab in The Seven Domes, a glass conservatory with five keepers (Moss, Nell, Kiki, Teo and Leila). Nine zones: Tree of Life, Cells and Microscopes, Plants (with the Seed Vault Field Guide of 100 plants), Fungi and Microbes, Animals, Habitat Tour, Adaptations and Evolution, Food Webs and Wild Watch. 61 stations at three levels, 183 stars, a paper mission in every zone and a press-and-hold grown-ups reset. Every picture is a real photo from Wikimedia Commons, credited in the grown-ups area.

Open it at https://bwstroup.github.io/labs/wild-lab/

The station "What Plant Is This?" (Plants zone) helps name a plant outdoors: 30 Ohio trees and 10 look-don't-touch plants so far. It has its own link and home-screen icon, and works without a signal after one visit on Wi-Fi: https://bwstroup.github.io/labs/wild-lab/?station=whatplant

Its plants, questions and warnings are in `plant-data.js`, its photos and credits in `plant-photos.js`, its code in `plantid.js` and `plantid.css`, and the offline copy in `sw.js`. After any change to them, run `node wild-lab/tests/plantid.js` (every answer path) and `node wild-lab/tests/plantid-device.js` (phone, iPad and no signal).

# Energy Lab

Felix's energy lab in The Powerhouse, the building that powers the town of Brightwater. Energy is never made or used up; it only changes form, and Joule (in six forms) shows how. Nine rooms: The Big Idea, Sun, Wind, Water, Earth Heat, Food and Muscle, Ancient Sunlight (coal, oil and gas), Atom Power and Electricity, plus Power the Town, where Felix mixes power sources to keep the town lit through sun, cloud, calm and a heat wave. 60 stations at three levels (Candle, Lantern, Lighthouse), 180 stars, animated labs, a paper mission in every room and a press-and-hold grown-ups reset. Every source is shown by what it does well and what it costs. Two files: `index.html` and `content.js` (all stations and missions).

Open it at https://bwstroup.github.io/labs/energy-lab/

# Earth Lab

Felix's lab for how Earth works, aboard Skyship Earthwatch with Captain Amara, Mei, Kai and Tomás. All eight decks open: Cycles, Weather and Climate, Soil, Food and Farming, Energy, Water, Waste and Recycling, and Conservation. 49 stations at three levels, 147 stars, a paper mission in every deck and a press-and-hold grown-ups reset.

Open it at https://bwstroup.github.io/labs/earth-lab/

# Launchers

One home-screen icon per boy that opens all his apps. Each app opens in its own window; tap Done to come back. Press and hold the gear for the grown-ups area (show or hide apps on that iPad, links to every app).

- Felix: https://bwstroup.github.io/labs/felix/
- Everett: https://bwstroup.github.io/labs/everett/

To add an app, add a row to `launcher/build_launchers.py`, run `python3 launcher/build_launchers.py`, and commit.

# Money Lab

Felix's money app, set in the town of Las Veritas with its own currency, the workle: the Mint, the Bank, the Market and Samir's Store, the Works, the Four Jars, Town Hall (Getting taxed), the Planner, the Clinic, Safe Money with Officer Marcus, a Wise or Unwise? deck in every zone, and Felix's Smoothie Stand with six plant-based recipes. No real money, no timers, no chance-based rewards. A grown-ups reset is under Grown-ups.

Open it at https://bwstroup.github.io/labs/money-lab/

# Relationships Lab

Felix's feelings and friendship app with the Pod, five animal friends around the Lagoon: Echo the dolphin, Nana Tembo the elephant, Ollie the otter, Tuck the penguin and Moss the capybara. Station 1, Feelings (Nana): a Field Guide of 18 feelings and Feeling Detective (14 scenes). Station 2, Connection (Ollie): What's a bid? and Bid Spotter (12 scenes on turning toward). The other three stations are drawn but closed. Rewards are mosaic tiles. Content is built by `make_content.py`. Everett's games moved to Wellness Lab on 2026-12-20: Look! and Help Ollie are in its Friends room. An old `?kid=everett` link shows a note with a button to Wellness Lab. Everett's v4 screens and voice clips are kept in `archive/relationships-lab-v4/`.

Open it at https://bwstroup.github.io/labs/relationships-lab/

# Engineering Lab

Bryan's study app for a bachelor's-level engineering curriculum, one short screen at a time: predict, idea, hands-on lab with a challenge, worked example, practice with fresh numbers (three in a row), and an off-screen bench task, with an Apple Pencil scratch pad. Built so far: Math refresher, Survey of engineering, Mechanical engineering, Chemical engineering (CH1 to CH9, ending with a plant you design for the best profit), Electrical engineering (EE1 to EE10) and Computer engineering (CE1 to CE9, ending with a cycle-by-cycle 6502 running the Visual6502 demo program). The electrical and computer units link to and from Code Lab Unit 00. Lessons live in one file per unit (`math.js`, `survey.js`, `mech.js`, `chem.js`, `elec.js`, `comp.js`); `index.html` holds the engine and the map. Progress is saved in the browser.

Open it at https://bwstroup.github.io/labs/engineering-lab/

# Systems Lab

Bryan's study app for systems thinking, the Toyota Way, Lean and Six Sigma: 17 units and 100 lessons, one short screen at a time (predict, idea, hands-on lab, worked case, traps, practice until three in a row are right, and a task away from the screen), with a unit task, spaced review cards, a reading list and an interview track of 12 ideas to explain out loud. Lessons live in one file per unit (`primer.js`, `tway.js`, `kata.js`, then `u4.js` to `u17.js`); `kit.js` holds the shared lab and figure types, `data.js` the plan, reading list and glossary, and `index.html` the engine and the map. Progress is saved in the browser. Two things work only in the Claude artifact: feedback from Claude on written answers, and syncing progress between devices. It has no WGT code yet.

Open it at https://bwstroup.github.io/labs/systems-lab/

# Card Room

Bryan's flashcard app. Four tiles (Math, Language, Arts, Science) hold 48 buckets of cards drawn from the other apps, plus cards written for this app (harder math; Life and Earth science; molecules drawn with RDKit; paintings from Wikimedia Commons, each with its credit) and cards the app works out itself (arithmetic facts, number drills in `drills.js`, the periodic table in `elements.js`, piano keys, piano chords, notes on the staff, key signatures). The app checks every answer: some buckets are typed, the rest are multiple choice, and nobody is asked to grade themselves. In fast buckets (`FAST` in `app.js`) a right answer moves on after a quarter of a second; the rest wait for a tap. Which buckets are typed is `TYPED` in `app.js`. A card's wrong answers are its `wrong` list, or come from other cards in the same `pool`; `right` is a short form of a long answer; `near` lists believable wrong answers and still allows typing. `wait` makes one card in a fast bucket wait for a tap. `order` holds the works of a put-in-order card, earliest first, and `whole` is the full picture shown after a zoomed-in card. Cards come back on a spaced schedule. The four arithmetic buckets run as timed rounds on a fixed keypad and keep fastest times. **Levels:** `levels.js` says which cards make Level 1, 2 and 3, and joins or splits the card files into buckets (the reactions file becomes General and Named; the three kanji files become one deck). Arithmetic and music set their levels in `arith.js` and `music.js`. A card that moved keeps its old progress key in `k`; do not change card ids. The two reaction buckets are always five choices: each card draws the reaction with a "?" box for the reagents, the product or the name (molecule drawings in `reaction-drawings.json`). Decks are one JSON file each in `decks/`, pictures are in `img/`, and every picture card carries its credit (all are listed on About). It uses the shared `tokens.css` and KaTeX. Progress is saved in the browser.

Open it at https://bwstroup.github.io/labs/card-room/
