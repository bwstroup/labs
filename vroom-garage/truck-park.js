/* Vroom Garage · Truck Park (2027-01-01). Loaded on demand when Everett opens the Truck Park tile.
   The monster truck course drawn for the backyard ("Hillside truck park" in 3D Builds), at Everett's rules:
   one big pedal, no reading, no timer, the truck cannot fall off. Hold to go, let go to stop.
   Start tower, long ramp, jump, banked turn, bridge, log arena. Sizes are the real ones at 4 inches to one unit,
   except the arena, which is longer here so five crush cars fit in a row.
   Each run adds one car to crush, 1 to 5, and each car is counted aloud as it goes flat.
   Uses the helpers index.html passes in window.__vgTP. */
(function(){
const V=window.__vgTP||{},{$,$$,say,sayN,sfx,AU,store,E}=V;

/* ---------- pure parts (checked by tests/truck-park-check.js) ---------- */
const IN=1/4,LIFT=2;                                  // inches to units; LIFT keeps the lawn out of the shader's floor shade
const G=(x,y,z)=>[x*IN,z*IN+LIFT,-y*IN];              // design axes (x right, y uphill, z up) to screen axes
const AX=1.55,R0=.84;                                 // half wheelbase and tire radius of the monster trucks
const LAPS=5,CAR_W=1.7,CAR_H=1.05,FLAT_H=.34,GAP=4.2,DS=.05;
const X0=-34.75,Z_TOP=47,Z_JUMP=25.95,Z_TURN=15.015,Z_SAND=3.016,Y_LANE=-72.6,X_SAND=20.25;
const ground=y=>y<=-36?1.5:1.5+(Math.min(y,150)+36)*.2285;   // lawn height in inches at design y
/* height of the kicker, tabletop and landing above the jump deck, in inches, by distance along the deck */
const hump=d=>d<=3||d>=40.25?0:d<18.6?(d-3)/15.6*3:d<=22.25?3:(40.25-d)/18*3;
function buildPath(){
  const P=[];const add=(x,y,z,k)=>P.push({g:G(x,y,z),k});
  const line=(a,b,k,f)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.ceil(L*IN/DS);
    for(let i=0;i<n;i++){const t=i/n;add(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t+(f?f(L*t):0),k)}};
  line([X0,94,Z_TOP],[X0,70,Z_TOP],'tower');
  line([X0,70,Z_TOP],[X0,1.146,Z_JUMP],'ramp');
  line([X0,1.146,Z_JUMP],[X0,-57.85,Z_TURN],'jump',hump);
  const cx=X0+14,cy=Y_LANE+14,n=Math.ceil(14*Math.PI/2*IN/DS);
  line([X0,-57.85,Z_TURN],[X0,cy,Z_TURN],'turn');
  for(let i=0;i<n;i++){const a=Math.PI+Math.PI/2*i/n;add(cx+14*Math.cos(a),cy+14*Math.sin(a),Z_TURN,'turn')}
  line([cx,Y_LANE,Z_TURN],[X_SAND,Y_LANE,Z_SAND],'bridge');
  line([X_SAND,Y_LANE,Z_SAND],[X_SAND+34.6/IN,Y_LANE,Z_SAND],'arena');
  let s=0;P.forEach((p,i)=>{if(i)s+=Math.hypot(p.g[0]-P[i-1].g[0],p.g[2]-P[i-1].g[2]);p.s=s});   // s is measured flat, like a map
  return P}
const PATH=buildPath(),LEN=PATH[PATH.length-1].s;
function at(s){s=Math.max(0,Math.min(LEN,s));let a=0,b=PATH.length-1;while(b-a>1){const m=(a+b)>>1;if(PATH[m].s<=s)a=m;else b=m}
  const p=PATH[a],q=PATH[b],t=q.s>p.s?(s-p.s)/(q.s-p.s):0;return {x:p.g[0]+(q.g[0]-p.g[0])*t,y:p.g[1]+(q.g[1]-p.g[1])*t,z:p.g[2]+(q.g[2]-p.g[2])*t,k:p.k}}
const SAND=PATH.find(p=>p.k==='arena').s,START=3.3,CAR1=SAND+8,FINISH=CAR1+GAP*(LAPS-1)+6;
const carS=i=>CAR1+i*GAP;                             // where car i (0 first) sits along the path
/* how high a wheel sits on top of the cars at s; flat[i] is true once car i is crushed */
function carTop(s,n,flat){for(let i=0;i<n;i++){const d=Math.abs(s-carS(i)),h=flat[i]?FLAT_H:CAR_H,w=CAR_W/2;
    if(d<w+.75)return h*(d<w-.1?1:.5+.5*Math.cos(Math.PI*(d-w+.1)/.85))}return 0}
const LIP=PATH.find(p=>p.k==='jump').s+18.6*IN*.983;   // top of the kicker: a rolling wheel gets a springy lift here, so the hop is easy to see
const TOP={tower:5,ramp:6.5,jump:8.5,turn:4.6,bridge:6,arena:4.3};
/* one step of the drive. Two axles fall and ride on their own, which makes the pitch, the hop and the landing real */
function newRun(lap){const s=START,y=at(s).y;return {lap,s,v:0,f:{y,vy:0,air:false},b:{y,vy:0,air:false},flat:Array(LAPS).fill(false),count:0,done:false,maxAir:0,ev:[]}}
function step(r,dt,go){r.ev.length=0;
  const top=at(r.s+AX).k,want=go&&!r.done?TOP[top]:0,rate=want>r.v?4.2:(go?6:9);
  r.v+=Math.max(-rate*dt,Math.min(rate*dt,want-r.v));
  const inAir=r.f.air&&r.b.air;if(inAir&&!go)r.v=Math.max(r.v,3);   // letting go in mid-hop still lands past the jump
  r.s=Math.min(r.s+r.v*dt,FINISH);
  for(const [ax,ds] of [[r.f,AX],[r.b,-AX]]){const s=r.s+ds,g=at(s).y+carTop(s,r.lap,r.flat),e=.08,g2=at(s+e).y+carTop(s+e,r.lap,r.flat),slope=(g2-g)/e*r.v;
    const b4=s-r.v*dt;if(r.v>3&&b4<LIP&&s>=LIP){ax.vy=slope+.36*r.v;ax.y=g+.001}
    ax.vy-=12*dt;ax.y+=ax.vy*dt;
    if(ax.y<=g){if(ax.air&&ax.vy<slope-1.2)r.ev.push(['land',slope-ax.vy]);ax.y=g;ax.vy=Math.min(slope,3.5);ax.air=false}
    else{if(ax.y-g>.03)ax.air=true;if(ds>0||r.f.air)r.maxAir=Math.max(r.maxAir,ax.y-g)}}
  for(let i=0;i<r.lap;i++)if(!r.flat[i]&&r.s+AX>=carS(i)-.1){r.flat[i]=true;r.count++;r.ev.push(['crush',r.count])}
  if(!r.done&&r.s>=FINISH-.01){r.done=true;r.v=0;r.ev.push(['finish',r.lap])}
  return r}
window.TruckPark={at,step,newRun,carS,ground,hump,carTop,PATH,LEN,SAND,FINISH,START,LAPS,AX,TOP,start,leave};
if(!E)return;

/* ---------- the course, drawn once ---------- */
const {T,mat:M,rbox,cyl,sphere,plane,Node}=E,PI=Math.PI;
const CARS=['#e23b2e','#2f6fe4','#ffc21a','#25b06d','#8a4fd3'];
const C={m:null,rend:null,cars:[],sh:[]};
function canvasOf(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));return c}
function numberMat(n){return M({map:canvasOf(128,128,x=>{x.fillStyle='#fff';x.beginPath();x.arc(64,64,60,0,7);x.fill();x.fillStyle='#15202a';x.font='800 104px "Saira Condensed","Arial Narrow",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(n,64,70)}),rough:.5})}
function course(){
  const root=new Node(),wood=[M({c:'#cf9f63',rough:.75}),M({c:'#c39156',rough:.78}),M({c:'#d8ab71',rough:.75})],post=M({c:'#9c6f3e',rough:.85}),curb=M({c:'#e9b93a',rough:.6}),
    grass=M({c:'#5f9a3c',rough:1}),grass2=M({c:'#6ba945',rough:1}),sand=M({c:'#e3c58c',rough:1}),bark=M({c:'#8a5b34',rough:.95}),cut=M({c:'#e0b983',rough:.8}),red=M({c:'#d7352a',rough:.55}),leaf=M({c:'#3f7f35',rough:1}),leaf2=M({c:'#4f9440',rough:1});
  const put=(m,g,x,y,z,ry=0,rz=0)=>root.add(m,g,T(x,y,z,0,ry,rz));
  const beam=(m,a,b,w,h,drop=0)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...d);put(m,rbox(L,h,w,.04,1),(a[0]+b[0])/2,(a[1]+b[1])/2-drop,(a[2]+b[2])/2,Math.atan2(-d[2],d[0]),Math.asin(d[1]/L))};
  const leg=(x,y,z)=>{const t=G(x,y,z-1),g=G(x,y,ground(y)-3),h=t[1]-g[1];if(h>.1)put(post,rbox(.5,h,.5,.04,1),t[0],g[1]+h/2,t[2])};
  /* lawn: mowed stripes that follow the hill */
  {const ys=[260,150];for(let y=130;y>=-36;y-=18.444)ys.push(y);ys.push(-80,-130,-190,-260);
   for(let i=0;i<ys.length-1;i++){const a=ys[i],b=ys[i+1],p0=G(-360,a,ground(a)),p1=G(560,b,ground(b)),sl=ground(a)-ground(b),n=Math.hypot(a-b,sl)||1,N=[0,(a-b)/n,sl/n];
     root.add(i%2?grass:grass2,{p:[p0[0],p0[1],p0[2],p1[0],p0[1],p0[2],p1[0],p1[1],p1[2],p0[0],p1[1],p1[2]],n:[...N,...N,...N,...N],u:[0,0,1,0,1,1,0,1],i:[0,2,1,0,3,2]})}}
  /* a wooden deck: planks across, curbs along both edges */
  const deck=(a,b,w,opt={})=>{const A=G(...a),B=G(...b),d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],L=Math.hypot(...d),n=Math.round(L/.92),ry=Math.atan2(-d[2],d[0]),rz=Math.asin(d[1]/L),hw=w*IN/2;
    for(let i=0;i<n;i++){const t=(i+.5)/n;put(wood[(i*7)%3],rbox(L/n-.05,.19,hw*2,.03,1),A[0]+d[0]*t,A[1]+d[1]*t-.1,A[2]+d[2]*t,ry,rz)}
    const nx=-d[2]/Math.hypot(d[0],d[2]),nz=d[0]/Math.hypot(d[0],d[2]);
    for(const s of [1,-1]){const o=s*(hw-.16),q=p=>[p[0]+nx*o,p[1],p[2]+nz*o];beam(post,q(A),q(B),.36,.8,.58);if(opt.curb!==false)beam(curb,q(A),q(B),.32,.34,-.16)}};
  deck([X0,94,Z_TOP],[X0,70,Z_TOP],26);deck([X0,70,Z_TOP],[X0,1.146,Z_JUMP],18.5);deck([X0,1.146,Z_JUMP],[X0,-57.85,Z_TURN],18.5);
  for(const s of [1,-1]){leg(X0+s*11,90,Z_TOP);leg(X0+s*11,73,Z_TOP);leg(X0+s*9,36,36.5);leg(X0+s*9,2,Z_JUMP);leg(X0+s*9,-28,20.5)}
  /* tower back wall with the start flag */
  for(let i=0;i<7;i++){const g=G(X0-11.4+i*3.8,95,Z_TOP+6);put(wood[i%3],rbox(.88,3.4,.19,.04,1),g[0],g[1],g[2])}
  {const g=G(X0-12,95,Z_TOP+18);put(post,cyl(.11,6.5,.02),g[0],g[1],g[2]);put(red,rbox(2.2,1.3,.06,.03,1),g[0]+1.15,g[1]+2.5,g[2])}
  /* the jump: red kicker, tabletop and landing, as thin slats that follow the hump */
  {const L=60,N=27,dz=(Z_TURN-Z_JUMP)/L,dy=(-57.85-1.146)/L;for(let i=0;i<N;i++){const d0=3+37.25*i/N,d1=3+37.25*(i+1)/N,pt=d=>G(X0,1.146+dy*d,Z_JUMP+dz*d+hump(d));beam(i%2?red:cut,pt(d0),pt(d1),3.55,.2,.1);
     const h=hump((d0+d1)/2)*IN;if(h>.15)for(const s of [1,-1]){const a=G(X0+s*6.6,1.146+dy*d0,Z_JUMP+dz*d0),b=G(X0+s*6.6,1.146+dy*d1,Z_JUMP+dz*d1);beam(cut,a,b,.18,h,-h/2)}}}
  /* the banked turn */
  {const cx=X0+14,cy=Y_LANE+14,N=8;for(let i=0;i<N;i++){const y=cy+.6-i*28/N-1.75,a=G(cx-28.5,y,Z_TURN),b=G(cx+1,y,Z_TURN);beam(wood[i%3],a,b,28/N*IN-.05,.19,.1)}
   for(const [x,y] of [[cx-26,cy-3],[cx-26,cy-25],[cx-2,cy-25],[cx-2,cy-3]])leg(x,y,Z_TURN);
   for(const a of [193,209,225,241,257]){const t=a*PI/180,g=G(cx+22.4*Math.cos(t),cy+22.4*Math.sin(t),Z_TURN+2.9);put(a===225?red:curb,rbox(.2,1.75,1.62,.04,1),g[0],g[1],g[2],t,-.5)}}
  /* the bridge: higher rails on posts */
  deck([X0+15,Y_LANE,Z_TURN],[X_SAND,Y_LANE,Z_SAND],18,{curb:false});
  for(const s of [1,-1]){beam(curb,G(X0+15,Y_LANE+s*8.6,Z_TURN+5),G(X_SAND-2,Y_LANE+s*8.6,Z_SAND+5.6),.24,.3);for(let i=0;i<5;i++){const t=i/4.3,x=X0+15+(X_SAND-X0-15)*t,z=Z_TURN+(Z_SAND-Z_TURN)*t,g=G(x,Y_LANE+s*8.6,z+2.2);put(post,rbox(.28,1.5,.28,.03,1),g[0],g[1],g[2])}}
  /* the log arena */
  const ax0=-17,ax1=X_SAND+36.5/IN,ay0=-96,ay1=-46;
  {const a=G(ax0,ay1,Z_SAND),b=G(ax1,ay0,Z_SAND);put(sand,rbox(b[0]-a[0],.6,b[2]-a[2],.02,1),(a[0]+b[0])/2,a[1]-.3,(a[2]+b[2])/2);
   const log=(x0,z0,x1,z1,y)=>{const L=Math.hypot(x1-x0,z1-z0);root.add(bark,cyl(.6,L,.05,18),E.mul(T((x0+x1)/2,y,(z0+z1)/2,0,Math.atan2(-(z1-z0),x1-x0),0),T(0,0,0,0,0,PI/2)));
     for(const [x,z] of [[x0,z0],[x1,z1]])root.add(cut,cyl(.5,.08,.01,18),E.mul(T(x,y,z,0,Math.atan2(-(z1-z0),x1-x0),0),T(0,0,0,0,0,PI/2)))};
   const y=a[1]+.35,n=5,w=(b[0]-a[0])/n;for(let i=0;i<n;i++){log(a[0]+i*w+.1,a[2],a[0]+(i+1)*w-.1,a[2],y);log(a[0]+i*w+.1,b[2],a[0]+(i+1)*w-.1,b[2],y)}
   log(b[0],a[2],b[0],b[2],y);log(a[0],a[2],a[0],b[2],y-.5)}
  /* finish gate */
  {const p=at(FINISH+AX+1.4),chk=M({map:canvasOf(256,64,x=>{for(let i=0;i<16;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#15202a':'#fff';x.fillRect(i*16,j*16,16,16)}}),rough:.6});
   for(const s of [1,-1])put(red,rbox(.34,5.4,.34,.05,1),p.x,p.y+2.7,p.z+s*2.9);put(red,rbox(.3,1.5,6.1,.05,1),p.x,p.y+5,p.z);
   for(const s of [1,-1])put(chk,plane(5.7,1.2),p.x+s*.17,p.y+5,p.z,s*PI/2);
   put(M({map:canvasOf(128,96,x=>{for(let i=0;i<8;i++)for(let j=0;j<6;j++){x.fillStyle=(i+j)%2?'#15202a':'#fff';x.fillRect(i*16,j*16,16,16)}}),rough:.6}),plane(2.6,1.9),p.x-1.5,p.y+4.75,p.z+2.95)}
  /* trees and a few flowers, always in the same place */
  let seed=7;const rn=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(const [x,y,h] of [[-120,120,8],[-150,40,7],[-110,-20,6],[70,130,8],[120,70,7],[30,90,6],[180,110,9],[230,40,7],[-170,-90,7],[250,-10,6],[75,30,5]]){const g=G(x,y,ground(y));put(bark,cyl(.45,h*.6,.05),g[0],g[1]+h*.3,g[2]);put(leaf,sphere(h*.36,h*.4,h*.36,14),g[0],g[1]+h*.82,g[2]);put(leaf2,sphere(h*.25,h*.27,h*.25,12),g[0]+h*.2,g[1]+h*.62,g[2]+h*.16)}
  const fl=['#ffffff','#ffd84a','#f08ac0'].map(c=>M({c,rough:.8}));
  for(let i=0;i<60;i++){const x=-130+rn()*330,y=-38+rn()*130;if(Math.abs(x-X0)<24)continue;const g=G(x,y,ground(y));put(fl[i%3],sphere(.15,.12,.15,6),g[0],g[1]+.16,g[2])}
  /* the crush cars: each has a tall body and a flat one */
  C.cars=CARS.map((c,i)=>{const p=at(carS(i)),n=root.child([p.x,p.y,p.z]),tall=n.child(),flat=n.child(),pt=M({c,rough:.35,coat:.7}),gl=M({c:'#1a2229',rough:.15,coat:.8}),tr=M({c:'#17191b',rough:.9});
    const b=(nd,m,x,y,z,w,h,d,r=.1)=>nd.add(m,rbox(w,h,d,r,2),T(x,y,z));
    b(tall,pt,0,.44,0,CAR_W,.46,3.5,.14);b(tall,gl,0,.83,-.15,CAR_W*.86,.4,1.8,.12);b(tall,pt,0,1.02,-.15,CAR_W*.8,.08,1.5,.03);
    b(flat,pt,0,.17,0,CAR_W*1.14,.22,3.7,.08);b(flat,gl,.05,.27,-.15,CAR_W*.95,.1,1.9,.04);b(flat,pt,-.04,.32,-.2,CAR_W*.9,.06,1.6,.02);
    for(const nd of [tall,flat])for(const s of [1,-1])for(const z of [1.1,-1.1])nd.add(tr,cyl(nd===tall?.27:.2,.2,.03,14),T(s*(CAR_W/2+(nd===flat?.16:-.02)),nd===tall?.27:.11,z,0,0,PI/2));
    const nm=numberMat(i+1);tall.add(nm,plane(.95,.95),T(0,.56,1.765));flat.add(nm,plane(1.1,1.1),T(0,.36,.2,-PI/2,0,0));flat.vis=false;return {n,tall,flat}});
  /* soft shadow that stays on the track while the truck is in the air */
  const sm=M({unlit:true,alpha:.5,pass:'decal',map:canvasOf(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.55,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)})});
  C.sh=[0,1].map(()=>{const n=root.child();n.add(sm,plane(2.9,3.7),T(0,.03,0,-PI/2,0,0));return n});
  const m={root};V.R().upload(m);C.m=m;C.rend=V.R()}

/* ---------- the room ---------- */
const TRUCKS=V.VEH.filter(v=>v.g==='monster').map(v=>v.n);
const Q={n:store.get('vg.tptruck',TRUCKS[0]),run:null,lap:1,go:false,raf:0,last:0,cam:null,spin:0,body:0,bodyV:0,built:false,eng:null,acc:0};
if(!TRUCKS.includes(Q.n))Q.n=TRUCKS[0];
function stars(n){$('#tpStars').innerHTML=Array.from({length:LAPS},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}
function paintTrucks(){$$('#tpTrucks button').forEach(b=>{const on=+b.dataset.n===Q.n;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
function build(){Q.built=true;
  $('#tpTrucks').innerHTML=TRUCKS.map(n=>`<button class="tpt press" data-n="${n}" aria-label="Monster truck ${n}"><img data-n="${n}" src="${V.THUMB[n]}" alt="" draggable="false"></button>`).join('');
  $('#tpTrucks').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;rest();Q.n=+b.dataset.n;store.set('vg.tptruck',Q.n);sfx('tap');paintTrucks()});
  const pd=$('#tpPedal'),on=e=>{if(Q.run.done)return;e.preventDefault();try{pd.setPointerCapture(e.pointerId)}catch(x){}press(true)},off=()=>press(false);
  pd.addEventListener('pointerdown',on);['pointerup','pointercancel','lostpointercapture'].forEach(k=>pd.addEventListener(k,off));pd.addEventListener('contextmenu',e=>e.preventDefault());
  pd.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();press(true)}});pd.addEventListener('keyup',off);pd.addEventListener('blur',off);
  addEventListener('blur',off);document.addEventListener('visibilitychange',()=>{if(document.hidden)off();else Q.last=performance.now()})}
function press(v){Q.go=v&&!Q.run.done;$('#tpPedal').classList.toggle('down',Q.go);if(Q.go){$('#tpPedal').classList.remove('hint');engine(true)}}
/* engine hum: one low voice whose pitch follows the speed */
function engine(on){if(!on){if(Q.eng){const {o,g}=Q.eng,t=AU.c.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(.0001,t,.08);o.stop(t+.5);Q.eng=null}return}
  if(Q.eng||!V.S.sound)return;const c=AU.on();if(!c)return;const o=c.createOscillator(),g=c.createGain(),lp=c.createBiquadFilter();o.type='sawtooth';o.frequency.value=42;lp.type='lowpass';lp.frequency.value=380;g.gain.value=.0001;o.connect(lp);lp.connect(g);g.connect(AU.m);o.start();Q.eng={o,g,lp}}
function thump(p){if(!V.S.sound)return;const c=AU.on();if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);g.gain.setValueAtTime(Math.min(.5,.12+p*.06),t);g.gain.exponentialRampToValueAtTime(.0001,t+.28);o.connect(g);g.connect(AU.m);o.start(t);o.stop(t+.3)}
function newLap(){Q.run=newRun(Q.lap);Q.go=false;Q.cam=null;Q.body=Q.bodyV=0;$('#tpCount').textContent='';$('#tpCount').classList.remove('on');$('#tpPedal').hidden=false;$('#tpPedal').classList.add('hint');stars(Q.lap-1)}
function onEvent([k,a]){
  if(k==='land'){Q.bodyV-=Math.min(2.2,a*.5);thump(a)}
  else if(k==='crush'){thump(4);sfx('flip');Q.bodyV-=.5;const el=$('#tpCount');el.textContent=a;el.classList.add('on');el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');sayN(a)}
  else if(k==='finish'){press(false);engine(false);$('#tpPedal').hidden=true;stars(a);sfx('good');const n=Q.n;
    setTimeout(()=>{if(V.cur()!=='truckpark'||!Q.run.done)return;
      if(a>=LAPS)V.win(n,()=>{Q.lap=1;newLap()});else V.nextArrow(()=>{Q.lap=a+1;newLap()})},1100)}}
/* camera: beside and ahead of the truck on the hill, then swings round to look across the arena */
function camera(x,y,z,s,dt,asp){const t=Math.max(0,Math.min(1,(s-(SAND-16))/13)),k=t*t*(3-2*t),far=asp<1?1.5:1.08;
  const off=[(12.5-9.5*k)*far,(5.2+.6*k)*far,(8.5+5.5*k)*far],look=[x+1.6*k,y+1.1,z+1.6*(1-k)],want=[look[0]+off[0],look[1]+off[1],look[2]+off[2]];
  if(!Q.cam)Q.cam={eye:want,tgt:look};else{const a=1-Math.exp(-dt*5);for(let i=0;i<3;i++){Q.cam.eye[i]+=(want[i]-Q.cam.eye[i])*a;Q.cam.tgt[i]+=(look[i]-Q.cam.tgt[i])*a}}
  return {eye:Q.cam.eye,tgt:Q.cam.tgt,fov:.72,near:.5,far:260}}
function rest(){try{const v=V.model(Q.n);for(const w of v.wheels)w.r[2]=0;const b=v.root.k[0];b.p[1]=0;b.r[2]=0}catch(e){}}
function frame(ts){Q.raf=requestAnimationFrame(frame);const R=V.R();if(!R||R.gl.isContextLost()){return}
  if(C.rend!==R)course();
  const dt=Math.min(.05,Math.max(0,(ts-Q.last)/1000));Q.last=ts;const r=Q.run;
  Q.acc+=dt;const H=1/120;while(Q.acc>=H){Q.acc-=H;step(r,H,Q.go);r.ev.slice().forEach(onEvent);Q.bodyV+=(-Q.body*90-Q.bodyV*8)*H;Q.body+=Q.bodyV*H;if(Q.run!==r)return}
  const pf=at(r.s+AX),pb=at(r.s-AX),dx=pf.x-pb.x,dz=pf.z-pb.z,yaw=Math.atan2(-dz,dx),pitch=Math.atan2(r.f.y-r.b.y,Math.hypot(dx,dz)),x=(pf.x+pb.x)/2,z=(pf.z+pb.z)/2,y=(r.f.y+r.b.y)/2;
  const v=V.model(Q.n);Q.spin-=r.v*dt/R0;for(const w of v.wheels)w.r[2]=Q.spin;const top=v.root.k[0];top.p[1]=V.reduce?0:Math.max(-.3,Math.min(.22,Q.body));top.r[2]=V.reduce?0:Math.max(-.05,Math.min(.05,-Q.bodyV*.02));
  C.cars.forEach((c,i)=>{c.n.vis=i<r.lap;c.tall.vis=!r.flat[i];c.flat.vis=r.flat[i]});
  [[pf,AX],[pb,-AX]].forEach(([p,d],i)=>{const a=at(r.s+d-.4),b=at(r.s+d+.4),n=C.sh[i],top=carTop(r.s+d,r.lap,r.flat);n.p=[p.x,p.y+top,p.z];n.r=[0,yaw,Math.atan2(b.y-a.y,Math.hypot(b.x-a.x,b.z-a.z)||1)]});
  if(Q.eng){const t=AU.c.currentTime,f=r.v/8.5;Q.eng.o.frequency.setTargetAtTime(44+f*58,t,.08);Q.eng.lp.frequency.setTargetAtTime(300+f*420,t,.1);Q.eng.g.gain.setTargetAtTime(V.S.sound?(Q.go?.2:.07):.0001,t,.1)}
  const st=$('#tpStage'),d=Math.min(devicePixelRatio||1,2),w=Math.round(st.clientWidth*d),h=Math.round(st.clientHeight*d),gl=V.glc;if(gl.width!==w||gl.height!==h){gl.width=w;gl.height=h}
  R.render([[C.m],[v,T(x,y,z,0,yaw,pitch)]],camera(x,y,z,r.s,dt,w/h),w,h)}
function start(){if(!Q.built)build();$('#tpStage').prepend(V.glc);paintTrucks();Q.lap=1;newLap();cancelAnimationFrame(Q.raf);Q.last=performance.now();Q.acc=0;Q.raf=requestAnimationFrame(frame)}
function leave(){cancelAnimationFrame(Q.raf);Q.raf=0;engine(false);Q.go=false;rest();$('#stage').prepend(V.glc);if(C.m&&C.rend===V.R()){V.R().free(C.m)}C.m=C.rend=null}
window.TruckPark.Q=Q;
})();
