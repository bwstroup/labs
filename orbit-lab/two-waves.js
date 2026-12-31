/* Two Waves tab (Mission Control): two waves and the wave they make when added. Loads when the tab opens; words are in two-waves-data.js, and Hear it is in two-waves-sound.js, and Pond is in pond.js.
   Here the waves themselves are the moving things, not specks. A wave is one formula, twWave(): height at place x and time t.
   The yellow wave is always the plain sum of the other two, point by point, so the picture cannot disagree with the numbers.
   x is counted in lengths of wave 1. Both waves travel at the same speed, as radio waves do.
   Drawn on an ordinary 2D canvas: no graphics-chip setup, so nothing to fall back from. Draws only when something changed. */
const TW_SPEED=.5,TW_RUN=8000;   // wave-1 lengths a second, and how long one press of Run lasts
const TW_STATS={draws:0};
let twLive=null,TWMODE='line';

const twWave=(high,long,slide,dir,x,t)=>high*Math.sin(2*Math.PI*((x-dir*TW_SPEED*t)/long-slide));
/* W: {two, long, slide, dir:'same'|'toward'}. Gives [wave 1, wave 2, both] at place x. */
function twAt(W,x,t){const a=twWave(TW_DATA.high,1,0,1,x,t),b=twWave(W.two,W.long,W.slide,W.dir==='toward'?-1:1,x,t);return [a,b,a+b];}
/* height of the added wave when both have the same length and travel together */
const twHeight=W=>Math.sqrt(Math.max(0,TW_DATA.high**2+W.two**2+2*TW_DATA.high*W.two*Math.cos(2*Math.PI*W.slide)));
/* tallest point of the added wave in the picture at this moment */
function twTallest(W,t){let m=0;for(let i=0;i<=1200;i++)m=Math.max(m,Math.abs(twAt(W,i/1200*TW_DATA.waves,t)[2]));return m;}
const twNum=v=>{const r=Math.round(v*10)/10;return (r<0?'−':'')+fmtNum(Math.abs(r));};
const twSlid=(T,s)=>T.ok.some(([a,b])=>s>=a-1e-9&&s<=b+1e-9);

function twStop(){if(twLive){const s=twLive;twLive=null;s.stop();}}
function startTwoWaves(work){
  twStop();work.textContent='';keyHandler=null;const D=TW_DATA,again=()=>startTwoWaves(work),body=el('div',{class:'sd-body'});
  work.append(modeTabs(D.modes,TWMODE,k=>{TWMODE=k;again();}),body);
  if(TWMODE==='free')return twFree(body);if(TWMODE==='hear')return twHear(body);if(TWMODE==='pond')return startPond(body);
  const inp=numInput({max:2,goLabel:'My guess',onCheck:v=>{const g=parseInt(v,10);if(!(g>=0&&g<=99)){inp.clear();say('enc',D.askTooBig);return;}keyHandler=null;SFX.ok();twLine(body,g,again);}});
  body.append(el('div',{class:'prompt'},D.ask),el('div',{class:'row'},inp.box,el('span',{class:'sd-unit'},'high')),inp.pad);
  say('hero',D.askHost);
}

