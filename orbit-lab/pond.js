/* Pond (inside the Two Waves tab): a moving surface. Words are in pond-data.js; two-waves.js loads first.
   The water is a grid of 192 by 128 heights. Every step, each point is pulled toward the average of its four neighbors: that one
   rule makes rings, crossings, quiet lines and echoes, so nothing here is drawn by hand. Steps are always 1/120 of a second,
   however fast the screen is. The pond is 3 wide and 2 deep, with 0,0 in the middle, seen from a tilt.
   The graphics chip draws the surface; without it, an ordinary canvas draws the same water in bigger tiles.
   When the water is still, nothing runs. */
const PD_W=192,PD_H=128,PD_CELL=1/64,PD_SPEED=.6,PD_DT=1/120,PD_LONG=.3,PD_DIPS=[[-.35,0],[.35,0]];
const PD_STATS={made:0,freed:0,draws:0,mode:''};
const PD_VIEW={s:.866,c:.5,D:4,f:3.4,up:.09};   // tilt, distance and zoom of the eye
function pdSeen(x,y,z){const V=PD_VIEW,d=V.D+y*V.c-z*V.s;return [V.f*x/d,V.f*(y*V.s+z*V.c)/d+V.up];}
function pdUnder(X,Y){const V=PD_VIEW,q=Y-V.up,y=q*V.D/(V.f*V.s-q*V.c);return [X*(V.D+y*V.c)/V.f,y];}   // which spot of flat water is under a finger

function pdPool(){
  const N=PD_W*PD_H,soak=new Float32Array(N),pull=(PD_SPEED*PD_DT/PD_CELL)**2;let u=new Float32Array(N),p=new Float32Array(N),q=new Float32Array(N),t=0,dip=false,phase=0;const swing=new Float32Array(N);
  const at=(x,y)=>Math.max(1,Math.min(PD_W-2,Math.round((x+1.5)/PD_CELL-.5)))+PD_W*Math.max(1,Math.min(PD_H-2,Math.round((y+1)/PD_CELL-.5)));
  const spot=(x,y,r,f)=>{const cx=(x+1.5)/PD_CELL-.5,cy=(y+1)/PD_CELL-.5,R=Math.ceil(r/PD_CELL);for(let j=Math.max(0,Math.floor(cy-R));j<=Math.min(PD_H-1,cy+R);j++)for(let i=Math.max(0,Math.floor(cx-R));i<=Math.min(PD_W-1,cx+R);i++)f(j*PD_W+i,((i-cx)**2+(j-cy)**2)*PD_CELL**2);};
  function edges(walls){for(let j=0;j<PD_H;j++)for(let i=0;i<PD_W;i++){const d=Math.max(0,1-Math.min(i,j,PD_W-1-i,PD_H-1-j)/24);soak[j*PD_W+i]=.0016+(walls?0:.14*d*d);}}edges(false);
  function step(){
    if(dip){phase+=2*Math.PI*PD_SPEED/PD_LONG*PD_DT;const a=.0021*Math.sin(phase);for(const [x,y] of PD_DIPS)spot(x,y,.12,(k,d)=>u[k]+=a*Math.exp(-d/.0032));}
    for(let j=0;j<PD_H;j++){const o=j*PD_W,up=j?-PD_W:0,dn=j<PD_H-1?PD_W:0;
      for(let i=0;i<PD_W;i++){const k=o+i,h=u[k],n=h+(h-p[k])*(1-soak[k])+pull*(u[k+(i?-1:0)]+u[k+(i<PD_W-1?1:0)]+u[k+up]+u[k+dn]-4*h);q[k]=n;const a=n<0?-n:n,s=swing[k]*.992;swing[k]=a>s?a:s;}}
    const w=p;p=u;u=q;q=w;t+=PD_DT;}
  return {step,edges,at,get u(){return u;},get t(){return t;},swing,
    get dip(){return dip;},set dip(on){dip=on;if(on)phase=0;},
    pebble(x,y){spot(x,y,.3,(k,d)=>{const a=-.3*(1-d/.0072)*Math.exp(-d/.0072);u[k]+=a;p[k]+=a;});},   // as much water goes up as down
    height:(x,y)=>u[at(x,y)],
    slope(x,y){const k=at(x,y);return [(u[k+1]-u[k-1])/(2*PD_CELL),(u[k+PD_W]-u[k-PD_W])/(2*PD_CELL)];},
    still(){if(dip)return false;for(let k=0;k<N;k++)if(u[k]>.0025||u[k]<-.0025)return false;return true;},
    flat(){u.fill(0);p.fill(0);},calm(){u.fill(0);p.fill(0);swing.fill(0);dip=false;t=0;}};
}
/* 0 is perfectly still, 1 is as strong as anywhere near this spot */
function pdBusy(pool,x,y){let m=1e-9;for(let a=0;a<24;a++)for(const r of [.06,.12,.18,.24])m=Math.max(m,pool.swing[pool.at(x+r*Math.cos(a/24*6.2832),y+r*Math.sin(a/24*6.2832))]);return pool.swing[pool.at(x,y)]/Math.max(m,.004);}

