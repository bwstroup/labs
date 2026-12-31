// Time Lab v3 crew: the hand-drawn Old Tula, Dash, Saguaro Sam and Pip, kept here on 2026-12-27.
// Replaced in v4 by the soft 3D pictures in ../art/. Nothing loads this file.

// Portal Mesa cast, redrawn Nov 7, 2026 (batch 4.1). Hand-built SVG portraits, viewBox 0 0 240 240.
// Rules: skeleton first (see each SKELETON comment); fills carry a same-color stroke (no halo);
// ink lines only on silhouettes, overlaps and features; soft shading is blurred; moods are small overlays.
const INK = '#3A2433';
function fx(id){ // soft shading blur + portal glow
  return `<defs><filter id="${id}b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
  <radialGradient id="${id}g" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#3DF29A" stop-opacity=".95"/><stop offset=".55" stop-color="#3DF29A" stop-opacity=".35"/><stop offset="1" stop-color="#3DF29A" stop-opacity="0"/></radialGradient></defs>`;
}
const F=(d,c)=>`<path d="${d}" fill="${c}" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`;
const L=(d,w=2.4,c=INK)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const S=(d,c,o,id)=>`<path d="${d}" fill="${c}" opacity="${o}" filter="url(#${id}b)"/>`;
const SPARK=(x,y)=>`<path d="M${x},${y-6} L${x+1.6},${y-1.6} L${x+6},${y} L${x+1.6},${y+1.6} L${x},${y+6} L${x-1.6},${y+1.6} L${x-6},${y} L${x-1.6},${y-1.6}Z" fill="#F2C14E" stroke="#3A2433" stroke-width=".8"/>`;
const C=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const ORBS=(x,y,id)=>[[0,0,4.5],[9,-13,3.4],[3,-25,2.4]].map(([dx,dy,r])=>`<circle cx="${x+dx}" cy="${y+dy}" r="${r*2.2}" fill="url(#${id}g)"/><circle cx="${x+dx}" cy="${y+dy}" r="${r}" fill="#3DF29A" stroke="#1F6B42" stroke-width=".8"/>`).join('');
const PUP=(m,inner)=>`<g data-p${m==='think'?' transform="translate(0.6 -1.6)"':''}>${inner}</g>`;