/* ---------- the picture ---------- */
/* Top band: the two waves over each other. Bottom band: both added. One step of height is the same size in both bands. */
function twPicture(W,names,opt={}){
  const D=TW_DATA,C=D.colors,box=el('div',{class:'sky tw-box',role:'img','aria-label':`${names[0]} and ${names[1]}, drawn over each other. Below them, both added.`}),canvas=el('canvas',{class:'sd-canvas','aria-hidden':'true'}),g=canvas.getContext('2d');
  box.append(canvas);
  const sum=el('div',{class:'tw-sum'}),put=(n,s)=>{if(n.textContent!==s)n.textContent=s;};
  /* the sum under the picture is also its key: each name is in its wave's color */
  const parts=[0,1,2].map(()=>el('b',{})),term=i=>el('span',{style:`color:${[C.one,C.two,C.both][i]}`},[...names,D.names.both][i]+' ',parts[i]);
  sum.append(term(0),el('span',{},'+'),term(1),el('span',{},'='),term(2));
  const span=opt.span||(()=>D.waves); // how many of wave 1 fit across the picture
  let t=0,part=1.25/D.waves,raf=0,runTill=0,runFrom=0,t0=0,off=false,w=0,h=0,r=1;
  const TOP=16,LOW=49,ALL=72; // in steps of height: middle of the top band, middle of the bottom band, whole picture
  function curve(i,mid){g.beginPath();const u=h/ALL,n=Math.max(200,Math.round(w/2)),wide0=span();for(let k=0;k<=n;k++){const y=(mid-twAt(W,k/n*wide0,t)[i])*u;k?g.lineTo(k/n*w,y):g.moveTo(0,y);}}
  function ribbon(i,mid,col,wide){
    const u=h/ALL,a=i===2?20:10,G=g.createLinearGradient(0,(mid-a)*u,0,(mid+a)*u);G.addColorStop(0,col+'66');G.addColorStop(.5,col+'08');G.addColorStop(1,col+'66');
    curve(i,mid);g.lineTo(w,mid*u);g.lineTo(0,mid*u);g.closePath();g.fillStyle=G;g.fill();
    curve(i,mid);g.strokeStyle=col;g.lineJoin='round';
    for(const [m,o] of [[4,.1],[2.2,.2],[1,1]]){g.globalAlpha=o;g.lineWidth=wide*m;g.stroke();}g.globalAlpha=1;}
  function draw(){
    TW_STATS.draws++;const u=h/ALL;g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);
    g.lineWidth=1;g.font='700 16px Lexend,system-ui,sans-serif';g.textAlign='right';g.textBaseline='middle';
    for(const [mid,vs] of [[TOP,[0]],[LOW,[-20,-10,0,10,20]]])for(const v of vs){const y=Math.round((mid-v)*u)+.5;g.strokeStyle=v?'#24357A':'#5D6BA8';g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
    ribbon(0,TOP,C.one,7);ribbon(1,TOP,C.two,3); // the thin one on top, so both show when they lie on each other
    ribbon(2,LOW,C.both,5);
    for(const v of [10,20]){const y=(LOW-v)*u;g.fillStyle='#070A1Fcc';g.fillRect(w-32,y-10,32,20);g.fillStyle='#C3CBEE';g.fillText(String(v),w-6,y);}
    if(opt.plain){if(opt.onDraw)opt.onDraw(t);return;}
    const x=part*w,v=twAt(W,part*span(),t);g.strokeStyle='#F4F1E8';g.lineWidth=2;g.setLineDash([5,5]);g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();g.setLineDash([]);
    [[v[0],TOP,C.one],[v[1],TOP,C.two],[v[2],LOW,C.both]].forEach(([q,mid,c],i)=>{g.beginPath();g.arc(x,(mid-q)*u,i===1?6:9,0,7);g.fillStyle=c;g.fill();g.strokeStyle='#05060F';g.lineWidth=2.5;g.stroke();});
    /* the sum is shown from the two rounded numbers, so it always adds up on screen */
    const A=Math.round(v[0]*10)/10,B=Math.round(v[1]*10)/10;put(parts[0],twNum(A));put(parts[1],B<0?`(${twNum(B)})`:twNum(B));put(parts[2],twNum(A+B));
    if(opt.onDraw)opt.onDraw(t);
  }
  const paint=()=>{if(!raf&&!off&&w)raf=requestAnimationFrame(frame);};
  function frame(now){raf=0;if(off)return;if(!box.isConnected)return twStop();
    if(runTill){if(!runFrom){runFrom=now;runTill=now+TW_RUN;}t=t0+(Math.min(now,runTill)-runFrom)/1000;if(now>=runTill)halt();}
    draw();if(runTill)paint();}
  function halt(){runTill=0;if(opt.onRun)opt.onRun(false);}
  const fit=()=>{const W2=box.clientWidth,H2=box.clientHeight;if(off||!W2)return;w=W2;h=H2;r=Math.min(2,window.devicePixelRatio||1);const cw=Math.round(w*r),ch=Math.round(h*r);if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}paint();};
  const touch=e=>{const q=box.getBoundingClientRect();part=Math.max(0,Math.min(1,(e.clientX-q.left-box.clientLeft)/box.clientWidth));paint();};
  box.addEventListener('pointerdown',touch);box.addEventListener('pointermove',e=>{if(e.buttons)touch(e);});
  const hid=()=>{if(document.hidden){if(runTill)halt();}else paint();};document.addEventListener('visibilitychange',hid);
  const watch=new ResizeObserver(fit);watch.observe(box);
  const me={box,sum,paint,fit,at:()=>({t,spot:part*span(),running:!!runTill,W:{...W},v:twAt(W,part*span(),t)}),reset(){if(runTill)halt();t=0;paint();},
    run(){if(runTill)return halt();if(SCI_CALM()){t+=.25;return paint();}t0=t;runFrom=0;runTill=1;opt.onRun(true);paint();},
    stop(){off=true;cancelAnimationFrame(raf);raf=0;runTill=0;watch.disconnect();document.removeEventListener('visibilitychange',hid);canvas.width=canvas.height=1;}};
  twLive=me;return me;
}
/* a labelled slider with a − and a + for the last small step */
function twSlider(label,min,max,step,val,show,onPick){
  const out=el('b',{}),set=(v,quiet)=>{v=Math.round(Math.max(min,Math.min(max,v))/step)*step;v=Math.round(v*100)/100;val=v;s.value=v;out.textContent=show(v);s.setAttribute('aria-valuetext',show(v));if(!quiet)onPick(v);};
  const s=slider(min,max,step,val,label,v=>set(v)),nud=(d,t,a)=>el('button',{class:'btn alt tw-nudge',type:'button','aria-label':a,onclick:()=>{SFX.tap();set(val+d*step);}},t);
  const minus=nud(-1,'−',label+': a little less'),plus=nud(1,'+',label+': a little more');set(val,true);
  return {node:el('div',{class:'sd-mass'},el('div',{},label+': ',out),el('div',{class:'slider-row'},minus,s,plus)),set,lock(on,why){s.disabled=minus.disabled=plus.disabled=on;out.textContent=on&&why||show(val);}};
}
const twPart=v=>v===0||v===1?`${v} (lined up)`:`${v.toFixed(2)} of a wave`;

