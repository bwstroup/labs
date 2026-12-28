/* Big Bang tab (Stars and Galaxies): every word and number he sees. The moving picture is in big-bang.js.
   Sources
   - Age (13.8 billion years), first nuclei after a few minutes, first atoms and free light at about 380,000 years, dark until
     roughly 200 million years: science.nasa.gov/universe/overview. The date of the first stars is not settled, so it says "around".
   - Light goes free at about 3,000 degrees: esa.int/Science_Exploration/Space_Science/Cosmic_eras.
   - Helium is about a quarter of the ordinary matter by weight, a standard result (Planck 2018: 24.7%). A helium weighs 4 times a
     hydrogen, so that is 8 heliums to 92 hydrogens: 8 x 4 = 32 of 124, about a quarter. tests/check.js works it out again.
   - Space's temperature falls as space stretches: 2.7 degrees above absolute zero now (-270 C), about 53 at 200 million years (-220 C).
   What the picture leaves out: it stretches far less than the real universe did, and it shows ordinary matter only, not dark matter. */
const BB_DATA={
  shares:100,helium:8,
  stops:[
    {name:'The start',time:'The first second',heat:'billions of degrees',stretch:1,
      say:'Everything is packed close and fiercely hot. Every speck is the same.',
      color:'blue-white, because all of it is fiercely hot',shape:'all the same so far',size:'all the same so far'},
    {name:'Three minutes',time:'About 3 minutes',heat:'about a billion degrees',stretch:1.3,
      say:'Space has stretched and cooled. Now 8 of every 100 specks have become helium. The rest are hydrogen.',
      color:'still blue-white: still very hot',shape:'round is hydrogen, four-part is helium',size:'helium is bigger: it weighs 4 times as much'},
    {name:'The fog clears',time:'About 380,000 years',heat:'about 3,000 °C',stretch:1.7,
      say:'Until now, space was a glowing fog. It clears, and light can travel. Telescopes still pick up this glow today.',
      color:'orange: much cooler now'},
    {name:'First stars',time:'Around 200 million years',heat:'about −220 °C in space',stretch:2.2,
      say:'Gravity pulls the gas into clumps. In the thickest ones, the first stars light up.',
      color:'dim gas is cold, blue-white stars are very hot'},
    {name:'Now',time:'13.8 billion years',heat:'about −270 °C in space',stretch:2.7,
      say:'Clumps have grown into galaxies. The space between galaxies is still stretching. The galaxies themselves hold together.',
      color:'blue-white stars are hottest, orange ones are coolest'}],
  keyTitle:'What a speck can tell you',keys:[['color','Color, how hot'],['shape','Shape, what it is'],['size','Size, how heavy']],
  labels:{time:'Time',heat:'How hot'},
  ask:'Everything in the universe was once packed together. Where did the Big Bang happen?',
  askHost:'Here is a big question. Pick the answer that sounds right to you. You will test it next.',
  choices:['In one spot, in the middle of space','Everywhere at once','Out at the edge of space'],
  startHost:'Tap any speck to ride on it. Then drag time forward and watch the specks far from you.',
  pick:'Tap any speck to ride on it. It stays in the middle, and you see what it sees.',
  ride:(n,k)=>`Ride ${n} of 2: you are on a ${k} speck. Drag time all the way to Now.`,
  plainRide:n=>`Ride ${n} of 2: you are on a speck. Drag time all the way to Now.`,
  kinds:['hydrogen','helium'],
  again:'Every faraway speck moved away from you. So are you at the center? Ride a different speck to find out.',
  againHost:'It looks like you are the center of everything! Test it: tap a speck far from the middle.',
  done:g=>`You picked: “${g}.”`,
  answer:'It happened everywhere at once. From both specks, everything far away moved away from you. So there is no center: space itself is stretching, everywhere.',
  doneHost:'You tested it like a scientist: same view from two places, so no special middle.',
  scale:'Not to scale: real space stretched far more than this. One speck stands for a huge crowd, and the picture is a small piece of space with no edge.'
};
