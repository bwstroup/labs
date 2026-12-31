/* Two Waves tab (Mission Control): every word and number he sees. The drawing and the sums are in two-waves.js.
   Heights are in plain steps: each dish's wave is 10 high. "Slide" is a part of one whole wave, 0 to 1.
   Sources
   - Voyager 2 at Neptune, 1989: the 27 dishes of the Very Large Array (New Mexico) were joined with NASA's Goldstone
     station (California). NASA/JPL reports, ntrs.nasa.gov/citations/19910002669 and 19900003480.
   - The heights are ordinary wave addition, worked out again in tests/check.js.
   - Ondes Martenot: shown in 1928 by Maurice Martenot, a French cellist and radio operator; two high-frequency oscillators,
     and the ear gets the difference. en.wikipedia.org/wiki/Ondes_Martenot and perfectcircuit.com/signal/ondes-martenot-history
   A simple picture: real dishes also pick up hiss, which does not line up, so real teams gain less than the full double. */
const TW_DATA={
  modes:[['line','Line them up'],['free','Mix your own'],['hear','Hear it'],['pond','Pond']],
  high:10,waves:6,          // each dish's wave, and how many of them fit across the picture
  colors:{one:'#7FE9FF',two:'#F9A66C',both:'#FFD23F'},
  names:{line:['Dish 1','Dish 2'],free:['Wave 1','Wave 2'],both:'Both added'},
  ask:'Two dishes hear the same faint spacecraft. Each one gets a wave 10 high. If the two waves line up perfectly and we add them, how high is the new wave?',
  askHost:'A far-off spacecraft is only a whisper. Two dishes are better than one, if we add them the right way.',
  askTooBig:'Pick a number from 0 to 99.',
  guess:(g,a)=>`Your guess: ${g}. The answer is ${a}.`,
  start:'Dish 2 hears the signal a moment later, so its wave is out of step. Slide it.',
  tasks:[
    {ask:'Slide dish 2 until the added wave is as tall as it can be.',two:10,from:.3,ok:[[0,.02],[.98,1]],show:0,
      hint:'Put the top of each orange wave on the top of a blue wave.',
      why:'Tops on tops: 10 + 10 = 20. In 1989, 27 dishes in New Mexico joined NASA\'s station in California to hear Voyager 2 at Neptune. Computers slid the signals until they lined up.'},
    {ask:'Now make the added wave disappear.',two:10,ok:[[.49,.51]],show:.5,
      hint:'Put each orange top over a blue dip. How far is that from lined up?',
      why:'Half a wave out of step, every top meets a dip: 10 + (−10) = 0. Both waves are still there. They cancel.'},
    {ask:'Make the added wave exactly as tall as one wave alone: 10.',two:10,ok:[[.32,.35],[.65,.68]],show:1/3,
      hint:'It is somewhere between lined up and cancelled, but not halfway between.',
      why:'A third of a wave out of step. Two waves of 10 can add up to 20, to 0, or to anything in between.'},
    {ask:'Dish 2 is smaller now: its wave is only 6 high. Make the added wave as small as you can. Does it disappear?',two:6,from:.15,ok:[[.49,.51]],show:.5,
      hint:'Tops over dips again. Then read the height.',
      why:'10 + (−6) = 4. A small wave can only cancel part of a bigger one.'}],
  check:'This is it',next:'Next',finish:'Finish',
  now:h=>`The added wave is ${h} high right now.`,
  win:'Signal found!',winLine:'You can make two waves build up or cancel.',clean:(c,n)=>`${c} of ${n} on the first try.`,bonus:'Flawless: bonus star!',
  labels:{slide:'Slide',high:'Height',long:'Length',tallest:'Tallest point',height:'Height of both added'},
  read:'Tap or drag on the picture to add up any spot along the waves.',
  freeHost:'Your waves now. Change one thing, then press Run and watch what the yellow wave does.',
  dirs:[['same','Same way'],['toward','Toward each other']],
  run:'Run',stop:'Stop',step:'One step',
  tryTitle:'Three to try',
  tries:[
    {name:'Still points',set:{slide:0,two:10,long:1,dir:'toward'},text:'Press Run. Two equal waves pass through each other. The yellow wave stops travelling, and some spots never move at all. A guitar string does this.'},
    {name:'Loud and soft',set:{slide:0,two:10,long:.85,dir:'same'},text:'Wave 2 is a little shorter, so the two drift in and out of step. Two sounds like this throb: loud, soft, loud, soft. Try it in Hear it.'},
    {name:'Silence',set:{slide:.5,two:10,long:1,dir:'same'},text:'Press Run. Both waves keep going, and together they stay flat. Noise-cancelling headphones make a wave like this to quiet the noise around you.'}],
  /* Hear it. The strip runs from A3 (220 waves a second) to A5 (880). notes: [letter, half steps above A3]. edge: width of the strip's end pieces, px */
  hear:{low:220,octaves:2,edge:27,most:5,each:'a second',high:'high',drifting:'drifting by itself',
    notes:[['A',0],['B',2],['C',3],['D',5],['E',7],['F',8],['G',10],['A',12],['B',14],['C',15],['D',17],['E',19],['F',20],['G',22],['A',24]],
    key:'Hold',keyLabel:'Key: hold for sound. Higher on the key is louder.',stripLabel:'Ring: slide to change the pitch',stay:'Hold the key for me',
    fasterLabel:'Wave 2 is faster by',
    host:'Hold the key with one hand. Slide the ring with the other. Wiggle it for a wobbly, singing sound.',
    muted:'Sound is off. Go back to the star map and tap the speaker button, then come back.',
    about:'This plays like an ondes Martenot, a French instrument from 1928. The real one mixes two electric waves too fast to hear, and you hear the difference between them.',
    safe:'Start with the iPad\'s volume low.',
    tries:[
      {name:'Together',slide:0,apart:0,text:'Lined up: 10 + 10 = 20. Hold the key and listen to how strong it is.'},
      {name:'Silence',slide:.5,apart:0,text:'Hold the key. Both waves are playing, but every top meets a dip. Slide wave 2 a little and the sound comes back.'},
      {name:'Throb',slide:0,apart:2,text:'Wave 2 makes 2 more waves every second, so twice a second they line up. Hold the key and count the throbs. Now try 1, then 5. Piano tuners listen for this.'}]}
};
