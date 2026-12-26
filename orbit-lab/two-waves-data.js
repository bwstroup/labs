/* Two Waves tab (Mission Control): every word and number he sees. The drawing and the sums are in two-waves.js.
   Heights are in plain steps: each dish's wave is 10 high. "Slide" is a part of one whole wave, 0 to 1.
   Sources
   - Voyager 2 at Neptune, 1989: the 27 dishes of the Very Large Array (New Mexico) were joined with NASA's Goldstone
     station (California). NASA/JPL reports, ntrs.nasa.gov/citations/19910002669 and 19900003480.
   - The heights are ordinary wave addition, worked out again in tests/check.js.
   A simple picture: real dishes also pick up hiss, which does not line up, so real teams gain less than the full double. */
const TW_DATA={
  modes:[['line','Line them up'],['free','Mix your own']],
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
    {name:'Loud and soft',set:{slide:0,two:10,long:.85,dir:'same'},text:'Wave 2 is a little shorter, so the two drift in and out of step. With sound, you hear loud, soft, loud, soft. Piano tuners listen for it.'},
    {name:'Silence',set:{slide:.5,two:10,long:1,dir:'same'},text:'Press Run. Both waves keep going, and together they stay flat. Noise-cancelling headphones make a wave like this to quiet the noise around you.'}]
};
