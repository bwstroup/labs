const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:800,height:600}})).newPage();
await p.addInitScript(()=>{window.__px=0;window.__n=0;for(const C of [WebGLRenderingContext,WebGL2RenderingContext]){const P=C.prototype,o=P.texImage2D;P.texImage2D=function(...a){const s=a[a.length-1];if(s&&s.width){__px+=s.width*s.height;__n++}return o.apply(this,a)}}});
await p.goto('http://localhost:8765/vroom-garage/');await p.waitForFunction(()=>document.querySelector('#home.on'),null,{timeout:200000});
const r=await p.evaluate(()=>({n:__n,MB:(__px*4*1.333/1e6).toFixed(1)}));console.log('first-run boot textures uploaded',r.n,'approx GPU MB incl mips',r.MB,'(never deleted)');
// cached reload, then browse 66 in showroom
await p.reload();await p.waitForFunction(()=>document.querySelector('#home.on'),null,{timeout:200000});
await p.evaluate(()=>__vg.go('show',1));
for(let lap=1;lap<=2;lap++){await p.evaluate(async()=>{const nb=document.querySelector('#nextV');for(let i=0;i<66;i++){nb.click();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}});
console.log('showroom lap',lap,JSON.stringify(await p.evaluate(()=>({n:__n,MB:(__px*4*1.333/1e6).toFixed(1),heap:(performance.memory.usedJSHeapSize/1e6).toFixed(1)}))))}
await b.close()})();
