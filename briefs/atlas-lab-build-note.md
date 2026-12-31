# Atlas Lab: build note for Claude Code

Date: 2026-12-28. From: Claude chat. For: Claude Code. Read `CLAUDE.md` and `BATON.md` first.

**Build Stage 1 only, the globe test page. Then stop.** Bryan checks it on Felix's iPad before anything else is built. Stages 2 and 3 are here so Stage 1 is built in the right shape, not so they get started.

Save this file as `briefs/atlas-lab-build-note.md`.

## 1. What Atlas Lab is

A geography lab for Felix: third grade, reads well, loves lists and records, prefers many short puzzles to a few long ones. The first build is ten landmark cases on a real globe, in the five steps he likes in History Lab: find it, date it, read it, trace it, label it.

| Item | Value |
| --- | --- |
| Folder | `atlas-lab` |
| Code | `WGT-148`, the next free code in the Systems Binder register (SOP-012 v1.2, 2026-12-22). Bryan's go-ahead for this note is his approval of it. Before using it, run a search for `WGT-148` in the repo; if it is taken, stop and ask |
| Learner | `felix` |
| Launcher | Not in Stage 1. When the lab is ready, it takes Culture Lab's place on Felix's page |
| Name | Atlas Lab (working name, so keep it in one place) |

Do not reuse the World Atlas globe from Build Lab. Do not change Build Lab, History Lab or Culture Lab.

## 2. Stage 1: the globe test page

**The question it answers:** are Esri's pictures sharp enough and fast enough on Felix's iPad, on this globe engine?

Address: `https://bwstroup.github.io/labs/atlas-lab/globe-test/`. It has to be on the published site, because Bryan's key is locked to that website.

### What Bryan sees

1. The globe fills the page. Nothing else covers it except one small bar and the credits.
2. A row of six stops. Tapping one flies there: Mammoth Cave, Roebling Suspension Bridge, Gateway Arch, Great Pyramid, Mount Everest, Burj Khalifa. Between them they cover forest, city, desert, tall buildings and a remote place.
3. A small readout: which pictures are showing (Esri or no-key), zoom level, feet per dot, seconds until the view finished loading, and frames per second while moving. This readout is for the test only.
4. A "Grown-ups" button that opens the key box.

### The key

- One box in the Grown-ups panel. Bryan pastes the key once and taps Save. It is kept in this iPad's browser storage under `atlas-lab.esri-key.v1`, inside try/catch.
- After saving, show only "Key saved on this iPad" and the last four characters, with **Check key** and **Remove key** buttons.
- The key never goes in the code, the repo, a commit message, a test file, a page address, an on-screen error or the console. Tile addresses contain it, so never print a failed address.
- Add the key to requests in MapLibre's `transformRequest`, only for the host `ibasemaps-api.arcgis.com`, so it is not stored in the map style.
- Never ask Bryan for the key. You cannot test the Esri pictures yourself. Say so in your report.
- Home-screen apps on an iPad can keep their storage apart from Safari. Tell Bryan to add the page to the Home Screen first and paste the key there.

### The pictures

| Use | Address | Notes |
| --- | --- | --- |
| Esri World Imagery (main) | `https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}?token=…` | Row before column. 256-pixel tiles. Start with a source `maxzoom` of 19 and let MapLibre enlarge past it |
| No key, whole world | `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2017_3857/default/g/{z}/{y}/{x}.jpg` | About 33 feet a dot. Set `maxzoom` to 14. The 2017 layer is CC BY 4.0; 2018 and later are not free for commercial use, so do not swap the year |
| No key, sharper in the U.S. | `https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}` | Limit to the U.S. with `bounds`, and set `maxzoom` to 16. Tiles deeper than 16 come back as 404 around Mammoth Cave |

Esri does not allow its pictures to be downloaded and kept. Do not cache them in a service worker or in the repo.

### When the key is missing, wrong or has run out

**Important: a bad key does not look like an error.** On 2026-12-28 the tile server answered a made-up key with status **200**, type `application/json`, and this body: `{"error":{"code":498,"message":"Token Invalid."…}}`. A check that only looks at the status will miss it and leave a blank globe.

- When the page opens, and on **Check key**, ask for the service details (`…/World_Imagery/MapServer?f=json&token=…`) and look for an `error` in the body.
- If tiles start failing later, repeat that check once, then switch to the no-key pictures. Do not keep retrying.
- The globe always shows something. Use these words:

