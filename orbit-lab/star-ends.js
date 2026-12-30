/* Black hole, Supernova and Nebula, opened from the Stardust tab. Words are in star-ends-data.js; stardust.js loads first.
   Each scene works out where its specks are in one place (its `fill`), and seStage() sends them to the graphics chip. Without
   the chip, the same numbers are drawn with fewer, bigger dots on an ordinary canvas. A drawing on top (SVG) shows the few big
   things: stars, the black hole, paths and rings. Nothing is drawn at rest. */
const SE_N=9000,SE_PLAIN=1400;
const SE_VERT=`#version 300 es
precision highp float;
layout(location=0) in vec3 a0;layout(location=1) in vec3 a1;layout(location=2) in vec3 a2;layout(location=3) in vec3 a3;
uniform float uPx;flat out vec4 vCol;
void main(){gl_Position=vec4(a0.x/1.5,a0.y,a3.x*0.,1.);gl_PointSize=max(1.,a0.z*uPx);vCol=vec4(a1,a2.x);}`;
const SE_FRAG=`#version 300 es
precision highp float;
flat in vec4 vCol;out vec4 o;
void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a=vCol.a*(1.-r*r);o=vec4(vCol.rgb*a,a*.75);}`;
/* fill(F,n) writes x, y, size, red, green, blue, brightness into every 12 numbers. tick(dt) moves the scene and says if it is still moving. */
function seStage({label,fill,tick,tap,at}){
  const F=new Float32Array(SE_N*12),box=el('div',{class:'sky sd-box',role:'img','aria-label':label}),NS='http://www.w3.org/2000/svg';
  let view=null,plain=false,off=false,raf=0,prev=0,dirty=false,drew=false,sum=0,frames=0;
  const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','-150 -100 300 200');svg.setAttribute('class','sd-svg se-top');svg.setAttribute('aria-hidden','true');
  const node=(tag,a)=>{const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);svg.append(e);return e;};
  const count=()=>plain?SE_PLAIN:SE_N>>sdCountStep;
  const wake=()=>{if(!raf&&!off&&!document.hidden)raf=requestAnimationFrame(frame);},paint=()=>{dirty=true;wake();};
  function frame(now){raf=0;if(off)return;if(!box.isConnected)return sdStop();
    const dt=prev?Math.min(.05,(now-prev)/1000):.016,moving=tick(dt);if(moving)dirty=true;
    if(drew&&prev){sum+=now-prev;frames++;if(sum>=1000){const slow=sum/frames>SD_SLOW;sum=frames=0;if(slow&&!plain&&sdCountStep<SD_STEPS.length-1){sdCountStep++;dirty=true;}}}
    prev=now;drew=dirty;if(dirty){dirty=false;const n=count();fill(F,n);view.draw(F,n);SD_STATS.draws++;SD_STATS.count=n;}
    if(moving)wake();else{prev=0;drew=false;if(dirty)wake();}}
  function gl(canvas){const chip=sdChip(canvas,{vert:SE_VERT,frag:SE_FRAG,P:F,names:['uPx']},usePlain);if(!chip)return null;
    chip.gl.clearColor(.027,.039,.122,1);chip.gl.disable(chip.gl.DEPTH_TEST);
    return {free:chip.free,size:chip.size,draw(F,n){const g=chip.gl;g.bufferSubData(g.ARRAY_BUFFER,0,F,0,n*12);g.uniform1f(chip.U.uPx,canvas.height/560*Math.sqrt(SE_N/n));g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.drawArrays(g.POINTS,0,n);}};}
  function flat(canvas){const g=canvas.getContext('2d');return {free(){canvas.width=canvas.height=1;},
    size(w,h){const r=Math.min(SD_DPR,window.devicePixelRatio||1);canvas.width=Math.max(1,Math.round(w*r));canvas.height=Math.max(1,Math.round(h*r));},
    draw(F,n){const W=canvas.width,H=canvas.height;g.globalAlpha=1;g.fillStyle='#070A1F';g.fillRect(0,0,W,H);
      for(let i=0;i<n;i++){const k=i*12;if(F[k+6]<=.01)continue;g.globalAlpha=Math.min(1,F[k+6]);g.fillStyle=`rgb(${F[k+3]*255|0},${F[k+4]*255|0},${F[k+5]*255|0})`;const s=F[k+2]*H/560*1.5;g.beginPath();g.arc((F[k]/1.5+1)/2*W,(1-F[k+1])/2*H,s/2,0,6.2832);g.fill();}}};}
  const fit=()=>{if(off||!view)return;view.size(box.clientWidth,box.clientHeight);paint();};
  function usePlain(){if(off)return;if(view)view.free();box.querySelectorAll('canvas').forEach(c=>c.remove());plain=true;SD_STATS.mode='flat';const c=el('canvas',{class:'sd-canvas','aria-hidden':'true'});box.prepend(c);view=flat(c);fit();}
  const hid=()=>{cancelAnimationFrame(raf);raf=0;prev=0;drew=false;if(!document.hidden)paint();},watch=new ResizeObserver(fit);
  if(tap)box.addEventListener('click',e=>{const r=box.getBoundingClientRect();SFX.tap();tap(((e.clientX-r.left-box.clientLeft)/box.clientWidth*2-1)*1.5,1-(e.clientY-r.top-box.clientTop)/box.clientHeight*2);});
  return {box,svg,node,paint,wake,F,count,open(){const c=el('canvas',{class:'sd-canvas','aria-hidden':'true'});box.append(c,svg);document.addEventListener('visibilitychange',hid);
    sdLive={at:()=>({...at(),still:!raf,count:count()}),stop(){off=true;cancelAnimationFrame(raf);raf=0;watch.disconnect();document.removeEventListener('visibilitychange',hid);if(view)view.free();view=null;}};
    view=gl(c);SD_STATS.mode='webgl';if(!view)usePlain();watch.observe(box);fit();window.scrollTo(0,0);}};
}
const sePut=(F,k,x,y,s,c,a)=>{F[k]=x;F[k+1]=y;F[k+2]=s;F[k+3]=c[0];F[k+4]=c[1];F[k+5]=c[2];F[k+6]=a;};
const seMix=(a,b,u)=>a+(b-a)*u,seMix3=(a,b,u)=>[seMix(a[0],b[0],u),seMix(a[1],b[1],u),seMix(a[2],b[2],u)];
const seText=(n,s)=>{if(n.textContent!==s)n.textContent=s;};
const seFacts=(n,list)=>{const s=list.join('|');if(n.dataset.s===s)return;n.dataset.s=s;n.textContent='';n.append(...list.map(x=>el('p',{},x)));};
function seAsk(body,D,go){body.append(el('div',{class:'prompt'},D.ask),el('div',{class:'bb-choices'},D.choices.map((c,i)=>el('button',{class:'btn alt',type:'button',onclick:()=>{SFX.tap();body.textContent='';go(i);}},c))));say('hero',D.askHost);}
/* the bonus star, once for each scene */
function seStar(key){SFX.ok();const s=sciState('stars');if(!s[key]){s[key]=true;award(1);$('#starCount').textContent=S.stars;}}
function startStarEnds(mode,body){if(mode==='nebula')return seNebula(body);seAsk(body,SE_DATA[mode],g=>(mode==='hole'?seHole:seNova)(body,g));}