/* ---------- drawing ---------- */
const PD_VERT=`#version 300 es
precision highp float;precision highp int;
uniform highp sampler2D uH;uniform vec4 uV;uniform float uUp;out vec3 vN;out float vZ;
float H(ivec2 p){return texelFetch(uH,clamp(p,ivec2(0),ivec2(${PD_W-1},${PD_H-1})),0).r;}
void main(){
  ivec2 p=ivec2(gl_VertexID%${PD_W},gl_VertexID/${PD_W});float z=H(p);vec2 q=vec2(float(p.x)/${PD_W-1}.*3.-1.5,float(p.y)/${PD_H-1}.*2.-1.);
  vN=vec3((H(p-ivec2(1,0))-H(p+ivec2(1,0)))*32.,(H(p-ivec2(0,1))-H(p+ivec2(0,1)))*32.,1.);vZ=z;
  float d=uV.z+q.y*uV.y-z*uV.x;gl_Position=vec4(uV.w*q.x/1.5,uV.w*(q.y*uV.x+z*uV.y)+uUp*d,(d-4.)*.5*d,d);
}`;
const PD_FRAG=`#version 300 es
precision highp float;in vec3 vN;in float vZ;out vec4 o;
void main(){
  vec3 n=normalize(vN),l=normalize(vec3(-.45,.6,.75)),e=normalize(vec3(0.,-.5,.866));
  vec3 c=mix(vec3(.05,.17,.36),vec3(.10,.42,.60),clamp(.5+vZ*9.,0.,1.));c=mix(c,vec3(.62,.93,.98),clamp(vZ*9.-.28,0.,.75));
  float s=pow(max(dot(reflect(-l,n),e),0.),42.);c*=.62+.5*max(dot(n,l),0.);o=vec4(c+s*vec3(.75,.85,.9),1.);
}`;
function pdGL(canvas,onLost){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,depth:true,powerPreference:'low-power'});if(!gl)return null;
  const made=[],keep=(o,del)=>{if(!o)throw new Error('Pond: no graphics memory');PD_STATS.made++;made.push([o,del]);return o;};PD_STATS.made++;
  const lost=e=>{e.preventDefault();onLost();};canvas.addEventListener('webglcontextlost',lost);let open=true;
  const free=()=>{if(!open)return;open=false;canvas.removeEventListener('webglcontextlost',lost);for(const [o,del] of made){gl[del](o);PD_STATS.freed++;}
    const x=gl.getExtension('WEBGL_lose_context');if(x&&!gl.isContextLost())x.loseContext();canvas.width=canvas.height=1;PD_STATS.freed++;};
  try{
    const prog=keep(gl.createProgram(),'deleteProgram');
    for(const [type,src] of [[gl.VERTEX_SHADER,PD_VERT],[gl.FRAGMENT_SHADER,PD_FRAG]]){const sh=keep(gl.createShader(type),'deleteShader');gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));gl.attachShader(prog,sh);}
    gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
    gl.bindVertexArray(keep(gl.createVertexArray(),'deleteVertexArray'));
    const I=new Uint16Array((PD_W-1)*(PD_H-1)*6);let n=0;for(let j=0;j<PD_H-1;j++)for(let i=0;i<PD_W-1;i++){const a=j*PD_W+i,b=a+PD_W;I[n++]=a;I[n++]=a+1;I[n++]=b;I[n++]=b;I[n++]=a+1;I[n++]=b+1;}
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,keep(gl.createBuffer(),'deleteBuffer'));gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);
    gl.bindTexture(gl.TEXTURE_2D,keep(gl.createTexture(),'deleteTexture'));gl.texStorage2D(gl.TEXTURE_2D,1,gl.R32F,PD_W,PD_H);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    const V=PD_VIEW;gl.uniform4f(gl.getUniformLocation(prog,'uV'),V.s,V.c,V.D,V.f);gl.uniform1f(gl.getUniformLocation(prog,'uUp'),V.up);gl.enable(gl.DEPTH_TEST);gl.clearColor(.027,.039,.122,1);
    return {free,size(w,h){const r=Math.min(1.5,window.devicePixelRatio||1);canvas.width=Math.max(1,Math.round(w*r));canvas.height=Math.max(1,Math.round(h*r));gl.viewport(0,0,canvas.width,canvas.height);},
      draw(u){gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,PD_W,PD_H,gl.RED,gl.FLOAT,u);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_SHORT,0);}};
  }catch(e){free();return null;}
}
/* the plain version: tiles of 4 by 4 heights, back row first */
function pdFlat(canvas){
  const g=canvas.getContext('2d');return {free(){canvas.width=canvas.height=1;},size(w,h){canvas.width=Math.round(w);canvas.height=Math.round(h);},
    draw(u){const W=canvas.width,H=canvas.height,S=4,at=(i,j)=>{i=Math.min(PD_W-1,i);j=Math.min(PD_H-1,j);const z=u[j*PD_W+i],p=pdSeen(i/(PD_W-1)*3-1.5,j/(PD_H-1)*2-1,z);return [(p[0]/1.5+1)/2*W,(1-p[1])/2*H,z];};
      g.fillStyle='#070A1F';g.fillRect(0,0,W,H);
      for(let j=PD_H-S;j>=0;j-=S)for(let i=0;i<PD_W;i+=S){const a=at(i,j),b=at(i+S,j),c=at(i+S,j+S),d=at(i,j+S),k=Math.max(0,Math.min(1,.5+a[2]*9)),l=Math.max(0,Math.min(.75,a[2]*9-.28)),m=(x,y,z)=>Math.round(((x+(y-x)*k)*(1-l)+z*l)*235);
        g.fillStyle=g.strokeStyle=`rgb(${m(.05,.10,.62)},${m(.17,.42,.93)},${m(.36,.60,.98)})`;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.closePath();g.fill();g.stroke();}}};
}

