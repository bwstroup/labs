/* Stardust tab (Stars and Galaxies zone), step 1: the Sun only. Loads when the tab opens; words and numbers are in
   stardust-data.js.

   Every speck has a place in four shapes: cloud, star, red giant, ending. Time t runs 0 to 3, one whole number per
   shape. Speck i belongs to share i % 100, so any first N hundred specks still hold every share equally: that is how the
   slower-iPad step (20,000 -> 10,000 -> 5,000) and the 100-dot picture version keep the counts true.
   The graphics chip holds all four places once; each frame only changes the time value. The same formula is written
   twice, in the shader and in sdPlace(), so a tap finds the speck that is really under the finger.

   Nothing is drawn unless something changed. SD_STATS counts what was made, freed and drawn, for the tests. */
const SD_STEPS=[20000,10000,5000],SD_STRIDE=12,SD_DPR=1.5,SD_SLOW=20,SD_TWEEN=700,SD_ASPECT=1.5;
const SD_STATS={made:0,freed:0,draws:0,mode:'',count:0};
let sdCountStep=0;      // stays lowered for the rest of the visit once this iPad has shown it needs it
let sdLive=null;        // the open scene, or null

/* ---------- where every speck goes ---------- */
function sdRandom(seed){return ()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
/* 12 numbers a speck: x, y, z in each of the four shapes. The scene is 2 tall and 3 wide, with 0,0 in the middle. */
function sdBuild(n){
  const rnd=sdRandom(1009),out=new Float32Array(n*SD_STRIDE),N=SD_DATA.shares,stay=SD_DATA.stay;
  const bell=()=>(rnd()+rnd()+rnd()+rnd()-2)/2;
  const ball=()=>{const z=rnd()*2-1,a=rnd()*6.28318,s=Math.sqrt(1-z*z);return [Math.cos(a)*s,Math.sin(a)*s,z];};
  const lumps=Array.from({length:16},(_,i)=>{const a=i*2.4,r=.2+.75*Math.sqrt((i+.5)/16);return [Math.cos(a)*r*1.2,Math.sin(a)*r*.68,.2+.28*rnd()];});
  for(let i=0;i<n;i++){
    const s=i%N,k=i*SD_STRIDE,q=(s+rnd())/N,d=ball(),L=lumps[Math.floor(rnd()*lumps.length)];
    let cx,cy;do{cx=L[0]+bell()*L[2]*1.9;cy=L[1]+bell()*L[2]*1.5;}while((cx/1.42)**2+(cy/.94)**2>1); // stay inside a soft oval
    out[k]=cx;out[k+1]=cy;out[k+2]=bell();
    /* q is how much of the star lies closer in, so shares 0 to 53 are the ones nearest the middle */
    const rs=.36*Math.cbrt(q),rg=.86*Math.pow(q,.42);
    for(let j=0;j<3;j++){out[k+3+j]=d[j]*rs;out[k+6+j]=d[j]*rg;}
    if(s<stay){const rw=.085*Math.cbrt(rnd());for(let j=0;j<3;j++)out[k+9+j]=d[j]*rw;}
    else{ /* a loose, uneven shell. The direction is kept, but turned out of the line of sight, so the middle stays clear */
      const a=Math.atan2(d[1],d[0]),r=.69+.28*bell();
      out[k+9]=Math.cos(a)*r*1.15;out[k+10]=Math.sin(a)*r;out[k+11]=d[2]*.3;}
  }
  return out;
}
const sdEase=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
/* how far a share has gone from red giant to ending, 0 to 1. The outermost shares leave first. */
function sdLeave(s,e){const D=SD_DATA;if(s<D.stay)return e;return Math.max(0,Math.min(1,(e-.5*(D.shares-1-s)/(D.shares-D.stay))/.5));}
/* a speck's place at time t */
function sdPlace(P,i,t){
  const leg=Math.min(2,Math.floor(t)),f=t-leg,u=sdEase(leg===2?sdLeave(i%SD_DATA.shares,f):f),a=i*SD_STRIDE+leg*3;
  return [P[a]+(P[a+3]-P[a])*u,P[a+1]+(P[a+4]-P[a+1])*u];
}
/* a share counts as drifted away once it is halfway out */
function sdCounts(t){let away=0;const e=Math.max(0,t-2);for(let s=SD_DATA.stay;s<SD_DATA.shares;s++)if(sdLeave(s,e)>=.5)away++;return {stayed:SD_DATA.shares-away,away};}
function sdNearest(P,count,t,x,y){let best=0,bd=Infinity;for(let i=0;i<count;i++){const p=sdPlace(P,i,t),d=(p[0]-x)**2+(p[1]-y)**2;if(d<bd){bd=d;best=i;}}return best;}
/* move speck i into the first `limit` places by trading with one from the same share, so its share never changes */
function sdKeep(P,i,limit){if(i<limit)return i;const j=i%SD_DATA.shares;for(let k=0;k<SD_STRIDE;k++){const a=i*SD_STRIDE+k,b=j*SD_STRIDE+k,v=P[a];P[a]=P[b];P[b]=v;}return j;}
const sdRgb=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)/255);
/* the color of a stay or drift speck: the star's color until the last stretch of the ending */
function sdColor(stays,t){const C=SD_DATA.colors,m=(a,b,u)=>a.map((v,k)=>v+(b[k]-v)*u);
  const c=m(sdRgb(C.star),sdRgb(C.giant),sdEase(t-1));return m(c,sdRgb(stays?C.stay:C.drift),sdEase((t-2.8)/.2));}