| What happened | Message |
| --- | --- |
| No key saved | "Showing the free pictures. A grown-up can add the Esri key for sharper ones." |
| Key refused (498 or 499) | "The Esri key didn't work. It may have run out or been copied wrong. Showing the free pictures." |
| Any other Esri error | "Esri's pictures aren't loading right now. Showing the free pictures." |
| No internet | "The globe needs the internet. Check the Wi-Fi, then tap Try again." |

I have not seen what Esri sends when the free monthly amount is used up. Treat it as "any other Esri error".

Esri keys can last up to a year. Let Bryan type the key's end date (optional), and show it in the Grown-ups panel.

### Credits

- With Esri: "Powered by Esri" plus the service's own `copyrightText`, read from the service details. Always visible at the bottom of the map. On a small screen it may fold, but must open to show every name.
- With the free pictures: `EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2017), CC BY 4.0` and `USGS The National Map`.
- Show the credits for the pictures on screen, not both sets.
- No panel may cover them.

### The engine

- MapLibre GL JS with `projection: {type: 'globe'}`. The current version is 6.23.1. Copy that exact version into `shared/vendor/maplibre/` with its license, instead of loading it from another website.
- That release ships as modules, with the worker in its own file (`maplibre-gl-worker.mjs`). Set the worker address for our folder and check that it loads in iPad Safari.
- Leave the page's referrer policy alone. The key is locked to `https://bwstroup.github.io`, and hiding the referrer would make every picture fail.
- If MapLibre runs badly on the iPad, CesiumJS is the backup engine. That is Bryan's decision after the test, not a change to make on your own.
- Respect Reduce Motion: jump to a stop instead of flying.

### Looks

Bryan chose look C, "Out the window": Earth fills the frame. For the test, use only the values in `design/tokens.json`, the museum mat, and Atkinson Hyperlegible. Do not polish further. Keep the page out of search engines with `noindex`.

### Checks before you hand it over

- [ ] No key in the repo, the page source, the console or any screen message. Search for `AAPT` and `token=`.
- [ ] With no key: the message shows, and the free pictures load at all six stops.
- [ ] With a made-up key: the "didn't work" message shows and the free pictures load. No blank globe.
- [ ] With the internet off: the no-internet message shows and Try again works.
- [ ] Zooming past the last free picture enlarges it. No empty squares.
- [ ] Each stop lands on its landmark. Check the coordinates; none are given here.
- [ ] iPad size in both directions, and phone size. Buttons at least 44px.
- [ ] Credits stay visible in every state.
- [ ] `BATON.md` row, `view.json`, `CHANGELOG.md` and `python3 tools/sync_versions.py` all pass.

### What decides it

Bryan judges on the iPad, with the key in: can he pick out single buildings at the Roebling Bridge, does the globe turn smoothly, and is each stop sharp within a few seconds? Mount Everest may be blurrier; that is expected. At deep zoom in remote places Esri may send a "Map data not yet available" picture. If it does, lower the zoom limit for that stop.

**Then stop, and report:** the link, what was checked, what was not (the Esri pictures, on a real iPad), and the one next step.

## 3. Stage 2: Case 1 (only after Bryan approves the test)

- **Screen:** look C. Earth fills the frame. The clues sit on one paper card on the right, which tucks away with a tap so it never hides the spot. A label plate sits under the picture: "Case 1: The Whole Hole", then "Limestone, mostly missing. Atlas Lab".
- **Title font:** National Park, from Google Fonts, as in the look Bryan chose.
- **Levels:** Easy, Usual, Tough, the names History Lab uses.
- **Pin:** a first try within 50 miles counts. A miss says how far off and which way. Keep the miles off for the grown-ups page.
- **Hints:** three sizes. Where to look, a worked example, then one piece of the answer.
- **Up close:** one photo and an "Open in Google Earth" link that opens outside the app. Google's maps are not embedded.
- **Records:** each record keeps its date and source. An old record stays in the book with a line through it.
- **Rewards:** mosaic tiles only. No timers.
- **Revisit:** one earlier landmark returns as a warm-up pin with no clues. Save the last-seen date for each.
- **Content:** each case is a data file with its sources. The text for Case 1 is in section 6.
- **If the internet fails:** a plain Natural Earth map and the saved photo keep the case playable.

**Host:** a blue fish with rainbow fins, on the clue card, never on the map. Danielle painted the original; Bryan made the 3D version in Image Playground. Credit line: **DS · BWS**. Danielle is happy for him to be on the public site. Chat will supply the cut-out pictures: side view, surprised (giving a clue), happy (a solved step), grumpy (a record was broken). Never show the grumpy one after a wrong answer. Felix has not named him yet. Do not draw or generate a stand-in.

