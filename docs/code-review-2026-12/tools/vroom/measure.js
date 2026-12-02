const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1180,height:820},deviceScaleFactor:2});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(()=>{
  window.__gl={tex:0,del:0,buf:0,delbuf:0,draws:0,frames:0};
  for(const C of [WebGLRenderingContext,WebGL2RenderingContext]){const P=C.prototype;
    const ct=P.createTexture;P.createTexture=function(){__gl.tex++;return ct.call(this)};
    const dt=P.deleteTexture;P.deleteTexture=function(t){__gl.del++;return dt.call(this,t)};
    const cb=P.createBuffer;P.createBuffer=function(){__gl.buf++;return cb.call(this)};
    const db=P.deleteBuffer;P.deleteBuffer=function(t){__gl.delbuf++;return db.call(this,t)};
    const de=P.drawElements;P.drawElements=function(...a){__gl.draws++;return de.apply(this,a)};}
  window.__lt=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())__lt.push(e.duration)}).observe({type:'longtask',buffered:true})}catch(e){}
});
const t0=Date.now();
await p.goto('http://localhost:8765/vroom-garage/',{waitUntil:'load'});
const tl=Date.now()-t0;
await p.waitForFunction(()=>document.querySelector('#home.on'),null,{timeout:180000});
const tBoot=Date.now()-t0;
const m1=await p.evaluate(()=>({heap:performance.memory.usedJSHeapSize/1e6,gl:{...__gl},lt:__lt.length,ltSum:__lt.reduce((a,b)=>a+b,0),ltMax:Math.max(0,...__lt)}));
console.log('first-run: load event',tl,'ms; home shown',tBoot,'ms',JSON.stringify(m1));
// reload (cached)
await p.evaluate(()=>{__lt.length=0});
const t1=Date.now();await p.reload();await p.waitForFunction(()=>document.querySelector('#home.on'),null,{timeout:180000});
const m2=await p.evaluate(()=>({heap:performance.memory.usedJSHeapSize/1e6,gl:{...__gl},lt:__lt.length,ltMax:Math.max(0,...__lt)}));
console.log('cached boot: home shown',Date.now()-t1,'ms',JSON.stringify(m2));
// showroom fps
await p.evaluate(()=>__vg.go('show',1));
await p.waitForTimeout(500);
const fps=await p.evaluate(()=>new Promise(res=>{const d0=__gl.draws;let n=0,ts=[];const f=t=>{ts.push(t);if(++n<120)requestAnimationFrame(f);else{const dts=ts.slice(1).map((x,i)=>x-ts[i]);res({fps:1000*(ts.length-1)/(ts[ts.length-1]-ts[0]),maxDt:Math.max(...dts),drawsPerFrame:(__gl.draws-d0)/n})}};requestAnimationFrame(f)}));
console.log('showroom vehicle 1',JSON.stringify(fps));
// per frame JS cost: profile frame()
// step through all vehicles, measure build time & draw calls
const per=await p.evaluate(async()=>{const out=[];const ids=[...document.querySelectorAll('#spots [data-n]')].map(e=>+e.dataset.n);
  const nb=document.querySelector('#nextV');for(let i=0;i<66;i++){const t=performance.now();nb.click();const bt=performance.now()-t;
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const d0=__gl.draws;await new Promise(r=>requestAnimationFrame(r));
   out.push({n:+document.querySelector('#plateN').textContent,build:+bt.toFixed(1),draws:__gl.draws-d0})}
  return {out,gl:{...__gl},heap:performance.memory.usedJSHeapSize/1e6}});
console.log('after stepping 66 vehicles',JSON.stringify(per.gl),'heap',per.heap.toFixed(1));
const s=per.out.slice().sort((a,b)=>b.build-a.build);console.log('slowest step (build+upload ms):',s.slice(0,8).map(x=>x.n+':'+x.build).join(' '));
const sd=per.out.slice().sort((a,b)=>b.draws-a.draws);console.log('most draw calls/frame:',sd.slice(0,8).map(x=>x.n+':'+x.draws).join(' '),' median',sd[33].draws);
// second lap -> rebuild evicted models: textures leak?
await p.evaluate(async()=>{const nb=document.querySelector('#nextV');for(let i=0;i<66;i++){nb.click();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}});
console.log('after 2nd lap',JSON.stringify(await p.evaluate(()=>({...__gl,heap:performance.memory.usedJSHeapSize/1e6}))));
// tris per vehicle & JS frame cost
const cost=await p.evaluate(async()=>{const t=[];for(let i=0;i<60;i++){await new Promise(r=>requestAnimationFrame(r));}return 0});
// cpu profile of 3 s showroom
const cdp=await ctx.newCDPSession(p);await cdp.send('Profiler.enable');await cdp.send('Profiler.start');await p.waitForTimeout(3000);const {profile}=await cdp.send('Profiler.stop');
const self={};const dtm=profile.timeDeltas;const idmap={};profile.nodes.forEach(n=>idmap[n.id]=n);profile.samples.forEach((id,i)=>{const n=idmap[id];const k=n.callFrame.functionName||'(anon)';self[k]=(self[k]||0)+(dtm[i]||0)});
const tot=Object.values(self).reduce((a,b)=>a+b,0);console.log('3s showroom self-time top:',Object.entries(self).sort((a,b)=>b[1]-a[1]).slice(0,12).map(([k,v])=>k+':'+(v/1000).toFixed(0)+'ms').join(' '),'total',(tot/1000).toFixed(0));
await p.evaluate(()=>__vg.go('home'));
const idle=await p.evaluate(()=>new Promise(res=>{const d0=__gl.draws;setTimeout(()=>res(__gl.draws-d0),1000)}));console.log('draws in 1s on home (should be 0):',idle);
console.log('errors',errs);
await b.close()})();
