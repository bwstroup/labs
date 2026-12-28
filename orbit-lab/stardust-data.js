/* Stardust: words, numbers and sources. Loads only when the Stardust tab opens. The drawing code is in stardust.js.
   The ten stars (mass, color, temperature, width, lifetime, ending) are Star Maker's own list, STARS in space-zones.js.

   SHARES EACH STAR KEEPS (out of its own 100), in the order of that list, and where each number comes from:
   0.1, 0.3, 0.5 Suns: 97, 85, 72. Worked out with the COSMIC star-life model (cosmic-popsynth 4.3.6, standard settings,
       Sun-like make-up): white dwarfs of 0.097, 0.254 and 0.361 Suns. No star this small has ever reached its end, so
       these are predictions. Red dwarfs up to 0.25 Suns never become red giants: Laughlin, Bodenheimer and Adams 1997,
       ApJ 482, 420.
   0.8, 2, 5 Suns: 69, 32, 20. Cummings and others 2018, ApJ 866, 21 (white dwarfs measured in star clusters), read from
       the published code of wdwarfdate: 0.080 x mass + 0.489 up to 2.85 Suns, 0.107 x mass + 0.471 from 3.6 Suns.
       0.8 is a hair below the 0.83 where the measurements start.
   1 Sun: 54. A detailed study gives its final mass as 0.54 of today's (https://arxiv.org/pdf/0801.4031). NASA: a typical
       white dwarf has about half the Sun's mass (https://imagine.gsfc.nasa.gov/educators/lifecycles/LC_main_p3.html).
   10 Suns: 14. A typical neutron star has 1.4 times the Sun's mass (the same NASA page).
   25, 40 Suns: 36, 36. Raithel, Sukhbold and Ozel 2018, ApJ 856, 35, read from the published code of SPISEA: black holes of
       about 9.1 and 14.6 Suns. ROUGH: the COSMIC model gives only 16 and 14, so the app says these are not settled.
   Check: COSMIC gives 59, 46, 31, 18 and 13 for 0.8, 1, 2, 5 and 10 Suns: the same pattern, a little lower. */
const SD_DATA={
  shares:100,                                // every star is cut into 100 shares of its own dust
  keeps:[97,85,72,69,54,32,20,14,36,36],     // shares left behind, one number for each star in STARS
  sun:4,                                     // the Sun's place in that list
  modes:[['sun','The Sun'],['ten','All ten stars'],['hunt','Record hunts'],['hole','Black hole'],['nova','Supernova'],['nebula','Nebula'],['log','Dust Log']],
  names:{cloud:'Cloud',star:'Star',giant:'Red giant',low:'Fuel runs low',ending:'Ending'},
  /* what each stop says; k is 'small' (never a red giant), 'wd', 'ns' or 'bh' */
  say:{
    cloud:'A giant cloud of gas and dust pulls itself together.',
    star:(sun,life)=>`${sun?'The Sun':'This star'} shines for ${life}.`,
    giant:{small:'Its fuel runs low. A star this small hardly swells at all.',wd:'Its fuel runs low and it swells up.',ns:'Its fuel runs low and it swells into a supergiant.',bh:'Its fuel runs low and it swells into a supergiant.'},
    ending:{small:'Only a little drifts away. A white dwarf stays behind.',wd:'The outside drifts away. A white dwarf, about as wide as Earth, stays behind.',
      ns:'Supernova! The outside is blasted away. A neutron star, as wide as a city, stays behind.',bh:'Supernova! The outside is blasted away. A black hole stays behind.',
      maybe:'Supernova! The outside is blasted away. Probably a black hole stays behind.'}, // 25 Suns: scientists are not sure yet
  },
  left:{small:'white dwarf',wd:'white dwarf',ns:'neutron star',bh:'black hole'},
  colors:{giant:'#FF8A4A',super:'#FF7A45',drift:'#B6A8FF',pick:'#7FE9FF',stay:{small:'#FFF6D8',wd:'#FFF6D8',ns:'#CFE0FF',bh:'#000000'}},
  ask:'The Sun is 100 shares of dust. How many will it keep?',
  askHost:'Make a guess first. Any number from 0 to 100 is fine.',
  askTooBig:'There are only 100 shares. Pick a number from 0 to 100.',
  startHost:'Tap the cloud to pick one speck. Then drag time and follow it.',
  pickFirst:'Tap the dust to pick a speck to follow.',
  picked:'Your speck is the cyan one. Tap the dust to pick a different one.',
  scale:'Not to scale. Most of this dust is really hydrogen gas.',
  guess:g=>`Your guess: ${g} stay.`,
  answer:(sun,n)=>`${sun?'The Sun':'This star'} keeps about ${n} of its 100 shares.`,
  rough:'That number is a rough one. Scientists are still working out how heavy these black holes are.',
  speckStayed:left=>`Your speck stayed. It is part of the ${left} now.`,
  speckHole:'Your speck stayed. It is inside the black hole now, too dark to see without the cyan light.',
  speckDrifted:'Your speck drifted away. It is out in space now, not lost.',
  speckBlasted:'Your speck was blasted away. It is out in space now, not lost.',
  noSpeck:'Pick a speck now, then drag time back to see where it came from.',
  endHost:'Every speck is still here. Drag time back and check.',
  tenHost:'Change the mass, then drag time to the end. How much does each star keep?',
  tenShare:'Each star is cut into 100 shares, so a big star has bigger shares.',
  logTitle:'Shares each star keeps',
  logDone:'All ten found! From tiny stars up to 10 Suns, heavier stars keep a smaller part of themselves. Black holes may be different.',
  /* record hunts: `best` is the star's place in the list; `fact` is the line of the star's facts to read */
  hunts:[
    {ask:'Find the star with the longest life.',best:0,fact:'life',more:'Can you find one that lives longer?',hint:'Small stars use their fuel slowly.',why:'The smallest star lives the longest: trillions of years. It sips its fuel.'},
    {ask:'Find the star with the shortest life.',best:9,fact:'life',more:'Can you find one with a shorter life?',hint:'Big stars burn through their fuel fast.',why:'The biggest star has the most fuel, but it burns out first: about 4 million years.'},
    {ask:'Find the hottest star.',best:9,fact:'temp',more:'Can you find a hotter one?',hint:'Blue stars are hotter than red ones.',why:'The heaviest star is the hottest, about 42,000 °C at its surface. That is why it looks blue.'},
    {ask:'Find the coolest star.',best:0,fact:'temp',more:'Can you find a cooler one?',hint:'Red stars are cooler than blue ones.',why:'The smallest star is the coolest, about 2,500 °C at its surface. That is why it looks red.'},
    {ask:'Find the widest star.',best:9,fact:'wide',more:'Can you find a wider one?',hint:'More mass makes a star wider.',why:'The heaviest star is the widest, about 10 times as wide as the Sun.'},
  ],
  huntHost:'Slide the mass and read the facts. Stop when you have the record.',
  huntWin:'Record hunter!',
  huntWinLine:'One end of the slider wins every time. Mass decides everything else about a star.',
};