/* ---------- black hole ---------- */
/* Earth's path has radius SE_R and takes SE_T seconds. The star and the black hole pull exactly the same: one SE_GM for both. */
const SE_R=.5,SE_T=3,SE_GM=4*Math.PI**2*SE_R**3/SE_T**2,SE_WIDE={star:.24,hole:.04},SE_PLAY=9;
/* a throw from (-SE_R, 0), sideways, at `speed` percent of the speed Earth goes around. Small steps that get smaller near the middle. */
function seThrow(speed,body){
  let x=-SE_R,y=0,vx=0,vy=speed/100*Math.sqrt(SE_GM/SE_R),t=0,turn=0,last=Math.PI,next=0;const pts=[[0,x,y]],R=SE_WIDE[body],away=speed*speed>=20000;
  while(t<SE_PLAY){
    const r=Math.hypot(x,y);if(r<=R){pts.push([t,x,y]);return {pts,end:'in'};}
    const h=.004*Math.sqrt(r**3/SE_GM);let a=-SE_GM/r**3;vx+=a*x*h/2;vy+=a*y*h/2;x+=vx*h;y+=vy*h;const q=Math.hypot(x,y);a=-SE_GM/q**3;vx+=a*x*h/2;vy+=a*y*h/2;t+=h;
    const th=Math.atan2(y,x);let d=th-last;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;turn+=d;last=th;
    if(t>=next){pts.push([t,x,y]);next=t+.012;}
    if(Math.abs(turn)>=2*Math.PI){pts.push([t,x,y]);return {pts,end:'loop'};}
    if(Math.abs(x)>1.7||Math.abs(y)>1.2)if(away||q>2)break;
  }
  return {pts,end:away?'away':'far'};
}
function seHole(body,guess){
  const D=SE_DATA.hole,rnd=sdRandom(77),n=SE_N,R=new Float32Array(n),A=new Float32Array(n),B=new Float32Array(n);
  for(let i=0;i<n;i++){R[i]=.3+.95*Math.sqrt(rnd());A[i]=rnd()*6.28318;B[i]=rnd();}
  const W=Math.sqrt(SE_GM),warm=sdRgb('#FFD9A0'),cool=sdRgb('#8F9BE0');
  let kind='star',w=0,clock=0,run=SCI_CALM()?0:12,phase=0,speed=100,fly=null,seen={star:{},hole:{}},done=false,swapAt=0;
  const st=seStage({label:'Dust and Earth going around a star. After the swap, a black hole is in the middle.',at:()=>({phase,kind,done,seen,clock,run,flying:!!fly,earth:Math.hypot(earth.getAttribute('cx')/100,earth.getAttribute('cy')/100)}),
    tick(dt){
      const to=kind==='hole'?1:0;let on=false;if(w!==to){w=SCI_CALM()?to:to>w?Math.min(1,w+dt):Math.max(0,w-dt*2);on=true;}
      if(run>0){run=Math.max(0,run-dt);clock+=dt;on=true;if(phase===1&&clock-swapAt>5)reveal();}
      if(fly){fly.t+=dt;const p=fly.pts;while(fly.i<p.length-1&&p[fly.i+1][0]<=fly.t)fly.i++;on=true;if(fly.i>=p.length-1)land();}
      look();return on;},
    fill(F,n){const faint=phase>1?.3:.62;for(let i=0;i<n;i++){const r=R[i],a=A[i]+W*Math.pow(r,-1.5)*clock,lit=Math.max(0,1-(r-.25)/.75)*(1-w)*.8;sePut(F,i*12,Math.cos(a)*r,Math.sin(a)*r,6+3*B[i],seMix3(cool,warm,lit),(faint*(.5+.5*B[i]))*seMix(1,.75,w));}}});
  const def=st.node('defs',{});def.innerHTML='<radialGradient id="seSun"><stop offset="0" stop-color="#FFF6D0"/><stop offset=".6" stop-color="#FFD34D"/><stop offset="1" stop-color="#FF9F3A"/></radialGradient>';
  const path=st.node('circle',{r:SE_R*100,fill:'none',stroke:'#7FE9FF','stroke-width':.8,'stroke-dasharray':'3 4',opacity:.7}),trail=st.node('polyline',{fill:'none',stroke:'#7FE9FF','stroke-width':1.3,opacity:.85}),
    sun=st.node('circle',{fill:'url(#seSun)'}),hole=st.node('circle',{fill:'#000',stroke:'#FF9F3A','stroke-width':1.2}),earth=st.node('circle',{r:3.4,fill:'#7FE9FF',stroke:'#05060F','stroke-width':1});
  function look(){
    sun.setAttribute('r',(seMix(SE_WIDE.star,.02,sdEase(w))*100).toFixed(2));sun.setAttribute('opacity',w>=1?0:1);hole.setAttribute('r',SE_WIDE.hole*100);hole.setAttribute('opacity',sdEase((w-.6)/.4));
    let x,y;if(phase<2){const a=Math.PI+W*Math.pow(SE_R,-1.5)*clock;x=Math.cos(a)*SE_R;y=Math.sin(a)*SE_R;}
    else if(fly){[,x,y]=fly.pts[fly.i];trail.setAttribute('points',fly.pts.slice(0,fly.i+1).map(p=>`${(p[1]*100).toFixed(1)},${(-p[2]*100).toFixed(1)}`).join(' '));}
    else{const p=rest||[0,-SE_R,0];x=p[1];y=p[2];}
    earth.setAttribute('cx',x*100);earth.setAttribute('cy',-y*100);earth.setAttribute('opacity',gone?0:1);
  }
  let rest=null,gone=false;
  const cap=el('div',{class:'status sd-cap','aria-live':'polite'},D.start),task=el('div',{class:'factbox sd-result','aria-live':'polite'}),ctl=el('div',{class:'se-ctl'}),low=el('div',{});
  const swap=el('button',{class:'btn teal',type:'button',onclick:()=>{SFX.tap();swap.disabled=true;phase=1;kind='hole';swapAt=clock;run=9;seText(cap,D.watching);if(SCI_CALM()){run=0;clock+=1;reveal();}st.paint();}},D.swap);
  ctl.append(swap);seFacts(task,[`You picked: “${D.choices[guess]}.”`,D.startHost]);
  function reveal(){if(phase!==1)return;phase=1.5;seFacts(task,[D.answer,D.truth]);say('cheer',D.answerHost);SFX.ok();ctl.textContent='';ctl.append(el('button',{class:'btn teal',type:'button',onclick:()=>{SFX.tap();throwing();}},D.next));}
  let bodies,sl,go,cells;
  function throwing(){
    phase=2;run=0;kind='star';seFacts(task,[D.throwAsk]);seText(cap,D.speedNote);say('hero',D.throwHost);ctl.textContent='';path.setAttribute('opacity',.35);
    const label=el('b',{},D.speed(speed));
    sl=slider(0,D.speeds.length-1,1,D.speeds.indexOf(speed),'Sideways speed',v=>{speed=D.speeds[Math.round(v)];seText(label,D.speed(speed));sl.setAttribute('aria-valuetext',String(speed));ready();});sl.setAttribute('aria-valuetext',String(speed));
    go=el('button',{class:'btn teal',type:'button',onclick:launch},D.go);bodies=el('div',{class:'mode-tabs se-bodies',role:'group','aria-label':'What is in the middle'});
    for(const [k,name] of D.bodies)bodies.append(el('button',{class:'chip',type:'button','data-k':k,onclick:()=>{if(fly||k===kind)return;SFX.tap();kind=k;ready();}},name));
    ctl.append(bodies,el('div',{class:'se-speed'},label,sl),go);
    cells={};low.append(el('div',{class:'sd-logtitle'},D.table),el('div',{class:'se-table',role:'table','aria-label':D.table},
      [el('div',{class:'se-row',role:'row'},el('span',{role:'columnheader'},'Speed'),D.speeds.map(s=>el('span',{role:'columnheader'},String(s)))),...D.bodies.map(([k,name])=>el('div',{class:'se-row',role:'row'},el('span',{role:'rowheader'},name),D.speeds.map(s=>cells[k+s]=el('b',{role:'cell'},'?'))))]));ready();}
  function ready(){rest=null;gone=false;trail.setAttribute('points','');[...bodies.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.k===kind)));st.paint();}
  function launch(){if(fly)return;SFX.tap();ready();const f=seThrow(speed,kind);fly={...f,t:0,i:0};run=SCI_CALM()?0:SE_PLAY;sl.disabled=go.disabled=true;[...bodies.children].forEach(b=>b.disabled=true);seText(cap,D.flying);if(SCI_CALM()){fly.i=fly.pts.length-1;look();land();}st.paint();}
  function land(){const f=fly;look();rest=f.pts[f.pts.length-1];gone=f.end==='in';fly=null;run=0;sl.disabled=go.disabled=false;[...bodies.children].forEach(b=>b.disabled=false);
    seen[kind][speed]=f.end;const c=cells[kind+speed];c.textContent=D.marks[f.end];c.className='se-'+D.marks[f.end];seText(cap,D.ends[kind][f.end]);look();
    if(!done){const v=D.speeds.find(s=>seen.star[s]==='in'&&seen.hole[s]&&seen.hole[s]!=='in');if(v!=null){done=true;seFacts(task,[D.done(v)]);say('cheer',D.doneHost);seStar('hole');}}}
  body.append(el('div',{class:'sd-stage se-stage'},st.box,ctl,cap,el('div',{class:'sd-side'},task)),low,el('p',{class:'sd-note'},D.scale));
  st.open();look();say('hero',D.startHost);
}