function tula(m){ const id='tu';
  /* SKELETON (desert tortoise, 3/4 side view, facing right). Drawn 9 units right of the frame, shifted back by the outer group.
     ground y=206. shell: rim from (28,161) back, sagging to y 168 over the middle, up to the front (188,151); crown y 76 at x 106
     plates: rounded hexagons with dark seams between: vertebral row y 92 (3), costal row y 122 (4), marginal row y 152 (7);
       muted brown with tan centers and one growth ring
     legs hang from UNDER the rim: near front slants forward from (148..184,150) to the foot (164..194,204), flattened, big scales
       near back: elephant column from (46..82,150) to a round foot (38..78,204); far legs darker, thin outline
     nails: blunt, along the bottom front edge of each foot
     neck leaves the shell under the front rim and rises to the head; its front edge ends at the rim (190,152)
     head group scaled 1.22 about the neck root (184,152); head (unscaled): H=40 (93..133), snout tip (233,112)
     eye (211,108) r 4.6, heavy upper lid; spectacles: lens r 10.5, bridge stub on the top of the snout, temple arm into the skin
     tail: short stubby cone under the rear rim (26,166) */
  const skin='#A88A55', skinD='#7C6436', skinL='#C9AE7A', seam='#4A2A16', plate='#8A5530', ring='#6E4024', ar='#D3A86A';
  let s=fx(id)+'<g transform="translate(-9 0)">';
  s+=`<ellipse cx="112" cy="207" rx="96" ry="7" fill="#3A1F5C" opacity=".18"/>`;
  s+=F('M40,158 C34,160 28,163 25,168 C30,169 36,167 42,164 Z',skin)+L('M40,158 C34,160 28,163 25,168 C30,169 36,167 42,164');
  s+=F('M34,162 C60,178 160,178 188,152 Z','#5A4630'); // plastron edge in shadow
  const farF='M126,154 C126,170 130,186 132,200 C140,203 152,203 158,199 C154,186 152,168 152,154 Z', farB='M74,156 C72,172 72,188 70,200 C78,203 90,203 96,199 C96,186 98,170 98,156 Z';
  s+=F(farF,skinD)+F(farB,skinD)+L(farF.replace(' Z',''),1.6)+L(farB.replace(' Z',''),1.6);
  const back='M46,152 C42,170 40,188 38,200 C46,207 66,208 78,203 C78,190 80,170 82,152 Z';
  s+=F(back,skin)+`<clipPath id="${id}k"><path d="${back}"/></clipPath><g clip-path="url(#${id}k)">`+S('M30,150 L52,150 L48,212 L30,212 Z',skinD,.45,id)+`</g>`;
  for(const [x,y] of [[58,172],[70,168],[64,184],[52,190],[72,186]]) s+=L(`M${x-4},${y} C${x-2},${y-3} ${x+2},${y-3} ${x+4},${y}`,1.3,skinD);
  s+=L('M46,154 C42,170 40,188 38,200 C46,207 66,208 78,203 C78,190 80,170 82,154');
  for(const x of [64,70,76]) s+=`<ellipse cx="${x}" cy="205.6" rx="2.8" ry="2.1" fill="#E9D8B4" stroke="${INK}" stroke-width=".9"/>`;
  // neck + head (scaled group); the front edge of the neck ends at the rim
  const head='M174,160 C176,140 182,124 188,112 C188,100 198,93 210,93 C223,93 231,101 233,111 C234,118 231,124 224,127 C216,131 206,133 200,131 C196,138 194,146 190,152 Z';
  const HG='<g transform="translate(184 152) scale(1.22) translate(-184 -152)">';
  s+=HG+F(head,skin)+`<clipPath id="${id}h"><path d="${head}"/></clipPath><g clip-path="url(#${id}h)">`
    +S('M168,162 C172,140 180,126 186,116 L196,128 C193,138 190,148 186,156 Z',skinD,.45,id)+S('M196,98 C204,95 216,95 224,100 C214,102 204,104 196,106 Z',skinL,.6,id)+`</g>`;
  s+=L('M190,152 C194,146 196,138 200,131 C206,133 216,131 224,127 C231,124 234,118 233,111 C231,101 223,93 210,93 C198,93 188,100 188,112 C182,124 176,140 174,156');
  s+=L('M186,132 C190,129 194,129 197,132',1.4,skinD)+L('M183,142 C187,139 191,139 195,142',1.4,skinD)+'</g>';
  // near front leg: slants forward, flattened, big scales (in front of the neck root)
  const front='M148,150 C150,164 156,178 162,192 C162,200 170,206 190,205 C196,202 196,194 190,190 C186,176 184,162 184,150 Z';
  s+=F(front,skin)+`<clipPath id="${id}f"><path d="${front}"/></clipPath><g clip-path="url(#${id}f)">`+S('M140,148 L160,148 L170,212 L150,212 Z',skinD,.45,id)+`</g>`;
  for(const [x,y] of [[164,164],[176,162],[170,176],[182,174],[170,190],[182,190]]) s+=L(`M${x-5},${y} C${x-2},${y-4} ${x+2},${y-4} ${x+5},${y}`,1.4,skinD);
  s+=L('M148,152 C150,164 156,178 162,192 C162,200 170,206 190,205 C196,202 196,194 190,190 C186,176 184,162 184,152');
  for(const x of [182,188,194]) s+=`<ellipse cx="${x}" cy="205" rx="2.8" ry="2.1" fill="#E9D8B4" stroke="${INK}" stroke-width=".9"/>`;
  // shell
  const dome='M28,161 C28,114 62,76 106,76 C150,76 186,106 190,148 C190,150 190,151 188,151 C150,164 80,172 28,161 Z';
  s+=F(dome,seam);
  s+=`<clipPath id="${id}c"><path d="${dome}"/></clipPath><g clip-path="url(#${id}c)">`;
  const hx=(x,y,rx,ry,k=1)=>{ let p=''; for(let i=0;i<6;i++){ const a=Math.PI/3*i+Math.PI/6; p+=(i?'L':'M')+(x+Math.cos(a)*rx*k).toFixed(1)+','+(y+Math.sin(a)*ry*k).toFixed(1); } return p+'Z'; };
  const plates=[[70,96,21,17],[108,90,21,16],[146,98,21,17],[38,126,20,17],[78,126,21,18],[120,124,21,18],[160,126,20,17],
    [30,154,11,9],[54,156,11,9],[78,157,11,9],[102,157,11,9],[126,156,11,9],[150,152,11,9],[172,148,11,9],[192,144,10,9]];
  for(const [x,y,rx,ry] of plates){ const big=rx>12;
    s+=`<path d="${hx(x,y,rx,ry)}" fill="${plate}" stroke="${plate}" stroke-width="3" stroke-linejoin="round"/>`;
    if(big) s+=`<path d="${hx(x,y,rx,ry,.62)}" fill="none" stroke="${ring}" stroke-width="1.2" stroke-linejoin="round"/><path d="${hx(x,y,rx,ry,.32)}" fill="${ar}" stroke="${ar}" stroke-width="2" stroke-linejoin="round"/>`; }
  s+=S('M28,163 C28,126 44,98 66,84 C56,112 56,140 64,168 Z','#2A1608',.45,id)+S('M116,80 C144,82 164,94 176,110 C160,100 140,94 118,92 Z','#E8B07A',.4,id);
  s+=`</g>`;
  s+=L('M28,161 C28,114 62,76 106,76 C150,76 186,106 190,148 C190,150 190,151 188,151')+L('M28,161 C80,172 150,164 188,151',2.2);
  // face (same transform as the head)
  s+=HG+C(229,106,1.5,INK);
  s+=PUP(m,`${C(211,108,4.6,INK)}${C(212.6,106.4,1.4,'#FFF4E0')}`);
  s+=F('M204,104 C207,99 216,99 219,104 C214,102 209,102 204,104 Z',skinD)+L('M204,104 C208,100 215,100 219,104',1.6);
  s+=`<circle cx="211" cy="108" r="10.5" fill="none" stroke="#6B3FA0" stroke-width="2.2"/>`+L('M200.6,107.5 L197,112',2,'#6B3FA0')+L('M221.2,105.5 L224.6,104',2,'#6B3FA0');
  s+= m==='happy' ? F('M214,121 C219,129 228,127 231,119 Z','#7A2E3A')+L('M214,121 C219,129 228,127 231,119 Z',1.8)+L('M203,115 C207,117 212,117 215,116',1.3)+`<ellipse cx="220" cy="123" rx="5" ry="2.8" fill="#E8742A" opacity=".45"/>`+SPARK(212,78)+SPARK(224,88)
     : L('M217,121 C222,123 228,122 231,118',2);
  s+='</g>';
  if(m==='think') s+=ORBS(220,82,id);
  return s+'</g>';
}

