/* Vroom Garage checks: Truck Park. Run: node vroom-garage/tests/truck-park-check.js
   Drives every run without a screen: holding the pedal always reaches the finish, letting go always stops the truck,
   each run crushes exactly its own number of cars in counting order, and the truck never leaves the track. Exit code 1 if anything fails. */
const fs=require('fs'),path=require('path'),vm=require('vm');const win={};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','truck-park.js'),'utf8'),{window:win,Math});
const T=win.TruckPark;let bad=0,n=0;const ok=(w,c,d='')=>{n++;if(!c){bad++;console.log('  FAIL '+w+' '+d)}};
const jump=T.PATH.find(p=>p.k==='jump').s,turn=T.PATH.find(p=>p.k==='turn').s;
for(let lap=1;lap<=5;lap++)for(const style of ['hold','tap','toddler']){
  const r=T.newRun(lap),got=[];let t=0,air=0,low=0,prev=r.s,back=false,seed=lap*97+5,go=true,next=0;
  while(!r.done&&t<400){if(style==='tap')go=(t%1)<.5;if(style==='toddler'&&t>=next){seed=seed*16807%2147483647;go=!go;next=t+.1+seed/2147483647*1.6}
    T.step(r,1/120,go);t+=1/120;r.ev.forEach(e=>{if(e[0]==='crush')got.push(e[1])});if(r.f.air&&r.b.air&&r.s>jump&&r.s<turn)air+=1/120;
    for(const [a,d] of [[r.f,1],[r.b,-1]])low=Math.min(low,a.y-T.at(r.s+d*T.AX).y);if(r.s<prev-1e-9)back=true;prev=r.s}
  const w=`run ${lap} ${style}`;ok(w+' finishes',r.done,t.toFixed(0)+'s');ok(w+' counts its cars in order',got.join()===Array.from({length:lap},(_,i)=>i+1).join(),got.join());
  ok(w+' stays on the track',low>-.001,low);ok(w+' never rolls back',!back);ok(w+' height stays calm',r.maxAir<2.2,r.maxAir);
  if(style==='hold'){ok(w+' hops at the jump',air>.3,air);ok(w+' takes 10 to 30 seconds',t>10&&t<30,t);if(lap===1)console.log(`  holding the pedal: ${t.toFixed(1)} s a run, ${air.toFixed(2)} s in the air`)}}
for(let s0=T.START+2;s0<T.FINISH-4;s0+=3){const r=T.newRun(5);let t=0;while(r.s<s0)T.step(r,1/120,true);while(r.v>0&&t<5){T.step(r,1/120,false);t+=1/120}ok('stops soon after letting go at '+s0,t<2.2,t.toFixed(2))}
for(let i=1;i<T.PATH.length;i++){const a=T.PATH[i-1].g,b=T.PATH[i].g;if(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])>.12){ok('track has no gap at '+i,false);break}}
console.log(`Truck Park checks: ${n-bad} passed, ${bad} failed.`);process.exit(bad?1:0);
