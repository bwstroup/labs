'use strict';
/* Unit 1: systems thinking primer. Stocks and flows, reinforcing and balancing loops, delays, boundaries, leverage points.
   Reads with Meadows, Thinking in Systems; Senge, The Fifth Discipline. Settings in every case are neutral (shops, homes, warehouses). */
(function(){
const P_=l=>{l.u='primer';LESSONS.push(l)};
const f1=x=>sig(x,3);

/* ===================== 1.1 Stocks and flows ===================== */
P_({id:'p1',title:'Stocks and flows',book:'Thinking in Systems',sum:'Why levels change slowly, and why a stock keeps rising while its outflow improves.',
 hook:{q:'A repair shop closes more tickets each month: 40, then 45, then 50. New tickets arrive at 55 a month. What happens to the pile of open tickets?',opts:['It shrinks, because closures are rising','It holds steady','It keeps growing, but more slowly'],a:2,
  why:'A stock rises whenever its inflow beats its outflow, however fast the outflow is improving. The pile grows by 15, then 10, then 5 a month, and only starts to shrink once closures pass 55.'},
 figcap:'A stock fills through its inflow and drains through its outflow. Nothing else can change it.',
 fig(g){const W=g.W,H=g.H,y=H*.5,bx=W*.38,bw=W*.24,bh=H*.42;
  const cloud=(x)=>{[[0,0,13],[-12,5,10],[12,5,10]].forEach(([dx,dy,r])=>{g.dot(x+dx,y+dy,g.sf,r);g.circ(x+dx,y+dy,r,g.mu,1.5)})};
  cloud(W*.07);cloud(W*.93);
  [[W*.1,bx],[bx+bw,W*.9]].forEach(([a,b])=>{g.seg(a,y-5,b,y-5,g.fg,2);g.seg(a,y+5,b,y+5,g.fg,2)});
  const valve=x=>{g.poly([[x-10,y-12],[x+10,y+12],[x+10,y-12],[x-10,y+12],[x-10,y-12]],g.fg,2,g.sf);g.seg(x,y-12,x,y-24,g.fg,2);g.rect(x-8,y-28,16,4,g.fg)};
  valve(W*.24);valve(W*.76);
  g.rect(bx,y-bh/2,bw,bh,g.sf,g.fg);g.rect(bx+2,y-bh/2+bh*.45,bw-4,bh*.55-2,g.ac);
  g.txt('Stock',bx+bw/2,y-bh/2-8,g.fg,'center',14);g.txt('Inflow',W*.24,y+32,g.mu,'center',12);g.txt('Outflow',W*.76,y+32,g.mu,'center',12);
  g.txt('rate per time',W*.24,y+47,g.mu,'center',11,'400');g.txt('rate per time',W*.76,y+47,g.mu,'center',11,'400');g.txt('counted at a moment',bx+bw/2,y+bh/2+18,g.mu,'center',11,'400')},
 idea:R`<p>A <b>stock</b> is anything you can count at one moment: water in a tub, cases in a warehouse, open repair tickets, a team's skill, a customer's trust. A <b>flow</b> is a rate that fills or drains it: litres a minute, cases a day, tickets a month.</p>
${eq('A stock changes only through its flows',R`\frac{dS}{dt}=\text{inflow}-\text{outflow}\qquad S_{\text{later}}=S_{\text{now}}+(\text{in}-\text{out})\,\Delta t`)}
<p>Three behaviours follow, and they explain a great deal of what surprises managers:</p>
<ul><li><b>Stocks change slowly.</b> Even a big change in a flow takes time to move a big stock. That inertia is why stocks are buffers.</li>
<li><b>A stock rises whenever inflow beats outflow.</b> An improving outflow is not a falling stock. Look at the difference, not at either flow alone.</li>
<li><b>Equilibrium means inflow equals outflow,</b> not that nothing is happening. A steady backlog can have a great deal moving through it.</li></ul>
<p>Most of the dynamics in this course start here: a stock, the flows into and out of it, and the decisions that set those flows.</p>`,
 lab:{anim:true,intro:'The tub starts at 20 L. One second here is two minutes in the tub. Set the tap and the drain.',
  goal:{text:'Bring the tub into the green band (40 to 60 L) and hold it there, steady, for 3 seconds.',ok:(p,S)=>(S.hold||0)>=3},
  controls:[{k:'inn',label:'Inflow (tap)',min:0,max:10,step:.5,val:6,unit:'L/min'},{k:'out',label:'Outflow (drain)',min:0,max:10,step:.5,val:2,unit:'L/min'},{k:'run',label:'Clock',opts:['Run','Pause'],val:0}],
  step(p,S,dt){if(S.lv==null){S.lv=20;S.t=0;S.h=[];S.hold=0}if(p.run===1)return;S.t+=dt;S.lv=clamp(S.lv+(p.inn-p.out)*dt*2,0,100);
   const steady=Math.abs(p.inn-p.out)<1e-9||(S.lv<=0&&p.out>=p.inn)||(S.lv>=100&&p.inn>=p.out);
   S.hold=(Math.abs(p.inn-p.out)<1e-9&&S.lv>=40&&S.lv<=60)?S.hold+dt:0;
   if(!S.h.length||S.t-S.h[S.h.length-1][0]>.1)S.h.push([S.t,S.lv]);while(S.h.length&&S.h[0][0]<S.t-30)S.h.shift()},
  draw(g,p,S){if(S.lv==null){S.lv=20;S.t=0;S.h=[];S.hold=0}const W=g.W,H=g.H,tw=Math.min(W*.4,240),tx=16,ty=34,th=H-64;
   g.rect(tx,ty+th*(1-.6),tw,th*.2,null);g.c.globalAlpha=.18;g.rect(tx,ty+th*.4,tw,th*.2,g.gd);g.c.globalAlpha=1;
   g.rect(tx,ty+th*(1-S.lv/100),tw,th*S.lv/100,g.ac);g.poly([[tx,ty],[tx,ty+th],[tx+tw,ty+th],[tx+tw,ty]],g.fg,2);
   g.txt(f1(S.lv)+' L',tx+tw/2,ty+th*(1-S.lv/100)-6,g.fg,'center',13);
   const iw=1+p.inn*1.2,ow=1+p.out*1.2;if(p.inn>0)g.arrow(tx+tw*.25,6,tx+tw*.25,ty+8,g.ac,iw);g.txt('in',tx+tw*.25+10,16,g.mu,'left',11);
   if(p.out>0)g.arrow(tx+tw*.75,ty+th-2,tx+tw*.75,H-6,g.wa,ow);g.txt('out',tx+tw*.75+10,H-10,g.mu,'left',11);
   const x0=tx+tw+40,t1=Math.max(30,S.t),pl=g.plot(t1-30,t1,0,100,{x:x0-44,w:W-x0+44,l:44});pl.axes('seconds','litres',{yt:[0,20,40,60,80,100]});pl.band(40,60);
   if(S.h.length>1)pl.pts(S.h,g.ac,2.5)},
  read:(p,S)=>{const n=p.inn-p.out,lv=S.lv==null?20:S.lv;return [['Stock',f1(lv)+' L'],['Net flow',(n>0?'+':'')+f1(n)+' L/min'],['State',p.run===1?'Paused':lv>=100&&n>0?'Overflowing':lv<=0&&n<0?'Empty':Math.abs(n)<1e-9?'Steady':n>0?'Rising':'Falling']]}},
 worked:{q:'A warehouse holds 1,200 cases. It receives 300 cases a day and ships 380. When will it hold 800? Then suppose shipments drop to 340 a day from the end of day 2. When does it reach 800 now?',steps:[
  R`<p>Net flow is \(300-380=-80\) cases a day. The stock must fall by \(1{,}200-800=400\) cases, so it takes \(400/80=5\) days.</p>`,
  R`<p>With the change: after 2 days the stock is \(1{,}200-2\times80=1{,}040\). From then the net flow is \(300-340=-40\) a day.</p>`,
  R`<p>It still has \(1{,}040-800=240\) to fall, which takes \(240/40=6\) more days. So it reaches 800 at the end of day 8.</p>`,
  R`<p>The lesson: the stock's path is the running total of the net flow. Halving the gap between the flows doubled the remaining time.</p>`]},
 gen(){const k=ri(0,2);
  if(k===0){let S0,a,b,t,S;do{S0=ri(10,80)*10;a=ri(10,60);b=ri(10,60);t=ri(3,12);S=S0+(a-b)*t}while(a===b||S<0);
   return {q:'A queue holds '+S0+' jobs. '+a+' new jobs arrive each day and '+b+' are finished. How many are in the queue after '+t+' days?',a:S,unit:'jobs',abs:.5,sol:'Net flow is '+a+' − '+b+' = '+(a-b)+' a day, so '+S0+' + '+(a-b)+' × '+t+' = '+S+'.'}}
  if(k===1){let S0,a,b,T;do{S0=ri(30,90)*10;a=ri(10,50);b=a+ri(5,30);T=ri(0,S0/10-5)*10}while(T>=S0);const t=(S0-T)/(b-a);
   return {q:'A stockroom holds '+S0+' parts. It receives '+a+' a day and uses '+b+' a day. How many days until it holds '+T+'?',a:t,unit:'days',tol:.02,sol:'Net flow is '+a+' − '+b+' = '+(a-b)+' a day. It must fall '+(S0-T)+', so '+(S0-T)+' / '+(b-a)+' = '+sig(t,4)+' days.'}}
  const inn=ri(45,70),o1=inn-ri(18,25),o2=o1+ri(4,8),o3=Math.min(inn-1,o2+ri(4,8));
  return {q:'Inflow holds at '+inn+' a week. Outflow over three weeks is '+o1+', then '+o2+', then '+o3+'. What is the stock doing?',opts:['Falling, because outflow is rising','Rising, but more slowly each week','Steady'],a:1,sol:'Inflow is still above outflow every week ('+(inn-o1)+', '+(inn-o2)+', then '+(inn-o3)+' more in than out), so the stock rises, by less each week.'}},
 keep:['A stock is what you can count at a moment. A flow is a rate that fills or drains it.','A stock rises whenever inflow beats outflow, even while outflow is improving.','Stocks change slowly, so they buffer, and they hide what the flows are doing.'],
 gemba:'Pick one stock in your evening: the dishes in the sink, your inbox, the laundry pile. Note its level now, then estimate its inflow and outflow for one evening. Which flow would you change to move it, and how long would the change take to show?',
 cards:[['What is the difference between a stock and a flow?','A stock is an accumulation you can count at one moment (inventory, a backlog, trust). A flow is a rate per unit of time that fills or drains it.'],
  ['Closures are rising every month, but the backlog still grows. How?','Inflow still exceeds outflow. A stock rises whenever inflow beats outflow, however much the outflow is improving.'],
  ['Why do stocks act as buffers?','They change only through their flows, so they change slowly, and they let inflow and outflow differ for a while.']]});

/* ===================== 1.2 Reinforcing loops ===================== */
P_({id:'p2',title:'Reinforcing loops',book:'Thinking in Systems',sum:'Change that feeds more change: compound growth, vicious circles and doubling time.',
 hook:{q:'A lily patch doubles in size every day and covers the whole pond on day 30. On which day did it cover half the pond?',opts:['Day 15','Day 29','Day 25'],a:1,
  why:'One doubling before full is half. Reinforcing growth looks small for most of its life: on day 25 the patch covered about 3% of the pond. Then it takes over fast.'},
 figcap:'Savings earn interest, and interest adds to savings. Both links are +, so the loop reinforces (R) and the curve bends upward.',
 fig(g){const W=g.W,H=g.H;const half=W<520?W:W*.48;
  const a=g.node(half*.22,H*.5,'Savings'),b=g.node(half*.78,H*.5,'Interest earned');g.link(a,b,'+',.45,g.ac);g.link(b,a,'+',.45,g.ac);g.loopmark(half*.5,H*.5,'R',g.ac);
  if(W>=520){const pl=g.plot(0,30,0,1,{x:W*.52,w:W*.48});pl.axes('time','stock',{xt:[0,10,20,30],yt:[0,.5,1],fy:()=>''});pl.fn(t=>Math.pow(2,t-30),g.ac,2.5)}},
 idea:R`<p>In a <b>reinforcing loop</b>, a change travels around the loop and comes back larger, pushing in the same direction. A <b>+</b> link means the two ends move the same way; a <b>−</b> link means they move opposite ways. A loop with an even number of − links (zero counts) is reinforcing.</p>
<p>When a stock grows by a fixed fraction \(r\) each period, the loop produces exponential growth:</p>
${eq('Growth at a constant fraction per period',R`S_n=S_0\,(1+r)^n`)}
${eq('Doubling time, and the rule of 70 for small r',R`T_{2}=\frac{\ln 2}{\ln(1+r)}\approx\frac{70}{r\,(\%)}`)}
<ul><li><b>Virtuous circles</b>: reputation brings repeat business, which funds better service, which builds reputation.</li>
<li><b>Vicious circles</b>: errors cause rework, rework causes overtime, overtime causes fatigue, fatigue causes errors. Same structure, opposite direction.</li>
<li><b>No reinforcing loop runs forever.</b> Sooner or later a balancing loop (space, money, attention) limits it. That pairing is Senge's limits-to-growth archetype, which comes back in Unit 11.</li></ul>`,
 lab:{intro:'One stock of 100 grows by a fixed percentage each period for 40 periods. The faint line grows by the same first-period amount every period, for comparison.',
  goal:{text:'Find the growth rate that doubles the stock in about 10 periods (between 9.5 and 10.5).',ok:p=>{if(p.r<=0)return false;const T=Math.log(2)/Math.log(1+p.r/100);return T>=9.5&&T<=10.5}},
  controls:[{k:'r',label:'Growth per period',min:-10,max:20,step:1,val:2,unit:'%'}],
  draw(g,p){const r=p.r/100,f=n=>100*Math.pow(1+r,n),top=Math.max(220,f(40)*1.05),pl=g.plot(0,40,0,top);pl.axes('period','stock',{xt:[0,10,20,30,40]});
   pl.fn(n=>100+100*r*n,g.mu,1.5);pl.fn(f,r>=0?g.ac:g.wa,2.8);
   if(r>0){const T=Math.log(2)/Math.log(1+r);for(let k=1;k*T<=40;k++){const x=pl.X(k*T),y=pl.Y(100*2**k);g.dot(x,y,g.wa,4)}g.txt('dots: each doubling',pl.X(1),pl.Y(top)+12,g.mu,'left',11)}},
  read:p=>{const r=p.r/100;if(r===0)return [['Doubling time','Never'],['After 40 periods','100'],['Rule of 70','none']];
   if(r<0){const h=Math.log(2)/-Math.log(1+r);return [['Halving time',sig(h,3)+' periods'],['After 40 periods',sig(100*Math.pow(1+r,40),3)],['Loop','Vicious decline']]}
   const T=Math.log(2)/Math.log(1+r);return [['Doubling time',sig(T,3)+' periods'],['After 40 periods',sig(100*Math.pow(1+r,40),3)],['Rule of 70',sig(70/p.r,3)+' periods']]}},
 worked:{q:'A growing customer base sends 40 reports a month, rising 5% a month. How many reports a month will there be in a year, and how long does it take to double?',steps:[
  R`<p>After 12 months: \(40\times1.05^{12}=40\times1.796=71.8\), about 72 a month.</p>`,
  R`<p>Doubling time: \(\ln2/\ln1.05=0.6931/0.04879=14.2\) months. The rule of 70 gives \(70/5=14\) months, close enough for planning.</p>`,
  R`<p>So any fixed capacity sized for today's 40 is overwhelmed in just over a year, even though each month's increase looks small (2, then 2.1, then 2.2 reports).</p>`]},
 gen(){const k=ri(0,2);
  if(k===0){const r=ri(2,15),T=Math.log(2)/Math.log(1+r/100);return {q:'A stock grows '+r+'% per period. What is its exact doubling time?',a:T,unit:'periods',tol:.03,sol:'ln 2 / ln(1.'+String(r).padStart(2,'0')+') = '+sig(T,4)+'. The rule of 70 gives '+sig(70/r,3)+'.'}}
  if(k===1){const S0=ri(2,9)*100,r=ri(3,12),n=ri(5,20),S=S0*Math.pow(1+r/100,n);return {q:'A stock of '+S0+' grows '+r+'% per period. How large is it after '+n+' periods?',a:S,tol:.02,unit:'',sol:S0+' × 1.'+String(r).padStart(2,'0')+'^'+n+' = '+sig(S,4)+'.'}}
  const r=ri(3,15),h=Math.log(2)/-Math.log(1-r/100);return {q:'A vicious circle shrinks a stock '+r+'% per period. How many periods until it halves?',a:h,unit:'periods',tol:.03,sol:'ln 2 / −ln(1 − 0.'+String(r).padStart(2,'0')+') = '+sig(h,4)+' periods.'}},
 keep:['In a reinforcing loop, change feeds more change in the same direction. Count the − links: an even number means reinforcing.','Constant-percentage growth doubles every ln 2 / ln(1+r) periods, about 70 divided by the percentage.','Every reinforcing loop eventually meets a balancing loop that limits it.'],
 gemba:'Find one reinforcing loop around you this week: a habit, a skill, a reputation, a room that gets messier the messier it gets. Draw it with its + and − signs. What balancing loop will eventually limit it?',
 cards:[['How do you tell a reinforcing loop from a balancing loop by its signs?','Count the − links around the loop. An even number (including zero) means reinforcing; an odd number means balancing.'],
  ['What is the doubling time of growth at r per period, and the quick estimate?','T = ln 2 / ln(1 + r), about 70 divided by the growth percentage.'],
  ['Why does exponential growth surprise people?','It looks small for most of its life. Most of the absolute change comes in the last few doublings.']]});

/* ===================== 1.3 Balancing loops ===================== */
P_({id:'p3',title:'Balancing loops',book:'Thinking in Systems',sum:'Goals, gaps and corrections: why systems seek a target and slow down as they near it.',
 hook:{q:'A cup of coffee at 90 °C sits in a 20 °C room. It cools 10 degrees in the first 5 minutes. In the next 5 minutes it cools...',opts:['About 10 degrees again','Less than 10 degrees','More than 10 degrees'],a:1,
  why:'The coffee cools in proportion to the gap between it and the room. As the gap shrinks, so does the correction. That is the signature of a balancing loop: fast at first, then slower as it nears its goal.'},
 figcap:'The gap between goal and state drives an action that moves the state, which shrinks the gap. One − link, so the loop balances (B).',
 fig(g){const W=g.W,H=g.H,half=W<520?W:W*.5;
  const goal=g.node(half*.5,H*.14,'Goal',g.wa),gap=g.node(half*.2,H*.55,'Gap'),act=g.node(half*.5,H*.88,'Corrective action'),sta=g.node(half*.8,H*.55,'State');
  g.link(goal,gap,'+',-.15,g.mu);g.link(gap,act,'+',.2,g.ac);g.link(act,sta,'+',.2,g.ac);g.link(sta,gap,'−',.1,g.ac);g.loopmark(half*.5,H*.58,'B',g.ac);
  if(W>=520){const pl=g.plot(0,20,0,100,{x:W*.52,w:W*.48});pl.axes('time','state',{xt:[0,5,10,15,20],yt:[0,50,100]});g.seg(pl.X(0),pl.Y(80),pl.X(20),pl.Y(80),g.wa,1.5);pl.fn(t=>80-50*Math.exp(-t/4),g.ac,2.6)}},
 idea:R`<p>A <b>balancing loop</b> seeks a goal. It compares the state of a stock with a goal, and the gap drives an action that closes the gap. Thermostats, reorder points, staffing to workload and the coffee in the hook all work this way. A loop with an odd number of − links is balancing.</p>
<p>The simplest case closes a fixed fraction of the remaining gap each moment. \(\tau\) is the <b>adjustment time</b>: small \(\tau\) corrects hard and fast.</p>
${eq('Closing a fraction of the gap',R`\frac{dS}{dt}=\frac{G-S}{\tau}\qquad S(t)=G-(G-S_0)\,e^{-t/\tau}`)}
${eq('Half the gap closes in',R`t_{1/2}=\tau\ln 2\approx0.69\,\tau`)}
<ul><li>After one \(\tau\), 63% of the gap is closed; after three, 95%. The system never quite arrives.</li>
<li>Faster correction costs more effort up front: the first correction is \((G-S_0)/\tau\).</li>
<li>The goal can be invisible. Many systems are held in place by a goal nobody wrote down, such as "what we usually get". When that goal drifts, performance drifts with it.</li></ul>`,
 lab:{intro:'A stock starts at 30 and seeks your goal. Each moment it closes 1/τ of the gap that remains.',
  goal:{text:'Set a goal of at least 60, close 90% of the gap by t = 10, and keep the first correction at 15 per unit of time or less.',ok:p=>p.G>=60&&1-Math.exp(-10/p.tau)>=.9&&(p.G-30)/p.tau<=15},
  controls:[{k:'G',label:'Goal',min:40,max:100,step:5,val:80},{k:'tau',label:'Adjustment time τ',min:1,max:10,step:1,val:8}],
  draw(g,p){const pl=g.plot(0,20,0,100);pl.axes('time','stock',{xt:[0,5,10,15,20],yt:[0,25,50,75,100]});g.seg(pl.X(0),pl.Y(p.G),pl.X(20),pl.Y(p.G),g.wa,1.5);g.txt('goal',pl.X(20)-2,pl.Y(p.G)-5,g.wa,'right',11);
   g.seg(pl.X(10),pl.Y(0),pl.X(10),pl.Y(100),g.li,1);pl.fn(t=>p.G-(p.G-30)*Math.exp(-t/p.tau),g.ac,2.8);const s10=p.G-(p.G-30)*Math.exp(-10/p.tau);g.dot(pl.X(10),pl.Y(s10),g.wa,5)},
  read:p=>[['Gap closed by t = 10',Math.round(100*(1-Math.exp(-10/p.tau)))+'%'],['Half-gap time',sig(p.tau*Math.LN2,3)],['First correction',sig((p.G-30)/p.tau,3)+' per unit']]},
 worked:{q:'Coffee at 90 °C cools in a 20 °C room with an adjustment time of 12 minutes. What is its temperature after 10 minutes, and when does it reach 40 °C?',steps:[
  R`<p>The goal is the room, 20 °C, and the starting gap is 70 °C. After 10 minutes: \(20+70\,e^{-10/12}=20+70\times0.4346=50.4\) °C.</p>`,
  R`<p>To reach 40 °C the gap must fall from 70 to 20: \(70\,e^{-t/12}=20\), so \(t=12\ln(70/20)=12\times1.2528=15.0\) minutes.</p>`,
  R`<p>Notice the first 10 minutes removed about 40 degrees, and the next 5 only about 10 more. The correction shrinks with the gap.</p>`]},
 gen(){const k=ri(0,2);
  if(k===0){const G=ri(15,25),S0=ri(70,95),tau=ri(8,20),t=ri(3,30),S=G+(S0-G)*Math.exp(-t/tau);return {q:'A drink at '+S0+' °C cools toward a room at '+G+' °C with an adjustment time of '+tau+' minutes. What is its temperature after '+t+' minutes?',a:S,unit:'°C',abs:.6,sol:G+' + '+(S0-G)+' × e^(−'+t+'/'+tau+') = '+sig(S,4)+' °C.'}}
  if(k===1){const tau=ri(2,20),h=tau*Math.LN2;return {q:'A balancing loop has an adjustment time of '+tau+' weeks. How long until half the gap is closed?',a:h,unit:'weeks',tol:.03,sol:'τ ln 2 = '+tau+' × 0.693 = '+sig(h,4)+' weeks.'}}
  const m=ri(1,3),v=100*(1-Math.exp(-m));return {q:'What percentage of the gap is closed after '+m+' adjustment time'+(m>1?'s':'')+' (t = '+m+'τ)?',a:v,unit:'%',abs:1,sol:'1 − e^(−'+m+') = '+sig(v,3)+'%.'}},
 keep:['A balancing loop seeks a goal; the gap drives the correction. Count the − links: an odd number means balancing.','With adjustment time τ, half the gap closes in about 0.69 τ, and 95% in 3 τ.','Faster correction costs more effort up front, and an unwritten goal can quietly drift.'],
 gemba:'Watch one balancing loop at home: the thermostat, the fridge, a refill habit like coffee beans. Name its goal, how it senses the gap, and its action. Is its goal written down anywhere, or just what you usually do?',
 cards:[['What drives the correction in a balancing loop?','The gap between the goal and the current state. As the gap shrinks, the correction shrinks.'],
  ['With adjustment time τ, how long until half the gap is closed? And 95%?','About 0.69 τ for half (τ ln 2), and about 3 τ for 95%.'],
  ['What happens to performance when a balancing loop\'s goal is set by "what we usually get"?','The goal drifts with performance, so standards can erode without anyone deciding to lower them.']]});

/* ===================== 1.4 Delays ===================== */
const DSIM=(L,tau,sl)=>{const dt=.25,D=100,n=Math.round(L/dt),pipe=[];for(let i=0;i<n;i++)pipe.push(10);let I=100,mn=1e9,mx=-1e9,settle=0;const pts=[[0,100]];
 for(let t=0;t<60-1e-9;t+=dt){const d=t<5?10:14,SL=pipe.reduce((a,b)=>a+b,0)*dt,O=Math.max(0,d+(D-I)/tau+(sl?(d*L-SL)/tau:0));let del;if(n===0)del=O;else{pipe.push(O);del=pipe.shift()}
  I+=(del-d)*dt;mn=Math.min(mn,I);mx=Math.max(mx,I);if(Math.abs(I-100)>5)settle=t+dt;pts.push([t+dt,I])}
 return {pts,mn,mx,settle}};
P_({id:'p4',title:'Delays and oscillation',book:'Thinking in Systems',sum:'Why corrections overshoot when results arrive late, and the two cures.',
 hook:{q:'In an unfamiliar hotel shower the water runs cold. You turn the handle hard toward hot. What usually happens next?',opts:['It is comfortable within seconds','It turns too hot, then you turn it too cold','It stays cold'],a:1,
  why:'The pipe adds a delay between your action and the result. Correcting hard on the gap you feel, while warmer water is already on its way, makes you overshoot. Delay plus aggressive correction equals oscillation.'},
 figcap:'Orders take weeks to become deliveries (the double bar marks the delay). Ordering only on the inventory gap you can see ignores what is already on its way.',
 fig(g){const W=g.W,H=g.H,half=W<520?W:W*.5;
  const inv=g.node(half*.5,H*.14,'Inventory'),gap=g.node(half*.18,H*.52,'Gap from target'),ord=g.node(half*.5,H*.88,'Orders'),del=g.node(half*.82,H*.52,'Deliveries');
  g.link(inv,gap,'−',.15,g.ac);g.link(gap,ord,'+',.15,g.ac);g.link(ord,del,'+',.15,g.ac);g.link(del,inv,'+',.15,g.ac);g.loopmark(half*.5,H*.52,'B',g.ac);
  const mx=half*.73,my=H*.79;g.seg(mx-6,my-8,mx-2,my+8,g.wa,2.5);g.seg(mx+2,my-8,mx+6,my+8,g.wa,2.5);
  if(W>=520){const r=DSIM(4,2,0),pl=g.plot(0,60,40,180,{x:W*.52,w:W*.48});pl.axes('weeks','stock',{xt:[0,20,40,60],yt:[50,100,150]});pl.pts(r.pts,g.ac,2.2)}},
 idea:R`<p>Almost every balancing loop has a <b>delay</b> somewhere: shipping time, the time to hire and train, the time for a test result to reach the line, the pipe in the shower. While the result is on its way, the gap still looks open, so a decision-maker who corrects on the visible gap keeps ordering more.</p>
<p>When the delay is long compared with the adjustment time, the loop overshoots, then overcorrects the other way: it <b>oscillates</b>. Supply chains amplify this from stage to stage, the bullwhip effect, which the beer game in Unit 11 makes painfully real.</p>
${eq('What should already be on its way',R`\text{supply line}_{\text{desired}}=\text{demand}\times\text{delay}`)}
<p>Three cures, in order of power:</p>
<ul><li><b>Shorten the delay</b> if you can. Meadows ranks delay length as a leverage point, though often a hard one to change.</li>
<li><b>Count what is already on its way</b> (the supply line) before you order more.</li>
<li><b>Correct more gently</b>: a longer adjustment time trades speed for stability.</li></ul>`,
 lab:{intro:'A stockroom targets 100 units. In week 5, demand steps up from 10 to 14 a week. Orders arrive after the delivery delay.',
  goal:{text:'Keep the delay at 4 weeks or longer. Settle within 5 units of 100 by week 20 and never go above 110.',ok:p=>{if(p.L<4)return false;const r=DSIM(p.L,p.tau,p.sl);return r.settle<=20&&r.mx<=110}},
  controls:[{k:'L',label:'Delivery delay',min:0,max:8,step:1,val:4,unit:'weeks'},{k:'tau',label:'Adjustment time',min:1,max:8,step:1,val:1,unit:'weeks'},{k:'sl',label:'When ordering',opts:['Ignore orders on the way','Count orders on the way'],val:0}],
  draw(g,p){const r=DSIM(p.L,p.tau,p.sl),lo=Math.max(0,Math.min(60,Math.floor((r.mn-10)/20)*20)),hi=Math.min(400,Math.max(140,Math.ceil((r.mx+10)/20)*20)),pl=g.plot(0,60,lo,hi);
   pl.axes('weeks','units',{xt:[0,10,20,30,40,50,60]});pl.band(95,105);g.seg(pl.X(0),pl.Y(110),pl.X(60),pl.Y(110),g.wa,1.2);g.txt('110',pl.X(60)-2,pl.Y(110)-4,g.wa,'right',11);
   g.seg(pl.X(5),pl.Y(lo),pl.X(5),pl.Y(hi),g.li,1);g.txt('demand 10 → 14',pl.X(5)+4,pl.Y(hi)+12,g.mu,'left',11);g.seg(pl.X(20),pl.Y(lo),pl.X(20),pl.Y(hi),g.li,1);pl.pts(r.pts,g.ac,2.6)},
  read:p=>{const r=DSIM(p.L,p.tau,p.sl);return [['Lowest',sig(r.mn,3)],['Highest',sig(r.mx,3)],['Settled by',r.settle>=59.5?'Not by week 60':'week '+sig(r.settle,3)]]}},
 worked:{q:'Deliveries take 3 weeks. Demand has been 10 a week and jumps to 13. The pipeline holds 3 weeks of the old orders. How short is the supply line, and why does ordering on the inventory gap alone overshoot?',steps:[
  R`<p>At the new demand, the pipeline should hold \(13\times3=39\) units. It holds \(10\times3=30\). It is 9 units short before inventory has even moved.</p>`,
  R`<p>Inventory now falls by 3 a week. A buyer who watches only inventory sees the gap grow for 3 weeks and keeps raising orders, because nothing ordered has arrived yet.</p>`,
  R`<p>When those orders land, they arrive all at once on top of the corrected rate, and inventory overshoots. The buyer then cuts orders hard, and the cycle repeats. Counting the 9-unit supply-line gap would have avoided most of it.</p>`]},
 gen(){const k=ri(0,2);
  if(k===0){const d=ri(5,40),L=ri(2,8);return {q:'Demand is '+d+' units a week and deliveries take '+L+' weeks. How many units should be on order and not yet delivered?',a:d*L,unit:'units',abs:.5,sol:'Desired supply line = demand × delay = '+d+' × '+L+' = '+d*L+'.'}}
  if(k===1){const d1=ri(5,30),d2=d1+ri(2,10),L=ri(2,6);return {q:'Deliveries take '+L+' weeks. Demand rises from '+d1+' to '+d2+' a week. The pipeline still holds '+L+' weeks of orders at the old rate. How many units short is the supply line?',a:(d2-d1)*L,unit:'units',abs:.5,sol:'('+d2+' − '+d1+') × '+L+' = '+(d2-d1)*L+'.'}}
  const S=[['A balancing loop has a long delay. You shorten the adjustment time (correct harder). What happens to the oscillation?','It gets larger'],['You start counting orders already on the way before you order more. What happens to the oscillation?','It gets smaller'],['You lengthen the adjustment time (correct more gently). What happens to the oscillation?','It gets smaller'],['The delivery delay doubles, and you order exactly as before. What happens to the oscillation?','It gets larger']],x=pick(S),O=['It gets larger','It gets smaller','It does not change'];
  return {q:x[0],opts:O,a:O.indexOf(x[1]),sol:'Delay plus aggressive correction drives oscillation. Shorter delays, gentler correction, or counting the supply line all calm it.'}},
 keep:['A delay in a balancing loop plus aggressive correction makes the system overshoot and oscillate.','Before you act on a gap, count what is already on its way: demand × delay.','Cures in order: shorten the delay, count the supply line, correct more gently.'],
 gemba:'Next time you adjust something with a delay (a shower, an oven, a thermostat, a slow app), make one small change and wait for its full effect before the next. Count the changes it takes, and compare with how you usually do it.',
 cards:[['Why do delays in balancing loops cause oscillation?','While results are on their way, the gap still looks open, so people keep correcting and overshoot, then overcorrect the other way.'],
  ['What is the desired supply line?','Demand multiplied by the delivery delay: what should already be ordered and not yet arrived.'],
  ['Name three cures for oscillation from delays, strongest first.','Shorten the delay; count the supply line before acting; correct more gently (longer adjustment time).']]});

/* ===================== 1.5 Boundaries and mental models ===================== */
const SCEN=[
 ['The overtime spiral',['Backlog','Overtime','Fatigue','Errors','Rework'],'+++++'],
 ['Working off the backlog',['Backlog','Overtime','Output'],'++-'],
 ['Reordering stock',['Inventory','Orders','Deliveries'],'-++'],
 ['Trust and openness',['Trust','Problems raised early','Problems fixed early'],'+++'],
 ['Fear of blame',['Fear of blame','Errors reported','Learning','Repeat errors'],'-+-+'],
 ['Price and stock',['Price','Sales','Inventory'],'---'],
 ['Inspection',['Inspection effort','Defects shipped','Complaints'],'-++'],
 ['Skill and practice',['Skill','Success','Confidence','Practice'],'++++'],
 ['The quick fix',['Quick fixes','Symptom','Pressure to act'],'-++'],
 ['Word of mouth',['Customers','Recommendations','New customers'],'+++']];
const negs=s=>s.split('').filter(x=>x==='-').length;
function loopFig(g,names,signs,shown){const W=g.W,H=g.H,n=names.length,cx=W/2,cy=H/2,rx=Math.min(W*.36,260),ry=H*.36;
 const nodes=names.map((nm,i)=>{const a=-Math.PI/2+i*2*Math.PI/n;return g.node(cx+rx*Math.cos(a),cy+ry*Math.sin(a),nm)});
 nodes.forEach((a,i)=>{const b=nodes[(i+1)%n],s=i<shown?(signs[i]==='+'?'+':'−'):'';g.link(a,b,s||null,.18,i<shown?g.ac:g.li)});
 if(shown>=n){const r=negs(signs)%2===0;g.loopmark(cx,cy,r?'R':'B',r?g.wa:g.ac)}}
P_({id:'p5',title:'Boundaries and mental models',book:'The Fifth Discipline',sum:'The loop you did not draw: reading link signs, and why a narrow boundary hides the cause.',
 hook:{q:'A team is behind, so it works overtime. A month later it is further behind. What is the most likely reason?',opts:['It did not work enough overtime','Fatigue raised errors, and rework added to the backlog','Customers happened to order more'],a:1,
  why:'The fix worked inside a narrow boundary: overtime raised output. Outside that boundary, a slower loop through fatigue and errors fed the backlog. Senge put it as "today\'s problems come from yesterday\'s solutions."'},
 figcap:'Overtime closes the backlog through the inner balancing loop (B), and quietly refills it through the outer reinforcing loop (R).',
 fig(g){heroFig(g.c.canvas)},
 idea:R`<p>Every model, on paper or in your head, has a <b>boundary</b>: what it includes and what it leaves out. A <b>mental model</b> is the boundary you carry without noticing. Problems that keep coming back usually live in a loop that sits just outside it, often one with a delay.</p>
<p>To read a loop, take each link and ask: if the cause rises, does the effect rise (<b>+</b>) or fall (<b>−</b>)? Then count:</p>
${eq('Loop type from link signs',R`\text{even number of }(-)\Rightarrow\text{reinforcing (R)}\qquad\text{odd number of }(-)\Rightarrow\text{balancing (B)}`)}
<ul><li><b>Widen the boundary</b> until it holds the side effects and the delays. Ask "and then what?" twice.</li>
<li><b>Name the polarity of every link</b> out loud. Arguments often turn out to be about one link's sign.</li>
<li><b>Short-term fix, long-term loop.</b> A fix that relieves the symptom (a balancing loop) can feed a slower reinforcing loop that makes the problem worse. This is the fixes-that-fail and shifting-the-burden pattern you will meet in Unit 11.</li></ul>`,
 lab:{intro:'Read real-world loops. Mark each link + or −, then call the loop reinforcing or balancing. Call four loops correctly to meet the challenge.',goal:{text:''},
  custom(root,done){let order=shuffle(SCEN),si=0,li=0,right=0;
   const show=()=>{const [name,nodes,signs]=order[si%order.length],n=nodes.length;
    root.innerHTML='<p class="lab-label" style="margin-top:8px">'+name+' · '+right+' of 4 called</p><canvas class="fig" id="lc" role="img" aria-label="Loop diagram for '+esc(name)+'"></canvas><div id="lq" style="margin-top:12px"></div>';
    const draw=()=>loopFig(G($('#lc',root)),nodes,signs,li);draw();window.onresize=()=>{if($('#lc',root))draw()};
    const q=$('#lq',root);
    if(li<n){const a=nodes[li],b=nodes[(li+1)%n];q.innerHTML='<div class="q">As '+a.toLowerCase()+' rises, '+b.toLowerCase()+'...</div><div class="grid2"><button class="opt" data-s="+">rises (+)</button><button class="opt" data-s="-">falls (−)</button></div><div id="lf"></div>';
     q.querySelector('.grid2').onclick=e=>{const bt=e.target.closest('.opt');if(!bt)return;const ok=bt.dataset.s===signs[li];q.querySelectorAll('.opt').forEach(o=>{o.disabled=true;if(o.dataset.s===signs[li])o.classList.add('right');else if(o===bt)o.classList.add('wrong')});
      $('#lf',root).innerHTML='<div class="fb"><b class="'+(ok?'ok':'no')+'">'+(ok?'Right.':'Not yet.')+'</b> More '+a.toLowerCase()+' means '+(signs[li]==='+'?'more':'less')+' '+b.toLowerCase()+'.</div><button class="btn accent" id="ln" style="margin-top:10px">Next link</button>';$('#ln',root).onclick=()=>{li++;show()}}}
    else{const r=negs(signs)%2===0;q.innerHTML='<div class="q">This loop has '+negs(signs)+' − link'+(negs(signs)===1?'':'s')+'. Is it reinforcing or balancing?</div><div class="grid2"><button class="opt" data-r="1">Reinforcing (R)</button><button class="opt" data-r="0">Balancing (B)</button></div><div id="lf"></div>';
     q.querySelector('.grid2').onclick=e=>{const bt=e.target.closest('.opt');if(!bt)return;const ok=(bt.dataset.r==='1')===r;if(ok)right++;q.querySelectorAll('.opt').forEach(o=>{o.disabled=true;if((o.dataset.r==='1')===r)o.classList.add('right');else if(o===bt)o.classList.add('wrong')});
      $('#lf',root).innerHTML='<div class="fb"><b class="'+(ok?'ok':'no')+'">'+(ok?'Right.':'Not yet.')+'</b> '+(r?'An even number of − links: a change comes back larger, in the same direction.':'An odd number of − links: a change comes back opposing itself.')+'</div>'+(right>=4?'<div class="fb"><b class="ok">Challenge met.</b> Four loops called. Keep going for practice if you like.</div>':'')+'<button class="btn accent" id="ln" style="margin-top:10px">Next loop</button>';
      if(right>=4)done();$('#ln',root).onclick=()=>{si++;li=0;show()}}}};show()}},
 worked:{q:'Fear of blame affects error reporting. Read the loop: fear of blame → errors reported → learning → repeat errors → fear of blame. Is it reinforcing or balancing, and which way is it running in a fearful workplace?',steps:[
  R`<p>More fear means <b>fewer</b> errors reported (−). More reports mean <b>more</b> learning (+). More learning means <b>fewer</b> repeat errors (−). More repeat errors mean <b>more</b> fear of blame (+).</p>`,
  R`<p>Two − links, an even number, so the loop is <b>reinforcing</b>.</p>`,
  R`<p>In a fearful workplace it runs as a vicious circle: fear hides errors, the same errors recur, and their recurrence breeds more fear. The same loop runs the other way as a virtuous circle when reporting is safe. Unit 13 picks this up as psychological safety and underreporting.</p>`]},
 gen(){if(ri(0,1)===0){const n=ri(3,5),s=Array.from({length:n},()=>pick(['+','-'])).join(''),k=negs(s);
   return {q:'A loop has '+n+' links with these signs: '+s.split('').map(x=>x==='-'?'−':'+').join('  ')+'. Is it reinforcing or balancing?',opts:['Reinforcing (R)','Balancing (B)'],a:k%2===0?0:1,sol:k+' − link'+(k===1?'':'s')+': '+(k%2===0?'even, so reinforcing.':'odd, so balancing.')}}
  const [name,nodes,signs]=pick(SCEN),i=ri(0,nodes.length-1),a=nodes[i],b=nodes[(i+1)%nodes.length];
  return {q:'In "'+name+'": as '+a.toLowerCase()+' rises, what does '+b.toLowerCase()+' do?',opts:['Rises (+)','Falls (−)'],a:signs[i]==='+'?0:1,sol:'More '+a.toLowerCase()+' means '+(signs[i]==='+'?'more':'less')+' '+b.toLowerCase()+'.'}},
 keep:['A mental model is a boundary you carry without noticing. Recurring problems usually sit just outside it.','For each link ask: if the cause rises, does the effect rise (+) or fall (−)? Even number of − links: reinforcing. Odd: balancing.','A fix can close the gap now through one loop and refill it later through another. Ask "and then what?" twice.'],
 gemba:'Pick a problem at home that keeps coming back (clutter, a late bill, a recurring argument). Draw the fix you usually use as a loop with signs. Then add one side effect you had left outside the boundary, and check its sign.',
 cards:[['What is a mental model, in systems terms?','The boundary you carry in your head: what you assume is included in the system and what you leave out.'],
  ['How do you find a link\'s polarity?','Ask whether the effect rises (+) or falls (−) when the cause rises, all else equal.'],
  ['What did Senge mean by "today\'s problems come from yesterday\'s solutions"?','A fix that relieves a symptom can feed a slower loop outside our boundary that brings the problem back.']]});

/* ===================== 1.6 Leverage points ===================== */
const LEV=[[12,'Numbers and parameters','Raise the reorder quantity'],[11,'Buffer sizes','Hold more safety stock'],[10,'Stock-and-flow structure','Re-lay out the floor so material moves less'],[9,'Length of delays','Cut the time test results take to reach the line'],[8,'Balancing loops','Add an alarm that stops the line when a defect appears'],[7,'Reinforcing loops','Damp a snowballing loop, such as rework that breeds more rework'],[6,'Information flows','Show each team its own defect data the same day'],[5,'Rules','Change the rule so anyone may stop the line for a quality concern'],[4,'Self-organization','Let teams redesign their own standard work'],[3,'Goals','Change the goal from units shipped to right first time'],[2,'Paradigms','Shift the shared belief from "errors come from people" to "errors come from systems"'],[1,'Transcending paradigms','Stay able to question any paradigm, including your own']];
const HZ=(q,t)=>{const f=10-q;return 60-4*q+6*q*(1-Math.exp(-t/12))-5*f*(1-Math.exp(-t/16))};
P_({id:'p6',title:'Leverage points and the whole system',book:'Thinking in Systems',sum:"Meadows' places to intervene, and how a change that looks best locally or this month can hurt the whole.",
 hook:{q:'In a Dutch housing estate, identical houses had their electricity meters in either the basement or the front hall. Which used less electricity?',opts:['No difference: same houses, same prices','The front-hall houses, by about a third','The basement houses'],a:1,
  why:'Meadows tells this story: the front-hall meters, seen every day, led to about a third less use, with no change in price. A new information flow, not a new parameter, changed behaviour.'},
 figcap:"Meadows' twelve places to intervene in a system, from weakest (12) to strongest (1). Most effort goes to the bottom of the ladder.",
 fig(g){const W=g.W,H=g.H,n=12,rh=(H-10)/n,lw=Math.min(210,W*.5);LEV.slice().reverse().forEach((x,i)=>{const y=6+i*rh,w=(W-lw-24)*(13-x[0])/12;g.rect(lw+8,y+2,Math.max(4,w),rh-5,x[0]<=6?g.ac:g.li);g.txt(x[0]+'  '+x[1],lw,y+rh*.68,g.fg,'right',W<420?10:12,'400')})},
 idea:R`<p>A <b>leverage point</b> is a place where a small push moves the whole system. Donella Meadows listed twelve, from weakest to strongest. Most improvement effort goes to the weakest: tuning numbers, adding buffers. The strongest change what the system is for and how people think about it.</p>
<ul><li><b>12 to 10, physical:</b> numbers and parameters, buffer sizes, the structure of stocks and flows.</li>
<li><b>9 to 6, feedback:</b> lengths of delays, strength of balancing loops, gain of reinforcing loops, and who gets what information when.</li>
<li><b>5 to 1, design and intent:</b> rules, the power to self-organize, goals, paradigms, and the ability to step outside paradigms.</li></ul>
<p>Two traps sit beside the list. <b>Local optimization</b>: improving one part (one machine kept 95% busy, one department's metric) can make the whole worse. <b>Short horizons</b>: a fix that looks best this month can be the worst choice for the year, because its side effects arrive on a delay. The lab shows the second trap; the worked case shows the first.</p>`,
 lab:{intro:'You have 10 units of effort a week for a recurring problem (60 at the start). A quick fix relieves it at once but builds a side effect over a few months. A fundamental fix works slowly. Illustrative model.',
  goal:{text:'Get the problem below 20 by week 52.',ok:p=>HZ(p.q,52)<20},
  controls:[{k:'q',label:'Effort on the quick fix (out of 10)',min:0,max:10,step:1,val:8}],
  draw(g,p){const pl=g.plot(0,52,0,100);pl.axes('week','problem',{xt:[0,4,13,26,39,52],yt:[0,20,40,60,80,100]});
   pl.fn(t=>HZ(10,t),g.li,1.5);pl.fn(t=>HZ(0,t),g.li,1.5);g.txt('all quick fix',pl.X(52)-2,pl.Y(HZ(10,52))-6,g.mu,'right',11);g.txt('all fundamental',pl.X(52)-2,pl.Y(HZ(0,52))+14,g.mu,'right',11);
   g.seg(pl.X(4),pl.Y(0),pl.X(4),pl.Y(100),g.li,1);pl.fn(t=>HZ(p.q,t),g.wa,2.8);g.dot(pl.X(4),pl.Y(HZ(p.q,4)),g.fg,4);g.dot(pl.X(52),pl.Y(HZ(p.q,52)),g.fg,4)},
  read:p=>[['Week 4',sig(HZ(p.q,4),3)],['Week 52',sig(HZ(p.q,52),3)],['Fundamental effort',(10-p.q)+' of 10']]},
 worked:{q:'Three steps each take 1 minute per unit. The middle step runs batches of 50 to keep its machine busy. How long until the first and the last of 50 units are finished, compared with moving units one at a time?',steps:[
  R`<p>In batches: step 1 finishes all 50 at 50 min. Step 2 then runs the batch and finishes at 100 min. Step 3 runs the batch: the first unit is done at 101 min and the last at 150 min.</p>`,
  R`<p>One at a time: the first unit is done after 3 min, and then one finishes every minute, so the last is done at \(3+49=52\) min.</p>`,
  R`<p>Same machines, same work content, but batching for local efficiency tripled the time for the whole job. Unit 9 puts numbers on this with Little's Law.</p>`]},
 gen(){let a,b;do{a=pick(LEV);b=pick(LEV)}while(a===b);const o=[a[2],b[2]],hi=a[0]<b[0]?0:1;
  return {q:"By Meadows' list, which intervention has more leverage?",opts:o,a:hi,sol:'"'+o[hi]+'" works at #'+Math.min(a[0],b[0])+' ('+(hi===0?a:b)[1].toLowerCase()+'); the other works at #'+Math.max(a[0],b[0])+' ('+(hi===0?b:a)[1].toLowerCase()+'). Lower numbers are stronger.'}},
 explain:{secs:60,q:'A colleague says, "We keep fixing this problem and it keeps coming back." Explain what a leverage point is and why it matters here.',
  points:['A leverage point is a place where a small push moves the whole system.','Most fixes change numbers or buffers, which are weak leverage.','Stronger places are information flows, rules, goals and shared beliefs.','A quick fix can feed a slower loop that brings the problem back.','A concrete example of moving up the ladder.'],
  model:'When a problem keeps coming back, we are usually pushing in a weak place. A leverage point is where a small change shifts the whole system. Most of us reach for numbers: more staff, more stock, a tighter limit. Those help for a while, but the loop that makes the problem is still running. Stronger places are who sees what information, which rules apply, and what the goal really is. For example, showing each team its own errors the same day often does more than adding another check at the end. So before the next fix, I would ask what loop keeps refilling this problem, and which change would alter that loop.'},
 keep:['Most effort goes to numbers and buffers, the weakest leverage. Information flows, rules, goals and paradigms move more.','Improving one part can worsen the whole: local optimization is not system optimization.','Judge a fix over the horizon of its side effects, not over the month it relieves.'],
 gemba:'Take one recurring frustration at home. Write two fixes: one that changes a number (more time, more money, a bigger bin) and one that changes information, a rule or a goal. Which sits higher on the ladder, and which would you actually try first?',
 cards:[['What did Meadows find in the Dutch houses with front-hall electricity meters?','They used about a third less electricity than identical houses with basement meters. A new information flow changed behaviour without any change in price.'],
  ['Name the three bands of Meadows\' leverage points, weakest to strongest.','Physical (numbers, buffers, stock-and-flow structure); feedback (delays, loop strength, information flows); design and intent (rules, self-organization, goals, paradigms).'],
  ['Why is local optimization not system optimization?','Making one part as efficient as possible (for example, keeping one machine busy with big batches) can raise waiting, inventory and lead time for the whole.']]});
})();
