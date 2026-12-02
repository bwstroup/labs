const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();
await p.goto('http://localhost:8765/vroom-garage/');await p.waitForFunction(()=>document.querySelector('#home.on'),null,{timeout:200000});
console.log(await p.evaluate(async()=>{let t=0,n=0,mx=0;for(const u of Object.values(__vg.THUMB)){if(!u)continue;const s=(await (await fetch(u)).blob()).size;t+=s;n++;mx=Math.max(mx,s)}return {n,totalMB:(t/1e6).toFixed(2),avgKB:(t/n/1e3).toFixed(0),maxKB:(mx/1e3).toFixed(0)}}));
await b.close()})();
