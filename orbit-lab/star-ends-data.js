/* Black hole, Supernova and Nebula (inside the Stardust tab): every word and number he sees. The pictures are in star-ends.js.
   Sources
   - Swap the Sun for a black hole of the same mass and Earth keeps its orbit, but goes dark and cold; the Sun is too light to
     become one: science.nasa.gov/universe/10-questions-you-might-have-about-black-holes and
     imagine.gsfc.nasa.gov/educators/blackholes/imagine/page26.html.
   - Hydrogen and helium are mostly from the Big Bang, heavier elements from stars and supernovas:
     imagine.gsfc.nasa.gov/science/questions/composition.html. Iron also comes from exploding white dwarfs.
   - Clouds fall together under their own gravity, as in Orion: arxiv.org/abs/astro-ph/0609679.
   What the pictures leave out: sizes are not to scale (a real black hole is a far smaller target than this one); paths use
   Newton's gravity, which is right until very close to a black hole; the layers of a real star are messier than these rings. */
const SE_DATA={
  hole:{
    ask:'Imagine the Sun turned into a black hole that weighs the same as the Sun. What would happen to Earth?',
    askHost:'Pick what you think. Then you will do the swap and see.',
    choices:['It would get sucked in','It would fly away','It would keep going around'],
    start:'The cyan speck is Earth. The rest is dust going around the Sun.',startHost:'Watch the cyan speck. Then swap the Sun for a black hole.',
    swap:'Swap in a black hole',watching:'Same weight, but tiny. Watch the cyan speck.',
    answer:'Earth keeps going around on the same path. The black hole weighs the same, so it pulls the same. But with no sunlight, Earth would get dark and freezing.',
    answerHost:'A black hole is not a vacuum cleaner. From far away, it pulls like any star of the same weight.',
    truth:'Our Sun is too light to ever become a black hole.',
    next:'Next: throw a speck',
    throwAsk:'Which one catches more specks: the star or the black hole? Throw some and find out.',
    throwHost:'Pick a sideways speed and throw. Then try the same speed with the other one.',
    speeds:[0,20,40,60,80,100,120,140,160],bodies:[['star','Star'],['hole','Black hole']],go:'Throw',flying:'Watch the cyan speck.',
    speed:v=>`Sideways speed: ${v}`,speedNote:'100 is the speed Earth goes around.',
    ends:{star:{in:'Hit the star.',loop:'Missed! It goes around.',far:'Missed! It swings far out, but it will come back.',away:'Too fast to hold. It gets away.'},
      hole:{in:'It fell in. Nothing comes back out.',loop:'Missed! It goes around.',far:'Missed! It swings far out, but it will come back.',away:'Too fast to hold. It gets away.'}},
    table:'Your throws',marks:{in:'caught',loop:'around',far:'around',away:'away'},
    done:v=>`At speed ${v} the star caught the speck, but the black hole missed it. They pull the same, but the black hole is a much smaller target. So it catches fewer!`,
    doneHost:'You found it with your own experiment.',
    scale:'Not to scale. A real black hole this heavy is only about 6 km wide, an even smaller target.'},
  nova:{
    ask:'Take a breath. Where were the oxygen atoms in that breath made?',
    askHost:'Oxygen atoms are the tiny pieces oxygen is built from. Pick what you think.',
    choices:['Inside plants','Inside stars','In the Big Bang'],
    startHost:'A heavy star has layers, like an onion. Tap each layer to find out what it is.',
    stops:[
      {name:'A heavy star',say:'A heavy star near its end has layers. Tap them to find all five elements.'},
      {name:'The core falls in',say:'The iron in the middle gives no more heat. The core falls in, in less than a second.'},
      {name:'Supernova',say:'The rest is blasted out. The blast turns some of the silicon into new iron.'},
      {name:'Spreading out',say:'For thousands of years the star’s stuff spreads into space. A neutron star stays behind.'},
      {name:'A new home',say:'Much later, stuff from many stars pulls together: a new sun, and a rocky planet.'}],
    elements:[
      {id:'iron',name:'Iron',color:'#FF8A80',home:'It is in your blood, in nails, and in the middle of the Earth.'},
      {id:'silicon',name:'Silicon',color:'#FFC27A',home:'It is in sand, glass and computer chips.'},
      {id:'oxygen',name:'Oxygen',color:'#5BE3BE',home:'It is in the air you breathe, and in water.'},
      {id:'helium',name:'Helium',color:'#FFF0A8',home:'About a quarter of our Sun is helium. Most helium is from the Big Bang.'},
      {id:'hydrogen',name:'Hydrogen',color:'#B6A8FF',home:'It is in water, and it is most of our Sun. It is from the Big Bang.'}],
    core:'This iron is the core. It falls in and becomes part of the neutron star.',made:'It was silicon. The blast turned it into iron.',
    pick:'Tap a layer of the star.',log:'Elements found',
    more:n=>`${n} more to find. Tap a different color.`,end:'All five found! Now drag time to the end and see where they go.',
    answer:'They were made inside stars, then thrown into space. The Big Bang made only the lightest stuff, and plants just pass oxygen along. You are breathing star stuff!',
    doneHost:'Take another breath. Those atoms are older than the Earth.',
    scale:'Not to scale. Real layers are messier, and Earth’s stuff came from many stars, not just one.'},
  nebula:{
    ask:'Three stars will light up in this cloud. Where?',
    startHost:'Look hard at the cloud before you tap. What would help gas pull itself together?',
    tap:n=>n?`Tap ${n} more spot${n>1?'s':''}. Tap a ring again to take it away.`:'Ready? Light the stars!',
    go:'Light the stars',again:'New cloud',
    say:['A nebula is a giant cloud of gas and dust in space.','Where the gas is thick, it pulls on itself harder. It falls together and heats up.','Stars light up!','The biggest, hottest star blows a bubble in the cloud around it.'],
    score:n=>n===3?'You found all three!':n?`You found ${n} of 3.`:'The stars lit up in other spots this time.',
    why:'Stars light up where the gas is thickest. Most of the gas never becomes a star.',
    hint:'Look for the brightest, most crowded clumps.',winHost:'You read that cloud like an astronomer!',
    outside:'Try this at home: on a clear winter night, find the three stars of Orion’s belt. The fuzzy spot just below them is a real nebula, making stars right now.',
    scale:'Not to scale. A real nebula is many light-years wide, and this takes millions of years.'}
};
