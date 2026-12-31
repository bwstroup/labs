/* Earth Lab kid crew (Nov 11, 2026), built on Body Lab's Map Crew code (body-lab/build/cast3.js), same skeleton and moods.
   Changes: new crew, props chart / weather / wrench / sprout, hats captain / goggles / sunhat, braids hairstyle.
   Original header follows.
   Body Lab cast, round 3: the Map Crew (Bryan picked direction A on 2026-11-09).
   Five kid explorers on one shared skeleton so they read as a set. Each runs a zone with a tool of the trade.

   SHARED SKELETON (viewBox 0 0 200 240, ground y=232) — same as the round-2 navigator
   Head unit H = 64 (crown y38 → chin y102), face width W = 60 (rx 30) centred x100.
   Neck base (100,106). Shoulders ON the shirt silhouette (72,116) / (128,116).
   Hips (86,196) / (114,196). Ankles (84,224) / (116,224). Shoes centred under ankles.

   POSE 'hold' (both hands in front at waist, e.g. map, lunchbox, tablet)
     Elbows (61,146) / (139,146) outside the torso; wrists (72,158) / (128,158).
     Sleeves end at the elbow line; forearms run sleeve hem → wrist; hands r 7.5 wrap the prop's side edges,
     drawn AFTER the prop so fingers sit in front of it.
   POSE 'raise' (viewer-left arm hangs, viewer-right hand raised beside the head)
     Left:  shoulder (72,116) → elbow (64,144) → wrist (67,168); hand (67,172) rests beside the hip.
     Right: shoulder (128,116) → elbow (150,140) → wrist (150,112); hand (150,106).
     Upper arm ≈ 30, forearm ≈ 28 (≈ 0.45 H each, chibi proportions to match the 0.93 W shoulder span).
     The raised hand grips a handle; the handle shows above and below the fist.

   One mass per material: shirt + sleeves are drawn as an outline pass then a fill pass, so there is no seam
   where a sleeve meets the torso. Hair is one path. Accessories (cap, headset) are one colour each.
*/
(function (root) {
  const INK = '#22303a';
  const limb = (d, outline, fill, w) =>
    `<path d="${d}" fill="none" stroke="${outline}" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // outline pass then fill pass: overlapping shapes merge into one silhouette
  const merged = (paths, fill, line, w) =>
    paths.map(d => `<path d="${d}" fill="${line}" stroke="${line}" stroke-width="${w * 2}" stroke-linejoin="round"/>`).join('') +
    paths.map(d => `<path d="${d}" fill="${fill}"/>`).join('');
  const sparkle = (x, y, r) =>
    `<path d="M${x} ${y - r * 2} Q${x} ${y} ${x + r * 2} ${y} Q${x} ${y} ${x} ${y + r * 2} Q${x} ${y} ${x - r * 2} ${y} Q${x} ${y} ${x} ${y - r * 2}Z" fill="#f4c430" stroke="${INK}" stroke-width=".8"/>`;
  const orbs = (x, y, s, flip) => {
    const k = flip ? -1 : 1;
    return `<g><circle cx="${x}" cy="${y}" r="${3.4 * s}" fill="#ffe27a" stroke="${INK}" stroke-width="1.3"/>` +
      `<circle cx="${x + k * 7 * s}" cy="${y - 11 * s}" r="${4.8 * s}" fill="#ffe27a" stroke="${INK}" stroke-width="1.3"/>` +
      `<circle cx="${x + k * 17 * s}" cy="${y - 26 * s}" r="${6.6 * s}" fill="#ffe27a" stroke="${INK}" stroke-width="1.4"/></g>`;
  };

  /* ---------- crew ---------- */
  const CREW = {
    amara: {
      name: 'Captain Amara', zone: 'Map Room and Rescue Log', role: 'Skipper of the Skyship. Steers by the world chart.',
      tool: 'World chart', pose: 'hold',
      skin: '#7a4a2c', skinL: '#4a2a16', hair: '#1b1210', hairStyle: 'braids',
      shirt: '#2f5f8f', shirtL: '#1c3a58', bottom: 'pants', bottomCol: '#d9c7a0', bottomL: '#9a8662',
      shoe: '#5b4636', shoeL: '#33261b', prop: 'chart', hat: 'captain', browLift: 0.5,
      sparkles: [[150, 64, 4], [50, 64, 3]], orbs: [148, 50, false],
    },
    tomas: {
      name: 'Tomás', zone: 'Engine Room and Cargo Hold', role: 'Engineer. Keeps the engines running and the trash sorted.',
      tool: 'Wrench', pose: 'raise',
      skin: '#c48a5c', skinL: '#86593a', hair: '#2a1c16', hairStyle: 'short',
      shirt: '#e07a2e', shirtL: '#9a4a12', bottom: 'pants', bottomCol: '#3f5f7a', bottomL: '#23384a', straps: '#3f5f7a',
      shoe: '#5b4636', shoeL: '#33261b', prop: 'wrench', hat: 'goggles',
      sparkles: [[56, 44, 3.6], [170, 134, 3]], orbs: [62, 46, true],
    },
    mei: {
      name: 'Mei', zone: 'Cloud Deck and Weather Bridge', role: 'Weather officer. Reads the sky and the instruments.',
      tool: 'Weather tablet', pose: 'hold',
      skin: '#f0cfae', skinL: '#b9916c', hair: '#1c1416', hairStyle: 'bob',
      shirt: '#f2c14e', shirtL: '#a37a14', bottom: 'skirt', bottomCol: '#2f5f8f', bottomL: '#1c3a58',
      shoe: '#c8323c', shoeL: '#7d1c24', prop: 'weather',
      sparkles: [[150, 64, 3.6], [50, 64, 3]], orbs: [148, 62, false],
    },
    kai: {
      name: 'Kai', zone: 'Sample Winch and Flyover Gallery', role: 'Ground crew. Rides the winch down to the soil and knows the farms.',
      tool: 'Seedling', pose: 'raise', mirror: true,
      skin: '#d9a57b', skinL: '#9a6a45', hair: '#4a2e1c', hairStyle: 'curlsCap',
      shirt: '#5e9c48', shirtL: '#3a6a2a', bottom: 'shorts', bottomCol: '#8a6a3f', bottomL: '#5a4426',
      shoe: '#2f5f8f', shoeL: '#1c3a58', prop: 'sprout', hat: 'sunhat',
      sparkles: [[58, 44, 3.6], [168, 132, 3]], orbs: [62, 46, true],
    },
  };

  /* ---------- parts ---------- */
  function legs(c) {
    let s = '';
    const shoes = `<path d="M70 230 C70 220 96 220 98 228 C98 233 72 234 70 230Z" fill="${c.shoe}" stroke="${c.shoeL}" stroke-width="2.5"/>` +
      `<path d="M130 230 C130 220 104 220 102 228 C102 233 128 234 130 230Z" fill="${c.shoe}" stroke="${c.shoeL}" stroke-width="2.5"/>`;
    if (c.bottom === 'pants') {
      // trousers: one piece from waist to ankle, tapering; shoes sit over the hems
      s += `<path d="M72 164 L128 164 L127 225 L106 225 L100 190 L94 225 L73 225 Z" fill="${c.bottomCol}" stroke="${c.bottomL}" stroke-width="2.5" stroke-linejoin="round"/>`;
      return s + shoes;
    }
    s += limb('M86 192 L84 224', c.skinL, c.skin, 12) + limb('M114 192 L116 224', c.skinL, c.skin, 12);
    s += shoes;
    if (c.bottom === 'shorts') {
      s += `<path d="M72 164 L128 164 L135 198 L104 198 L100 186 L96 198 L65 198 Z" fill="${c.bottomCol}" stroke="${c.bottomL}" stroke-width="2.5" stroke-linejoin="round"/>`;
    } else { // skirt
      s += `<path d="M70 166 L130 166 L140 200 C120 205 80 205 60 200 Z" fill="${c.bottomCol}" stroke="${c.bottomL}" stroke-width="2.5" stroke-linejoin="round"/>`;
      s += `<path d="M86 172 L80 200 M100 172 L100 202 M114 172 L120 200" stroke="${c.bottomL}" stroke-width="1.6" opacity=".6"/>`;
    }
    return s;
  }

  // Each arm: [shoulder, elbow, wrist, control point for the forearm curve]. Sleeves run shoulder → 55% of the upper arm.
  const ARMS = {
    hold:  [[[72, 118], [62, 142], [72, 158], [60, 150]], [[128, 118], [138, 142], [128, 158], [140, 150]]],
    raise: [[[72, 118], [65, 142], [67, 168], [63, 154]], [[128, 118], [148, 138], [150, 112], [154, 130]]],
  };
  // the arm starts 30% down the upper arm so its rounded top stays hidden inside the sleeve
  const armPath = ([sh, el, wr, q]) => {
    const x = sh[0] + (el[0] - sh[0]) * 0.3, y = sh[1] + (el[1] - sh[1]) * 0.3;
    return `M${x.toFixed(1)} ${y.toFixed(1)} L${el[0]} ${el[1]} Q${q[0]} ${q[1]} ${wr[0]} ${wr[1]}`;
  };
  function upperArms(c) {
    return ARMS[c.pose].map(a => limb(armPath(a), c.skinL, c.skin, 10)).join('');
  }
  // sleeve = a tube along the upper arm, wider than the arm, merged with the torso (outline pass, then fill pass)
  function sleeves(c) {
    const W = 18, LW = 2.6;
    return ARMS[c.pose].map(([sh, el]) => {
      const t = 0.55, ex = sh[0] + (el[0] - sh[0]) * t, ey = sh[1] + (el[1] - sh[1]) * t;
      const dx = el[0] - sh[0], dy = el[1] - sh[1], L = Math.hypot(dx, dy), nx = -dy / L * (W / 2), ny = dx / L * (W / 2);
      return { d: `M${sh[0]} ${sh[1]} L${ex.toFixed(1)} ${ey.toFixed(1)}`, hem: `M${(ex + nx).toFixed(1)} ${(ey + ny).toFixed(1)} L${(ex - nx).toFixed(1)} ${(ey - ny).toFixed(1)}`, W, LW };
    });
  }

  function shirt(c) {
    const torso = 'M72 118 C70 110 80 106 90 105 Q100 112 110 105 C120 106 130 110 128 118 L130 170 L70 170 L70 122 Z';
    const sv = sleeves(c);
    let s = '';
    // outline pass
    s += `<path d="${torso}" fill="${c.shirtL}" stroke="${c.shirtL}" stroke-width="2.6" stroke-linejoin="round"/>`;
    sv.forEach(v => { s += `<path d="${v.d}" stroke="${c.shirtL}" stroke-width="${v.W + 2 * v.LW}" stroke-linecap="butt" fill="none"/>`; });
    // fill pass (butt caps leave a clean hem), then the hem lines
    s += `<path d="${torso}" fill="${c.shirt}"/>`;
    sv.forEach(v => { s += `<path d="${v.d}" stroke="${c.shirt}" stroke-width="${v.W}" stroke-linecap="butt" fill="none"/>`; });
    sv.forEach(v => { s += `<path d="${v.hem}" stroke="${c.shirtL}" stroke-width="${v.LW}" stroke-linecap="round"/>`; });
    // round the shoulder over the butt cap's inner end
    s += `<path d="M72 118 C70 110 80 106 90 105 Q100 112 110 105 C120 106 130 110 128 118" fill="${c.shirt}"/>`;
    s += `<path d="M90 105 Q100 112 110 105" fill="none" stroke="${c.shirtL}" stroke-width="2.4"/>`;
    if (c.straps) s += `<path d="M84 107 L80 168" stroke="${c.straps}" stroke-width="6" stroke-linecap="round"/><path d="M116 107 L120 168" stroke="${c.straps}" stroke-width="6" stroke-linecap="round"/>`;
    return s;
  }

  const hand = (c, x, y) => `<ellipse cx="${x}" cy="${y}" rx="7.5" ry="8" fill="${c.skin}" stroke="${c.skinL}" stroke-width="2.4"/>`;
  const grip = (c, x, y, d) => `<path d="M${x + d * 2} ${y - 6} Q${x + d * 8} ${y - 4} ${x + d * 7} ${y + 1}" fill="none" stroke="${c.skinL}" stroke-width="1.8" stroke-linecap="round"/>` +
    `<path d="M${x - d * 6.5} ${y - 2} Q${x - d * 3} ${y - 0.5} ${x - d * 6.5} ${y + 2.5} M${x - d * 6} ${y + 3.5} Q${x - d * 2.5} ${y + 5} ${x - d * 5} ${y + 7}" fill="none" stroke="${c.skinL}" stroke-width="1.5" stroke-linecap="round"/>`;

  function holdArms(c, prop) {
    let s = prop;
    [[69, 160, 1], [131, 160, -1]].forEach(([x, y, d]) => { s += hand(c, x, y) + grip(c, x, y, d); });
    return s;
  }

  function props(c) {
    switch (c.prop) {
      case 'map': return `<path d="M64 150 L136 150 L138 186 L62 186 Z" fill="#fbf3dc" stroke="#9a8a62" stroke-width="2.4" stroke-linejoin="round"/>` +
        `<path d="M88 150 L87.3 186 M112 150 L112.7 186" stroke="#d8c9a0" stroke-width="1.6"/>` +
        `<path d="M70 178 C82 160 92 182 104 166 S124 158 132 170" fill="none" stroke="#c8323c" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M70 182 C84 170 94 186 106 174 S124 168 132 178" fill="none" stroke="#2f6db3" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M104 157 C104 152 109 152 109 156 C109 152 114 152 114 157 C114 161 109 164 109 166 C109 164 104 161 104 157Z" fill="#c8323c" stroke="#7d1c24" stroke-width="1.2"/>`;
      case 'lunchbox': return `<path d="M88 150 C88 140 112 140 112 150" fill="none" stroke="#7d1c24" stroke-width="4" stroke-linecap="round"/>` +
        `<rect x="64" y="148" width="72" height="38" rx="7" fill="#e5576b" stroke="#7d1c24" stroke-width="2.6"/>` +
        `<path d="M64 160 L136 160" stroke="#7d1c24" stroke-width="2"/>` +
        `<rect x="95" y="156" width="10" height="8" rx="2" fill="#f2c14e" stroke="#7d1c24" stroke-width="1.6"/>` +
        `<path d="M100 170 C92 165 88 176 93 181 C96 183 98 182 100 182 C102 182 104 183 107 181 C112 176 108 165 100 170Z" fill="#3f9a52" stroke="#245e31" stroke-width="1.6"/><path d="M100 170 Q101 166 104 165" stroke="#5a4426" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
      case 'tablet': return `<rect x="66" y="144" width="68" height="44" rx="6" fill="#e8edf0" stroke="#5b6b73" stroke-width="2.4"/>` +
        `<rect x="71" y="149" width="58" height="34" rx="3" fill="#cfe9f5"/>` +
        // a side-view brain (two lobes and a brainstem) with a message zipping out along a nerve
        `<path d="M80 168 C76 162 80 154 87 155 C89 150 97 150 99 154 C104 151 110 155 108 161 C112 164 110 171 104 171 L96 171 L95 177 L91 177 L91 171 L86 171 C81 172 78 170 80 168Z" fill="#f2b5c4" stroke="#a3303f" stroke-width="1.8" stroke-linejoin="round"/>` +
        `<path d="M88 160 Q92 164 96 160 M98 158 Q101 163 104 160" fill="none" stroke="#a3303f" stroke-width="1.3" stroke-linecap="round"/>` +
        `<path d="M110 163 L124 163" stroke="#6b4fa0" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="3 3"/><path d="M121 158 L126 163 L121 168" fill="none" stroke="#6b4fa0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
      case 'chart': return `<path d="M64 150 L136 150 L138 186 L62 186 Z" fill="#f6ebd3" stroke="#9a8a62" stroke-width="2.4" stroke-linejoin="round"/>` +
        `<path d="M64 150 L136 150 L138 186 L62 186 Z" fill="#9fcfe0" opacity=".55"/>` +
        `<path d="M72 160 C78 154 90 156 92 162 C94 170 84 172 80 178 C76 180 70 172 72 160Z" fill="#6fae5a" stroke="#3e7a2e" stroke-width="1.3"/>` +
        `<path d="M104 158 C112 154 126 156 128 162 C130 168 120 168 116 174 C112 178 106 172 108 166 C104 164 102 160 104 158Z" fill="#6fae5a" stroke="#3e7a2e" stroke-width="1.3"/>` +
        `<path d="M70 170 C86 162 98 182 118 166 S132 160 134 162" fill="none" stroke="#b4562a" stroke-width="2.4" stroke-dasharray="4 3" stroke-linecap="round"/>` +
        `<path d="M100 150 L99.5 186 M63 168 L137 168" stroke="#9a8a62" stroke-width="1" opacity=".6"/>`;
      case 'weather': return `<rect x="66" y="144" width="68" height="44" rx="6" fill="#e8edf0" stroke="#5b6b73" stroke-width="2.4"/>` +
        `<rect x="71" y="149" width="58" height="34" rx="3" fill="#cfe9f5"/>` +
        `<circle cx="90" cy="162" r="7" fill="#f6c451" stroke="#a37a14" stroke-width="1.4"/>` +
        `<path d="M92 172 C88 172 87 166 92 165 C93 160 100 159 102 163 C106 161 111 164 109 168 C112 169 111 173 108 173 Z" fill="#ffffff" stroke="#5b6b73" stroke-width="1.4" stroke-linejoin="round"/>` +
        `<path d="M96 176 l-2 4 M102 176 l-2 4 M108 176 l-2 4" stroke="#2f6db3" stroke-width="1.8" stroke-linecap="round"/>` +
        `<path d="M114 156 L124 156 M119 156 L119 170 M114 170 L124 170" stroke="#c8323c" stroke-width="2" stroke-linecap="round"/><circle cx="119" cy="167" r="2.6" fill="#c8323c"/>`;
      default: return '';
    }
  }

  function raiseArms(c, mood) {
    let s = '';
    // hanging arm (viewer-left): forearm out of the sleeve; hand beside the hip
    if (c.prop === 'lunchbox') {
      // carried by the handle: the handle runs up into the fist, the box hangs below it
      s += `<path d="M60 194 L60 170 Q60 161 67 161 Q74 161 74 170 L74 194" fill="none" stroke="#7d1c24" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += `<rect x="44" y="190" width="46" height="28" rx="6" fill="#e5576b" stroke="#7d1c24" stroke-width="2.6"/>`;
      s += `<path d="M44 198 L90 198" stroke="#7d1c24" stroke-width="2"/><rect x="62" y="194" width="9" height="7" rx="2" fill="#f2c14e" stroke="#7d1c24" stroke-width="1.4"/>`;
      s += `<path d="M67 205 C61 201 58 209 62 213 C64 215 66 214 67 214 C68 214 70 215 72 213 C76 209 73 201 67 205Z" fill="#3f9a52" stroke="#245e31" stroke-width="1.4"/>`;
      s += hand(c, 67, 174) + `<path d="M61 172 Q67 169 73 172 M61 177 Q67 174 73 177" fill="none" stroke="${c.skinL}" stroke-width="1.5" stroke-linecap="round"/>`;
    } else {
      s += hand(c, 67, 172);
    }
    // raised arm (viewer-right): forearm out of the sleeve up to the wrist
    if (c.prop === 'magnifier') {
      s += `<path d="M150 118 L151 84" stroke="#5a4426" stroke-width="7" stroke-linecap="round"/><path d="M150 118 L151 84" stroke="#8a6a3f" stroke-width="4" stroke-linecap="round"/>`;
      s += `<circle cx="152" cy="70" r="15" fill="#d8f0fa" fill-opacity=".55" stroke="#4a5560" stroke-width="5"/>`;
      s += `<circle cx="152" cy="70" r="15" fill="none" stroke="#c9d2d8" stroke-width="2"/>`;
      s += `<path d="M144 62 Q147 58 152 57" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
      s += hand(c, 150, 106) + `<path d="M144 103 Q150 100 156 103 M144 108 Q150 105 156 108" fill="none" stroke="${c.skinL}" stroke-width="1.6" stroke-linecap="round"/>`;
    } else if (c.prop === 'stethoscope') {
      // tube from the chest junction to the top of the chest piece; the fist wraps the piece's lower half
      s += `<path d="M100 136 C114 150 134 120 140 96 Q143 90 148 91" fill="none" stroke="#2d3540" stroke-width="3.6" stroke-linecap="round"/>`;
      s += `<circle cx="151" cy="99" r="8.5" fill="#c9d2d8" stroke="#4a5560" stroke-width="2.6"/><circle cx="151" cy="99" r="3.8" fill="#8a96a0"/>`;
      s += hand(c, 150, 108) + `<path d="M144 105 Q150 102 156 105 M144 110 Q150 107 156 110" fill="none" stroke="${c.skinL}" stroke-width="1.6" stroke-linecap="round"/>`;
    } else if (c.prop === 'lunchbox') {
      // open hand, waving: palm with a thumb and finger lines
      s += `<path d="M143 112 C140 100 142 92 150 90 C158 92 160 100 157 112 Z" fill="${c.skin}" stroke="${c.skinL}" stroke-width="2.4" stroke-linejoin="round"/>`;
      s += `<path d="M146 98 L146 92 M150 97 L150 90 M154 98 L154 92" stroke="${c.skinL}" stroke-width="1.5" stroke-linecap="round"/>`;
      s += `<ellipse cx="141" cy="106" rx="3.4" ry="5" transform="rotate(-25 141 106)" fill="${c.skin}" stroke="${c.skinL}" stroke-width="2"/>`;
      if (mood === 'happy') s += `<path d="M164 96 Q168 102 164 108 M169 92 Q175 102 169 112" fill="none" stroke="#9db0ab" stroke-width="2" stroke-linecap="round"/>`;
    } else if (c.prop === 'wrench') {
      // open-end wrench held upright: handle runs through the fist, jaw above
      s += `<path d="M150 124 L151 80" stroke="#4a5560" stroke-width="8" stroke-linecap="round"/><path d="M150 124 L151 80" stroke="#c9d2d8" stroke-width="4.4" stroke-linecap="round"/>`;
      s += `<path d="M145.5 58.5 A11 11 0 1 0 156.5 58.5" fill="none" stroke="#4a5560" stroke-width="10" stroke-linecap="round"/><path d="M145.5 58.5 A11 11 0 1 0 156.5 58.5" fill="none" stroke="#c9d2d8" stroke-width="5.6" stroke-linecap="round"/>`;
      s += hand(c, 150, 106) + `<path d="M144 103 Q150 100 156 103 M144 108 Q150 105 156 108" fill="none" stroke="${c.skinL}" stroke-width="1.6" stroke-linecap="round"/>`;
    } else if (c.prop === 'sprout') {
      // a small clay pot with a seedling, held up on the palm
      s += `<path d="M138 96 L162 96 L158 116 L142 116 Z" fill="#c4683e" stroke="#7a3a1e" stroke-width="2.4" stroke-linejoin="round"/><path d="M136 92 L164 92 L164 98 L136 98 Z" fill="#d97a4a" stroke="#7a3a1e" stroke-width="2.4" stroke-linejoin="round"/>`;
      s += `<path d="M150 92 C150 82 150 76 151 70" stroke="#3a6a2a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      s += `<path d="M151 78 C142 76 138 68 140 64 C146 64 152 70 151 78Z M151 72 C158 66 166 66 168 70 C164 76 156 76 151 72Z" fill="#6fae5a" stroke="#3a6a2a" stroke-width="1.8" stroke-linejoin="round"/>`;
      s += hand(c, 150, 120);
    } else {
      s += hand(c, 150, 106);
    }
    return s;
  }

  // worn over the shirt, drawn before the arms
  function neckwear(c) {
    if (c.prop !== 'stethoscope') return '';
    // tubing loops behind the neck, both sides drape over the collar to meet at the chest
    return `<path d="M86 108 C84 124 92 134 100 136 C108 134 116 124 114 108" fill="none" stroke="#2d3540" stroke-width="3.6" stroke-linecap="round"/>` +
      `<circle cx="86" cy="108" r="2.6" fill="#c9d2d8" stroke="#4a5560" stroke-width="1.2"/><circle cx="114" cy="108" r="2.6" fill="#c9d2d8" stroke="#4a5560" stroke-width="1.2"/>` +
      `<circle cx="100" cy="136" r="2.4" fill="#4a5560"/>`;
  }

  // hair that sits behind the head
  function hairBack(c) {
    switch (c.hairStyle) {
      case 'ponytail': return `<path d="M120 50 C142 46 152 66 146 90 C142 104 132 110 128 104 C138 92 138 70 122 62 Z" fill="${c.hair}" stroke="${c.hair}" stroke-width="1.6" stroke-linejoin="round"/>`;
      case 'bob': return `<path d="M66 72 C64 44 84 34 100 34 C116 34 136 44 134 72 L136 98 C130 104 122 100 120 96 L80 96 C78 100 70 104 64 98 Z" fill="${c.hair}" stroke="${c.hair}" stroke-width="1.6" stroke-linejoin="round"/>`;
      case 'puffs': return `<circle cx="74" cy="42" r="17" fill="${c.hair}"/><circle cx="126" cy="42" r="17" fill="${c.hair}"/>` +
        `<path d="M62 38 Q66 30 72 32 M128 30 Q136 30 138 38" stroke="#3a2a26" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      case 'braids': return `<path d="M72 66 C64 86 66 106 70 126" fill="none" stroke="${c.hair}" stroke-width="11" stroke-linecap="round"/><path d="M128 66 C136 86 134 106 130 126" fill="none" stroke="${c.hair}" stroke-width="11" stroke-linecap="round"/>` +
        `<circle cx="70" cy="130" r="5" fill="#f2c14e" stroke="#a37a14" stroke-width="1.4"/><circle cx="130" cy="130" r="5" fill="#f2c14e" stroke="#a37a14" stroke-width="1.4"/>`;
      default: return '';
    }
  }

  // hair that frames the face (one mass), drawn over the head
  function hairFront(c) {
    switch (c.hairStyle) {
      case 'curlsCap': return `<path d="M70 70 C64 60 68 50 74 48 L126 48 C132 50 136 60 130 70 C128 64 126 62 122 62 C118 60 112 64 106 60 C100 64 94 60 88 62 C82 60 76 62 70 70Z" fill="${c.hair}" stroke="${c.hair}" stroke-width="1.6" stroke-linejoin="round"/>`;
      case 'ponytail': return `<path d="M70 70 C66 46 84 38 100 38 C118 38 134 46 130 70 C126 58 118 52 108 52 C98 52 90 56 82 56 C76 58 72 62 70 70Z" fill="${c.hair}" stroke="${c.hair}" stroke-width="1.6" stroke-linejoin="round"/>` +
        `<path d="M118 48 C124 46 128 50 126 54" fill="none" stroke="#e5576b" stroke-width="4" stroke-linecap="round"/>`;
      case 'short': return `<path d="M70 68 C66 46 84 38 100 38 C118 38 134 46 130 68 C126 60 122 56 116 56 C112 52 106 56 100 52 C94 56 88 52 84 56 C78 56 72 60 70 68Z" fill="${c.hair}" stroke="${c.hair}" stroke-width="1.6" stroke-linejoin="round"/>` +
        `<path d="M96 40 Q100 32 106 36" fill="none" stroke="${c.hair}" stroke-width="4" stroke-linecap="round"/>`;
      case 'bob': return `<path d="M70 72 C68 50 84 40 100 40 C116 40 132 50 130 72 C128 66 126 62 124 60 L76 60 C74 62 72 66 70 72Z" fill="${c.hair}" stroke="${c.hair}" stroke-width="1.6" stroke-linejoin="round"/>` +
        `<path d="M76 60 C84 66 92 66 100 60 C108 66 116 66 124 60" fill="${c.hair}" stroke="${c.hair}" stroke-width="1.6"/>` +
        `<rect x="114" y="50" width="12" height="5" rx="2.5" transform="rotate(-20 120 52)" fill="#f2c14e" stroke="#a37a14" stroke-width="1.2"/>`;
      case 'puffs': return `<path d="M70 70 C66 50 82 40 100 40 C118 40 134 50 130 70 C126 62 120 56 110 56 L90 56 C80 56 74 62 70 70Z" fill="${c.hair}" stroke="${c.hair}" stroke-width="1.6" stroke-linejoin="round"/>` ;
      case 'braids': return `<path d="M70 72 C66 48 84 40 100 40 C116 40 134 48 130 72 C126 60 116 54 100 56 C86 54 74 60 70 72Z" fill="${c.hair}" stroke="${c.hair}" stroke-width="1.6" stroke-linejoin="round"/><path d="M100 41 L100 56" stroke="#3a2a26" stroke-width="1.6"/>`;
      default: return '';
    }
  }

  function hat(c) {
    if (c.hat === 'cap') return `<path d="M70 54 C70 30 130 30 130 54 L130 58 L70 58 Z" fill="#1f7a5a" stroke="#14513b" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<path d="M66 58 C76 52 124 52 134 58 C138 62 132 66 126 64 C112 60 88 60 74 64 C68 66 62 62 66 58Z" fill="#1f7a5a" stroke="#14513b" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<circle cx="100" cy="44" r="7" fill="#fbf3dc" stroke="#14513b" stroke-width="1.6"/><path d="M100 38.5 L102.2 44 L100 49.5 L97.8 44 Z" fill="#c8323c"/><path d="M100 44 L102.2 44 L100 49.5 L97.8 44 Z" fill="#5b6b73"/>`;
    if (c.hat === 'headset') return `<path d="M68 76 C66 40 134 40 132 76" fill="none" stroke="#22303a" stroke-width="6" stroke-linecap="round"/>` +
      `<path d="M68 76 C66 40 134 40 132 76" fill="none" stroke="#5b6b73" stroke-width="2.6" stroke-linecap="round"/>` +
      `<rect x="61" y="66" width="13" height="20" rx="6" fill="#2a8f9a" stroke="#175a61" stroke-width="2.4"/>` +
      `<rect x="126" y="66" width="13" height="20" rx="6" fill="#2a8f9a" stroke="#175a61" stroke-width="2.4"/>` +
      `<path d="M68 84 C68 96 76 100 84 98" fill="none" stroke="#22303a" stroke-width="2.6" stroke-linecap="round"/><circle cx="86" cy="97.6" r="3.4" fill="#2a8f9a" stroke="#175a61" stroke-width="1.4"/>`;
    if (c.hat === 'captain') return `<path d="M68 56 C66 36 134 36 132 56 L130 60 L70 60 Z" fill="#ffffff" stroke="#5b6b73" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M70 52 L130 52 L130 60 L70 60 Z" fill="#1c3a58" stroke="#1c3a58" stroke-width="1.6"/>` +
      `<path d="M70 60 C80 56 120 56 130 60 C134 64 128 68 122 66 C110 63 90 63 78 66 C72 68 66 64 70 60Z" fill="#1c3a58" stroke="#0f2236" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M94 46 L100 42 L106 46 L104 52 L96 52 Z" fill="#f2c14e" stroke="#a37a14" stroke-width="1.4" stroke-linejoin="round"/>`;
    if (c.hat === 'goggles') return `<path d="M70 56 C80 50 120 50 130 56" fill="none" stroke="#3a2a26" stroke-width="5" stroke-linecap="round"/>` +
      `<circle cx="88" cy="52" r="8.5" fill="#9fcfe0" stroke="#5b4636" stroke-width="3"/><circle cx="112" cy="52" r="8.5" fill="#9fcfe0" stroke="#5b4636" stroke-width="3"/>` +
      `<path d="M85 48 Q88 46 91 48 M109 48 Q112 46 115 48" stroke="#ffffff" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    if (c.hat === 'sunhat') return `<path d="M56 60 C70 52 130 52 144 60 C146 66 132 66 126 64 C112 60 88 60 74 64 C68 66 54 66 56 60Z" fill="#e8c27a" stroke="#9a7a3a" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M68 59 C66 30 134 30 132 59 Z" fill="#e8c27a" stroke="#9a7a3a" stroke-width="2.4" stroke-linejoin="round"/><path d="M69 53 L131 53" stroke="#5e9c48" stroke-width="5"/>`;
    return '';
  }

  function face(c, mood) {
    let s = '';
    const left = c.orbs[2];
    const dy = mood === 'think' ? -2.6 : 0, dx = mood === 'think' ? (left ? -2.4 : 2.4) : 0;
    const k = c.browLift == null ? 1 : c.browLift;   // cap brims sit low, so lift less
    const up = v => (64 - (64 - v) * k).toFixed(1);
    const brows = mood !== 'think' ? 'M82 64 Q88 60 94 63 M106 63 Q112 60 118 64'
      : left ? `M81 ${up(61)} Q87 ${up(55)} 94 ${up(60)} M106 64 Q112 62 118 64` : `M82 64 Q88 62 94 64 M106 ${up(60)} Q113 ${up(55)} 119 ${up(61)}`;
    if (!c.noBrows) s += `<path d="${brows}" fill="none" stroke="${c.hair}" stroke-width="2.8" stroke-linecap="round"/>`;
    if (mood === 'happy') {
      s += `<path d="M82 76 Q88 69 94 76 M106 76 Q112 69 118 76" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
      s += `<path d="M88 88 Q100 102 112 88 Z" fill="#7a2e3a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M94 94 Q100 99 106 94" fill="#e27d8a"/>`;
      c.sparkles.forEach(([x, y, r]) => { s += sparkle(x, y, r); });
    } else {
      [88, 112].forEach(x => {
        s += `<ellipse cx="${x + dx}" cy="${75 + dy}" rx="4.6" ry="5.6" fill="${INK}"/><circle cx="${x + dx + 1.6}" cy="${73 + dy}" r="1.6" fill="#fff"/>`;
      });
      s += mood === 'think'
        ? (c.orbs[2] ? `<path d="M93 89 Q100 93 107 92" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`
                     : `<path d="M93 92 Q100 93 107 89" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`) + orbs(c.orbs[0], c.orbs[1], 1, c.orbs[2])
        : `<path d="M91 89 Q100 96 109 89" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    s += `<path d="M98 82 Q100 84.5 102 82" fill="none" stroke="${c.skinL}" stroke-width="2" stroke-linecap="round"/>`;
    s += `<ellipse cx="80" cy="85" rx="6" ry="3.6" fill="#e0765f" opacity=".45"/><ellipse cx="120" cy="85" rx="6" ry="3.6" fill="#e0765f" opacity=".45"/>`;
    if (c.freckles) [[91, 81], [94, 83.5], [90, 85], [109, 81], [106, 83.5], [110, 85]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="1" fill="#b5653a" opacity=".75"/>`; });
    return s;
  }

  function kid(id, mood) {
    const c = CREW[id];
    let s = '';
    s += hairBack(c);
    s += legs(c);
    // neck
    s += `<path d="M92 96 L108 96 L109 112 L91 112 Z" fill="${c.skin}" stroke="${c.skin}" stroke-width="1.6"/>`;
    s += `<path d="M92 104 Q100 110 108 104 L108 112 L92 112Z" fill="#000" opacity=".15"/>`;
    s += upperArms(c);
    s += shirt(c);
    s += neckwear(c);
    s += c.pose === 'hold' ? holdArms(c, props(c)) : raiseArms(c, mood);
    // ears, head, hair, hat, face
    if (c.hat !== 'headset') s += `<ellipse cx="70" cy="76" rx="6.5" ry="8" fill="${c.skin}" stroke="${c.skinL}" stroke-width="2.4"/><ellipse cx="130" cy="76" rx="6.5" ry="8" fill="${c.skin}" stroke="${c.skinL}" stroke-width="2.4"/>`;
    s += `<ellipse cx="100" cy="72" rx="30" ry="31" fill="${c.skin}" stroke="${c.skinL}" stroke-width="2.6"/>`;
    s += hairFront(c);
    s += hat(c);
    s += face(c, mood);
    return c.mirror ? `<g transform="translate(200 0) scale(-1 1)">${s}</g>` : s;
  }

  const svgWrap = (vb, inner, label, w) => `<svg viewBox="${vb}" width="${w}" role="img" aria-label="${label.replace(/&/g, "&amp;")}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
  root.EarthCrew = {
    ids: Object.keys(CREW),
    CREW,
    svg: (id, m, w) => svgWrap('0 0 200 240', kid(id, m || 'rest'), CREW[id].name + ', ' + CREW[id].zone + ' guide', w || 180),
  };
})(typeof window !== 'undefined' ? window : globalThis);
