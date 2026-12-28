/* Big Bang tab (Stars and Galaxies). Uses Stardust's drawing helpers (stardust.js loads first); words are in big-bang-data.js.

   Every speck starts the same. Time t runs 0 to 4, one whole number per stop. Space stretches by one factor, bbStretch(t),
   that multiplies every distance, so from ANY speck all the faraway ones move away: that is the idea the tab lets him test.
   He rides one speck, which stays in the middle. A galaxy keeps its own size while the space between galaxies stretches.
   There is no edge: the patch of specks repeats, and it is always bigger than the picture.

   A speck is 12 numbers: home x y z; the way to its galaxy's middle x y z; its place inside the galaxy x y z;
   how hot its star is (0 to 1, below 0 = never lights); is it a first star; a random number.
   The same place formula is in the shader and in bbPlace(), so a tap finds the speck under the finger. */
const BB_W=4.4,BB_H=3.2,BB_LAST=4,BB_DOTS=400;
const BB_FOG=['#2A3468','#28305C','#5A2C12','#070A1F','#070A1F'],BB_HOT='#D5E4FF',BB_GLOW='#FFB066',BB_GAS='#7A74B8';
const BB_SIZE=[8,8.6,9.6,8.4,7];
function bbBuild(n){
  const rnd=sdRandom(1380),out=new Float32Array(n*12),bell=()=>(rnd()+rnd()+rnd()+rnd()-2)/2,wrap=(v,L)=>v-L*Math.round(v/L);
  /* galaxies: one near each square of a loose 15 by 11 grid */
  const G=[];for(let i=0;i<15;i++)for(let j=0;j<11;j++)G.push({x:((i+.5+.8*(rnd()-.5))/15-.5)*BB_W,y:((j+.5+.8*(rnd()-.5))/11-.5)*BB_H,r:.11+.08*rnd(),a:rnd()*6.283,tilt:.35+.6*rnd(),turn:rnd()*6.283,arms:rnd()<.7});
  for(let i=0;i<n;i++){
    const k=i*12,x=(rnd()-.5)*BB_W,y=(rnd()-.5)*BB_H;out[k]=x;out[k+1]=y;out[k+2]=bell();
    let g=G[0],bd=9;for(const q of G){const d=wrap(q.x-x,BB_W)**2+wrap(q.y-y,BB_H)**2;if(d<bd){bd=d;g=q;}}
    out[k+3]=wrap(g.x-x,BB_W);out[k+4]=wrap(g.y-y,BB_H);out[k+5]=-out[k+2];
    const m=Math.pow(rnd(),.8),r=m*g.r,b=g.arms&&m>.25?g.a+(rnd()<.5?0:3.1416)+m*4+bell()*.55:rnd()*6.283,px=Math.cos(b)*r,py=Math.sin(b)*r*g.tilt;
    out[k+6]=px*Math.cos(g.turn)-py*Math.sin(g.turn);out[k+7]=px*Math.sin(g.turn)+py*Math.cos(g.turn);out[k+8]=bell()*.3;
    const lit=rnd()<.72;out[k+9]=lit?(m>.45?rnd():rnd()*.55):-1;out[k+10]=m<.35&&rnd()<.5?1:0;out[k+11]=rnd();
  }
  return out;
}
const bbMix=(A,t)=>{const i=Math.min(BB_LAST-1,Math.floor(t));return A[i]+(A[i+1]-A[i])*(t-i);};
const bbStretch=t=>bbMix(BB_DATA.stops.map(s=>s.stretch),t);
/* gathering: nothing until the fog clears, part way at the first stars, all the way now */
const bbGather=t=>t<=2?0:t<=3?.55*sdEase(t-2):.55+.45*sdEase(t-3);
/* where speck i is in the picture when he rides speck v. With v below 0 he floats at the middle of the patch. */
function bbPlace(P,i,t,v){
  const a=bbStretch(t),g=bbGather(t),k=i*12,q=v*12,V=j=>v<0?0:P[q+j],wrap=(d,L)=>d-L*Math.round(d/L);
  return [0,1].map(j=>a*(wrap(P[k+j]-V(j),j?BB_H:BB_W)+g*(P[k+3+j]-V(3+j)))+g*(P[k+6+j]-V(6+j)));
}
const bbHelium=i=>i%BB_DATA.shares<BB_DATA.helium;
function bbNearest(P,n,t,v,x,y){let best=0,bd=Infinity;for(let i=0;i<n;i++){const p=bbPlace(P,i,t,v),d=(p[0]-x)**2+(p[1]-y)**2;if(d<bd){bd=d;best=i;}}return best;}
const bbFog=t=>{const i=Math.min(BB_LAST-1,Math.floor(t)),a=sdRgb(BB_FOG[i]),b=sdRgb(BB_FOG[i+1]);return a.map((v,k)=>v+(b[k]-v)*sdEase(t-i));};

