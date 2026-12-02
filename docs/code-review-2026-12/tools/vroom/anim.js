const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1180,height:820}})).newPage();
await p.goto('http://localhost:8765/vroom-garage/');await p.waitForFunction(()=>document.querySelector('#home.on'),null,{timeout:200000});
const cnt=()=>p.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length);
console.log('home running anims',await cnt());
for(const s of ['fire','call','letters','count','show']){await p.evaluate(s=>__vg.go(s,1),s);await p.waitForTimeout(800);const a=await cnt();await p.evaluate(()=>__vg.go('home'));await p.waitForTimeout(800);console.log(s,'running on screen',a,'-> after going home',await cnt())}
// rAF activity on home
const r=await p.evaluate(()=>new Promise(res=>{let n=0;const o=window.requestAnimationFrame;let calls=0;window.requestAnimationFrame=f=>{calls++;return o(f)};setTimeout(()=>{window.requestAnimationFrame=o;res(calls)},1000)}));console.log('rAF calls in 1s on home',r);
// DOM size
console.log('DOM nodes',await p.evaluate(()=>document.getElementsByTagName('*').length));
await b.close()})();