**Links, not copies:** History Lab keeps old maps. Science Lab keeps how land is shaped. Earth Lab keeps water, weather and soil.

## 4. Stage 3: Cases 2 to 10

Mount Everest, Dead Sea, Angel Falls, Great Barrier Reef, Roebling Suspension Bridge, Gateway Arch, Great Pyramid, Panama Canal, Burj Khalifa last. Their facts are **not checked yet**. Chat checks and writes each one before it is built. Do not fill them in.

Map Table, Road Room and Shape of the Land come later, one build at a time.

## 5. Where the technical facts came from

| Fact | How it was checked |
| --- | --- |
| A bad key gives status 200 with error 498 | Asked the server with a made-up key, 2026-12-28 |
| Esri picture address | Esri's MapLibre tutorial: https://developers.arcgis.com/maplibre-gl-js/maps/raster-tile-basemaps/display-multiple-basemap-layers/ |
| Credit rules | https://developers.arcgis.com/documentation/esri-and-data-attribution/interactive-maps/ |
| EOX 2017 license and address | EOX's own layer list: https://tiles.maps.eox.at/wmts/1.0.0/WMTSCapabilities.xml |
| USGS stops at zoom 16 | Asked for tiles around Mammoth Cave, 2026-12-27 |
| MapLibre version and files | The npm package, 2026-12-28 |
| Home-screen storage, the "not yet available" picture | From general knowledge. Test, do not assume |

## 6. Case 1, in full

Written to be read aloud. Keep the wording. Bryan will try it with Felix, so ask for changes before building Stage 2.

### Case 1: The Whole Hole