const BB_VERT=`#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec3 aHome;layout(location=1) in vec3 aWay;layout(location=2) in vec3 aIn;layout(location=3) in vec3 aStar;
uniform float uT,uA,uG,uPx,uGlow;uniform int uPick;uniform vec2 uHome,uWay,uIn,uPan;uniform vec3 uHot,uWarm,uGas;
flat out vec4 vCol;flat out float vFour,vPick;
void main(){
  bool me=gl_VertexID==uPick,he=gl_VertexID%BB_N<BB_HE;vec2 T=vec2(BB_W,BB_H),d=aHome.xy-uHome;d-=T*round(d/T);
  vec2 p=uA*(d+uG*(aWay.xy-uWay))+uG*(aIn.xy-uIn)+uPan;
  float z=aHome.z+uG*(aWay.z+aIn.z),four=he?smoothstep(.3,1.,uT):0.;
  vec3 star=aStar.x<.5?mix(vec3(1.,.62,.34),vec3(1.,.93,.74),aStar.x*2.):mix(vec3(1.,.93,.74),uHot,aStar.x*2.-1.);
  vec3 c=mix(uHot,uWarm,smoothstep(1.2,2.,uT));c=mix(c,uGas,smoothstep(2.1,2.9,uT));
  float first=aStar.y*smoothstep(2.6,3.,uT),later=aStar.x<0.?0.:smoothstep(3.1,3.9,uT),lit=max(first*(1.-later),later);
  c=mix(c,first>0.&&later<1.?mix(uHot,star,later):star,lit);
  float dim=mix(1.,.42,smoothstep(2.1,2.9,uT));dim=mix(dim,1.25,lit);
  vFour=four;vPick=me?1.:0.;vCol=vec4(c,uGlow*dim*(.75+.5*aStar.z));
  gl_Position=vec4(p.x/BB_ASPECT,p.y,me?-.5:.5,1.);
  gl_PointSize=(me?26.:(BB_BASE+1.6*z)*mix(1.,1.75,four)*(1.+.35*first*(1.-later)))*uPx;
}`;
const BB_FRAG=`#version 300 es
precision highp float;
flat in vec4 vCol;flat in float vFour,vPick;out vec4 o;uniform vec3 uCyan;
void main(){
  vec2 q=(gl_PointCoord-.5)*2.;float r=length(q);if(r>1.)discard;
  if(vPick>.5){if(r>.74){o=vec4(uCyan,1.);return;}if(r>.6){o=vec4(.02,.03,.1,1.);return;}q/=.56;r=length(q);if(r>1.){o=vec4(.02,.03,.1,1.);return;}}
  float ball=1.-r*r,l=length(abs(q)-.45)/.44,four=l>1.?0.:1.-l*l*.8,s=mix(ball,four,vFour);
  if(vPick>.5){o=vec4(mix(vec3(.02,.03,.1),vCol.rgb,smoothstep(0.,.35,s)),1.);return;}
  float a=min(1.,vCol.a)*s;o=vec4(vCol.rgb*a,a*.8);
}`;
function bbGL(canvas,P,onLost){
  const D=BB_DATA,num=x=>x.toFixed(2),vert=BB_VERT.replace(/BB_N/g,D.shares).replace(/BB_HE/g,D.helium).replace(/BB_W/g,num(BB_W)).replace(/BB_H/g,num(BB_H)).replace(/BB_ASPECT/g,num(SD_ASPECT)).replace(/BB_BASE/g,'uBase').replace('uniform float uT,','uniform float uBase,uT,');
  const chip=sdChip(canvas,{vert,frag:BB_FRAG,P,names:['uBase','uT','uA','uG','uPx','uGlow','uPick','uHome','uWay','uIn','uPan','uHot','uWarm','uGas','uCyan']},onLost);if(!chip)return null;
  const {gl,U}=chip;gl.uniform3fv(U.uHot,sdRgb(BB_HOT));gl.uniform3fv(U.uWarm,sdRgb(BB_GLOW));gl.uniform3fv(U.uGas,sdRgb(BB_GAS));gl.uniform3fv(U.uCyan,sdRgb(SD_DATA.colors.pick));
  return {free:chip.free,size:chip.size,draw(t,n,v,pan){
    const few=SD_STEPS[0]/n,V=j=>v<0?[0,0]:[P[v*12+j],P[v*12+j+1]],f=bbFog(t);
    gl.uniform1f(U.uT,t);gl.uniform1f(U.uA,bbStretch(t));gl.uniform1f(U.uG,bbGather(t));gl.uniform1f(U.uBase,bbMix(BB_SIZE,t));gl.uniform1f(U.uPx,canvas.height/560*Math.sqrt(Math.sqrt(few)));
    gl.uniform1f(U.uGlow,Math.min(1,.8*Math.sqrt(few)));gl.uniform1i(U.uPick,v);gl.uniform2fv(U.uHome,V(0));gl.uniform2fv(U.uWay,V(3));gl.uniform2fv(U.uIn,V(6));gl.uniform2fv(U.uPan,pan);
    gl.clearColor(f[0],f[1],f[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,n);if(v>=n)gl.drawArrays(gl.POINTS,v,1);}}; // the ridden speck is always drawn, also when there are fewer
}
/* the plain version: 400 bigger dots */
function bbSVG(box,P){
  const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','-150 -100 300 200');svg.setAttribute('class','sd-svg');svg.setAttribute('aria-hidden','true');
  const dots=Array.from({length:BB_DOTS+1},()=>{const c=document.createElementNS(NS,'circle');svg.append(c);return c;});box.append(svg);const css=c=>`rgb(${c.map(v=>Math.round(v*255)).join(',')})`;
  return {free(){svg.remove();},size(){},draw(t,n,v,pan){svg.style.background=css(bbFog(t));const col=[BB_HOT,BB_HOT,BB_GLOW,BB_HOT,'#FFE9B8'][Math.round(t)];
    dots.forEach((c,i)=>{const me=i===BB_DOTS;if(me&&v<0){c.setAttribute('r',0);return;}const j=me?v:i,p=bbPlace(P,j,t,v);c.setAttribute('cx',((p[0]+pan[0])*100).toFixed(2));c.setAttribute('cy',(-(p[1]+pan[1])*100).toFixed(2));
      c.setAttribute('r',me?5:bbHelium(j)&&t>.6?3.4:2);c.setAttribute('fill',me?SD_DATA.colors.pick:col);});}};
}

/* ---------- the tab ---------- */
function startBigBang(work){
  sdStop();work.textContent='';keyHandler=null;const D=BB_DATA,body=el('div',{class:'sd-body'});work.append(body);
  body.append(el('div',{class:'prompt'},D.ask),el('div',{class:'bb-choices'},D.choices.map((c,i)=>el('button',{class:'btn alt',type:'button',onclick:()=>{SFX.tap();bbScene(body,i);}},c))));
  say('hero',D.askHost);
}
/* two small drawings for the key: a round hydrogen and a four-part helium */
const bbIcon=he=>{const s=el('span',{class:'bb-icon'+(he?' he':''),'aria-hidden':'true'});for(let i=0;i<(he?4:1);i++)s.append(el('i',{}));return s;};
function bbScene(body,guess){
  const D=BB_DATA,P=bbBuild(SD_STEPS[0]);
  let t=0,v=-1,rides=0,seen=[0,0],over=false,pan=[0,0],panFrom=null,view=null,plain=false,dirty=false,raf=0,tween=null,busy=0,prev=0,drew=false,sum=0,frames=0,off=false;
  const box=el('div',{class:'sky sd-box',role:'img','aria-label':'Specks filling a small piece of space. Tap one to ride on it.'}),cap=el('div',{class:'status sd-cap','aria-live':'polite'}),time=el('b',{}),heat=el('b',{}),pct=el('span',{class:'sd-pct'}),task=el('div',{class:'factbox sd-result','aria-live':'polite'});
  const range=slider(0,100,.1,0,'Time, from the start to now',x=>{tween=null;go(x/100*BB_LAST,true);});
  const back=el('button',{class:'btn alt',type:'button',onclick:()=>jump(-1)},'Back'),next=el('button',{class:'btn teal',type:'button',onclick:()=>jump(1)},'Next');
  const keys=D.keys.map(([k,label])=>{const val=el('span',{});return {k,val,row:el('div',{},el('b',{},label+': '),val)};}),icons=el('div',{class:'bb-icons'},bbIcon(false),el('span',{},'hydrogen'),bbIcon(true),el('span',{},'helium'));
  const count=()=>plain?BB_DOTS:SD_STEPS[sdCountStep],put=(n,s)=>{if(n.textContent!==s)n.textContent=s;};
  function words(){
    const i=Math.round(t),s=D.stops[i],p=Math.round(t/BB_LAST*100);put(cap,s.say);put(time,s.time);put(heat,s.heat);put(pct,`Time ${p}%`);
    range.value=t/BB_LAST*100;range.setAttribute('aria-valuetext',`${p} percent, ${s.name}`);back.disabled=t<=.001;next.disabled=t>=BB_LAST-.001;
    for(const q of keys)put(q.val,s[q.k]||D.stops[1][q.k]);icons.classList.toggle('wait',i<1);
    /* a ride counts once he has seen it from the first stretch of time to Now */
    if(v>=0&&!over){seen=[Math.min(seen[0],t),Math.max(seen[1],t)];if(seen[0]<=1&&seen[1]>=BB_LAST-.001&&!ridden){ridden=true;rides++;if(rides===1)say('hint',D.againHost);else finish();}}
    tell();
  }
  let ridden=false;
  function tell(){const kind=D.kinds[bbHelium(v)?1:0],want=over?'over':v<0?'pick':ridden?'again':'ride'+rides+(t>=.65?kind:'');if(task.dataset.at===want)return;task.dataset.at=want;task.textContent='';
    task.append(...(over?[D.done(D.choices[guess]),D.answer]:[v<0?D.pick:ridden?D.again:t>=.65?D.ride(rides+1,kind):D.plainRide(rides+1)]).map(x=>el('p',{},x)));}
  function finish(){over=true;SFX.ok();say('cheer',D.doneHost);const s=sciState('stars');if(!s.bang){s.bang=true;award(1);$('#starCount').textContent=S.stars;}}
  function wake(){if(!raf&&!off&&!document.hidden)raf=requestAnimationFrame(frame);}
  function paint(){dirty=true;wake();}
  function go(x,byHand){t=Math.max(0,Math.min(BB_LAST,SCI_CALM()?Math.round(x):x));if(byHand)busy=performance.now()+250;words();paint();}
  function jump(d){SFX.tap();const from=tween?tween.to:t,to=Math.max(0,Math.min(BB_LAST,d>0?Math.floor(from+.02)+1:Math.ceil(from-.02)-1));if(SCI_CALM())return go(to);tween={from:t,to,start:performance.now()};wake();}
  /* ride speck i: the view slides over until it is in the middle */
  function ride(i){if(i===v)return;const p=bbPlace(P,i,t,v),again=ridden;v=i;ridden=false;seen=[t,t];
    if(SCI_CALM()){pan=[0,0];}else{panFrom={p:[p[0]+pan[0],p[1]+pan[1]],start:performance.now()};pan=panFrom.p.slice();}
    if(again&&!over&&t>1){tween=SCI_CALM()?null:{from:t,to:0,start:performance.now()+450};if(SCI_CALM())t=0;} // the second ride starts from the start again
    words();paint();}
  function frame(now){
    raf=0;if(off)return;if(!box.isConnected)return sdStop();
    if(panFrom){const u=Math.min(1,Math.max(0,(now-panFrom.start)/400)),k=1-sdEase(u);pan=panFrom.p.map(x=>x*k);if(u>=1)panFrom=null;dirty=true;}
    if(tween){const u=Math.min(1,Math.max(0,(now-tween.start)/(SD_TWEEN*Math.max(1,Math.abs(tween.to-tween.from)*.6)))),w=tween;go(w.from+(w.to-w.from)*sdEase(u));if(u>=1){tween=null;go(w.to);}}
    if(drew&&prev){sum+=now-prev;frames++;if(sum>=1000){const slow=sum/frames>SD_SLOW;sum=frames=0;if(slow&&!plain&&sdCountStep<SD_STEPS.length-1){sdCountStep++;dirty=true;}}}
    prev=now;drew=dirty;if(dirty){dirty=false;view.draw(t,count(),v,pan);SD_STATS.draws++;SD_STATS.count=count();}
    if(tween||panFrom||now<busy)wake();else{prev=0;drew=false;if(dirty)wake();}
  }
  function usePlain(){if(off)return;if(view){view.free();view=null;}box.querySelectorAll('canvas').forEach(c=>c.remove());plain=true;SD_STATS.mode='svg';view=bbSVG(box,P);paint();}
  const fit=()=>{if(off||!view)return;view.size(box.clientWidth,box.clientHeight);paint();};
  const hid=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;prev=0;drew=false;panFrom=null;pan=[0,0];if(tween){const to=tween.to;tween=null;go(to);}}else paint();};
  const watch=new ResizeObserver(fit);
  box.addEventListener('click',e=>{const r=box.getBoundingClientRect(),x=((e.clientX-r.left-box.clientLeft)/box.clientWidth*2-1)*SD_ASPECT-pan[0],y=1-(e.clientY-r.top-box.clientTop)/box.clientHeight*2-pan[1];SFX.tap();ride(bbNearest(P,count(),t,v,x,y));});
  body.textContent='';
  body.append(el('div',{class:'sd-stage'},box,el('div',{class:'sd-moves'},back,range,pct,next),cap,
    el('div',{class:'sd-side'},task,el('div',{class:'sd-counts bb-facts'},el('div',{class:'sd-count'},D.labels.time+' ',time),el('div',{class:'sd-count'},D.labels.heat+' ',heat)))),
    el('div',{class:'bb-key'},el('div',{class:'sd-logtitle'},D.keyTitle),keys.map(q=>q.row),icons),el('p',{class:'sd-note'},D.scale));
  document.addEventListener('visibilitychange',hid);
  sdLive={at:()=>({t,v,rides,ridden,over,still:!tween&&!panFrom,count:count(),P}),ride,stop(){off=true;cancelAnimationFrame(raf);raf=0;tween=null;watch.disconnect();document.removeEventListener('visibilitychange',hid);if(view)view.free();view=null;}};
  const canvas=el('canvas',{class:'sd-canvas','aria-hidden':'true'});box.append(canvas);
  view=bbGL(canvas,P,usePlain);SD_STATS.mode='webgl';if(!view)usePlain();
  watch.observe(box);fit();words();say('hero',D.startHost);window.scrollTo(0,0);
}
