'use strict';
/* Shared toolkit for Units 4 to 17: compact lesson builder, lab types, figure types and practice mixing. */
const POOLS=[];                       /* every scenario pool, so tests can check answer lengths */
const P=s=>'<p>'+s+'</p>';
const cvK=(id,al,h)=>'<canvas class="fig" id="'+id+'" role="img" aria-label="'+esc(al)+'"'+(h?' style="height:'+h+'px"':'')+'></canvas>';
const goalK=(t,ok)=>'<div class="goal'+(ok?' hit':'')+'"><b>'+(ok?'Done':'Challenge')+'</b>'+t+'</div>';
/* repeatable random numbers, so a chart stays the same while you look at it */
const rngK=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
const gaussK=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
const PhiK=z=>{const t=1/(1+.2316419*Math.abs(z)),d=.3989423*Math.exp(-z*z/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p};

/* "which one is this?" questions from [text, index, why] items */
const idQ=(key,items,opts,ask)=>()=>{const [s,a,w]=deal(key,items);let ix=opts.map((_,i)=>i);if(ix.length>5)ix=shuffle(ix.filter(i=>i!==a)).slice(0,3).concat(a).sort((x,y)=>x-y);return {q:s+' <span class="unit">'+ask+'</span>',opts:ix.map(i=>opts[i]),a:ix.indexOf(a),sol:w||opts[a]+'.'}};
/* practice: numbers, scenarios and identification, mixed */
const mixG=(id,g)=>{const src=[];if(g.num)src.push([g.num,g.pool||g.id?.45:1]);if(g.pool){POOLS.push([id,g.pool]);src.push([()=>judge(...deal(id,g.pool)),g.id?.5:1])}if(g.id)src.push([g.id,.6]);
 return ()=>{let t=src.reduce((s,x)=>s+x[1],0)*Math.random();for(const x of src){t-=x[1];if(t<=0)return x[0]()}return src[0][0]()}};
/* compact lesson builder */
function L(u,id,title,book,sum,o){LESSONS.push({id,u,title,book,sum,hook:{q:o.hook[0],opts:o.hook[1],a:o.hook[2],why:o.hook[3]},figcap:o.cap,fig:o.fig,idea:o.idea,
 lab:typeof o.lab[1]==='function'?{intro:o.lab[0],goal:{text:''},custom:o.lab[1]}:Object.assign({intro:o.lab[0]},o.lab[1]),
 worked:{q:o.worked[0],steps:o.worked.slice(1).map(P)},trap:{t:o.trap[0],x:P(o.trap[1])},reg:o.reg?P(o.reg):'',flaw:o.flaw,gen:mixG(id,o.gen),
 explain:o.explain&&{secs:o.explain[0],q:o.explain[1],points:o.explain[2],model:o.explain[3]},keep:o.keep,gemba:o.gemba,cards:o.cards})}
const flawK=(title,lines,q,pairs,alt)=>({alt:alt||title+': '+lines.join('; '),q,pairs,fig(g){g.rect(6,6,g.W-12,g.H-12,g.sf,g.li);const s=g.W<420?13:17;g.txt(title,g.W/2,34,g.fg,'center',s);lines.forEach((t,i)=>{const y=64+i*(g.H-84)/lines.length;g.rect(20,y,g.W-40,(g.H-84)/lines.length-8,g.wl,g.li);g.txt(t,g.W/2,y+(g.H-84)/lines.length/2+1,g.fg,'center',g.W<420?11.5:15,'400')})}});

/* ---------- lab types ---------- */
/* put each item in the right group */
function sortLab(items,bins,need,o){o=o||{};const n=Math.min(o.n||8,items.length);need=need||Math.ceil(n*.75);return (root,done)=>{window.onresize=null;let i=0,r=0,set=shuffle(items).slice(0,n);
 const nx=()=>{if(i>=n){const ok=r>=need;if(ok)done();root.innerHTML='<div class="fb"><b class="'+(ok?'ok':'no')+'">'+(ok?'Challenge met.':'Not yet.')+'</b> '+r+' of '+n+'. '+(ok?o.end||'':need+' passes. '+(o.hint||'Read the reasons for the ones you missed, then try a new set.'))+'</div><button class="btn" id="sa" style="margin-top:10px">New set</button>';$('#sa').onclick=()=>{i=r=0;set=shuffle(items).slice(0,n);nx()};return}
  const [t,a,w]=set[i];root.innerHTML=goalK('Place at least '+need+' of '+n+' correctly.')+'<p class="mnote" style="margin:10px 0 4px">'+(i+1)+' of '+n+' · '+r+' right</p><div class="sortcard">'+t+'</div><div class="'+(bins.some(b=>b.length>34)?'opts':'quad')+'" id="sb">'+bins.map((b,k)=>'<button class="opt" data-i="'+k+'">'+b+'</button>').join('')+'</div><div id="sf"></div>';
  $('#sb').onclick=e=>{const b=e.target.closest('.opt');if(!b||b.disabled)return;const ok=+b.dataset.i===a;if(ok)r++;root.querySelectorAll('.opt').forEach((x,j)=>{x.disabled=true;if(j===a)x.classList.add('right');else if(x===b)x.classList.add('wrong')});$('#sf').innerHTML='<div class="fb"><b class="'+(ok?'ok':'no')+'">'+bins[a]+'.</b> '+(w||'')+'</div><button class="btn accent" id="sn" style="margin-top:10px">Next</button>';$('#sn').onclick=()=>{i++;nx()}}};nx()}}
/* a run of moments: [question, [[best, consequence],[other, consequence]...]]; draw(g,k) is an optional picture that grows */
function talkLab(list,need,o){o=o||{};return (root,done)=>{window.onresize=null;let i=0,r=0;const nx=()=>{const pic=o.draw?cvK('tkc',o.alt||'Picture that fills in as you answer',o.h||220):'';
 const dr=()=>{const c=$('#tkc');if(c)o.draw(G(c),i,list.length)};
 if(i>=list.length){const ok=r>=need;if(ok)done();root.innerHTML=pic+'<div class="fb"><b class="'+(ok?'ok':'no')+'">'+(ok?'Challenge met.':'Not yet.')+'</b> '+r+' of '+list.length+'. '+(ok?o.end||'':need+' passes. Look at what each tempting choice led to.')+'</div><button class="btn" id="ta" style="margin-top:10px">Start again</button>';$('#ta').onclick=()=>{i=r=0;nx()};dr();if(o.draw)window.onresize=dr;return}
 const j=judge(...list[i]);root.innerHTML=goalK(o.goal||'Make the best choice in at least '+need+' of '+list.length+'.')+pic+'<p class="mnote" style="margin:10px 0 4px">'+(o.name||'Moment')+' '+(i+1)+' of '+list.length+' · '+r+' right</p><div id="tb9"></div>';dr();if(o.draw)window.onresize=dr;askIn($('#tb9'),j.q,j.opts,j.a,j.why,ok=>{i++;if(ok)r++;nx()})};nx()}}
/* tap in order; hints[k] shows when step k is missed */
function orderLab(q,steps,hints,maxMiss,end){return (root,done)=>{window.onresize=null;let k=0,m=0,bad=false,set=shuffle(steps.map((_,i)=>i));const nx=()=>{const fin=k>=steps.length,ok=fin&&m<=maxMiss;if(ok)done();
 root.innerHTML=goalK('Put them in order with '+(maxMiss?'no more than '+maxMiss+' wrong tap'+(maxMiss>1?'s':''):'no wrong taps')+'.',ok)+'<p class="q" style="margin-top:12px">'+q+'</p><div class="board">'+(fin?steps.map((_,i)=>i):set).map(i=>'<button data-i="'+i+'"'+(i<k?' disabled':'')+'><b>'+(i<k?i+1:'·')+'</b><span>'+steps[i]+'</span></button>').join('')+'</div>'+(bad&&!fin?'<div class="fb"><b class="no">Not that one yet.</b> '+hints[k]+'</div>':'')+(fin?'<div class="fb"><b class="'+(ok?'ok':'no')+'">'+(ok?'Challenge met.':'In order, with '+m+' wrong taps.')+'</b> '+end+'</div><button class="btn" id="oa" style="margin-top:10px">Again</button>':'');
 root.querySelector('.board').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled||fin)return;if(+b.dataset.i===k){k++;bad=false}else{m++;bad=true}nx()};const a=$('#oa');if(a)a.onclick=()=>{k=m=0;bad=false;set=shuffle(set);nx()}};nx()}}