**Before you start.** Have a globe or world map, a U.S. map, and the park’s [Visitor Center Area map](https://www.nps.gov/maca/planyourvisit/upload/Mammoth-Cave-National-Park-Visitor-Center-Area-Map.pdf) on a screen or printed. Felix picks Easy, Usual or Tough, the same words he knows from History Lab. He can switch at any step. Plan on about ten minutes.

Read the lines in quotation marks aloud. Tap an answer line to open it.

> “The next exhibit has not arrived, because it is a hole. It has been measured for more than fifty years, and it is still not finished. Nobody has seen the whole hole. Your job is to put it on the map.”

#### Step 1: Find it

“Use two clues. Put your finger on the spot.”

- **Easy:** “It’s in the United States. Cross the Ohio River from Cincinnati and you’re in the right state. Now find Louisville at the top of that state, and slide your finger south, a bit more than halfway to the bottom edge.”
- **Usual:** “It’s about 158 miles southwest of Cincinnati. It’s also halfway between two big cities: Louisville, Kentucky, and Nashville, Tennessee.”
- **Tough:** “Latitude 37 degrees north. Longitude 86 degrees west. You get nothing else.”

**If he’s stuck:** ask which clue rules out the most places. Start with that one.

- Answer to step 1

  Mammoth Cave, in south-central Kentucky. Anywhere within about 50 miles counts. The Tough numbers land about 14 miles from the visitor center.

#### Step 2: Date it

“The rock is one age. The hole in the rock is another.”

- **Easy:** “The tunnels started forming about 10 million years ago. T. rex lived about 66 million years ago. Which came first?”
- **Usual:** “Put these in order, oldest first: the first people explore the cave, T. rex, the rock, the tunnels.”
- **Tough:** “The limestone is about 330 million years old. The tunnels started about 10 million years ago. How much older is the rock than the hole in it? And how can a hole be younger than the thing it’s in?”

**If he’s stuck:** ask which has to exist first, a doughnut or a bite out of the doughnut.

- Answers to step 2
  - **Easy:** T. rex, by about 56 million years. No T. rex ever saw this cave.
  - **Usual:** the rock (about 330 million years ago), T. rex (66 to 68 million), the tunnels (about 10 million), the first people in the cave (about 5,000).
  - **Tough:** about 320 million years. The rock had to be there before water could dissolve a hole in it.

#### Step 3: Read it

Open the Visitor Center Area map. “First, find the north arrow.”

- **Easy:** “Put your finger on the Visitor Center. Which way do you walk to reach the Green River: east or west?”
- **Usual:** “Find Cave Island in the river. Use the scale bar. Is it about a quarter mile, half a mile or a whole mile from the Visitor Center?”
- **Tough:** “You’re at the Visitor Center. A friend is driving to you from the far side of the river. How does her car get across? Which direction is that crossing from you, and about how far in a straight line?”

**If he’s stuck:** mark the scale bar on the edge of a piece of paper, then slide the paper along the map.

- Answers to step 3
  - **Easy:** west.
  - **Usual:** about half a mile. It measures 0.46.
  - **Tough:** by boat, on the Green River Ferry. It’s southwest, a little over three quarters of a mile away (0.83). The park has no bridge between its north and south sides.

#### Step 4: Trace it

“Draw the straight way from Cincinnati to the cave with your finger.”

- **Easy:** “Are you going mostly north or mostly south? What big river do you cross right at the start?”
- **Usual:** “Name the in-between direction. Then name the two states your line touches.”
- **Tough:** “Your line is 158 miles long. The cave has 426 miles of mapped tunnels. If you pulled the tunnels out straight, how many times could they make this trip? You also cross a river just before you arrive. Which one?”

**If he’s stuck on Tough:** add 158 and 158, then see how much of 426 is left.

- Answers to step 4
  - **Easy:** south, across the Ohio River.
  - **Usual:** southwest. Ohio and Kentucky.
  - **Tough:** there, back, and more than halfway there again. 158 + 158 = 316, and 426 − 316 = 110 miles left over. The river is the Green River.

Stamp the passport: **158 miles from home.**

#### Step 5: Label it

“Every exhibit needs a plate. Someone has to write it, and everyone else has gone home.”

- **Easy:** he picks the true one each time. Made by nature or made by people? Carved by water or dug by miners? Longest known cave or deepest known cave?
- **Usual:** he fills the blanks from this list: *water, nature, 426, limestone, longest.* “Mammoth Cave, Kentucky. Made by \_\_\_\_. \_\_\_\_ slowly dissolved the \_\_\_\_. The \_\_\_\_ known cave on Earth, with \_\_\_\_ miles mapped so far.”
- **Tough:** he writes the plate himself in 20 words or fewer. Then ask: “Why does it say longest *known* cave?”

* Answers to step 5
  - **Easy:** nature, water, longest.
  - **Usual:** nature, water, limestone, longest, 426.
  - **Tough:** any true plate that says what made it and what its record is. “Known” matters because people are still finding tunnels, here and in other caves.

#### Finish the case

**Record Book:** Longest known cave, Mammoth Cave, 426 miles. Beside it, write the older record: 144 miles in 1972, when explorers found that two caves were really one. It’s the same cave with a bigger number, because people kept looking.

**Paper mission: survey your own cave.** Map the way from Felix’s bed to the kitchen. Use one square for one step, and add a title, a north arrow and a scale. Then someone else has to follow it.

**Watch for three things** while you play: which step he hurries to, which he wants to skip, and whether he asks for Case 2.

### Sources for Case 1

| Fact | Source |
| --- | --- |
| 426 miles mapped | [Park statistics](https://home.nps.gov/maca/learn/management/statistics.htm), [park FAQ](https://www.nps.gov/maca/faqs.htm) |
| Tunnels began about 10 million years ago | [Park FAQ](https://www.nps.gov/maca/faqs.htm). Another park page says [10 to 15 million](https://www.nps.gov/maca/learn/nature/how-mammoth-cave-formed.htm) |
| Limestone about 330 million years old | [Rocks of Mammoth Cave](https://www.nps.gov/maca/learn/nature/rocks-of-mammoth-cave.htm). Another park page says 320 to 360 million |
| Water dissolved the limestone | [How Mammoth Cave formed](https://www.nps.gov/maca/learn/nature/how-mammoth-cave-formed.htm) |
| First people about 5,000 years ago; 144.4 miles in 1972 | [Exploring the world’s longest known cave](https://www.nps.gov/articles/000/exploring-the-worlds-longest-known-cave.htm) |
| T. rex, 66 to 68 million years ago | [Smithsonian fact sheet](https://si.edu/es/newsdesk/factsheets/tyrannosaurus-rex) |
| River, ferry and distances in step 3 | Measured on the [Visitor Center Area map](https://www.nps.gov/maca/planyourvisit/upload/Mammoth-Cave-National-Park-Visitor-Center-Area-Map.pdf) (March 2014), and checked against a USGS aerial picture |
| No bridge inside the park | [Directions page](https://www.nps.gov/maca/planyourvisit/directions.htm/index.htm) |
| 158 miles, southwest | Worked out in a straight line from the Cincinnati point History Lab uses as home to the visitor center |
| Halfway between Louisville and Nashville | Worked out the same way: 76 miles and 80 miles |
| Grade levels for map skills | The [starter plan](https://claude.ai/artifact/G7M9Ytd5y5AhCKSz1frbFg), which links Ohio’s standards. Not rechecked here |
| Esri key permission | [Esri’s MapLibre tutorial](https://developers.arcgis.com/maplibre-gl-js/maps/overlay-basemap-layers) |