/* ---------- Line them up: one guess, then four short jobs ---------- */
function twLine(body,guess,again){
  const D=TW_DATA,W={two:D.high,long:1,slide:D.tasks[0].from,dir:'same'};let n=0,tries=0,clean=0;
  const prog=el('div',{class:'progress','aria-hidden':'true'}),ask=el('div',{class:'prompt'}),high=el('b',{}),note=el('div',{class:'factbox','aria-live':'polite',hidden:''}),btn=el('button',{class:'btn teal',type:'button'});
  const pic=twPicture(W,D.names.line,{onDraw(){high.textContent=twNum(twHeight(W));}});
  const sl=twSlider(`${D.labels.slide} dish 2`,0,1,.01,W.slide,twPart,v=>{W.slide=v;pic.paint();});
  function start(){const T=D.tasks[n];tries=0;W.two=T.two;if(T.from!=null){W.slide=T.from;sl.set(T.from,true);}dots(prog,D.tasks.length,n);ask.textContent=T.ask;note.hidden=true;sl.lock(false);btn.textContent=D.check;btn.onclick=check;pic.paint();}
  function check(){const T=D.tasks[n];
    if(!twSlid(T,W.slide)){tries++;SFX.no();say(tries===1?'enc':'hint',D.now(twNum(twHeight(W)))+(tries>1?' '+T.hint:' Keep sliding.'));return;}
    SFX.ok();if(!tries)clean++;sl.lock(true);note.textContent=(n?'':D.guess(guess,20)+' ')+T.why;note.hidden=false;sayLine('cheer');btn.textContent=n+1<D.tasks.length?D.next:D.finish;
    btn.onclick=()=>{SFX.tap();n++;if(n<D.tasks.length)return start();n=D.tasks.length-1;btn.disabled=true;const all=clean===D.tasks.length;
      showWin({title:D.win,lines:[D.winLine,D.clean(clean,D.tasks.length)].concat(all?[D.bonus]:[]),stars:all?2:1,again});};}
  body.textContent='';
  body.append(prog,ask,el('div',{class:'tw-stage'},el('div',{class:'tw-under'},pic.box,pic.sum),el('div',{class:'sd-side'},sl.node,note,el('div',{class:'tw-row'},el('div',{class:'sd-count tw-high'},D.labels.height+' ',high),btn))),el('p',{class:'sd-note'},D.read));
  start();pic.fit();say('hero',D.start);window.scrollTo(0,0);
}

