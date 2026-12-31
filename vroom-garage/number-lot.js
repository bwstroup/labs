/* Vroom Garage · Number Lot (2026-12-20). Loaded on demand when Everett opens the Number Lot tile.
   The Light Board idea at Everett's rules: touch only, no reading, big targets, 400 ms motion, one thing moves at a time.
   Every number starts dark on its asphalt tile. A picture button lights a set: Odd, Even, count by 2s, 5s or 10s.
   "My number": tap any number and it glows and is said. Tapping a number always says it.
   Levels: 1-20, 1-200 and 1-2,000. Bigger levels show 50 numbers a page with big arrows.
   Voice: recorded Kokoro clips in number-lot-voice.json (af_heart). A number is said with at most three clips:
   1,234 = "one thousand" + "two hundred" + "thirty-four". Uses the helpers index.html passes in window.__vgNB. */
(function(){
const V=window.__vgNB,{$,$$,say,hush,vbuf,VOX,AU,sfx,store,reduce}=V;
const LEVELS=[{max:20,per:20,lab:'1–20'},{max:200,per:50,lab:'1–200'},{max:2000,per:50,lab:'1–2,000'}];
const NB={lv:store.get('vg.nlevel',0),page:store.get('vg.npage',0),mode:null,mine:null,run:0};
if(!(NB.lv>=0&&NB.lv<3))NB.lv=0;

/* ---- pure parts (checked by tests/number-lot-check.js) ---- */
const MODES={odd:n=>n%2===1,even:n=>n%2===0,by2:n=>n%2===0,by5:n=>n%5===0,by10:n=>n%10===0};
const COUNTING={by2:1,by5:1,by10:1};
function pageNums(lv,page){const L=LEVELS[lv],a=page*L.per+1,b=Math.min(L.max,a+L.per-1),out=[];for(let n=a;n<=b;n++)out.push(n);return out;}
function pages(lv){return Math.ceil(LEVELS[lv].max/LEVELS[lv].per);}
function lit(mode,nums){const f=MODES[mode];return f?nums.filter(f):[];}
/* the clips that say n: thousands, hundreds, then the last two digits */
function clipsFor(n){const k=[],t=Math.floor(n/1000),h=Math.floor(n%1000/100),r=n%100;
  if(t)k.push('k'+t);if(h)k.push('h'+h);if(r)k.push('c'+r);return k;}
const fmt=n=>n>=1000?String(n).replace(/\B(?=(\d{3})+(?!\d))/g,','):String(n);

/* ---- voice: several clips back to back ---- */
let srcs=[];
function stopNums(){srcs.forEach(s=>{try{s.stop()}catch(e){}});srcs=[];}
async function sayNum(n){hush();stopNums();const my=VOX.seq;const c=AU.on();if(!c)return 0;
  const bufs=[];for(const k of clipsFor(n)){const b=await vbuf(k);if(!b)return 0;bufs.push(b);}
  if(my!==VOX.seq)return 0;let t=c.currentTime+.02;
  for(const b of bufs){const s=c.createBufferSource(),g=c.createGain();g.gain.value=1.6;s.buffer=b;s.connect(g);g.connect(c.destination);s.start(t);srcs.push(s);t+=b.duration-.03;}
  return t-c.currentTime;}

/* ---- pictures for the buttons (no words) ---- */
const dot=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="7" fill="${c}"/>`;
const PIC={
  odd:`<svg viewBox="0 0 80 60" aria-hidden="true">${[[18,16],[36,16],[18,40],[36,40]].map(([x,y])=>dot(x,y,'#15202a')).join('')}<path d="M10 28h34" stroke="#15202a" stroke-width="2" opacity=".25"/>${dot(60,28,'#ff5a1f')}</svg>`,
  even:`<svg viewBox="0 0 80 60" aria-hidden="true">${[[16,16],[34,16],[52,16],[16,40],[34,40],[52,40]].map(([x,y])=>dot(x+6,y,'#15202a')).join('')}</svg>`,
  hop:(a,b,c)=>`<svg viewBox="0 0 96 60" aria-hidden="true"><path d="M16 24q16-22 32 0q16-22 32 0" fill="none" stroke="#ff5a1f" stroke-width="3.5" stroke-linecap="round"/><g font-family="Saira Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="28" text-anchor="middle" fill="#15202a"><text x="16" y="56">${a}</text><text x="48" y="56">${b}</text><text x="80" y="56">${c}</text></g></svg>`,
  mine:`<svg viewBox="0 0 80 60" aria-hidden="true"><rect x="22" y="12" width="36" height="36" rx="8" fill="#ff5a1f"/><circle cx="40" cy="30" r="5" fill="#fff"/><circle cx="40" cy="30" r="12" fill="none" stroke="#fff" stroke-width="2.5"/><circle cx="40" cy="30" r="24" fill="none" stroke="#ff5a1f" stroke-width="2.5" opacity=".45"/></svg>`
};
const BTNS=[['odd',PIC.odd,'Odd numbers'],['even',PIC.even,'Even numbers'],['by2',PIC.hop(2,4,6),'Count by twos'],['by5',PIC.hop(5,10,15),'Count by fives'],['by10',PIC.hop(10,20,30),'Count by tens'],['mine',PIC.mine,'My number']];
const SAYK={odd:'nb_odd',even:'nb_even',by2:'nb_2',by5:'nb_5',by10:'nb_10',mine:'nb_mine'};

/* ---- the screen ---- */
function build(){
  $('#nbLevels').innerHTML=LEVELS.map((L,i)=>`<button data-l="${i}" aria-label="Numbers ${L.lab.replace('–',' to ')}">${L.lab}</button>`).join('');
  $('#nbDock').innerHTML=BTNS.map(([id,pic,lab])=>`<button class="nbtn press" data-m="${id}" aria-label="${lab}" aria-pressed="false">${pic}</button>`).join('');
  $('#nbLevels').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const l=+b.dataset.l;if(l===NB.lv)return;sfx('tap');NB.lv=l;NB.page=0;save();paint(true);});
  $('#nbPrev').addEventListener('click',()=>turn(-1));$('#nbNext').addEventListener('click',()=>turn(1));
  $('#nbDock').addEventListener('click',e=>{const b=e.target.closest('.nbtn');if(!b)return;sfx('tap');const m=b.dataset.m;
    if(NB.mode===m){NB.mode=null;NB.mine=null;NB.run++;stopNums();hush();applyLights();paintBtns();return;}
    NB.mode=m;NB.mine=null;paintBtns();hush();stopNums();say(SAYK[m],true);applyLights(!!COUNTING[m]);});
  $('#nbBoard').addEventListener('click',e=>{const t=e.target.closest('.ntile');if(!t)return;const n=+t.dataset.n;
    if(NB.mode==='mine'){NB.mine=n;$$('#nbBoard .ntile.mine').forEach(x=>x.classList.remove('mine'));t.classList.add('mine');}
    else{t.classList.remove('tapped');void t.offsetWidth;t.classList.add('tapped');}
    sayNum(n);});
  window.addEventListener('resize',fit);
}
function save(){store.set('vg.nlevel',NB.lv);store.set('vg.npage',NB.page);}
function turn(d){const p=NB.page+d;if(p<0||p>=pages(NB.lv))return;sfx('tap');NB.page=p;save();paint(false);}
function paintBtns(){$$('#nbDock .nbtn').forEach(b=>{const on=b.dataset.m===NB.mode;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});}
function paint(levelChanged){
  NB.run++;stopNums();
  if(NB.page>=pages(NB.lv))NB.page=0;
  $$('#nbLevels button').forEach(b=>b.classList.toggle('on',+b.dataset.l===NB.lv));
  const nums=pageNums(NB.lv,NB.page),many=pages(NB.lv)>1;
  $('#nbPrev').hidden=$('#nbNext').hidden=!many;$('#nbPrev').disabled=NB.page===0;$('#nbNext').disabled=NB.page>=pages(NB.lv)-1;
  $('#nbPage').hidden=!many;$('#nbPage').textContent=`${fmt(nums[0])}–${fmt(nums[nums.length-1])}`;
  const bd=$('#nbBoard');bd.dataset.lv=NB.lv;
  bd.innerHTML=nums.map(n=>`<button class="ntile" data-n="${n}" aria-label="${fmt(n)}"><span>${fmt(n)}</span></button>`).join('');
  if(NB.mode==='mine')NB.mine=null;
  fit();paintBtns();applyLights(COUNTING[NB.mode]);
}
/* a lit set: Odd and Even light together in one fade; counting lights one tile at a time and says each number */
async function applyLights(step){
  const run=++NB.run,tiles=$$('#nbBoard .ntile'),want=new Set(lit(NB.mode,tiles.map(t=>+t.dataset.n)));
  tiles.forEach(t=>{t.classList.remove('lit','mine');});
  if(!NB.mode||NB.mode==='mine')return;
  if(!step||reduce){tiles.forEach(t=>t.classList.toggle('lit',want.has(+t.dataset.n)));return;}
  await new Promise(r=>setTimeout(r,1100)); /* let "Count by twos" finish first */
  for(const t of tiles){if(run!==NB.run||V.cur()!=='numbers')return;const n=+t.dataset.n;if(!want.has(n))continue;
    t.classList.add('lit');const d=await sayNum(n);await new Promise(r=>setTimeout(r,Math.max(450,d*1000+120)));}
}
/* number size follows the tile size, so 1,999 fits a small tile and 7 fills a big one */
function fit(){const bd=$('#nbBoard');const t=bd.querySelector('.ntile');if(!t)return;const r=t.getBoundingClientRect();
  const chars=Math.max(...$$('#nbBoard .ntile span').map(s=>s.textContent.length));
  bd.style.setProperty('--nfs',Math.max(18,Math.min(r.height*.62,r.width*.9/(chars*.52)))+'px');}

let built=false;
function start(){if(!built){build();built=true;}paint(true);setTimeout(()=>{if(V.cur()==='numbers'&&!NB.mode)say('nb_intro');},450);}
function leave(){NB.run++;stopNums();}
window.NumberLot={start,leave,pageNums,pages,lit,clipsFor,LEVELS,MODES,NB};
})();