function dash(m){ const id='da';
  /* SKELETON (greater roadrunner, side view, facing right; slim, body held fairly level)
     ground y=206. body: chest (160,116), back line (116,104), rump (64,134), belly (112,146)
     neck: from shoulders (142..162, 94..116) up to the head; head center (174,72), H=32 (56..88)
     bill: root (186,64..80), tip (228,80), slight hook; eye (177,67) r 4.6
     bare skin: one tapered strip straight back from the eye, blue then orange-red (172 -> 146)
     crest: shaggy, three points, from the crown (166,58) back to (140,32)
     tail: 3 layered feathers fanned from the rump (84,122) to tips (14,80),(22,62),(36,50); olive-brown, white tips
     wing: folded along the body, shoulder (140,106) to tip (82,132)
     legs: feathered thighs on the body end at (110,160) near / (96,158) far; heels (106,182)/(86,180); feet (118,204)/(76,204)
       zygodactyl feet: two toes forward, two back. legs outlined like the rest of the bird
     stopwatch: a cord from both edges of the neck base to a watch hanging on the breast (152,130) */
  const body='#8A5A3B', light='#EFE0C0', dark='#4A3A26', legC='#7C86A0';
  let s=fx(id);
  s+=`<ellipse cx="100" cy="207" rx="64" ry="6" fill="#3A1F5C" opacity=".18"/>`;
  const leg=(hx,hy,kx,ky,fx_,c)=>{ const p=`M${hx},${hy} L${kx},${ky} L${fx_},204`, t=`M${fx_},204 l14,1 M${fx_},204 l11,-6 M${fx_},204 l-11,1 M${fx_},204 l-8,-6`;
    return L(p,8.6,INK)+L(t,5.4,INK)+L(p,6,c)+L(t,3,c)+C(kx,ky,3.6,c); };
  s+=leg(96,138,82,174,76,'#5E667E')+leg(110,138,98,176,118,legC);
  // tail: three fanned feathers, back to front, each with a white tip
  for(const [tx,ty] of [[30,54],[20,66],[14,82]]){ const d=`M88,122 L${tx},${ty}`, dx=(tx-88)*.07, dy=(ty-122)*.07;
    s+=L(d,18.5,INK)+L(d,15,dark)+`<path d="M${tx-dx*1.6},${ty-dy*1.6} L${tx-dx*.2},${ty-dy*.2}" stroke="#FFF4E0" stroke-width="15"/>`+L(`M${(86+tx)/2},${(122+ty)/2} L${tx-dx*1.4},${ty-dy*1.4}`,1.2,'#6E5A44'); }
  // body + neck + head: one silhouette
  const bird='M62,134 C66,118 88,106 116,104 C128,103 136,100 142,94 C148,88 152,80 156,72 C158,62 166,56 176,56 C186,56 192,63 192,72 C192,80 188,86 182,88 C172,94 166,104 162,116 C156,134 140,146 112,146 C88,146 64,144 62,134 Z';
  s+=F(bird,body);
  s+=`<clipPath id="${id}c"><path d="${bird}"/></clipPath><g clip-path="url(#${id}c)">`;
  s+=S('M60,150 C90,140 140,140 170,110 L176,170 L60,170 Z',light,1,id)+F('M86,146 C112,146 150,140 164,112 L176,160 L80,160 Z',light);
  s+=F('M152,96 C160,92 168,92 174,92 C170,102 166,110 163,118 C158,110 154,102 152,96 Z',light);
  for(const [x,y] of [[160,66],[166,62],[155,76],[150,85],[146,95],[154,90]]) s+=L(`M${x},${y} l3,-5`,2,dark);
  s+=S('M60,136 C66,122 82,112 96,110 C90,122 90,134 98,146 Z','#3A2A20',.4,id);
  s+=`</g>`;
  s+=L(bird.replace(' Z',''));
  // feather fringe where the legs leave the belly
  s+=L('M90,146 l3,5 l3,-5 M104,146 l3,5 l3,-5',1.8,'#6E4630');
  // folded wing
  const wing='M140,106 C124,102 100,108 82,128 C80,132 84,135 90,135 C110,134 132,128 144,118 C147,114 145,108 140,106 Z';
  s+=F(wing,'#6E4630');
  for(const [x,y] of [[96,128],[108,123],[120,117],[130,111],[104,131],[118,127]]) s+=L(`M${x},${y} l-10,4`,1.6,'#F4E6C8');
  s+=L(wing,2);
  // crest
  s+=F('M162,60 C156,52 148,46 140,42 C148,42 154,44 158,48 C156,42 152,36 148,32 C158,36 164,42 166,50 C168,44 168,40 166,36 C174,42 176,50 175,58 Z',dark);
  s+=L('M162,60 C156,52 148,46 140,42 C148,42 154,44 158,48 C156,42 152,36 148,32 C158,36 164,42 166,50 C168,44 168,40 166,36 C174,42 176,50 175,58',2);
  // bill
  s+=F('M186,64 C200,66 216,70 228,78 C229,80 227,82 224,81 C210,80 198,80 186,80 Z','#3A2A20');
  s+=L('M186,64 C200,66 216,70 228,78 C229,80 227,82 224,81 C210,80 198,80 186,80')+L('M190,73 C204,74 214,76 222,79',1.2,'#7C86A0');
  // bare skin: one tapered strip straight back from the eye, blue then orange-red
  s+=F('M172,64 C168,64 164,65 162,66 C164,69 168,71 172,71 Z','#5B8BD9')+F('M163,65.6 C161,66 159,67 157.5,68 C159,69.6 161,70 163,69.6 Z','#E0602A');
  s+=PUP(m,`${C(177,67,4.6,INK)}${C(178.4,65.6,1.4,'#FFF4E0')}`);
  s+=L('M170,60 C174,58 180,58 184,61',1.8);
  if(m==='happy'){ s+=F('M187,80 C200,81 212,82 220,83 C212,90 198,90 188,86 Z','#C4511F')+L('M187,80 C200,81 212,82 220,83 C212,90 198,90 188,86',1.6)+L('M172,75 C175,77 179,77 182,75',1.4)+SPARK(196,48)+SPARK(208,60); }
  if(m==='think') s+=ORBS(198,44,id);
  // stopwatch: cord from both edges of the neck base
  s+=L('M144,93 C149,102 151,110 152,117',1.8,'#2E8B57')+L('M168,102 C162,108 156,114 152,117',1.8,'#2E8B57');
  s+=`<rect x="149" y="116" width="6" height="5" rx="1" fill="#C4511F"/>`+C(152,131,11,'#E8742A')+C(152,131,7.8,'#FFF4E0');
  s+=`<circle cx="152" cy="131" r="11" fill="none" stroke="${INK}" stroke-width="2"/>`+L('M152,131 L152,125',1.8)+L('M152,131 L156,133',1.4);
  return s;
}

