/* Two Waves, "Hear it": an ondes Martenot kind of sound, made in code (no recordings). Words are in two-waves-data.js.
   A ring on a strip glides the pitch; a key brings the sound up from silence, louder the higher the finger is on it.
   The two waves are really added in the sound, not faked with the volume:
     wave 1 is sin(a). Wave 2, slid by s of a wave, is sin(a-2*pi*s) = cos(2*pi*s)*sin(a) - sin(2*pi*s)*cos(a), so one sine and
     one cosine that share a single pitch signal give any slide exactly, and half a wave out is true silence at every pitch.
     When wave 2 is faster by d a second, a third oscillator at pitch + d takes its place, and the throb comes by itself.
   After adding, the sum goes through a mild "speaker" (a soft curve and a little echo), which leaves silence silent. */
const TW_SOUND={made:0,freed:0};
let twEcho=null; // the echo is worked out once
function twVoice(c,out,{f,slide=0,apart=0}){
  const now=c.currentTime,osc=[],nodes=[],add=n=>{nodes.push(n);return n;},gain=v=>{const g=add(c.createGain());g.gain.value=v;return g;};
  const pitch=add(c.createConstantSource());pitch.offset.value=f;
  const tone=cos=>{const o=add(c.createOscillator());if(cos)o.setPeriodicWave(c.createPeriodicWave(new Float32Array([0,1]),new Float32Array([0,0]),{disableNormalization:true}));o.frequency.value=0;pitch.connect(o.frequency);osc.push(o);return o;};
  const s=tone(false),k=tone(true),far=tone(false),one=gain(.5),a=gain(0),b=gain(0),d=gain(0),sum=gain(1);
  s.connect(one).connect(sum);s.connect(a).connect(sum);k.connect(b).connect(sum);far.connect(d).connect(sum);
  const curve=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1;curve[i]=(Math.tanh(1.6*x)+.12*x*x)/1.05;}
  const shape=add(c.createWaveShaper());shape.curve=curve;const low=add(c.createBiquadFilter());low.type='highpass';low.frequency.value=70;
  const soft=add(c.createBiquadFilter());soft.type='lowpass';soft.frequency.value=3200;const key=gain(0),wet=gain(.22),room=add(c.createConvolver());
  if(!twEcho||twEcho.sampleRate!==c.sampleRate){const n=Math.round(c.sampleRate*1.1);twEcho=c.createBuffer(2,n,c.sampleRate);for(let q=0;q<2;q++){const v=twEcho.getChannelData(q);for(let i=0;i<n;i++)v[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);}}
  room.buffer=twEcho;sum.connect(shape).connect(low).connect(soft).connect(key);key.connect(out);key.connect(room).connect(wet).connect(out);
  let D=0,at=now,ap=0,open=true;TW_SOUND.made++;
  const drift=()=>D+ap*Math.max(0,c.currentTime-at); // how many whole waves wave 2 has gained so far
  const glide=(p,v,q=.02)=>p.setTargetAtTime(v,c.currentTime,q);
  function mix(sl,x,first){const go=first?(p,v)=>{p.value=v;}:glide;D=drift();at=c.currentTime;ap=x;if(first)far.frequency.value=x;else far.frequency.setValueAtTime(x,at);
    go(a.gain,x?0:.5*Math.cos(2*Math.PI*sl));go(b.gain,x?0:-.5*Math.sin(2*Math.PI*sl));go(d.gain,x?.5:0);}
  mix(slide,apart,true);pitch.start(now);osc.forEach(o=>o.start(now));
  return {mix,drift,pitch(v){glide(pitch.offset,v,.018);},key(v){glide(key.gain,v*.3,v?.045:.07);},
    free(){if(!open)return;open=false;pitch.stop();osc.forEach(o=>o.stop());nodes.forEach(n=>n.disconnect());TW_SOUND.freed++;}};
}
/* the strip: 0 to 1 along it is A3 to A5, with every half step the same width */
const twPitch=u=>TW_DATA.hear.low*Math.pow(2,TW_DATA.hear.octaves*u);