/* ---------- supernova ---------- */
/* kinds: 0 iron core, 1 silicon, 2 oxygen, 3 helium, 4 hydrogen; `made` specks are silicon that the blast turns into iron */
const SE_LAYER=[0,.13,.25,.4,.55,.8],SE_PART=[.1,.24,.5,.7,1];
function seNovaBuild(n){
  const rnd=sdRandom(1987),bell=()=>(rnd()+rnd()+rnd()+rnd()-2)/2,kind=new Uint8Array(n),made=new Uint8Array(n),P=new Float32Array(n*11);
  const arms=Array.from({length:26},()=>[rnd()*6.283,.7+.6*rnd()]);
  for(let i=0;i<n;i++){
    const u=rnd(),k=SE_PART.findIndex(v=>u<v),a=rnd()*6.28318,r=Math.sqrt(seMix(SE_LAYER[k]**2,SE_LAYER[k+1]**2,rnd())),o=i*11;kind[i]=k;made[i]=k===1&&rnd()<.5?1:0;
    const x=Math.cos(a)*r,y=Math.sin(a)*r;P[o]=x;P[o+1]=y;const q=k?.96:.22;P[o+2]=x*q;P[o+3]=y*q;
    if(!k){P[o+4]=P[o+6]=P[o+8]=x*.22;P[o+5]=P[o+7]=P[o+9]=y*.22;}
    else{const h=arms[Math.floor(rnd()*26)],b=rnd()<.55?h[0]+bell()*.16:a,f=(rnd()<.55?h[1]:1),d=(.34+.55*(r-.13)/.67+.1*bell())*f;
      P[o+4]=Math.cos(b)*d;P[o+5]=Math.sin(b)*d;const e=(.45+1.05*(r-.13)/.67+.2*bell())*f;P[o+6]=Math.cos(b+.06*bell())*e*1.15;P[o+7]=Math.sin(b+.06*bell())*e;
      const c=rnd()*6.283,m=rnd();let cx=.72,cy=0,rr;if(k>2){cx=-.68;rr=.5*Math.sqrt(m);}else rr=made[i]?.17*Math.sqrt(m):Math.sqrt(seMix(.17**2,.36**2,m));P[o+8]=cx+Math.cos(c)*rr;P[o+9]=cy+Math.sin(c)*rr;}
    P[o+10]=rnd();}
  return {n,kind,made,P};
}
const seNovaKind=(N,i,t)=>N.made[i]&&t>=1.6?0:N.kind[i];
function seNovaAt(N,i,t){const l=Math.min(3,Math.floor(t)),f=t-l,u=l===1?1-(1-f)**3:l===0?f**3:sdEase(f),o=i*11+l*2;return [seMix(N.P[o],N.P[o+2],u),seMix(N.P[o+1],N.P[o+3],u)];} // slow, then falls in; the blast starts fast
function seNova(body,guess){
  const D=SE_DATA.nova,N=seNovaBuild(SE_N),E=D.elements,C=E.map(e=>sdRgb(e.color)),last=4,white=[1,1,1];
  let t=0,pick=-1,tween=null,found=new Set(),done=0,ended=false;   // done: 1 shows the answer, 2 once he taps again
  const st=seStage({label:'A heavy star in five colored layers. Tap a layer to pick a speck.',at:()=>({t,pick,done,found:[...found],kind:pick<0?-1:seNovaKind(N,pick,t),place:pick<0?null:seNovaAt(N,pick,t)}),
    tick(dt){if(!tween)return false;tween.u=Math.min(1,tween.u+dt/1.3);t=seMix(tween.from,tween.to,tween.u);if(tween.u>=1){t=tween.to;tween=null;}words();return true;},
    tap(x,y){let b=0,bd=9;for(let i=0;i<st.count();i++){if(!N.kind[i]&&t>3.5)continue;const p=seNovaAt(N,i,t),d=(p[0]-x)**2+(p[1]-y)**2;if(d<bd){bd=d;b=i;}}pick=b;if(done)done=2;words();st.paint();},
    fill(F,n){const flash=Math.max(0,1-Math.abs(t-1.12)/.35),dim=t<2?1:t<3?seMix(1,.72,t-2):seMix(.72,1,t-3),core=t>3?1-sdEase((t-3)*2):1;
      for(let i=0;i<n;i++){const p=seNovaAt(N,i,t),k=N.kind[i];let c=C[k];if(N.made[i]&&t>1)c=seMix3(c,C[0],sdEase((t-1.2)/.6));if(flash)c=seMix3(c,white,flash*.85);if(!k&&t>1.5)c=seMix3(c,white,.7*core);
        sePut(F,i*12,p[0],p[1],(6.5+3*N.P[i*11+10])*(1+flash*.5),c,(k?.5+.3*N.P[i*11+10]:.75*core)*dim);}}});
  const ring=st.node('circle',{r:4.2,fill:'none',stroke:'#7FE9FF','stroke-width':1.8,opacity:0});
  const cap=el('div',{class:'status sd-cap','aria-live':'polite'}),task=el('div',{class:'factbox sd-result','aria-live':'polite'}),pct=el('span',{class:'sd-pct'}),list=el('div',{class:'se-found'});
  const go=x=>{t=Math.max(0,Math.min(last,SCI_CALM()?Math.round(x):x));words();st.paint();};
  const range=slider(0,100,.1,0,'Time, from the star to a new home',v=>{tween=null;go(v/100*last);});
  const jump=d=>{SFX.tap();const from=tween?tween.to:t,to=Math.max(0,Math.min(last,d>0?Math.floor(from+.02)+1:Math.ceil(from-.02)-1));if(SCI_CALM())return go(to);tween={from:t,to,u:0};st.wake();};
  const back=el('button',{class:'btn alt',type:'button',onclick:()=>jump(-1)},'Back'),next=el('button',{class:'btn teal',type:'button',onclick:()=>jump(1)},'Next');
  const chips=E.map(e=>{const name=el('span',{},'?');const c=el('div',{class:'se-el'},el('i',{style:`background:${e.color}`}),name);list.append(c);return name;});
  function words(){
    const i=Math.round(t),s=D.stops[i],p=Math.round(t/last*100);seText(cap,s.say);seText(pct,`Time ${p}%`);range.value=t/last*100;range.setAttribute('aria-valuetext',`${p} percent, ${s.name}`);back.disabled=t<=.001;next.disabled=t>=last-.001;
    if(pick>=0){const k=seNovaKind(N,pick,t),q=seNovaAt(N,pick,t);ring.setAttribute('cx',q[0]*100);ring.setAttribute('cy',-q[1]*100);ring.setAttribute('opacity',!N.kind[pick]&&t>3.4?0:1);found.add(k);chips.forEach((c,j)=>seText(c,found.has(j)?E[j].name:'?'));}
    if(t>=last-.001)ended=true;
    if(!done&&found.size===E.length&&ended){done=1;say('cheer',D.doneHost);seStar('nova');}
    const k=pick<0?-1:seNovaKind(N,pick,t),mine=pick<0?D.pick:`${E[k].name}. ${!N.kind[pick]?D.core:N.made[pick]&&k===0?D.made+' '+E[k].home:E[k].home}`;
    seFacts(task,done===1?[`You picked: “${D.choices[guess]}.”`,D.answer]:done?[mine]:[mine,found.size===E.length?D.end:pick<0?'':D.more(E.length-found.size)].filter(Boolean));
  }
  body.append(el('div',{class:'sd-stage'},st.box,el('div',{class:'sd-moves'},back,range,pct,next),cap,el('div',{class:'sd-side'},task)),el('div',{},el('div',{class:'sd-logtitle'},D.log),list),el('p',{class:'sd-note'},D.scale));
  st.open();words();say('hero',D.startHost);
}