function sam(m){ const id='sa';
  /* SKELETON (saguaro cactus, front view)
     trunk: x 88..152 (W 64), rounded top y 40, base flares slightly into a sand mound at y 206
     arms are tubes 26 wide drawn along centerlines; the green of each arm runs 12 units into the trunk, so there is no seam:
       left: leaves the trunk at (88,144), out to (72,144), smooth elbow, up to tip (58,80)
       right: higher, leaves at (152,120), out to (170,120), smooth elbow, up to tip (184,62)
     ribs: 7 pleats on the trunk (outer ones curve with the round trunk), 3 along each arm's centerline
     spines: areoles (a dot with 4 short radiating spines) sitting ON the ribs, skipping the face
     face: eyes (106,96),(134,96); mouth y 114; flower crown (102,46),(120,38),(138,46) */
  const g='#2E8B57', gl='#5FB370', gd='#1F6B42';
  const AL='M100,144 L74,144 C62,144 58,136 58,124 L58,80', AR='M140,120 L168,120 C180,120 184,112 184,100 L184,62';
  const ALr='M88,144 L74,144 C62,144 58,136 58,124 L58,80', ARr='M152,120 L168,120 C180,120 184,112 184,100 L184,62';
  const trunk='M84,212 C88,204 88,196 88,186 L88,72 C88,52 102,40 120,40 C138,40 152,52 152,72 L152,186 C152,196 152,204 156,212 Z';
  const tube=(d,w,c,cap='round')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round"/>`;
  let s=fx(id);
  // silhouette ink first (one wider layer), then the green on top, so lines only show on the outside edge
  s+=tube(AL,30.8,INK)+tube(AR,30.8,INK)+`<path d="${trunk}" fill="${INK}" stroke="${INK}" stroke-width="4.8" stroke-linejoin="round"/>`;
  s+=F(trunk,g);
  s+=`<clipPath id="${id}c"><path d="${trunk}"/></clipPath><g clip-path="url(#${id}c)">`+S('M80,214 L80,72 C80,56 92,46 104,44 C98,80 98,170 102,214 Z',gd,.5,id)+`</g>`;
  s+=tube(ALr,26,g,'butt')+tube(ARr,26,g,'butt')+C(58,80,13,g)+C(184,62,13,g);
  s+=`<g opacity=".5" filter="url(#${id}b)">`+tube('M88,152 L74,152 C58,152 51,140 51,124 L51,82',7,gd,'butt')+tube('M152,128 L168,128 C182,128 191,116 191,100 L191,66',6,gd,'butt')+`</g>`;
  s+=tube('M80,137 L74,137 C66,137 64,132 64,124 L64,86',4,gl)+tube('M160,113 L168,113 C175,113 178,108 178,100 L178,68',4,gl);
  // ribs follow each form
  const RIBS=[94,102,111,120,129,138,146];
  for(const x of RIBS) s+=L(`M${x},${46+Math.abs(x-120)*.9} C${x+(x-120)*.05},110 ${x},170 ${x+(x-120)*.08},210`,1.5,gd);
  for(const d of [ALr,ARr]) s+=tube(d,14,gd,'butt')+tube(d,11.2,g,'butt')+tube(d,1.5,gd,'butt');
  // areoles on the ribs, skipping the face
  const ar=(x,y)=>`<path d="M${x},${y} l0,-3.4 M${x},${y} l-3,-1.2 M${x},${y} l3,-1.2 M${x},${y} l-2,2.6 M${x},${y} l2,2.6" stroke="#FFF4E0" stroke-width=".8" stroke-linecap="round" opacity=".9"/><circle cx="${x}" cy="${y}" r="1.2" fill="#E9D8B4"/>`;
  RIBS.forEach((x,i)=>{ if(i%2) return; for(let y=60+(i%4)*6;y<200;y+=22) if(!(x>90&&x<150&&y>76&&y<120)) s+=ar(x+(y>170?(x-120)*.05:0),y); });
  for(let y=88;y<136;y+=22) s+=ar(58,y); for(let y=70;y<112;y+=22) s+=ar(184,y);
  s+=ar(74,144)+ar(166,120);
  // sand mound around the base
  s+=F('M58,218 C76,202 164,202 182,218 Z','#E8C48A')+L('M58,218 C76,202 164,202 182,218',2.2)+L('M84,212 C100,208 120,208 132,210',1.2,'#C9A06A');
  // flower crown
  for(const [x,y] of [[102,46],[120,38],[138,46]]){ for(let k=0;k<6;k++){const a=k*Math.PI/3, px=(x+Math.cos(a)*6).toFixed(1), py=(y+Math.sin(a)*6).toFixed(1); s+=`<ellipse cx="${px}" cy="${py}" rx="5" ry="3.4" transform="rotate(${k*60} ${px} ${py})" fill="#FFF4E0" stroke="#E9D8B4" stroke-width=".8"/>`;} s+=C(x,y,3.6,'#F2C14E'); }
  // face
  s+=PUP(m,`${C(106,96,4.6,INK)}${C(107.4,94.6,1.4,'#FFF4E0')}${C(134,96,4.6,INK)}${C(135.4,94.6,1.4,'#FFF4E0')}`);
  s+=L('M99,86 C103,84 108,84 112,86',1.8)+L('M128,86 C132,84 137,84 141,86',1.8);
  s+=`<ellipse cx="98" cy="108" rx="6" ry="3.5" fill="#FF9E9E" opacity=".75"/><ellipse cx="142" cy="108" rx="6" ry="3.5" fill="#FF9E9E" opacity=".75"/>`;
  s+= m==='happy' ? SPARK(76,40)+SPARK(164,36)+F('M108,110 C112,122 128,122 132,110 Z','#7A2E3A')+L('M108,110 C112,122 128,122 132,110 Z',2)+L('M100,101 C103,103 108,103 111,101',1.3)+L('M129,101 C132,103 137,103 140,101',1.3) : L('M110,113 C115,118 125,118 130,113');
  if(m==='think') s+=ORBS(150,30,id);
  return s;
}

