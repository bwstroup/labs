/* Pattern Lab host: Dr. Phyllis Taxis, field naturalist. Drawn in code, a bust portrait in the field-sketch style.
   hostSVG(mood): mood 'rest' | 'happy' | 'think'. Returns an SVG string (viewBox 240 x 280).
   Skeleton (viewBox units), written before any shape:
     head unit H = 96 (crown y 64 to chin y 160); face width W = 78; face centre x 120, eye line y 112.
     neck base (120, 176); shoulder joints (34, 214) and (206, 214): 172 apart = 2.2 W, sitting on the jacket silhouette.
     bust portrait: arms leave the frame below the shoulders, elbows are outside the picture.
     hat: brim centred (120, 74), 150 wide; crown sits on the skull from y 34 to y 76.
   Fills carry a stroke in their own colour; ink lines only on the silhouette, where forms overlap, and on the face. */
(function(root){
  const SKIN='#E8C4A0',SKIN_D='#C99873',HAIR='#5A3A28',HAT='#C8B27A',HAT_D='#A08A55',BAND='#2F5D4B',JACKET='#5E7A69',JACKET_D='#46604F',
    SHIRT='#F1ECDD',SCARF='#A8704F',SCARF_D='#8A4B2E',INK='#1D2924',GLASS='#3A3027';
  const f=(d,c)=>`<path d="${d}" fill="${c}" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`;
  const ln=(d,w,c=INK)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const soft=(d,c,o)=>`<path d="${d}" fill="${c}" opacity="${o}" filter="url(#plb)"/>`;
  function hostSVG(mood){
    mood=mood||'rest';
    const up=mood==='think'?-1.6:0, side=mood==='think'?1.2:0;
    let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 280" role="img" aria-label="Dr. Phyllis Taxis, field naturalist"><defs><filter id="plb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter></defs>`;
    /* back: hair mass behind the head (one path: back hair, bun under the hat, both sides down to the jaw) */
    s+=f('M78 92 C74 120 78 150 92 160 L100 150 C92 132 90 110 92 92 Z M162 92 C166 120 162 150 148 160 L140 150 C148 132 150 110 148 92 Z',HAIR);
    s+=f('M80 96 C80 70 98 58 120 58 C142 58 160 70 160 96 L150 96 C146 82 134 76 120 76 C106 76 94 82 90 96 Z',HAIR);
    /* jacket: one piece from shoulder to shoulder, open at the front */
    s+=f('M8 280 C10 236 22 214 46 204 C64 196 84 188 102 180 L138 180 C156 188 176 196 194 204 C218 214 230 236 232 280 Z',JACKET);
    /* shirt in the opening of the jacket */
    s+=f('M100 182 L140 182 L150 280 L90 280 Z',SHIRT);
    /* neck: goes into the collar, shaded under the chin */
    s+=f('M104 148 L136 148 L138 186 L102 186 Z',SKIN);
    s+=soft('M104 152 C112 164 128 164 136 152 L136 170 L104 170 Z',SKIN_D,.45);
    /* jacket lapels overlap the shirt */
    s+=f('M100 182 L118 236 L96 280 L84 280 L86 208 Z',JACKET);
    s+=f('M140 182 L122 236 L144 280 L156 280 L154 208 Z',JACKET);
    s+=ln('M100 182 L118 236 L100 280',2.2)+ln('M140 182 L122 236 L140 280',2.2);
    /* scarf: one loop round the neck in front of the collar, a tail falling over the shirt */
    s+=f('M98 172 C110 186 130 186 142 172 L148 184 C134 200 106 200 92 184 Z',SCARF);
    s+=f('M106 192 C104 210 102 228 100 246 L114 248 C116 230 118 212 118 194 Z',SCARF);
    s+=soft('M108 198 C107 214 106 228 104 240 L110 242 C112 228 113 214 113 200 Z',SCARF_D,.5);
    s+=ln('M92 184 C106 200 134 200 148 184',1.8,SCARF_D);
    s+=ln('M8 280 C10 236 22 214 46 204 C64 196 84 188 102 180',2.6)+ln('M232 280 C230 236 218 214 194 204 C176 196 156 188 138 180',2.6);
    /* pocket with a pencil */
    s+=f('M160 236 L196 236 L198 262 L162 262 Z',JACKET_D);
    s+=f('M170 222 L175 222 L176 240 L171 240 Z','#D9C58A');
    s+=ln('M160 236 L196 236',2);
    /* ears */
    s+=f('M82 108 C74 106 74 124 84 126 Z',SKIN)+f('M158 108 C166 106 166 124 156 126 Z',SKIN);
    /* face */
    s+=f('M81 100 C81 76 98 66 120 66 C142 66 159 76 159 100 C159 134 144 160 120 160 C96 160 81 134 81 100 Z',SKIN);
    s+=soft('M84 82 C100 90 140 90 156 82 L156 96 C140 100 100 100 84 96 Z',SKIN_D,.45); /* shadow of the brim */
    s+=ln('M81 100 C81 134 96 160 120 160 C144 160 159 134 159 100',2.4);
    /* hair at the temples, in front of the face edge */
    s+=f('M82 100 C82 90 86 84 92 82 L96 96 C90 98 86 102 84 108 Z',HAIR)+f('M158 100 C158 90 154 84 148 82 L144 96 C150 98 154 102 156 108 Z',HAIR);
    /* hat: crown and brim one colour, no seam; a green band */
    s+=f('M88 76 C88 46 100 34 120 34 C140 34 152 46 152 76 Z',HAT);
    s+=f('M46 80 C60 68 90 66 120 66 C150 66 180 68 194 80 C180 90 150 88 120 86 C90 88 60 90 46 80 Z',HAT);
    s+=f('M88 62 L152 62 L152 72 L88 72 Z',BAND);
    s+=soft('M60 82 C90 76 150 76 180 82 L176 86 C150 84 90 84 64 86 Z',HAT_D,.45);
    s+=ln('M46 80 C60 68 88 67 88 67 M152 67 C152 67 180 68 194 80 C180 90 150 88 120 86 C90 88 60 90 46 80',2.4);
    s+=ln('M88 67 C88 46 100 34 120 34 C140 34 152 46 152 67',2.4);
    /* a fern frond tucked in the band: the station's mark */
    s+=ln('M146 66 C150 52 156 42 164 34',2,'#2F5D4B');
    for(let i=0;i<5;i++){const t=i/5,x=146+18*t,y=66-32*t;s+=ln(`M${x+1} ${y-2} l-${7-i} -${3-i*.4}`,2,'#2F5D4B')+ln(`M${x+2} ${y} l${7-i} ${1+i*.2}`,2,'#2F5D4B');}
    /* brows */
    const bl=mood==='happy'?-2:mood==='think'?-3:0;
    s+=ln(`M94 ${100+bl} C100 ${96+bl} 108 ${96+bl} 113 ${99+bl}`,2.6,HAIR)+ln(`M127 ${99+(mood==='think'?0:bl)} C132 ${96+(mood==='think'?0:bl)} 140 ${96+(mood==='think'?0:bl)} 146 ${100+(mood==='think'?0:bl)}`,2.6,HAIR);
    /* eyes behind round glasses; pupils tagged so a mood can shift them */
    s+=`<g data-tag="p"><circle cx="${104+side}" cy="${112+up}" r="3.4" fill="${INK}"/><circle cx="${136+side}" cy="${112+up}" r="3.4" fill="${INK}"/></g>`;
    if(mood==='happy')s+=ln('M97 118 C101 121 107 121 111 118',1.6,SKIN_D)+ln('M129 118 C133 121 139 121 143 118',1.6,SKIN_D);
    s+=`<circle cx="104" cy="112" r="12" fill="none" stroke="${GLASS}" stroke-width="2.2"/><circle cx="136" cy="112" r="12" fill="none" stroke="${GLASS}" stroke-width="2.2"/>`;
    s+=ln('M116 110 C118 108 122 108 124 110',2,GLASS)+ln('M92 110 L83 106',2,GLASS)+ln('M148 110 L157 106',2,GLASS);
    /* nose and cheeks */
    s+=ln('M120 116 C118 124 116 130 120 132 C122 133 124 132 125 131',1.8,SKIN_D);
    s+=soft('M92 128 a8 6 0 1 0 16 0 a8 6 0 1 0 -16 0 Z','#D98B6A',mood==='happy'?.45:.28)+soft('M132 128 a8 6 0 1 0 16 0 a8 6 0 1 0 -16 0 Z','#D98B6A',mood==='happy'?.45:.28);
    /* mouth (tag m): resting, happy, thinking */
    if(mood==='happy')s+=`<g data-tag="m">${f('M108 140 C114 148 126 148 132 140 C126 144 114 144 108 140 Z','#8A3F33')}${ln('M106 139 C112 149 128 149 134 139',2.2)}</g>`;
    else if(mood==='think')s+=`<g data-tag="m">${ln('M114 142 C118 143 123 143 127 141',2.2)}</g>`;
    else s+=`<g data-tag="m">${ln('M110 141 C115 145 125 145 130 141',2.2)}</g>`;
    if(mood==='think')s+='<circle cx="176" cy="40" r="4" fill="#F4A259" opacity=".85"/><circle cx="186" cy="26" r="5.5" fill="#F4A259" opacity=".7"/><circle cx="200" cy="12" r="7" fill="#F4A259" opacity=".55"/>';
    if(mood==='happy')s+=ln('M176 52 l0 10 M171 57 l10 0',2,'#B39A5A')+ln('M60 46 l0 8 M56 50 l8 0',2,'#B39A5A');
    return s+'</svg>';
  }
  root.hostSVG=hostSVG;
})(typeof window!=='undefined'?window:globalThis);
