/* Dust Log (inside the Stardust tab): step 3 of Bryan's Stardust plan. Every word he sees; the code is in dust-log.js.
   Sources
   - Hydrogen, carbon, oxygen, iron and gold: science.nasa.gov/image-article/apod-2023-january-8-where-your-elements-came-from
   - Calcium, and that exploding white dwarfs make much of our iron and calcium: chandra.cfa.harvard.edu/chemistry
   - Gold is "probably" from neutron stars crashing together: scientists are still working out how much comes that way.
   from: which of the three places it came from. */
const DUST_LOG={
  from:[['bang','The Big Bang'],['star','Stars'],['crash','Neutron stars crashing']],
  specks:[
    {id:'oxygen',sign:'O',name:'Oxygen',color:'#5BE3BE',from:'star',story:'Giant stars made it. Then they exploded and threw it into space.',find:'Pour a glass of water. Most of its weight is oxygen!'},
    {id:'carbon',sign:'C',name:'Carbon',color:'#C3CBEE',from:'star',story:'Stars made it deep inside, by joining helium.',find:'Find a pencil. The “lead” is not lead at all. It is a kind of carbon, mixed with clay.'},
    {id:'calcium',sign:'Ca',name:'Calcium',color:'#F4F1E8',from:'star',story:'Exploding stars made it.',find:'Feel your knuckles. The hard part inside is bone, and calcium helps make it hard.'},
    {id:'iron',sign:'Fe',name:'Iron',color:'#FF8A80',from:'star',story:'Exploding stars made most of it.',find:'It is in your blood. To find some you can touch, try a fridge magnet. Most things it sticks to have iron in them.'},
    {id:'gold',sign:'Au',name:'Gold',color:'#FFD23F',from:'crash',story:'Probably made when two neutron stars crashed together. Scientists are still checking.',find:'Ask a grown-up to show you a gold ring.'},
    {id:'hydrogen',sign:'H',name:'Hydrogen',color:'#B6A8FF',from:'bang',story:'It was made in the Big Bang, before there were any stars.',find:'Look at your glass of water again. Every tiny piece of water is 2 hydrogens and 1 oxygen.'}],
  title:n=>`Dust Log: ${n} of 6 found`,
  host:'Six specks to collect. Each one is hiding somewhere in your house.',pick:'Pick a speck.',
  ask:n=>`Where did ${n.toLowerCase()} come from?`,askHost:'Take a guess. Then go and find it.',
  guess:g=>`Your guess: ${g}.`,home:'At home: ',found:'I found it!',foundTag:'Found',go:'Go look!',cheer:'One more speck in your log!',
  lastAsk:'All six found! One of these is in your body but was never made in a star. Which one?',lastHost:'This is the big one. Think about the Big Bang.',
  lastNo:n=>`${n} did not come from the Big Bang. Try another one.`,
  lastWhy:'Hydrogen! It is in the water inside you, and it is almost as old as the universe: about 13.8 billion years. Nearly everything else in you was made by stars.',
  lastCheer:'You are stardust, with a little Big Bang mixed in.',
  tell:'Now show a grown-up something in the room, and tell them where its specks came from.',
  back:'Do you remember?',backHost:'It has been a few days. Let us see what stuck.',days:3,
  backYes:'You remembered!',backNo:'Here it is again.',on:'Open my log'
};
