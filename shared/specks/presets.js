/* Specks presets: the content, kept apart from the code. Load after v1/specks.js. PLAYBOOK.md explains every setting.
   Colors come from the Lab Design Sheet (design/tokens.json) except #FFE9B8, the pale heart of a flame, which is Orbit Lab's starlight.
   Scene: 2 tall, 0,0 in the middle. Sizes are in pixels on a picture 560 tall. Times are in seconds. */
Specks.presets.fire = {
  name: 'Fire', ground: '#14222B', // the darkest ground it was made for
  layers: [
    { count: 1100, life: [.7, 1.6], from: [0, -.72, .34, .07], bell: true, go: [0, 1.3, .07, .3], peak: .75, pinch: .7, sway: [.08, .7], swayGrows: true,
      size: [84, 12], variety: .35, fade: [.25, .75], colors: ['#F4A259', '#F4A259', '#D9925F', '#8A4B2E'], glow: .05, light: .75 },
    { count: 260, life: [.5, 1], from: [0, -.72, .2, .05], bell: true, go: [0, .6, .03, .1], peak: .7, pinch: .6, sway: [.03, .9], swayGrows: true,
      size: [70, 16], fade: [.25, .7], colors: ['#FFE9B8', '#FFE9B8', '#F4A259'], glow: .032, light: .8 },
    { count: 36, life: [1.2, 2.6], from: [0, -.7, .3, .05], go: [0, 1.6, .25, .3], sway: [.06, .7], swayGrows: true,
      size: [5, 2], fade: [.05, .5], colors: ['#FFE9B8', '#F4A259'], glow: .9, light: .5 }
  ]
};
Specks.presets.snow = {
  name: 'Snow', ground: '#14222B',
  layers: [
    { count: 420, life: [11, 18], from: [0, 1.05, 1.08, 0], wide: true, go: [.1, -2.1, .12, 0], sway: [.035, .16],
      size: [5, 5], variety: .4, fade: [0, .03], colors: ['#A9B5B0', '#ECE7DC'], each: true, glow: .6, soft: .7 },
    { count: 90, life: [7, 10], from: [0, 1.05, 1.08, 0], wide: true, go: [.15, -2.1, .15, 0], sway: [.05, .2],
      size: [10, 10], variety: .3, fade: [0, .03], colors: ['#F6F7F3'], glow: .9, soft: .6 }
  ]
};
Specks.presets.dust = {
  name: 'Dust', ground: '#14222B',
  layers: [
    { count: 260, life: [7, 15], from: [0, 0, 1, 1], wide: true, go: [.05, .05, .18, .14], sway: [.03, .08],
      size: [7, 7], variety: .6, fade: [.3, .35], colors: ['#D9C58A', '#ECE7DC'], each: true, glow: .75, twinkle: .5 }
  ]
};
