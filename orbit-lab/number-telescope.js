/* Orbit Lab · Number Telescope — loaded on demand by index.html (lazyStart). Uses the helpers in index.html. */
/* =================== NUMBER TELESCOPE (Pix) · Phase 1: Primes ===================
   The lit board is the centre: gates fade the numbers they knock out, survivors stay lit (yellow), anomalies glow cyan.
   Ranks: Cadet (Rectangle Builder, checklist board 1-20) → Pilot (ready-made gates, Column switch) → Commander (his own
   detector, Odometer, Star Clusters) → Prime Spiral. Anomaly Log and Show Dad cards. Words and facts: number-telescope-data.js.
   Motion rule: something only moves when Felix pressed, dragged or turned it, and one thing moves at a time. */
const NT_MAXN=999999,NT_KMAX=9999,NT_SWEEPMAX=9999,NT_RULEMAX=30,NT_DADMAX=24;
function ntIsPrime(n){if(n<2||n!==Math.floor(n))return false;if(n<4)return true;if(n%2===0||n%3===0)return false;
  for(let d=5;d*d<=n;d+=6)if(n%d===0||n%(d+2)===0)return false;return true;}
function ntSmallestFactor(n){if(n%2===0)return 2;for(let d=3;d*d<=n;d+=2)if(n%d===0)return d;return n;}
function ntDigitSum(n){let s=0;for(const c of String(n))s+=+c;return s;}
function ntWin(k){const a=100*k+1;return {k,a,b:Math.min(a+99,NT_MAXN)};}
function ntRange(w){const r=[];for(let n=w.a;n<=w.b;n++)r.push(n);return r;}
/* tail: 0 = full number with commas; t = only the last t digits; -1 = whole number without commas (a window that crosses a big round number) */
function ntTail(w){if(w.b<100000)return 0;let t=3;while(Math.floor(w.a/10**t)!==Math.floor(w.b/10**t))t++;return 10**t>w.a?-1:t;}
function ntLabel(n,t){return t>0?String(n%10**t).padStart(t,'0'):t<0?String(n):withCommas(n);}
/* Pilot gates: sieve style. A gate knocks out the multiples of its number, never the number itself. */
const NT_GATES=[{id:'one',label:'Knock out 1',d:1},{id:'g2',label:'Even',d:2},{id:'g5',label:'Ends in 0 or 5',d:5},{id:'g3',label:'÷ 3',d:3},
  ...[7,11,13,17,19,23,29,31].map(d=>({id:'g'+d,label:'÷ '+d,d}))];
function ntGate(id){return NT_GATES.find(g=>g.id===id);}
function ntGateHits(g,n){return g.d===1?n===1:(n%g.d===0&&n!==g.d);}
function ntPilotRun(nums,ids){const fate=new Map(),counts=ids.map(()=>0);
  for(const n of nums)for(let i=0;i<ids.length;i++){if(ntGateHits(ntGate(ids[i]),n)){fate.set(n,i);counts[i]++;break;}}
  return {fate,counts};}
/* Commander parts. Each rule: act 'keep' or 'out', part, n. First rule that matches decides; no match = stays lit. */
const NT_PARTS={
  exact:{label:'is exactly',test:(n,k,c)=>{c.n++;return n===k;}},
  div:{label:'is divisible by',test:(n,k,c)=>{c.n++;return k>0&&n%k===0;}},
  ends:{label:'ends in',test:(n,k,c)=>{c.n++;return String(n).endsWith(String(k));}},
  dsum:{label:'has a digit sum divisible by',test:(n,k,c)=>{c.n++;return k>0&&ntDigitSum(n)%k===0;}},
  sweep:{label:'is divisible by a number from 2 to',test:(n,k,c)=>{for(let d=2;d<=k;d++){c.n++;if(n%d===0)return true;}return false;}},
};
function ntRuleOk(r){return r&&NT_PARTS[r.part]&&Number.isInteger(r.n)&&r.n>=0&&(r.part!=='sweep'||(r.n>=2&&r.n<=NT_SWEEPMAX))&&((r.part!=='div'&&r.part!=='dsum')||r.n>=1);}
function ntFire(nums,rules){const c={n:0},fate=new Map(),lit=[];
  for(const n of nums){let f=null;for(let i=0;i<rules.length;i++){const r=rules[i];if(NT_PARTS[r.part].test(n,r.n,c)){f={i,act:r.act};break;}}
    fate.set(n,f);if(!f||f.act==='keep')lit.push(n);}
  return {fate,lit,checks:c.n};}
function ntScore(nums,lit){const L=new Set(lit),members=nums.filter(ntIsPrime);
  return {members:members.length,caught:members.filter(n=>L.has(n)).length,fakes:lit.filter(n=>!ntIsPrime(n)),lost:members.filter(n=>!L.has(n))};}
/* Ulam spiral: position of every n from 1 at the centre, walking right, up, left, down. */
function ntSpiral(N){const xs=new Int16Array(N+1),ys=new Int16Array(N+1);let x=0,y=0,n=1,step=1,dir=0;const D=[[1,0],[0,-1],[-1,0],[0,1]];
  xs[1]=0;ys[1]=0;while(n<N){for(let rep=0;rep<2&&n<N;rep++){for(let s=0;s<step&&n<N;s++){x+=D[dir][0];y+=D[dir][1];n++;xs[n]=x;ys[n]=y;}dir=(dir+1)%4;}step++;}
  return {xs,ys};}
function ntSieve(N){const s=new Uint8Array(N+1).fill(1);s[0]=0;if(N>=1)s[1]=0;for(let i=2;i*i<=N;i++)if(s[i])for(let j=i*i;j<=N;j+=i)s[j]=0;return s;}

/* ---------- state ---------- */
function ntUnlocked(tab){return true;} /* every rank is open from the start (Bryan, 2026-12-16) */
function ntAnom(id){return (window.NT_DATA?NT_DATA.anomalies:[]).find(a=>a.id===id);}
function ntClaim(id,btn){const s=NTS(),a=ntAnom(id);if(!a)return;
  if(!s.log[id]){s.log[id]=ntToday();award(1);SFX.ok();say('cheer',`Logged! ${a.title}. ${a.fact} (+1 ★)`);}
  else{SFX.tap();say('hint',`Already in your log: ${a.title}. ${a.fact}`);}
  save();if(btn){btn.classList.add('claimed');const w=btn.querySelector('.w');if(w)w.textContent='Logged';btn.setAttribute('aria-label',`${a.title}. Logged.`);}}
function ntLogged(id){return !!NTS().log[id];}

/* ---------- the zone ---------- */
const NT_TABS=[['cadet','Cadet'],['pilot','Pilot'],['cmd','Commander'],['light','Light Board'],['spiral','Spiral'],['facts','Number Facts'],['big','Big Numbers'],['log','Anomaly Log'],['dad','Show Dad']];
/* tabs in three groups (2026-12-20). Fractals moved to Pattern Lab: a small card stands in the Explore group. */
const NT_GROUPS=[['Hunt',['cadet','pilot','cmd']],['Explore',['light','spiral','facts','big'],true],['Collect',['log','dad']]];
function startNT(){
  keyHandler=null;stopTimers();ntUnobserve();const st=$('#stage');st.textContent='';const s=NTS();
  $('#dial').hidden=true;$('#peek').textContent='';$('#peek').append(el('b',{},'Rank: '+ntRank()+'. '),'Every section is open: start anywhere. The level dial is not used here.');
  if(!window.NT_DATA){st.append(el('div',{class:'panel',style:'padding:20px'},'The Number Telescope could not load its words. Check the connection and open the zone again.'));return;}
  if(!NT_TABS.some(t=>t[0]===s.tab))s.tab='light';
  const tabBtn=([k,lab])=>{const open=ntUnlocked(k);return el('button',{class:'chip'+(open?'':' nt-locked'),type:'button','aria-pressed':String(s.tab===k),
      'aria-label':open?lab:lab+', locked',onclick:()=>{SFX.tap();s.tab=k;save();startNT();}},open?lab:[el('span',{'aria-hidden':'true',class:'nt-lock'}),lab]);};
  const tabs=el('div',{class:'nt-tabs',role:'group','aria-label':'Number Telescope sections'},NT_GROUPS.map(([g,ids,moved])=>
    el('div',{class:'nt-tabgroup',role:'group','aria-label':g},el('span',{class:'nt-grouplabel'},g),
      el('div',{class:'mode-tabs'},ids.map(id=>tabBtn(NT_TABS.find(t=>t[0]===id))),
        moved?el('div',{class:'nt-moved'},el('span',{},'Fractals moved to Pattern Lab'),
          el('button',{class:'chip',type:'button',onclick:()=>{SFX.tap();location.href=PATTERN_LAB;}},'Open Pattern Lab')):null))));
  st.append(tabs);
  const box=el('div',{class:'nt-body'});st.append(box);
  const k=s.tab;
  if(!ntUnlocked(k)){const P=NT_DATA.pix;say('hint',k==='pilot'?P.lockedPilot:k==='cmd'?P.lockedCmd:P.lockedSpiral);
    box.append(el('div',{class:'panel nt-lockpanel'},el('h2',{},NT_TABS.find(t=>t[0]===k)[1]+' is locked'),el('p',{},k==='pilot'?P.lockedPilot:k==='cmd'?`${P.lockedCmd} Cleared so far: ${s.pilot.clears.length} of 3.`:P.lockedSpiral)));return;}
  ({cadet:ntCadet,pilot:ntPilot,cmd:ntCmd,light:ntLight,spiral:ntSpiralView,facts:ntFacts,big:ntBig,log:ntLogView,dad:ntDadView})[k](box);
}
function ntDone({title,lines,stars,next,nextLabel}){
  const before=rankOf(S.stars);award(stars);SFX.win();S.done=S.done||{};S.done.nt=(S.done.nt||0)+1;save();
  const after=rankOf(S.stars);lines=lines.slice();if(after.i>before.i)lines.push(`Promotion! You are now a ${after.name}.`);
  const box=el('div',{class:'win panel',role:'dialog','aria-modal':'true','aria-label':title},
    el('img',{src:'crew/pix_cheer.svg',alt:''}),el('h2',{},title),el('div',{class:'lines'},lines.map(l=>el('div',{},l))),
    el('div',{class:'earned'},`+${stars} ★  ·  ${S.stars} total`),
    el('div',{class:'row',style:'justify-content:center'},
      next?el('button',{class:'btn',type:'button',onclick:()=>{closeOverlay();next();}},nextLabel):null,
      el('button',{class:'btn alt',type:'button',onclick:()=>{SFX.tap();closeOverlay();}},'Stay here'),
      el('button',{class:'btn alt',type:'button',onclick:()=>{closeOverlay();showHome();}},'Star map')));
  const ov=$('#overlay');ov.textContent='';ov.append(box);ov.hidden=false;box.querySelector('.btn').focus();
}
function ntGo(tab){NTS().tab=tab;save();startNT();}