/* ---------- drawing with the graphics chip ---------- */
const SD_VERT=`#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec3 a0;layout(location=1) in vec3 a1;layout(location=2) in vec3 a2;layout(location=3) in vec3 a3;
uniform float uT,uPx,uGlow;uniform int uPick;uniform vec3 uStay,uDrift;
flat out vec4 vCol;flat out float vPick;
float ease(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
void main(){
  int s=gl_VertexID%SHARES;bool stays=s<STAY;vec3 p;
  if(uT<1.)p=mix(a0,a1,ease(uT));
  else if(uT<2.)p=mix(a1,a2,ease(uT-1.));
  else{float e=uT-2.,u=stays?e:clamp((e-.5*float(SHARES-1-s)/float(SHARES-STAY))/.5,0.,1.);p=mix(a2,a3,ease(u));}
  bool me=gl_VertexID==uPick;vPick=me?1.:0.;
  gl_Position=vec4(p.x/ASPECT,p.y,me?-.5:.5,1.);
  gl_PointSize=me?22.*uPx:(6.4+2.4*p.z)*uPx;
  vCol=vec4(stays?uStay:uDrift,uGlow*(.75+.5*fract(float(gl_VertexID)*.618)));
}`.replace(/SHARES/g,'SD_N').replace(/STAY/g,'SD_K').replace(/ASPECT/g,SD_ASPECT.toFixed(1));
const SD_FRAG=`#version 300 es
precision highp float;
flat in vec4 vCol;flat in float vPick;out vec4 o;uniform vec3 uCyan;
void main(){
  float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;
  if(vPick>.5){o=vec4(r<.5||r>.76?uCyan:vec3(.02,.03,.1),1.);return;}
  float a=vCol.a*(1.-r*r);o=vec4(vCol.rgb*a,a*.75);
}`;
function sdGL(canvas,P,onLost){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:true,stencil:false,powerPreference:'low-power'});if(!gl)return null;
  const made=[],keep=(o,del)=>{if(!o)throw new Error('Stardust: no graphics memory');SD_STATS.made++;made.push([o,del]);return o;};
  SD_STATS.made++; // the context itself
  const lost=e=>{e.preventDefault();onLost();};canvas.addEventListener('webglcontextlost',lost);
  let open=true;
  const free=()=>{if(!open)return;open=false;canvas.removeEventListener('webglcontextlost',lost);
    for(const [o,del] of made){gl[del](o);SD_STATS.freed++;}made.length=0;
    const x=gl.getExtension('WEBGL_lose_context');if(x&&!gl.isContextLost())x.loseContext();canvas.width=canvas.height=1;SD_STATS.freed++;};
  try{
    const prog=keep(gl.createProgram(),'deleteProgram');
    for(const [type,src] of [[gl.VERTEX_SHADER,SD_VERT.replace(/SD_N/g,SD_DATA.shares).replace(/SD_K/g,SD_DATA.stay)],[gl.FRAGMENT_SHADER,SD_FRAG]]){
      const sh=keep(gl.createShader(type),'deleteShader');gl.shaderSource(sh,src);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error('Stardust shader: '+gl.getShaderInfoLog(sh));gl.attachShader(prog,sh);}
    gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error('Stardust program: '+gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const vao=keep(gl.createVertexArray(),'deleteVertexArray');gl.bindVertexArray(vao);
    const buf=keep(gl.createBuffer(),'deleteBuffer');gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,P,gl.STATIC_DRAW);
    for(let k=0;k<4;k++){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.FLOAT,false,SD_STRIDE*4,k*12);}
    const U={};for(const n of ['uT','uPx','uGlow','uPick','uStay','uDrift','uCyan'])U[n]=gl.getUniformLocation(prog,n);
    /* the picked speck sits in front of the rest, so it stays plain to see even inside the white dwarf */
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
    gl.clearColor(.027,.039,.122,1);gl.uniform3fv(U.uCyan,sdRgb(SD_DATA.colors.pick));
    const send=i=>gl.bufferSubData(gl.ARRAY_BUFFER,i*SD_STRIDE*4,P,i*SD_STRIDE,SD_STRIDE);
    return {free,send,
      size(w,h){const r=Math.min(SD_DPR,window.devicePixelRatio||1),W=Math.max(1,Math.round(w*r)),H=Math.max(1,Math.round(h*r));if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}gl.viewport(0,0,W,H);},
      draw(t,count,pick){
        /* fewer specks: each one a little bigger and brighter, so the picture looks the same */
        const few=SD_STEPS[0]/count,spread=[.5,.42,.5,.6],leg=Math.min(2,Math.floor(t)),f=sdEase(t-leg);
        gl.uniform1f(U.uT,t);gl.uniform1f(U.uPx,canvas.height/560*Math.sqrt(Math.sqrt(few)));gl.uniform1f(U.uGlow,Math.min(1,(spread[leg]+(spread[leg+1]-spread[leg])*f)*Math.sqrt(few)));
        gl.uniform1i(U.uPick,pick);gl.uniform3fv(U.uStay,sdColor(true,t));gl.uniform3fv(U.uDrift,sdColor(false,t));
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,count);}};
  }catch(e){free();return null;}
}