/* choose one from each group: [title, [[label, good, why]...]] */
function pickLab(goal,groups,okmsg){return (root,done)=>{window.onresize=null;const sel=groups.map(()=>-1),ord=groups.map(g=>shuffle(g[1].map((_,i)=>i)));const nx=()=>{const all=sel.every(x=>x>=0),ok=all&&sel.every((x,i)=>groups[i][1][x][1]);if(ok)done();
 root.innerHTML=goalK(goal,ok)+groups.map((g,i)=>'<p class="q" style="margin:14px 0 6px">'+g[0]+'</p><div class="pick">'+ord[i].map(j=>'<button class="btn" data-t="'+i+'" data-j="'+j+'" aria-pressed="'+(sel[i]===j)+'">'+g[1][j][0]+'</button>').join('')+'</div>').join('')+(all?'<div class="fb"><b class="'+(ok?'ok':'no')+'">'+(ok?'Challenge met.':'Not yet.')+'</b> '+(ok?okmsg:sel.map((x,i)=>groups[i][1][x][1]?'':groups[i][1][x][2]).filter(Boolean).join(' '))+'</div>':'');
 root.querySelectorAll('.pick').forEach(d=>d.onclick=e=>{const b=e.target.closest('[data-j]');if(!b)return;const y=window.scrollY;sel[+b.dataset.t]=+b.dataset.j;nx();window.scrollTo(0,y)})};nx()}}
