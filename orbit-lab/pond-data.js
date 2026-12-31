/* Pond (inside the Two Waves tab): every word and number he sees. The water is in pond.js.
   What is true here: a passing ripple moves the water up and down (and a very little back and forth), not along with the ring;
   small ripples pass through each other and come out unchanged; two dippers in step cancel wherever one is half a wave farther
   away than the other. All three are ordinary wave physics, and tests/check.js measures them in this very water.
   What is left out: real ripples of different sizes travel at different speeds; here they all travel at one speed. The heights
   are drawn taller than real ripples. The edges soak up waves unless he picks walls. */
const POND={
  mode:['pond','Pond'],
  ask:'A leaf floats on a pond. You drop a pebble, and a ring spreads out to the leaf. What does the ring do to the leaf?',
  askHost:'Pick what you think. Then drop a pebble and watch the leaf.',
  choices:['Carries it to the edge','Makes it bob up and down','Pulls it to the pebble'],play:'Just play',
  picked:c=>`You picked: “${c}.”`,
  tap:'Tap the water to drop a pebble.',leafHost:'Tap the water, not too close to the leaf. Then watch the leaf, not the ring.',
  watch:'Watch the leaf.',strip:'The leaf, up and down',
  leafWhy:'The leaf bobs up and down, then stays where it was. The ring travels, but the water does not travel with it. A wave carries a push, not the water.',
  leafCheer:'Now you know something many grown-ups get wrong.',
  next:'Next',
  ringsAsk:'Now two pebbles at once. What will the two rings do when they meet?',ringsHost:'Take a guess, then drop them both.',
  ringsChoices:['Bounce off','Stop each other','Pass right through'],drop:'Drop both',ringsWatch:'Watch where the rings cross.',
  ringsWhy:'They pass right through. Where they cross, the heights add up. Then each ring goes on as if nothing happened.',again:'Drop both again',
  quietAsk:'Two dippers tap the water in step. Find a spot where the leaf stays almost still.',quietHost:'Tap the water to move the leaf. Look for a flat path through the waves.',
  quietTap:'Tap the water to move the leaf.',check:'This spot',wait:'Let the waves spread out first.',edge:'That is too close to the edge. Try nearer the middle.',
  close:'Close! The leaf still bobs a little.',far:'The leaf is bobbing a lot here.',hint:'Watch the wavy strip. Move the leaf until the line goes flat.',
  quietWhy:'You found a quiet spot! One dipper is half a wave farther away than the other, so tops meet dips and cancel. It is the same trick as “make the added wave disappear.”',
  quietCheer:'Still water in the middle of all those waves!',
  free:'Play',freeHost:'Your pond now. Tap to drop pebbles.',freeSay:'Drop pebbles, start the dippers, or put up walls and watch the echoes.',
  dippers:'Two dippers',walls:'Walls',calm:'Calm water',step:'One step',
  note:'Drawn taller than real ripples. In a real pond, big and small ripples also travel at different speeds.'
};