function pip(m){ const id='pi';
  /* SKELETON (kangaroo rat, sitting up on its haunches, front view)
     ground y=210. head group scaled 0.92 about the neck (122,112)
       head (unscaled): center (122,80), W 82, H 62 (50..112); muzzle narrows to the nose (123,103)
       eyes large, set wide: (102,78),(144,78) r 9.5; a white spot above each eye, white cheek patches under them
       ears small ovals, low on the back of the head, tilted out (88,58),(158,58)
     body: pear, shoulders y 110 (x 100..144), widest at the haunches y 170 (x 78..166); the thighs are part of the silhouette,
       shown by a crease line from the side down to each foot, with the white hip stripe on the thigh
     forearms: tiny, from the shoulders (104,118),(140,118) to paws (116,128),(128,128) holding the lantern bail
     lantern: dark frame, glowing glass, flame; hangs 132..160 in front of the belly
     hind feet: long, white on top, pointing forward and out (heels under the thighs (102,200),(142,200), toes (82,214),(162,214))
     tail: longer than the body, from behind the left haunch (84,194) along the ground and up; one shape thickens into the tuft (dark, white tip) */
  const fur='#E39A55', furD='#B4602A', belly='#FFF4E0', tailD='#5A3A2A';
  let s=fx(id);
  s+=`<ellipse cx="122" cy="211" rx="70" ry="6" fill="#3A1F5C" opacity=".2"/>`;
  // tail: pale underside, dark top stripe; the tuft is one shape at the end
  const tl='M88,196 C56,206 28,198 22,172 C19,154 22,136 27,122';
  s+=L(tl,8.5,INK)+L(tl,6,'#F4D9A8')+L('M86,194 C56,202 32,195 26,172 C23,154 25,138 29,124',2.6,tailD);
  const tuft='M24,126 C20,114 20,100 23,88 C25,80 29,74 33,71 C37,79 38,92 36,104 C35,112 33,120 31,127 C29,129 26,129 24,126 Z';
  s+=F(tuft,tailD)+`<clipPath id="${id}t"><path d="${tuft}"/></clipPath><g clip-path="url(#${id}t)">`+F('M10,60 L44,60 L44,84 C34,87 22,87 10,84 Z','#FFF4E0')+`</g>`;
  s+=L('M24,126 C20,114 20,100 23,88 C25,80 29,74 33,71 C37,79 38,92 36,104 C35,112 33,120 31,127',1.8);
  // hind feet: long, white on top, pointing forward and out
  const fL='M104,196 C98,202 92,208 90,215 C96,220 108,219 114,211 C115,204 110,198 104,196 Z', fR='M140,196 C146,202 152,208 154,215 C148,220 136,219 130,211 C129,204 134,198 140,196 Z';
  s+=F(fL,'#FBEBD3')+F(fR,'#FBEBD3')+L(fL.replace(' Z',''))+L(fR.replace(' Z',''));
  s+=L('M96,217 l0,-3 M101,218 l0,-3 M106,217 l0,-3 M148,217 l0,-3 M143,218 l0,-3 M138,217 l0,-3',1,INK);
  // body (thighs are part of this silhouette)
  const body='M122,106 C144,106 158,134 164,160 C170,188 152,204 122,204 C92,204 74,188 80,160 C86,134 100,106 122,106 Z';
  s+=F(body,fur);
  s+=`<clipPath id="${id}c"><path d="${body}"/></clipPath><g clip-path="url(#${id}c)">`;
  s+=F('M122,120 C136,120 142,146 140,172 C138,194 130,204 122,204 C114,204 106,194 104,172 C102,146 108,120 122,120 Z',belly);
  s+=S('M76,160 C82,128 98,110 104,116 C94,146 96,176 106,206 L76,206 Z',furD,.45,id);
  s+=L('M86,186 C88,174 94,166 102,162',2.6,'#FFF4E0')+L('M158,186 C156,174 150,166 142,162',2.6,'#FFF4E0'); // white hip stripes
  s+=`</g>`+L(body.replace(' Z',''));
  s+=L('M85,144 C100,150 110,176 104,200',1.8)+L('M159,144 C144,150 134,176 140,200',1.8); // thigh creases, from the side outline
  // lantern: dark frame, glowing glass, a flame
  s+=`<circle cx="122" cy="146" r="24" fill="url(#${id}g)" opacity=".75"/>`;
  s+=L('M114,134 C114,125 130,125 130,134',1.8,'#3A1F5C');
  s+=F('M111,137 L133,137 L131,159 L113,159 Z','#9EF2C6')+F('M114,139 L118,139 L117,157 L114,157 Z','#E6FFF2');
  s+=`<path d="M122,143 C126,148 126,154 122,155 C118,154 118,148 122,143 Z" fill="#F2C14E" stroke="#E8742A" stroke-width="1"/>`;
  s+=`<rect x="109" y="133" width="26" height="5" rx="2" fill="#3A1F5C"/><rect x="110" y="158" width="24" height="5" rx="2" fill="#3A1F5C"/>`+L('M112,138 L113,158 M132,138 L131,158',1.6,'#3A1F5C');
  // tiny forearms from the shoulders; paws wrap the bail in front of it
  s+=F('M102,114 C106,114 110,120 114,126 L116,131 L110,133 C106,128 102,122 101,118 Z',fur)+F('M142,114 C138,114 134,120 130,126 L128,131 L134,133 C138,128 142,122 143,118 Z',fur);
  s+=L('M101,118 C102,122 106,128 110,133')+L('M143,118 C142,122 138,128 134,133');
  s+=C(116,129,4.2,fur)+C(128,129,4.2,fur)+`<circle cx="116" cy="129" r="4.2" fill="none" stroke="${INK}" stroke-width="1.5"/><circle cx="128" cy="129" r="4.2" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
  s+=L('M113,131 l1.5,-2.6 M117,132 l1,-2.6 M125,132 l1,-2.6 M129,131 l1.5,-2.6',1,INK);
  // head group
  s+='<g transform="translate(122 112) scale(.86) translate(-122 -112)">';
  s+=`<ellipse cx="88" cy="58" rx="9" ry="12" transform="rotate(-35 88 58)" fill="${furD}" stroke="${INK}" stroke-width="2.2"/><ellipse cx="158" cy="58" rx="9" ry="12" transform="rotate(35 158 58)" fill="${furD}" stroke="${INK}" stroke-width="2.2"/>`;
  s+=`<ellipse cx="89" cy="59" rx="4.6" ry="7" transform="rotate(-35 89 59)" fill="#D9A3B8"/><ellipse cx="157" cy="59" rx="4.6" ry="7" transform="rotate(35 157 59)" fill="#D9A3B8"/>`;
  const head='M122,50 C146,50 164,62 164,82 C164,96 154,104 142,108 C136,111 130,112 124,112 C118,112 110,111 104,108 C92,104 82,96 82,82 C82,62 98,50 122,50 Z';
  s+=F(head,fur)+`<clipPath id="${id}h"><path d="${head}"/></clipPath><g clip-path="url(#${id}h)">`+S('M80,84 C80,64 96,52 112,52 C100,62 96,78 100,104 Z',furD,.35,id)
    +F('M86,96 C92,90 100,92 106,96 C102,104 94,106 86,102 Z','#FFF4E0')+F('M160,96 C154,90 146,92 140,96 C144,104 152,106 160,102 Z','#FFF4E0')+`</g>`;
  s+=F('M104,96 C110,108 136,108 142,96 C140,108 132,113 123,113 C114,113 106,108 104,96 Z',belly);
  s+=L(head.replace(' Z',''));
  s+=`<ellipse cx="100" cy="63" rx="4" ry="2.6" fill="#FFF4E0"/><ellipse cx="146" cy="63" rx="4" ry="2.6" fill="#FFF4E0"/>`; // white spots above the eyes
  s+=`<ellipse cx="102" cy="78" rx="12.5" ry="12" fill="#FBE3C2"/><ellipse cx="144" cy="78" rx="12.5" ry="12" fill="#FBE3C2"/>`;
  s+=PUP(m,`${C(102,78,9.5,INK)}${C(144,78,9.5,INK)}${C(105.2,74.4,3,'#FFF4E0')}${C(147.2,74.4,3,'#FFF4E0')}${C(99.5,81.5,1.2,'#FFF4E0')}${C(141.5,81.5,1.2,'#FFF4E0')}`);
  s+=`<path d="M119,100 L127,100 L123,105 Z" fill="#B85C78" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`;
  s+=`<ellipse cx="110" cy="102" rx="5" ry="3.4" fill="#C77A4A" opacity=".35"/><ellipse cx="136" cy="102" rx="5" ry="3.4" fill="#C77A4A" opacity=".35"/>`; // dark whisker patches
  s+=L('M110,100 L82,93 M110,103 L84,104 M110,106 L88,114 M136,100 L164,93 M136,103 L162,104 M136,106 L158,114',1,'#6B4A3A');
  s+= m==='happy' ? F('M116,106 C117,113 129,113 130,106 Z','#7A2E3A')+L('M116,106 C117,113 129,113 130,106 Z',1.5)+`<ellipse cx="94" cy="96" rx="6" ry="3.5" fill="#E8742A" opacity=".5"/><ellipse cx="152" cy="96" rx="6" ry="3.5" fill="#E8742A" opacity=".5"/>`+SPARK(70,40)+SPARK(176,36)
     : L('M118,107 C120,109 126,109 128,107',1.5);
  s+='</g>';
  if(m==='think') s+=ORBS(168,44,id);
  return s;
}

const CAST = {
  tula:{name:'Old Tula', role:'Keeper of the Portal', draw:tula, bio:'A desert tortoise, 80 years old, which is very old for her kind. She has watched the mesa change for a lifetime and knows every clock ever made.'},
  dash:{name:'Dash', role:'Timekeeper of Sundial Plaza', draw:dash, bio:'A roadrunner who can sprint about 30 kilometers an hour. He times everything, including you.'},
  sam:{name:'Saguaro Sam', role:'Keeper of the Oasis', draw:sam, bio:'A saguaro cactus, 150 years old. He grew his first arm when he was about 60. He is never in a hurry.'},
  pip:{name:'Pip', role:'Night guide of the mesa', draw:pip, bio:'A kangaroo rat who comes out at night. Kangaroo rats almost never drink water. Their bodies make water while they digest dry seeds.'},
};
function castSVG(key,mood='rest',size=120){ const c=CAST[key];
  // a soft cream rim keeps the outline readable on the dark night scenes
  return `<svg viewBox="0 0 240 240" width="${size}" height="${size}" role="img" aria-label="${c.name}"><defs><filter id="rim-${key}" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="1.4" result="d"/><feFlood flood-color="#FFF4E0" flood-opacity=".75"/><feComposite in2="d" operator="in" result="r"/><feMerge><feMergeNode in="r"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#rim-${key})">${c.draw(mood)}</g></svg>`; }

// placed the crew in the scenes
function guideAt(key,mood,x,y,s){ return castSVG(key,mood,s).replace('<svg ',`<svg x="${x}" y="${y}" `); }