/* ---------- the lit board ---------- */
function ntBoard({nums,cols,tail,start,tap,cls=''}){
  const pad=cols===6?((start-1)%6+6)%6:0,rows=Math.ceil((nums.length+pad)/cols);
  const board=el('div',{class:'nt-board '+cls,role:'grid','aria-label':'Number board',style:`--cols:${cols};--rows:${rows}`});
  const cells=new Map();
  for(let i=0;i<pad;i++)board.append(el('span',{class:'nt-cell blank','aria-hidden':'true'}));
  for(const n of nums){const c=el(tap?'button':'span',{class:'nt-cell',type:tap?'button':null,'data-n':String(n),'aria-label':withCommas(n),onclick:tap?()=>tap(n,c):null},
      el('span',{class:'num'},ntLabel(n,tail)));
    cells.set(n,c);board.append(c);}
  const chars=Math.max(...nums.map(n=>ntLabel(n,tail).length));
  const fit=()=>{const w=board.clientWidth;if(!w)return;const cw=w/cols-6;board.style.setProperty('--fs',Math.max(16,Math.min(40,cw/(chars*0.64+0.5)))+'px');};
  ntObserve(board,fit);requestAnimationFrame(fit);
  return {board,cells};
}
function ntTag(cell,id,label,pulse=true){/* turns a cell into an anomaly: cyan, with a tag. Tapping logs it. */
  cell.classList.add('anom');if(!cell.querySelector('.nt-tag'))cell.append(el('span',{class:'nt-tag','aria-hidden':'true'},el('span',{class:'w'},ntLogged(id)?'Logged':'Anomaly')));
  if(ntLogged(id))cell.classList.add('claimed');
  cell.setAttribute('aria-label',`${label}. Anomaly. Tap to log it.`);
  cell.onclick=()=>ntClaim(id,cell);if(cell.tagName!=='BUTTON'){cell.setAttribute('role','button');cell.tabIndex=0;cell.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();ntClaim(id,cell);}};}
  if(pulse)anim(cell,'nt-pulse');}
function ntUntag(cell){cell.classList.remove('anom','claimed','nt-pulse');const t=cell.querySelector('.nt-tag');if(t)t.remove();cell.onclick=null;cell.onkeydown=null;if(cell.tagName!=='BUTTON'){cell.removeAttribute('role');cell.removeAttribute('tabindex');}cell.setAttribute('aria-label',withCommas(+cell.dataset.n));}
function ntListLine(lit){return lit.length===0?'none':lit.length<=30?lit.map(withCommas).join(', '):`${lit.length} numbers (too many to list)`;}