/* ---------- Mix your own ---------- */
function twFree(body){
  const D=TW_DATA,W={two:D.high,long:1,slide:.25,dir:'same'},high=el('b',{}),run=el('button',{class:'btn teal',type:'button',onclick:()=>{SFX.tap();pic.run();}},SCI_CALM()?D.step:D.run);
  const pic=twPicture(W,D.names.free,{onDraw(t){high.textContent=twNum(twTallest(W,t));},onRun(on){run.textContent=on?D.stop:D.run;}}),own=()=>{mark(-1);pic.paint();};
  const S2=k=>`${D.labels[k]} of wave 2`;
  const sl={slide:twSlider(`${D.labels.slide} wave 2`,0,1,.01,W.slide,twPart,v=>{W.slide=v;own();}),
    two:twSlider(S2('high'),0,10,1,W.two,String,v=>{W.two=v;own();}),
    long:twSlider(S2('long'),.5,1.5,.05,W.long,v=>v===1?'same as wave 1':`${v.toFixed(2)} of wave 1`,v=>{W.long=v;own();})};
  const dirs=D.dirs.map(([k,t])=>el('button',{class:'chip',type:'button',onclick:()=>{SFX.tap();W.dir=k;press();own();}},t)),press=()=>dirs.forEach((b,i)=>b.setAttribute('aria-pressed',String(D.dirs[i][0]===W.dir)));
  const say2=el('div',{class:'factbox','aria-live':'polite',hidden:''});
  const tries=D.tries.map((q,i)=>el('button',{class:'chip',type:'button',onclick:()=>{SFX.tap();Object.assign(W,q.set);for(const k in sl)sl[k].set(W[k],true);press();mark(i);pic.reset();}},q.name));
  function mark(i){tries.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));say2.hidden=i<0;if(i>=0)say2.textContent=D.tries[i].text;}
  press();mark(-1);
  body.append(el('div',{class:'tw-stage'},el('div',{class:'tw-under'},pic.box,pic.sum),el('div',{class:'sd-side'},sl.slide.node,sl.two.node,sl.long.node),
    el('div',{class:'tw-run'},el('div',{class:'tw-row'},run,el('div',{class:'tw-chips',role:'group','aria-label':'Which way wave 2 travels'},dirs),el('div',{class:'sd-count tw-high'},D.labels.tallest+' ',high)))),
    el('div',{},el('div',{class:'sd-logtitle'},D.tryTitle),el('div',{class:'tw-chips'},tries)),say2,el('p',{class:'sd-note'},D.read));
  pic.fit();say('hero',D.freeHost);
}