/* slider lab shorthand */
const SL=(k,label,min,max,step,val,unit)=>({k,label,min,max,step,val,unit}),SG=(k,label,opts,val)=>({k,label,opts,val:val||0});

/* ---------- figure types ---------- */
/* boxes joined by arrows; wraps on a phone */
function chainF(g,labels,o){o=o||{};const n=labels.length,per=Math.min(n,g.W<420?3:o.per||6),rows=Math.ceil(n/per),rh=g.H/rows,w=g.W/per*.8,h=Math.min(58,rh*.55);labels.forEach((t,i)=>{const r=Math.floor(i/per),c=i%per,x=g.W/per*(c+.5),y=rh*(r+.5),hot=(o.hot||[]).includes(i);g.rect(x-w/2,y-h/2,w,h,hot?g.ac:g.sf,hot?g.ac:g.fg);const T=t.split('|');T.forEach((s,k)=>g.txt(s,x,y+5+(k-(T.length-1)/2)*15,hot?g.sf:g.fg,'center',g.W<420?11:13));if(o.sub&&o.sub[i])g.txt(o.sub[i],x,y+h/2+15,g.mu,'center',11,'400');
 if(i<n-1){if(c<per-1)g.arrow(x+w/2+2,y,x+g.W/per-w/2-3,y,g.mu,2);else{const ny=y+rh;g.poly([[x,y+h/2+(o.sub?20:2)],[x,ny-rh/2+2],[g.W/per/2,ny-rh/2+2]],g.mu,1.5);g.arrow(g.W/per/2,ny-rh/2+2,g.W/per/2,ny-h/2-3,g.mu,1.5)}}})}
