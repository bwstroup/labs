const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:800,height:600},deviceScaleFactor:1});const p=await ctx.newPage();
await p.addInitScript(()=>{window.__tex=0;window.__del=0;for(const C of [WebGLRenderingContext,WebGL2RenderingContext]){const P=C.prototype;const ct=P.createTexture;P.createTexture=function(){__tex++;return ct.call(this)};const d=P.deleteTexture;P.deleteTexture=function(t){__del++;return d.call(this,t)}}});
await p.goto('http://localhost:8765/vroom-garage/');await p.waitForFunction(()=>document.querySelector('#home.on'),null,{timeout:200000});
const r=await p.evaluate(()=>{const cv=document.createElement('canvas');cv.width=200;cv.height=150;const R=E.Renderer(cv);const out=[];
 for(const e of VM.CATALOG){const t0=performance.now();const v=VM.build(e);const t1=performance.now();
  let verts=0,tris=0,nodes=0,chunks=0;const mats=new Set(),maps=new Set();const w=n=>{nodes++;for(const [m,gs] of n.b){mats.add(m);if(m.map)maps.add(m.map);chunks++;for(const g of gs){verts+=g.p.length/3;tris+=g.i.length/3}}n.k.forEach(w)};w(v.root);
  const u0=performance.now();R.upload(v);const u1=performance.now();let draws=0;const c=n=>{draws+=n.d.length;n.k.forEach(c)};c(v.root);
  const tex0=__tex;R.render([[v]],E.fit(v.bounds,-.62,.3,4/3,.5),200,150);const texN=__tex-tex0;
  // JS-only frame cost: update + collect via render 50x
  const f0=performance.now();for(let i=0;i<30;i++){if(v.update)v.update(i/60,i/60);R.render([[v]],E.fit(v.bounds,-.62,.3,4/3,.5),200,150)}R.gl.finish();const f1=performance.now();
  R.free(v);out.push({n:e.n,name:e.name,build:+(t1-t0).toFixed(1),upload:+(u1-u0).toFixed(1),verts,tris,nodes,mats:mats.size,decalCanvases:maps.size,draws,texCreated:texN,frameMs:+((f1-f0)/30).toFixed(2)})}
 return {out,tex:__tex,del:__del}});
const o=r.out;const sum=k=>o.reduce((a,x)=>a+x[k],0);const med=k=>o.map(x=>x[k]).sort((a,b)=>a-b)[o.length>>1];const mx=k=>o.reduce((a,x)=>x[k]>a[k]?x:a);
for(const k of ['build','upload','verts','tris','nodes','mats','decalCanvases','draws','texCreated','frameMs'])console.log(k.padEnd(14),'sum',+sum(k).toFixed(1),'median',med(k),'max',mx(k)[k],'(#'+mx(k).n+' '+mx(k).name+')');
console.log('textures created',r.tex,'deleted',r.del);
require('fs').writeFileSync('stats.json',JSON.stringify(o,null,1));await b.close()})();
