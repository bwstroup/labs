/* Chess Lab boards: the data only. board-art.js draws them.
   Every dark stone has about the same lightness, so ivory and ebony pieces and the marks show on all of them.
   A new color must pass tests/check.js before it goes in. */
const BOARD_PARTS = {
  light: { ivory: '#efe3cb', sandstone: '#f3e2b9', limestone: '#e6e2d3', moonlight: '#dfe2ee', steel: '#dee4e3', rose: '#f3dfd5' },
  dark: { walnut: '#a9764d', lapis: '#537fab', shale: '#86796a', dusk: '#7d72ab', sea: '#4f8a78', copper: '#ba6a45', moss: '#738246', plum: '#a3698c' },
  frame: { walnut: '#4d3422', lapis: '#1f3553', slate: '#33302c', night: '#1d1f3d', iron: '#2b3335', forest: '#1f3b30' },
  metal: { brass: '#e0bd6a', silver: '#cfd3dc', copper: '#d9a27c' },
  stone: ['plain', 'marble', 'wood', 'sand', 'strata', 'stars', 'contour', 'brushed']
};
/* emblem: 8 rows of 8 squares, top row first, two hex digits a row, left square = highest bit.
   look is the line under the name. copy is what a new board starts from when this one is in use.
   The first board is the starting board, and the one used when a saved choice can't be read. */
const HOUSE_BOARDS = [
  { id: 'marble', name: 'Marble Hall', light: '#efe3cb', dark: '#a9764d', stone: 'marble', frame: '#4d3422', trim: '#d9b98a', emblem: '0099dbffff7e007e',
    look: 'Cream and brown', copy: { light: 'ivory', dark: 'walnut', stone: 'marble', frame: 'walnut', metal: 'brass' } },
  { id: 'egypt', name: "Pharaoh's Court", light: '#f3e2b9', dark: '#537fab', stone: 'sand', frame: '#1f3553', trim: '#e0bd6a', emblem: '030310383c7e7eff',
    look: 'Sandstone and lapis', copy: { light: 'sandstone', dark: 'lapis', stone: 'sand', frame: 'lapis', metal: 'brass' } },
  { id: 'fossil', name: 'Fossil Bed', light: '#e6e2d3', dark: '#86796a', stone: 'strata', frame: '#33302c', trim: '#cdbb97', emblem: '3c4299a5b5857902',
    look: 'Limestone and shale', copy: { light: 'limestone', dark: 'shale', stone: 'strata', frame: 'slate', metal: 'brass' } },
  { id: 'stars', name: 'Star Chart', light: '#dfe2ee', dark: '#7d72ab', stone: 'stars', frame: '#1d1f3d', trim: '#c9c3ea', emblem: '040e1f2e54a850a0',
    look: 'Moonlight and dusk', copy: { light: 'moonlight', dark: 'dusk', stone: 'stars', frame: 'night', metal: 'silver' } },
  { id: 'map', name: 'Map Room', light: '#f0e4c2', dark: '#4f8a78', stone: 'contour', frame: '#4a2f1f', trim: '#e3cc93', emblem: '18183cffff3c1818',
    look: 'Parchment and sea', copy: { light: 'sandstone', dark: 'sea', stone: 'contour', frame: 'walnut', metal: 'brass' } },
  { id: 'engine', name: 'Engine Room', light: '#dee4e3', dark: '#ba6a45', stone: 'brushed', frame: '#2b3335', trim: '#d39a74', emblem: '187e66c3c3667e18',
    look: 'Steel and copper', copy: { light: 'steel', dark: 'copper', stone: 'brushed', frame: 'iron', metal: 'copper' } }
];
/* Limits and words for the boards Felix designs. */
const BOARD_LIMIT = 24, NAME_LIMIT = 20;
/* Suggested names: the dark stone, then a place that suits the surface. */
const PLACES = { plain: ['Room', 'Court'], marble: ['Hall', 'Gallery'], wood: ['Cabin', 'Workshop'], sand: ['Dunes', 'Oasis'], strata: ['Canyon', 'Quarry'], stars: ['Observatory', 'Night'], contour: ['Valley', 'Harbor'], brushed: ['Foundry', 'Station'] };
const ALWAYS_SUGGEST = 'Sixty-Four Squares';