/* ---------- nebula ---------- */
/* seven clumps, one in each of seven squares out of eight. The first three are thick and light up; the first is thickest. */
function seCloud(n,seed){
  const rnd=sdRandom(seed),bell=()=>(rnd()+rnd()+rnd()+rnd()-2)/2,cells=[0,1,2,3,4,5,6,7];for(let i=7;i>0;i--){const j=Math.floor(rnd()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]];}
  const L=cells.slice(0,7).map((c,i)=>({x:-1.1+(c%4)*.733+(rnd()-.5)*.24,y:(c<4?.46:-.46)+(rnd()-.5)*.26,w:[.16,.135,.125,.055,.05,.045,.04][i],s:i<3?.2:.24}));
  const P=new Float32Array(n*6);for(let i=0;i<n;i++){const o=i*6;let u=rnd(),k=0;while(k<7&&u>=L[k].w){u-=L[k].w;k++;}
    if(k<7){P[o]=L[k].x+bell()*L[k].s*1.7;P[o+1]=L[k].y+bell()*L[k].s*1.5;}else{P[o]=(rnd()-.5)*3.1;P[o+1]=(rnd()-.5)*2.1;}
    P[o+2]=k;P[o+3]=rnd();P[o+4]=rnd();}
  return {L,P};
}
const SE_STARS=[{r:9,c:'#BFD8FF'},{r:5.5,c:'#FFE9A8'},{r:5,c:'#FFC27A'}];
function seNebula(body){
  const D=SE_DATA.nebula,rose=sdRgb('#E07AB0'),blue=sdRgb('#7C8CF0'),hot=sdRgb('#FFD9A0');
  let seed=1+Math.floor(Math.random()*1e6),cloud=seCloud(SE_N,seed),t=0,to=0,rings=[],score=-1;
  const st=seStage({label:'A glowing cloud with thick and thin parts. Tap three spots where you think stars will light up.',at:()=>({t,rings:rings.length,score,lumps:cloud.L}),
    tick(dt){if(t>=to)return false;t=Math.min(to,t+dt*.62);show();if(t>=3&&score<0)finish();return true;},
    tap(x,y){if(to||score>=0)return;const i=rings.findIndex(r=>Math.hypot(r.x-x,r.y-y)<.12);if(i>=0){rings[i].node.remove();rings.splice(i,1);}else if(rings.length<3)rings.push({x,y,node:st.node('circle',{cx:x*100,cy:-y*100,r:13,fill:'none',stroke:'#7FE9FF','stroke-width':1.8})});show();},
    fill(F,n){const g=sdEase(t),b=sdEase(t-2),{L,P}=cloud,S=L[0];
      for(let i=0;i<n;i++){const o=i*6,k=P[o+2],thick=k<3;let x=P[o],y=P[o+1],c=seMix3(rose,blue,P[o+3]),a=.34+.2*P[o+4];
        if(thick){const f=P[o+4]<.4?.93:.45,u=1-g*f;x=L[k].x+(x-L[k].x)*u;y=L[k].y+(y-L[k].y)*u;c=seMix3(c,hot,g*.6);}
        if(b&&k!==1&&k!==2&&!(k===0&&P[o+4]<.4)){const dx=x-S.x,dy=y-S.y,d=Math.hypot(dx,dy)||.01,m=Math.sqrt(d*d+(b*(.34+.24*P[o+3]))**2)/d;x=S.x+dx*m;y=S.y+dy*m;}
        sePut(F,i*12,x,y,10+5*P[o+3],c,a);}}});
  const def=st.node('defs',{});def.innerHTML=SE_STARS.map((s,i)=>`<radialGradient id="seN${i}"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${s.c}"/><stop offset="1" stop-color="${s.c}" stop-opacity="0"/></radialGradient>`).join('');
  const lights=SE_STARS.map((s,i)=>st.node('circle',{fill:`url(#seN${i})`,r:0}));
  const cap=el('div',{class:'status sd-cap','aria-live':'polite'}),task=el('div',{class:'factbox sd-result','aria-live':'polite'}),go=el('button',{class:'btn teal',type:'button',onclick:()=>{SFX.tap();if(score>=0)return fresh();to=3;if(SCI_CALM()){t=3;finish();}show();st.paint();}},D.go);
  function show(){seText(cap,D.say[Math.min(3,Math.round(t))]);go.disabled=score<0&&(rings.length<3||to>0);seText(go,score<0?D.go:D.again);
    lights.forEach((n,i)=>{const L=cloud.L[i];n.setAttribute('cx',L.x*100);n.setAttribute('cy',-L.y*100);n.setAttribute('r',(SE_STARS[i].r*2*sdEase((t-1.2-.15*i)/.5)).toFixed(2));});
    seFacts(task,score<0?[to?D.say[1]:D.tap(3-rings.length)]:[D.score(score),D.why,D.outside]);}
  function finish(){score=[0,1,2].filter(i=>rings.some(r=>Math.hypot(r.x-cloud.L[i].x,r.y-cloud.L[i].y)<.28)).length;if(score===3){say('cheer',D.winHost);seStar('nebula');}else say('hint',D.hint);show();}
  function fresh(){rings.forEach(r=>r.node.remove());rings=[];score=-1;t=to=0;cloud=seCloud(SE_N,++seed);say('hero',D.startHost);show();st.paint();}
  body.append(el('div',{class:'prompt'},D.ask),el('div',{class:'sd-stage se-stage'},st.box,el('div',{class:'se-ctl'},go),cap,el('div',{class:'sd-side'},task)),el('p',{class:'sd-note'},D.scale));
  st.open();show();say('hero',D.startHost);
}
