/* What Plant Is This? The plants, the questions and the look-alike cases (content only; the code is in plantid.js).
   Source: Bryan's plan "Field guide for Wild Lab", tabs Plants and Photos, December 25, 2026.

   To add a plant: add a row to `plants` and its photos to plant-photos.js, then run  node wild-lab/tests/plantid.js
   Nothing in the questions names a plant. The app works out which questions to ask from each plant's answers.

   answers (a): kind, leaf, needle, pair, blade, size, shape, notice, bark, ground. A list means "either answer fits".
                An answer that is left out never rules the plant out.
   clues:       what settles it. mix: what it gets mixed up with. warn: a warning, or '' when the pages read list none
                (that does not mean the plant is harmless, and the app must never say so).
   danger:      true = look, don't touch. rule = the warning, shown before the name.
   twins:       dangerous plants that must be shown beside this one. unless = the answers that rule the twin out. */
self.WILD_PLANTS = {
  help: { number: '1-800-222-1222', tel: '+18002221222', who: 'Poison Help (Drug and Poison Information Center, Cincinnati Children’s)' },

  questions: [
    { id: 'kind', ask: 'What is it?', hint: 'A tree has one woody trunk. A baby tree counts too.', opts: [
      { v: 'tree', t: 'A tree', pic: 'tree' },
      { v: 'other', t: 'Something else', s: 'A vine, a bush, or a tall plant or flower', pic: 'other' } ] },
    { id: 'notice', when: { kind: ['other'] }, ask: 'What do you notice first?', hint: 'Look from where you are. Don’t reach in.', opts: [
      { v: 'leaflets', t: 'Leaves made of leaflets', s: '3, 5 or more small leaves on one stalk', pic: 'three' },
      { v: 'umbrella', t: 'Flat umbrellas of tiny flowers', pic: 'umbrella' },
      { v: 'berries', t: 'Berries', pic: 'berries' },
      { v: 'stings', t: 'Toothed leaves in pairs, with tiny hairs', pic: 'nettle' } ] },
    { id: 'leaf', when: { kind: ['tree', '?'] }, ask: 'What do its leaves look like?', hint: 'Look at the branch, or at leaves on the ground under it.', opts: [
      { v: 'needles', t: 'Needles or scales', pic: 'needles' },
      { v: 'flat', t: 'Flat leaves', pic: 'flat' },
      { v: 'bare', t: 'No leaves now', s: 'Winter: use bark and things on the ground', pic: 'bare' } ] },
    { id: 'needle', when: { leaf: ['needles'] }, ask: 'What kind of needles?', hint: 'Look closely where they join the twig.', opts: [
      { v: 'bundles', t: 'Long needles in bundles', pic: 'bundles' },
      { v: 'flat1', t: 'Short, flat, one by one', pic: 'flat1' },
      { v: 'four', t: 'Four-sided, one by one', s: 'Not flat', pic: 'four' },
      { v: 'scales', t: 'Tiny scales', s: 'Young ones can be prickly', pic: 'scales' } ] },
    { id: 'pair', when: { leaf: ['flat', '?'] }, ask: 'How do the leaves sit on the twig?', hint: 'MAD BUCK trees have pairs: Maple, Ash, Dogwood and Buckeye. Look at whole leaves, not leaflets.', opts: [
      { v: 'pairs', t: 'In pairs', s: 'Two leaves across from each other', pic: 'pairs' },
      { v: 'turns', t: 'Taking turns', s: 'One, then the next one higher up', pic: 'turns' } ] },
    { id: 'blade', when: { leaf: ['flat', '?'] }, ask: 'Is each leaf one piece, or many leaflets?', hint: 'A whole leaf has a bud where it joins the twig. A leaflet has no bud.', opts: [
      { v: 'one', t: 'One piece', pic: 'one' },
      { v: 'three', t: 'Three leaflets', pic: 'three', always: true },
      { v: 'feather', t: 'Leaflets like a feather', s: 'In two rows along a stalk', pic: 'feather' },
      { v: 'hand', t: 'Leaflets like a hand', s: 'All from one point', pic: 'hand' } ] },
    { id: 'size', when: { leaf: ['flat', '?'], blade: ['feather'], pair: ['turns', '?'] }, ask: 'What are the leaflets like?', hint: 'Compare one with your finger, from a step away.', opts: [
      { v: 'big', t: 'Big and pointed', pic: 'big' },
      { v: 'small', t: 'Small and rounded', pic: 'small' } ] },
    { id: 'shape', when: { leaf: ['flat', '?'], blade: ['one', '?'] }, ask: 'What shape is the leaf?', hint: 'Lobes are the parts that stick out, like fingers.', opts: [
      { v: 'round', t: 'Round lobes', pic: 'round' },
      { v: 'pointed', t: 'Pointed lobes', pic: 'pointed' },
      { v: 'odd', t: 'Odd lobes', s: 'A cut-off tip, or a mitten', pic: 'odd' },
      { v: 'smooth', t: 'No lobes, smooth edge', pic: 'smooth' },
      { v: 'even', t: 'Toothed edge, even base', pic: 'even' },
      { v: 'lopsided', t: 'Toothed edge, lopsided base', pic: 'lopsided' },
      { v: 'heart', t: 'Toothed heart or triangle', pic: 'heart' } ] },
    { id: 'ground', when: { leaf: ['bare'] }, ask: 'What is on the ground under it?', hint: 'Look, but don’t pick anything up.', opts: [
      { v: 'balls', t: 'Spiky balls', photo: 'id_sweetgumballs' },
      { v: 'pods', t: 'Long twisted pods', pic: 'pods' },
      { v: 'none', t: 'Neither of these', pic: 'nothing' } ] },
    { id: 'bark', when: { leaf: ['bare'] }, ask: 'What does the trunk look like?', hint: 'Look, don’t lean on it. A hairy vine on a trunk can be poison ivy.', opts: [
      { v: 'gray', t: 'Smooth and gray', photo: 'id_beechbark' },
      { v: 'patchy', t: 'Patchy and peeling, white up high', photo: 'id_sycamorebark' },
      { v: 'shaggy', t: 'Long shaggy strips', photo: 'id_shagbarkbark' },
      { v: 'warty', t: 'Bumpy with warts and ridges', photo: 'id_hackberrybark' },
      { v: 'thorns', t: 'Big branched thorns', photo: 'id_honeylocustthorns' },
      { v: 'other', t: 'None of these', pic: 'nothing' } ] },
  ],

  /* The three pictures every search opens with. A match stops the search. */
  safety: [
    { t: 'Leaves in threes', s: 'It can be a vine, a bush or a small plant', photo: 'id_poisonivy', shows: ['poisonivy'] },
    { t: 'A tall plant with umbrella-shaped flowers', s: 'White or yellow, like flat umbrellas', photo: 'id_parsnip', shows: ['poisonhemlock', 'parsnip', 'hogweed', 'queenanne'] },
    { t: 'Toothed leaves with stinging hairs', s: 'Leaves in pairs, tiny hairs on the stem', photo: 'id_nettle', shows: ['nettle'] },
  ],

  plants: [
    /* ---- look, don't touch (10). Poison ivy stays first: the order here is the order on screen. ---- */
    { id: 'poisonivy', name: 'Poison ivy', sci: 'Toxicodendron radicans', danger: true, rule: 'Do not touch. Every part has an oil that causes a rash.',
      a: { kind: 'other', notice: 'leaflets', leaf: 'flat', pair: 'turns', blade: 'three' },
      clues: ['3 leaflets, the middle one on a longer stalk', 'Leaves take turns', 'Old vines look hairy'],
      mix: 'Boxelder seedlings, whose leaves come in pairs, and Virginia creeper, which has 5 leaflets. Young Virginia creeper can show only 3, so any plant with three leaflets counts as poison ivy until a grown-up says otherwise.', photos: ['id_poisonivy'] },
    { id: 'poisonsumac', name: 'Poison sumac', sci: 'Toxicodendron vernix', danger: true, rule: 'Do not touch. It has the same oil as poison ivy.',
      a: { kind: 'other', notice: 'leaflets', leaf: 'flat', pair: 'turns', blade: 'feather', size: 'big' },
      clues: ['7 to 13 leaflets with smooth edges', 'Grows in bogs and swamps'], mix: 'White ash, whose leaves come in pairs.', photos: ['id_poisonsumac'] },
    { id: 'poisonhemlock', name: 'Poison hemlock', sci: 'Conium maculatum', danger: true, rule: 'Do not touch. It can kill if eaten.',
      a: { kind: 'other', notice: 'umbrella', leaf: 'flat', pair: 'turns', blade: 'feather' },
      clues: ['Hollow stem with purple spots and no hairs', '6 to 10 feet tall', 'White umbrellas of flowers'], mix: 'Queen Anne’s lace, which has a hairy green stem.', photos: ['pl_poisonhemlock'] },
    { id: 'parsnip', name: 'Wild parsnip', sci: 'Pastinaca sativa', danger: true, rule: 'Do not touch. Its sap and sunlight together cause blisters.',
      a: { kind: 'other', notice: 'umbrella', leaf: 'flat', pair: 'turns', blade: 'feather' },
      clues: ['Flat yellow umbrellas of flowers', 'Grooved stem', 'Often 5 to 6 feet tall'], mix: 'Queen Anne’s lace, which is white.', photos: ['id_parsnip'] },
    { id: 'hogweed', name: 'Giant hogweed', sci: 'Heracleum mantegazzianum', danger: true, rule: 'Do not touch. It causes burns and scars, and can blind.',
      a: { kind: 'other', notice: 'umbrella', leaf: 'flat', pair: 'turns', blade: ['feather', 'one'], shape: 'pointed' },
      clues: ['Leaves up to 5 feet wide', 'Hairy stem with purple blotches', 'In Ohio, only in scattered places, mostly far northeast'], mix: 'Cow parsnip, which has a green stem.', photos: ['id_hogweed'] },
    { id: 'nettle', name: 'Stinging nettle', sci: 'Urtica dioica', danger: true, rule: 'Do not touch. It stings.',
      a: { kind: 'other', notice: 'stings', leaf: 'flat', pair: 'pairs', blade: 'one', shape: 'even' },
      clues: ['Toothed leaves in pairs', 'Stinging hairs on a squarish stem'], mix: 'Wood nettle.', photos: ['id_nettle'] },
    { id: 'pokeweed', name: 'Pokeweed', sci: 'Phytolacca americana', danger: true, rule: 'Do not touch. All parts are poisonous.',
      a: { kind: 'other', notice: 'berries', leaf: 'flat', pair: 'turns', blade: 'one', shape: 'smooth' },
      clues: ['Hanging clusters of purple-black berries', 'Thick purple stem'], mix: '', photos: ['id_pokeweed'] },
    { id: 'creeper', name: 'Virginia creeper', sci: 'Parthenocissus quinquefolia', danger: true, rule: 'Hands off. Its berries are poisonous.',
      a: { kind: 'other', notice: ['leaflets', 'berries'], leaf: 'flat', pair: 'turns', blade: 'hand' },
      clues: ['Usually 5 leaflets', 'Climbs with sticky discs', 'Blue-black berries'], mix: 'Poison ivy, which has 3 leaflets.', photos: ['id_creeperfive', 'id_creeper'] },
    { id: 'queenanne', name: 'Queen Anne’s lace', sci: 'Daucus carota', danger: true, rule: 'Hands off. It is too easy to mix up with poison hemlock.',
      a: { kind: 'other', notice: 'umbrella', leaf: 'flat', pair: 'turns', blade: 'feather' },
      clues: ['Hairy, solid green stem', 'Lacy white umbrella of flowers'], mix: 'Poison hemlock, which has purple spots and no hairs.', photos: ['id_queenanne'] },
    { id: 'honeysuckle', name: 'Amur honeysuckle', sci: 'Lonicera maackii', danger: true, rule: 'Hands off. Its berries are poisonous.',
      a: { kind: 'other', notice: 'berries', leaf: 'flat', pair: 'pairs', blade: 'one', shape: 'smooth' },
      clues: ['Long-tipped leaves in pairs', 'Red berries', 'A shrub with hollow stems'], mix: 'Other honeysuckles.', photos: ['pl_honeysuckle'] },

    /* ---- trees (30) ---- */
    { id: 'sugarmaple', name: 'Sugar maple', sci: 'Acer saccharum', a: { kind: 'tree', leaf: 'flat', pair: 'pairs', blade: 'one', shape: 'pointed' },
      clues: ['5 lobes with only a few big, pointed teeth'], mix: 'Red maple, whose edges are toothed all over.', warn: '', photos: ['id_sugarmaple'] },
    { id: 'redmaple', name: 'Red maple', sci: 'Acer rubrum', a: { kind: 'tree', leaf: 'flat', pair: 'pairs', blade: 'one', shape: 'pointed' },
      clues: ['3 to 5 lobes with toothed edges', 'Red buds'], mix: 'Sugar maple, and silver maple, which is cut much deeper.', warn: '', photos: ['id_redmaple'] },
    { id: 'silvermaple', name: 'Silver maple', sci: 'Acer saccharinum', a: { kind: 'tree', leaf: 'flat', pair: 'pairs', blade: 'one', shape: 'pointed' },
      clues: ['5 very deep lobes', 'Silvery underneath'], mix: 'Red maple, with shallower cuts.', warn: '', photos: ['id_silvermaple'] },
    { id: 'dogwood', name: 'Flowering dogwood', sci: 'Cornus florida', a: { kind: 'tree', leaf: 'flat', pair: 'pairs', blade: 'one', shape: 'smooth' },
      clues: ['Veins curve and run toward the tip', 'Bark in small blocks'], mix: 'Kousa dogwood, a garden tree.', warn: '', photos: ['id_dogwood'] },
    { id: 'boxelder', name: 'Boxelder', sci: 'Acer negundo', a: { kind: 'tree', leaf: 'flat', pair: 'pairs', blade: ['three', 'feather'] }, twins: [{ id: 'poisonivy' }],
      clues: ['Leaves in pairs', '3 to 5 leaflets, sometimes 7', 'Paired winged seeds'], mix: 'Poison ivy: its leaves take turns, and boxelder’s come in pairs.', warn: '', photos: ['id_boxelder', 'id_boxelderleaf'] },
    { id: 'whiteash', name: 'White ash', sci: 'Fraxinus americana', a: { kind: 'tree', leaf: 'flat', pair: 'pairs', blade: 'feather' }, twins: [{ id: 'poisonsumac', unless: { pair: 'pairs' } }],
      clues: ['Usually 7 leaflets', 'Single paddle-shaped seeds', 'Net-like bark'], mix: 'Poison sumac, whose leaves take turns.', warn: '', photos: ['id_whiteash'] },
    { id: 'buckeye', name: 'Ohio buckeye', sci: 'Aesculus glabra', level1: true, a: { kind: 'tree', leaf: 'flat', pair: 'pairs', blade: 'hand' },
      clues: ['5 leaflets spread like fingers', 'Prickly husk with a shiny brown nut'], mix: 'Yellow buckeye.', warn: 'Poisonous to eat.', photos: ['id_buckeye'] },
    { id: 'shagbark', name: 'Shagbark hickory', sci: 'Carya ovata', level1: true, a: { kind: 'tree', leaf: ['flat', 'bare'], pair: 'turns', blade: 'feather', size: 'big', bark: 'shaggy', ground: 'none' }, twins: [{ id: 'poisonsumac', unless: { pair: 'pairs' } }],
      clues: ['Bark peels in long shaggy strips', 'Usually 5 leaflets'], mix: 'Shellbark hickory, with 7 to 9 leaflets.', warn: '', photos: ['id_shagbark', 'id_shagbarkbark'] },
    { id: 'walnut', name: 'Black walnut', sci: 'Juglans nigra', a: { kind: 'tree', leaf: 'flat', pair: 'turns', blade: 'feather', size: 'big' }, twins: [{ id: 'poisonsumac', unless: { pair: 'pairs' } }],
      clues: ['11 to 23 leaflets', 'Round green husks', 'Diamond-pattern bark'], mix: 'Butternut, whose husks are sticky.', warn: 'Husks stain skin and clothes.', photos: ['id_walnut'] },
    { id: 'blacklocust', name: 'Black locust', sci: 'Robinia pseudoacacia', a: { kind: 'tree', leaf: 'flat', pair: 'turns', blade: 'feather', size: 'small' }, twins: [{ id: 'poisonsumac', unless: { pair: 'pairs' } }],
      clues: ['Short spines in pairs at each leaf', '7 to 23 rounded leaflets'], mix: 'Honeylocust.', warn: 'Poisonous bark, leaves and seeds. Spines.', photos: ['id_blacklocust'] },
    { id: 'honeylocust', name: 'Honeylocust', sci: 'Gleditsia triacanthos', a: { kind: 'tree', leaf: ['flat', 'bare'], pair: 'turns', blade: 'feather', size: 'small', bark: 'thorns', ground: ['pods', 'none'] }, twins: [{ id: 'poisonsumac', unless: { pair: 'pairs' } }],
      clues: ['Branched thorns on wild trees', '15 to 30 small leaflets', 'Long twisted pods'], mix: 'Black locust.', warn: 'Thorns 2 to 3 inches long. Planted trees often have none.', photos: ['id_honeylocust', 'id_honeylocustthorns'] },
    { id: 'whiteoak', name: 'White oak', sci: 'Quercus alba', level1: true, a: { kind: 'tree', leaf: 'flat', pair: 'turns', blade: 'one', shape: 'round' },
      clues: ['5 to 9 rounded, finger-like lobes', 'No bristles on the lobes'], mix: 'Bur oak and swamp white oak.', warn: 'Leaves and raw acorns can upset the stomach.', photos: ['id_whiteoak'] },
    { id: 'redoak', name: 'Northern red oak', sci: 'Quercus rubra', a: { kind: 'tree', leaf: 'flat', pair: 'turns', blade: 'one', shape: 'pointed' },
      clues: ['7 to 11 shallow lobes with bristle tips'], mix: 'Black oak and pin oak.', warn: 'Leaves and raw acorns can upset the stomach.', photos: ['id_redoak'] },
    { id: 'pinoak', name: 'Pin oak', sci: 'Quercus palustris', a: { kind: 'tree', leaf: 'flat', pair: 'turns', blade: 'one', shape: 'pointed' },
      clues: ['5 to 7 lobes with deep U-shaped gaps', 'Low branches slope down'], mix: 'Scarlet oak.', warn: 'Leaves and raw acorns can upset the stomach.', photos: ['id_pinoak'] },
    { id: 'sweetgum', name: 'Sweetgum', sci: 'Liquidambar styraciflua', level1: true, a: { kind: 'tree', leaf: ['flat', 'bare'], pair: 'turns', blade: 'one', shape: 'pointed', bark: 'other', ground: 'balls' },
      clues: ['A star with 5 to 7 points', 'Spiky hanging balls'], mix: 'Maples, whose leaves come in pairs.', warn: '', photos: ['id_sweetgum', 'id_sweetgumballs'] },
    { id: 'sycamore', name: 'American sycamore', sci: 'Platanus occidentalis', level1: true, a: { kind: 'tree', leaf: ['flat', 'bare'], pair: 'turns', blade: 'one', shape: 'pointed', bark: 'patchy', ground: 'none' },
      clues: ['Patchy peeling bark, white up high', 'Wide leaf with 3 to 5 lobes'], mix: 'Sugar maple, and London plane, a street tree.', warn: '', photos: ['id_sycamore', 'id_sycamorebark'] },
    { id: 'tuliptree', name: 'Tulip tree', sci: 'Liriodendron tulipifera', level1: true, a: { kind: 'tree', leaf: 'flat', pair: 'turns', blade: 'one', shape: 'odd' },
      clues: ['4 lobes and a tip that looks cut off', 'Tulip-shaped flowers'], mix: '', warn: '', photos: ['id_tuliptree'] },
    { id: 'sassafras', name: 'Sassafras', sci: 'Sassafras albidum', level1: true, a: { kind: 'tree', leaf: 'flat', pair: 'turns', blade: 'one', shape: 'odd' },
      clues: ['Oval, mitten and three-lobed leaves on one tree'], mix: 'Red mulberry, whose leaves are toothed.', warn: 'Do not taste any part.', photos: ['id_sassafras'] },
    { id: 'redbud', name: 'Eastern redbud', sci: 'Cercis canadensis', level1: true, a: { kind: 'tree', leaf: 'flat', pair: 'turns', blade: 'one', shape: 'smooth' },
      clues: ['Heart-shaped with a smooth edge', 'Pink flowers on bare branches'], mix: 'Basswood, which is toothed.', warn: '', photos: ['id_redbud'] },
    { id: 'pawpaw', name: 'Pawpaw', sci: 'Asimina triloba', a: { kind: 'tree', leaf: 'flat', pair: 'turns', blade: 'one', shape: 'smooth' },
      clues: ['Huge drooping leaves, 6 to 12 inches'], mix: '', warn: 'Can irritate skin. Seeds and fruit skin cause stomach pain.', photos: ['id_pawpaw'] },
    { id: 'beech', name: 'American beech', sci: 'Fagus grandifolia', a: { kind: 'tree', leaf: ['flat', 'bare'], pair: 'turns', blade: 'one', shape: 'even', bark: 'gray', ground: 'none' },
      clues: ['Smooth gray bark for life', 'Straight veins that run right out to the edge'], mix: 'Hornbeam.', warn: 'Nuts can upset the stomach.', photos: ['id_beech', 'id_beechbark'] },
    { id: 'blackcherry', name: 'Black cherry', sci: 'Prunus serotina', a: { kind: 'tree', leaf: 'flat', pair: 'turns', blade: 'one', shape: 'even' },
      clues: ['Narrow leaf with fine teeth', 'Dark scaly bark'], mix: 'Other wild cherries.', warn: 'Poisonous leaves and seeds.', photos: ['id_blackcherry'] },
    { id: 'elm', name: 'American elm', sci: 'Ulmus americana', a: { kind: 'tree', leaf: 'flat', pair: 'turns', blade: 'one', shape: 'lopsided' },
      clues: ['Big teeth with little teeth on them', 'Lopsided base'], mix: 'Slippery elm, rough as sandpaper.', warn: '', photos: ['id_elm'] },
    { id: 'hackberry', name: 'Hackberry', sci: 'Celtis occidentalis', a: { kind: 'tree', leaf: ['flat', 'bare'], pair: 'turns', blade: 'one', shape: 'lopsided', bark: 'warty', ground: 'none' },
      clues: ['Warty bark', 'Teeth mostly toward the tip', 'Lopsided base'], mix: 'American elm.', warn: '', photos: ['id_hackberry', 'id_hackberrybark'] },
    { id: 'basswood', name: 'American basswood', sci: 'Tilia americana', a: { kind: 'tree', leaf: 'flat', pair: 'turns', blade: 'one', shape: 'heart' },
      clues: ['Big lopsided heart', 'Small nuts hang from a papery wing'], mix: 'Redbud, which has a smooth edge.', warn: '', photos: ['id_basswood'] },
    { id: 'cottonwood', name: 'Eastern cottonwood', sci: 'Populus deltoides', a: { kind: 'tree', leaf: 'flat', pair: 'turns', blade: 'one', shape: 'heart' },
      clues: ['A triangle with a flat base and a long stalk'], mix: 'Other poplars.', warn: '', photos: ['id_cottonwood'] },
    { id: 'whitepine', name: 'Eastern white pine', sci: 'Pinus strobus', level1: true, a: { kind: 'tree', leaf: 'needles', needle: 'bundles' },
      clues: ['Soft needles in bundles of five', 'Long thin cones'], mix: 'Pines with bundles of two or three.', warn: '', photos: ['pl_whitepine'] },
    { id: 'hemlock', name: 'Eastern hemlock', sci: 'Tsuga canadensis', a: { kind: 'tree', leaf: 'needles', needle: 'flat1' },
      clues: ['Short flat needles with two white stripes below', 'Tiny cones'], mix: 'Yew, a garden shrub.', warn: 'Yew looks like this tree, and yew is very poisonous. Hands off until a grown-up is sure.', photos: ['id_hemlock'] },
    { id: 'spruce', name: 'Norway spruce', sci: 'Picea abies', a: { kind: 'tree', leaf: 'needles', needle: 'four' },
      clues: ['Cones 4 to 6 inches long that hang down', 'Four-sided needles, one by one'], mix: 'Blue spruce.', warn: '', photos: ['id_spruce', 'id_sprucecones'] },
    { id: 'redcedar', name: 'Eastern redcedar', sci: 'Juniperus virginiana', level1: true, a: { kind: 'tree', leaf: 'needles', needle: 'scales' },
      clues: ['Scale-like leaves, prickly when young', 'Frosty blue cones that look like berries'], mix: 'Other junipers.', warn: 'Cones and leaves can upset the stomach.', photos: ['id_redcedar'] },
  ],

  /* Twins: two look-alikes, which is which, and what is your clue? The first case always comes first. */
  twins: [
    { lv: 1, a: 'poisonivy', b: 'boxelder', clue: 'Its leaves take turns on the stem', not: ['Its leaves come in pairs', 'It has winged seeds'], why: 'Both can have three leaflets. Poison ivy’s leaves take turns, and boxelder’s come in pairs. If you see three leaflets, step back and let a grown-up decide.' },
    { lv: 1, a: 'creeper', b: 'poisonivy', clue: 'It usually has 5 leaflets', not: ['It has 3 leaflets', 'It has needles'], why: 'Usually 5 leaflets for Virginia creeper, 3 for poison ivy. Young creeper can show only 3, so three always means stop. Hands off both.' },
    { lv: 1, a: 'sweetgum', b: 'sugarmaple', clue: 'Its leaf is a star', not: ['Its leaves come in pairs', 'It has leaflets'], why: 'Sweetgum is a star, and its leaves take turns. Maple leaves come in pairs.' },
    { lv: 1, a: 'whiteoak', b: 'redoak', clue: 'Its lobes are round', not: ['Its lobes have bristle tips', 'Its leaf has no lobes'], why: 'Round lobes for white oak. Pointed lobes with bristle tips for red oak.' },
    { lv: 2, a: 'poisonhemlock', b: 'queenanne', clue: 'Purple spots and no hairs on the stem', not: ['A hairy green stem', 'Yellow flowers'], why: 'Poison hemlock’s stem has purple spots and no hairs. Queen Anne’s lace has a hairy green stem. Look from a step back, and keep hands off both.' },
    { lv: 2, a: 'redbud', b: 'basswood', clue: 'A heart with a smooth edge', not: ['A heart with a toothed edge', 'A star shape'], why: 'Both can look like hearts. Redbud’s edge is smooth, and basswood’s is toothed.' },
    { lv: 2, a: 'silvermaple', b: 'redmaple', clue: 'Its cuts are very deep', not: ['Its cuts are shallow', 'Its leaf is one oval'], why: 'Silver maple is cut much deeper than red maple.' },
    { lv: 3, a: 'poisonsumac', b: 'whiteash', clue: 'Leaves take turns, and the leaflets have smooth edges', not: ['Leaves come in pairs', 'It has only 3 leaflets'], why: 'White ash leaves come in pairs. Poison sumac’s take turns, and it grows in bogs and swamps.' },
    { lv: 3, a: 'elm', b: 'hackberry', clue: 'Big teeth with little teeth on them', not: ['Teeth mostly toward the tip', 'A smooth edge'], why: 'Both have a lopsided base. Elm has teeth on its teeth. Hackberry’s are mostly toward the tip.' },
  ],
};
