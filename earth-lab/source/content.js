/* Earth Lab content. Batch 1: the app frame and Zone 1, Cycles (Mei, the Cloud Deck). Batch 2: Zone 2, Weather and Climate (Mei, the Weather Bridge). Batch 3: Zone 3, Soil (Kai, the Sample Winch). Then Zone 4, Food and Farming (Kai, the Flyover Gallery), Zone 5, Energy (Tomás, the Engine Room), Zone 6, Water (Captain Amara, the Map Room), Zone 7, Waste and Recycling (Tomás, the Cargo Hold) and Zone 8, Conservation (Captain Amara, the Rescue Log).
   Levels: 1 Deckhand (what happens), 2 Navigator (how it works), 3 Officer (the whole system, with numbers).
   Text per level is written as [L1, L2, L3]. Animals are dropped from Earth Lab; living things appear only as words. */
window.EARTH = {
  levels: [
    { n: 1, name: 'Deckhand', says: 'What happens' },
    { n: 2, name: 'Navigator', says: 'How it works' },
    { n: 3, name: 'Officer', says: 'The whole system, with numbers' },
  ],
  // the eight decks, in the look book's numbering; a deck with open: true has content below
  zones: [
    { id: 'cycles', n: 1, name: 'Cycles', place: 'Cloud Deck', guide: 'mei', open: true },
    { id: 'weather', n: 2, name: 'Weather and Climate', place: 'Weather Bridge', guide: 'mei', open: true },
    { id: 'soil', n: 3, name: 'Soil', place: 'Sample Winch', guide: 'kai', open: true },
    { id: 'farming', n: 4, name: 'Food and Farming', place: 'Flyover Gallery', guide: 'kai', open: true },
    { id: 'energy', n: 5, name: 'Energy', place: 'Engine Room', guide: 'tomas', open: true },
    { id: 'water', n: 6, name: 'Water', place: 'Map Room', guide: 'amara', open: true },
    { id: 'waste', n: 7, name: 'Waste and Recycling', place: 'Cargo Hold', guide: 'tomas', open: true },
    { id: 'conservation', n: 8, name: 'Conservation', place: 'Rescue Log', guide: 'amara', open: true },
  ],
  welcome: 'Welcome aboard the Skyship Earthwatch! All eight decks are open. Pick any one to start.',

  /* ================= Zone 1: Cycles ================= */
  cycles: {
    hello: [
      'Welcome to the Cloud Deck! Up here we watch things go round and round: water, carbon and nitrogen. Nothing gets used up. It just moves.',
      'Earth keeps reusing the same water, carbon and nitrogen. The sun’s energy and tiny living things keep them moving. Let’s follow them.',
      'Three big cycles connect the air, the oceans, the soil and every living thing. Let’s trace each one and see where people change it.',
    ],
    stations: [
      { id: 'loop', title: 'Water Cycle Loop', blurb: 'Follow one drop of water. Tap its stops in order.', badge: 'Loop Rider' },
      { id: 'carbon', title: 'Carbon Trail', blurb: 'Follow carbon from the air to a leaf and back.', badge: 'Carbon Tracker' },
      { id: 'roots', title: 'Bean Root Bumps', blurb: 'Find the tiny helpers hiding in bean roots.', badge: 'Root Detective' },
      { id: 'sort', title: 'Cycle Sort', blurb: 'Water, carbon or nitrogen? Sort each one.', badge: 'Cycle Sorter' },
      { id: 'quiz', title: 'Quick Quiz', blurb: 'Eight questions at your level.', badge: 'Cloud Deck Expert' },
      { id: 'mission', title: 'Paper Mission: Water Cycle in a Bag', blurb: 'Make a tiny water cycle on your window.', badge: 'Bag Scientist', paper: true },
    ],

    /* 1. Water Cycle Loop. Stops are places in the picture: ocean, cloud, rain, snow, ground, tree, river.
       Each level is one drop's journey; tap the stops in order. 'close' is where the last stop's arrow points; 'back' says how the loop closes (fact check, Nov 15). */
    loop: {
      names: { ocean: 'Ocean', cloud: 'Cloud', rain: 'Rain', snow: 'Snowy mountain', ground: 'Under the ground', tree: 'Tree', river: 'River' },
      journeys: [
        { title: 'A drop’s quick trip', close: 'ocean', back: 'Round again! The river carries the drop back to the ocean, and the trip never ends.', stops: [
          { at: 'ocean', step: 'Evaporation', say: 'The sun warms the ocean. Some water turns into an invisible gas called water vapor and floats up into the air.' },
          { at: 'cloud', step: 'Condensation', say: 'High up, the air is cold. The vapor cools and turns back into tiny drops of water. Billions of tiny drops make a cloud.' },
          { at: 'rain', step: 'Precipitation', say: 'The tiny drops bump together and grow. When they get too heavy to float, they fall as rain.' },
          { at: 'river', step: 'Collection', say: 'Rain runs down hills into streams and rivers. Rivers carry the water back to the ocean, and the trip starts again.' },
        ] },
        { title: 'The long way round', close: 'cloud', back: 'Round again! The vapor from the leaves rises and cools into a cloud. Someday it rains down and finds its way back to the ocean.', stops: [
          { at: 'ocean', step: 'Evaporation', say: 'Sunlight gives water the energy to turn into vapor. The salt stays behind in the ocean, so the vapor is fresh water.' },
          { at: 'cloud', step: 'Condensation', say: 'Rising air cools. The vapor condenses into tiny drops, or into tiny ice crystals where it is cold enough.' },
          { at: 'snow', step: 'Snow', say: 'Over the cold mountain, the water falls as snow. Snow can sit on a mountain for months, storing water until spring.' },
          { at: 'ground', step: 'Soaking in', say: 'In spring the snow melts. Some meltwater soaks into the soil. Some sinks deeper and fills all the spaces between sand and rock. That deep water is groundwater.' },
          { at: 'tree', step: 'Transpiration', say: 'Tree roots soak up water from the soil. The water travels to the leaves and escapes through tiny holes as vapor. That’s transpiration, and it carries water back up toward the clouds.' },
        ] },
        { title: 'An Ohio drop', close: 'cloud', back: 'Round again! The vapor from the oak rises into a cloud, and one day it rains on Ohio and runs into a river again.', stops: [
          { at: 'river', step: 'Runoff', say: 'A storm over Cincinnati. Rain that doesn’t soak in runs off roofs, streets and fields into creeks, and the creeks flow into the Ohio River.' },
          { at: 'ocean', step: 'To the sea', say: 'The Ohio River joins the Mississippi River at Cairo, Illinois, and the Mississippi flows all the way south to the ocean. Most of Earth’s water is in the oceans, and it is salty.' },
          { at: 'cloud', step: 'Condensation', say: 'Evaporated water rises and cools. The vapor needs something to condense on: tiny specks of dust, sea salt or smoke. A water molecule stays in the air for about 9 days on average.' },
          { at: 'rain', step: 'Precipitation', say: 'It takes about a million cloud droplets to make one raindrop. They collide and join until the drop is heavy enough to fall.' },
          { at: 'ground', step: 'Groundwater', say: 'Some rain soaks deep into the ground. Groundwater can stay underground for days or for thousands of years, and wells pump it up for people to use.' },
          { at: 'tree', step: 'Transpiration', say: 'A big oak tree can give off about 40,000 gallons of water in a year through its leaves. Plants send a lot of water back into the air.' },
        ] },
      ],
      more: [
        'The water cycle has no start and no end. You can begin anywhere on the loop.',
        'The water you drink today has been around the loop many, many times.',
        'Ice and snow are water taking a long rest in the cycle.',
      ],
    },

    /* 2. Carbon Trail. Stops: air, leaf, you, rabbit, microbes, fossil, engine, ocean.
       Each step: where the carbon is, a question, the right next stop (a) and two wrong ones (w). */
    carbon: {
      names: { air: 'Air', leaf: 'Leaf', you: 'You', rabbit: 'Rabbit', microbes: 'Soil microbes', fossil: 'Fossil fuels', engine: 'Engine', ocean: 'Ocean' },
      trips: [
        [ // Level 1: air, leaf, you, air
          { at: 'air', q: 'Carbon floats in the air as a gas called carbon dioxide. Who pulls it in to make food?', a: 'leaf', w: ['engine', 'rabbit'], why: 'Leaves take in carbon dioxide and use sunlight and water to make sugar. The carbon is now part of the plant.' },
          { at: 'leaf', q: 'The apple tree used that sugar to grow an apple. Who eats the apple?', a: 'you', w: ['ocean', 'engine'], why: 'Crunch! Now the carbon from the apple is in you. Your body uses the sugar for energy and for growing.' },
          { at: 'you', q: 'Your body burns the sugar for energy. When you breathe out, where does the carbon go?', a: 'air', w: ['fossil', 'leaf'], why: 'You breathe out carbon dioxide. The carbon is back in the air, ready for another leaf. Round and round!' },
        ],
        [ // Level 2: air, leaf, rabbit, microbes, air
          { at: 'air', q: 'Carbon dioxide is in the air. What takes it in and gives off oxygen?', a: 'leaf', w: ['rabbit', 'microbes'], why: 'Photosynthesis: leaves use light energy to join carbon dioxide and water into sugar, and oxygen comes out.' },
          { at: 'leaf', q: 'A clover leaf is full of carbon. Who munches it?', a: 'rabbit', w: ['ocean', 'fossil'], why: 'Eating moves carbon from plants into animals. Every bite you take moves carbon too.' },
          { at: 'rabbit', q: 'The rabbit leaves droppings in the grass. Who eats those?', a: 'microbes', w: ['engine', 'leaf'], why: 'Fungi and bacteria in the soil break down droppings, fallen leaves and old wood. They are nature’s recyclers.' },
          { at: 'microbes', q: 'The soil microbes use the carbon for energy. Where does it go when they breathe it out?', a: 'air', w: ['fossil', 'you'], why: 'Microbes breathe out carbon dioxide, just like you. Plants breathe out some too. Then leaves take it in again.' },
        ],
        [ // Level 3: the slow cycle and the fast change
          { at: 'air', q: 'Over 300 million years ago, huge swampy forests grew. What grew in those swamps and pulled carbon from the air?', a: 'leaf', w: ['engine', 'you'], why: 'Ancient plants stored carbon in their leaves, trunks and roots, just like plants do today.' },
          { at: 'leaf', q: 'Many plants fell into swamps and got buried before they rotted away. Over millions of years, they turned into…', a: 'fossil', w: ['rabbit', 'air'], why: 'Heat and pressure turned buried plants into coal. Oil and gas formed mostly from tiny sea creatures and algae.' },
          { at: 'fossil', q: 'Today people dig up coal, oil and gas. Where are they burned?', a: 'engine', w: ['leaf', 'microbes'], why: 'Power plants, cars and furnaces burn fossil fuels for energy.' },
          { at: 'engine', q: 'Burning joins the old carbon with oxygen. Where does the carbon dioxide go?', a: 'air', w: ['fossil', 'rabbit'], why: 'Carbon that was buried for millions of years goes back into the air in moments. Before factories, air had about 280 parts per million of carbon dioxide. Now it has more than 420.' },
          { at: 'air', q: 'Not all the extra carbon dioxide stays in the air. What soaks up more than a quarter of it?', a: 'ocean', w: ['engine', 'fossil'], why: 'The ocean soaks up more than a quarter, and land plants take up about a fifth. Together that’s about half. The rest builds up in the air and warms the planet.' },
        ],
      ],
      done: [
        'Air, leaf, you, air. You just followed the carbon cycle!',
        'Plants, animals and microbes pass carbon around and around.',
        'You traced the slow cycle and the fast change. The good news: people are already helping. They use wind and solar power instead of burning fuel, and they plant trees that pull carbon from the air.',
      ],
      more: [
        'About 18 of every 100 pounds of your body is carbon.',
        'Carbon dioxide is only about 4 of every 10,000 bits of air, but it matters a lot for keeping Earth warm.',
        'Diamonds and pencil “lead” (graphite) are pure carbon. Sugar and wood are built on a carbon backbone too.',
      ],
    },

    /* 3. Bean Root Bumps: tap each part of the bean plant picture. Hotspot ids: air, leaf, bumps, inside, soil, rot, lightning, corn.
       say[L-1] is null when that spot isn't shown at that level. */
    roots: {
      spots: [
        { id: 'air', name: 'The air', say: [
          'Air is mostly nitrogen gas: about 78 of every 100 bits of air. Plants need nitrogen to grow, but they can’t use it straight from the air.',
          'Nitrogen gas is two nitrogen atoms holding on very tightly. Plants and animals can’t break them apart. Only some tiny living things can.',
          'Nitrogen gas makes up about 78% of the air. To use it, living things need it “fixed”: pulled apart and joined to other atoms so it becomes plant food.',
        ] },
        { id: 'leaf', name: 'Bean leaves', say: [
          'Bean leaves are green and busy. They make the plant’s food from sunlight, and they need nitrogen to stay green and grow.',
          'Plants use nitrogen to build their proteins and the green stuff in leaves. A plant short on nitrogen turns pale yellow.',
          null,
        ] },
        { id: 'bumps', name: 'Root bumps', say: [
          'Look at the roots! Those little round bumps are not a sickness. They are homes for tiny helpers.',
          'The bumps are called nodules. Beans, peas, peanuts and clover all grow them. These plants are called legumes.',
          null,
        ] },
        { id: 'inside', name: 'Inside a bump', say: [
          'Inside each bump live millions of bacteria. They take nitrogen from the air in the soil and turn it into plant food.',
          'It’s a trade! The plant feeds the bacteria sugar, and the bacteria give the plant nitrogen it can use. A working bump is pink inside.',
          'The bacteria are called rhizobia. They turn nitrogen gas into ammonia, a form plants can use. Farmers can check if the bumps are working by cutting one open: pink or red inside means busy.',
        ] },
        { id: 'soil', name: 'The soil', say: [
          'When bean plants die, they leave some nitrogen in the soil. The next plants that grow there can use it.',
          'Soil is full of bacteria. Some of them turn leftover nitrogen into a form plant roots soak up easily.',
          'Soil bacteria change ammonia into nitrate, which roots take up easily. Other bacteria, in wet soil, turn nitrate back into nitrogen gas, and it returns to the air. The cycle closes.',
        ] },
        { id: 'rot', name: 'Fallen leaf', say: [
          null,
          'Fungi and bacteria break down fallen leaves. As they do, the nitrogen in the leaf goes back into the soil.',
          'Decomposers turn the nitrogen in dead leaves and droppings back into ammonia in the soil. Nothing is wasted.',
        ] },
        { id: 'lightning', name: 'Lightning', say: [
          null,
          null,
          'Lightning is so hot it can split nitrogen gas apart. Rain carries that nitrogen down to the soil. It’s only a small part of the fixing, though. Bacteria do much more.',
        ] },
        { id: 'corn', name: 'Corn next door', say: [
          null,
          null,
          'Many Ohio farmers switch a field between corn and soybeans from year to year. Soybeans are legumes. Field tests show corn planted after soybeans usually needs less nitrogen fertilizer.',
        ] },
      ],
      done: [
        'You found the tiny helpers in the bean roots!',
        'Bean plants and bacteria trade sugar for nitrogen. Teamwork!',
        'You followed nitrogen from the air, through bacteria and plants, and back to the air.',
      ],
    },

    /* 4. Cycle Sort: is it part of the water, carbon or nitrogen cycle? */
    sort: {
      bins: [
        { id: 'water', name: 'Water cycle', color: '#3E86B8' },
        { id: 'carbon', name: 'Carbon cycle', color: '#5B4636' },
        { id: 'nitrogen', name: 'Nitrogen cycle', color: '#6FAE5A' },
      ],
      cards: [
        { t: 'A puddle dries up in the sun', a: 'water', lv: 1, why: 'The water evaporated into the air.' },
        { t: 'Rain falls on the roof', a: 'water', lv: 1, why: 'That’s precipitation.' },
        { t: 'You breathe out the gas that leaves use to make food', a: 'carbon', lv: 1, why: 'That gas is carbon dioxide, and leaves take it in.' },
        { t: 'A log burns in a campfire', a: 'carbon', lv: 1, why: 'Burning wood sends carbon into the air as carbon dioxide.' },
        { t: 'Bacteria in bean-root bumps', a: 'nitrogen', lv: 1, why: 'They pull nitrogen from the air for the bean plant.' },
        { t: 'A cloud forms in the sky', a: 'water', lv: 1, why: 'Water vapor condensed into tiny drops.' },
        { t: 'A tree grows a new branch', a: 'carbon', lv: 1, why: 'The wood is built from carbon the tree took out of the air.' },
        { t: 'A farmer plants clover to feed the soil', a: 'nitrogen', lv: 1, why: 'Clover is a legume, so its root bumps add nitrogen to the soil.' },
        { t: 'Dew on the grass in the morning', a: 'water', lv: 2, why: 'Water vapor in the air condensed on the cool grass.' },
        { t: 'Snow melts into a creek', a: 'water', lv: 2, why: 'Melting snow sends stored water back on its way.' },
        { t: 'A car’s engine runs on gasoline', a: 'carbon', lv: 2, why: 'Gasoline comes from oil, and burning it adds carbon dioxide to the air.' },
        { t: 'A leaf makes sugar in the sunshine', a: 'carbon', lv: 2, why: 'Photosynthesis pulls carbon dioxide from the air.' },
        { t: 'Peas grow pink bumps on their roots', a: 'nitrogen', lv: 2, why: 'Pink bumps hold busy bacteria fixing nitrogen.' },
        { t: 'Pale yellow corn leaves that need fertilizer', a: 'nitrogen', lv: 2, why: 'Yellowing leaves are a common sign of too little nitrogen.' },
        { t: 'Tree leaves give off water vapor', a: 'water', lv: 2, why: 'That’s transpiration.' },
        { t: 'Lightning splits gas in the air', a: 'nitrogen', lv: 3, why: 'Lightning can split nitrogen gas so it can become plant food.' },
        { t: 'The ocean soaks up carbon dioxide', a: 'carbon', lv: 3, why: 'Carbon dioxide dissolves into seawater.' },
        { t: 'Coal formed from swamp plants buried long ago', a: 'carbon', lv: 3, why: 'Coal is ancient plant carbon, stored underground.' },
        { t: 'Soil bacteria in soggy ground turn nitrate back into nitrogen gas', a: 'nitrogen', lv: 3, why: 'This sends nitrogen back to the air and closes the cycle.' },
        { t: 'A well pumps up groundwater', a: 'water', lv: 3, why: 'Groundwater is water that soaked into the ground.' },
        { t: 'Ice in a glacier', a: 'water', lv: 3, why: 'Glaciers store water as ice, sometimes for thousands of years.' },
      ],
    },

    /* 5. Quick Quiz: 8 per level */
    quiz: [
      [ // Level 1
        { q: 'What makes water evaporate from the ocean?', a: 'The sun’s heat', w: ['The wind’s sound', 'The moon’s light'], why: 'The sun’s energy warms water and turns some of it into vapor.' },
        { q: 'A cloud is made of…', a: 'Tiny drops of water or ice', w: ['Smoke', 'Cotton'], why: 'Water vapor cools and condenses into tiny drops or ice crystals.' },
        { q: 'Rain, snow, sleet and hail are all called…', a: 'Precipitation', w: ['Evaporation', 'Pollination'], why: 'Precipitation is any water falling from clouds.' },
        { q: 'Where do rivers carry rainwater?', a: 'To lakes and the ocean', w: ['Up into the clouds', 'Into the sun'], why: 'Rivers flow downhill to lakes and oceans.' },
        { q: 'What gas do leaves take in to make food?', a: 'Carbon dioxide', w: ['Helium', 'Steam'], why: 'Plants use carbon dioxide, water and sunlight to make sugar.' },
        { q: 'When you breathe out, you give off…', a: 'Carbon dioxide', w: ['Nitrogen fertilizer', 'Rain'], why: 'Your body uses food for energy and breathes out carbon dioxide.' },
        { q: 'What lives inside the bumps on bean roots?', a: 'Tiny bacteria', w: ['Ants', 'Seeds'], why: 'The bacteria turn nitrogen from the air into plant food.' },
        { q: 'Most of the air is made of…', a: 'Nitrogen', w: ['Oxygen', 'Carbon dioxide'], why: 'About 78% of the air is nitrogen gas.' },
      ],
      [ // Level 2
        { q: 'Water vapor coming out of plant leaves is called…', a: 'Transpiration', w: ['Precipitation', 'Erosion'], why: 'Plants pull water up from the roots and release it from tiny holes in their leaves.' },
        { q: 'When ocean water evaporates, what stays behind?', a: 'The salt', w: ['The fish', 'The waves'], why: 'Only the water evaporates, so rain is fresh water.' },
        { q: 'Water that sinks deep into the ground and fills the spaces between sand and rock is…', a: 'Groundwater', w: ['A cloud', 'Runoff'], why: 'Wells and springs get their water from groundwater.' },
        { q: 'Which plants grow root bumps with nitrogen bacteria?', a: 'Beans, peas and clover', w: ['Pine trees and ferns', 'Mushrooms and moss'], why: 'These plants are legumes, which partner with these bacteria.' },
        { q: 'What does a bean plant give its root bacteria?', a: 'Sugar', w: ['Salt', 'Sand'], why: 'It’s a trade: sugar for the bacteria, nitrogen for the plant.' },
        { q: 'Who breaks down fallen leaves and puts carbon and nitrogen back to work?', a: 'Fungi and bacteria', w: ['Clouds', 'Rocks'], why: 'Decomposers are nature’s recyclers.' },
        { q: 'Photosynthesis gives off which gas?', a: 'Oxygen', w: ['Carbon dioxide', 'Nitrogen'], why: 'Plants release oxygen when they make sugar.' },
        { q: 'A plant that doesn’t get enough nitrogen often has…', a: 'Pale yellow leaves', w: ['Purple flowers', 'Extra-tall stems'], why: 'Plants need nitrogen to make the green stuff in leaves.' },
      ],
      [ // Level 3
        { q: 'Water vapor needs something to condense on. What?', a: 'Tiny specks of dust, salt or smoke', w: ['Birds', 'Sunbeams'], why: 'These specks give vapor a surface to form droplets on.' },
        { q: 'About how many cloud droplets make one raindrop?', a: 'About a million', w: ['About ten', 'About a hundred'], why: 'Cloud droplets are tiny, so it takes about a million joining together.' },
        { q: 'The Ohio River flows into which river?', a: 'The Mississippi', w: ['The Colorado', 'The Hudson'], why: 'They meet at Cairo, Illinois.' },
        { q: 'Coal formed mostly from…', a: 'Plants buried millions of years ago', w: ['Melted rocks from volcanoes', 'Old rainwater'], why: 'Heat and pressure turned buried swamp plants into coal.' },
        { q: 'Before factories, air had about 280 parts per million of carbon dioxide. Today it has…', a: 'More than 420', w: ['About 100', 'About 280, the same'], why: 'Burning fossil fuels has added carbon dioxide faster than nature removes it.' },
        { q: 'About what share of the extra carbon dioxide from people does the ocean soak up?', a: 'More than a quarter', w: ['All of it', 'None of it'], why: 'The ocean takes more than a quarter and land plants about a fifth. Together that’s about half.' },
        { q: 'The bacteria in bean-root bumps turn nitrogen gas into…', a: 'Ammonia, a kind of plant food', w: ['Oxygen', 'Sugar'], why: 'Ammonia is a form of nitrogen plants can use.' },
        { q: 'How do farmers use the nitrogen cycle when they switch a field from soybeans to corn?', a: 'The corn usually needs less fertilizer', w: ['The corn grows without sunlight', 'The soybeans turn into corn'], why: 'Soybeans are legumes, and field tests show the next corn crop usually needs less nitrogen fertilizer.' },
      ],
    ],

    /* 6. Paper Mission: Water Cycle in a Bag (fact-checked Nov 10: sealed, don't open or drink, throw out after a week) */
    mission: {
      title: 'Water Cycle in a Bag',
      time: '10 minutes to make, then a week of watching',
      where: 'A sunny window, with a grown-up',
      supplies: ['A clear zip-top bag', 'A little water (about ¼ cup)', 'Strong tape', 'A permanent marker', 'Blue food coloring (optional)', 'Paper and a pencil'],
      steps: [
        ['The water stays sealed in the bag the whole time. Don’t open it or drink it, and throw the bag away after one week.',
         'With the marker, draw a sun and a cloud near the top of the bag and some waves near the bottom.',
         'Pour in about ¼ cup of water. Add one drop of blue coloring if you like. Seal the zipper, then put a strip of tape over it so it can’t leak.',
         'Ask a grown-up to tape the bag flat to a sunny window, water at the bottom. Tape can peel paint and colored water can stain, so a grown-up takes it down too.',
         'Check after a few hours and again the next day. Look for fog and tiny drops near the top, drops sliding down like rain, and drops on the side touching the window.',
         'Draw what you see and label it: evaporation, condensation, precipitation.'],
        ['The water stays sealed in the bag the whole time. Don’t open it or drink it, and throw the bag away after one week.',
         'Make the bag the same way: draw a sun, a cloud and waves, add about ¼ cup of water, seal the zipper and tape over it. A grown-up tapes it to a sunny window and takes it down later.',
         'Mark the water line on the bag with the marker.',
         'Check three times a day for three days: morning, after school and bedtime. Write down how foggy the top is (none, a little, a lot).',
         'Which time of day had the most drops at the top? Why do you think so?',
         'Draw the cycle on paper with arrows, and label where the energy comes from.'],
        ['The water stays sealed in the bag the whole time. Don’t open it or drink it, and throw the bags away after one week.',
         'Make two bags exactly the same way, with the same amount of water. Seal each zipper and tape over it.',
         'A grown-up tapes one to a sunny window and the other to a window that stays in the shade, and takes them down later.',
         'Guess first: which bag will make more drops? Write your guess down.',
         'Check both bags at the same times each day for three days and record what you see in a table.',
         'Was your guess right? Write one sentence about what the sun does in the water cycle.'],
      ],
      why: 'The sun warms the water so some evaporates. The vapor cools on the bag near the top and condenses into drops, which slide back down. The water never leaves the bag, so it goes round and round, just like Earth’s water.',
    },
  },

  /* ================= Zone 2: Weather and Climate ================= */
  weather: {
    hello: [
      'Welcome to the Weather Bridge! Weather is what the sky is doing today. Climate is what it usually does, year after year. Let’s look at both.',
      'From up here we watch the weather every day, and we keep records. Long records show the climate, and how it’s changing.',
      'Today we read real measurements: carbon dioxide from a mountaintop in Hawaii and temperatures from the Cincinnati airport. Then we decide what they mean.',
    ],
    stations: [
      { id: 'wvc', title: 'Weather or Climate?', blurb: 'Is it about today, or about what usually happens?', badge: 'Sky Sorter' },
      { id: 'blanket', title: 'Greenhouse Blanket', blurb: 'See how a blanket of gases keeps Earth warm.', badge: 'Blanket Expert' },
      { id: 'curve', title: 'The Carbon Dioxide Curve', blurb: 'Read a real line graph from 1959 to 2025.', badge: 'Curve Reader' },
      { id: 'stripes', title: 'Cincinnati Temperatures', blurb: 'Compare seven decades of real Cincinnati weather.', badge: 'Hometown Climate Detective' },
      { id: 'quiz', title: 'Quick Quiz', blurb: 'Eight questions at your level.', badge: 'Weather Bridge Expert' },
      { id: 'mission', title: 'Paper Mission: Weather Log', blurb: 'Make a rain gauge and keep a week of weather.', badge: 'Weather Watcher', paper: true },
    ],

    /* 1. Weather or Climate? Cards sort into two bins. */
    wvc: {
      bins: [
        { id: 'weather', name: 'Weather (today, this week)', color: '#3E86B8' },
        { id: 'climate', name: 'Climate (usually, over many years)', color: '#B4562A' },
      ],
      hint: { weather: 'Is it about one day or one week?', climate: 'Is it about what usually happens, over many years?' },
      cards: [
        { t: 'It’s raining at recess today', a: 'weather', lv: 1, why: 'One day’s rain is weather.' },
        { t: 'Cincinnati usually gets snow in winter', a: 'climate', lv: 1, why: '“Usually” means it happens year after year. That’s climate.' },
        { t: 'Tomorrow will be sunny and windy', a: 'weather', lv: 1, why: 'A forecast for tomorrow is about weather.' },
        { t: 'July is usually the hottest month in Ohio', a: 'climate', lv: 1, why: 'It’s true most years, so it’s climate.' },
        { t: 'A thunderstorm rolled in this afternoon', a: 'weather', lv: 1, why: 'One storm, one afternoon: weather.' },
        { t: 'Deserts get very little rain most years', a: 'climate', lv: 1, why: 'It describes what usually happens, so it’s climate.' },
        { t: 'It was 20 degrees this morning', a: 'weather', lv: 1, why: 'One morning’s temperature is weather.' },
        { t: 'Rainforests are warm and wet all year', a: 'climate', lv: 1, why: 'That’s what rainforests are like year after year: climate.' },
        { t: 'The weekend forecast says a cold front is coming', a: 'weather', lv: 2, why: 'A cold front passing through is weather.' },
        { t: 'Ohio’s average yearly rain over 30 years', a: 'climate', lv: 2, why: 'Averages over many years describe climate.' },
        { t: 'Fog on the river this morning', a: 'weather', lv: 2, why: 'Fog one morning is weather.' },
        { t: 'Cincinnati has fewer freezing nights a year than in the 1960s', a: 'climate', lv: 2, why: 'A change over decades is a change in climate.' },
        { t: 'Hail fell for five minutes', a: 'weather', lv: 2, why: 'A short burst of hail is weather.' },
        { t: 'Antarctica stays cold all year', a: 'climate', lv: 2, why: 'It’s cold year after year, so it’s climate.' },
        { t: 'One cold week in a warm year', a: 'weather', lv: 3, why: 'A week is weather. One cold week doesn’t change the climate.' },
        { t: 'The 30-year normal temperature for November', a: 'climate', lv: 3, why: 'Weather scientists average 30 years to describe climate. These averages are called normals.' },
        { t: 'Earth’s average temperature rising since the 1800s', a: 'climate', lv: 3, why: 'A long-term change in the average is climate change.' },
        { t: 'A heat wave this week', a: 'weather', lv: 3, why: 'A single heat wave is weather. Many more heat waves over many years would be a climate change.' },
      ],
    },

    /* 2. Greenhouse Blanket: three settings for the blanket of greenhouse gases. */
    blanket: {
      settings: [
        { id: 'none', name: 'No blanket', thick: 0, temp: 'about 0°F', say: [
          'With no greenhouse gases at all, Earth would be about 0°F on average. Brr! Oceans would freeze.',
          'Without greenhouse gases, the warmth from sunlight would escape to space. Earth’s average would be about 0°F, way below freezing.',
          'Scientists calculate that with no greenhouse gases, Earth’s average would be about 0°F (−18°C). The greenhouse effect itself is natural and keeps us alive.',
        ] },
        { id: 'natural', name: 'Natural blanket (1800s)', thick: 1, temp: 'about 57°F', say: [
          'A thin blanket of gases like carbon dioxide and water vapor holds in some warmth. Earth stays just right for life.',
          'Sunlight warms the ground. The ground gives off heat. Greenhouse gases catch some of that heat and send it back down. In the 1800s, Earth’s average was about 57°F.',
          'Before factories, carbon dioxide was about 280 parts per million. Earth’s average was about 57°F (14°C). Water vapor, carbon dioxide and methane did the trapping.',
        ] },
        { id: 'thick', name: 'Thicker blanket (today)', thick: 2, temp: 'more than 2°F warmer', say: [
          'Burning coal, oil and gas makes the blanket thicker. A thicker blanket holds in more heat, so Earth is warming.',
          'Today there’s more carbon dioxide in the air, so more heat gets caught. Earth’s average is more than 2°F warmer than in the 1800s.',
          'Carbon dioxide is now about 427 parts per million, about half again as much as in the 1800s. Earth is now more than 2°F (over 1°C) warmer on average, and the extra heat changes weather around the world.',
        ] },
      ],
      check: [
        { q: 'What does the greenhouse blanket do?', a: 'Keeps some warmth in', w: ['Makes it rain', 'Blocks all sunlight'], why: 'Greenhouse gases hold in some of the heat the ground gives off.' },
        { q: 'Why is the blanket getting thicker?', a: 'People burn coal, oil and gas', w: ['The sun is getting closer', 'Clouds are getting heavier'], why: 'Burning fossil fuels adds carbon dioxide to the air.' },
        { q: 'Is the greenhouse effect bad?', a: 'No, we need it, but too much makes Earth too warm', w: ['Yes, we should get rid of all of it', 'It doesn’t do anything'], why: 'Without it Earth would be about 0°F. The problem is making the blanket thicker.' },
      ],
      done: [
        'You found out how the greenhouse blanket works!',
        'Thin blanket: just right. Thicker blanket: warmer. You’ve got it.',
        'You can explain the greenhouse effect better than most grown-ups!',
      ],
      more: [
        'The gases aren’t a layer up high. They’re mixed all through the air, like the dots in the picture.',
        'A real greenhouse, a glass house for plants, stays warm inside. That’s where the name comes from, though the gases work a bit differently than glass.',
        'Water vapor is a greenhouse gas too. Warmer air can hold more of it.',
        'Good news: people are switching to wind and solar power, which don’t burn anything.',
      ],
    },

    /* 3. The CO₂ curve: NOAA Global Monitoring Laboratory, Mauna Loa Observatory, Hawaii, annual means (ppm).
       1959–2023 from co2_annmean_mlo.txt; 2024 (424.61) and 2025 (427.35) as published by NOAA Climate.gov. All 67 values re-checked against the Oct 2026 NOAA file (fact check Nov 15).
       Dec 2022 to mid-2023 NOAA measured at nearby Maunakea after the Mauna Loa eruption; "a mountain in Hawaii" stays true. */
    curve: {
      source: 'NOAA Global Monitoring Laboratory, Mauna Loa Observatory, Hawaii: yearly averages, 1959 to 2025.',
      data: [[1959,315.98],[1960,316.91],[1961,317.64],[1962,318.45],[1963,318.99],[1964,319.62],[1965,320.04],[1966,321.37],[1967,322.18],[1968,323.05],[1969,324.62],
        [1970,325.68],[1971,326.32],[1972,327.46],[1973,329.68],[1974,330.19],[1975,331.13],[1976,332.03],[1977,333.84],[1978,335.41],[1979,336.84],
        [1980,338.76],[1981,340.12],[1982,341.48],[1983,343.15],[1984,344.87],[1985,346.35],[1986,347.61],[1987,349.31],[1988,351.69],[1989,353.20],
        [1990,354.45],[1991,355.70],[1992,356.54],[1993,357.21],[1994,358.96],[1995,360.97],[1996,362.74],[1997,363.88],[1998,366.84],[1999,368.54],
        [2000,369.71],[2001,371.32],[2002,373.45],[2003,375.98],[2004,377.70],[2005,379.98],[2006,382.09],[2007,384.02],[2008,385.83],[2009,387.64],
        [2010,390.10],[2011,391.85],[2012,394.06],[2013,396.74],[2014,398.81],[2015,401.01],[2016,404.41],[2017,406.76],[2018,408.72],[2019,411.65],
        [2020,414.21],[2021,416.41],[2022,418.53],[2023,421.08],[2024,424.61],[2025,427.35]],
      tasks: [
        [ // Level 1
          { q: 'Tap the line to read it. About how much carbon dioxide was in the air in 1959?', a: 'About 316', w: ['About 427', 'About 100'], why: 'In 1959 it was about 316 parts per million. That means 316 out of every million bits of air.', mark: 1959 },
          { q: 'About how much in 2025?', a: 'About 427', w: ['About 316', 'About 280'], why: 'In 2025 it was about 427 parts per million.', mark: 2025 },
          { q: 'Which way does the line go?', a: 'Up, every year', w: ['Down', 'Up and down, ending the same'], why: 'Every year since 1959, there has been more carbon dioxide than the year before.' },
        ],
        [ // Level 2
          { q: 'In which year did the yearly average first go over 400?', a: '2015', w: ['1990', '2025'], why: 'The yearly average reached about 401 in 2015.', mark: 2015 },
          { q: 'About how much did it go up from 1959 to 2025?', a: 'About 111', w: ['About 11', 'About 400'], why: '427 minus 316 is about 111 parts per million.' },
          { q: 'Where was it measured?', a: 'On a mountain in Hawaii', w: ['In a Cincinnati school', 'On the Moon'], why: 'Mauna Loa Observatory sits high on a volcano in the middle of the Pacific, far from cities, so it measures well-mixed air.' },
        ],
        [ // Level 3
          { q: 'In the 1960s it rose less than 1 part per million a year. About how fast in the last ten years?', a: 'About 2½ a year', w: ['Less than 1 a year, the same', 'It stopped rising'], why: 'From 2015 to 2025 it rose about 26 parts per million: about 2½ a year. The line is getting steeper.', mark: 2015 },
          { q: 'Before factories, air had about 280 parts per million. How much higher is 2025?', a: 'About half again as much', w: ['About the same', 'About ten times as much'], why: '427 is about 1½ times 280.' },
          { q: 'Why does the line keep going up?', a: 'People add carbon dioxide faster than nature removes it', w: ['Volcanoes in Hawaii are erupting more', 'The thermometer is broken'], why: 'Burning fossil fuels adds more each year than oceans and plants can take back.' },
        ],
      ],
      done: [
        'You read a real graph made by real scientists!',
        'You found 400 and measured the climb. Nice reading!',
        'You saw the line get steeper. That’s why people are working hard to burn less.',
      ],
    },

    /* 4. Cincinnati Temperatures: Cincinnati/Northern Kentucky International Airport, decade averages (°F) from NOAA NCEI Global Summary of the Year,
       as tabulated by Current Results. freeze = days a year with a low at or below 32°F. */
    stripes: {
      source: 'NOAA weather records for the Cincinnati/Northern Kentucky airport, averaged by decade.',
      decades: [
        { d: '1950s', hi: 64.1, lo: 44.4, freeze: 105 },
        { d: '1960s', hi: 63.4, lo: 42.8, freeze: 112 },
        { d: '1970s', hi: 62.9, lo: 43.3, freeze: 108 },
        { d: '1980s', hi: 63.4, lo: 43.6, freeze: 108 },
        { d: '1990s', hi: 63.9, lo: 44.4, freeze: 100 },
        { d: '2000s', hi: 63.9, lo: 44.8, freeze: 102 },
        { d: '2010s', hi: 64.9, lo: 45.7, freeze: 99 },
      ],
      tasks: [
        [ // Level 1
          { q: 'Tap the stripes. Which decade was warmest?', a: '2010s', w: ['1960s', '1970s'], why: 'The 2010s had the warmest average: about 55°F.' },
          { q: 'Which decades were coolest?', a: '1960s and 1970s', w: ['2000s and 2010s', '1990s and 2000s'], why: 'Both averaged about 53°F.' },
          { q: 'What do the red stripes mean?', a: 'Warmer decades', w: ['Rainier decades', 'Windier decades'], why: 'Blue is cooler than the 70-year average and red is warmer. Darker means farther from average.' },
        ],
        [ // Level 2
          { q: 'How many freezing nights a year in the 1960s?', a: '112', w: ['99', '32'], why: 'The 1960s averaged 112 nights a year at or below freezing.' },
          { q: 'How many fewer in the 2010s than in the 1960s?', a: '13 fewer', w: ['13 more', 'The same'], why: '112 minus 99 is 13 fewer freezing nights a year.' },
          { q: 'Did the nights or the days warm up more from the 1960s to the 2010s?', a: 'The nights', w: ['The days', 'Neither'], why: 'Average lows rose 2.9°F. Average highs rose 1.5°F.' },
        ],
        [ // Level 3
          { q: 'The 1950s were warm too. What does that show?', a: 'Climate wiggles, so we need long records to see a trend', w: ['Cincinnati isn’t getting warmer', 'The 1950s numbers are wrong'], why: 'Decades go up and down. Across 70 years, Cincinnati’s lows have warmed, and the 2010s were the warmest decade.' },
          { q: 'The 2010s averaged about 2°F warmer than the 1960s. Why does a small number matter?', a: 'Small changes in the average add up to fewer freezing nights', w: ['It doesn’t matter', 'It means every day was 2°F warmer'], why: 'A small change in a 10-year average adds up to fewer freezing nights and more warm days.' },
          { q: 'Why use a 10-year average instead of one year?', a: 'One year can be odd; ten years shows the climate', w: ['One year has no weather', 'Ten years is easier to measure'], why: 'One cold or hot year is weather. Long averages show the climate.' },
        ],
      ],
      done: [
        'You compared seventy years of hometown weather!',
        'You counted freezing nights like a real climate scientist.',
        'You spotted the wiggles and the trend. That’s real science thinking.',
      ],
    },

    /* 5. Quick Quiz: 8 per level */
    quiz: [
      [ // Level 1
        { q: 'Weather is…', a: 'What the sky is doing now', w: ['What the sky usually does', 'Only rain'], why: 'Weather is today: sun, rain, wind and temperature.' },
        { q: 'Climate is…', a: 'The usual weather over many years', w: ['Today’s weather', 'A kind of cloud'], why: 'Climate is the long average.' },
        { q: 'Which is a greenhouse gas?', a: 'Carbon dioxide', w: ['Oxygen', 'Helium'], why: 'Carbon dioxide helps trap heat.' },
        { q: 'Without any greenhouse gases, Earth would be…', a: 'Much colder', w: ['Much hotter', 'Just the same'], why: 'Earth would average about 0°F.' },
        { q: 'What makes the greenhouse blanket thicker?', a: 'Burning coal, oil and gas', w: ['Planting trees', 'Riding bikes'], why: 'Burning fossil fuels adds carbon dioxide.' },
        { q: 'A rain gauge measures…', a: 'How much rain fell', w: ['How hot it is', 'How fast the wind blows'], why: 'You read the depth of water with a ruler.' },
        { q: 'Which is a way to help?', a: 'Use wind and solar power', w: ['Leave the lights on', 'Drive everywhere'], why: 'Wind and solar make electricity without burning anything.' },
        { q: 'In Cincinnati, the warmest decade on our chart was…', a: 'The 2010s', w: ['The 1960s', 'The 1970s'], why: 'The 2010s averaged about 55°F.' },
      ],
      [ // Level 2
        { q: 'What do greenhouse gases catch?', a: 'Heat given off by the ground', w: ['Raindrops', 'Moonlight'], why: 'Sunlight warms the ground, the ground gives off heat, and the gases catch some of it.' },
        { q: 'Weather scientists average how many years to make a “normal”?', a: '30', w: ['1', '3'], why: 'Climate normals are 30-year averages.' },
        { q: 'Where is the famous carbon dioxide record measured?', a: 'Mauna Loa, Hawaii', w: ['Mount Everest', 'The North Pole'], why: 'Measurements began there in 1958.' },
        { q: 'Carbon dioxide in 2025 was about…', a: '427 parts per million', w: ['280 parts per million', '1,000 parts per million'], why: 'It was about 316 when the record started in 1959.' },
        { q: 'Which warmed more in Cincinnati since the 1960s?', a: 'Nighttime lows', w: ['Daytime highs', 'Neither'], why: 'Lows rose about 3°F; highs about 1.5°F.' },
        { q: 'Water vapor is…', a: 'A greenhouse gas too', w: ['Not a gas', 'Bad for clouds'], why: 'Warmer air can hold more water vapor, which traps more heat.' },
        { q: 'Earth today is about how much warmer than in the 1800s?', a: 'A little more than 2°F', w: ['About 20°F', 'About the same'], why: 'A couple of degrees across the whole planet is a big change.' },
        { q: 'One cold winter means…', a: 'Nothing about climate on its own', w: ['Climate change is over', 'The greenhouse effect stopped'], why: 'One season is weather. Climate is the long pattern.' },
      ],
      [ // Level 3
        { q: 'Before factories, carbon dioxide was about 280 ppm. 2025 was about 427. That’s about…', a: 'Half again as much', w: ['Twice as much', 'The same'], why: '427 is about 1½ times 280.' },
        { q: 'How fast has carbon dioxide risen over the last ten years?', a: 'About 2½ ppm a year', w: ['Less than 1 ppm a year', 'It stopped rising'], why: 'Faster than in the 1960s, when it rose less than 1 a year.' },
        { q: 'Why measure carbon dioxide on a mountain in the middle of the ocean?', a: 'The air there is far from cities and well mixed', w: ['It’s the closest place to space', 'The volcano makes carbon dioxide to measure'], why: 'Scientists remove volcano and local effects to measure the background air.' },
        { q: 'Without greenhouse gases, Earth’s average would be about…', a: '0°F', w: ['57°F', '100°F'], why: 'About −18°C. The natural greenhouse effect keeps Earth livable.' },
        { q: 'In Cincinnati, freezing nights went from 112 a year (1960s) to…', a: '99 a year (2010s)', w: ['150 a year', '0 a year'], why: 'About 13 fewer freezing nights a year.' },
        { q: 'The 1950s were nearly as warm as the 2000s in Cincinnati. A good scientist says…', a: 'Look at the whole long record, not one decade', w: ['So nothing is changing', 'Throw out the 1950s'], why: 'Natural wiggles are real. Trends show up over long records and many places.' },
        { q: 'Which gas is the biggest human-made cause of extra warming?', a: 'Carbon dioxide', w: ['Oxygen', 'Nitrogen'], why: 'Most of it comes from burning fossil fuels.' },
        { q: 'What could slow the rise in the curve?', a: 'Burning less coal, oil and gas', w: ['Measuring less often', 'Building more highways'], why: 'Less burning means less carbon dioxide added each year.' },
      ],
    ],

    /* 6. Paper Mission: Weather Log with a homemade rain gauge (fact-checked Nov 10: straight-sided plastic container and a ruler). */
    mission: {
      title: 'Weather Log',
      grownups: { text: 'Cincinnati Climate Report (National Weather Service, Wilmington OH office): today’s real and normal high, low and rain', url: 'https://forecast.weather.gov/product.php?site=ILN&product=CLI&issuedby=CVG' },
      time: '15 minutes to set up, then 5 minutes a day for a week',
      where: 'Outside in an open spot, with a grown-up',
      supplies: ['A clear plastic container with straight sides and a flat bottom', 'A ruler', 'A few stones or some tape to keep it from tipping', 'Paper and a pencil', 'A grown-up with a phone or computer'],
      steps: [
        ['Check your gauge only when there’s no thunder or lightning. If you hear thunder, go inside and wait 30 minutes after the last rumble. Empty the gauge every day, even if it didn’t rain, so mosquitoes can’t lay eggs in it. If it will freeze tonight, bring the gauge inside so it won’t crack.',
         'With a grown-up, put the container outside in an open spot, away from roofs, trees and drips, where it won’t get kicked or stepped on. Put stones around it so it won’t tip.',
         'Make a chart with 7 days. Each afternoon, write down: sunny, cloudy, rainy or snowy, and if it was warm or cold.',
         'After rain, stand the ruler straight in the container and read how deep the water is. Write it down, then empty the container. If it snowed, let the snow melt inside first, then measure.',
         'At the end of the week, count: how many sunny days? How many rainy days?',
         'Was this week’s weather the same as the climate? Ask a grown-up what usually happens this time of year here.'],
        ['Check your gauge only when there’s no thunder or lightning. If you hear thunder, go inside and wait 30 minutes after the last rumble. Empty the gauge every day, even if it didn’t rain, so mosquitoes can’t lay eggs in it. If it will freeze tonight, bring the gauge inside so it won’t crack.',
         'Set up the gauge the same way: open spot, away from roofs, trees and drips, held steady with stones.',
         'Each day at the same time, write down the sky, the rain in the gauge (then empty it), and the temperature from a weather app or a thermometer.',
         'Add up all the rain for the week.',
         'With a grown-up, open the National Weather Service Climate Report for Cincinnati (the link is in the Grown-ups area). Find the NORMAL rain for today. Times 7 is about a normal week. Was your week wetter or drier?',
         'Draw a bar graph of your rain for each day.'],
        ['Check your gauge only when there’s no thunder or lightning. If you hear thunder, go inside and wait 30 minutes after the last rumble. Empty the gauge every day, even if it didn’t rain, so mosquitoes can’t lay eggs in it. If it will freeze tonight, bring the gauge inside so it won’t crack.',
         'Set up the gauge the same way: open spot, away from roofs, trees and drips, held steady with stones.',
         'Each day at the same time, record the sky, the rain (then empty the gauge) and the wind.',
         'Each day, a grown-up opens the Cincinnati Climate Report (the link is in the Grown-ups area). Copy the real HIGH and LOW for yesterday, and the NORMAL high and low.',
         'Make a table: the real highs and lows next to the normals. How many days were above normal? How many below?',
         'Write two sentences: Was your week warmer or cooler than normal? Can one week tell you if the climate is changing? Why or why not?'],
      ],
      why: 'Weather changes every day, so one week can be wetter, drier, warmer or cooler than normal. Normals are 30-year averages. Climate scientists compare many years of records like yours to see if the climate is changing.',
    },
  },

  /* ================= Zone 3: Soil ================= */
  soil: {
    hello: [
      'Hi, I’m Kai! Down here at the Sample Winch we pull up tubes of dirt. Soil scientists call it soil, and it’s full of surprises.',
      'Soil is broken-down rock, rotted plants, air, water and lots of living things, all mixed together. Let’s pull up a sample and look.',
      'Soil takes hundreds of years to form and can wash away in one storm. Let’s read its layers, meet who lives in it, and learn how farmers protect it.',
    ],
    stations: [
      { id: 'core', title: 'Soil Core', blurb: 'Pull up a core and read its layers, top to bottom.', badge: 'Core Sampler' },
      { id: 'spoon', title: 'Life in a Spoonful', blurb: 'Zoom into one spoonful of soil. Who’s in there?', badge: 'Spoonful Spotter' },
      { id: 'grains', title: 'Sand, Silt or Clay?', blurb: 'Sort clues into the three grain sizes.', badge: 'Grain Sorter' },
      { id: 'clock', title: 'The Soil Clock', blurb: 'Watch bare rock slowly become soil.', badge: 'Soil Timekeeper' },
      { id: 'quiz', title: 'Quick Quiz', blurb: 'Eight questions at your level.', badge: 'Sample Winch Expert' },
      { id: 'mission', title: 'Paper Mission: Soil in a Jar', blurb: 'Shake soil in water and watch the layers settle.', badge: 'Jar Scientist', paper: true },
    ],

    /* 1. Soil Core: layers of a soil pit wall, top to bottom. say[L-1] null = not shown at that level.
       Letters are the soil scientists' horizon names (O, A, B, C, R). */
    core: {
      layers: [
        { id: 'O', name: 'Leaf layer', letter: 'O', say: [
          'On top are fallen leaves, twigs and bits of old plants. They slowly rot and feed the soil below.',
          'Fallen leaves and twigs rot here. Fungi and bacteria break them down into dark, crumbly stuff called humus.',
          'The O layer is mostly organic matter: fallen leaves and twigs breaking down into humus. In a forest it can be a few inches thick. In a mowed lawn it may be almost missing.',
        ] },
        { id: 'A', name: 'Topsoil', letter: 'A', say: [
          'Topsoil is dark and soft. Most roots, worms and tiny living things live here. It’s the best soil for growing food.',
          'Topsoil is dark because it’s mixed with humus. It holds water and plant food, and it’s where most soil life lives. It’s often less than a foot deep.',
          'The A layer is topsoil: minerals mixed with humus. It’s the richest, most alive layer, and the one farms depend on. It’s also the layer that wind and water can carry away.',
        ] },
        { id: 'B', name: 'Subsoil', letter: 'B', say: [
          'Subsoil is lighter and harder. It has more clay and fewer roots.',
          'Rain slowly carries clay and minerals down from the topsoil, and they pile up in the subsoil. That’s why it’s often orange, red or brown, and sticky.',
          'In the B layer, clay, iron and other minerals washed down from above collect. Iron gives it orange and red colors. In Clermont County the subsoil is often clay that drains slowly, so soils stay wet after rain.',
        ] },
        { id: 'C', name: 'Broken rock', letter: 'C', say: [
          null,
          'Below the subsoil are chunks of broken rock. This is what the soil above was made from, a little at a time.',
          'The C layer is the parent material: broken rock, or material dropped by glaciers or rivers. Over much of Clermont County, glaciers long ago left a thick, dense blanket of clay, sand and pebbles called till. Wind-blown silt (loess) settled on top.',
        ] },
        { id: 'R', name: 'Bedrock', letter: 'R', say: [
          'At the very bottom is solid rock, called bedrock. Soil is made from rock that breaks into tiny pieces.',
          'Bedrock is solid rock deep down. Rain, ice and roots crack it a tiny bit at a time.',
          'The R layer is bedrock. Under Cincinnati and Clermont County it’s mostly limestone and shale that formed on the floor of a shallow sea about 450 million years ago. It’s full of fossil shells.',
        ] },
      ],
      tasks: [
        [ { q: 'Which layer is best for growing food?', a: 'Topsoil', w: ['Bedrock', 'Subsoil'], why: 'Topsoil is dark, soft and full of life.' },
          { q: 'What is soil made from, a little at a time?', a: 'Rock that breaks into tiny pieces', w: ['Melted snow', 'Old plastic'], why: 'Rain, ice and roots break rock into tiny grains. Rotting plants mix in.' } ],
        [ { q: 'Why is topsoil darker than subsoil?', a: 'It’s mixed with humus from rotted plants', w: ['It’s wetter from rain', 'It’s made of different rock'], why: 'Humus is dark, crumbly, rotted plant material.' },
          { q: 'Why does subsoil have more clay?', a: 'Rain carries clay down from above', w: ['Worms bring it from the bedrock', 'Clay falls from the sky'], why: 'Over many years, water moves tiny clay bits downward.' } ],
        [ { q: 'What formed the bedrock under Cincinnati?', a: 'The floor of a shallow sea, about 450 million years ago', w: ['A volcano last century', 'A glacier last year'], why: 'It’s limestone and shale, full of fossil seashells.' },
          { q: 'Which layer do wind and water carry away first when ground is bare?', a: 'Topsoil', w: ['Bedrock', 'The C layer'], why: 'Topsoil is on top, so it goes first, and it takes hundreds of years to build back.' } ],
      ],
      done: [
        'You read the whole soil core, top to bottom!',
        'Leaves, topsoil, subsoil, rock: you know how the layers fit together.',
        'O, A, B, C, R. You read the core like a soil scientist!',
      ],
    },

    /* 2. Life in a Spoonful: a zoom ladder (hand lens x10, microscope x100, strong microscope x1,000) so each thing is seen at its real size.
       Spots shown per level (null = hidden); z is the zoom a spot lives at. */
    spoon: {
      zooms: [
        { z: 10, name: 'Hand lens ×10', view: 'This circle is about as wide as a pencil eraser.' },
        { z: 100, name: 'Microscope ×100', view: 'This circle is about as wide as one big grain of sand.' },
        { z: 1000, name: 'Strong microscope ×1,000', view: 'This circle is about as wide as one hair.' },
      ],
      spots: [
        { id: 'grains', z: 10, name: 'Rock grains', say: [
          'The big shapes are tiny grains of rock: sand, silt and clay. They make up about half of soil.',
          'Mineral grains are broken-down rock. In good garden soil they’re a bit less than half of everything in the spoon.',
          'Healthy soil is roughly 45% minerals, 25% air, 25% water and 5% organic matter. The grains are the minerals.',
        ] },
        { id: 'air', z: 10, name: 'Air spaces', say: [
          'Between the grains are little spaces full of air. Roots and soil creatures need air to breathe.',
          'About a quarter of good soil is air. Roots need oxygen from these spaces.',
          'Air fills about 25% of healthy soil. Packed-down soil, like a path walked on every day, loses its air spaces and roots struggle.',
        ] },
        { id: 'water', z: 100, name: 'Water', say: [
          'Some spaces hold water. Plants drink it through their roots.',
          'Water clings to the grains in thin films. Roots soak it up between rains.',
          'Water fills about another 25%. Clay holds water tightly; sand lets it drain fast.',
        ] },
        { id: 'humus', z: 10, name: 'Humus', say: [
          'The dark crumbs are humus: rotted leaves and plants. It feeds the soil and holds water like a sponge.',
          'Humus is what’s left after fungi and bacteria break down dead plants. It stores plant food and water.',
          'Organic matter is only about 5% of healthy soil, but it holds a lot of water and nutrients, and it stores carbon.',
        ] },
        { id: 'bacteria', z: 1000, name: 'Bacteria', say: [
          'The little rods are bacteria. Even zoomed in 1,000 times they look small! One teaspoon of healthy soil can hold up to a billion of them.',
          'Bacteria break down dead things and turn them back into plant food. Remember the bean-root helpers on the Cloud Deck? They live in soil too.',
          'A teaspoon of healthy soil can hold 100 million to 1 billion bacteria, plus several yards of fungus threads. Each one is about a thousandth of a millimeter wide. They recycle carbon and nitrogen.',
        ] },
        { id: 'fungi', z: 100, name: 'Fungus threads', say: [
          null,
          'The white threads are fungi. They spread through soil like tiny roots and break down tough things like wood.',
          'Many fungi team up with plant roots. The threads bring the plant water and minerals, and the plant gives them sugar. It’s a trade, like the bean roots and their bacteria.',
        ] },
        { id: 'tunnel', z: 10, name: 'Worm tunnel', say: [
          'This round tunnel was made by an earthworm. Tunnels let air and rain into the soil.',
          'Earthworms eat soil and dead leaves and leave behind rich droppings called castings. Their tunnels help water soak in.',
          'Earthworm tunnels let air and water in, and castings are full of plant food. Charles Darwin spent years studying earthworms and wrote a whole book about them.',
        ] },
        { id: 'root', z: 100, name: 'Root hair', say: [
          null,
          'This is a tiny root hair. Roots wiggle between grains to find water.',
          'Root hairs are so thin they slip between soil grains. When roots die, they leave channels and food for soil life.',
        ] },
        { id: 'tiny', z: 100, name: 'Tiny critters', say: [
          null,
          null,
          'The pale shapes are tiny animals, most far smaller than a grain of rice: mites, springtails and roundworms. They shred dead plants and eat bacteria and fungi, keeping the soil food web going.',
        ] },
      ],
      done: [
        'You found who lives in a spoonful of soil!',
        'Grains, air, water, humus and lots of life. Soil is alive!',
        'You mapped a whole soil food web in one spoon.',
      ],
    },

    /* 3. Sand, Silt or Clay? (USDA sizes: sand 0.05–2 mm, silt 0.002–0.05 mm, clay under 0.002 mm) */
    grains: {
      bins: [
        { id: 'sand', name: 'Sand (biggest)', color: '#E0B865' },
        { id: 'silt', name: 'Silt (middle)', color: '#A88A6A' },
        { id: 'clay', name: 'Clay (smallest)', color: '#B5703A' },
      ],
      hint: { sand: 'Is it gritty, big or fast?', silt: 'Is it in the middle, or smooth like flour?', clay: 'Is it sticky, tiny or slow?' },
      cards: [
        { t: 'Feels gritty between your fingers', a: 'sand', lv: 1, why: 'Sand grains are big enough to feel.' },
        { t: 'Grains you can see with just your eyes', a: 'sand', lv: 1, why: 'Sand is the biggest of the three.' },
        { t: 'The stuff in a sandbox', a: 'sand', lv: 1, why: 'That’s sand.' },
        { t: 'Feels smooth like flour when dry', a: 'silt', lv: 1, why: 'Silt is fine and silky.' },
        { t: 'In between: smaller than sand, bigger than clay', a: 'silt', lv: 1, why: 'Silt is the middle size.' },
        { t: 'Sticky when wet; you can roll it into a snake', a: 'clay', lv: 1, why: 'Clay is sticky and moldable.' },
        { t: 'Used to make pottery and bricks', a: 'clay', lv: 1, why: 'Wet clay can be shaped, then baked hard.' },
        { t: 'Settles to the bottom of the jar first', a: 'sand', lv: 2, why: 'Big, heavy grains sink fastest.' },
        { t: 'Rain drains through it fastest', a: 'sand', lv: 2, why: 'Big grains leave big spaces for water to run through.' },
        { t: 'Holds water tightly and drains slowly', a: 'clay', lv: 2, why: 'Tiny clay grains pack close and hang on to water.' },
        { t: 'Cracks when it dries out in summer', a: 'clay', lv: 2, why: 'Clay shrinks as it dries, so it cracks.' },
        { t: 'Grains so tiny you need a strong microscope', a: 'clay', lv: 2, why: 'Clay grains are the smallest.' },
        { t: 'Feels slippery but not sticky when wet', a: 'silt', lv: 2, why: 'Wet silt feels slick but doesn’t hold a snake shape well.' },
        { t: 'Grains between 0.05 and 2 millimeters', a: 'sand', lv: 3, why: 'That’s the size range for sand.' },
        { t: 'Grains between 0.002 and 0.05 millimeters', a: 'silt', lv: 3, why: 'That’s the size range for silt.' },
        { t: 'Grains smaller than 0.002 millimeters', a: 'clay', lv: 3, why: 'That’s clay: the tiniest.' },
        { t: 'Wind-blown dust that piles up into deep soil called loess', a: 'silt', lv: 3, why: 'Loess is mostly silt-sized dust.' },
        { t: 'In the jar, it settles over a few hours', a: 'silt', lv: 3, why: 'Silt sinks slower than sand but faster than clay.' },
        { t: 'In the jar, the water may stay cloudy for days', a: 'clay', lv: 3, why: 'Clay is so fine it floats a long time.' },
      ],
    },

    /* 4. The Soil Clock: stages from bare rock to soil, then erosion and how people protect soil. */
    clock: {
      stages: [
        { name: 'Bare rock', when: 'The start', say: [
          'It all starts with bare rock. No soil yet!',
          'Bare rock. Sun, rain and ice are about to go to work.',
          'Bare rock: the parent material. Everything above it will come from this rock and from life.',
        ] },
        { name: 'Cracking', when: 'Year after year', say: [
          'Rain and ice crack the rock into little pieces.',
          'Water seeps into cracks and freezes. Ice takes up more room than water, so it pushes the cracks wider.',
          'Freezing and thawing, rain and gentle acids from rainwater break the rock. This is called weathering.',
        ] },
        { name: 'First life', when: 'Many years later', say: [
          'Tiny tough plants like moss grow on the rock bits.',
          'Lichens and mosses grow on bare rock. They make weak acids that crumble it, and they trap dust.',
          'Lichens and mosses are often first. They crumble rock and add the first organic matter.',
        ] },
        { name: 'Plants and roots', when: 'Hundreds of years', say: [
          'Bigger plants grow. Roots crack rock, and leaves fall and rot.',
          'Grasses and shrubs take root. Roots split rock, and dead leaves rot into humus.',
          'Roots wedge rock apart. Fallen leaves feed fungi and bacteria, which make humus. Topsoil starts to darken.',
        ] },
        { name: 'Layers', when: 'Hundreds to thousands of years', say: [
          'Now there’s real soil, with layers: topsoil on top, subsoil below.',
          'Rain carries clay down, humus builds up on top, and the layers form.',
          'It can take hundreds of years, sometimes a thousand or more, to build about an inch of topsoil.',
        ] },
        { name: 'Washed away?', when: 'One big storm', say: [
          'Uh-oh! If the ground is bare, one big storm can wash topsoil away. Plants and their roots hold it in place.',
          'Bare soil can wash or blow away much faster than it forms. Plants, roots and fallen leaves protect it.',
          'Erosion on bare fields can remove topsoil far faster than it forms. In the 1930s Dust Bowl, wind blew away soil from dry, plowed fields. Farmers learned to protect it.',
        ] },
        { name: 'Protecting soil', when: 'Today', say: [
          'Good news! Farmers keep plants growing on fields, even in winter, so roots hold the soil.',
          'Farmers plant cover crops in winter, leave old stalks on fields and plant rows of trees to block wind.',
          'Cover crops, no-till farming (planting without plowing) and windbreaks keep soil covered. Lots of Ohio farmers plant without plowing, and thousands plant cover crops too.',
        ] },
      ],
      tasks: [
        [ { q: 'What does soil start as?', a: 'Rock', w: ['Water', 'Clouds'], why: 'Soil is made from rock that breaks into tiny pieces.' },
          { q: 'What keeps topsoil from washing away?', a: 'Plants and their roots', w: ['Bare dirt', 'More rain'], why: 'Roots hold soil in place.' } ],
        [ { q: 'How does ice break rock?', a: 'Water freezes in cracks and pushes them wider', w: ['Ice melts the rock', 'Ice makes rock grow'], why: 'Water expands when it freezes.' },
          { q: 'What do farmers plant in winter to protect soil?', a: 'Cover crops', w: ['Nothing at all', 'Plastic sheets'], why: 'Cover crops keep roots in the ground all winter.' } ],
        [ { q: 'About how long can it take to build an inch of topsoil?', a: 'Hundreds of years or more', w: ['About a week', 'About a year'], why: 'Soil forms very slowly, so it’s worth protecting.' },
          { q: 'What helped cause the Dust Bowl in the 1930s?', a: 'Dry, plowed fields with no plants holding the soil', w: ['Too many trees', 'Too much snow'], why: 'With no cover, wind blew the topsoil away.' } ],
      ],
      done: [
        'You watched rock become soil!',
        'Weathering, life, layers and protection: you’ve got the soil clock.',
        'Slow to make, quick to lose. That’s why farmers work so hard to protect soil.',
      ],
    },

    /* 5. Quick Quiz: 8 per level */
    quiz: [
      [ // Level 1
        { q: 'Soil is made from tiny bits of…', a: 'Rock', w: ['Glass', 'Paper'], why: 'Plus rotted plants, air, water and living things.' },
        { q: 'Which layer is dark and best for growing food?', a: 'Topsoil', w: ['Bedrock', 'Subsoil'], why: 'Topsoil is full of humus and life.' },
        { q: 'Which grains are the biggest?', a: 'Sand', w: ['Clay', 'Silt'], why: 'Sand is gritty and big enough to see.' },
        { q: 'Which is sticky when wet?', a: 'Clay', w: ['Sand', 'Air'], why: 'Clay can be rolled and shaped.' },
        { q: 'What do earthworm tunnels do?', a: 'Let air and water into the soil', w: ['Make soil hotter', 'Turn soil into rock'], why: 'Tunnels help roots breathe and drink.' },
        { q: 'About how many bacteria can live in one teaspoon of healthy soil?', a: 'Up to a billion', w: ['About ten', 'About a hundred'], why: 'Hundreds of millions, up to a billion, in one teaspoon!' },
        { q: 'Dark, crumbly rotted leaves in soil are called…', a: 'Humus', w: ['Hummus', 'Hail'], why: 'Humus (not the dip!) feeds soil and holds water.' },
        { q: 'What holds soil in place in a storm?', a: 'Plant roots', w: ['Bare ground', 'Puddles'], why: 'Roots grip the soil.' },
      ],
      [ // Level 2
        { q: 'Why is subsoil often orange or red?', a: 'Iron and clay collect there', w: ['It’s burnt', 'Paint washed in'], why: 'Rain carries minerals down; iron gives orange colors.' },
        { q: 'Good soil is about how much air?', a: 'About a quarter', w: ['None', 'All of it'], why: 'Roots need air spaces.' },
        { q: 'Which drains water fastest?', a: 'Sand', w: ['Clay', 'Bedrock'], why: 'Big grains leave big spaces.' },
        { q: 'In the jar, which settles first?', a: 'Sand', w: ['Clay', 'Silt'], why: 'Heavy grains sink fastest.' },
        { q: 'Fungi threads help plants by…', a: 'Bringing them water and minerals', w: ['Blocking sunlight', 'Eating their leaves'], why: 'The plant pays them in sugar.' },
        { q: 'Earthworm droppings are called…', a: 'Castings', w: ['Pebbles', 'Crystals'], why: 'Castings are rich in plant food.' },
        { q: 'How does ice break rock?', a: 'Water freezes in cracks and pushes them apart', w: ['It dissolves rock', 'It glues rock together'], why: 'Water expands as it freezes.' },
        { q: 'Cover crops are planted to…', a: 'Keep soil covered when fields would be bare', w: ['Hide fields from birds', 'Make soil wash away'], why: 'Their roots hold soil all winter.' },
      ],
      [ // Level 3
        { q: 'Healthy soil is roughly 45% minerals, 25% air, 25% water and…', a: '5% organic matter', w: ['50% organic matter', '0% organic matter'], why: 'A small share that does a lot of work.' },
        { q: 'Which grain size is smaller than 0.002 millimeters?', a: 'Clay', w: ['Sand', 'Silt'], why: 'Clay is the tiniest.' },
        { q: 'Soil scientists call topsoil the…', a: 'A layer', w: ['R layer', 'C layer'], why: 'O, A, B, C, R from top to bottom.' },
        { q: 'The bedrock under Cincinnati formed…', a: 'In a shallow sea about 450 million years ago', w: ['In a volcano 100 years ago', 'Under a glacier last century'], why: 'It’s limestone and shale full of fossil shells.' },
        { q: 'Across Clermont County, glaciers left…', a: 'A dense mix of clay, sand and pebbles called till', w: ['Pure white sand', 'Nothing at all'], why: 'Local soils formed in wind-blown silt on top of it, with slow-draining clay subsoil.' },
        { q: 'Wind-blown silt that piles into deep soil is…', a: 'Loess', w: ['Lava', 'Limestone'], why: 'Loess makes very fertile farmland.' },
        { q: 'No-till farming means…', a: 'Planting without plowing the soil', w: ['Never planting anything', 'Plowing twice'], why: 'Leaving soil undisturbed keeps it covered and alive.' },
        { q: 'Who wrote a whole book about earthworms?', a: 'Charles Darwin', w: ['Isaac Newton', 'Albert Einstein'], why: 'Darwin studied worms for decades.' },
      ],
    ],

    /* 6. Paper Mission: Soil in a Jar (fact-checked Nov 10: plastic jar, settle a day or two, wash hands). */
    mission: {
      title: 'Soil in a Jar',
      time: '15 minutes to make, then a day or two of settling',
      where: 'A garden or yard spot a grown-up picks, then a table indoors',
      supplies: ['A clear plastic jar with a tight lid', 'About 1 cup of soil from the garden or yard', 'Water', 'A ruler and a marker', 'Paper and a pencil'],
      steps: [
        ['Use a plastic jar, not glass. Dig only where a grown-up says, not where pets go to the bathroom. Wash your hands when you finish.',
         'With a grown-up, dig up about one cup of soil. Pick out rocks, sticks and roots.',
         'Fill the jar about one-third with soil. Add water until it’s almost full. Close the lid tight.',
         'Shake hard for 2 or 3 minutes. Then set it down where it won’t be bumped.',
         'Watch for the first minute: sand sinks fast. Check again later today and tomorrow.',
         'Draw your jar and label the layers: sand on the bottom, then silt, then clay. Bits of leaves may float on top.'],
        ['Use a plastic jar, not glass. Dig only where a grown-up says, not where pets go to the bathroom. Wash your hands when you finish.',
         'Make the jar the same way: one-third soil, water almost to the top, lid on tight, shake 2 or 3 minutes.',
         'After 1 minute, mark the top of the sand layer with the marker.',
         'After about 2 hours, mark the top of the silt layer.',
         'After two days, mark the top of the clay layer, even if the water is still a little cloudy. That cloud is clay still floating!',
         'Measure each layer with the ruler. Which layer is thickest? Is your soil sandy, silty or clay-heavy?'],
        ['Use plastic jars, not glass. Dig only where a grown-up says, not where pets go to the bathroom. Wash your hands when you finish.',
         'Make two jars the same way, with soil from two different places: for example a garden bed and a lawn spot or under a tree.',
         'Guess first: which soil will have more clay? Write your guess down.',
         'Mark the sand at 1 minute, the silt at about 2 hours and the clay after two days, even if the water is still a little cloudy.',
         'Measure each layer, add them up, and work out the share of each: layer ÷ total. Make a table for both jars.',
         'Was your guess right? Write one sentence about why the two soils might be different.'],
      ],
      why: 'When you shake soil in water, the grains float apart. Big, heavy sand grains sink first, silt sinks over hours, and tiny clay grains can float for a day or more. The layers show what your soil is made of.',
    },
  },

  /* ================= Zone 4: Food and Farming =================
     Sources (checked Dec 25, 2026): land per food, Poore & Nemecek 2018 via Our World in Data; Ohio farms, USDA 2022 Census of Agriculture;
     egg, soybean and Swiss cheese ranks, Ohio Legislative Service Commission and Ohio Dept. of Agriculture; organic rules, 7 CFR 205;
     organic yields, Ponisio 2015; living things, Tuck 2014; biodynamic preparations, Chalker-Scott 2013; feed, Mottet 2017 (FAO);
     corn, Purdue and Iowa State Extension; soybeans and apples, Ohio State Extension. */
  farming: {
    hello: [
      'Welcome to the Flyover Gallery! From up here you can see where dinner starts. Can you guess what grows in the most Ohio fields?',
      'Every meal starts on a farm, and farms need sun, soil, water and often bees. Let’s fly over and see how it all fits together.',
      'Growing food uses more land than anything else people do. Let’s look at real numbers and see how farmers make every field count.',
    ],
    stations: [
      { id: 'flyover', title: 'Ohio Flyover', blurb: 'Look down on a farm. What is each part for?', badge: 'Farm Spotter' },
      { id: 'pollen', title: 'Bee Delivery', blurb: 'Be the bee. Carry pollen so apples can grow.', badge: 'Pollen Pilot' },
      { id: 'land', title: 'How Much Land?', blurb: 'Guess which foods need the most room.', badge: 'Land Measurer' },
      { id: 'ways', title: 'Ways to Farm', blurb: 'Sort what farmers do. Then see what tests found.', badge: 'Farm Fact Checker' },
      { id: 'quiz', title: 'Quick Quiz', blurb: 'Eight questions at your level.', badge: 'Flyover Expert' },
      { id: 'mission', title: 'Paper Mission: Dinner Map', blurb: 'Find out where one dinner came from.', badge: 'Dinner Detective', paper: true },
    ],

    /* 1. Ohio Flyover: tap each numbered part. say[L-1] null = not shown at that level. The picture is September, so apples and pumpkins are ripe. */
    flyover: {
      spots: [
        { id: 'corn', name: 'Corn', say: [
          'This is corn, but not the kind you eat off the cob. It’s field corn. Most of it feeds animals or gets made into fuel.',
          'About 99 out of 100 Ohio corn plants are field corn, not sweet corn. It becomes animal feed, fuel for cars, and a little of our food.',
          'Field corn becomes livestock feed, ethanol fuel and ingredients like corn meal. Each corn silk catches pollen on the wind and can grow one kernel.',
        ] },
        { id: 'soy', name: 'Soybeans', say: [
          'These low, bushy plants are soybeans. Ohio farmers plant more of them than any other crop!',
          'Soybeans fill the most Ohio fields. They’re pressed into cooking oil, and what’s left feeds animals. Some become tofu and soy milk.',
          'Ohio planted about 4.9 million acres of soybeans in 2025, more than corn. They’re legumes, so root bumps full of bacteria help feed them nitrogen.',
        ] },
        { id: 'dairy', name: 'Dairy barn', say: [
          'Cows live here. They eat grass, hay and corn, and they make milk. Milk becomes cheese, butter and ice cream.',
          'A cow’s stomach has four parts, so it can eat grass that people can’t. It turns grass and grain into milk.',
          'Ohio makes more Swiss cheese than any other state. Cows can live on grass, hay and leftovers from other crops that people can’t eat.',
        ] },
        { id: 'hens', name: 'Hen house', say: [
          'Hens live here and lay eggs. A good hen lays an egg most days.',
          'Ohio is one of the top egg states. Hens eat mostly corn and soybean meal, so those big fields feed them too.',
          'Ohio ranked second in the country for eggs in 2022. Most hens eat ground corn and soybean meal, so an egg starts in a crop field.',
        ] },
        { id: 'orchard', name: 'Orchard and beehives', say: [
          'Apples ripen here in the fall. In spring, bees from those little boxes visited the flowers. No bees, hardly any apples!',
          'Bees carry pollen from tree to tree in spring. By fall, the flowers they visited have turned into apples.',
          'Most apple trees need pollen from a different kind of apple that blooms at the same time. Hives near the trees help get the job done.',
        ] },
        { id: 'pumpkins', name: 'Pumpkin patch', say: [
          'Pumpkins grow on long vines on the ground. Their big yellow flowers need bees too.',
          'A pumpkin vine has two kinds of flowers. Bees have to carry pollen from one kind to the other before a pumpkin can grow.',
          'Pumpkins need insects to pollinate them. Wild squash bees, which nest in the ground, do much of the work early in the morning.',
        ] },
        { id: 'cover', name: 'Green winter field', say: [
          null,
          'The crop here is already picked, but the field isn’t bare. The farmer planted a cover crop so roots hold the soil all winter.',
          'This is a cover crop, like rye or clover. It holds soil against wind and rain. You met cover crops on the Soil Clock!',
        ] },
        { id: 'stream', name: 'Trees by the stream', say: [
          null,
          'Farmers leave a strip of trees and grass beside a stream. It catches soil and fertilizer before they wash into the water.',
          'This strip is called a buffer. It slows rain running off the field, so less soil and fertilizer reach the stream. Extra fertilizer in Lake Erie feeds harmful algae.',
        ] },
        { id: 'house', name: 'Farmhouse', say: [
          null,
          null,
          'In 2022 Ohio had 76,009 farms. The average was 180 acres, and plenty are much smaller. An acre is a bit smaller than a football field.',
        ] },
      ],
      tasks: [
        [ { q: 'What do most Ohio corn fields grow?', a: 'Corn for animals and fuel', w: ['Corn on the cob', 'Popcorn'], why: 'Almost all of it is field corn.' },
          { q: 'Which two need bees?', a: 'Apples and pumpkins', w: ['Corn and grass', 'Eggs and milk'], why: 'Bees carry pollen between their flowers.' } ],
        [ { q: 'How do soybean fields help make eggs?', a: 'Hens eat soybean meal', w: ['Hens nest in soybeans', 'Eggs grow on the plants'], why: 'Many foods from animals start in a crop field.' },
          { q: 'Why leave trees beside a stream?', a: 'They catch soil and fertilizer', w: ['They make it rain', 'They warm the water'], why: 'Cleaner water flows out of the farm.' } ],
        [ { q: 'What can cows eat that people can’t?', a: 'Grass and hay', w: ['Apples', 'Corn meal'], why: 'That lets farms make food from land that is hard to plant.' },
          { q: 'What happens if extra fertilizer reaches Lake Erie?', a: 'It feeds harmful algae', w: ['The lake freezes sooner', 'Fish stop needing food'], why: 'That’s one big reason farmers plant buffer strips.' } ],
      ],
      done: [
        'You know what every part of the farm is for!',
        'Crops feed animals, bees feed orchards, and plants guard the soil. It’s all connected.',
        'You read a whole farm from the air, right down to the stream.',
      ],
    },

    /* 2. Bee Delivery. Each round: goal tree g, and trees left to right [kind, state]. state: open, closed (still buds), gone (petals dropped).
       A delivery works from an open tree of a different kind that isn't Jonagold (a triploid: its pollen hardly works; Stark Bro's chart, WSU Extension). */
    pollen: {
      ask: [
        'You’re the bee! Tap a tree to pick up its pollen. Then tap the tree with the gold sign.',
        'You’re the bee! Look closely at the flowers. Which tree has pollen that will work for the gold sign tree?',
        'You’re the bee! Three things can go wrong: same kind, wrong time, or pollen that doesn’t work. Pick well.',
      ],
      rounds: [
        [ { g: 1, trees: [['Gala', 'open'], ['Gala', 'open'], ['Honeycrisp', 'open']] },
          { g: 0, trees: [['Honeycrisp', 'open'], ['Honeycrisp', 'open'], ['Gala', 'open']] },
          { g: 2, trees: [['Golden Delicious', 'open'], ['Gala', 'open'], ['Gala', 'open']] } ],
        [ { g: 1, trees: [['Honeycrisp', 'closed'], ['Gala', 'open'], ['Gala', 'open'], ['Golden Delicious', 'open']] },
          { g: 3, trees: [['Golden Delicious', 'gone'], ['Honeycrisp', 'open'], ['Gala', 'open'], ['Gala', 'open']] },
          { g: 0, trees: [['Honeycrisp', 'open'], ['Gala', 'gone'], ['Crabapple', 'open'], ['Golden Delicious', 'closed']] } ],
        [ { g: 2, trees: [['Jonagold', 'open'], ['Gala', 'open'], ['Honeycrisp', 'open'], ['Golden Delicious', 'closed']] },
          { g: 0, trees: [['Gala', 'open'], ['Jonagold', 'open'], ['Honeycrisp', 'gone'], ['Crabapple', 'open']] },
          { g: 1, trees: [['Gala', 'open'], ['Jonagold', 'open'], ['Golden Delicious', 'gone'], ['Jonagold', 'open']] } ],
      ],
      no: {
        same: 'Those two trees are the same kind. Most apples need pollen from a different kind.',
        closed: 'Those flowers are still closed, so there’s no pollen yet. Find a tree with open flowers.',
        gone: 'Those petals have already dropped. The pollen is gone. Find a tree with open flowers.',
        weak: 'Jonagold makes lovely apples, but its pollen hardly works for other trees. Try another kind.',
      },
      yes: 'It worked! Now the flower can grow into an apple.',
      tasks: [
        [ { q: 'Why does a bee visit flowers?', a: 'To get food', w: ['To hide from rain', 'To water them'], why: 'Bees come for sweet nectar and pollen. Moving pollen around is a lucky accident!' },
          { q: 'What do most apple trees need to make apples?', a: 'Pollen from a different kind of apple', w: ['Pollen from corn', 'Snow in summer'], why: 'That’s what you just delivered.' } ],
        [ { q: 'Corn doesn’t need bees. What moves its pollen?', a: 'Wind', w: ['Worms', 'Rivers'], why: 'Light corn pollen blows from the tassels to the silks.' },
          { q: 'Why plant two kinds of apples that bloom at the same time?', a: 'So bees can carry pollen between them', w: ['So they get the same sunshine', 'So the apples look alike'], why: 'If one blooms too late, there’s no pollen to share.' } ],
        [ { q: 'About how much of the food people grow comes from crops that pollinators help?', a: 'About a third', w: ['Almost none', 'All of it'], why: 'Wheat, rice and corn use wind or pollinate themselves. Many fruits, nuts and vegetables need animals.' },
          { q: 'How do soybeans get pollinated?', a: 'Each flower mostly pollinates itself', w: ['Only by bats', 'Only by wind'], why: 'Soybeans don’t need insects, but their flowers still feed bees.' } ],
      ],
      done: [
        'Special delivery! You helped apples grow.',
        'Right kind, right time. You think like an orchard bee!',
        'Kind, timing and good pollen: you could help plan an orchard.',
      ],
    },

    /* 3. How Much Land? Square meters of land, for one year, to make food with 100 grams of protein. World averages, Poore & Nemecek 2018.
       The picture draws each food as a square of land, all at one scale. */
    land: {
      foods: [
        { id: 'tofu', name: 'Tofu', m2: 2.2, kind: 'plant', lv: [2, 3] },
        { id: 'beans', name: 'Beans', m2: 7.3, kind: 'plant', lv: [1, 3] },
        { id: 'chicken', name: 'Chicken', m2: 7.1, kind: 'animal', lv: [2] },
        { id: 'pork', name: 'Pork', m2: 10.7, kind: 'animal', lv: [1, 2, 3] },
        { id: 'milk', name: 'Milk', m2: 27.1, kind: 'animal', lv: [2, 3] },
        { id: 'cheese', name: 'Cheese', m2: 39.8, kind: 'animal', lv: [1, 3] },
        { id: 'beef', name: 'Beef', m2: 163.6, kind: 'animal', lv: [1, 2, 3] },
      ],
      ask: [
        'Some foods need a tiny patch of land. Some need a lot. Guess! Tap the foods in order, from the least land to the most.',
        'Each food here gives the same amount of protein, the stuff that builds muscles. Tap them in order, from the least land to the most.',
        'Same protein, very different land. Predict the order from least to most, then check it against real measurements.',
      ],
      fair: [
        'Beef needs the most land because cattle eat lots of grass before they grow up. Some of that grass grows where crops can’t.',
        'Animals have to eat plants first, and that takes extra land. But a lot of grazing land is too steep, dry or rocky for crops, and cattle can use it. Beef from dairy herds needs much less land than the beef shown here, about 22.',
        'These are world averages, and farms differ a lot. Worldwide, about 86% of what farm animals eat is stuff people don’t eat now, like grass and stalks. But some pasture and feed fields could grow food for people instead. The beef here is from cattle raised just for beef. Beef from dairy herds needs much less land, about 22.',
      ],
      tasks: [
        [ { q: 'Which needs the most land?', a: 'Beef', w: ['Beans', 'Pork'], why: 'Look at the biggest square!' },
          { q: 'Why do foods from animals often need more land?', a: 'The animals eat plants first', w: ['Animals plant the seeds', 'Barns are as big as cities'], why: 'You need land for the animal and for its food.' } ],
        [ { q: 'The beef in this picture needs about how many times as much land as chicken?', a: 'About 23 times', w: ['About 2 times', 'About the same'], why: '163.6 divided by 7.1 is about 23.' },
          { q: 'How can steep, rocky land still make food?', a: 'Cattle or sheep can graze on it', w: ['It can’t make any food', 'Plant wheat on the rocks'], why: 'They turn grass into milk and meat.' } ],
        [ { q: 'Chicken isn’t in this picture. It needs 7.1 square meters, and beans need 7.3. What’s the fairest thing to say?', a: 'They need about the same land', w: ['Beans need far more land', 'Chicken needs no land'], why: 'The gap is tiny, and farms differ much more than that. Numbers this close are a tie.' },
          { q: 'Why do scientists compare foods by protein, not by weight?', a: 'So it’s a fair match of what the food gives you', w: ['Protein is easier to spell', 'Weight can’t be measured'], why: 'A pound of milk is mostly water, so comparing pounds could fool you.' } ],
      ],
      done: [
        'You measured dinner in squares of land!',
        'Same protein, different land. Now you can explain why.',
        'You checked a prediction against real data, and you kept it fair.',
      ],
    },

    /* 4. Ways to Farm: what farmers do (sort), kept apart from what tests found (cards after the sort). */
    ways: {
      bins: [
        { id: 'conv', name: 'Conventional', color: '#C9862A' },
        { id: 'org', name: 'Organic', color: '#6FAE5A' },
        { id: 'bio', name: 'Biodynamic', color: '#7A5AA0' },
        { id: 'any', name: 'Any of them', color: '#3E86B8' },
      ],
      key: [
        '<b>Conventional:</b> the most common way. It can use lab-made fertilizer and sprays. <b>Organic:</b> follows the government’s organic rules. <b>Biodynamic:</b> like organic, plus some special steps of its own.',
        '<b>Conventional:</b> the most common way, with the most tools allowed. <b>Organic:</b> follows the USDA’s organic rules. <b>Biodynamic:</b> starts like organic, then adds its own special steps.',
        '<b>Conventional:</b> the most common system. <b>Organic:</b> certified under USDA rules. <b>Biodynamic:</b> organic-style rules plus its own preparations, checked by a private group.',
      ],
      hint: { conv: 'Is it something lab-made that the others mostly can’t use?', org: 'Is it about the government’s label or rules?', bio: 'Is it one of the special extra steps?', any: 'Could every farmer do this?' },
      cards: [
        { t: 'Can use most lab-made (synthetic) fertilizers', a: 'conv', lv: 1, why: 'The other two mostly use things like compost and manure.' },
        { t: 'Can use most lab-made weed killers, if they follow the label', a: 'conv', lv: 1, why: 'Organic and biodynamic rules don’t allow most of these.' },
        { t: 'The green and white USDA seal has this word on it', a: 'org', lv: 1, why: 'The seal says “USDA Organic”.' },
        { t: 'Buries cow horns packed with manure, then uses it on the fields', a: 'bio', lv: 1, why: 'That’s a special biodynamic step.' },
        { t: 'Has its own special planting calendar, based on the Moon and stars', a: 'bio', lv: 1, why: 'Some other farmers plant by the Moon too, but this calendar was made for biodynamic farming.' },
        { t: 'Checks the weather before planting', a: 'any', lv: 1, why: 'Every farmer watches the weather!' },
        { t: 'Can grow corn one year and beans the next', a: 'any', lv: 1, why: 'Taking turns with crops helps any field.' },
        { t: 'Can plant GMO seeds (seeds with genes changed in a lab)', a: 'conv', lv: 2, why: 'Organic and biodynamic farms can’t use them.' },
        { t: 'Must follow the government’s National List of sprays to use the USDA seal', a: 'org', lv: 2, why: 'Organic farms can spray, but only with things the rules allow.' },
        { t: 'Mixes herbs like yarrow and chamomile into compost in a special way', a: 'bio', lv: 2, why: 'These are called biodynamic preparations.' },
        { t: 'Can plant cover crops to protect the soil', a: 'any', lv: 2, why: 'Roots hold soil no matter who planted them.' },
        { t: 'The most common way to farm in the United States', a: 'conv', lv: 3, why: 'Most U.S. farmland is farmed this way.' },
        { t: 'Must go 3 years without banned sprays to earn the green and white USDA seal', a: 'org', lv: 3, why: 'That’s in the USDA organic rules.' },
        { t: 'Its label comes from a private group called Demeter', a: 'bio', lv: 3, why: 'The USDA seal and the Demeter label are different things.' },
        { t: 'Can use a tractor steered by satellites', a: 'any', lv: 3, why: 'No farming rules ban a clever tractor.' },
        { t: 'Tries to see the whole farm as one living thing', a: 'bio', lv: 3, why: 'That’s a main idea of biodynamic farming.' },
      ],
      /* what tests found: shown only after the sort, so practice and evidence stay apart */
      found: [
        ['Organic fields usually grow about one-fifth less food than conventional fields the same size.', 'Organic fields usually have more kinds of wild plants and bugs.', 'When scientists tested the cow horn mixes, they didn’t find good proof that they help.'],
        ['In 115 studies, organic fields grew about one-fifth less food on the same land.', 'Organic fields had about 30% more kinds of living things, on average.', 'A review of tests found that biodynamic farms and organic farms usually do about the same. The special mixes rarely made a difference.'],
        ['Across 115 studies, organic yields averaged about 19% lower. The gap shrank when organic farms rotated crops or grew several together and the conventional farms didn’t.', 'Organic fields had about 30% more kinds of living things on average. The cost is needing more land to grow the same food.', 'A 2013 review found the biodynamic preparations rarely improved anything beyond organic. Good compost and crop rotation help either way.'],
      ],
      tasks: [
        [ { q: 'What did tests find about organic fields?', a: 'More kinds of plants and bugs, but less food', w: ['They grow twice as much', 'Nothing can live there'], why: 'Each way has something it does well.' } ],
        [ { q: 'A label says a farm buries cow horns. What does that tell you?', a: 'What the farmer does, not whether it works', w: ['That it’s proven to work', 'That the food is unsafe'], why: 'To know if something works, you need a fair test.' } ],
        [ { q: 'Organic fields have more wildlife but grow less food per acre. What’s the trade-off?', a: 'You may need more land for the same food', w: ['There isn’t one', 'You need fewer farms'], why: 'Good choices mean looking at both sides.' } ],
      ],
      done: [
        'You can tell what farmers do from what tests found!',
        'Doing something and proving it works are two different things. Nice work!',
        'That’s real science: ask what’s done, then ask what’s been tested.',
      ],
    },

    /* 5. Quick Quiz: 8 per level; the last one in each level looks back at an earlier deck */
    quiz: [
      [ // Level 1
        { q: 'Which crop fills the most Ohio fields?', a: 'Soybeans', w: ['Pumpkins', 'Bananas'], why: 'Soybeans first, then corn.' },
        { q: 'Most Ohio corn is grown for…', a: 'Animals and fuel', w: ['Corn on the cob', 'Decorations'], why: 'It’s called field corn.' },
        { q: 'What do bees carry from flower to flower?', a: 'Pollen', w: ['Seeds', 'Water'], why: 'Pollen helps the flower grow into fruit.' },
        { q: 'Which food comes from an animal?', a: 'Cheese', w: ['Tofu', 'Bread'], why: 'Cheese is made from milk. Tofu is made from soybeans.' },
        { q: 'Which needs the most land?', a: 'Beef', w: ['Beans', 'Pork'], why: 'Cattle eat lots of grass while they grow.' },
        { q: 'The green and white USDA seal says…', a: 'Organic', w: ['Delicious', 'Homemade'], why: 'It means the farm followed the organic rules.' },
        { q: 'Most apple trees need pollen from…', a: 'A different kind of apple tree', w: ['A corn plant', 'Its own roots'], why: 'Bees do the delivering.' },
        { q: 'Look back: which soil layer is best for growing food?', a: 'Topsoil', w: ['Bedrock', 'Subsoil'], why: 'Dark, soft and full of life.' },
      ],
      [ // Level 2
        { q: 'What moves corn pollen?', a: 'Wind', w: ['Bees', 'Tractors'], why: 'It blows from the tassel to the silks.' },
        { q: 'Hens eat mostly…', a: 'Corn and soybean meal', w: ['Apples and cheese', 'Grass and leaves'], why: 'So eggs start in crop fields.' },
        { q: 'What does a buffer strip beside a stream do?', a: 'Catches soil and fertilizer', w: ['Keeps cows warm', 'Makes the stream faster'], why: 'It helps keep the water clean.' },
        { q: 'Two apple trees bloom three weeks apart. Can they share pollen?', a: 'No, their flowers aren’t open together', w: ['Yes, any time', 'Only if it snows'], why: 'They need to bloom at the same time.' },
        { q: 'Why does beef need so much land?', a: 'Cattle eat a lot of plants as they grow', w: ['Cattle need big houses', 'Beef grows on trees'], why: 'You need land for the animal and for its food.' },
        { q: 'Can organic farmers use any sprays?', a: 'Yes, but only ones the rules allow', w: ['No, never', 'Yes, anything they like'], why: 'The National List says what’s allowed.' },
        { q: 'Which could any farmer do?', a: 'Plant a cover crop', w: ['Use every lab-made spray and still be organic', 'Skip the soil'], why: 'Cover crops protect any field.' },
        { q: 'Look back: how do soybeans get help with nitrogen?', a: 'Bacteria in their root bumps', w: ['Bees bring it', 'Worms carry it up the stem'], why: 'Remember Bean Root Bumps on the Cloud Deck?' },
      ],
      [ // Level 3
        { q: 'Each silk on an ear of corn can become…', a: 'One kernel', w: ['One whole ear', 'One leaf'], why: 'A missed silk leaves a gap on the cob.' },
        { q: 'Why won’t Jonagold pollinate a Gala tree well?', a: 'Its pollen hardly works', w: ['It has no flowers', 'Bees are scared of it'], why: 'Growers plant another kind nearby to do that job.' },
        { q: 'Organic fields averaged about how much less food in 115 studies?', a: 'About 19% less', w: ['About 90% less', 'No less at all'], why: 'The gap was smaller when only the organic farms rotated their crops.' },
        { q: 'Farm A gives 7.1 and Farm B gives 7.3. Farms usually differ by much more than that. So…', a: 'Call it a tie', w: ['Farm B is far bigger', 'Farm A is broken'], why: 'A tiny gap may not mean anything.' },
        { q: 'Worldwide, about how much of what farm animals eat is stuff people don’t eat?', a: 'About 86%', w: ['About 5%', 'All of it'], why: 'It’s mostly grass, leaves, stalks and leftovers from crops.' },
        { q: 'How do we know if a farming step really works?', a: 'Compare fields with and without it', w: ['Ask who shouts loudest', 'Read the label'], why: 'That’s a fair test.' },
        { q: 'Extra fertilizer washing into Lake Erie can cause…', a: 'Harmful algae', w: ['Earthquakes', 'Saltier water'], why: 'Algae grow fast when they get extra plant food.' },
        { q: 'Look back: which gas do plants take from the air to make food?', a: 'Carbon dioxide', w: ['Helium', 'Nitrogen gas'], why: 'Remember the Carbon Trail? Every crop starts that way.' },
      ],
    ],

    /* 6. Paper Mission: Dinner Map (from the look book) */
    mission: {
      title: 'Dinner Map',
      time: 'About 30 minutes, around dinner time',
      where: 'The kitchen, with a grown-up',
      supplies: ['One family dinner', 'The packages the food came in', 'A big sheet of paper', 'Colored pencils', 'A map or globe, if you have one'],
      steps: [
        ['Do this with a grown-up. Let them handle knives, the hot stove, raw meat and raw-meat packages. They can read those labels to you. Wash your hands before you start and again after touching packages.',
         'Draw your dinner plate in the middle of the paper.',
         'Ask what’s in the food. Draw each thing around the plate, like tomatoes, cheese or noodles.',
         'Circle foods from plants in green. Circle foods from animals in orange. Leave things like salt, water and mushrooms plain. They’re neither!',
         'Pick one package. With your grown-up, look for words like “Product of” or “Grown in”. Write down the place. “Distributed by” only tells you about the company.',
         'Show your map at dinner and tell everyone one thing you found.'],
        ['Do this with a grown-up. Let them handle knives, the hot stove, raw meat and raw-meat packages. They can read those labels to you. Wash your hands before you start and again after touching packages.',
         'List every ingredient in one dinner. Look on the packages, too. Some foods hide a lot of ingredients!',
         'Sort your list into two columns: plants and animals. Some foods, like pizza, need splitting up. Make a third column for things like salt, water and mushrooms.',
         'Find where three of the foods came from. Look for “Product of” or “Grown in”. If the label doesn’t say, write “doesn’t say”. That counts as a finding! “Distributed by” tells you about the company, not where the food grew.',
         'Mark the places on a map, or list them from closest to farthest.',
         'Which food needed bees? Which one started in a corn or soybean field? Put a star by them.'],
        ['Do this with a grown-up. Let them handle knives, the hot stove, raw meat and raw-meat packages. They can read those labels to you. Wash your hands before you start and again after touching packages.',
         'List every ingredient in one dinner and sort it: plant, animal or neither (like salt, water and mushrooms).',
         'Find where at least three came from. Count how many labels don’t say, and work out the fraction. “Distributed by” doesn’t count: that’s the company, not the farm.',
         'Use a map’s scale to estimate how far each one traveled.',
         'Pick one animal food and trace it back: what did the animal eat, and where did that grow? Draw the chain back to the Sun.',
         'Plan one swap for next time, like something grown in Ohio or something in season. Share your reason at dinner.'],
      ],
      why: 'Almost every food goes back to plants, and plants run on sunlight. A dinner can link farms in lots of places. Labels tell part of the story, and noticing what they leave out is good detective work.',
    },
  },

  /* ================= Zone 5: Energy (Tomás, the Engine Room) =================
     Energy Lab teaches forms of energy, circuits and running a town through a day. This deck is about what making electricity does to Earth. */
  energy: {
    hello: [
      'Welcome to the Engine Room! Flip a switch and a light comes on. But where did that electricity come from? Let’s look.',
      'Electricity has to be made somewhere, every second of the day. Let’s find out how, and what it leaves behind.',
      'Every way of making electricity has a cost. Bring your number brain. We’re going to compare them fairly.',
    ],
    stations: [
      { id: 'grid', title: 'Power Map', blurb: 'Tap each part. See how electricity gets made.', badge: 'Power Mapper' },
      { id: 'swap', title: 'Swap the Grid', blurb: 'Trade power blocks to cut the carbon.', badge: 'Carbon Cutter' },
      { id: 'fuels', title: 'Will It Run Out?', blurb: 'Sort energy sources. Then weigh the good and the tricky.', badge: 'Source Sorter' },
      { id: 'watts', title: 'Watt Watch', blurb: 'Guess what uses the most electricity at home.', badge: 'Watt Watcher' },
      { id: 'quiz', title: 'Quick Quiz', blurb: 'Eight questions at your level.', badge: 'Engine Room Expert' },
      { id: 'mission', title: 'Paper Mission: Standby Hunt', blurb: 'Find the things that are never really off.', badge: 'Standby Sleuth', paper: true },
    ],

    /* 1. Power Map. Shares: EIA, U.S. utility-scale generation, 2025 (preliminary, rounded). */
    grid: {
      spots: [
        { id: 'wind', name: 'Wind turbines', say: ['Wind pushes the blades around. The spinning makes electricity. No wind, no power.', 'Wind turns the blades, and the blades turn a generator inside the box at the top. Nothing burns.', 'The blades spin a generator, where magnets and coils of wire move past each other and push electricity along. Wind made about 11% of U.S. electricity in 2025.'] },
        { id: 'sun', name: 'Solar panels', say: ['Sunlight hits the panels and turns into electricity. At night they rest.', 'Solar panels turn light straight into electricity. They’re the odd one out here: nothing spins!', 'Solar cells turn light straight into electricity, with no spinning generator. Solar power plants made about 7% of U.S. electricity in 2025.'] },
        { id: 'dam', name: 'Dam', say: ['Water rushes down through the dam and spins a big wheel. The spinning makes electricity.', 'Falling water spins a wheel called a turbine, and the turbine spins a generator. A dam can also change a river for its fish.', 'The Ohio River makes power too. The city of Hamilton, Ohio, runs a plant at Meldahl Dam that can make 105 megawatts.'] },
        { id: 'plant', name: 'Power plant', say: ['This plant burns fuel to boil water. The steam spins a big wheel to make electricity. Smoke and gases go up the chimney.', 'Heat boils water, and steam spins a turbine. Many plants burn coal or gas for the heat. That lets carbon dioxide out through the chimney.', 'Coal plants boil water to spin a turbine with steam. Many gas plants also spin one with the hot gas itself. Nuclear plants boil water too, but they split atoms instead of burning anything.'] },
        { id: 'tower', name: 'Cooling tower', say: [null, 'Surprise: the white puff from this wide tower isn’t smoke. It’s a cloud of tiny water drops, because the tower cools hot water.', 'This tower cools the plant’s water, so its white puff is water, not smoke. The gases from burning fuel leave by the tall, thin chimney.'] },
        { id: 'wires', name: 'Power lines', say: ['Tall towers hold up the wires that carry electricity to homes. Never climb one or play near it.', 'Wires join the power plants and homes in one big network called the grid. Stay far away from power lines, and tell a grown-up if one is down.', 'The grid has to make almost exactly as much electricity as people use, every second. About 5% is lost as heat along the way.'] },
        { id: 'homes', name: 'Homes', say: ['The electricity ends up here. It runs lights, the fridge and the TV.', 'Homes use electricity from many places at once. You can’t tell which plant made the bit in your lamp.', 'More than half of the energy a typical U.S. home uses, counting gas and oil too, goes to heating and cooling the air. Small savings there can beat big savings on lights.'] },
      ],
      mix: [ // percent, largest first
        { name: 'Natural gas', pct: 41, kind: 'fossil' }, { name: 'Nuclear', pct: 18, kind: 'nuke' }, { name: 'Coal', pct: 17, kind: 'fossil' },
        { name: 'Wind', pct: 11, kind: 'renew' }, { name: 'Solar', pct: 7, kind: 'renew' }, { name: 'Hydro (dams)', pct: 6, kind: 'renew' },
      ],
      mixNote: 'About how the United States made its electricity in 2025. This counts power plants, not panels on roofs. The numbers are rounded, and a few tiny sources are left out.',
      tasks: [
        [{ q: 'What spins to make electricity at a dam?', a: 'A wheel pushed by falling water', w: ['A fish', 'A solar panel'], why: 'It’s called a turbine.' },
         { q: 'Look at the bars. What makes the most electricity in the United States?', a: 'Natural gas', w: ['Solar', 'Dams'], why: 'It has the longest bar by far.' }],
        [{ q: 'Which one makes electricity without spinning anything?', a: 'Solar panels', w: ['Wind turbines', 'Dam'], why: 'Light turns straight into electricity in a solar panel.' },
         { q: 'What is the white puff from the wide cooling tower?', a: 'Tiny water drops', w: ['Smoke', 'Dust'], why: 'The tower cools hot water. The thin chimney is the one that lets out gases.' }],
        [{ q: 'Add up natural gas and coal. About how much of U.S. electricity came from them?', a: '58%', w: ['35%', '80%'], why: '41 + 17 = 58, so more than half.' },
         { q: 'What do a coal plant and a nuclear plant have in common?', a: 'Both boil water to spin a turbine', w: ['Both burn fuel', 'Both need wind'], why: 'Only the source of the heat is different.' }],
      ],
      done: ['You followed electricity all the way home!', 'Spinning, steam and sunlight. You know how the grid works.', 'You can read a whole power grid, and the data behind it.'],
    },

    /* 2. Swap the Grid: ten blocks set out like the U.S. mix. Carbon points: IPCC 2014 life-cycle medians, rounded to the nearest 100 g per kWh (coal 820, gas 490, the rest under 50). */
    swap: {
      kinds: {
        coal: { name: 'Coal', c: 8, steady: true }, gas: { name: 'Gas', c: 5, steady: true }, nuke: { name: 'Nuclear', c: 0, steady: true },
        hydro: { name: 'Dam', c: 0, steady: true }, wind: { name: 'Wind', c: 0 }, sun: { name: 'Solar', c: 0 },
      },
      start: ['gas', 'gas', 'gas', 'gas', 'coal', 'coal', 'nuke', 'nuke', 'wind', 'sun'],
      rules: [
        { swaps: 3, goal: 18, steady: 0, hydro: 10, add: ['wind', 'sun', 'hydro'] },
        { swaps: 4, goal: 15, steady: 5, hydro: 10, add: ['wind', 'sun', 'gas'] },
        { swaps: 5, goal: 10, steady: 5, hydro: 1, add: ['wind', 'sun', 'hydro', 'gas'] },
      ],
      ask: [
        'These ten blocks are the country’s power. Some let out carbon. Tap a block, then pick a new one. You get 3 swaps to cut the carbon in half!',
        'Cut the carbon to 15 or less with up to 4 swaps. But wind can stop and the Sun sets, so keep at least 5 blocks that work on a still, dark night.',
        'Get the carbon to 10 or less with up to 5 swaps, and keep 5 blocks that work on a still, dark night. There’s only one good spot left for a new dam.',
      ],
      note: 'Carbon points come from scientists’ estimates, counting the fuel and the building. Coal lets out the most carbon, and gas a bit over half as much. The others let out so little that they round to 0. This is a simple model. Real swaps take years, cost money and need new wires. Batteries help too.',
      hint: 'Hint: which kind of block has the most carbon points? Start there.',
      tasks: [
        [{ q: 'Which swap cuts the most carbon?', a: 'Coal to wind', w: ['Gas to wind', 'Solar to wind'], why: 'Coal has the most carbon points, so taking it away helps most.' }],
        [{ q: 'Why not swap every block for wind and solar in this game?', a: 'You still need power on a still, dark night', w: ['Wind costs too many points', 'The Sun is too hot'], why: 'Batteries, dams and other steady sources help fill the gap.' },
         { q: 'Swap one coal block for a gas block. What happens to the carbon?', a: 'It drops by 3', w: ['It goes to 0', 'It goes up by 3'], why: '8 − 5 = 3. It’s better, but not zero.' }],
        [{ q: 'Coal lets out about 820 grams per unit of electricity, and gas about 490. About what fraction of coal’s carbon is gas?', a: 'Three fifths', w: ['One tenth', 'Nine tenths'], why: '490 ÷ 820 is about 0.6.' },
         { q: 'Building a wind turbine takes steel and concrete. Is its carbon really zero?', a: 'No, but it’s tiny next to coal', w: ['Yes, exactly zero', 'No, it’s more than coal'], why: 'Counting the building, wind is about 11 grams and coal is about 820.' }],
      ],
      done: ['You cut the carbon in half!', 'Less carbon, and the lights stay on at night. That’s the real puzzle engineers work on.', 'You solved it with real limits: steady power, few rivers and only a handful of swaps.'],
    },

    /* 3. Will It Run Out? EIA's grouping: renewable, fossil fuels, and uranium (nonrenewable, not a fossil fuel). */
    fuels: {
      bins: [
        { id: 'renew', name: 'Renewable', color: '#3F9A5F' }, { id: 'fossil', name: 'Fossil fuel', color: '#B4562A' }, { id: 'nuke', name: 'Nuclear fuel', color: '#7A5AA0' },
      ],
      key: [
        '<b>Renewable:</b> nature keeps making more. <b>Fossil fuel:</b> made from living things buried long, long ago. It can run out. <b>Nuclear fuel:</b> a special metal from the ground. It can run out too.',
        '<b>Renewable:</b> nature refills it quickly. <b>Fossil fuel:</b> made from living things buried for millions of years. People burn it for energy. <b>Nuclear fuel:</b> uranium, a metal that gives heat when its atoms split.',
        '<b>Renewable:</b> refilled within a human lifetime. <b>Fossil fuel:</b> ancient carbon, millions of years old. <b>Nuclear fuel:</b> nonrenewable, but with no ancient carbon to burn.',
      ],
      hint: { renew: 'Does nature make more of it all the time?', fossil: 'Did it come from living things buried long ago?', nuke: 'Is it about uranium or splitting atoms?' },
      ask: 'Where does each one belong? Tap the best fit.',
      cards: [
        { t: 'Sunlight', a: 'renew', lv: 1, why: 'The Sun will keep shining for billions of years.' },
        { t: 'Wind', a: 'renew', lv: 1, why: 'The Sun warms the air unevenly, and that keeps wind blowing.' },
        { t: 'A rushing river', a: 'renew', lv: 1, why: 'The water cycle refills rivers with rain and snow.' },
        { t: 'Coal', a: 'fossil', lv: 1, why: 'Coal is made from swamp plants that were buried long ago.' },
        { t: 'Natural gas', a: 'fossil', lv: 1, why: 'It formed deep underground from tiny buried living things.' },
        { t: 'Gasoline for a car', a: 'fossil', lv: 1, why: 'Gasoline is made from oil, and oil is a fossil fuel.' },
        { t: 'Uranium, a metal that can give off lots of heat', a: 'nuke', lv: 1, why: 'Nuclear power plants use it.' },
        { t: 'Heat from deep inside the Earth', a: 'renew', lv: 2, why: 'It’s called geothermal energy. The Earth keeps making more heat.' },
        { t: 'Firewood, when new trees are planted', a: 'renew', lv: 2, why: 'New trees can grow back in a few decades. Burning wood does make smoke, though.' },
        { t: 'Oil pumped from deep underground', a: 'fossil', lv: 2, why: 'It took millions of years to form.' },
        { t: 'Heats water by splitting tiny atoms', a: 'nuke', lv: 2, why: 'Nothing burns in a nuclear reactor.' },
        { t: 'Made from swamp plants buried for millions of years', a: 'fossil', lv: 2, why: 'That’s how coal forms.' },
        { t: 'Car fuel called ethanol, made from corn', a: 'renew', lv: 3, why: 'Farmers can grow more corn next year. You saw it on the Ohio Flyover!' },
        { t: 'Gas that rotting food makes in a landfill', a: 'renew', lv: 3, why: 'People keep making food scraps, so it counts as renewable.' },
        { t: 'Can run out, but was never alive', a: 'nuke', lv: 3, why: 'Uranium is a metal in rocks. It isn’t a fossil fuel.' },
        { t: 'Propane for a grill', a: 'fossil', lv: 3, why: 'Propane comes from natural gas and oil.' },
        { t: 'Formed from tiny sea life buried under mud', a: 'fossil', lv: 3, why: 'That’s how most oil and natural gas began.' },
        { t: 'Leaves used fuel that must be stored safely for thousands of years', a: 'nuke', lv: 3, why: 'There isn’t much of it, but it has to be guarded for a very long time.' },
      ],
      found: [ // renewable, fossil, nuclear: what it does well, and what is tricky
        ['Good: it won’t run out, and sun, wind and water power don’t make smoke. Tricky: the wind can stop, and the Sun sets.', 'Good: it works day and night. Tricky: burning it makes dirty air and carbon dioxide, which warms the Earth.', 'Good: it works day and night without smoke. Tricky: its used fuel stays dangerous for a very long time.'],
        ['Good: it won’t run out, and most kinds add very little carbon. Tricky: wind and sun come and go, and big projects need land or change rivers.', 'Good: it’s easy to store and use any time. Tricky: burning it pollutes the air and adds carbon dioxide to the Greenhouse Blanket.', 'Good: steady power with very little carbon. Tricky: plants cost a lot to build, and used fuel must be guarded.'],
        ['Good: very low carbon, and sun and wind cost nothing as fuel. Tricky: output rises and falls, so grids need storage, long wires or backup.', 'Good: stored energy you can call on in minutes or hours. Tricky: it moves carbon buried for millions of years into the air, and dirty air harms people’s lungs.', 'Good: steady, and about as low in carbon as wind. Tricky: it’s slow and costly to build, and used fuel must be stored safely for thousands of years.'],
      ],
      foundTitles: ['Renewable', 'Fossil fuels', 'Nuclear'],
      tasks: [
        [{ q: 'Which of these could run out one day?', a: 'Coal', w: ['Wind', 'Sunlight'], why: 'Nature takes millions of years to make more coal.' }],
        [{ q: 'Someone says, “Nuclear isn’t renewable, so it must be a fossil fuel.” Is that right?', a: 'No, uranium was never alive', w: ['Yes, they’re the same thing', 'Yes, because it burns'], why: 'It can run out, but it’s a metal from rocks.' }],
        [{ q: 'Which sentence is the fairest?', a: 'Every source does something well and has a cost', w: ['Renewables have no downsides', 'Fossil fuels do nothing well'], why: 'Good choices compare the whole picture. The size of each cost matters, too.' }],
      ],
      done: ['You know what can run out and what keeps coming!', 'You can sort the sources and say what’s tricky about each one.', 'Fair comparing is what real energy planners do.'],
    },

    /* 4. Watt Watch: typical wattages (Penn State appliance table, within its range); LED 9 W and old bulb 60 W give about the same light. Level 3 uses watt-hours = watts x hours. */
    watts: {
      items: [
        { id: 'led', name: 'LED bulb', w: 9 }, { id: 'laptop', name: 'Laptop', w: 50 }, { id: 'old', name: 'Old-style bulb', w: 60 },
        { id: 'micro', name: 'Microwave', w: 1000 }, { id: 'hair', name: 'Hair dryer', w: 1500 }, { id: 'dryer', name: 'Electric clothes dryer', w: 3000 },
      ],
      sets: [
        { unit: 'watts', list: [['led'], ['laptop'], ['hair'], ['dryer']] },
        { unit: 'watts', list: [['led'], ['old'], ['micro'], ['hair'], ['dryer']] },
        { unit: 'watt-hours', list: [['led', 8, '8 hours'], ['laptop', 2, '2 hours'], ['hair', 1 / 6, '10 minutes'], ['old', 8, '8 hours'], ['dryer', 1, '1 hour']] },
      ],
      ask: [
        'All of these use electricity. Some sip it and some gulp it! Tap them in order, from the one that uses the least to the one that uses the most.',
        'A watt tells how fast something uses energy. Predict the order, from the fewest watts to the most.',
        'Now time counts too! Watts times hours gives watt-hours, the energy used. Predict the order, from the least energy to the most.',
      ],
      note: [
        'Things that make heat use the most. An electric clothes dryer makes heat and spins, too.',
        'Things that make heat use the most watts. An LED bulb gives about as much light as the old bulb with much less energy, because the old bulb wastes most of its energy as heat.',
        'A small thing left on for hours can use more than a big thing used for minutes. The old bulb beat the hair dryer!',
      ],
      small: 'These are typical numbers. Yours at home may be higher or lower. The label on each thing tells you.',
      tasks: [
        [{ q: 'What do the biggest users have in common?', a: 'They make heat', w: ['They are blue', 'They are quiet'], why: 'Making heat takes a lot of energy.' },
         { q: 'What’s an easy way to use less?', a: 'Turn off lights when you leave', w: ['Leave the fridge open', 'Run a half-empty dryer'], why: 'Little savings add up when everyone helps.' }],
        [{ q: 'An old bulb uses 60 watts and an LED uses 9. How many watts do you save by switching?', a: '51', w: ['69', '6'], why: '60 − 9 = 51, for about the same light.' },
         { q: 'Which saves the most energy?', a: 'Hanging one load of clothes to dry', w: ['Closing a laptop for a minute', 'Turning off one LED for a minute'], why: 'The dryer has the longest bar by far.' }],
        [{ q: 'A 1,500-watt heater runs for 2 hours. How much energy does it use?', a: '3,000 watt-hours', w: ['750 watt-hours', '1,502 watt-hours'], why: '1,500 × 2 = 3,000. That’s 3 kilowatt-hours.' },
         { q: 'Heating and cooling use more than half of a typical home’s energy. What helps most?', a: 'Turning the heat down a few degrees at night', w: ['Unplugging one phone charger', 'Using a smaller night light'], why: 'Work on the biggest user first.' }],
      ],
      done: ['You know what sips and what gulps!', 'Watch the heat makers. That’s where the big savings are.', 'Watts times time: now you can work out the energy of anything.'],
    },

    /* 5. Quick Quiz: 8 per level; the last one in each level looks back at an earlier deck */
    quiz: [
      [
        { q: 'What pushes the blades of a wind turbine?', a: 'Moving air', w: ['Falling water', 'Steam'], why: 'Wind is moving air.' },
        { q: 'When do solar panels rest?', a: 'At night', w: ['At noon', 'On Mondays'], why: 'They need light.' },
        { q: 'Which one is a fossil fuel?', a: 'Coal', w: ['Wind', 'Sunlight'], why: 'Coal is made from plants buried long ago.' },
        { q: 'Which one won’t run out?', a: 'Wind', w: ['Oil', 'Coal'], why: 'The Sun keeps the air moving.' },
        { q: 'How does electricity get to your home?', a: 'Through wires', w: ['In trucks', 'In water pipes'], why: 'The wires and power plants together are called the grid.' },
        { q: 'Which uses the most electricity?', a: 'An electric clothes dryer', w: ['An LED bulb', 'A laptop'], why: 'Making heat takes lots of energy.' },
        { q: 'You see a power line on the ground. What do you do?', a: 'Stay far away and tell a grown-up', w: ['Move it with a stick', 'Step over it'], why: 'A line on the ground can still be dangerous.' },
        { q: 'Look back at the Flyover Gallery. What do bees carry between flowers?', a: 'Pollen', w: ['Seeds', 'Rain'], why: 'That’s how apples get their start.' },
      ],
      [
        { q: 'What does a generator use to make electricity?', a: 'Spinning', w: ['Smoke', 'Sound'], why: 'Wind, water or steam can do the spinning.' },
        { q: 'What does a cooling tower’s white puff contain?', a: 'Tiny water drops', w: ['Black smoke', 'Sand'], why: 'It’s a little cloud, not smoke.' },
        { q: 'What makes most of Ohio’s electricity?', a: 'Natural gas', w: ['Dams', 'Wind'], why: 'Gas comes first in Ohio, and coal is second.' },
        { q: 'Burning which fuel lets out the most carbon for the same electricity?', a: 'Coal', w: ['Natural gas', 'Uranium'], why: 'Gas is a bit over half of coal, and uranium isn’t burned.' },
        { q: 'Is uranium a fossil fuel?', a: 'No, it’s a metal from rocks', w: ['Yes, it’s made of dead plants', 'Yes, it’s a kind of oil'], why: 'It can run out, but it was never alive.' },
        { q: 'What can save solar power for the evening?', a: 'A battery', w: ['A mirror', 'A cooling tower'], why: 'It fills up in the day and empties after dark.' },
        { q: 'Why does an LED bulb save energy?', a: 'It wastes less as heat', w: ['It makes no light', 'It uses sunlight'], why: 'LEDs use at least 75% less than old-style bulbs.' },
        { q: 'Look back at the Greenhouse Blanket. What does extra carbon dioxide do?', a: 'Holds in more heat', w: ['Blocks the wind', 'Makes the Sun brighter'], why: 'It makes the blanket thicker.' },
      ],
      [
        { q: 'About how much U.S. electricity came from wind, solar and dams together in 2025?', a: 'About one quarter', w: ['About one tenth', 'About three quarters'], why: '11 + 7 + 6 = 24%.' },
        { q: 'Why is solar different from almost every other power source?', a: 'It needs no turbine', w: ['It makes the most carbon', 'It works best at night'], why: 'Light turns straight into electricity.' },
        { q: 'What must a grid balance every second?', a: 'Electricity made and electricity used', w: ['Coal and gas', 'Wind and rain'], why: 'If they don’t match, the power can fail.' },
        { q: 'Coal is about 820 grams of carbon dioxide per kilowatt-hour, and wind is about 11. About how many times more is coal?', a: '75 times', w: ['8 times', '800 times'], why: '820 ÷ 11 is about 75.' },
        { q: 'A 50-watt laptop runs for 4 hours. How many watt-hours is that?', a: '200', w: ['54', '12.5'], why: '50 × 4 = 200.' },
        { q: 'Which is nonrenewable but not a fossil fuel?', a: 'Uranium', w: ['Natural gas', 'Geothermal heat'], why: 'It’s a metal, and only so much can be mined.' },
        { q: 'About how much of a home’s electricity can standby power use?', a: 'About 5 to 10%', w: ['About 50%', 'Exactly 0%'], why: 'That’s the usual range scientists give for homes.' },
        { q: 'Look back at the Carbon Trail. Why does burning coal add carbon to today’s air?', a: 'Its carbon was buried for millions of years', w: ['Coal eats oxygen forever', 'It makes brand-new atoms'], why: 'It moves old carbon out of the ground and into the air.' },
      ],
    ],

    /* 6. Paper Mission */
    mission: {
      title: 'Standby Hunt',
      time: 'About 20 minutes, after dark if you can',
      where: 'One room at home, with a grown-up',
      supplies: ['Paper on a clipboard or a hard book', 'A pencil', 'A flashlight', 'A grown-up to do any unplugging'],
      steps: [
        ['Do this with a grown-up. Look, but don’t touch plugs, outlets or cords. Only the grown-up unplugs things. Don’t turn off or unplug the fridge, the internet box, alarms or anything medical.',
         'Pick one room. Turn everything off the normal way.',
         'Clear the floor. Turn off the lights and use a flashlight if you walk. Look for little lights and glowing clocks. Those things are still sipping electricity! Skip anything that runs on batteries.',
         'Turn the lights back on. Draw each thing you found.',
         'Count them. Write the number big at the top of your page.',
         'Ask your grown-up which ones could be switched all the way off. Put a star by those.'],
        ['Do this with a grown-up. Look, but don’t touch plugs, outlets or cords. Only the grown-up unplugs things. Don’t turn off or unplug the fridge, the internet box, alarms or anything medical.',
         'Pick one room. Before you look, write down your guess: how many things use electricity while they’re “off”?',
         'Clear the floor. Turn everything off, then the lights, and use a flashlight if you walk. Skip anything that runs on batteries. Hunt for little lights, clocks and warm chargers. Let the grown-up check if a charger is warm.',
         'Make a table: the thing, the clue you saw, and whether it needs to stay on.',
         'Compare your count to your guess.',
         'Choose one thing with your grown-up to switch off fully every night. A power strip with a switch can turn off several at once.'],
        ['Do this with a grown-up. Look, but don’t touch plugs, outlets or cords. Only the grown-up unplugs things. Don’t turn off or unplug the fridge, the internet box, alarms or anything medical.',
         'Pick one room and predict how many things draw power while they’re “off”.',
         'Clear the floor. Hunt with the lights out, and use a flashlight if you walk. Count only things that plug in. Make a table: the thing, the clue, and whether it needs to stay on.',
         'Estimate: say each one uses 2 watts all day. Multiply your count by 2, then by 24. That’s watt-hours in one day.',
         'Multiply by 365, then divide by 1,000. That’s kilowatt-hours in a year. With your grown-up, find the price of 1 kilowatt-hour on the electric bill and work out the cost.',
         'Some things have no light but still use power. What does that mean for your count? Write one sentence about what your method might miss.'],
      ],
      why: 'Many machines keep sipping electricity while they wait for a remote, a button or a clock. In many homes it adds up to about 5 to 10% of the electricity. Finding it is the first step to saving it.',
    },
  },

  /* ================= Zone 6: Water (Captain Amara, the Map Room) =================
     Station 1 of deck 1 follows water through nature. This deck follows it through a town. */
  water: {
    hello: [
      'Welcome to the Map Room! Turn on a tap and water comes out. Where was it yesterday? Let’s follow it.',
      'Rivers, pipes and towers all work together to fill one glass. Let’s trace the route on the map.',
      'Very little of Earth’s water is ready to drink. Let’s measure how little, and see how a town cleans it and sends it on.',
    ],
    stations: [
      { id: 'tap', title: 'Tap Water Trip', blurb: 'Follow water from the river to your glass and back.', badge: 'Pipe Navigator' },
      { id: 'clean', title: 'Clean It Up', blurb: 'Pick the right step. Watch murky water clear.', badge: 'Water Cleaner' },
      { id: 'cups', title: '100 Cups', blurb: 'If Earth’s water filled 100 cups, how many could you drink?', badge: 'Cup Counter' },
      { id: 'drip', title: 'Beat the Drip', blurb: 'Work the tap. Don’t waste a drop.', badge: 'Drip Stopper' },
      { id: 'quiz', title: 'Quick Quiz', blurb: 'Eight questions at your level.', badge: 'Map Room Expert' },
      { id: 'mission', title: 'Paper Mission: Faucet Test', blurb: 'Measure how fast your tap runs.', badge: 'Faucet Tester', paper: true },
    ],

    /* 1. Tap Water Trip: the first stop is where the drop starts; the rest are found in order */
    tap: {
      ask: 'I’ll mark where the water starts. You find where it goes next.',
      stops: [
        { id: 'source', name: 'River or lake', find: ['', '', ''],
          say: ['The trip starts here. A big pipe pulls in water from a river or lake.', 'Many towns take water from a river or lake. Others pump it up from wells in the ground.', 'This is the source. Cincinnati gets about 88% of its water from the Ohio River and about 12% from wells. Some towns use only wells.'] },
        { id: 'plant', name: 'Cleaning plant', find: ['River water has mud and germs. Find the round tanks where it gets cleaned first.', 'River water isn’t safe to drink yet. Where does it go?', 'Where does it go next?'],
          say: ['Here the mud sinks, and germs are killed. Now it’s safe to drink.', 'It’s called a treatment plant. Dirt settles out, sand filters the water and the last germs are killed.', 'Workers test the water again and again, because it has to meet safety rules before it leaves.'] },
        { id: 'tower', name: 'Water tower', find: ['Clean water gets pumped up high. Find the tall tower.', 'Now it’s clean. Where is it stored up high?', 'Where does it go next?'],
          say: ['The tower holds water up high. The weight of the water helps push it down through the pipes to homes.', 'Because the tower is high, gravity pushes the water into the pipes. That push is called water pressure.', 'Pumps often fill it at night, when people use less. In the morning rush it helps keep the pressure steady. Not every town needs a tower.'] },
        { id: 'home', name: 'Home', find: ['Down the pipes it goes. Who’s thirsty? Find the house.', 'Pressure pushes it through pipes under the street. To where?', 'Where does it go next?'],
          say: ['Splash! You drink it, wash with it and flush it. Then it goes down the drain.', 'You use it for a moment, and then it leaves by a different pipe. Clean water and used water never share a pipe.', 'Used water is called wastewater. It leaves by sewer pipes, kept apart from the clean ones. Some homes use a septic tank in the yard instead.'] },
        { id: 'waste', name: 'Used-water plant', find: ['Used water is dirty. Find the other round tanks, where it gets cleaned again.', 'Used water can’t go straight to the river. Where does it stop?', 'Where does it go next?'],
          say: ['Used water gets cleaned here. Tiny living things help by eating the mess!', 'Heavy bits sink. Then helpful bacteria eat what’s left. It’s a busy place!', 'Bacteria eat the waste, then they’re settled out too. The water is usually disinfected before it leaves.'] },
        { id: 'river', name: 'Back to the river', find: ['It’s clean enough to go back to nature. Find the river on the other side.', 'Cleaned again. Where can it go now?', 'Where does the trip end?'],
          say: ['Back to the river! Fish and plants use it, and the trip can start again.', 'It flows away downstream. The next town may pull it in, clean it and use it again.', 'The Ohio River runs 981 miles to the Mississippi, and about 5 million people get drinking water from it. One town’s river is the next town’s tap.'] },
      ],
      no: { source: 'We’ve been there already. Follow the pipes forward.', plant: 'We’ve been there already. Follow the pipes forward.', tower: 'Not yet. Only clean water goes up in the tower.', home: 'Not yet! It needs to be clean and ready first.', waste: 'Not yet. That plant is for water people have used.', river: 'Not yet. That’s the very end of the trip.', back: 'We’ve been there already. Follow the pipes forward.' },
      tasks: [
        [{ q: 'Why is a water tower so tall?', a: 'So gravity can push water to homes', w: ['So birds can drink', 'So it can catch rain'], why: 'High-up water pushes down through the pipes.' },
         { q: 'What cleans water after you use it?', a: 'The used-water plant', w: ['The water tower', 'The kitchen sink'], why: 'It gets cleaned before it goes back to the river.' }],
        [{ q: 'Why do towns use two sets of pipes?', a: 'To keep clean water apart from used water', w: ['One is for hot water and one is for cold', 'One is for winter'], why: 'Mixing them could make people sick.' },
         { q: 'What helps eat the mess in used water?', a: 'Bacteria', w: ['Fish', 'Sand'], why: 'The right bacteria are a big help.' }],
        [{ q: 'A town upstream spills something in the river. Who should be warned?', a: 'Towns downstream that drink from it', w: ['Towns upstream', 'Nobody, rivers clean themselves at once'], why: 'Water carries the spill down to them. The Ohio River has stations that watch for spills.' },
         { q: 'The power goes out for an hour. How can a water tower keep taps running?', a: 'Gravity still pushes the water down', w: ['The tower makes its own power', 'It can’t'], why: 'The pumps stop, but water stored up high still pushes.' }],
      ],
      done: ['You followed water all the way through town!', 'River to tap to river. You know the whole route.', 'You can explain why everyone along a river shares the same water.'],
    },

    /* 2. Clean It Up: steps in order (CDC: coagulation and flocculation, sedimentation, filtration, disinfection; EPA for wastewater) */
    clean: {
      tools: {
        screen: { name: 'Screen', does: 'Catches big things like sticks' },
        clump: { name: 'Clumper', does: 'Makes tiny dirt stick together' },
        settle: { name: 'Settling tank', does: 'Lets heavy bits sink' },
        filter: { name: 'Sand filter', does: 'Traps small bits' },
        air: { name: 'Air and helpful bacteria', does: 'Bacteria eat the waste' },
        kill: { name: 'Germ killer', does: 'Kills germs that are left' },
      },
      jobs: {
        easy: { title: 'River water, on its way to your tap', order: ['screen', 'filter', 'kill'], show: ['screen', 'filter', 'kill'] },
        river: { title: 'River water, on its way to your tap', order: ['screen', 'clump', 'settle', 'filter', 'kill'], show: ['screen', 'clump', 'settle', 'filter', 'kill'] },
        used: { title: 'Used water, on its way to the river', order: ['screen', 'settle', 'air', 'settle', 'kill'], show: ['screen', 'settle', 'air', 'kill'] },
      },
      levels: [['easy'], ['river'], ['river', 'used']],
      ask: [
        'This river water has sticks, mud and germs. What should we do first? Tap a cleaning step.',
        'Five steps turn river water into tap water. Pick them in an order that works.',
        'Two jobs today: clean river water for the tap, then clean used water for the river. One tank gets used twice!',
      ],
      yes: {
        easy: ['The screen caught the sticks and leaves.', 'The sand trapped the mud. It looks clear now! But some germs are too small to see.', 'The germs are gone. Now it’s safe to drink!'],
        river: ['The screen caught the sticks and leaves.', 'A bit of mineral salt made the tiny dirt stick together in clumps.', 'The clumps were heavy, so they sank to the bottom.', 'Sand trapped the last small bits. It looks clear! But some germs are too small to see.', 'The germs are gone. A little germ killer stays in to protect the water in the pipes.'],
        used: ['The screen caught rags, wipes and other trash that should never be flushed.', 'Heavy bits sank to the bottom and were taken away.', 'Air bubbles keep the good bacteria alive, and they ate the waste.', 'The bacteria clumped up and sank. Same kind of tank, second job!', 'Now it’s clean enough for the river. It isn’t for drinking.'],
      },
      no: {
        again: 'That step is done already. What’s still in the water?',
        clump: 'Sticks and leaves would jam the mixer. Catch the big things first.',
        settle: 'Look for what’s in the way first. Is the water ready for a rest?',
        filter: 'That would clog the sand right away. Take out more dirt first.',
        air: 'Take out the big, heavy stuff first. Then the bacteria can do their job.',
        kill: 'Germs can hide in dirty water. Get it clearer first, then kill the germs.',
        settle_river: 'Some mud would sink, but the tiniest dirt would stay floating. Make it stick together first.',
        settle_air: 'The heavy bits already sank. What’s left is too light. What could eat it?',
      },
      safe: 'Never drink from a river, lake or stream, even if it looks clear. Clear isn’t the same as clean.',
      tasks: [
        [{ q: 'The water looked clear after the sand. Was it safe yet?', a: 'No, it could still have germs', w: ['Yes, clear means clean', 'Yes, sand kills germs'], why: 'Germs are too small to see.' }],
        [{ q: 'Why clump the dirt before letting it sink?', a: 'Big clumps are heavy enough to sink', w: ['Clumps float better', 'It makes the water taste sweet'], why: 'Tiny bits can stay floating for days.' }],
        [{ q: 'Which living things do useful work at a used-water plant?', a: 'Bacteria', w: ['Frogs', 'Seaweed'], why: 'They eat the waste, and air keeps them alive.' },
         { q: 'What should go down a toilet?', a: 'Only pee, poop and toilet paper', w: ['Wipes that say “flushable”', 'Paper towels'], why: 'Wipes and towels don’t fall apart well, and they clog pipes and screens.' }],
      ],
      done: ['You made muddy water safe to drink!', 'Screen, clump, settle, filter, kill. That’s how many towns do it.', 'You cleaned it coming in and going out. That’s the whole job.'],
    },

    /* 3. 100 Cups. USGS: about 97% of Earth's water is salty; of the fresh water, about 68.7% is ice, 30.1% is underground and the rest is about 1.2%, over half of it frozen ground (0.86%); lakes, rivers, swamps, soil and air together are about 0.4%. */
    cups: {
      rounds: [
        { id: 'salt', lv: [1, 2, 3], n: 97, color: '#2F6F9E', name: 'salty', other: 'fresh', q: 'Pour all the water on Earth into 100 cups. How many cups would be salty?', why: ['97 cups are salty. Only 3 are fresh!', '97 are salty, mostly in the oceans. That leaves only 3 cups of fresh water.', 'About 97%. Most is ocean, and a little is in salty lakes and salty groundwater.'] },
        { id: 'ice', lv: [1, 2, 3], n: 69, color: '#3E9BC8', name: 'frozen', other: 'not frozen', q: 'Now take just the fresh water and pour it into 100 new cups. How many would be frozen?', why: ['69 cups are ice! Most of it is in Antarctica and Greenland.', '69 are locked up in ice and snow, mostly in Antarctica and Greenland.', 'About 69% is in glaciers, ice sheets and lasting snow, mostly in Antarctica and Greenland.'] },
        { id: 'ground', lv: [2, 3], n: 30, color: '#A8704F', name: 'underground', other: 'everywhere else', q: 'Same 100 cups of fresh water. How many would be underground?', why: ['', '30 are underground, filling the tiny gaps in soil and rock. Wells reach some of it.', 'About 30% is groundwater. A layer that holds a lot of it is called an aquifer.'] },
        { id: 'top', lv: [3], n: 1, color: '#2F7A4A', name: 'for everything else', other: 'ice, snow and underground', q: 'Last one. Of those 100 cups of fresh water, how many are left for everything else: rivers, lakes, clouds, wet soil and frozen ground?', why: ['', '', 'About 1 cup! More than half of it is frozen ground. All the rivers and freshwater lakes on Earth fill less than half a cup, and we share them with nature.'] },
      ],
      ask: ['Let’s guess how much of Earth’s water you could drink. Slide to your guess, then lock it in.', 'Earth looks blue from up here. But how much of that water could you drink? Make your guesses.', 'Estimate first, then check it against the science. Being off is fine. Being surprised is better.'],
      tasks: [
        [{ q: 'Why can’t we just drink ocean water?', a: 'It’s too salty', w: ['It’s too blue', 'It’s too cold'], why: 'Drinking salty water makes you even thirstier.' }],
        [{ q: 'Where is most of the fresh water that isn’t frozen?', a: 'Underground', w: ['In rivers', 'In clouds'], why: 'There’s far more under your feet than in all the rivers.' }],
        [{ q: 'Out of 10,000 cups of ALL Earth’s water, about 300 are fresh. About 30% of the fresh water is underground. How many cups is that?', a: '90', w: ['30', '9'], why: '10% of 300 is 30, and 3 × 30 = 90.' },
         { q: 'People pump groundwater faster than rain refills it. What happens?', a: 'Wells can run dry', w: ['The ocean gets fresher', 'It turns to ice'], why: 'Some groundwater took thousands of years to collect.' }],
      ],
      done: ['Now you know why fresh water is special!', 'A blue planet, but only about 1 cup in 100 is fresh and not frozen. Good estimating!', 'You put real numbers on something most people only guess at.'],
    },

    /* 4. Beat the Drip. Flow: 2 gallons a minute (EPA's figure for a typical bathroom faucet). Seconds are story seconds; speed is how many pass in one real second. */
    drip: {
      gpm: 2,
      jobs: [
        { id: 'teeth', lv: [1, 2, 3], name: 'Brush your teeth', speed: 12, goal: 1, steps: [['Wet the brush', 5, 1], ['Brush, brush, brush', 110, 0], ['Rinse', 8, 1]] },
        { id: 'hands', lv: [2, 3], name: 'Wash your hands', speed: 5, goal: 1, steps: [['Wet your hands', 5, 1], ['Rub in the soap', 20, 0], ['Rinse', 10, 1]] },
        { id: 'pots', lv: [3], name: 'Wash the pots', speed: 30, goal: 4, steps: [['Wet the pots', 30, 1], ['Scrub them', 200, 0], ['Rinse', 45, 1]] },
      ],
      ask: ['You’re in charge of the tap! Turn it on when water is needed. Turn it off when it isn’t.', 'Two jobs, one tap. Only run the water when the job needs it.', 'Three jobs. Watch the gallons, and beat the goal on each one.'],
      note: ['Turning off the tap while you brush can save about 4 gallons each time. That’s a lot of pitchers!', 'This tap runs at 2 gallons a minute. Brushing twice a day, you could save over 200 gallons a month!', 'This tap runs at 2 gallons a minute. Yours may be different, so the paper mission shows you how to test it.'],
      tasks: [
        [{ q: 'When should the tap be off?', a: 'While you’re brushing', w: ['While you’re rinsing', 'Never'], why: 'The water would just run down the drain.' },
         { q: 'You see a tap dripping. What should you do?', a: 'Tell a grown-up', w: ['Leave it', 'Put a sticker on it'], why: 'Drips add up all day and night.' }],
        [{ q: 'A tap runs at 2 gallons a minute. You leave it on for 3 minutes. How much water is that?', a: '6 gallons', w: ['5 gallons', '1 gallon'], why: '2 × 3 = 6.' },
         { q: 'Which room uses the most water in most homes?', a: 'The bathroom', w: ['The bedroom', 'The living room'], why: 'Toilets, showers and sinks use more than half of a home’s indoor water.' }],
        [{ q: 'A shower runs at 2.5 gallons a minute. How much do you save by going from 10 minutes to 6?', a: '10 gallons', w: ['15 gallons', '4 gallons'], why: '4 minutes × 2.5 = 10.' },
         { q: 'A family’s leaks waste about 180 gallons a week. About how much is that in a year?', a: 'About 9,400 gallons', w: ['About 940 gallons', 'About 94,000 gallons'], why: '180 × 52 = 9,360. Fixing leaks is one of the best ways to save.' }],
      ],
      done: ['You’re the boss of the tap!', 'On when you need it, off when you don’t. Easy savings!', 'You can turn minutes into gallons. That’s how engineers find waste.'],
    },

    /* 5. Quick Quiz: 8 per level; the last one in each level looks back at an earlier deck */
    quiz: [
      [
        { q: 'Where might a town’s tap water come from?', a: 'A river, a lake or a well', w: ['The ocean, with no cleaning', 'A cloud pipe'], why: 'Then it gets cleaned.' },
        { q: 'River water looks clear. Can you drink it?', a: 'No, it can have germs', w: ['Yes, clear means safe', 'Only on sunny days'], why: 'Germs are too small to see.' },
        { q: 'What holds water up high for a town?', a: 'A water tower', w: ['A lighthouse', 'A windmill'], why: 'High water pushes down through pipes.' },
        { q: 'Is most of the water on Earth salty or fresh?', a: 'Salty', w: ['Fresh', 'Half and half'], why: '97 cups out of 100.' },
        { q: 'Most of Earth’s fresh water is…', a: 'Frozen', w: ['In rivers', 'In bottles'], why: 'It’s ice in Antarctica and Greenland.' },
        { q: 'What saves water when you brush your teeth?', a: 'Turning off the tap', w: ['Brushing in the dark', 'Using a bigger cup'], why: 'It can save about 4 gallons.' },
        { q: 'Where does water go after the drain?', a: 'To a place that cleans it', w: ['Straight to your neighbor', 'It disappears'], why: 'Then it goes back to nature.' },
        { q: 'Look back at the Engine Room. What spins when water falls through a dam?', a: 'A turbine', w: ['A solar panel', 'A battery'], why: 'It’s a wheel that helps make electricity.' },
      ],
      [
        { q: 'What pushes water from a tower to your tap?', a: 'Gravity', w: ['Wind', 'Sunlight'], why: 'The water is up high, and gravity pulls it down.' },
        { q: 'Which cleaning step comes last?', a: 'Killing the germs', w: ['Catching sticks', 'Letting dirt sink'], why: 'Germs can hide in dirty water, so clear it first.' },
        { q: 'Water stored underground in soil and rock is called…', a: 'Groundwater', w: ['Rainwater', 'Seawater'], why: 'Wells bring it up.' },
        { q: 'Out of 100 cups of Earth’s water, about how many are fresh?', a: '3', w: ['30', '50'], why: 'And most of that is ice.' },
        { q: 'What do helpful bacteria do for used water?', a: 'Eat the waste', w: ['Make it salty', 'Freeze it'], why: 'Air bubbles keep them alive.' },
        { q: 'A tap runs at 2 gallons a minute for 5 minutes. How much is that?', a: '10 gallons', w: ['7 gallons', '2.5 gallons'], why: '2 × 5 = 10.' },
        { q: 'Why shouldn’t wipes go in the toilet?', a: 'They clog pipes and screens', w: ['They turn the water green', 'They float to the tower'], why: 'Most of them don’t fall apart like toilet paper.' },
        { q: 'Look back at the Flyover Gallery. Why do farmers leave trees beside a stream?', a: 'To catch soil and fertilizer', w: ['To make the stream faster', 'To block the Sun from corn'], why: 'Cleaner streams mean cleaner rivers.' },
      ],
      [
        { q: 'About what share of Earth’s fresh water is ice and snow?', a: 'A bit over two thirds', w: ['About one tenth', 'Almost all of it'], why: 'About 69%.' },
        { q: 'An underground layer that holds lots of water is an…', a: 'Aquifer', w: ['Estuary', 'Altitude'], why: 'Wells reach down into it.' },
        { q: 'Why add clumping minerals before settling?', a: 'Tiny dirt is too light to sink on its own', w: ['They kill every germ', 'They make water flow uphill'], why: 'Clumps are heavier, so they sink.' },
        { q: 'Why does the same water help many towns along a river?', a: 'Each cleans it, uses it, cleans it again and sends it on', w: ['Each town makes new water', 'Rivers flow in circles'], why: 'Downstream towns depend on upstream ones.' },
        { q: 'A toilet uses 1.6 gallons a flush. About how much do 5 flushes use?', a: '8 gallons', w: ['6.6 gallons', '16 gallons'], why: '1.6 × 5 = 8.' },
        { q: 'Which river does the Ohio River flow into?', a: 'The Mississippi', w: ['The Amazon', 'The Colorado'], why: 'They meet at Cairo, Illinois.' },
        { q: 'You catch 5 cups of water in 10 seconds. How many cups is that in a minute?', a: '30', w: ['50', '15'], why: 'A minute has six 10-second parts, and 5 × 6 = 30.' },
        { q: 'Look back at the Soil deck. Which ground lets rain soak in fastest?', a: 'Sandy soil', w: ['Packed clay', 'A parking lot'], why: 'Big grains leave big gaps.' },
      ],
    ],

    /* 6. Paper Mission */
    mission: {
      title: 'Faucet Test',
      time: 'About 20 minutes',
      where: 'The sink where you brush your teeth, with a grown-up',
      supplies: ['A big, light bowl or plastic pitcher', 'A measuring cup', 'A clock or timer that shows seconds', 'Paper and pencil', 'A thirsty plant, inside or out'],
      steps: [
        ['Do this with a grown-up. Use cold water only. Use a bowl that won’t break, and wipe up spills so nobody slips.',
         'Put the bowl under the tap. Your grown-up says “go” and counts 10 seconds. Run the tap, then stop.',
         'Scoop the water out with the measuring cup. Count the cups. Draw one cup for each one you count.',
         'A minute is six times as long. Draw your cups six times. That’s how much runs in one minute!',
         'Now brush your teeth with the tap off. High five! You just saved about two of those minutes.',
         'Give your test water to a plant.'],
        ['Do this with a grown-up. Use cold water only. Use a bowl that won’t break, and wipe up spills so nobody slips.',
         'Guess first: how many cups will run out in 10 seconds?',
         'Run the tap into the bowl for exactly 10 seconds. Measure the water in cups.',
         'Multiply by 6. That’s cups in one minute. There are 16 cups in a gallon. Is it more or less than a gallon?',
         'Brushing takes 2 minutes. Double your number to find how much you save each time you turn the tap off.',
         'Pour your test water on a plant. Put a note by the sink for your family.'],
        ['Do this with a grown-up. Use cold water only. Use a bowl that won’t break, and wipe up spills so nobody slips.',
         'Run the tap for 10 seconds and measure the water. Do it 3 times and find the average. (Add them up, then divide by 3.)',
         'Multiply the average by 6, then divide by 16. That’s gallons per minute. Compare it with the 2 in Beat the Drip.',
         'Work out one year: gallons per minute × 2 minutes × 2 brushings × 365 days. That’s what turning off the tap can save for one person.',
         'With your grown-up, look up your town’s water quality report. Does your water come from a river, a lake, wells or a mix?',
         'Use your test water on plants. Share your best number at dinner.'],
      ],
      why: 'You measured for 10 seconds and scaled it up to a minute. Engineers do the same thing, because a short test done carefully can tell you about a whole year.',
    },
  },

  /* ================= Zone 7: Waste and Recycling (Tomás, the Cargo Hold) =================
     Seven stations: Bryan's look book asks for the trash, recycling, composting, food waste and an ocean patrol with Albi. */
  waste: {
    hello: [
      'Welcome to the Cargo Hold! I sort everything on this ship. Nothing really goes “away.” Let’s see where it goes.',
      'Every bin leads somewhere. Let’s follow the recycling, the compost and the trash.',
      'The average American makes nearly 5 pounds of trash and recycling a day. Let’s find out where it goes, and how to shrink it.',
    ],
    stations: [
      { id: 'bins', title: 'Which Bin?', blurb: 'Recycle, compost or trash? Sort the ship’s cargo.', badge: 'Bin Boss' },
      { id: 'line', title: 'The Sorting Line', blurb: 'Put the machines in an order that works. Then press Run.', badge: 'Line Engineer' },
      { id: 'compost', title: 'Compost Chef', blurb: 'Mix browns and greens. Cook up some soil.', badge: 'Compost Chef' },
      { id: 'dig', title: 'Inside a Landfill', blurb: 'Look under the grass. It’s more than a hole.', badge: 'Landfill Inspector' },
      { id: 'patrol', title: 'Ocean Patrol', blurb: 'Help Albi stop trash before it reaches the sea.', badge: 'Sea Guard' },
      { id: 'quiz', title: 'Quick Quiz', blurb: 'Eight questions at your level.', badge: 'Cargo Hold Expert' },
      { id: 'mission', title: 'Paper Mission: Trash Audit', blurb: 'Sort one day of trash. Then graph it.', badge: 'Trash Detective', paper: true },
    ],

    /* 1. Which Bin? Items follow EPA's common-recyclables pages and Greater Cincinnati lists; towns differ, so the card says so. */
    bins: {
      bins: [
        { id: 'recycle', name: 'Recycle', color: '#2F6FB4' },
        { id: 'compost', name: 'Compost', color: '#5E8C3A' },
        { id: 'trash', name: 'Trash', color: '#6B6F73' },
        { id: 'drop', name: 'Special drop-off', color: '#B4562A', lv: 2 },
      ],
      note: ['Towns have different rules. These work in many places. Check yours with a grown-up.', 'Towns have different rules. These work in many places. “Special drop-off” means a store or a collection day, with a grown-up.', 'Towns have different rules, and your town’s list always wins. The compost bin here is a small backyard pile.'],
      ask: ['The cargo’s all mixed up! Where does each thing go?', 'Now there’s a fourth choice: things that need a special drop-off.', 'These are the tricky ones. The triangle on a package doesn’t always mean your town takes it.'],
      hint: { recycle: 'Is it a clean can, bottle, jar, box or paper?', compost: 'Did it grow? Will it rot nicely in a pile?', trash: 'It won’t rot nicely, and the sorting plant can’t use it.', drop: 'It could start a fire, leak or tangle a machine. It needs its own place.' },
      cards: [
        { t: 'Empty soda can', a: 'recycle', lv: 1, why: 'Metal can be melted and used again and again.' },
        { t: 'Cereal box, flattened', a: 'recycle', lv: 1, why: 'Thin cardboard gets mashed into new paper and boxes.' },
        { t: 'Empty water bottle', a: 'recycle', lv: 1, why: 'Plastic bottles and jugs are taken almost everywhere.' },
        { t: 'Cardboard box', a: 'recycle', lv: 1, why: 'Flatten it so it fits. Its fibers can be used several times.' },
        { t: 'Banana peel', a: 'compost', lv: 1, why: 'It rots into food for soil.' },
        { t: 'Apple core', a: 'compost', lv: 1, why: 'Fruit scraps are great compost “greens.”' },
        { t: 'Dry fall leaves', a: 'compost', lv: 1, why: 'They’re perfect compost “browns.”' },
        { t: 'Candy wrapper', a: 'trash', lv: 1, why: 'It’s small, and it’s often layers of plastic and metal stuck together.' },
        { t: 'Foam cup', a: 'trash', lv: 1, why: 'Most towns can’t recycle foam, and it doesn’t rot.' },
        { t: 'Dried-out marker', a: 'trash', lv: 1, why: 'It’s small and made of mixed parts, so the plant can’t sort it.' },
        { t: 'Soup can, rinsed', a: 'recycle', lv: 2, why: 'It’s steel, so a magnet can grab it.' },
        { t: 'Milk jug, empty', a: 'recycle', lv: 2, why: 'Jugs are one of the easiest plastics to recycle.' },
        { t: 'Coffee grounds', a: 'compost', lv: 2, why: 'They look brown, but they count as a “green” because they’re full of nitrogen.' },
        { t: 'Potato peels', a: 'compost', lv: 2, why: 'Vegetable scraps break down fast.' },
        { t: 'Chip bag', a: 'trash', lv: 2, why: 'It’s plastic and a thin metal coating stuck together. They’re too hard to pull apart.' },
        { t: 'Plastic fork', a: 'trash', lv: 2, why: 'It’s too small and thin for most sorting plants.' },
        { t: 'Old phone battery', a: 'drop', lv: 2, why: 'A crushed battery can start a fire in a truck. Hand it to a grown-up.' },
        { t: 'Plastic grocery bag', a: 'drop', lv: 2, why: 'Bags wrap around the machines at the plant. Many stores have a bin for them.' },
        { t: 'Old tablet', a: 'drop', lv: 2, why: 'It has a battery and useful metals inside. Electronics collections take it.' },
        { t: 'Broken garden hose', a: 'trash', lv: 3, why: 'Hoses tangle the machines. Workers call things like this “tanglers.”' },
        { t: 'Broken drinking glass', a: 'trash', lv: 3, why: 'It melts at a different heat than jars. A grown-up should wrap it first.' },
        { t: 'Chicken bones', a: 'trash', lv: 3, why: 'Meat and bones smell and bring animals to a backyard pile. Some big city compost sites can take them.' },
        { t: 'Leftover oil paint', a: 'drop', lv: 3, why: 'It can burn and it’s harmful. Grown-ups take it to a hazardous waste collection.' },
        { t: 'Glass jar, rinsed', a: 'recycle', lv: 3, why: 'Glass jars can be melted into new ones over and over. A few towns collect glass separately.' },
        { t: 'Crushed eggshells', a: 'compost', lv: 3, why: 'They break down slowly and add calcium.' },
      ],
      done: ['Every piece has a place! You sorted the whole load.', 'You even caught the batteries. My machines thank you.', 'When in doubt, look it up. Guessing wrong can spoil a whole load.'],
    },

    /* 2. The Sorting Line: put machines in order. Rules live in the app: hand first; roller jams on bags; magnet before kicker; roller before the camera. */
    line: {
      machines: {
        hand: { name: 'Helping hands', does: 'Workers pull out bags and batteries' },
        roller: { name: 'Big rollers', does: 'Big cardboard rides over the top' },
        magnet: { name: 'Magnet', does: 'Grabs steel cans' },
        kicker: { name: 'Metal kicker', does: 'Flings aluminum off the belt' },
        eye: { name: 'Camera and air jets', does: 'Spots plastic, then puffs it off' },
      },
      items: { steel: 'steel cans', alu: 'aluminum cans', plastic: 'plastic bottles', box: 'cardboard', glass: 'glass jars', bag: 'plastic bags', batt: 'batteries' },
      levels: [
        { use: ['magnet', 'kicker', 'eye'], load: ['steel', 'alu', 'plastic', 'glass'] },
        { use: ['hand', 'roller', 'magnet', 'kicker'], load: ['bag', 'box', 'steel', 'alu', 'glass'] },
        { use: ['hand', 'roller', 'magnet', 'kicker', 'eye'], load: ['bag', 'batt', 'box', 'steel', 'alu', 'plastic', 'glass'] },
      ],
      ask: ['Three machines, one belt. Tap them in the order you want. We need steel in one pile and aluminum in another.', 'Four stops now. Bags are on the belt, and bags love to wrap around things. What should come first?', 'Five stops, and a battery is hiding in the load. More than one order works. Can you find one?'],
      oops: {
        bag: 'Jam! Plastic bags wrapped around the rollers. Who could pull the bags out before they get there?',
        batt: 'Stop the belt! A battery went into a machine. Crushed batteries can start fires, so somebody should take them out first.',
        metal: 'Trouble! Steel cans stuck near the kicker and got mixed in with the aluminum. The kicker is only made for aluminum. What if something grabbed the steel first?',
        hidden: 'Big cardboard covered up some bottles, so the camera missed them. Clear the cardboard first.',
      },
      win: ['Clean piles! The magnet took the steel, so only aluminum was left for the kicker.', 'No jams, clean piles! Real plants start with people, too.', 'No jams, no fires and clean piles. That’s real engineering: the order matters as much as the machines.'],
      note: 'Clean piles get squeezed into big blocks called bales. Factories buy them to make new things. Glass has its own machines in a real plant. Here it’s what’s left at the end.',
      tasks: [
        [{ q: 'Which can does a magnet grab?', a: 'A steel soup can', w: ['An aluminum soda can', 'Both kinds'], why: 'Magnets don’t stick to aluminum.' }],
        [{ q: 'Why keep plastic bags out of the recycling bin?', a: 'They wrap around the machines', w: ['They’re too heavy', 'They’re magnetic'], why: 'Workers have to stop the belt and cut them out.' },
         { q: 'Which part of the job do people still do?', a: 'Pull out things that don’t belong', w: ['Lift steel with their bare hands', 'Nothing at all'], why: 'People spot surprises that machines miss.' }],
        [{ q: 'Making a can from recycled aluminum uses about 5% of the energy of making new aluminum. How much is saved?', a: 'About 95%', w: ['About 5%', 'About 50%'], why: '100% minus 5% is 95%.' },
         { q: 'A load of clean paper gets soaked with soup. What’s likely to happen?', a: 'It may have to be thrown away', w: ['It gets easier to recycle', 'The magnet cleans it'], why: 'Food and grease spoil paper. That’s why we empty and rinse things.' }],
      ],
      done: ['Order matters. You got it!', 'You built a line that doesn’t jam. Welcome to the crew!', 'You tested, found the problem and fixed it. That’s how engineers work.'],
    },

    /* 3. Compost Chef: EPA suggests about two to three parts browns for each part greens */
    compost: {
      scoops: [6, 9, 12],
      ask: ['A good pile needs dry browns and fresh greens. Fill the box with 6 scoops. Use 2 browns for every green.', 'Fill the box with 9 scoops. You want 2 to 3 browns for every green. Then add some water.', 'Fill 12 scoops with 2 to 3 browns for every green. Set the water, and decide how often to turn it.'],
      browns: 'Dry leaves, twigs and torn cardboard', greens: 'Fruit and veggie scraps, coffee grounds and fresh grass',
      water: [['dry', 'Dry as crackers'], ['damp', 'Damp like a wrung-out sponge'], ['wet', 'Soaking wet']],
      turn: [['never', 'Never'], ['week', 'Every week or so'], ['often', 'Ten times a day']],
      no: {
        green: 'Phew, it stinks! Too many greens pack down wet and squeeze out the air. Add more browns.',
        brown: 'Hardly anything’s happening. That’s too many browns, so the microbes don’t have enough nitrogen. Add more greens.',
        dry: 'The microbes are thirsty. They slow way down in a dry pile.',
        wet: 'It’s a swamp! Water filled the air spaces, and the helpful microbes need to breathe.',
        never: 'It’s going, but slowly. The middle ran out of air. Turning lets fresh air in.',
        often: 'You keep letting the heat out! The pile needs some time to warm up.',
      },
      yes: ['It’s warm in the middle! Tiny microbes are eating, and that makes heat. In a few months you’ll have dark, crumbly compost.', 'Perfect mix! The pile heats up as microbes eat. In a few months it will be dark and crumbly and smell like a forest.', 'Browns, greens, water and air: all four are right. A well-kept pile can be ready in a few months. One left alone can take a year or more.'],
      tasks: [
        [{ q: 'Who turns scraps into compost?', a: 'Tiny living things', w: ['The Sun alone', 'A machine in the box'], why: 'Bacteria, fungi and worms do the eating.' }],
        [{ q: 'You have 3 buckets of greens. What’s the smallest number of brown buckets you need?', a: '6', w: ['3', '1'], why: '2 browns for each green: 2 × 3 = 6.' },
         { q: 'What’s even better than composting food?', a: 'Eating it before it spoils', w: ['Putting it in the trash', 'Buying more'], why: 'Then all the water, fuel and work that grew it counts.' }],
        [{ q: 'Rotting food in a landfill makes methane. Why does a good compost pile make much less?', a: 'It has air in it', w: ['It’s colder', 'It has no microbes'], why: 'Most methane-making microbes live where there’s no oxygen.' },
         { q: 'About a third of the U.S. food supply is never eaten. Out of 12 bags of groceries, about how many is that?', a: '4', w: ['3', '6'], why: '12 ÷ 3 = 4. That’s why a food plan saves money, too.' }],
      ],
      done: ['You made food for soil! Plants will love it.', 'From scraps to soil. That’s a loop!', 'You ran a pile like a scientist: change one thing, then check.'],
    },

    /* 4. Inside a Landfill. Shares are EPA's figures for what was landfilled in 2018, by weight. */
    dig: {
      spots: [
        { id: 'dozer', name: 'Bulldozer', say: ['This big machine squishes trash so it takes up less room.', 'It packs the trash tightly. At the end of the day, workers cover it with soil or another cover.', 'Heavy machines press trash into thin layers. Cover goes on at the end of each day to hold down smells, blowing litter and pests.'] },
        { id: 'layers', name: 'Layers of trash', say: ['Trash, dirt, trash, dirt. It’s like a giant layer cake. Don’t eat it!', 'Trash and cover are stacked in layers. With little air, even paper and food break down slowly.', 'It’s packed so tightly that little air or water gets in. Diggers have found newspapers people could still read after decades.'] },
        { id: 'liner', name: 'Liner', say: ['A strong plastic sheet and clay go under the trash. They keep dirty water out of the ground.', 'The liner is thick plastic on top of packed clay. It protects the groundwater below.', 'New U.S. landfills usually need a plastic liner over at least 2 feet of packed clay soil. Wells nearby are tested to catch leaks.'] },
        { id: 'drain', name: 'Drain pipes', say: ['Rain gets dirty as it drips through trash. These pipes catch it so it can be cleaned.', 'Rain that drips through trash turns into dirty “leachate” (LEE-chate). Pipes collect it for cleaning.', 'Leachate (LEE-chate) runs to pipes above the liner. It’s pumped out and treated, often at a wastewater plant.'] },
        { id: 'gas', name: 'Gas pipe', say: ['Rotting trash makes gas. This pipe catches it.', 'Rotting food and paper make methane. Pipes collect it, and some landfills burn it to make electricity.', 'With no air, microbes make methane, a strong greenhouse gas. Large landfills must collect it. Many burn it off or use it for power.'] },
        { id: 'cap', name: 'Grass on top', say: ['When a landfill is full, it gets covered and planted. Some even become parks!', 'A full landfill gets a cover of clay or plastic, soil and grass. Then people keep checking it for years.', 'The owner usually has to watch a closed landfill for 30 years, checking water and gas.'] },
      ],
      guess: 'One more thing. By weight, what do you think fills U.S. landfills the most?',
      mix: [['Food', 24], ['Plastic', 18], ['Paper and cardboard', 12], ['Cloth, rubber and leather', 11], ['Metal', 10], ['Wood', 8], ['Yard waste', 7], ['Glass', 5]],
      mixNote: ['It’s food! That means the food we save really counts.', 'Food is number one. Wasted food also wastes the water, land and fuel that grew it.', 'About half of what Americans throw out ends up in landfills. About a third is recycled or composted. Most of the rest is burned for energy.'],
      tasks: [
        [{ q: 'What does the liner do?', a: 'Keeps dirty water out of the ground', w: ['Makes trash rot faster', 'Keeps trash warm'], why: 'It’s like a giant raincoat turned upside down.' }],
        [{ q: 'Why doesn’t a banana peel rot quickly in a landfill?', a: 'There’s very little air', w: ['It’s too sunny', 'Bananas never rot'], why: 'Fast rotting needs air and water.' },
         { q: 'Food is 24 pounds of every 100 in a landfill, and plastic is 18. How many pounds more is food?', a: '6', w: ['42', '8'], why: '24 − 18 = 6.' }],
        [{ q: 'Why catch landfill methane?', a: 'It traps heat in the air, and it can be used as fuel', w: ['It makes the grass grow', 'It’s heavier than rock'], why: 'It’s the same gas that’s in natural gas.' },
         { q: 'Food, plastic and paper are 24%, 18% and 12% of landfill trash. What’s the total?', a: '54%', w: ['44%', '64%'], why: '24 + 18 + 12 = 54. That’s more than half.' }],
      ],
      done: ['You looked under the grass and found a whole machine!', 'A landfill isn’t just a hole. It’s built in layers to protect water and air.', 'It’s good engineering. The best trash is still the trash we never make.'],
    },

    /* 5. Ocean Patrol: made-up numbers, real idea: it's easiest to stop trash near where it starts */
    patrol: {
      places: [
        { id: 'street', name: 'Street and storm drain', rate: 10, max: 20, say: 'Easy to reach' },
        { id: 'creek', name: 'Creek', rate: 6, max: 18, say: 'Muddy and slow' },
        { id: 'beach', name: 'Beach', rate: 4, max: 16, say: 'Spread out in the sand' },
        { id: 'sea', name: 'Open ocean', rate: 1, max: 30, say: 'Tiny bits, far apart' },
      ],
      levels: [{ hours: 3, goal: 26 }, { hours: 6, goal: 42 }, { hours: 8, goal: 48, need: { beach: 16 } }],
      ask: ['Albi the albatross sees trash heading for the sea! You have 3 hours of help. Where should the crew go?', 'You have 6 hours of help. Each place runs out of trash at some point. Plan it out!', 'Baby sea turtles hatch on this beach tonight, so the beach must be clear. You have 8 hours. Plan around it.'],
      albi: ['I fly over the waves. Floating plastic can look like food to a bird like me!', 'Rain washes litter from a street into a storm drain. In many towns that water goes to a creek with no cleaning.', 'People talk about an “island of trash” out here. Most of the pieces are tiny bits spread through the water, like pepper in soup. There are big old nets, too.'],
      note: 'The numbers are made up for the game. The idea is real: it’s easiest to stop trash near where it starts.',
      no: { goal: 'Good try! You picked up N pieces. Where does one hour pick up the most?', need: 'The beach still has trash on it, and the baby turtles need a clear path. Send enough help there first.', over: 'That spot was already clean, so some of the crew had nothing to do. Move those hours.' },
      tasks: [
        [{ q: 'A juice pouch is on the sidewalk. What’s the best time to pick it up?', a: 'Now, before it rains', w: ['After it reaches the beach', 'When it’s in the ocean'], why: 'It’s only a few steps away now. Ask a grown-up, then wash your hands.' }],
        [{ q: 'Where does water in a street storm drain usually go?', a: 'To a creek or river', w: ['To your kitchen tap', 'Nowhere'], why: 'So only rain should go down the drain. Some older cities send it to a treatment plant.' },
         { q: 'What’s the best fix of all?', a: 'Use fewer throwaway things', w: ['Buy more bags', 'Wait for a robot'], why: 'Trash that’s never made can’t blow away.' }],
        [{ q: 'Why is it so hard for ships to scoop up the garbage patches?', a: 'Most pieces are tiny, spread out and mixed with sea life', w: ['The patches are too hard to break', 'The patches are on land'], why: 'A fine net would catch tiny animals, too.' },
         { q: 'A big plastic bottle floats in the sun for years. What happens?', a: 'It breaks into smaller and smaller bits', w: ['It turns back into sand', 'It vanishes'], why: 'Those bits are called microplastics.' }],
      ],
      done: ['The sea is cleaner, and Albi’s happy!', 'You stopped it upstream. That’s the smart place to work.', 'You cleared the beach and still met the goal. That’s the best score there is!'],
    },

    /* 6. Quick Quiz: 8 per level; the last one in each level looks back at an earlier deck */
    quiz: [
      [
        { q: 'Where does an empty soda can go?', a: 'Recycling', w: ['Compost', 'Trash'], why: 'Metal can be used again and again.' },
        { q: 'Where does an apple core belong?', a: 'Compost', w: ['Recycling', 'The storm drain'], why: 'It rots into food for soil.' },
        { q: 'What should you do with an old battery?', a: 'Give it to a grown-up for a special drop-off', w: ['Put it in the recycling bin', 'Put it in the compost'], why: 'Crushed batteries can start fires.' },
        { q: 'What does a magnet pull out of the recycling?', a: 'Steel cans', w: ['Plastic bottles', 'Cardboard'], why: 'Steel sticks to magnets.' },
        { q: 'What are dry leaves in a compost pile?', a: 'Browns', w: ['Greens', 'Blues'], why: 'A good pile has more browns than greens.' },
        { q: 'What’s under the trash in a landfill?', a: 'A liner', w: ['A swimming pool', 'A train'], why: 'It keeps dirty water out of the ground.' },
        { q: 'Which makes the least trash?', a: 'A lunch box you use every day', w: ['A new paper bag every day', 'A new plastic bag every day'], why: 'Using things again beats throwing them out.' },
        { q: 'Look back at the Soil deck. Who helps break down dead leaves?', a: 'Worms and microbes', w: ['Clouds', 'Rocks'], why: 'They work in your compost pile, too!' },
      ],
      [
        { q: 'Which comes first in “reduce, reuse, recycle”?', a: 'Reduce', w: ['Reuse', 'Recycle'], why: 'The best trash is the kind you never make.' },
        { q: 'Why do plastic bags cause trouble at a sorting plant?', a: 'They wrap around the machines', w: ['They’re magnetic', 'They melt the glass'], why: 'The belt has to stop so workers can cut them out.' },
        { q: 'Which is a compost “green”?', a: 'Coffee grounds', w: ['Dry leaves', 'Torn cardboard'], why: 'They’re brown in color but full of nitrogen.' },
        { q: 'Your compost pile stinks. What should you add?', a: 'Dry leaves', w: ['More fruit', 'More water'], why: 'Browns soak up water and let air in.' },
        { q: 'What’s the biggest part of landfill trash, by weight?', a: 'Food', w: ['Glass', 'Yard waste'], why: 'About 24 pounds out of every 100.' },
        { q: 'What is leachate?', a: 'Dirty water that drips through trash', w: ['A kind of truck', 'Finished compost'], why: 'Pipes above the liner collect it.' },
        { q: 'Where’s it easiest to stop ocean trash?', a: 'On land, before it washes away', w: ['In the deep sea', 'In the clouds'], why: 'It’s all close together there.' },
        { q: 'Look back at the Map Room. What should never be flushed?', a: 'Wipes', w: ['Toilet paper', 'Pee'], why: 'They clog pipes and screens.' },
      ],
      [
        { q: 'Why does the magnet go before the metal kicker?', a: 'So steel and aluminum end up in separate piles', w: ['Because magnets need warm belts', 'So the glass gets magnetic'], why: 'The magnet takes the steel. Then the kicker flings off the aluminum.' },
        { q: 'Recycling aluminum saves about how much of the energy?', a: '95%', w: ['5%', '20%'], why: 'Getting aluminum out of rock takes a lot of electricity.' },
        { q: 'A pile has 10 scoops of browns. What’s a good number of greens?', a: '4 or 5', w: ['10 or 12', '20'], why: '2 to 3 browns per green: 10 ÷ 2 = 5, and 10 ÷ 2.5 = 4.' },
        { q: 'Which gas forms when food rots with no air?', a: 'Methane', w: ['Oxygen', 'Helium'], why: 'It’s a strong greenhouse gas, so landfills collect it.' },
        { q: 'A person makes about 5 pounds of trash and recycling a day. About how much is that in a week?', a: '35 pounds', w: ['12 pounds', '50 pounds'], why: '5 × 7 = 35.' },
        { q: 'A package has a triangle with a number on it. What does the number tell you?', a: 'What kind of plastic it is', w: ['That every town recycles it', 'How many times it was recycled'], why: 'Check your town’s list to see if they take it.' },
        { q: 'What are most pieces in the ocean garbage patches like?', a: 'Tiny bits spread through the water', w: ['One solid island', 'Sunken ships'], why: 'They’re called microplastics.' },
        { q: 'Look back at the Engine Room. Which kind of fuel is coal?', a: 'A fossil fuel', w: ['A renewable fuel', 'A nuclear fuel'], why: 'It formed from ancient plants over millions of years.' },
      ],
    ],

    /* 7. Paper Mission (from the look book) */
    mission: {
      title: 'Trash Audit',
      time: 'About 30 minutes',
      where: 'Outside or on a floor covered with newspaper, with a grown-up',
      supplies: ['Gloves for everyone', 'One day of kitchen and paper trash', 'Old newspaper or a sheet to cover the ground', 'Paper, pencil and crayons', 'Soap and water for after'],
      steps: [
        ['Do this with a grown-up, and wear gloves. Your grown-up looks first and takes out anything sharp or yucky. Skip bathroom trash, medicine, batteries, cleaning bottles, spray cans, broken glass and meat packages.',
         'Spread out the newspaper. Put the trash on it.',
         'Make three piles: recycle, compost and trash. Ask if you’re not sure.',
         'Count the things in each pile.',
         'Draw a bar for each pile. Color one box for each thing. Which bar is the tallest?',
         'Put everything in the right bin. Wash your hands with soap.'],
        ['Do this with a grown-up, and wear gloves. Your grown-up looks first and takes out anything sharp or yucky. Skip bathroom trash, medicine, batteries, cleaning bottles, spray cans, broken glass and meat packages.',
         'Guess first: which pile will be the biggest?',
         'Sort the trash into recycle, compost and trash. Check your town’s list if you’re not sure. Give anything that needs a special drop-off to your grown-up.',
         'Count each pile and make a bar chart. Give it a title and label the bars.',
         'Find one thing your family could use less of, or use again.',
         'Put everything in the right bin. Wash your hands with soap. Show your chart to your family.'],
        ['Do this with a grown-up, and wear gloves. Your grown-up looks first and takes out anything sharp or yucky. Skip bathroom trash, medicine, batteries, cleaning bottles, spray cans, broken glass and meat packages.',
         'Sort the trash into recycle, compost and trash, using your town’s list. Give anything that needs a special drop-off to your grown-up. Count each pile.',
         'If you have a scale, weigh each pile in a bag. Is the pile with the most things also the heaviest?',
         'Make a bar chart. Then work out what fraction of the things could stay out of a landfill.',
         'Multiply your count by 7 to guess a whole week. Why might that guess be off?',
         'Put everything in the right bin and wash your hands with soap. Pick one change, then do the audit again next week.'],
      ],
      why: 'Cities and schools do trash audits, too. You can’t fix what you haven’t counted. Once you see what’s in the bin, you know what to change.',
    },
  },

  /* ================= Zone 8: Conservation (Captain Amara, the Rescue Log) =================
     Comeback stories from the look book: the bald eagle, the ozone layer (still healing), Ohio's Cuyahoga River (still being cleaned up) and what to do at home. */
  conservation: {
    hello: [
      'This is my favorite book on the ship: the Rescue Log! It’s full of places and animals that came back.',
      'Every page of the Rescue Log starts with a problem. Then people noticed, worked together and fixed things.',
      'Some of these stories are finished. Some are still going. In each one, people measured, made a plan and kept at it.',
    ],
    stations: [
      { id: 'eagle', title: 'The Eagle Mystery', blurb: 'Eagle eggs kept breaking. Follow the clues.', badge: 'Eagle Detective' },
      { id: 'shield', title: 'Fix the Shield', blurb: 'Put the ozone story in order.', badge: 'Shield Fixer' },
      { id: 'rescue', title: 'River Rescue', blurb: 'Choose the fixes. See who comes back.', badge: 'River Rescuer' },
      { id: 'helper', title: 'Help or Oops?', blurb: 'Kind ideas don’t always help. Which ones do?', badge: 'Wildlife Helper' },
      { id: 'quiz', title: 'Quick Quiz', blurb: 'Eight questions at your level.', badge: 'Rescue Log Expert' },
      { id: 'mission', title: 'Paper Mission: Backyard Count', blurb: 'Sit still for 10 minutes. Who’s out there?', badge: 'Backyard Scientist', paper: true },
    ],

    /* 1. The Eagle Mystery: dots build up along the food chain (rounded story numbers); nest counts are real */
    eagle: {
      ask: ['Long ago, a bug spray called DDT washed into rivers. Each red dot is a bit of it. Let’s follow the dots.', 'In the 1950s and 60s, eagle eggs kept cracking. The clue was a bug spray called DDT. Follow the dots up the food chain.', 'DDT doesn’t break down quickly, and it stays in an animal’s fat. See what that does along a food chain.'],
      times: [2, 5, 10],
      chain: [
        { id: 'plant', name: 'Water plant', dots: 'One tiny water plant has 1 dot.' },
        { id: 'small', name: 'Small fish', q: 'A small fish eats N water plants. Each has 1 dot. How many dots are in the small fish?' },
        { id: 'big', name: 'Big fish', q: 'A big fish eats N small fish. How many dots does it have now?' },
        { id: 'eagle', name: 'Eagle', q: 'An eagle eats N big fish. How many dots end up in the eagle?' },
      ],
      solved: ['Mystery solved! All those dots made the eagles’ eggshells too thin. The eggs broke when the parents sat on them.', 'Mystery solved! The dots add up at every step. DDT made eggshells so thin that they cracked under the parents.', 'Mystery solved! This is called biomagnification. DDT’s leftovers kept eagles from making thick shells, so eggs cracked under the parents.'],
      then: ['In 1972, the U.S. stopped nearly all use of DDT. People guarded nests, too. Look what happened in Ohio!', 'The U.S. banned nearly all uses of DDT in 1972. People also protected nests and raised chicks. Here’s Ohio.', 'The U.S. banned nearly all uses of DDT in 1972, and laws protected eagles and their nests. In 2007 they came off the endangered list. Here’s Ohio.'],
      nests: [['1979', 4], ['2008', 184], ['2025', 964]],
      note: 'The dots are story numbers. The nest counts are real, from the Ohio Division of Wildlife.',
      tasks: [
        [{ q: 'Why did the eggs break?', a: 'The shells were too thin', w: ['The nests were too high', 'The eggs were too big'], why: 'DDT kept the shells from getting thick.' },
         { q: 'What helped the eagles come back?', a: 'People stopped using DDT and guarded nests', w: ['Eagles learned to eat plants', 'People painted the eggs'], why: 'It took both, and lots of time.' }],
        [{ q: 'Who ends up with the most dots?', a: 'The animal at the top of the chain', w: ['The water plant', 'They all have the same'], why: 'It eats everybody else’s dots.' },
         { q: 'Ohio went from 4 eagle nests to 964. How many more is that?', a: '960', w: ['968', '860'], why: '964 − 4 = 960.' }],
        [{ q: 'Ohio had 4 nests in 1979 and 184 in 2008. How many times as many is that?', a: '46', w: ['180', '40'], why: '184 ÷ 4 = 46.' },
         { q: 'Why did DDT build up more in eagles and ospreys than in sparrows?', a: 'Eagles and ospreys eat big fish, so they got more DDT', w: ['Small birds don’t lay eggs', 'DDT only sticks to big birds'], why: 'Fish eaters sit near the top of a long food chain. DDT hurt robins, too. They got it from eating worms.' }],
      ],
      done: ['Good detective work! The eagles would thank you.', 'You followed the clues all the way up the chain.', 'You worked out why a tiny bit in the water can be a lot in an eagle.'],
    },

    /* 2. Fix the Shield. Dates: NASA/NOAA/UNEP; recovery: WMO/UNEP 2022 assessment */
    shield: {
      ask: ['High in the sky, ozone blocks some of the Sun’s burning rays. It’s Earth’s sunscreen! Tap the story in order, first to last.', 'The ozone layer blocks most of the Sun’s harmful ultraviolet rays. How did we almost lose it? Tap the events in order.', 'The ozone layer is about 9 to 22 miles up. Put its story in order, and watch for the clues inside each event.'],
      events: [
        { id: 'use', lv: [2, 3], t: 'Gases called CFCs go into fridges and spray cans', y: '1930s on', why: 'They seemed perfect: they don’t burn and don’t smell.' },
        { id: 'warn', lv: [1, 2, 3], t: 'Scientists warn: these gases could hurt the ozone', y: '1974', why: 'Two chemists worked it out before anyone had seen the damage.' },
        { id: 'hole', lv: [1, 2, 3], t: 'Scientists find a big thin spot over Antarctica', y: '1985', why: 'People call it the ozone hole. It opens each spring there.' },
        { id: 'deal', lv: [1, 2, 3], t: 'Countries agree to make less of the gases', y: '1987', why: 'It’s called the Montreal Protocol. Soon they made it stronger and agreed to stop.' },
        { id: 'all', lv: [3], t: 'Every country in the world has now joined', y: '2009', why: 'It was one of the first two United Nations treaties that every country joined.' },
        { id: 'heal', lv: [1, 2, 3], t: 'The ozone over Antarctica is back to its 1980 level', y: 'about 2066', why: 'It hasn’t happened yet! The gases last a long time up there, so healing is slow.' },
      ],
      again: 'Not quite. The ones with a check are in the right spot. What had to happen before people could fix it?',
      yes: ['That’s the story! The shield is still healing, and it’s getting better.', 'You’ve got it! It isn’t healed yet, but it’s on its way. Most of the world should be back to 1980 levels around 2040.', 'Exactly. Healing takes most of a century because CFCs last for decades. Most of the world should be back to 1980 levels around 2040.'],
      think: 'How old will you be in 2066? You may get to see it!',
      tasks: [
        [{ q: 'What does the ozone layer do for us?', a: 'Blocks some of the Sun’s burning rays', w: ['Makes the rain', 'Holds up the clouds'], why: 'You still need sunscreen and a hat.' }],
        [{ q: 'Is the ozone hole the main cause of global warming?', a: 'No, that’s mostly heat-trapping gases like carbon dioxide', w: ['Yes, heat falls in through the hole', 'Yes, cold air leaks out of it'], why: 'They’re two different problems. CFCs do trap heat, too, so stopping them helped with both.' },
         { q: 'Why did the plan work?', a: 'Countries agreed and found safer gases to use', w: ['The hole was sewn shut', 'People stopped using fridges'], why: 'We still have fridges. They use different gases now.' }],
        [{ q: 'Countries signed the deal in 1987. Antarctica’s ozone should be back around 2066. How long is that?', a: '79 years', w: ['89 years', '69 years'], why: '2066 − 1987 = 79. Some problems take a lifetime to heal.' },
         { q: 'What’s the best lesson from the ozone story?', a: 'Act early, because healing is slow', w: ['Wait until a problem is huge', 'Problems always fix themselves'], why: 'Scientists warned in 1974, but the world deal came 13 years later.' }],
      ],
      done: ['You know the story of Earth’s sunscreen!', 'The whole world worked together. It can be done!', 'Warning, proof, agreement, patience. That’s how the world fixed something big.'],
    },

    /* 3. River Rescue: which fixes bring back which animals. Coins are made up; the needs are real. */
    rescue: {
      ask: ['Long ago this river was so dirty that hardly any fish lived in it. Pick 2 fixes to bring the fish back.', 'Let’s bring back the fish, the heron and the eagle. You can pick 4 fixes. Think about what each animal needs.', 'Bring back all four animals with 16 coins. A cheap fix isn’t always a good one, and a pricey one isn’t always needed.'],
      fixes: [
        { id: 'pipe', name: 'Stop dumping', does: 'Factories clean their waste first', cost: 4, lv: [1, 2, 3] },
        { id: 'sewage', name: 'Clean the sewage', does: 'Rotting waste uses up the water’s oxygen', cost: 4, lv: [1, 2, 3] },
        { id: 'trees', name: 'Save and plant trees', does: 'Roots hold the bank. Big old trees hold nests', cost: 2, lv: [2, 3] },
        { id: 'marsh', name: 'Bring back a marsh', does: 'Shallow water for wading and baby fish', cost: 3, lv: [2, 3] },
        { id: 'dam', name: 'Take out the old dam', does: 'The river runs free again', cost: 5, lv: [3] },
        { id: 'ladder', name: 'Build a fish ladder', does: 'Little steps let fish pass the dam', cost: 3, lv: [3] },
        { id: 'stock', name: 'Dump in new fish now', does: 'Fish today, no cleaning needed', cost: 2, lv: [1, 2, 3] },
        { id: 'fountain', name: 'Add a fancy fountain', does: 'It looks nice in photos', cost: 1, lv: [1, 2, 3] },
      ],
      levels: [{ pick: 2, want: ['fish'] }, { pick: 4, want: ['fish', 'heron', 'eagle'] }, { coins: 16, want: ['fish', 'heron', 'eagle', 'travel'] }],
      animals: {
        fish: { name: 'River fish', needs: 'clean water with oxygen in it' },
        heron: { name: 'Great blue heron', needs: 'fish to eat and shallow water to wade in' },
        eagle: { name: 'Bald eagle', needs: 'fish to eat and a tall, strong tree for a nest' },
        travel: { name: 'Traveling fish', needs: 'clean water with oxygen, and a way past the dam' },
      },
      no: {
        pipe: 'The water’s still poisoned. Fish can’t live here until the dumping stops.',
        sewage: 'The poison’s gone, but the fish can’t breathe! Rotting waste is using up the oxygen.',
        heron: 'Fish are back, but the heron has nowhere shallow to stand and hunt.',
        eagle: 'Fish are back, but the eagle has no strong tree for its giant nest.',
        travel: 'Some fish swim a long way to lay their eggs, and the dam is still in the way.',
        stock: 'The new fish didn’t last. The water has to be fixed first.',
      },
      yes: ['The fish are back! Clean the water first, and life can return.', 'They’re all back! Once the fish came home, the birds had dinner.', 'All four are back, and you stayed on budget! The fish ladder did the job for less than taking out the dam.'],
      real: ['This really happened! Ohio’s Cuyahoga (ky-uh-HOG-uh) River was so oily that it caught fire. Today it has about 70 kinds of fish.', 'This is a real story. Ohio’s Cuyahoga (ky-uh-HOG-uh) River caught fire in 1969. Now about 70 kinds of fish live there, and eagles nest nearby. People are still cleaning it up.', 'Ohio’s Cuyahoga (ky-uh-HOG-uh) River burned in 1969, and the news helped lead to the Clean Water Act of 1972. Two old dams came out in 2020. Now it has about 70 kinds of fish. Cleanup is still going: there’s old pollution in the mud.'],
      note: 'The coins and picks are made up for the game. What the animals need is real.',
      tasks: [
        [{ q: 'Why didn’t new fish fix the river?', a: 'The water was still dirty', w: ['They were too small', 'They didn’t like the fountain'], why: 'Fix the home first. Then the animals can stay.' }],
        [{ q: 'Which animal had to come back before the birds?', a: 'The fish', w: ['The squirrels', 'The ducks'], why: 'Herons and eagles eat fish.' },
         { q: 'Is the Cuyahoga River all finished healing?', a: 'No, it’s much better, but people are still working on it', w: ['Yes, it’s perfect', 'No, nothing has changed'], why: 'There’s still old pollution in the mud at the bottom.' }],
        [{ q: 'Taking out a dam costs more. Why might people do it anyway?', a: 'It helps the whole river, not just the fish that can climb', w: ['Fish ladders are against the law', 'Dams make the river too clean'], why: 'Free water stays cooler, carries sand and gravel, and lets every kind of fish pass.' },
         { q: 'Why does the heron come back after the fish, and not before?', a: 'Animals return when their food does', w: ['Herons fly slowly', 'Herons are afraid of eagles'], why: 'Food chains rebuild from the bottom up.' }],
      ],
      done: ['You brought a river back to life!', 'Fix the water, then the food, then the homes. Nice plan!', 'You found what each animal needs and paid for just that. That’s real conservation planning.'],
    },

    /* 4. Help or Oops? */
    helper: {
      bins: [
        { id: 'help', name: 'It helps', color: '#3F9A5F' },
        { id: 'oops', name: 'Oops, it hurts', color: '#C27A2C' },
      ],
      ask: ['You want to help wild animals. Great! Which of these ideas really work?', 'These ideas all sound kind. Some of them hurt animals by accident. Can you tell which?', 'Think about what happens next, not just what sounds nice.'],
      hint: { help: 'Think about food, water, shelter and staying safe. Does it give one of those?', oops: 'It sounds kind, but what happens to the animal afterward?' },
      cards: [
        { t: 'Put out clean water for birds', a: 'help', lv: 1, why: 'Birds drink it and bathe in it. Change it often so it stays clean.' },
        { t: 'Feed bread to ducks', a: 'oops', lv: 1, why: 'It fills them up without the food they need, and leftovers make the pond dirty.' },
        { t: 'Plant flowers for bees', a: 'help', lv: 1, why: 'Flowers feed bees and butterflies.' },
        { t: 'Let a pet goldfish go in a pond', a: 'oops', lv: 1, why: 'Goldfish can grow big, stir up mud and crowd out the fish that belong there.' },
        { t: 'Leave a baby deer where it is', a: 'help', lv: 1, why: 'Its mom is probably close by, finding food. She’ll come back.' },
        { t: 'Chase geese for fun', a: 'oops', lv: 1, why: 'They use up energy they need. Watch quietly from far away.' },
        { t: 'Pick up litter with a grown-up', a: 'help', lv: 1, why: 'Animals can get stuck in it or eat it.' },
        { t: 'Take a turtle home from the woods', a: 'oops', lv: 1, why: 'Turtles grow up slowly, so losing even one matters. Many never settle in a new place.' },
        { t: 'Leave some fallen leaves under a tree', a: 'help', lv: 2, why: 'Fireflies, moths and other insects spend the winter in there.' },
        { t: 'Turn off extra outdoor lights at night', a: 'help', lv: 2, why: 'Many birds travel at night, and bright lights confuse them.' },
        { t: 'Let a pet cat roam outside', a: 'oops', lv: 2, why: 'Even well-fed cats hunt birds. Indoor cats are safer, too.' },
        { t: 'Put rows of dots on the outside of a big window', a: 'help', lv: 2, why: 'Birds don’t see glass. Dots 2 inches apart tell them it isn’t sky.' },
        { t: 'Move a baby bird with feathers into the house', a: 'oops', lv: 2, why: 'It’s learning to fly, and its parents are still feeding it. If it’s hurt, a grown-up can call a wildlife helper.' },
        { t: 'Plant a tree that’s native to Ohio', a: 'help', lv: 3, why: 'Local insects can eat its leaves, and birds feed those insects to their chicks.' },
        { t: 'Fill the garden with a pretty plant that spreads fast', a: 'oops', lv: 3, why: 'It might be invasive, which means it can crowd out plants that animals need.' },
        { t: 'Bring firewood from another state to camp', a: 'oops', lv: 3, why: 'Bugs hide in it. That’s one way the emerald ash borer spread, and it killed millions of ash trees.' },
        { t: 'Release a store-bought balloon for the birds', a: 'oops', lv: 3, why: 'It comes down as litter. Animals can eat it or get tangled in the string.' },
        { t: 'Send your bird counts to a science project', a: 'help', lv: 3, why: 'Scientists use counts from regular people to see which birds need help. Ask a grown-up to send them.' },
      ],
      done: ['You know how to really help. The birds are lucky!', 'Kind and smart. That’s the best kind of helper.', 'You thought about what happens next. That’s how scientists protect wild places.'],
    },

    /* 5. Quick Quiz: 8 per level; the last two in each level look back at earlier decks, because this is the last deck */
    quiz: [
      [
        { q: 'Why did eagle eggs break long ago?', a: 'A bug spray made the shells too thin', w: ['It was too windy', 'The eagles were too sleepy'], why: 'The spray was called DDT.' },
        { q: 'What does the ozone layer block?', a: 'Some of the Sun’s burning rays', w: ['Rain', 'Airplanes'], why: 'It’s like sunscreen for Earth.' },
        { q: 'What do you fix first to bring fish back?', a: 'The dirty water', w: ['The bridge', 'The fountain'], why: 'Fish need clean water with oxygen in it.' },
        { q: 'You find a baby deer lying still in the grass. What should you do?', a: 'Leave it and walk away quietly', w: ['Carry it home', 'Give it milk'], why: 'Its mom is probably close by.' },
        { q: 'What does a heron eat?', a: 'Fish', w: ['Bread', 'Leaves'], why: 'So it came back after the fish did.' },
        { q: 'What does conservation mean?', a: 'Taking care of nature', w: ['Building a tower', 'Catching wild pets'], why: 'It means using things wisely and protecting living things.' },
        { q: 'Look back at the Cloud Deck. Where does water vapor turn into tiny drops?', a: 'In a cloud', w: ['In a rock', 'In a fire'], why: 'That’s called condensation.' },
        { q: 'Look back at the Cargo Hold. Which is a good way to make less trash?', a: 'Use things again', w: ['Buy more bags', 'Hide it'], why: 'When you use something again, it doesn’t go in the trash.' },
      ],
      [
        { q: 'DDT builds up most in which animal?', a: 'An eagle that eats big fish', w: ['A tiny water plant', 'A small fish that eats plants'], why: 'It adds up at every step of the food chain.' },
        { q: 'What was the Montreal Protocol?', a: 'A deal to cut the gases that harm ozone', w: ['A race across Canada', 'A kind of sunscreen'], why: 'Countries signed it in 1987.' },
        { q: 'Which river in Ohio caught fire in 1969?', a: 'The Cuyahoga', w: ['The Amazon', 'The Nile'], why: 'Oil and trash were floating on it.' },
        { q: 'Why does an eagle need a tall, strong tree?', a: 'Its nest is huge and heavy', w: ['It eats the bark', 'It can’t fly'], why: 'Eagle nests are often 4 to 5 feet wide.' },
        { q: 'Why leave some fallen leaves in the yard?', a: 'Insects spend the winter in them', w: ['They keep the grass warm', 'They turn into paper'], why: 'Those insects feed birds in spring.' },
        { q: 'Why shouldn’t you let a pet fish go in a pond?', a: 'It can crowd out the fish that live there', w: ['It will fly away', 'Ponds are too wet'], why: 'Pets that spread in the wild can become invasive.' },
        { q: 'Look back at the Flyover Gallery. Who carries pollen from flower to flower?', a: 'Bees', w: ['Worms', 'Fish'], why: 'That’s one more reason to plant flowers.' },
        { q: 'Look back at the Weather Bridge. What’s the difference between weather and climate?', a: 'Weather is today. Climate is the pattern over many years', w: ['They’re the same thing', 'Climate is only about rain'], why: 'Scientists usually use about 30 years.' },
      ],
      [
        { q: 'What’s the word for a chemical building up along a food chain?', a: 'Biomagnification', w: ['Photosynthesis', 'Evaporation'], why: 'Each hunter gets the chemical from everything it eats.' },
        { q: 'A small fish eats 10 plants with 1 dot each. A big fish eats 10 small fish. An eagle eats 10 big fish. How many dots are in the eagle?', a: '1,000', w: ['30', '100'], why: '10 × 10 × 10 = 1,000.' },
        { q: 'Why will the ozone take so long to heal?', a: 'CFCs last for decades high in the air', w: ['The hole is made of ice', 'Nobody agreed to help'], why: 'The gases made long ago are still breaking down.' },
        { q: 'Why does sewage kill fish even if it isn’t poison?', a: 'Microbes use up the oxygen as they rot it', w: ['It makes the water too bright', 'It makes fish fall asleep'], why: 'Fish breathe oxygen from the water.' },
        { q: 'What makes a plant “invasive”?', a: 'It isn’t from there, and it spreads and does harm', w: ['It has thorns', 'It grows from a seed'], why: 'Lots of plants from other places are harmless. The harm is what counts.' },
        { q: 'You count 6, 9 and 12 birds on three days. What’s the average?', a: '9', w: ['27', '12'], why: '6 + 9 + 12 = 27, and 27 ÷ 3 = 9.' },
        { q: 'Look back at the Engine Room. Which of these makes electricity without burning fuel?', a: 'A wind turbine', w: ['A coal plant', 'A gas plant'], why: 'Moving air spins the blades.' },
        { q: 'Look back at the Map Room. About how much of Earth’s water is fresh?', a: 'About 3%', w: ['About 30%', 'About 97%'], why: 'That’s why people work so hard to bring rivers back.' },
      ],
    ],

    /* 6. Paper Mission (from the look book) */
    mission: {
      title: 'Backyard Count',
      time: '10 minutes, then once a month',
      where: 'A yard, porch, park or window, with a grown-up close by',
      supplies: ['Paper and a pencil', 'Something flat to write on', 'A timer or clock', 'Binoculars, if you have them', 'A coat or a sun hat'],
      steps: [
        ['Pick a spot with a grown-up. Stay where they can see you. If it’s too hot, cold or stormy, count from a window.',
         'Draw three boxes. Write “birds,” “squirrels” and “bugs.”',
         'Set the timer for 10 minutes. Sit very still and stay quiet.',
         'Make a mark in the box for each animal you see. Look, but don’t touch.',
         'Count your marks. Which box has the most?',
         'Do it again next month. Did the numbers change?'],
        ['Pick a spot with a grown-up. Stay where they can see you. If it’s too hot, cold or stormy, count from a window.',
         'Make a chart with birds, squirrels, bugs and “other.” Write the date, time and weather at the top.',
         'Guess first: what will you see the most of?',
         'Set the timer for 10 minutes and sit still. Make a tally mark for each animal. Look, but don’t touch.',
         'Add up each row. Was your guess right?',
         'Keep the page in a notebook. Count again each month at the same time of day, and compare.'],
        ['Pick a spot with a grown-up. Stay where they can see you. If it’s too hot, cold or stormy, count from a window.',
         'Write the date, time, temperature and weather. Make a tally chart, and try to name the kinds of birds.',
         'To avoid counting one bird over and over, only write down the most you see at one time. Scientists do that, too.',
         'Count for 10 minutes on 3 different days. Find the average for each animal.',
         'Do it each month and make a line graph. What changes with the seasons?',
         'With a grown-up, you could join the Great Backyard Bird Count in February. For that one, count for at least 15 minutes.'],
      ],
      why: 'People noticed the eagles were in trouble because somebody had been counting. A page of tally marks, done again and again, is how every comeback story starts.',
    },
  },

  credits: [
    'Crew, Skyship map, water cycle, bean root, greenhouse, soil layer, spoonful, soil clock, farm, power, town water, landfill and river scenes, apple trees, bee, power sources, water, recycling and wildlife objects, carbon trail stops and station pictures: Bryan’s Image Playground art, made from the Earth Lab drawings.',
    'All other pictures drawn in code; no photos.',
    'Carbon dioxide: NOAA Global Monitoring Laboratory, Mauna Loa Observatory yearly averages, 1959 to 2025.',
    'Land for each food: Poore and Nemecek, Science, 2018 (world averages), as charted by Our World in Data.',
    'Ohio farms: USDA 2022 Census of Agriculture, USDA crop reports for 2025, and the Ohio Department of Agriculture.',
    'Organic yields: Ponisio and others, 2015. Living things on organic farms: Tuck and others, 2014. Biodynamic preparations: Chalker-Scott, 2013. Animal feed: Mottet and others (FAO), 2017.',
    'U.S. electricity: U.S. Energy Information Administration, 2025 (preliminary). Carbon for each source: IPCC, 2014, middle values, counting building and fuel, and other warming gases as carbon dioxide. Heating and cooling share: EIA home energy survey, 2020.',
    'Appliance watts: Penn State EGEE 102 table. LED savings: U.S. Department of Energy. Standby power: Lawrence Berkeley National Laboratory. Meldahl Dam: American Municipal Power.',
    'Earth’s water: U.S. Geological Survey. Cleaning steps: CDC and EPA. Home water use and leaks: EPA WaterSense. Ohio River: ORSANCO. Cincinnati’s water: Greater Cincinnati Water Works.',
    'Trash, recycling, compost and landfills: U.S. EPA (2018 figures). Aluminum: The Aluminum Association. Food waste: USDA. Garbage patches: NOAA Marine Debris Program.',
    'Bald eagles: U.S. Fish and Wildlife Service and Ohio Division of Wildlife. Ozone: NASA, NOAA, UNEP and the World Meteorological Organization. Cuyahoga River: U.S. EPA, the National Park Service and National Geographic (kinds of fish). Bird counts: Great Backyard Bird Count.',
    'Cincinnati temperatures: NOAA NCEI Global Summary of the Year for the Cincinnati/Northern Kentucky airport, decade averages as listed by Current Results.',
  ],
};
