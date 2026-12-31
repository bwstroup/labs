/* Dino World content: the cast, the stops, the fossils and the rounds of each game.
   Pictures live in img/ (Image Playground art, made from the Phase 4 prompts page, DN numbers).
   Until a picture exists the app draws a soft placeholder card with the name, so nothing breaks.
   Sizes (h) are heights relative to Sunny the brachiosaurus = 1, used only for "small to big". */
window.DW = {
  credit: 'Art: Image Playground · BWS',

  cast: {
    juno:   {name:'Juno',   kind:'guide',              dn:'DN-01', img:'img/dino-guide.webp',           color:'#BFDCCB', h:.35, era:'all'},
    dart:   {name:'Dart',   kind:'a little early dinosaur', dn:'DN-23', img:'img/dino-early.webp',      color:'#E9C9A6', h:.3,  era:'tri', feet:'three'},
    fern:   {name:'Fern',   kind:'stegosaurus',        dn:'DN-04', img:'img/dino-stegosaurus.webp',     color:'#C5DDB8', h:.6,  era:'jur', feet:'round'},
    sunny:  {name:'Sunny',  kind:'brachiosaurus',      dn:'DN-05', img:'img/dino-brachiosaurus.webp',   color:'#F1E3A8', h:1,   era:'jur', feet:'round'},
    tumble: {name:'Tumble', kind:'T. rex',             dn:'DN-02', img:'img/dino-trex.webp',            color:'#F2C7A2', h:.8,  era:'cre', feet:'three'},
    clover: {name:'Clover', kind:'triceratops',        dn:'DN-03', img:'img/dino-triceratops.webp',     color:'#C3D3E8', h:.55, era:'cre', feet:'round'},
    pebble: {name:'Pebble', kind:'ankylosaurus',       dn:'DN-06', img:'img/dino-ankylosaurus.webp',    color:'#D9C6B0', h:.45, era:'cre', feet:'round'},
    plum:   {name:'Plum',   kind:'parasaurolophus',    dn:'DN-07', img:'img/dino-parasaurolophus.webp', color:'#D8C8E8', h:.65, era:'cre', feet:'three'},
    breeze: {name:'Breeze', kind:'pteranodon, a flying reptile', dn:'DN-08', img:'img/dino-pteranodon.webp', color:'#F4D3C2', h:.4, era:'cre', feet:'fly'},
    bean:   {name:'Bean',   kind:'baby dinosaur',      dn:'DN-09', img:'img/dino-baby.webp',            color:'#EFE3C6', h:.2,  era:'cre'}
  },

  jeep: {dn:'DN-11', img:'img/jeep-guide.webp'},

  /* The trip, long ago to today. tint is used until the place picture arrives. */
  stops: [
    {id:'tri', name:'Triassic',   game:'tracks', dn:'DN-17', img:'img/era-triassic.webp',   tint:'#EAD7C3'},
    {id:'jur', name:'Jurassic',   game:'size',   dn:'DN-18', img:'img/era-jurassic.webp',   tint:'#D3E0CC'},
    {id:'cre', name:'Cretaceous', game:'nest',   dn:'DN-19', img:'img/era-cretaceous.webp', tint:'#E3DCC9'},
    {id:'ice', name:'Ice Age',    game:'snow',   dn:'DN-20', img:'img/era-ice.webp',        tint:'#DCE6EC'},
    {id:'now', name:'Today',      game:'dig',    dn:'DN-21', img:'img/dig-site.webp',       tint:'#E6E0EC'}
  ],
  museum: {dn:'DN-22', img:'img/museum.webp', tint:'#ECE6F0'},

  /* Footprints: whose feet made these tracks? The answer rotates; missed ones come back first.
     Breeze is always one of the choices once he knows that flying animals leave no tracks. */
  tracks: [
    {answer:'dart',   choices:['dart','sunny','breeze']},
    {answer:'sunny',  choices:['dart','sunny','breeze']},
    {answer:'tumble', choices:['tumble','clover','breeze']},
    {answer:'clover', choices:['tumble','clover','plum']},
    {answer:'plum',   choices:['plum','sunny','pebble']}
  ],

  /* Small to big: three at a time. Sets get closer in size as he masters them. */
  sizes: [
    ['bean','fern','sunny'],
    ['dart','tumble','sunny'],
    ['bean','pebble','tumble'],
    ['pebble','fern','sunny'],
    ['dart','clover','tumble']
  ],

  /* The nest: how many eggs. Starts at 2 and grows to 5 as he counts right on different days. */
  nest: {min:2, max:5},

  /* Fossils: dug up one a day, then put on the right stand in the museum. */
  fossils: [
    {id:'footprint', name:'footprint', dn:'DN-13', img:'img/fossil-footprint.webp', stand:'plum',   why:'fossil_footprint_why'},
    {id:'tooth',     name:'big tooth', dn:'DN-16', img:'img/fossil-tooth.webp',     stand:'tumble', why:'fossil_tooth_why'},
    {id:'eggs',      name:'eggs',      dn:'DN-15', img:'img/fossil-eggs.webp',      stand:'bean',   why:'fossil_eggs_why'},
    {id:'skeleton',  name:'skeleton',  dn:'DN-12', img:'img/fossil-skeleton.webp',  stand:'dart',   why:'fossil_skeleton_why'},
    {id:'ammonite',  name:'shell',     dn:'DN-14', img:'img/fossil-ammonite.webp',  stand:'sea',    why:'fossil_ammonite_why'}
  ],
  stands: ['tumble','plum','bean','dart','sea']
};