/* numbered rows: [head, detail] */
function rowsF(g,items,o){o=o||{};const n=items.length,h=(g.H-8)/n,s=Math.min(14,h*.5);items.forEach(([a,b],i)=>{const y=4+i*h,hot=(o.hot||[]).includes(i);g.rect(6,y+2,g.W-12,h-4,hot?g.ac:g.sf,g.li);g.txt((o.num===false?'':(i+1)+'  ')+a,16,y+h/2+s*.35,hot?g.sf:g.fg,'left',g.W<420?Math.min(12,s):s);if(b)g.txt(b,g.W-16,y+h/2+s*.35,hot?g.sf:g.mu,'right',g.W<420?Math.min(11,s):s*.92,'400')})}
/* upright bars: [label, value, color] */
function barsF(g,items,o){o=o||{};const m=o.max||Math.max(...items.map(x=>x[1])),b=g.H-34,t=30,n=items.length;items.forEach(([l,v,c],i)=>{const x=g.W*(i+.5)/n,w=Math.min(90,g.W/n*.6),h=(b-t)*v/m;g.rect(x-w/2,b-h,w,Math.max(1,h),c||g.ac);g.txt((o.fmt||(z=>sig(z,4)))(v),x,b-h-6,g.fg,'center',13);l.split('|').forEach((s,k)=>g.txt(s,x,b+14+k*13,g.mu,'center',g.W<420?10.5:12))})}
/* loops: nodes [label,x,y], links [from,to,sign,bend,color], marks [x,y,letter] */
function netF(g,nodes,links,marks){const N=nodes.map(n=>g.node(g.W*n[1],g.H*n[2],n[0]));links.forEach(l=>g.link(N[l[0]],N[l[1]],l[2]||null,l[3]==null?.2:l[3],l[4]==='w'?g.wa:g.ac));(marks||[]).forEach(m=>g.loopmark(g.W*m[0],g.H*m[1],m[2],m[2]==='R'?g.wa:g.ac))}
/* two by two: axis names and four cells */
function quadF(g,xl,yl,cells,hot){const x=30,W=g.W-44,H=g.H-40,w=W/2-2,h=H/2-2;cells.forEach(([a,b],i)=>{const X=x+(i%2)*(w+4),Y=6+Math.floor(i/2)*(h+4),on=i===hot;g.rect(X,Y,w,h,on?g.ac:g.sf,g.li);g.txt(a,X+w/2,Y+h/2,on?g.sf:g.fg,'center',g.W<420?13:16);if(b)g.txt(b,X+w/2,Y+h/2+17,on?g.sf:g.mu,'center',g.W<420?10.5:12,'400')});g.arrow(x,H+18,x+W,H+18,g.fg,2);g.txt(xl,x+W/2,H+34,g.fg,'center',12);g.c.save();g.c.translate(16,H/2);g.c.rotate(-Math.PI/2);g.txt(yl+' →',0,0,g.fg,'center',12);g.c.restore()}
/* run chart with optional limits */
function runF(g,v,o){o=o||{};const lo=o.lo??Math.min(...v),hi=o.hi??Math.max(...v),pd=(hi-lo)*.08||1,pl=g.plot(.5,v.length+.5,lo-pd,hi+pd,o.p);pl.axes(o.xl||'',o.yl||'',{xt:o.xt||[1,Math.round(v.length/2),v.length]});(o.lines||[]).forEach(([y,t,c])=>{g.seg(pl.X(.5),pl.Y(y),pl.X(v.length+.5),pl.Y(y),c||g.wa,1.5);if(t)g.txt(t,pl.X(v.length+.5),pl.Y(y)-4,c||g.wa,'right',11)});pl.pts(v.map((y,i)=>[i+1,y]),g.mu,1.5);v.forEach((y,i)=>g.dot(pl.X(i+1),pl.Y(y),(o.hot||[]).includes(i)?g.wa:g.ac,(o.hot||[]).includes(i)?6:4));return pl}