/* ---------- the tab ---------- */
function startPond(body){
  const D=POND,go=(job,g)=>{SFX.tap();pdScene(body,job,g);};
  body.append(el('div',{class:'prompt'},D.ask),el('div',{class:'bb-choices'},D.choices.map((c,i)=>el('button',{class:'btn alt',type:'button',onclick:()=>go('leaf',i)},c))));
  if(sciState('mission').pond)body.append(el('div',{},el('button',{class:'btn teal',type:'button',onclick:()=>go('free',0)},D.play)));
  say('hero',D.askHost);
}
function pdScene(body,job,guess){
  const D=POND,calm=SCI_CALM(),pool=pdPool(),NS='http://www.w3.org/2000/svg';
  let view=null,off=false,raf=0,prev=0,left=0,dirty=true,leaf=[.55,.15],since=-1,told=false,tries=0,quiet=0,walls=false,dipTill=0,pick=-1,dipChip=null;
  const past=[]; // the leaf's height, for the strip: [time, height]
  const box=el('div',{class:'sky sd-box',role:'img','aria-label':'A pond with a floating leaf. Tap the water.'}),svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','-150 -100 300 200');svg.setAttribute('class','sd-svg se-top');svg.setAttribute('aria-hidden','true');
  const node=(tag,a,into=svg)=>{const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);into.append(e);return e;};
  const rods=PD_DIPS.map(()=>{const g=node('g',{opacity:0});node('line',{x1:0,y1:-46,x2:0,y2:0,stroke:'#C3CBEE','stroke-width':2.4},g);node('circle',{r:4.6,fill:'#F9A66C',stroke:'#05060F','stroke-width':1.4},g);return g;});
  const boat=node('g',{});node('path',{d:'M-10 0C-6 -6 4 -6 10 0C4 6 -6 6 -10 0Z',fill:'#FFD23F',stroke:'#05060F','stroke-width':1.4},boat);node('path',{d:'M-14 1L7 0',fill:'none',stroke:'#7A5A00','stroke-width':1.3},boat);
  const strip=el('canvas',{class:'pd-strip','aria-hidden':'true'}),cap=el('div',{class:'status sd-cap','aria-live':'polite'}),task=el('div',{class:'factbox sd-result','aria-live':'polite'}),ctl=el('div',{class:'se-ctl'});
  const tell=(...a)=>{task.textContent='';task.append(...a.map(x=>typeof x==='string'?el('p',{},x):x));},btn=(t,f,c='teal')=>el('button',{class:'btn '+c,type:'button',onclick:()=>{SFX.tap();f();}},t);
  const set=(...b)=>{ctl.textContent='';ctl.append(...b);if(calm)ctl.append(btn(D.step,()=>{for(let i=0;i<36;i++)advance();dirty=true;wake();},'alt'));};
  function advance(){if(pool.dip&&pool.t>=dipTill&&!calm){pool.dip=false;if(dipChip)dipChip.setAttribute('aria-pressed','false');}pool.step();const h=pool.height(...leaf);past.push([pool.t,h]);while(past.length&&past[0][0]<pool.t-6)past.shift();
    if(Math.abs(h)>.004&&since>=0&&!quiet)quiet=pool.t;  // the ring has reached the leaf
    if(!told&&job==='leaf'&&quiet&&pool.t-quiet>2.4)solved(D.leafWhy,D.leafCheer,()=>rings());
    if(!told&&job==='rings'&&since>=0&&pool.t-since>3.6){solved(D.ringsWhy,null,()=>quietJob());ctl.append(btn(D.again,both,'alt'));}}
  function solved(why,cheer,next){told=true;SFX.ok();if(cheer)say('cheer',cheer);else sayLine('cheer');const c=(job==='leaf'?D.choices[guess]:D.ringsChoices[pick]);tell(D.picked(c),why);if(job==='leaf')cap.textContent=D.tap;set(btn(D.next,next));}
  const waiting=()=>!told&&since>=0&&(job==='leaf'||job==='rings');   // the water may look still before the answer is due
  const rest=()=>!waiting()&&pool.still();
  function wake(){if(!raf&&!off&&!document.hidden)raf=requestAnimationFrame(frame);}
  function frame(now){raf=0;if(off)return;if(!box.isConnected)return twStop();
    const still=rest();
    if(!calm&&!still){left=Math.min(.1,left+(prev?(now-prev)/1000:PD_DT*2));while(left>=PD_DT){advance();left-=PD_DT;}dirty=true;}
    prev=now;if(dirty){dirty=false;view.draw(pool.u);marks();PD_STATS.draws++;}
    if(!calm&&!rest())wake();else{prev=0;left=0;if(!calm&&!still){pool.flat();dirty=true;wake();}}}
  function marks(){
    const z=pool.height(...leaf),p=pdSeen(leaf[0],leaf[1],z),s=pool.slope(...leaf),k=PD_VIEW.D/(PD_VIEW.D+leaf[1]*PD_VIEW.c);
    boat.setAttribute('transform',`translate(${(p[0]*100).toFixed(2)} ${(-p[1]*100).toFixed(2)}) rotate(${Math.max(-30,Math.min(30,-Math.atan(s[0])*57.3)).toFixed(1)}) scale(${k.toFixed(3)})`);
    rods.forEach((g,i)=>{const [x,y]=PD_DIPS[i],q=pdSeen(x,y,pool.height(x,y));g.setAttribute('opacity',pool.dip?1:0);g.setAttribute('transform',`translate(${(q[0]*100).toFixed(2)} ${(-q[1]*100).toFixed(2)})`);});
    const r=Math.min(2,window.devicePixelRatio||1),w=strip.clientWidth,h=strip.clientHeight;if(!w)return;if(strip.width!==Math.round(w*r)){strip.width=Math.round(w*r);strip.height=Math.round(h*r);}
    const g=strip.getContext('2d');g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);g.strokeStyle='#5D6BA8';g.lineWidth=1;g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();
    g.strokeStyle='#FFD23F';g.lineWidth=3;g.lineJoin='round';g.beginPath();past.forEach(([t,v],i)=>{const x=w-6-(pool.t-t)/6*(w-6),y=h/2-Math.max(-1,Math.min(1,v/.06))*(h/2-4);i?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();
    g.fillStyle='#FFD23F';g.beginPath();g.arc(w-6,h/2-Math.max(-1,Math.min(1,z/.06))*(h/2-4),4.5,0,7);g.fill();}
  function pebble(x,y){pool.pebble(x,y);if(since<0)since=pool.t;dirty=true;wake();}
  function tap(x,y){if(Math.abs(x)>1.5||Math.abs(y)>1)return;x=Math.max(-1.4,Math.min(1.4,x));y=Math.max(-.9,Math.min(.9,y));SFX.tap();
    if(job==='quiet'){leaf=[x,y];past.length=0;if(!pool.dip)dips(true);dipTill=pool.t+30;dirty=true;return wake();}
    if(job==='rings'){if(since<0)return;}
    pebble(x,y);if(job==='leaf'&&!told)cap.textContent=D.watch;}
  const dips=on=>{pool.dip=on;dipTill=pool.t+30;dirty=true;wake();};
  const fresh=()=>{pool.calm();past.length=0;since=-1;told=false;quiet=0;dirty=true;wake();};
  const both=()=>{const was=told;fresh();told=was;for(const x of [-.7,.7])pool.pebble(x,0);since=pool.t;cap.textContent=D.ringsWatch;wake();};
  function rings(){job='rings';fresh();leaf=[0,.62];cap.textContent=D.ringsAsk;say('hero',D.ringsHost);set();tell(el('div',{class:'tw-chips'},D.ringsChoices.map((c,i)=>el('button',{class:'chip',type:'button',onclick:()=>{SFX.tap();pick=i;tell(D.picked(c));set(btn(D.drop,both));}},c))));}
  function quietJob(){job='quiet';fresh();leaf=[0,-.55];tries=0;tell(D.quietAsk);cap.textContent=D.quietTap;say('hero',D.quietHost);set(btn(D.check,check));dips(true);}
  function check(){
    if(told)return;if(!pool.dip){dips(true);return say('hint',D.wait);}
    if(pool.swing[pool.at(0,.6)]<.004)return say('hint',D.wait);
    if(Math.abs(leaf[0])>1.2||Math.abs(leaf[1])>.78)return say('hint',D.edge);
    const b=pdBusy(pool,...leaf);if(b>.38){tries++;SFX.no();return say(tries>1?'hint':'enc',(b<.6?D.close:D.far)+(tries>1?' '+D.hint:''));}
    told=true;SFX.ok();say('cheer',D.quietCheer);tell(D.quietWhy);const s=sciState('mission');if(!s.pond){s.pond=true;award(1);$('#starCount').textContent=S.stars;}set(btn(D.free,free));}
  function free(){job='free';fresh();leaf=[.55,.15];told=true;tell(D.freeSay);cap.textContent=D.tap;say('hero',D.freeHost);
    const chip=(t,f)=>{const b=el('button',{class:'chip',type:'button','aria-pressed':'false',onclick:()=>{SFX.tap();b.setAttribute('aria-pressed',String(f()));}},t);return b;};
    const d=dipChip=chip(D.dippers,()=>{dips(!pool.dip);return pool.dip;});
    set(d,chip(D.walls,()=>{walls=!walls;pool.edges(walls);return walls;}),btn(D.calm,()=>{fresh();told=true;d.setAttribute('aria-pressed','false');},'alt'));}
  const fit=()=>{if(off||!view)return;view.size(box.clientWidth,box.clientHeight);dirty=true;wake();},watch=new ResizeObserver(fit),hid=()=>{cancelAnimationFrame(raf);raf=0;prev=0;left=0;if(!document.hidden){dirty=true;wake();}};
  const canvasIn=()=>{const c=el('canvas',{class:'sd-canvas','aria-hidden':'true'});box.prepend(c);return c;};
  function plain(){if(off)return;if(view)view.free();box.querySelectorAll('canvas').forEach(c=>c.remove());PD_STATS.mode='flat';view=pdFlat(canvasIn());fit();}
  box.addEventListener('click',e=>{const r=box.getBoundingClientRect();tap(...pdUnder(((e.clientX-r.left-box.clientLeft)/box.clientWidth*2-1)*1.5,1-(e.clientY-r.top-box.clientTop)/box.clientHeight*2));});
  body.textContent='';
  body.append(el('div',{class:'sd-stage se-stage'},box,ctl,cap,el('div',{class:'sd-side pd-side'},task,el('div',{},el('div',{class:'sd-logtitle'},D.strip),strip))),el('p',{class:'sd-note'},D.note));
  box.append(svg);document.addEventListener('visibilitychange',hid);
  twLive={at:()=>({job,told,leaf:[...leaf],t:pool.t,dip:pool.dip,running:!!raf,busy:pdBusy(pool,...leaf),leafSwing:pool.swing[pool.at(...leaf)]}),
    stop(){off=true;cancelAnimationFrame(raf);raf=0;watch.disconnect();document.removeEventListener('visibilitychange',hid);if(view)view.free();view=null;strip.width=strip.height=1;}};
  view=pdGL(canvasIn(),plain);PD_STATS.mode='webgl';if(!view)plain();watch.observe(box);
  if(job==='free')free();else{tell(D.picked(D.choices[guess]),D.tap);cap.textContent=D.tap;set();say('hero',D.leafHost);}
  fit();window.scrollTo(0,0);
}