/* ---------- Show Dad ---------- */
function ntDadButton(make){return el('button',{class:'btn alt nt-dadbtn',type:'button',onclick:()=>{SFX.tap();ntDadSave(make());}},'Show Dad: save this');}
function ntDadSave(card){
  const s=NTS();const why=NT_DATA.showDadReasons;let pickWhy=why[0];
  const chips=el('div',{class:'row',role:'group','aria-label':'Why save it'},why.map(w=>el('button',{class:'chip',type:'button','aria-pressed':String(w===pickWhy),
    onclick:e=>{pickWhy=w;chips.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',String(c.textContent===w)));}},w)));
  const full=s.dad.length>=NT_DADMAX;
  const box=el('div',{class:'win panel nt-dadwin',role:'dialog','aria-modal':'true','aria-label':'Save a card for Dad'},
    el('h2',{},'Save a card for Dad'),el('p',{},card.title),el('div',{class:'label'},'Why?'),chips,
    full?el('p',{class:'rs-msg warn'},`The Show Dad pile is full (${NT_DADMAX} cards). Show Dad some, then press "We looked at it" to make room.`):null,
    el('div',{class:'row',style:'justify-content:center'},
      el('button',{class:'btn',type:'button',disabled:full,onclick:()=>{card.why=pickWhy;card.d=ntToday();s.dad.unshift(card);save();SFX.ok();closeOverlay();say('cheer','Saved to the Show Dad pile. Open the Show Dad tab when he is around.');}},'Save card'),
      el('button',{class:'btn alt',type:'button',onclick:()=>{SFX.tap();closeOverlay();}},'Cancel')));
  const ov=$('#overlay');ov.textContent='';ov.append(box);ov.hidden=false;box.querySelector('.chip').focus();
}
function ntMini(card){/* small board picture for a saved card */
  if(!card.a)return null;const cols=card.cols||10,n=card.b-card.a+1,pad=cols===6?((card.a-1)%6+6)%6:0,rows=Math.ceil((n+pad)/cols),sz=14,L=new Set(card.lit||[]),A=new Set(card.anom||[]);
  let g=`<svg viewBox="0 0 ${cols*sz} ${rows*sz}" width="${cols*sz}" height="${rows*sz}" aria-hidden="true">`;
  for(let i=0;i<n;i++){const v=card.a+i,p=i+pad,x=(p%cols)*sz,y=Math.floor(p/cols)*sz;g+=`<rect x="${x+1}" y="${y+1}" width="${sz-2}" height="${sz-2}" fill="${A.has(v)?'#7FE9FF':L.has(v)?'#FFD23F':'#24357A'}"/>`;}
  const sp=el('span',{class:'nt-mini'});sp.innerHTML=g+'</svg>';return sp;}
/* fractal cards went to Pattern Lab with the Fractals tab. Once Pattern Lab has copied them, they leave this pile. */
function ntDropMovedCards(){const s=NTS();let copied=false;
  try{const p=JSON.parse(localStorage.getItem('patternlab.v1')||'null');copied=!!(p&&p.from&&p.from.orbit);}catch(e){}
  if(copied&&s.dad.some(c=>c.kind==='fractal')){s.dad=s.dad.filter(c=>c.kind!=='fractal');save();}}
function ntDadView(box){
  ntDropMovedCards();const s=NTS();say('hero',NT_DATA.pix.dad);
  if(!s.dad.length){box.append(el('div',{class:'panel nt-lockpanel'},el('h2',{},'No cards yet'),el('p',{},'On any board, press "Show Dad: save this" to keep it here until you can show him.')));return;}
  box.append(el('div',{class:'nt-dadlist'},s.dad.map((c,i)=>el('div',{class:'panel nt-dad'},
    el('div',{class:'nt-dadtop'},el('b',{},c.why),el('span',{class:'label'},c.d)),el('h3',{},c.title),
    ntMini(c),c.kind==='fractal'?el('p',{class:'label'},'Fractal cards now live in Pattern Lab. Open Pattern Lab once to move this one there.'):null,c.img?el('img',{src:c.img,alt:'',class:'nt-dadimg'}):null,c.lines?el('ul',{class:'paper-list'},c.lines.map(t=>el('li',{},t))):null,
    el('button',{class:'btn alt',type:'button',onclick:()=>{SFX.tap();s.dad.splice(i,1);save();startNT();}},'We looked at it')))));
}

/* ---------- Anomaly Log ---------- */
function ntLogView(box){
  const s=NTS(),A=NT_DATA.anomalies,got=A.filter(a=>s.log[a.id]).length;say('hero',NT_DATA.pix.log);
  for(const fam of NT_DATA.families){
    if(!fam.open){box.append(el('div',{class:'panel nt-later'},el('h2',{},fam.name),el('p',{},fam.note)));continue;}
    const list=A.filter(a=>a.fam===fam.id);
    box.append(el('div',{class:'panel nt-logfam'},el('div',{class:'nt-logtop'},el('h2',{},fam.name),el('span',{class:'nt-count'},`${list.filter(a=>s.log[a.id]).length} of ${list.length} found`)),
      el('div',{class:'nt-tiles'},list.map(a=>s.log[a.id]
        ?el('div',{class:'nt-tile got'},el('h3',{},a.title),el('p',{},a.fact),el('div',{class:'nt-tilefoot'},el('span',{class:'label'},'Logged '+s.log[a.id]),
            el('button',{class:'chip',type:'button',onclick:()=>{SFX.tap();ntDadSave({kind:'anomaly',title:'Anomaly: '+a.title,lines:[a.fact]});}},'Show Dad')))
        :el('div',{class:'nt-tile'},el('h3',{},'?  Not found yet'),el('p',{},'Hint: '+a.where))))));
  }
  if(got===A.length)say('cheer','Every Primes anomaly is in the log. That is a full set.');
}

/* ---------- Cadet ---------- */
function ntCadet(box){
  const s=NTS();say('hero',NT_DATA.pix.cadet);
  const pickRow=el('div',{class:'row'},
    el('button',{class:'btn'+(s.rect?' alt':''),type:'button',onclick:()=>{SFX.tap();box.textContent='';ntRect(box);}},s.rect?'1. Rectangle Builder (done)':'1. Rectangle Builder'),
    el('button',{class:'btn'+(s.rect&&!s.sieve?'':' alt'),type:'button',onclick:()=>{SFX.tap();box.textContent='';ntSieveBoard(box);}},s.sieve?'2. Checklist board 1-20 (done)':'2. Checklist board 1-20'));
  box.append(el('div',{class:'panel nt-intro'},el('h2',{},'What is a prime?'),
    el('p',{},'Lesson 1 builds rectangles out of dots. Lesson 2 runs your checklist on every number from 1 to 20, like on the whiteboard.'),pickRow));
}
function ntRect(box){
  const s=NTS(),NUMS=NT_DATA.rectNumbers;let idx=0;
  const head=el('div',{class:'nt-recthead'}),dots=el('div',{class:'nt-dots','aria-live':'polite'}),status=el('div',{class:'nt-rectstatus'});
  const found=el('div',{class:'row nt-found','aria-label':'Rectangles found'}),act=el('div',{class:'row'});
  const minus=el('button',{class:'btn alt nt-step',type:'button','aria-label':'One row fewer',onclick:()=>setRows(rows-1)},'− row');
  const plus=el('button',{class:'btn alt nt-step',type:'button','aria-label':'One row more',onclick:()=>setRows(rows+1)},'+ row');
  const rowsOut=el('div',{class:'nt-rowsout'});
  box.append(el('div',{class:'panel nt-rect'},head,el('div',{class:'row nt-rowctl'},minus,rowsOut,plus),dots,status,el('div',{class:'label'},'Rectangles found'),found,act));
  let N,rows,got,tries;
  function load(){N=NUMS[idx];rows=1;got=new Set();tries=0;head.textContent='';head.append(el('h2',{},`${N} ${N===1?'dot':'dots'}`),el('span',{class:'label'},`Number ${idx+1} of ${NUMS.length}`));
    say('hero',NT_DATA.rectIntro[N]);act.textContent='';act.append(el('button',{class:'btn',type:'button',onclick:allFound},'I found them all'));paint(false);}
  function pairs(n){const p=[];for(let a=1;a*a<=n;a++)if(n%a===0)p.push(a+'×'+n/a);return p;}
  function key(r,c){return Math.min(r,c)+'×'+Math.max(r,c);}
  function setRows(r){if(r<1||r>N)return;SFX.tap();rows=r;paint(true);}
  function paint(moved){
    minus.disabled=rows<=1;plus.disabled=rows>=N;rowsOut.textContent=`${rows} ${rows===1?'row':'rows'}`;
    const per=Math.floor(N/rows),left=N-per*rows,whole=left===0;
    dots.textContent='';const W=dots.clientWidth||600;dots.style.setProperty('--dot',Math.max(14,Math.min(46,(W-24)/(Math.max(per,left,1)*1.3)))+'px');
    const grid=el('div',{class:'nt-dotgrid'+(whole?' whole':'')+(moved?' moved':''),style:`grid-template-columns:repeat(${Math.max(per,1)},var(--dot))`});
    for(let i=0;i<per*rows;i++)grid.append(el('i',{}));
    dots.append(grid);
    if(left)dots.append(el('div',{class:'nt-left'},el('div',{class:'nt-leftdots'},Array.from({length:left},()=>el('i',{}))),el('span',{},`${left} left over`)));
    status.textContent='';
    if(per===0){status.append(`Not enough dots for ${rows} rows.`);return;}
    if(whole){const k=key(rows,per),isNew=!got.has(k);got.add(k);
      status.append(el('b',{},`${rows} ${rows===1?'row':'rows'} of ${per}: a rectangle.`),' ',rows===per?'It is a square!':'',isNew?'':` You already found ${k.replace('×',' × ')}${k!==rows+'×'+per?' (turned)':''}.`);
      if(isNew)SFX.ok();}
    else status.append(`${rows} rows of ${per}, with ${left} left over. Not a rectangle.`);
    found.textContent='';[...got].sort((a,b)=>+a.split('×')[0]-+b.split('×')[0]).forEach(k=>found.append(el('span',{class:'nt-pair'},k.replace('×',' × '))));
    if(!got.size)found.append(el('span',{class:'label'},'none yet'));
  }
  function allFound(){
    const need=pairs(N),miss=need.filter(p=>!got.has(p));
    if(miss.length){tries++;SFX.no();
      if(tries===1)say('hint',`There ${miss.length===1?'is':'are'} still ${miss.length===1?'one':miss.length} more. Try a number of rows you have not tried yet.`);
      else{const r=+miss[0].split('×')[0];say('hint',`Try ${r} ${r===1?'row':'rows'}.`);}
      return;}
    SFX.ok();act.textContent='';
    if(N===1){say('hint','1 makes one rectangle, but it is a single dot, not a line. A prime needs a line of 2 or more dots. Is 1 prime? Tap the dot.');
      const dot=dots.querySelector('.nt-dotgrid');dot.classList.add('nt-onedot');ntTag(dot,'p-one','The single dot');dot.addEventListener('click',()=>finish(),{once:true});return;}
    if(NT_DATA.rectAfter[N]){say('cheer',NT_DATA.rectAfter[N]);act.append(el('button',{class:'btn',type:'button',onclick:next},'Next number'));return;}
    say('hero',`You found ${need.length} ${need.length===1?'rectangle':'rectangles'} for ${N}. So is ${N} prime?`);
    const ans=isP=>{if(isP===(need.length===1)){SFX.ok();say('cheer',isP?`Yes. ${N} only makes a line, so ${N} is prime.`:`Right. ${N} makes more than one rectangle, so it is not prime. It is composite.`);act.textContent='';act.append(el('button',{class:'btn',type:'button',onclick:next},'Next number'));}
      else{SFX.no();say('hint',isP?`Look at your rectangles: ${N} makes ${need.length}. A prime makes only one, a line.`:`Look at your rectangles: ${N} makes only one, a line. That is what a prime does.`);}};
    act.append(el('button',{class:'btn teal',type:'button',onclick:()=>ans(true)},'Prime: only a line'),el('button',{class:'btn yellow',type:'button',onclick:()=>ans(false)},'Not prime: more than one'));
  }
  function next(){SFX.tap();idx++;if(idx<NUMS.length)load();else finish();}
  function finish(){act.textContent='';const first=!s.rect;s.rect=true;save();
    ntDone({title:'Prime found!',lines:['A prime makes exactly one rectangle: a line.','1 is a single dot, so it is neither prime nor composite.'],stars:first?2:1,
      next:()=>{NTS().tab='cadet';save();startNT();const b=$('#stage .nt-body');b.textContent='';ntSieveBoard(b);},nextLabel:'Checklist board'});}
  /* drag up or down on the dots to change the rows */
  let dragY=null,dragRows=1;
  dots.addEventListener('pointerdown',e=>{dragY=e.clientY;dragRows=rows;});
  dots.addEventListener('pointermove',e=>{if(dragY==null)return;const r=Math.max(1,Math.min(N,dragRows+Math.round((e.clientY-dragY)/40)));if(r!==rows)setRows(r);});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>dots.addEventListener(ev,()=>{dragY=null;}));
  load();
}
function ntSieveBoard(box){
  const s=NTS(),T=NT_DATA.sieveTo,Q=NT_DATA.sieveQuestions,nums=[];for(let n=1;n<=T;n++)nums.push(n);
  const {board,cells}=ntBoard({nums,cols:5,tail:0,start:1,cls:'nt-cadetboard'});
  cells.forEach(c=>c.classList.add('wait'));
  const ask=el('div',{class:'nt-ask','aria-live':'polite'}),btns=el('div',{class:'row nt-yesno'}),read=el('div',{class:'nt-read'});
  box.append(el('div',{class:'panel nt-boardpanel'},board),el('div',{class:'panel nt-askpanel'},ask,btns,read));
  let n=1,qi=0;const stamped=[];
  function readout(){read.textContent='';read.append(el('div',{},el('span',{class:'label'},'Rule: '),'Even? Ends in 0 or 5? In the 3 times table? A yes knocks a number out.'),
    el('div',{},el('span',{class:'label'},'Stamped in: '),stamped.length?stamped.join(', '):'none yet'),el('div',{},el('span',{class:'label'},'Count: '),String(stamped.length)));}
  function show(){cells.forEach(c=>c.classList.remove('cur'));if(n>T)return done();const c=cells.get(n);c.classList.add('cur');
    ask.textContent='';btns.textContent='';
    if(n===1){ask.append(el('b',{},'1. '),'It makes a single dot. Is 1 prime?');
      btns.append(el('button',{class:'btn teal',type:'button',onclick:()=>one(true)},'Prime'),el('button',{class:'btn yellow',type:'button',onclick:()=>one(false)},'Not prime'));return;}
    const q=Q[qi];ask.append(el('b',{},n+'. '),q.ask(n));
    btns.append(el('button',{class:'btn teal',type:'button',onclick:()=>answer(true)},'Yes'),el('button',{class:'btn yellow',type:'button',onclick:()=>answer(false)},'No'));}
  function one(saidPrime){const c=cells.get(1);c.classList.remove('wait');c.classList.add('out');
    say(saidPrime?'hint':'cheer',(saidPrime?'Not quite. ':'Right. ')+'A prime makes a line of 2 or more dots. 1 is a single dot, so it is not prime, and not composite either. That is an anomaly: tap the 1 to log it.');
    ntTag(c,'p-one','1');n=2;qi=0;show();readout();}
  function answer(yes){const q=Q[qi],truth=q.test(n),c=cells.get(n);
    if(yes!==truth){SFX.no();say('hint','Check again. '+(truth?q.why(n):q.whyNot(n)));return;}
    SFX.tap();
    if(truth){
      if(n===q.base){c.classList.remove('wait');stamped.push(n);const id={2:'p-two',5:'p-five',3:'p-three'}[n];
        say('hint',`Yes... but ${n} IS ${n}. Its only rectangle is a line: 1 × ${n}. So ${n} stays in! An anomaly: tap it to log it.`);ntTag(c,id,String(n));n++;qi=0;show();readout();return;}
      c.classList.remove('wait');c.classList.add('out');say('hero',q.out(n));n++;qi=0;show();readout();return;}
    qi++;if(qi<Q.length){show();return;}
    c.classList.remove('wait');c.classList.add('stamp');anim(c,'pop');stamped.push(n);SFX.ok();say('cheer',`No to everything: ${n} is stamped in. Prime!`);n++;qi=0;show();readout();}
  function done(){ask.textContent='All 20 checked.';btns.textContent='';const first=!s.sieve;s.sieve=true;save();
    btns.append(el('button',{class:'btn',type:'button',onclick:()=>ntGo('pilot')},'Go to Pilot'));
    ntDone({title:'Checklist board done!',lines:[`Primes from 1 to 20: ${stamped.join(', ')}.`,`That is ${stamped.length} primes.`,'Next: Pilot, with ready-made gates on bigger boards.'],stars:first?3:1,next:()=>ntGo('pilot'),nextLabel:'Go to Pilot'});}
  readout();show();
}

/* ---------- Pilot ---------- */
function ntPilot(box){
  const s=NTS(),P=s.pilot,D=NT_DATA.pix;say('hero',D.pilot);
  const maxK=9;if(P.k>maxK)P.k=0;
  const w=ntWin(P.k),nums=ntRange(w);
  P.gates=P.gates.filter(id=>ntGate(id));
  let tries=0,lastFake=null;
  const aim=el('div',{class:'row nt-aim'},
    el('button',{class:'btn alt nt-step',type:'button','aria-label':'Aim at the hundred before',disabled:P.k<=0,onclick:()=>{SFX.tap();P.k--;save();startNT();}},'◀ Back 100'),
    el('div',{class:'nt-window'},el('span',{class:'label'},'Window'),el('b',{},`${withCommas(w.a)} – ${withCommas(w.b)}`)),
    el('button',{class:'btn alt nt-step',type:'button','aria-label':'Aim at the next hundred',disabled:P.k>=maxK,onclick:()=>{SFX.tap();P.k++;save();startNT();}},'Next 100 ▶'));
  const colsRow=el('div',{class:'row',role:'radiogroup','aria-label':'Board width'},[10,6].map(c=>el('button',{class:'chip',type:'button',role:'radio','aria-checked':String(P.cols===c),'aria-pressed':String(P.cols===c),onclick:()=>{if(P.cols===c)return;SFX.tap();P.cols=c;save();startNT();}},c+' wide')));
  const gates=el('div',{class:'nt-gates',role:'group','aria-label':'Gates'});
  const {board,cells}=ntBoard({nums,cols:P.cols,tail:0,start:w.a});
  const read=el('div',{class:'nt-read','aria-live':'polite'});
  const check=el('button',{class:'btn',type:'button',onclick:checkSet},'Check my set');
  box.append(el('div',{class:'panel nt-ctl'},aim,el('div',{class:'row nt-ctlrow'},el('span',{class:'label'},'Board'),colsRow),el('div',{class:'label'},'Gates (they run in the order you turn them on)'),gates),
    el('div',{class:'panel nt-boardpanel'},board),
    el('div',{class:'panel nt-askpanel'},read,el('div',{class:'row'},check,ntDadButton(()=>({kind:'board',title:`Pilot board ${withCommas(w.a)} – ${withCommas(w.b)}, ${P.cols} wide`,a:w.a,b:w.b,cols:P.cols,lit:cur.lit,anom:cur.anom,
      lines:[`Gates: ${P.gates.length?P.gates.map(id=>ntGate(id).label).join(' → '):'none'}`,`Lit: ${cur.lit.length}`]})))));
  let cur={lit:nums.slice(),anom:[]},prevOut=new Map(),prevAnom=new Set();
  function paintGates(){gates.textContent='';NT_GATES.forEach(g=>{const i=P.gates.indexOf(g.id);
    gates.append(el('button',{class:'chip nt-gate',type:'button','aria-pressed':String(i>=0),'aria-label':g.label+(i>=0?`, on, gate ${i+1}`:', off'),
      onclick:()=>{SFX.tap();if(i>=0)P.gates.splice(i,1);else P.gates.push(g.id);save();paintGates();run(true);}},i>=0?el('span',{class:'nt-ord'},String(i+1)):null,g.label));});}
  function run(animate){
    const R=ntPilotRun(nums,P.gates);cells.forEach(c=>c.classList.remove('fake'));
    /* one gate at a time: numbers knocked out by gate 1 fade first, then gate 2, ... */
    const steps=P.gates.map(()=>[]),back=[];
    nums.forEach(n=>{const f=R.fate.get(n),was=prevOut.has(n);if(f!=null&&!was)steps[f].push(n);else if(f==null&&was)back.push(n);});
    back.forEach(n=>cells.get(n).classList.remove('out'));
    let t=0;steps.forEach(list=>{if(!list.length)return;const go=()=>list.forEach(n=>cells.get(n).classList.add('out'));if(animate&&t)later(go,t);else go();t+=animate?300:0;});
    prevOut=new Map(R.fate);
    const lit=nums.filter(n=>!R.fate.has(n));
    const anom=[];
    cells.forEach((c,n)=>{if(c.classList.contains('anom'))ntUntag(c);});
    const fin=()=>{
      /* on a clean 6-wide board, 2 and 3 show the two-column anomaly; otherwise each gate shows its own */
      const onlyPrimes=lit.length&&lit.every(ntIsPrime),colsOn=P.cols===6&&onlyPrimes;
      if(colsOn)for(const n of [2,3])if(cells.has(n)&&lit.includes(n)){ntTag(cells.get(n),'p-cols',String(n)+', outside the two columns',!prevAnom.has(n));anom.push(n);}
      for(const [n,id,gid] of [[2,'p-two','g2'],[5,'p-five','g5'],[3,'p-three','g3']])if(cells.has(n)&&P.gates.includes(gid)&&!anom.includes(n)){ntTag(cells.get(n),id,String(n),!prevAnom.has(n));anom.push(n);}
      cur={lit,anom};prevAnom=new Set(anom);paintRead(R);};
    if(animate&&t>300)later(fin,t);else fin();
    tries=0;
  }
  function paintRead(R){read.textContent='';
    read.append(el('div',{},el('span',{class:'label'},'Gates: '),P.gates.length?P.gates.map((id,i)=>`${ntGate(id).label} (${R.counts[i]} out)`).join(' → '):'none yet. Turn one on.'),
      el('div',{},el('span',{class:'label'},'Lit: '),ntListLine(cur.lit)),el('div',{},el('span',{class:'label'},'Count: '),`${cur.lit.length} of ${nums.length}`));
    if(P.cols===6&&cur.anom.some(n=>n===2||n===3)&&cur.lit.every(ntIsPrime))read.append(el('div',{class:'nt-hint'},'Look at the columns the lit numbers sit in.'));}
  function checkSet(){
    const fakes=cur.lit.filter(n=>!ntIsPrime(n));cells.forEach(c=>c.classList.remove('fake'));
    if(!fakes.length){SFX.ok();const first=!P.clears.includes(w.a);if(first)P.clears.push(w.a);save();say('cheer',D.clear);
      const open=P.clears.length>=3,justOpened=first&&P.clears.length===3;
      ntDone({title:'Board cleared!',lines:[`${cur.lit.length} primes between ${withCommas(w.a)} and ${withCommas(w.b)}.`,`Gates used: ${P.gates.map(id=>ntGate(id).label).join(' → ')}.`,
        justOpened?'Three boards cleared: try Commander and build your own detector.':''].filter(Boolean),
        stars:first?2:1,next:justOpened?()=>ntGo('cmd'):(P.k<9&&P.clears.includes(1))?()=>{P.k++;save();startNT();}:null,nextLabel:justOpened?'Go to Commander':'Next 100'});return;}
    const f=fakes[0];if(f!==lastFake){tries=0;lastFake=f;}tries++;SFX.no();
    fakes.forEach(n=>cells.get(n).classList.add('fake'));
    if(f===1)say('hint',tries===1?'1 got through, but 1 is not prime: it is a single dot.':'Add the Knock out 1 gate.');
    else if(tries===1)say('hint',D.fakeFirst(withCommas(f)));
    else if(tries===2)say('hint',D.fakeSecond(withCommas(f)));
    else{const p=f===1?1:ntSmallestFactor(f),g=NT_GATES.find(x=>x.d===p);say('hint',g?D.fakeThird(withCommas(f),g.label):`${withCommas(f)} = ${p} × ${withCommas(f/p)}.`);}
  }
  paintGates();run(false);
}

/* ---------- Commander ---------- */
function ntOdometer(start,onAim,from){/* nine wheels; the last two stay at 01 because every window starts at a hundred-and-one */
  const digits=String(start).padStart(6,'0').split(''),old=from!=null?String(from).padStart(6,'0').split(''):digits,wrap=el('div',{class:'nt-odo',role:'group','aria-label':`Telescope aim: ${withCommas(start)}`});
  digits.forEach((d,i)=>{const p=5-i,fixed=p<2;
    const wheel=el('div',{class:'nt-wheel'+(fixed?' fixed':'')},el('span',{class:'nt-digit'},el('span',{class:'nt-strip',style:`--d:${old[i]}`,'data-d':d},'0123456789'.split('').map(x=>el('i',{},x)))));
    if(!fixed){wheel.prepend(el('button',{class:'nt-roll',type:'button','aria-label':`Turn the ${NT_PLACES[p]} wheel up`,onclick:()=>onAim(p,1)},'▲'));
      wheel.append(el('button',{class:'nt-roll',type:'button','aria-label':`Turn the ${NT_PLACES[p]} wheel down`,onclick:()=>onAim(p,-1)},'▼'));}
    wrap.append(wheel);if(p===3)wrap.append(el('span',{class:'nt-comma','aria-hidden':'true'},','));});
  requestAnimationFrame(()=>requestAnimationFrame(()=>wrap.querySelectorAll('.nt-strip').forEach(x=>x.style.setProperty('--d',x.dataset.d))));
  return wrap;}
const NT_PLACES=['ones','tens','hundreds','thousands','ten-thousands','hundred-thousands','millions','ten-millions','hundred-millions'];
function ntCmd(box){
  const s=NTS(),C=s.cmd,D=NT_DATA.pix;say('hero',D.cmd);
  C.rules=C.rules.filter(r=>r&&NT_PARTS[r.part]);
  if(C.k>NT_KMAX)C.k=0;C.rules.forEach(r=>{if(r.part==='sweep'&&r.n>NT_SWEEPMAX)r.n=NT_SWEEPMAX;});
  let w=ntWin(C.k),nums=ntRange(w),tail=ntTail(w);
  const aimBox=el('div',{class:'panel nt-ctl'}),rulesBox=el('div',{class:'panel nt-ctl'}),boardBox=el('div',{class:'panel nt-boardpanel'}),readBox=el('div',{class:'panel nt-askpanel','aria-live':'polite'}),look=el('div',{class:'nt-look'});
  box.append(aimBox,rulesBox,boardBox,readBox,look);
  let cells=null,lastFire=null;
  function setK(k,roll){const from=w.a;k=Math.max(0,Math.min(NT_KMAX,k));C.k=k;save();w=ntWin(k);nums=ntRange(w);tail=ntTail(w);lastFire=null;paintAim(roll?from:null);paintBoard();paintRead();look.textContent='';}
  function paintAim(from){
    aimBox.textContent='';
    const odo=ntOdometer(w.a,(p,dir)=>{SFX.flip();const digit=Math.floor(C.k/10**(p-2))%10,nd=(digit+dir+10)%10;setK(C.k+(nd-digit)*10**(p-2),true);},from);
    aimBox.append(el('div',{class:'nt-aimtop'},el('span',{class:'label'},'Telescope aim (turn the wheels)'),el('b',{class:'nt-window'},`${withCommas(w.a)} – ${withCommas(w.b)}`)),odo,
      el('div',{class:'row nt-zoom'},el('span',{class:'label'},'Jump further out'),
        ...[[10,'× 10'],[100,'× 100'],[1000,'× 1,000']].map(([f,lab])=>el('button',{class:'chip',type:'button',disabled:C.k===0||C.k*f>NT_KMAX,'aria-label':`Aim ${lab.replace('×','times')} further out`,onclick:()=>{SFX.tap();setK(C.k*f);}},lab)),
        el('button',{class:'chip',type:'button',onclick:()=>{SFX.tap();const dg=ri(3,6);setK(ri(Math.floor(10**(dg-1)/100),Math.floor((10**dg-1)/100)-1));}},'Random window'),
        el('button',{class:'chip',type:'button',disabled:C.k===0,onclick:()=>{SFX.tap();setK(0);}},'Back to 1 – 100')),
      w.a===1?el('div',{class:'label nt-note'},'The jumps work once the window is past 1 – 100: turn a wheel first.'):'');
  }
  function paintRules(){
    rulesBox.textContent='';
    const list=el('ol',{class:'nt-rules'});
    C.rules.forEach((r,i)=>{
      const actBtn=el('button',{class:'chip nt-act '+(r.act==='keep'?'keep':'outr'),type:'button','aria-label':`Rule ${i+1}: ${r.act==='keep'?'Keep':'Knock out'}. Tap to switch.`,onclick:()=>{SFX.tap();r.act=r.act==='keep'?'out':'keep';save();paintRules();}},r.act==='keep'?'Keep':'Knock out');
      const sel=el('select',{class:'nt-sel','aria-label':`Rule ${i+1} test`,onchange:e=>{r.part=e.target.value;if(r.part==='sweep'&&r.n<2)r.n=2;save();paintRules();}},
        Object.entries(NT_PARTS).map(([k,p])=>{const o=el('option',{value:k},'if it '+p.label);if(k===r.part)o.selected=true;return o;}));
      const inp=el('input',{class:'nt-num',type:'text',inputmode:'numeric',pattern:'[0-9]*',maxlength:r.part==='sweep'?'4':'6',value:String(r.n),'aria-label':`Rule ${i+1} number`,
        oninput:e=>{const v=e.target.value.replace(/[^0-9]/g,'');e.target.value=v;r.n=v===''?NaN:parseInt(v,10);bad.textContent=ntRuleOk(r)?'':(r.part==='sweep'?'Use 2 to 9,999.':'Type a number.');save();}});
      const bad=el('span',{class:'nt-bad'},ntRuleOk(r)?'':'Type a number.');
      list.append(el('li',{class:'nt-rule'},el('span',{class:'nt-ord'},String(i+1)),actBtn,sel,inp,bad,
        el('span',{class:'nt-ruleops'},
          el('button',{class:'iconbtn sm',type:'button','aria-label':`Move rule ${i+1} up`,disabled:i===0,onclick:()=>{SFX.tap();C.rules.splice(i-1,0,C.rules.splice(i,1)[0]);save();paintRules();}},'↑'),
          el('button',{class:'iconbtn sm',type:'button','aria-label':`Move rule ${i+1} down`,disabled:i===C.rules.length-1,onclick:()=>{SFX.tap();C.rules.splice(i+1,0,C.rules.splice(i,1)[0]);save();paintRules();}},'↓'),
          el('button',{class:'iconbtn sm',type:'button','aria-label':`Remove rule ${i+1}`,onclick:()=>{SFX.tap();C.rules.splice(i,1);save();paintRules();}},'✕'))));});
    rulesBox.append(el('div',{class:'nt-aimtop'},el('span',{class:'label'},'Your detector: rules run top to bottom; the first rule that fits decides. A number no rule fits stays lit.')),
      C.rules.length?list:el('p',{},'No rules yet. Add one: for example, Knock out if it is divisible by …'),
      el('div',{class:'row'},el('button',{class:'btn alt',type:'button',disabled:C.rules.length>=NT_RULEMAX,onclick:()=>{SFX.tap();C.rules.push({act:'out',part:'div',n:2});save();paintRules();}},'+ Add a rule'),
        el('button',{class:'btn',type:'button',onclick:fire},'Fire the detector'),
        ntDadButton(()=>({kind:'board',title:`Commander detector at ${withCommas(w.a)} – ${withCommas(w.b)}`,a:w.a,b:w.b,cols:10,lit:lastFire?lastFire.lit:nums,anom:[],
          lines:C.rules.map((r,i)=>`${i+1}. ${r.act==='keep'?'Keep':'Knock out'} if it ${NT_PARTS[r.part].label} ${withCommas(r.n||0)}`).concat(lastFire?[`Checks used: ${withCommas(lastFire.checks)}`]:[])}))));
  }
  function paintBoard(){boardBox.textContent='';const B=ntBoard({nums,cols:10,tail,start:w.a,tap:closer});cells=B.cells;
    boardBox.append(tail?el('div',{class:'label nt-note'},tail>0?`Each square shows the last ${tail} digits. Tap a number to look closer.`:'Squares show the numbers without commas. Tap a number to look closer.'):el('div',{class:'label nt-note'},'Tap a number to look closer.'),B.board);}
  function paintRead(){readBox.textContent='';
    if(!lastFire){readBox.append(el('div',{},el('span',{class:'label'},'Lit: '),`all ${nums.length}. Build a detector and fire it.`));return;}
    const F=lastFire,Sc=F.score;
    readBox.append(el('div',{},el('span',{class:'label'},'Lit: '),ntListLine(F.lit)),el('div',{},el('span',{class:'label'},'Count: '),`${F.lit.length} of ${nums.length}`),
      el('div',{class:'nt-score'},el('span',{},el('b',{},`${Sc.caught} of ${Sc.members}`),' primes caught'),el('span',{},el('b',{},String(Sc.fakes.length)),' fakes let through'),el('span',{},el('b',{},withCommas(F.checks)),' checks used')),
      F.best!=null?el('div',{class:'label'},`Fewest checks for a perfect fire on a ${F.dg}-digit window: ${withCommas(F.best)}`):'');}
  function fire(){
    const bad=C.rules.findIndex(r=>!ntRuleOk(r));if(bad>=0){SFX.no();say('hint',`Rule ${bad+1} needs a number${C.rules[bad].part==='sweep'?' from 2 to 9,999':''}.`);return;}
    if(!C.rules.length){SFX.no();say('hint','Add at least one rule first.');return;}
    SFX.tap();stopTimers();look.textContent='';
    const R=ntFire(nums,C.rules),Sc=ntScore(nums,R.lit);C.fires++;
    cells.forEach(c=>c.classList.remove('out','fake','lost','sel'));
    /* one rule at a time: the numbers each rule knocks out fade in turn */
    const steps=C.rules.map(()=>[]);nums.forEach(n=>{const f=R.fate.get(n);if(f&&f.act==='out')steps[f.i].push(n);});
    let t=0;steps.forEach(list=>{if(!list.length)return;later(()=>list.forEach(n=>cells.get(n).classList.add('out')),t);t+=300;});
    const dg=String(w.b).length,perfect=Sc.caught===Sc.members&&!Sc.fakes.length;
    if(perfect&&(C.best[dg]==null||R.checks<C.best[dg]))C.best[dg]=R.checks;
    lastFire={lit:R.lit,checks:R.checks,score:Sc,dg,best:C.best[dg]};save();
    later(()=>{paintRead();
      Sc.fakes.forEach(n=>cells.get(n).classList.add('fake'));Sc.lost.forEach(n=>cells.get(n).classList.add('lost'));
      if(perfect){SFX.ok();const first=!C.perfect.includes(w.a);if(first)C.perfect.push(w.a);
        const unlock=!s.spiral&&w.a>100;if(unlock)s.spiral=true;save();say('cheer',D.perfect);
        if(first||unlock)ntDone({title:unlock?'Primes cleared!':'Perfect detector!',lines:[`${Sc.members} ${Sc.members===1?'prime':'primes'} in ${withCommas(w.a)} – ${withCommas(w.b)}, all caught, no fakes.`,`Checks used: ${withCommas(R.checks)}. Can a shorter detector still be perfect?`,
          unlock?'That is a perfect detector beyond 100: Primes cleared.':''].filter(Boolean),stars:unlock?5:3,next:unlock?()=>ntGo('spiral'):null,nextLabel:'See the Spiral'});
        return;}
      SFX.no();
      if(Sc.fakes.length)say('hint',`${withCommas(Sc.fakes[0])}${Sc.fakes.length>1?` and ${Sc.fakes.length-1} more`:''} got through, but ${Sc.fakes.length>1?'they are':'it is'} not prime. Tap ${Sc.fakes.length>1?'one':'it'} to look closer, then add a rule that catches ${Sc.fakes.length>1?'them':'it'}.`);
      else{const n=Sc.lost[0],f=R.fate.get(n);say('hint',`${withCommas(n)} is prime, but rule ${f.i+1} knocked it out. Does a Keep rule above it help?`);}
    },t);
  }
  function closer(n){SFX.tap();cells.forEach(c=>c.classList.remove('sel'));cells.get(n).classList.add('sel');look.textContent='';
    look.append(ntCloser(n));look.scrollIntoView({behavior:'smooth',block:'nearest'});}
  paintAim();paintRules();paintBoard();paintRead();
}
/* A closer look at one number: the Odometer checks (last digit, digit sum) and its Star Cluster. */
function ntCloser(N){
  const panel=el('div',{class:'panel nt-closer'});
  const digits=String(N).split('');
  const wheels=el('div',{class:'nt-big','aria-label':withCommas(N)},digits.map((d,i)=>el('span',{class:'nt-bd','data-i':String(i)},d)));
  const odoOut=el('div',{class:'nt-odoout','aria-live':'polite'}),odoBtns=el('div',{class:'row'});
  panel.append(el('h2',{},'A closer look: '+withCommas(N)),wheels,el('div',{class:'label'},'Odometer checks'),odoBtns,odoOut);
  const yn=(q,truth,ok,why)=>{odoOut.append(el('div',{class:'nt-q'},q));const row=el('div',{class:'row'});
    const a=v=>{if(v===truth){SFX.ok();row.textContent='';row.append(el('b',{},v?'Yes. ':'No. '),why);ok();}else{SFX.no();say('hint','Look at it again. '+why);}};
    row.append(el('button',{class:'btn teal',type:'button',onclick:()=>a(true)},'Yes'),el('button',{class:'btn yellow',type:'button',onclick:()=>a(false)},'No'));odoOut.append(row);};
  const last=+digits[digits.length-1];
  odoBtns.append(el('button',{class:'btn alt',type:'button',onclick:()=>{SFX.tap();wheels.querySelectorAll('.nt-bd').forEach((b,i)=>b.classList.toggle('hi',i===digits.length-1));odoOut.textContent='';
      yn(`The last digit is ${last}. Can 2 divide ${withCommas(N)}?`,last%2===0,()=>yn(`Can 5 divide it?`,last%5===0,()=>{
        odoOut.append(el('p',{},`You only looked at one digit${digits.length>1?` out of ${digits.length}`:''}.`));
        if(digits.length>=4){const t=el('button',{class:'chip nt-claim',type:'button',onclick:()=>ntClaim('p-last',t)},ntLogged('p-last')?'Anomaly logged':'Anomaly! Log it');odoOut.append(t);}}
      ,`${last} ${last%5===0?'is':'is not'} 0 or 5.`),`${last} is ${last%2===0?'even':'odd'}.`);}},'Last digit check'),
    el('button',{class:'btn alt',type:'button',onclick:()=>{SFX.tap();wheels.querySelectorAll('.nt-bd').forEach(b=>b.classList.add('hi'));odoOut.textContent='';
      const sum=ntDigitSum(N);odoOut.append(el('div',{class:'nt-q'},`Add up all ${digits.length} digits. What do you get?`));
      const inp=el('input',{class:'nt-num',type:'text',inputmode:'numeric',pattern:'[0-9]*',maxlength:'3','aria-label':'Digit sum'});
      const go=()=>{const v=parseInt(inp.value,10);if(v===sum){SFX.ok();row.textContent='';row.append(el('b',{},`Digit sum: ${sum}.`));
          yn(`Can 3 divide ${sum}?`,sum%3===0,()=>yn(`Can 9 divide ${sum}?`,sum%9===0,()=>odoOut.append(el('p',{},`So 3 ${sum%3===0?'can':'cannot'} divide ${withCommas(N)}, and 9 ${sum%9===0?'can':'cannot'}. One small sum told you about a big number.`)),`${sum} ÷ 9 ${sum%9===0?'= '+sum/9:'leaves '+sum%9+' over'}.`),`${sum} ÷ 3 ${sum%3===0?'= '+sum/3:'leaves '+sum%3+' over'}.`);}
        else{SFX.no();say('hint',`Not quite. Add them one at a time: ${digits.join(' + ')}.`);}};
      const row=el('div',{class:'row'},inp,el('button',{class:'btn',type:'button',onclick:go},'Check'));inp.addEventListener('keydown',e=>{if(e.key==='Enter')go();});odoOut.append(row);inp.focus();}},'Digit sum check'));
  panel.append(el('div',{class:'label'},'Star Cluster: split it into prime elements'),ntCluster(N));
  return panel;
}
function ntCluster(N){
  const wrap=el('div',{class:'nt-cluster'}),msg=el('div',{class:'nt-odoout','aria-live':'polite'});
  const root={n:N,kids:null,tries:0};let sel=root;
  const inp=el('input',{class:'nt-num',type:'text',inputmode:'numeric',pattern:'[0-9]*',maxlength:'6','aria-label':'Split by'});
  const tree=el('div',{class:'nt-tree'});
  function leaves(t){return t.kids?leaves(t.kids[0]).concat(leaves(t.kids[1])):[t];}
  function node(t){const isP=ntIsPrime(t.n),b=el('button',{class:'nt-star'+(t===sel?' sel':'')+(t.kids?' split':'')+(isP&&!t.kids?' prime':'')+(t.fresh?' fresh':''),type:'button',
      'aria-label':withCommas(t.n)+(t===sel?', selected':''),onclick:()=>{if(t.kids)return;SFX.tap();sel=t;paint();}},withCommas(t.n));t.fresh=false;
    return el('div',{class:'nt-branch'},b,t.kids?el('div',{class:'nt-kids'},node(t.kids[0]),node(t.kids[1])):null);}
  function paint(){tree.textContent='';tree.append(node(root));
    const L=leaves(root);if(L.every(t=>ntIsPrime(t.n)||t.n===1)&&root.kids){msg.textContent='';msg.append(el('b',{},'Recipe: '),L.map(t=>withCommas(t.n)).sort((a,b)=>parseInt(a.replace(/,/g,''))-parseInt(b.replace(/,/g,''))).join(' × '),'. Every number has just one recipe of primes.');}}
  function split(){const f=parseInt(inp.value,10),n=sel.n;
    if(!(f>=1)){say('hint','Type a number to split by.');return;}
    if(n===1){SFX.no();say('hint','1 cannot split: it is a single dot.');return;}
    if(f===1||f===n){SFX.no();say('hint',`Splitting ${withCommas(n)} into 1 × ${withCommas(n)} does not split it. Try a number between 1 and ${withCommas(n)}.`);return;}
    if(f>n||n%f!==0){SFX.no();sel.tries++;say('hint',f>n?`${withCommas(f)} is bigger than ${withCommas(n)}.`:`${withCommas(n)} ÷ ${withCommas(f)} leaves ${withCommas(n%f)} over. Try another number.`);
      if(sel.tries>=2&&!help.parentNode)row.append(help);return;}
    SFX.ok();sel.kids=[{n:f,kids:null,tries:0,fresh:true},{n:n/f,kids:null,tries:0,fresh:true}];inp.value='';
    const next=leaves(root).find(t=>!ntIsPrime(t.n)&&t.n!==1);sel=next||leaves(root)[0];help.remove();paint();}
  const help=el('button',{class:'btn alt',type:'button',onclick:()=>{SFX.tap();const n=sel.n,p=ntSmallestFactor(n);
    if(p===n){say('hint',`Pix checked: ${withCommas(n)} has no factor except 1 and itself. It is prime, so it cannot split.`);primeTry(n);}
    else say('hint',`Pix tried 2, 3, 4 and up: the first number that divides ${withCommas(n)} is ${p}.`);}},'Ask Pix');
  function primeTry(n){if(!wrap.querySelector('.nt-claim')){const t=el('button',{class:'chip nt-claim',type:'button',onclick:()=>ntClaim('p-split',t)},ntLogged('p-split')?'Anomaly logged':'Anomaly! Primes don\'t split. Log it');msg.append(t);}}
  const row=el('div',{class:'row'},el('span',{class:'label'},'Split the selected star by'),inp,el('button',{class:'btn',type:'button',onclick:()=>{
    if(ntIsPrime(sel.n)){const f=parseInt(inp.value,10);if(f>1&&f<sel.n&&sel.n%f!==0){SFX.no();sel.tries++;say('hint',`${withCommas(sel.n)} ÷ ${withCommas(f)} leaves ${withCommas(sel.n%f)} over.`);if(sel.tries>=2){say('hint',`${withCommas(sel.n)} will not split, whatever you try. It is prime: a prime is its own recipe.`);primeTry(sel.n);}return;}}
    split();}},'Split'));
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')row.querySelector('.btn').click();});
  wrap.append(tree,row,msg);paint();return wrap;
}

/* ---------- Light Board: every number starts dark; each button lights the numbers in its set.
   Buttons stack as AND: Prime, then Odd lights only the odd primes. (Bryan, 2026-12-16) */
const NT_LIGHTS=[
  {id:'prime',label:()=>'Prime',test:n=>ntIsPrime(n)},
  {id:'odd',label:()=>'Odd',test:n=>n%2===1},
  {id:'even',label:()=>'Even',test:n=>n%2===0},
  {id:'d3',label:()=>'Divisible by 3',test:n=>n%3===0},
  {id:'d5',label:()=>'Divisible by 5',test:n=>n%5===0},
  {id:'d9',label:()=>'Divisible by 9',test:n=>n%9===0},
  {id:'sq',label:()=>'Square',test:n=>{const r=Math.round(Math.sqrt(n));return r*r===n;}},
  {id:'pal',label:()=>'Palindrome',test:n=>ntIsPal(n)},
  {id:'ends',label:L=>`Ends in ${L.ends}`,test:(n,L)=>n%10===L.ends,param:'ends',opts:[0,1,2,3,4,5,6,7,8,9]},
  {id:'dsum',label:L=>`Digit sum is ${L.dsum}`,test:(n,L)=>ntDigitSum(n)===L.dsum,param:'dsum',opts:Array.from({length:54},(_,i)=>i+1)},
];
/* a palindrome reads the same forwards and backwards: 7, 44, 121, 12,321 (2026-12-20) */
function ntIsPal(n){const s=String(n);for(let i=0,j=s.length-1;i<j;i++,j--)if(s[i]!==s[j])return false;return true;}
function ntLightSet(nums,on,L){const F=on.map(id=>NT_LIGHTS.find(f=>f.id===id)).filter(Boolean);return F.length?nums.filter(n=>F.every(f=>f.test(n,L))):[];}
function ntLight(box){
  const s=NTS(),L=s.light;if(!(L.k>=0&&L.k<=NT_KMAX))L.k=0;L.on=L.on.filter(id=>NT_LIGHTS.some(f=>f.id===id));
  say('hero',NT_DATA.pix.light);
  const w=ntWin(L.k),nums=ntRange(w),tail=ntTail(w);
  const go=k=>{SFX.tap();L.k=Math.max(0,Math.min(NT_KMAX,k));save();startNT();};
  const jump=el('input',{class:'nt-num',type:'text',inputmode:'numeric',pattern:'[0-9]*',maxlength:'6','aria-label':'A number to aim at, 1 to 999,999'});
  const doJump=()=>{const n=parseInt(jump.value,10);if(!(n>=1&&n<=NT_MAXN)){SFX.no();say('hint','Type a number from 1 to 999,999.');return;}go(Math.floor((n-1)/100));};
  jump.addEventListener('keydown',e=>{if(e.key==='Enter')doJump();});
  const aim=el('div',{class:'row nt-aim'},
    el('button',{class:'btn alt nt-step',type:'button','aria-label':'Aim at the hundred before',disabled:L.k<=0,onclick:()=>go(L.k-1)},'◀ Back 100'),
    el('div',{class:'nt-window'},el('span',{class:'label'},'Window'),el('b',{},`${withCommas(w.a)} – ${withCommas(w.b)}`)),
    el('button',{class:'btn alt nt-step',type:'button','aria-label':'Aim at the next hundred',disabled:L.k>=NT_KMAX,onclick:()=>go(L.k+1)},'Next 100 ▶'));
  const aim2=el('div',{class:'row nt-aim'},el('span',{class:'label'},'Aim at'),jump,el('button',{class:'chip',type:'button',onclick:doJump},'Go'),
    el('button',{class:'chip',type:'button',onclick:()=>go(ri(0,NT_KMAX))},'Random hundred'),el('button',{class:'chip',type:'button',disabled:L.k===0,onclick:()=>go(0)},'Back to 1 – 100'));
  const btns=el('div',{class:'nt-gates',role:'group','aria-label':'Light-up buttons'});
  const cardBox=el('div',{},el('div',{class:'panel nf-card nf-tap'},el('p',{class:'label'},NF_DATA.tapHint)));let sel=null;
  const {board,cells}=ntBoard({nums,cols:10,tail,start:w.a,tap:(n,c)=>{SFX.tap();if(sel)sel.classList.remove('nf-sel');sel=c;c.classList.add('nf-sel');NTS().facts.n=n;save();
    cardBox.textContent='';cardBox.append(nfCard(n));requestAnimationFrame(()=>cardBox.scrollIntoView({block:'nearest',behavior:'smooth'}));}});
  cells.forEach(c=>c.classList.add('dark'));
  const read=el('div',{class:'nt-read','aria-live':'polite'});
  let lit=[],prevAnom=new Set();
  box.append(el('div',{class:'panel nt-ctl'},aim,aim2,el('div',{class:'label'},'Light up the numbers that are… (more buttons: a number must fit all of them)'),btns),
    el('div',{class:'panel nt-boardpanel'},tail?el('div',{class:'label nt-note'},tail>0?`Each square shows the last ${tail} digits.`:'Squares show the numbers without commas.'):'',board),
    cardBox,
    el('div',{class:'panel nt-askpanel'},read,el('div',{class:'row'},
      el('button',{class:'btn alt',type:'button',disabled:!L.on.length,onclick:()=>{SFX.tap();L.on=[];save();startNT();}},'All dark again'),
      ntDadButton(()=>({kind:'board',title:`Light Board ${withCommas(w.a)} – ${withCommas(w.b)}: ${L.on.map(id=>NT_LIGHTS.find(f=>f.id===id).label(L)).join(' AND ')||'nothing on'}`,a:w.a,b:w.b,cols:10,lit,anom:[...prevAnom],lines:[`Lit: ${lit.length} of ${nums.length}`]})))));
  function paintBtns(){btns.textContent='';NT_LIGHTS.forEach(f=>{const on=L.on.includes(f.id);
    const b=el('button',{class:'chip nt-gate',type:'button','aria-pressed':String(on),onclick:()=>{SFX.tap();if(on)L.on=L.on.filter(x=>x!==f.id);else L.on.push(f.id);save();paintBtns();apply();}},f.label(L));
    if(!f.param){btns.append(b);return;}
    const sel=el('select',{class:'nt-sel nt-param','aria-label':f.id==='ends'?'Last digit':'Digit sum',onchange:e=>{L[f.param]=+e.target.value;save();paintBtns();apply();}},
      f.opts.map(v=>{const o=el('option',{value:String(v)},String(v));if(v===L[f.param])o.selected=true;return o;}));
    btns.append(el('span',{class:'nt-paramgroup'},b,sel));});}
  function apply(){
    lit=ntLightSet(nums,L.on,L);const Ls=new Set(lit);
    cells.forEach((c,n)=>{c.classList.toggle('dark',!Ls.has(n));});
    /* anomalies: a single lit prime that a "never prime" rule should have ruled out */
    const anom=[];cells.forEach(c=>{if(c.classList.contains('anom'))ntUntag(c);});
    if(L.on.includes('prime')&&lit.length===1){const n=lit[0],on=id=>L.on.includes(id);
      const id=n===2&&on('even')?'p-two':n===5&&(on('d5')||(on('ends')&&L.ends===5))?'p-five':n===3&&on('d3')?'p-three':null;
      if(id){ntTag(cells.get(n),id,String(n),!prevAnom.has(n));anom.push(n);}}
    prevAnom=new Set(anom);
    read.textContent='';const names=L.on.map(id=>NT_LIGHTS.find(f=>f.id===id).label(L));
    read.append(el('div',{},el('span',{class:'label'},'Buttons on: '),names.length?names.join(' AND '):'none. Press a button to light up its numbers.'),
      el('div',{},el('span',{class:'label'},'Lit: '),L.on.length?ntListLine(lit):'nothing yet'),
      el('div',{},el('span',{class:'label'},'Count: '),`${lit.length} of ${nums.length}`));
    if(L.on.length&&!lit.length)say('hint','Nothing lights up: no number in this window fits every button. Turn one off, or aim somewhere else.');
    else if(anom.length)say('hint','Only one number lit up, and it should not be there. An anomaly: tap it to log it.');
  }
  paintBtns();apply();
}


/* ---------- Number Facts (2026-12-20): a card for any number 0 to 999,999. The kind words, factors and digit sum are
   worked out here; the fun facts come from number-facts-data.js (Bryan's list). ---------- */
function nfFactors(n){const f=[];let m=n;for(let d=2;d*d<=m;d++)while(m%d===0){f.push(d);m/=d;}if(m>1)f.push(m);return f;}
/* how many divisors, and what all the divisors add up to (the number itself included) */
function nfDivs(n){if(n<1)return {count:0,sum:0};const f=nfFactors(n),pw={};f.forEach(p=>pw[p]=(pw[p]||0)+1);let count=1,sum=1;
  for(const [p,e] of Object.entries(pw)){count*=e+1;sum*=(Math.pow(+p,e+1)-1)/(+p-1);}return {count,sum};}
function nfSq(n){const r=Math.round(Math.sqrt(n));return r*r===n;}
function nfCube(n){const r=Math.round(Math.cbrt(n));return r*r*r===n;}
function nfTri(n){return nfSq(8*n+1);}
function nfFib(n){return nfSq(5*n*n+4)||nfSq(5*n*n-4);}
function nfKinds(n){
  if(n===0)return ['zero','even','square','cube','Fibonacci'];
  const k=[n%2?'odd':'even'],d=nfDivs(n),proper=d.sum-n;
  if(n===1)k.push('neither prime nor composite');else if(ntIsPrime(n)){k.push('prime');if(ntIsPrime(n-2)||ntIsPrime(n+2))k.push('twin prime');}else k.push('composite');
  if(nfSq(n))k.push('square');if(nfCube(n))k.push('cube');if(nfTri(n))k.push('triangular');if(nfFib(n))k.push('Fibonacci');
  if(n>1&&(n&(n-1))===0)k.push('power of 2');if(n>1&&proper===n)k.push('perfect');if(proper>n)k.push('abundant');if(ntIsPal(n))k.push('palindrome');
  return k;
}
function nfFact(n){return window.NF_DATA&&NF_DATA.facts[n]||'';}
function nfFactList(){return window.NF_DATA?Object.keys(NF_DATA.facts).map(Number).sort((a,b)=>a-b):[];}
function nfSeen(n){if(nfFact(n)){const F=NTS().facts;if(!F.seen[n]){F.seen[n]=ntToday();save();}}}
function nfCard(n){
  const f=nfFactors(n),d=nfDivs(n),fun=nfFact(n),digits=String(n).split('');
  const factors=n<2?(n===0?'Every number divides 0.':'1 has no prime factors.'):ntIsPrime(n)?`Prime: only 1 and ${withCommas(n)} divide it.`:f.map(withCommas).join(' × ');
  const card=el('div',{class:'panel nf-card','aria-live':'polite'},
    el('h2',{},withCommas(n)),
    el('div',{class:'nf-kinds','aria-label':'What kind of number'},nfKinds(n).map(x=>el('span',{class:'nf-kind'},x))),
    el('dl',{class:'nf-rows'},
      el('dt',{},'Factors'),el('dd',{},factors),
      n>0?el('dt',{},'Divisors'):null,n>0?el('dd',{},`${withCommas(d.count)} ${d.count===1?'divisor':'divisors'}`):null,
      el('dt',{},'Digit sum'),el('dd',{},digits.length>1?`${digits.join(' + ')} = ${ntDigitSum(n)}`:String(n))),
    fun?el('p',{class:'nf-fun'},fun):el('p',{class:'label'},'No fun fact for this one yet. Its card is still true.'),
    el('div',{class:'row'},ntDadButton(()=>({kind:'fact',title:`Number card: ${withCommas(n)}`,lines:[nfKinds(n).join(', '),...(fun?[fun]:[])]}))));
  nfSeen(n);return card;
}
function ntFacts(box){
  const s=NTS(),F=s.facts,list=nfFactList();if(!(F.n>=0&&F.n<=NT_MAXN))F.n=1;
  say('hero',NF_DATA.intro);
  const show=n=>{SFX.tap();F.n=Math.max(0,Math.min(NT_MAXN,n));save();startNT();};
  const nextFun=dir=>{const n=dir>0?list.find(x=>x>F.n):[...list].reverse().find(x=>x<F.n);return n==null?null:n;};
  const jump=el('input',{class:'nt-num',type:'text',inputmode:'numeric',pattern:'[0-9]*',maxlength:'6','aria-label':'A number to look up, 0 to 999,999'});
  const doJump=()=>{const v=jump.value.trim(),n=parseInt(v,10);if(!/^\d+$/.test(v)||!(n>=0&&n<=NT_MAXN)){SFX.no();say('hint','Type a number from 0 to 999,999.');return;}show(n);};
  jump.addEventListener('keydown',e=>{if(e.key==='Enter')doJump();});
  const nb=nextFun(-1),na=nextFun(1),seen=list.filter(n=>F.seen[n]).length;
  box.append(el('div',{class:'panel nt-ctl'},
    el('div',{class:'row nt-aim'},
      el('button',{class:'btn alt nt-step',type:'button','aria-label':'The number before',disabled:F.n<=0,onclick:()=>show(F.n-1)},`◀ ${withCommas(Math.max(0,F.n-1))}`),
      el('button',{class:'btn alt nt-step',type:'button','aria-label':'The number after',disabled:F.n>=NT_MAXN,onclick:()=>show(F.n+1)},`${withCommas(Math.min(NT_MAXN,F.n+1))} ▶`)),
    el('div',{class:'row nt-aim'},
      el('button',{class:'chip',type:'button',disabled:nb==null,onclick:()=>show(nb)},'◀ Fun fact before'),
      el('button',{class:'chip',type:'button',disabled:na==null,onclick:()=>show(na)},'Next fun fact ▶'),
      el('button',{class:'chip',type:'button',onclick:()=>{const r=list.filter(n=>n!==F.n);show(r[ri(0,r.length-1)]);}},'Random fun fact')),
    el('div',{class:'row nt-aim'},el('span',{class:'label'},'Look up'),jump,el('button',{class:'chip',type:'button',onclick:doJump},'Go')),
    el('div',{class:'label'},`Fun facts seen: ${seen} of ${list.length}`)),
    nfCard(F.n));
}

/* ---------- Prime Spiral ---------- */
let NT_SP=null;
function ntSpiralView(box){
  const s=NTS();say('hero',NT_DATA.pix.spiral);
  const SIDES=[3,5,7,9,11,15,21,31,41,61,81,101,141,201];
  if(!NT_SP){const N=201*201;NT_SP={...ntSpiral(N),pr:ntSieve(N)};}
  let side=SIDES.find(x=>x*x>=s.spiralN)||11;
  const cv=el('canvas',{class:'nt-canvas',role:'img','aria-label':'Prime spiral'});
  const slider=el('input',{type:'range',min:'0',max:String(SIDES.length-1),step:'1',value:String(SIDES.indexOf(side)),class:'nt-range','aria-label':'How far out the spiral winds'});
  const out=el('div',{class:'nt-read','aria-live':'polite'}),tagBox=el('div',{class:'row'});
  box.append(el('div',{class:'panel nt-ctl'},el('label',{class:'nt-slide'},el('span',{class:'label'},'How far out'),slider,el('b',{class:'nt-sideout'})),out,tagBox),el('div',{class:'panel nt-boardpanel nt-spiralbox'},cv),
    el('div',{class:'row'},ntDadButton(()=>({kind:'spiral',title:`Prime Spiral wound out to ${withCommas(side*side)}`,lines:[`${countP()} primes lit out of ${withCommas(side*side)} numbers.`]}))));
  function countP(){let c=0;for(let n=2;n<=side*side;n++)c+=NT_SP.pr[n];return c;}
  function draw(){
    const W=Math.min(cv.parentNode.clientWidth-8,1000);if(W<=0)return;const dpr=Math.min(2,window.devicePixelRatio||1);
    cv.width=W*dpr;cv.height=W*dpr;cv.style.width=W+'px';cv.style.height=W+'px';
    const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,W);
    const cs=W/side,h=Math.floor(side/2),N=side*side,showNum=cs>=40;
    for(let n=1;n<=N;n++){const x=(NT_SP.xs[n]+h)*cs,y=(NT_SP.ys[n]+h)*cs,p=NT_SP.pr[n];
      if(showNum){g.fillStyle=p?'#FFD23F':'#24357A';g.fillRect(x+2,y+2,cs-4,cs-4);g.fillStyle=p?'#14121F':'#C3CBEE';g.font=`700 ${Math.max(16,Math.min(24,cs*0.4))}px Lexend,system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(String(n),x+cs/2,y+cs/2+1);}
      else if(p){g.fillStyle='#FFD23F';const r=Math.max(1,cs*0.42);g.beginPath();g.arc(x+cs/2,y+cs/2,r,0,7);g.fill();}
      else if(cs>=5){g.fillStyle='#24357A';g.fillRect(x+cs*0.35,y+cs*0.35,cs*0.3,cs*0.3);}}
    if(!showNum){g.strokeStyle='#F4F1E8';g.lineWidth=2;g.strokeRect(h*cs,h*cs,cs,cs);}
    box.querySelector('.nt-sideout').textContent=`1 to ${withCommas(N)}`;
    out.textContent='';out.append(el('div',{},el('span',{class:'label'},'Lit: '),`${withCommas(countP())} primes out of ${withCommas(N)} numbers.`),el('div',{},showNum?'Tap a square to read it.':'1 is in the middle (white square). Tap a dot to read its number.'));
    tagBox.textContent='';if(N>=1000){const t=el('button',{class:'chip nt-claim',type:'button',onclick:()=>ntClaim('p-spiral',t)},ntLogged('p-spiral')?'Anomaly logged: the arms':'Anomaly! Diagonal arms. Log it');tagBox.append(t);}
  }
  slider.addEventListener('input',()=>{side=SIDES[+slider.value];s.spiralN=side*side;save();draw();});
  cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect(),cs=r.width/side,h=Math.floor(side/2),cx=Math.floor((e.clientX-r.left)/cs)-h,cy=Math.floor((e.clientY-r.top)/cs)-h;
    for(let n=1;n<=side*side;n++)if(NT_SP.xs[n]===cx&&NT_SP.ys[n]===cy){SFX.tap();say('hero',`That is ${withCommas(n)}. ${NT_SP.pr[n]?'Prime: lit.':n===1?'1, the centre. Not prime.':'Not prime: dark.'}`);break;}});
  ntObserve(cv.parentNode,draw);
  requestAnimationFrame(draw);
}
window.__nt={nfKinds,nfFactors,nfDivs,nfCard,nfFactList,ntIsPal,ntLightSet,NT_LIGHTS,ntIsPrime,ntSmallestFactor,ntDigitSum,ntWin,ntTail,ntLabel,ntPilotRun,ntFire,ntScore,ntSpiral,ntSieve,NT_GATES,NT_PARTS,ntRuleOk};