function twHear(body){
  const D=TW_DATA,H=D.hear,C=D.colors,W={two:D.high,long:1,slide:0,dir:'same'};
  let u=.5,slide=0,apart=0,level=0,stay=false,voice=null,late=0,off=false,raf=0;
  const read=[0,1,2].map(()=>el('b',{})),put=(n,s)=>{if(n.textContent!==s)n.textContent=s;};
  const pic=twPicture(W,D.names.free,{plain:true,span:()=>D.waves*twPitch(u)/440,onDraw(){put(read[2],String(Math.round(twHeight(W))));}});
  const line=el('div',{class:'tw-sum tw-key-line'},D.names.free.concat(D.names.both).map((n,i)=>el('span',{style:`color:${[C.one,C.two,C.both][i]}`},n+' ',read[i],i<2?' '+H.each:' '+H.high)));
  const numbers=()=>{const f=Math.round(twPitch(u));put(read[0],String(f));put(read[1],String(f+apart));ring.style.left=u*100+'%';strip.setAttribute('aria-valuenow',String(f));strip.setAttribute('aria-valuetext',`${f} ${H.each}`);};

  /* ---- sound on and off ---- */
  function press(v){
    level=v;fill.style.height=Math.round(v*100)+'%';keyB.classList.toggle('down',v>0);clearTimeout(late);
    if(v>0&&!voice){const c=ac();if(!c){say('hint',H.muted);return;}if(c.state!=='running')c.resume();voice=twVoice(c,c.destination,{f:twPitch(u),slide,apart});}
    if(voice){voice.key(v);if(!v)late=setTimeout(free,2500);}
    if(v>0)tick();
  }
  function free(){clearTimeout(late);if(voice){voice.free();voice=null;}}
  function hush(){stay=false;stayB.setAttribute('aria-pressed','false');press(0);}
  /* While it sounds and wave 2 is faster, the picture drifts exactly as far as the sound has. Otherwise nothing runs. */
  function tick(){if(!raf&&!off)raf=requestAnimationFrame(()=>{raf=0;if(off||!voice||!level)return;if(!S.sound){hush();free();return;}if(apart&&!SCI_CALM()){W.slide=voice.drift()%1;pic.paint();}tick();});}
  const changed=()=>{if(!apart)W.slide=slide;if(voice)voice.mix(slide,apart);sl.slide.lock(apart>0,H.drifting);numbers();pic.paint();};

  /* ---- the key (left hand) and the ring on its strip (right hand); both take their own finger at the same time ---- */
  const fill=el('i',{'aria-hidden':'true'}),keyB=el('button',{class:'tw-key',type:'button','aria-label':H.keyLabel},fill,el('span',{},H.key));
  const loud=e=>{const r=keyB.getBoundingClientRect();press(.3+.7*Math.max(0,Math.min(1,1-(e.clientY-r.top)/r.height)));};
  let finger=null;const up=e=>{if(finger===null||(e&&e.pointerId!==finger))return;finger=null;if(!stay)press(0);};
  keyB.addEventListener('pointerdown',e=>{e.preventDefault();finger=e.pointerId;try{keyB.setPointerCapture(finger);}catch(x){}loud(e);});
  keyB.addEventListener('pointermove',e=>{if(e.pointerId===finger)loud(e);});
  for(const n of ['pointerup','pointercancel','lostpointercapture'])keyB.addEventListener(n,up);
  keyB.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();press(.8);}});
  keyB.addEventListener('keyup',e=>{if((e.key===' '||e.key==='Enter')&&!stay)press(0);});keyB.addEventListener('blur',()=>{if(finger===null&&!stay&&level)press(0);});
  keyB.addEventListener('contextmenu',e=>e.preventDefault());
  const ring=el('span',{class:'tw-ring','aria-hidden':'true'}),strip=el('div',{class:'tw-strip',role:'slider',tabindex:'0','aria-label':H.stripLabel,'aria-valuemin':String(H.low),'aria-valuemax':String(H.low*2**H.octaves)},
    el('span',{class:'tw-wire','aria-hidden':'true'}),H.notes.map(([n,half])=>el('span',{class:'tw-note','aria-hidden':'true',style:`left:${half/(12*H.octaves)*100}%`},n)),ring);
  const move=v=>{u=Math.max(0,Math.min(1,v));if(voice)voice.pitch(twPitch(u));numbers();pic.paint();};
  const at=e=>{const r=strip.getBoundingClientRect(),p=H.edge;move((e.clientX-r.left-p)/(r.width-2*p));};let slideBy=null;
  strip.addEventListener('pointerdown',e=>{slideBy=e.pointerId;try{strip.setPointerCapture(slideBy);}catch(x){}at(e);});strip.addEventListener('pointermove',e=>{if(e.pointerId===slideBy)at(e);});
  for(const n of ['pointerup','pointercancel'])strip.addEventListener(n,e=>{if(e.pointerId===slideBy)slideBy=null;});
  strip.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(d){e.preventDefault();move(u+d/(12*H.octaves));}});

  /* ---- wave 2 ---- */
  const note=el('div',{class:'factbox','aria-live':'polite'},H.about);
  const own=()=>mark(-1),sl={slide:twSlider(`${D.labels.slide} wave 2`,0,1,.01,0,twPart,v=>{slide=v;own();changed();}),
    apart:twSlider(H.fasterLabel,0,H.most,1,0,v=>`${v} ${H.each}`,v=>{apart=v;own();changed();})};
  const stayB=el('button',{class:'chip',type:'button','aria-pressed':'false',onclick:()=>{stay=!stay;stayB.setAttribute('aria-pressed',String(stay));press(stay?.8:0);}},H.stay);
  const tries=H.tries.map((q,i)=>el('button',{class:'chip',type:'button',onclick:()=>{slide=q.slide;apart=q.apart;sl.slide.set(slide,true);sl.apart.set(apart,true);mark(i);changed();}},q.name));
  function mark(i){tries.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));note.textContent=i<0?H.about:H.tries[i].text;}

  body.append(el('div',{class:'tw-stage tw-hear'},el('div',{class:'tw-under'},pic.box,line),el('div',{class:'tw-run tw-play'},keyB,strip),
    el('div',{class:'sd-side'},sl.slide.node,sl.apart.node,el('div',{},stayB))),
    el('div',{},el('div',{class:'sd-logtitle'},D.tryTitle),el('div',{class:'tw-chips'},tries)),note,el('p',{class:'sd-note'},H.safe));
  mark(-1);numbers();pic.fit();
  const hid=()=>{if(document.hidden){hush();free();}};document.addEventListener('visibilitychange',hid);
  /* so the silent switch on the iPad does not mute it; put back on leaving */
  const session=navigator.audioSession,was=session&&session.type;try{if(session)session.type='playback';}catch(x){}
  const stopPic=pic.stop;pic.stop=()=>{off=true;cancelAnimationFrame(raf);free();document.removeEventListener('visibilitychange',hid);try{if(session)session.type=was;}catch(x){}stopPic();};
  pic.sound=()=>({f:twPitch(u),slide:W.slide,apart,level,stay,on:!!voice}); // for the tests
  say('hero',S.sound?H.host:H.muted);window.scrollTo(0,0);
}
