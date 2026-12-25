/* Stardust: words, numbers and sources. Loads only when the Stardust tab opens. The drawing code is in stardust.js.
   Sources
   - The Sun keeps about 54 of its 100 shares: a detailed study gives its final mass as 0.54 of today's
     (https://arxiv.org/pdf/0801.4031). NASA: a typical white dwarf has about half the Sun's mass
     (https://imagine.gsfc.nasa.gov/educators/lifecycles/LC_main_p3.html).
   - The Sun shines for about 10 billion years: the same number Star Maker uses. */
const SD_DATA={
  shares:100,   // the Sun is 100 shares of dust
  stay:54,      // shares left in the white dwarf; the other 46 drift away
  stops:[
    {id:'cloud',name:'Cloud',say:'A giant cloud of gas and dust pulls itself together.'},
    {id:'star',name:'Star',say:'The Sun shines for about 10 billion years.'},
    {id:'giant',name:'Red giant',say:'Its fuel runs low and it swells up.'},
    {id:'ending',name:'Ending',say:'The outside drifts away. A white dwarf, about as wide as Earth, stays behind.'},
  ],
  colors:{star:'#FFD774',giant:'#FF8A4A',stay:'#FFF6D8',drift:'#B6A8FF',pick:'#7FE9FF'},
  ask:'The Sun is 100 shares of dust. How many will it keep?',
  askHost:'Make a guess first. Any number from 0 to 100 is fine.',
  askTooBig:'There are only 100 shares. Pick a number from 0 to 100.',
  startHost:'Tap the cloud to pick one speck. Then drag time and follow it.',
  pickFirst:'Tap the dust to pick a speck to follow.',
  picked:'Your speck is the cyan one. Tap the dust to pick a different one.',
  scale:'Not to scale. Most of this dust is really hydrogen gas.',
  guess:g=>`Your guess: ${g} stay.`,
  answer:'The Sun keeps about 54 of its 100 shares.',
  speckStayed:'Your speck stayed. It is part of the white dwarf now.',
  speckDrifted:'Your speck drifted away. It is out in space now, not lost.',
  noSpeck:'Pick a speck now, then drag time back to see where it came from.',
  endHost:'Every speck is still here. Drag time back and check.',
};