/* ---------- the plain version: 100 dots, one for each share ---------- */
function sdSVG(box,P){
  const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','-150 -100 300 200');svg.setAttribute('class','sd-svg');svg.setAttribute('aria-hidden','true');
  const dots=Array.from({length:SD_DATA.shares},()=>{const c=document.createElementNS(NS,'circle');svg.append(c);return c;});box.append(svg);
  const css=c=>`rgb(${c.map(v=>Math.round(v*255)).join(',')})`;
  return {free(){svg.remove();},send(){},size(){},
    draw(t,count,pick){const a=css(sdColor(true,t)),b=css(sdColor(false,t));
      dots.forEach((c,i)=>{const p=sdPlace(P,i,t),me=i===pick;c.setAttribute('cx',(p[0]*100).toFixed(2));c.setAttribute('cy',(-p[1]*100).toFixed(2));
        c.setAttribute('r',me?4.2:2.4);c.setAttribute('fill',me?SD_DATA.colors.pick:i<SD_DATA.stay?a:b);c.setAttribute('stroke',me?'#05060F':'none');c.setAttribute('stroke-width',me?1.4:0);});
      if(pick>=0&&svg.lastChild!==dots[pick])svg.append(dots[pick]);}};
}

/* ---------- the tab ---------- */
/* called by stopTimers(): going home, changing tab and changing level all pass through it */
function sdStop(){if(sdLive){const s=sdLive;sdLive=null;s.stop();}}
function startStardust(work){
  sdStop();work.textContent='';keyHandler=null;
  const inp=numInput({max:3,goLabel:'My guess',onCheck:v=>{const g=parseInt(v,10);
    if(!(g>=0&&g<=SD_DATA.shares)){inp.clear();say('enc',SD_DATA.askTooBig);return;}
    keyHandler=null;SFX.ok();sdScene(work,g);}});
  work.append(el('div',{class:'prompt'},SD_DATA.ask),el('div',{class:'row'},inp.box,el('span',{class:'sd-unit'},'shares')),inp.pad);
  say('hero',SD_DATA.askHost);
}
function sdScene(work,guess){
  const D=SD_DATA,last=D.stops.length-1,P=sdBuild(SD_STEPS[0]);
  let t=0,pick=-1,view=null,plain=false,dirty=false,raf=0,tween=null,busyTill=0,prev=0,drew=false,sum=0,frames=0,told=false,off=false;
  const box=el('div',{class:'sky sd-box'});
  const cap=el('div',{class:'status sd-cap','aria-live':'polite'}),stayed=el('b',{}),away=el('b',{}),speck=el('p',{class:'sd-note'}),pct=el('span',{class:'sd-pct'});
  const result=el('div',{class:'factbox sd-result','aria-live':'polite',hidden:''});
  const range=slider(0,100,.1,0,'Time, from cloud to white dwarf',v=>{tween=null;go(v/100*last,true);});
  const back=el('button',{class:'btn alt',type:'button',onclick:()=>jump(-1)},'Back'),next=el('button',{class:'btn teal',type:'button',onclick:()=>jump(1)},'Next');
  const count=()=>plain?D.shares:SD_STEPS[sdCountStep];

  function words(){
    const c=sdCounts(t),stop=D.stops[Math.round(t)],p=Math.round(t/last*100);
    const put=(n,s)=>{if(n.textContent!==s)n.textContent=s;};
    put(stayed,String(c.stayed));put(away,String(c.away));put(cap,stop.say);put(pct,`Time ${p}%`);
    range.value=t/last*100;range.setAttribute('aria-valuetext',`${p} percent, ${stop.name}`);
    back.disabled=t<=.001;next.disabled=t>=last-.001;
    if(t>=last-.001&&!told){told=true;result.hidden=false;say('cheer',D.endHost);}
    if(told){const end=pick<0?D.noSpeck:pick%D.shares<D.stay?D.speckStayed:D.speckDrifted;
      if(result.dataset.end!==end){result.dataset.end=end;result.textContent='';result.append(el('p',{},D.guess(guess)+' '+D.answer),el('p',{},end));}}
    put(speck,pick<0?D.pickFirst:D.picked);
  }
  function wake(){if(!raf&&!off&&!document.hidden)raf=requestAnimationFrame(frame);}
  function paint(){dirty=true;wake();}
  function go(v,byHand){t=Math.max(0,Math.min(last,SCI_CALM()?Math.round(v):v));if(byHand)busyTill=performance.now()+250;words();paint();}
  function jump(d){SFX.tap();const from=tween?tween.to:t,to=Math.max(0,Math.min(last,d>0?Math.floor(from+.02)+1:Math.ceil(from-.02)-1));
    if(SCI_CALM()){tween=null;return go(to);}
    tween={from:t,to,start:performance.now()};wake();}
  /* Runs only while he drags or a button move is under way, and draws only when something changed. */
  function frame(now){
    raf=0;if(off)return;if(!box.isConnected)return sdStop();
    if(tween){const u=Math.min(1,Math.max(0,(now-tween.start)/SD_TWEEN)),w=tween;go(w.from+(w.to-w.from)*sdEase(u));if(u>=1){tween=null;go(w.to);}}
    if(drew&&prev){sum+=now-prev;frames++;if(sum>=1000){const slow=sum/frames>SD_SLOW;sum=frames=0;if(slow&&!plain&&sdCountStep<SD_STEPS.length-1)fewer();}}
    prev=now;drew=dirty;
    if(dirty){dirty=false;view.draw(t,count(),pick);SD_STATS.draws++;SD_STATS.count=count();}
    if(tween||now<busyTill)wake();else{prev=0;drew=false;if(dirty)wake();}
  }
  function hold(limit){if(pick<0)return;const was=pick;pick=sdKeep(P,pick,limit);if(pick!==was){view.send(pick);view.send(was);}}
  function fewer(){sdCountStep++;hold(count());dirty=true;}
  function usePlain(){ // no WebGL2, or the iPad took the graphics chip away: the same story with 100 dots
    if(off)return;if(view){view.free();view=null;}box.querySelectorAll('canvas').forEach(c=>c.remove());
    plain=true;SD_STATS.mode='svg';view=sdSVG(box,P);hold(D.shares);paint();}
  const fit=()=>{if(off||!view)return;const r=box.getBoundingClientRect();view.size(box.clientWidth||r.width,box.clientHeight||r.height);paint();};
  const seen=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;prev=0;drew=false;if(tween){const to=tween.to;tween=null;go(to);}}else paint();};
  const watch=new ResizeObserver(fit);
  const me={at:()=>({t,pick,count:count(),place:pick<0?null:sdPlace(P,pick,t)}), // for the tests
    stop(){off=true;cancelAnimationFrame(raf);raf=0;tween=null;watch.disconnect();document.removeEventListener('visibilitychange',seen);if(view)view.free();view=null;}};

  box.setAttribute('role','img');box.setAttribute('aria-label','The Sun as 100 shares of dust. Tap to pick a speck to follow.');
  box.addEventListener('click',e=>{const r=box.getBoundingClientRect(),x=(e.clientX-r.left-box.clientLeft)/box.clientWidth*2-1,y=1-(e.clientY-r.top-box.clientTop)/box.clientHeight*2;
    pick=sdNearest(P,count(),t,x*SD_ASPECT,y);SFX.tap();words();paint();});
  work.textContent='';
  work.append(box,
    el('div',{class:'sd-moves'},back,range,pct,next),cap,
    el('div',{class:'sd-counts'},el('div',{class:'sd-count stay'},'Stayed ',stayed),el('div',{class:'sd-count away'},'Drifted away ',away),el('div',{class:'sd-count'},'Your guess ',el('b',{},String(guess)))),
    speck,result,el('p',{class:'sd-note'},D.scale));
  document.addEventListener('visibilitychange',seen);sdLive=me;
  const canvas=el('canvas',{class:'sd-canvas','aria-hidden':'true'});box.append(canvas);
  view=sdGL(canvas,P,usePlain);SD_STATS.mode='webgl';if(!view)usePlain();
  watch.observe(box);fit();words();say('hero',D.startHost);window.scrollTo(0,0);
}
