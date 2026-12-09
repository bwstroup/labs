'use strict';
/* Stage 2: electrical engineering deep dive, written as the first half of the electricity-to-computer track.
   Charge, voltage, resistance, real sources, capacitors, magnetism, AC and the grid, semiconductors, the transistor switch, and why computers use two levels.
   The computer engineering unit (comp.js) picks up at the transistor and ends inside a real 6502. */
(function(){
const EE=l=>{l.u='elec';LESSONS.push(l)};
const QE=1.602e-19,NCU=8.5e28;

/* ---------- EE1 ---------- */
EE({id:'ee1',title:'Charge and current: where the electrons go',sum:'What actually moves in a wire, how much of it, and how slowly. The signal is fast; the electrons are not.',gates:['s7'],
 links:[['../code-lab/#/c/h0-switches','Code Lab: Switches, where the electrons go']],
 hook:{q:'You flip a light switch and the lamp comes on at once. How fast does a single electron in the copper wire actually travel?',opts:['Close to the speed of light','About walking pace','Slower than a snail: a fraction of a millimetre per second'],a:2,why:'The wire is already full of free electrons. Closing the switch sets up an electric field along the whole wire at nearly light speed, so every electron starts shuffling at once. Each one only creeps along, around a tenth of a millimetre per second. In an AC house circuit it just jiggles back and forth.'},
 figcap:'A copper wire is a crowd of free electrons. Current is how much charge crosses a cut through the wire each second. By an old convention, current is drawn flowing from + to −, opposite to the way electrons actually move.',
 fig(g){const y=g.H*.48,x0=g.W*.08,x1=g.W*.92,h=g.H*.34;g.rect(x0,y-h/2,x1-x0,h,g.li,g.fg);
  for(let i=0;i<46;i++){const u=(i*0.6180339)%1,v=(i*0.3819)%1;g.dot(x0+8+u*(x1-x0-16),y-h/2+8+v*(h-16),g.ac,3.5)}
  const xc=(x0+x1)/2;g.seg(xc,y-h/2-12,xc,y+h/2+12,g.wa,2.5);g.txt('count the charge crossing here each second',xc,y+h/2+28,g.wa,'center',12);
  g.arrow(x0+30,y-h/2-22,x0+130,y-h/2-22,g.fg,2.5);g.txt('conventional current I',x0+136,y-h/2-18,g.fg,'left',12);
  g.arrow(x1-30,y+h/2+48,x1-130,y+h/2+48,g.ac,2.5);g.txt('electron drift',x1-136,y+h/2+52,g.ac,'right',12)},
 idea:R`<p>Matter is full of electric <b>charge</b>: protons carry +, electrons carry −. Charge is measured in coulombs (C). One electron carries a tiny amount, so a coulomb is a huge crowd of them.</p>
${eq('The charge of one electron',R`e=1.602\times10^{-19}\ \text{C}\qquad 1\ \text{C}\approx6.24\times10^{18}\ \text{electrons}`)}
<p>In a metal, one or two electrons per atom are loose. They wander freely until something pushes them. <b>Current</b> is the rate at which charge crosses a cut through the wire. One ampere is one coulomb per second.</p>
${eq('Current is charge per second',R`I=\frac{Q}{t}\qquad Q=I\,t`)}
<p>How fast do the electrons go? Count the charge in a slice of wire: \(n\) free electrons per cubic metre, cross-section \(A\), drifting at speed \(v\). The charge passing per second is the current.</p>
${eq('Drift speed',R`I=n\,e\,A\,v\qquad v=\frac{I}{n\,e\,A}`)}
<p>Copper has about \(8.5\times10^{28}\) free electrons per cubic metre. That number is so large that even a big current needs only a slow drift. The lamp lights at once because every electron in the loop starts moving together, like water in a full hose.</p>`,
 lab:{anim:true,intro:'A copper wire carrying a steady current. Each dot is a crowd of electrons; their speed on screen is the real drift speed, scaled up 2,000 times.',
  goal:{text:'Set a typical kitchen circuit: 10 A through 2.5 mm² copper. How long does one electron take to travel 1 metre?',ok:p=>Math.abs(p.I-10)<.01&&Math.abs(p.A-2.5)<.01},
  controls:[{k:'I',label:'Current',min:.5,max:20,step:.5,val:1,unit:'A'},{k:'A',label:'Wire cross-section',min:.5,max:10,step:.5,val:1,unit:'mm²'}],
  draw(g,p,S,t){const v=p.I/(NCU*QE*p.A*1e-6),y=g.H*.5,h=clamp(8+p.A*7,14,g.H*.7),x0=12,x1=g.W-12;g.rect(x0,y-h/2,x1-x0,h,g.li,g.fg);
   const sp=v*1000*2000*0.35;for(let i=0;i<40;i++){const u=(i*0.6180339)%1,w=(i*0.3819)%1;let x=x0+((x1-x0)*(1-u)-t*sp)%(x1-x0);if(x<x0)x+=x1-x0;g.dot(x,y-h/2+4+w*(h-8),g.ac,3)}
   g.arrow(x1-40,y-h/2-14,x0+40,y-h/2-14,g.ac,2);g.txt('electrons drift this way',g.W/2,y-h/2-20,g.ac,'center',12);g.txt(p.I+' A',x0+6,y+h/2+18,g.fg,'left',13)},
  read(p){const v=p.I/(NCU*QE*p.A*1e-6);return [['Drift speed',sig(v*1000,3)+' mm/s'],['Electrons per second',(p.I/QE).toExponential(2).replace('e+',' × 10^')],['Time for 1 m',sig(1/v/60,3)+' min']]}},
 worked:{q:'A phone charges at 2.0 A for 1.5 hours. How much charge flowed through the cable, and how many electrons is that?',steps:[
  R`${eq('Charge',R`Q=I\,t=(2.0\ \text{A})(1.5\times3600\ \text{s})=10\,800\ \text{C}`)}<p>Always convert time to seconds first: an ampere is a coulomb per <i>second</i>.</p>`,
  R`${eq('Electrons',R`N=\frac{Q}{e}=\frac{10\,800}{1.602\times10^{-19}}=6.74\times10^{22}`)}<p>The same electrons go round and round. The charger does not fill the phone with electrons; it pushes them through the battery, which stores energy in chemistry.</p>`]},
 gen(){const c=ri(0,1);if(c){const I=pick([.5,1,1.5,2,3,5]),m=pick([10,20,30,45,60,90]);return {q:'A current of '+I+' A flows for '+m+' minutes. How much charge passes, in coulombs?',a:I*m*60,unit:'C',sol:'Q = I t = '+I+' × '+(m*60)+' s.'}}
  const I=pick([1,2,5,10,16]),A=pick([1,1.5,2.5,4,6]);return {q:'Copper (8.5 × 10²⁸ free electrons per m³) carries '+I+' A through a '+A+' mm² wire. What is the drift speed, in mm/s?',a:I/(NCU*QE*A*1e-6)*1000,unit:'mm/s',tol:.03,sol:'v = I / (n e A), with A = '+A+' × 10⁻⁶ m². Multiply by 1000 for mm/s.'}},
 keep:['Current is charge per second: I = Q/t, and 1 A = 1 C/s.','Electrons drift slowly; the push travels fast because the wire is already full.','Conventional current runs + to −, opposite to electron motion. Both describe the same flow.'],
 paper:'Find the label on a phone charger. Write down its output current. Work out how many coulombs it can push in one hour, then how many electrons.'});

/* ---------- EE2 ---------- */
EE({id:'ee2',title:'Voltage: energy per charge',sum:'Why a 9 V battery cannot start a car: voltage is the push on each coulomb, capacity is how many coulombs, and energy is both.',gates:['ee1'],
 hook:{q:'A 9 V battery and a 12 V car battery have similar voltages. Why can only the car battery start an engine?',opts:['12 V is much more than 9 V','The car battery holds far more charge and can deliver far more current','A car battery is AC'],a:1,why:'Voltage is the energy given to each coulomb. Both batteries give each coulomb roughly 10 joules. The car battery can push hundreds of amps and stores about 600 Wh; a 9 V battery stores about 4 Wh and sags badly above a few hundred milliamps.'},
 figcap:'Voltage is like height for water. The battery lifts each coulomb up by V volts (V joules per coulomb). The charge then runs downhill through the circuit, giving up that energy as light or heat.',
 fig(g){const x0=g.W*.1,x1=g.W*.9,yT=g.H*.2,yB=g.H*.8;g.rect(x0,yT,26,yB-yT,g.ac,g.fg);g.txt('battery lifts',x0+34,yT+14,g.ac,'left',12);g.txt('+V',x0+34,yT+32,g.fg,'left',14);
  g.poly([[x0+26,yT],[x1-30,yB-8]],g.wa,4);g.txt('charge runs downhill through the load',(x0+x1)/2+20,(yT+yB)/2-14,g.wa,'center',12);
  for(let i=0;i<6;i++){const f=(i+.5)/6;g.dot(x0+26+f*(x1-56-x0),yT+f*(yB-8-yT)-6,g.fg,4)}g.seg(x0,yB,x1,yB,g.fg,2);g.txt('0 V (ground)',x1,yB+16,g.mu,'right',12)},
 idea:R`<p><b>Voltage</b> is energy per unit charge: one volt is one joule per coulomb. A battery is a charge pump. Chemistry lifts each coulomb from − to +, and the circuit lets it fall back, releasing the energy.</p>
${eq('Energy and power',R`W=Q\,V\qquad P=\frac{W}{t}=V\,I`)}
<p>Voltage is always measured <i>between</i> two points, like height above a floor. In a circuit we pick one point, call it <b>ground</b>, and measure every other point against it.</p>
<p>Battery labels give voltage and <b>capacity</b> in amp-hours (Ah or mAh), which is charge: 1 Ah = 3600 C. Multiply them for energy in watt-hours.</p>
${eq('Battery energy',R`E\ [\text{Wh}]=V\times\text{capacity}\ [\text{Ah}]\qquad 1\ \text{Wh}=3600\ \text{J}`)}
<p>Cells <b>in series</b> add their voltages (each lifts the charge again). Strings <b>in parallel</b> add their capacity (more charge on offer at the same voltage). Every battery pack, from a TV remote to an electric car, is a grid of cells arranged this way.</p>`,
 lab:{intro:'Build a battery pack from lithium cells, each 3.7 V and 3.0 Ah (the common 18650 size). Cells in a column are in series; columns side by side are in parallel.',
  goal:{text:'An e-bike needs at least 36 V and at least 400 Wh. Build it with the fewest cells.',ok:p=>p.s*3.7>=36&&p.s*3.7*3*p.p>=400&&p.s*p.p<=39},
  controls:[{k:'s',label:'Cells in series',min:1,max:14,step:1,val:4},{k:'p',label:'Strings in parallel',min:1,max:6,step:1,val:1}],
  draw(g,p){const cw=Math.min(36,(g.W-40)/p.p/1.4),ch=Math.min(18,(g.H-60)/p.s-2),x0=(g.W-p.p*cw*1.4)/2,y0=24;
   for(let j=0;j<p.p;j++)for(let i=0;i<p.s;i++){const x=x0+j*cw*1.4,y=y0+i*(ch+2);g.rect(x,y,cw,ch,g.ac,g.fg)}
   g.seg(x0-6,y0-6,x0+(p.p-1)*cw*1.4+cw+6,y0-6,g.wa,3);g.seg(x0-6,y0+p.s*(ch+2)+4,x0+(p.p-1)*cw*1.4+cw+6,y0+p.s*(ch+2)+4,g.fg,3);
   g.txt('+',x0-12,y0-2,g.wa,'right',16);g.txt('−',x0-12,y0+p.s*(ch+2)+8,g.fg,'right',16);g.txt(p.s+'s'+p.p+'p · '+p.s*p.p+' cells',g.W/2,g.H-10,g.fg,'center',13)},
  read(p){const V=p.s*3.7,Ah=3*p.p;return [['Pack voltage',V.toFixed(1)+' V'],['Capacity',Ah+' Ah'],['Energy',(V*Ah).toFixed(0)+' Wh']]}},
 worked:{q:'A phone battery is labelled 3.85 V, 4000 mAh. How much energy does it hold? If all of it lifted a 1 kg book, how high would the book go?',steps:[
  R`${eq('Energy',R`E=(3.85\ \text{V})(4.000\ \text{Ah})=15.4\ \text{Wh}=15.4\times3600=55\,440\ \text{J}`)}`,
  R`${eq('Height',R`m\,g\,h=E\quad\Rightarrow\quad h=\frac{55\,440}{(1)(9.81)}=5650\ \text{m}`)}<p>More than five and a half kilometres, from a battery in your pocket. Lithium cells pack a lot of energy, which is also why a damaged one is dangerous.</p>`]},
 gen(){const c=ri(0,2);if(c===0){const V=pick([1.5,3.7,7.4,12,24,48]),Ah=pick([.5,2,3,5,10,20]);return {q:'A battery is rated '+V+' V and '+Ah+' Ah. How much energy does it store, in watt-hours?',a:V*Ah,unit:'Wh',sol:'E = V × Ah = '+V+' × '+Ah+'.'}}
  if(c===1){const V=pick([1.5,5,9,12]),Q=pick([10,50,100,500]);return {q:'A '+V+' V source pushes '+Q+' C of charge through a lamp. How much energy does the lamp receive, in joules?',a:V*Q,unit:'J',sol:'W = Q V = '+Q+' × '+V+'.'}}
  const s=ri(2,13);return {q:'How many volts does a pack of '+s+' lithium cells (3.7 V each) in series give?',a:3.7*s,unit:'V',sol:'Series voltages add: '+s+' × 3.7 V.'}},
 keep:['Voltage is energy per charge: 1 V = 1 J/C. Power is V × I.','Capacity (Ah) is charge; energy (Wh) is voltage × capacity.','Series adds voltage; parallel adds capacity.'],
 paper:'Read the labels on three batteries in your house (remote, phone, car or tool). Work out each one’s energy in Wh and rank them.'});

/* ---------- EE3 ---------- */
const RHO={cu:1.68e-8,ni:1.10e-6};
EE({id:'ee3',title:'Resistance and heat: how a toaster works',sum:'Where resistance comes from, how wire length, thickness and material set it, and why current always makes heat.',gates:['ee2','s7'],
 hook:{q:'You swap a toaster’s heating wire for one twice as long, same metal and thickness. On the same 120 V outlet, the toaster gets…',opts:['Twice as hot','The same','About half the heating power'],a:2,why:'Twice the length means twice the resistance. At a fixed voltage, power is V²/R, so it halves. Longer is not hotter when the voltage is fixed.'},
 figcap:'Resistance grows with length (a longer obstacle course) and shrinks with cross-section (more lanes). The material sets how crowded each lane is with obstacles: its resistivity ρ.',
 fig(g){const y1=g.H*.32,y2=g.H*.72,x0=g.W*.12;g.rect(x0,y1-8,g.W*.36,16,g.wa,g.fg);g.txt('L, A',x0,y1-16,g.fg,'left',12);g.txt('R',x0+g.W*.36+10,y1+5,g.fg,'left',14);
  g.rect(x0,y2-8,g.W*.72,16,g.wa,g.fg);g.txt('2L, same A',x0,y2-16,g.fg,'left',12);g.txt('2R',x0+g.W*.72+10,y2+5,g.fg,'left',14);
  g.rect(g.W*.6,y1-16,g.W*.2,32,g.ac,g.fg);g.txt('L, 2A: R/2',g.W*.6,y1-22,g.fg,'left',12)},
 idea:R`<p>Free electrons pushed along a wire keep bumping into the vibrating atoms of the metal. Each bump hands over some energy, and the metal warms. That opposition to flow is <b>resistance</b>, measured in ohms (Ω).</p>
${eq('Resistance of a wire',R`R=\rho\,\frac{L}{A}`)}
<p>\(\rho\) (rho) is the material’s <b>resistivity</b>: about \(1.68\times10^{-8}\ \Omega\,\text{m}\) for copper and \(1.10\times10^{-6}\ \Omega\,\text{m}\) for nichrome, the nickel-chromium alloy in toasters and hair dryers. Nichrome resists about 65 times more and does not oxidise when red hot.</p>
<p>Every resistor turns electrical energy into heat. Combine Ohm’s law \(V=IR\) with \(P=VI\):</p>
${eq('Joule heating',R`P=I^{2}R=\frac{V^{2}}{R}`)}
<p>Which form to use depends on what is fixed. An outlet fixes the voltage, so lower resistance means more power. A wire in series with a load carries a fixed current, so higher resistance means more loss. That is why heater wires are high-resistance alloys and power cords are thick copper.</p>`,
 lab:{intro:'Design the heating wire for a 120 V toaster. Pick the metal and thickness, then set the length. The wire glows brighter with more power.',
  goal:{text:'Make a 1000 W toaster element (within 25 W) without tripping the 15 A breaker.',ok:p=>{const R=RHO[p.m?'ni':'cu']*p.L/(Math.PI*([.25,.5,1][p.d]*1e-3/2)**2),I=120/R;return Math.abs(120*I-1000)<25&&I<=15}},
  controls:[{k:'m',label:'Metal',opts:['Copper','Nichrome'],val:0},{k:'d',label:'Wire diameter',opts:['0.25 mm','0.5 mm','1.0 mm'],val:1},{k:'L',label:'Length',min:.5,max:5,step:.05,val:1,unit:'m'}],
  draw(g,p){const R=RHO[p.m?'ni':'cu']*p.L/(Math.PI*([.25,.5,1][p.d]*1e-3/2)**2),I=120/R,P=120*I,trip=I>15;
   const turns=Math.round(4+p.L*3),x0=g.W*.1,x1=g.W*.9,y=g.H*.45,amp=g.H*.18;const pts=[];for(let i=0;i<=turns*20;i++){const f=i/(turns*20);pts.push([x0+f*(x1-x0),y+amp*Math.sin(f*turns*2*Math.PI)])}
   const glow=trip?0:clamp(P/1400,0,1);g.c.globalAlpha=.25+.75*glow;g.poly(pts,trip?g.mu:g.wa,2+[.25,.5,1][p.d]*4);g.c.globalAlpha=1;
   g.txt(trip?'Breaker tripped: '+sig(I,3)+' A is over 15 A':sig(P,3)+' W',g.W/2,g.H-18,trip?g.wa:g.fg,'center',15)},
  read(p){const R=RHO[p.m?'ni':'cu']*p.L/(Math.PI*([.25,.5,1][p.d]*1e-3/2)**2),I=120/R;return [['Resistance',sig(R,3)+' Ω'],['Current',I>999?'over 999 A':sig(I,3)+' A'],['Power',I>15?'tripped':sig(120*I,3)+' W']]}},
 worked:{q:'An extension cord is 30 m long with two copper conductors of 1.5 mm² each. It carries 10 A to a heater. How much voltage and power does the cord itself lose?',steps:[
  R`<p>The current goes out on one conductor and back on the other, so the copper path is 60 m.</p>${eq('Cord resistance',R`R=\rho\frac{L}{A}=\frac{(1.68\times10^{-8})(60)}{1.5\times10^{-6}}=0.672\ \Omega`)}`,
  R`${eq('Losses',R`\Delta V=IR=(10)(0.672)=6.72\ \text{V}\qquad P=I^{2}R=(10)^{2}(0.672)=67.2\ \text{W}`)}<p>67 W of heat spread along the cord: warm, not dangerous. Coil the cord tightly on a reel and that heat cannot escape, which is why reels warn you to unwind them.</p>`]},
 gen(){const c=ri(0,1);if(c){const L=pick([1,2,5,10,20,50]),A=pick([.5,1,1.5,2.5]);return {q:'What is the resistance of '+L+' m of copper wire with a '+A+' mm² cross-section? (ρ = 1.68 × 10⁻⁸ Ω·m)',a:1.68e-8*L/(A*1e-6),unit:'Ω',tol:.03,sol:'R = ρL/A with A = '+A+' × 10⁻⁶ m².'}}
  const I=pick([.5,1,2,5,10]),R=pick([2,5,10,22,47,100]);return {q:'A current of '+I+' A flows through a '+R+' Ω resistor. How much power becomes heat, in watts?',a:I*I*R,unit:'W',sol:'P = I²R = '+I+'² × '+R+'.'}},
 keep:['R = ρL/A: longer is more, thicker is less, material sets ρ.','P = I²R = V²/R: use whichever quantity is held fixed.','Current through any resistance makes heat. Heaters want it; cords and chips fight it.'],
 paper:'Find the power rating on a kettle, toaster or hair dryer. With your outlet voltage, work out its current and the resistance of its element.'});

/* ---------- EE4 ---------- */
EE({id:'ee4',title:'Real sources: internal resistance and maximum power',sum:'Why a battery’s voltage sags under load, and the trade-off between getting the most power and wasting the least.',gates:['ee3'],
 hook:{q:'You connect lower and lower resistances across a 9 V battery. The power delivered to the resistor…',opts:['Keeps rising forever','Rises, peaks, then falls','Stays the same'],a:1,why:'Every real battery has some resistance inside it. A tiny load draws a big current, but most of the voltage is then lost inside the battery. Power to the load peaks when the load resistance equals the internal resistance.'},
 figcap:'A real source drawn as an ideal voltage E in series with an internal resistance r. The voltage you can measure at the terminals is E minus the drop inside.',
 fig(g){const x1=g.W*.15,x2=g.W*.75,y1=30,y2=g.H-30,ym=(y1+y2)/2;g.rect(x1-50,y1-14,100+g.W*.04,y2-y1+28,null,g.mu);g.txt('inside the battery',x1-46,y2+10,g.mu,'left',11);
  g.poly([[x1,y1],[x2,y1],[x2,y2],[x1,y2],[x1,y1]],g.fg,2);g.circ(x1,ym+20,14,g.fg,2);g.txt('E',x1,ym+25,g.fg,'center',13);g.rect(x1-8,y1+14,16,34,g.wa,g.fg);g.txt('r',x1+14,y1+36,g.wa,'left',13);
  g.rect(x2-10,ym-26,20,52,g.ac,g.fg);g.txt('R load',x2+16,ym+4,g.ac,'left',13);g.txt('terminal voltage V = E − I r',(x1+x2)/2+10,y1-8,g.fg,'center',12)},
 idea:R`<p>No source is perfect. A battery’s chemistry and connections have an <b>internal resistance</b> \(r\). Model the battery as an ideal voltage \(E\) (its open-circuit voltage) in series with \(r\).</p>
${eq('Current and terminal voltage',R`I=\frac{E}{R+r}\qquad V=E-I\,r`)}
<p>The power that reaches the load is</p>
${eq('Power to the load',R`P=I^{2}R=\frac{E^{2}R}{(R+r)^{2}}`)}
<p>Set the derivative with respect to \(R\) to zero and the peak lands at \(R=r\): the <b>maximum power transfer theorem</b>. At that point half the power heats the battery, so the efficiency is only 50%.</p>
${eq('Efficiency',R`\eta=\frac{R}{R+r}`)}
<p>Engineers choose. Audio amplifiers and radio antennas are matched (\(R=r\)) for the most power. The grid and battery packs are run with \(R\gg r\) for high efficiency. A short circuit (\(R\approx0\)) dumps everything into \(r\), which is how batteries overheat.</p>`,
 lab:{intro:'A 9 V battery with 2 Ω inside drives a load you choose. Teal is power to the load, orange is efficiency (right axis, 0 to 100%).',
  goal:{text:'Find the load that draws the most power from this battery. Note the efficiency there.',ok:p=>Math.abs(p.R-2)<.01},
  controls:[{k:'R',label:'Load resistance',min:.2,max:20,step:.2,val:8,unit:'Ω'}],
  draw(g,p){const E=9,r=2,P=R=>E*E*R/(R+r)**2,Pl=g.plot(0,20,0,11);Pl.axes('load R (Ω)','power (W)');Pl.fn(P,g.ac);Pl.fn(R=>11*R/(R+r),g.wa,2);
   g.seg(Pl.X(p.R),Pl.Y(0),Pl.X(p.R),Pl.Y(11),g.mu,1);g.dot(Pl.X(p.R),Pl.Y(P(p.R)),g.ac,6);g.dot(Pl.X(p.R),Pl.Y(11*p.R/(p.R+r)),g.wa,5);g.txt('efficiency',Pl.X(19.5),Pl.Y(11*19.5/21.5)+16,g.wa,'right',11)},
  read(p){const I=9/(p.R+2);return [['Current',I.toFixed(2)+' A'],['Terminal V',(9-2*I).toFixed(2)+' V'],['Load power',(I*I*p.R).toFixed(2)+' W'],['Efficiency',(100*p.R/(p.R+2)).toFixed(0)+' %']]}},
 worked:{q:'A car battery reads 12.6 V with nothing connected. While cranking the engine it draws 200 A and its terminals read 10.0 V. What is its internal resistance?',steps:[
  R`<p>With no current, the terminals read \(E\) itself, so \(E = 12.6\) V. Under load the inside drop is the difference.</p>${eq('Drop inside',R`I\,r=E-V=12.6-10.0=2.6\ \text{V}`)}`,
  R`${eq('Internal resistance',R`r=\frac{2.6}{200}=0.013\ \Omega`)}<p>Thirteen milliohms. A cold or ageing battery has more, so its voltage sags further and the starter turns slowly.</p>`]},
 gen(){const c=ri(0,1),E=pick([1.5,9,12]),r=pick([.05,.1,.5,1,2]);if(c){const R=pick([1,2,5,10,20]);return {q:'A source with E = '+E+' V and internal resistance '+r+' Ω drives a '+R+' Ω load. What voltage appears across the load?',a:E*R/(R+r),unit:'V',tol:.01,sol:'I = E/(R + r), then V = I R.'}}
  return {q:'A source with E = '+E+' V and internal resistance '+r+' Ω. What is the most power it can deliver to any load, in watts?',a:E*E/(4*r),unit:'W',tol:.02,sol:'Maximum at R = r: P = E²/(4r).'}},
 keep:['A real source is E in series with r; the terminal voltage sags by I r.','Maximum power when the load matches r, at 50% efficiency.','High efficiency needs a load much bigger than r.'],
 paper:'Measure a fresh AA cell with a multimeter, then measure it while it runs a torch. Use the drop and the torch current (or a guess of 0.3 A) to estimate r.'});

/* ---------- EE5 ---------- */
EE({id:'ee5',title:'Capacitors and time: the RC circuit',sum:'Storing charge on two plates, and how a resistor turns that into a clock. Every bit of your computer’s main memory is a tiny capacitor.',gates:['ee4','m7'],
 links:[['../code-lab/#/c/h0-memory','Code Lab: Memory and the clock']],
 hook:{q:'A capacitor charges through a resistor from a 5 V supply. After one “time constant” it has reached about…',opts:['50% of 5 V','63% of 5 V','100% of 5 V'],a:1,why:'Charging slows as the capacitor fills, because the voltage pushing current through the resistor shrinks. The curve is 1 − e^(−t/τ), which is 63.2% at t = τ, 86% at 2τ, and 99% after 5τ.'},
 figcap:'Voltage across a capacitor charging through a resistor. Fast at first, then slower as the gap between supply and capacitor shrinks. The time constant τ = RC sets the pace.',
 fig(g){const P=g.plot(0,5,0,1.1,{l:34});P.axes('time (in units of τ)','fraction of supply',{yt:[0,.5,.632,1],fy:u=>u===.632?'0.63':sig(u,2)});P.fn(t=>1-Math.exp(-t),g.ac);g.seg(P.X(1),P.Y(0),P.X(1),P.Y(.632),g.wa,1.5);g.seg(P.X(0),P.Y(.632),P.X(1),P.Y(.632),g.wa,1.5);g.dot(P.X(1),P.Y(.632),g.wa,5);g.txt('t = τ',P.X(1)+6,P.Y(.1),g.wa,'left',12)},
 idea:R`<p>A <b>capacitor</b> is two conductors separated by an insulator. Push charge onto one plate and an equal charge leaves the other. The voltage between them grows with the charge stored. The ratio is the capacitance, in farads (F); real parts are microfarads (µF) or smaller.</p>
${eq('Capacitance and stored energy',R`C=\frac{Q}{V}\qquad E=\tfrac12\,C\,V^{2}`)}
<p>Charge it through a resistor. At first the empty capacitor has no voltage, so the whole supply pushes current through \(R\). As it fills, the push shrinks. This is the first-order differential equation from the math unit:</p>
${eq('Charging an RC circuit',R`RC\,\frac{dV_C}{dt}=V_s-V_C\quad\Rightarrow\quad V_C=V_s\left(1-e^{-t/\tau}\right),\quad \tau=RC`)}
<p>With R in kilohms and C in microfarads, \(\tau\) comes out in milliseconds. RC circuits set the blink rate of a light, smooth a power supply and filter noise from signals.</p>
<p>They also hold your data. Each bit of <b>DRAM</b>, the main memory in phones and computers, is one transistor and one capacitor a few femtofarads in size. Charged means 1, empty means 0. The charge leaks away in milliseconds, so the memory chip re-reads and rewrites every row about every 64 ms, all day long.</p>`,
 lab:{intro:'A 5 V supply charges a capacitor through a resistor. Make a simple timer: the alarm trips when the capacitor reaches 4 V.',
  goal:{text:'Choose R and C so the capacitor reaches 4.0 V at 1.00 s (within 0.02 s).',ok:p=>Math.abs(p.R*p.C*1e-3*Math.log(5)-1)<.02},
  controls:[{k:'R',label:'Resistance R',min:1,max:100,step:1,val:10,unit:'kΩ'},{k:'C',label:'Capacitance C',min:1,max:100,step:1,val:47,unit:'µF'}],
  draw(g,p){const tau=p.R*p.C*1e-3,P=g.plot(0,3,0,5.5);P.axes('time (s)','capacitor V');g.seg(P.X(0),P.Y(4),P.X(3),P.Y(4),g.wa,1.5);g.txt('alarm at 4 V',P.X(3)-4,P.Y(4)-6,g.wa,'right',11);
   P.fn(t=>5*(1-Math.exp(-t/tau)),g.ac);const t4=tau*Math.log(5);if(t4<=3){g.dot(P.X(t4),P.Y(4),g.wa,6);g.seg(P.X(t4),P.Y(0),P.X(t4),P.Y(4),g.wa,1)}g.seg(P.X(1),P.Y(0),P.X(1),P.Y(5.5),g.mu,1);g.txt('1 s',P.X(1)+4,P.Y(5.2),g.mu,'left',11)},
  read(p){const tau=p.R*p.C*1e-3;return [['τ = RC',sig(tau,3)+' s'],['Time to 4 V',sig(tau*Math.log(5),3)+' s'],['Energy at 5 V',sig(.5*p.C*1e-6*25*1000,3)+' mJ']]}},
 worked:{q:'A 100 µF capacitor charges from 9 V through 10 kΩ. Find the time constant, the voltage after 2 s, and the energy stored when full.',steps:[
  R`${eq('Time constant',R`\tau=RC=(10\,000)(100\times10^{-6})=1.0\ \text{s}`)}`,
  R`${eq('Voltage at 2 s',R`V_C=9\left(1-e^{-2}\right)=9(0.8647)=7.78\ \text{V}`)}`,
  R`${eq('Energy when full',R`E=\tfrac12(100\times10^{-6})(9)^{2}=4.05\times10^{-3}\ \text{J}`)}<p>Four millijoules: small, but released in microseconds it is enough for a camera flash.</p>`]},
 gen(){const c=ri(0,1),R=pick([1,2.2,4.7,10,22,47]),C=pick([10,22,47,100,220]),tau=R*C*1e-3;if(c)return {q:'R = '+R+' kΩ and C = '+C+' µF. What is the time constant, in seconds?',a:tau,unit:'s',sol:'τ = RC; kΩ × µF gives milliseconds, so divide by 1000.'};
  const n=pick([.5,1,2,3]);return {q:'A capacitor charges from 5 V through R = '+R+' kΩ, C = '+C+' µF. What is its voltage after '+sig(n*tau,3)+' s?',a:5*(1-Math.exp(-n)),unit:'V',tol:.02,sol:'That time is '+n+'τ, so V = 5(1 − e^(−'+n+')).'}},
 keep:['C = Q/V; a capacitor stores E = ½CV².','Through a resistor it charges as 1 − e^(−t/RC): 63% at one τ, essentially full by 5τ.','DRAM stores each bit as charge on a tiny leaking capacitor, refreshed every few milliseconds.'],
 paper:'Sketch the charging curve, then the discharging curve (V falls as e^(−t/τ)). Mark τ, 2τ and 5τ on both and write the percentage at each.'});

/* ---------- EE6 ---------- */
EE({id:'ee6',title:'Magnetism, motors and generators',sum:'Current makes magnetism, and changing magnetism makes voltage. Those two facts run every motor, generator and transformer.',gates:['ee5'],
 hook:{q:'You spin an electric motor’s shaft by hand, with its wires connected to a small bulb. What happens?',opts:['Nothing: motors only use electricity','The bulb glows: the motor works as a generator','The motor locks up'],a:1,why:'A motor and a generator are the same machine run in opposite directions. Turning the coil inside the magnet changes the magnetic flux through it, and a changing flux makes a voltage.'},
 figcap:'A coil turning in a magnetic field. The flux through it rises and falls as it turns, so the voltage it makes is a sine wave. One turn of the coil, one cycle of the wave.',
 fig(g){const cx=g.W*.25,cy=g.H*.5,r=g.H*.28;g.rect(cx-r-34,cy-r,20,2*r,g.wa,g.fg);g.rect(cx+r+14,cy-r,20,2*r,g.ac,g.fg);g.txt('N',cx-r-24,cy+5,g.fg,'center',13);g.txt('S',cx+r+24,cy+5,g.fg,'center',13);
  for(let i=-2;i<=2;i++)g.arrow(cx-r-12,cy+i*r*.4,cx+r+12,cy+i*r*.4,g.li,1.5);g.c.save();g.c.translate(cx,cy);g.c.scale(.45,1);g.circ(0,0,r*.9,g.fg,4);g.c.restore();
  const P=g.plot(0,2,-1.2,1.2,{x:g.W*.5,w:g.W*.5,l:20});P.axes('turns','EMF',{yt:[-1,0,1]});P.fn(t=>Math.sin(2*Math.PI*t),g.ac)},
 idea:R`<p>In 1820 Ørsted saw a compass needle twitch beside a wire carrying current: <b>current makes a magnetic field</b>. Wind the wire into a coil and the fields add up into an electromagnet. Put that coil in another magnet’s field and it feels a force. Arrange it to keep turning and you have a <b>motor</b>.</p>
<p>In 1831 Faraday found the reverse: <b>a changing magnetic flux through a coil makes a voltage</b> (an EMF). Flux \(\Phi=BA\cos\theta\) is field strength times the area facing it.</p>
${eq("Faraday's law",R`\mathcal{E}=-N\,\frac{d\Phi}{dt}`)}
<p>Spin a coil of \(N\) turns and area \(A\) at angular speed \(\omega\) in a field \(B\), and the derivative of the cosine gives a sine:</p>
${eq('Generator voltage',R`\mathcal{E}(t)=N\,B\,A\,\omega\,\sin(\omega t)\qquad \omega=2\pi\,\frac{\text{rpm}}{60}`)}
<p>A coil also opposes changes in its <i>own</i> current, because the change alters its own flux. That is an <b>inductor</b>, the magnetic twin of the capacitor: it stores energy \(\tfrac12LI^{2}\) in its field and fights sudden changes of current, the way a capacitor fights sudden changes of voltage.</p>`,
 lab:{anim:true,intro:'A generator: a square coil, 10 cm on a side (0.01 m²), turns in a 0.5 T field. The trace shows the voltage it makes.',
  goal:{text:'Make US-style mains: 60 Hz and 170 V peak (within 3 V).',ok:p=>p.rpm===3600&&Math.abs(p.N*.5*.01*2*Math.PI*p.rpm/60-170)<3},
  controls:[{k:'N',label:'Turns of wire',min:10,max:300,step:10,val:50},{k:'rpm',label:'Speed',min:300,max:4200,step:60,val:1800,unit:'rpm'}],
  draw(g,p,S,t){const w=2*Math.PI*p.rpm/60,Vp=p.N*.5*.01*w,cx=g.W*.16,cy=g.H*.5,r=Math.min(g.H*.3,g.W*.12),ang=t*w/40;
   g.c.save();g.c.translate(cx,cy);g.c.scale(Math.abs(Math.cos(ang))*.9+.1,1);g.rect(-r,-r,2*r,2*r,null,g.ac);g.c.restore();g.txt('coil (slowed 40×)',cx,cy+r+18,g.mu,'center',11);
   const P=g.plot(0,1/30,-300,300,{x:g.W*.32,w:g.W*.68});P.axes('time (s)','volts',{yt:[-300,-170,0,170,300],xt:[0,1/60,1/30],fx:u=>u?sig(u*1000,3)+' ms':'0'});P.fn(s=>Vp*Math.sin(w*s),g.ac)},
  read(p){const w=2*Math.PI*p.rpm/60,Vp=p.N*.5*.01*w;return [['Frequency',sig(p.rpm/60,3)+' Hz'],['Peak voltage',sig(Vp,3)+' V'],['RMS voltage',sig(Vp/Math.SQRT2,3)+' V']]}},
 worked:{q:'A coil of 200 turns, area 20 cm², spins at 1500 rpm in a 0.20 T field. What peak voltage does it make, and at what frequency?',steps:[
  R`${eq('Angular speed',R`\omega=2\pi\,\frac{1500}{60}=157.1\ \text{rad/s}\qquad f=\frac{1500}{60}=25\ \text{Hz}`)}`,
  R`${eq('Peak EMF',R`\mathcal{E}_0=N B A\omega=(200)(0.20)(0.0020)(157.1)=12.6\ \text{V}`)}<p>Remember 20 cm² is 0.0020 m². Doubling any one of N, B, A or speed doubles the voltage.</p>`]},
 gen(){const N=pick([50,100,200,500]),B=pick([.1,.2,.5,1]),A=pick([.001,.002,.005,.01]),rpm=pick([600,1200,1500,1800,3000,3600]);return {q:'A generator coil has '+N+' turns and area '+A+' m², spinning at '+rpm+' rpm in a '+B+' T field. What is its peak voltage?',a:N*B*A*2*Math.PI*rpm/60,unit:'V',tol:.02,sol:'E₀ = N B A ω with ω = 2π × '+rpm+'/60.'}},
 keep:['Current makes magnetic fields; a changing flux makes voltage (Faraday).','A spinning coil gives a sine wave of peak N B A ω.','An inductor stores ½LI² and resists changes in current.'],
 paper:'Look at the nameplate of a fan or drill motor. Write down its voltage, current and speed, and work out its input power and how many turns it makes per second.'});

/* ---------- EE7 ---------- */
EE({id:'ee7',title:'AC and the grid: transformers and high voltage',sum:'Why the power that reaches your house travels at hundreds of thousands of volts, and the transformer that makes that possible.',gates:['ee6'],
 hook:{q:'A power station sends the same power down the same line, once at 10 kV and once at 100 kV. The power lost heating the line at 100 kV is…',opts:['The same','One tenth','One hundredth'],a:2,why:'Ten times the voltage means one tenth of the current for the same power. Line loss is I²R, so it drops by a factor of 100.'},
 figcap:'A transformer: two coils on one iron core. AC in the primary makes a changing flux that passes through the secondary. The voltage ratio equals the turns ratio.',
 fig(g){const cx=g.W*.5,cy=g.H*.5,w=g.W*.3,h=g.H*.6;g.rect(cx-w/2,cy-h/2,w,h,g.li,g.fg);g.rect(cx-w/2+22,cy-h/2+22,w-44,h-44,g.sf,g.fg);
  for(let i=0;i<8;i++){const y=cy-h/2+26+i*(h-52)/7;g.seg(cx-w/2-10,y,cx-w/2+22+10,y,g.ac,3)}for(let i=0;i<3;i++){const y=cy-h/4+i*h/4;g.seg(cx+w/2-32,y,cx+w/2+10,y,g.wa,3)}
  g.txt('primary Np',cx-w/2-16,cy+4,g.ac,'right',13);g.txt('secondary Ns',cx+w/2+16,cy+4,g.wa,'left',13);g.txt('Vs / Vp = Ns / Np',cx,cy+h/2+18,g.fg,'center',13)},
 idea:R`<p>A generator makes <b>alternating current</b>: the voltage swings as a sine wave, 60 times a second in North America and 50 in most other places. The number on the wall, 120 V or 230 V, is the <b>RMS</b> value, the steady voltage that would heat a resistor equally.</p>
${eq('Peak and RMS for a sine wave',R`V_\text{rms}=\frac{V_\text{peak}}{\sqrt2}\qquad 120\ \text{V rms}\approx170\ \text{V peak}`)}
<p>AC won the 1880s “war of the currents” because of the <b>transformer</b>, which only works with changing current. The same changing flux passes through both coils, so each turn gets the same voltage. With no losses, power in equals power out.</p>
${eq('Ideal transformer',R`\frac{V_s}{V_p}=\frac{N_s}{N_p}\qquad V_p I_p=V_s I_s`)}
<p>Now the grid. To deliver power \(P\) at voltage \(V\), the line carries \(I=P/V\). The line’s resistance burns \(I^{2}R\):</p>
${eq('Line loss as a fraction of power sent',R`\frac{P_\text{loss}}{P}=\frac{I^{2}R}{P}=\frac{P\,R}{V^{2}}`)}
<p>Raise the voltage and loss falls with its square. So stations step up to 115 to 765 kV for long lines, substations step down to around 7 to 35 kV for streets, and a pole or pad transformer steps down to your outlet. High-voltage DC is used too for very long lines now that electronics can convert it efficiently.</p>`,
 lab:{intro:'A station sends 10 MW over a line with 5 Ω of total resistance. Choose the transmission voltage.',
  goal:{text:'Keep the line loss under 1% using the lowest voltage you can (towers and insulators get costlier as voltage rises).',ok:p=>p.V===71},
  controls:[{k:'V',label:'Line voltage',min:5,max:500,step:1,val:20,unit:'kV'}],
  draw(g,p){const f=V=>100*1e7*5/(V*1e3)**2,P=g.plot(0,200,0,10);P.axes('line voltage (kV)','loss (%)');g.seg(P.X(0),P.Y(1),P.X(200),P.Y(1),g.wa,1.5);g.txt('1%',P.X(200)-4,P.Y(1)-6,g.wa,'right',11);P.fn(f,g.ac,2.5,22.4,200);
   const x=Math.min(p.V,200);g.dot(P.X(x),P.Y(Math.min(f(p.V),10)),f(p.V)<1?g.gd:g.wa,6);if(p.V>200)g.txt('→ '+p.V+' kV',P.X(196),P.Y(1.8),g.fg,'right',12)},
  read(p){const I=1e7/(p.V*1e3);return [['Line current',sig(I,3)+' A'],['Power lost',sig(I*I*5/1e3,3)+' kW'],['Loss',sig(100*I*I*5/1e7,3)+' %']]}},
 worked:{q:'A pole transformer steps 7200 V down to 240 V. Its secondary has 120 turns. How many turns are on the primary, and what primary current feeds a 24 kW load?',steps:[
  R`${eq('Turns',R`\frac{N_p}{N_s}=\frac{7200}{240}=30\quad\Rightarrow\quad N_p=30\times120=3600`)}`,
  R`${eq('Currents',R`I_s=\frac{24\,000}{240}=100\ \text{A}\qquad I_p=\frac{24\,000}{7200}=3.33\ \text{A}`)}<p>The thin high-voltage wire up the pole carries one thirtieth of the current in your service cable.</p>`]},
 gen(){const c=ri(0,2);if(c===0){const v=pick([120,230,240,100]);return {q:'Mains is '+v+' V RMS. What is its peak voltage?',a:v*Math.SQRT2,unit:'V',tol:.01,sol:'V_peak = √2 × V_rms.'}}
  if(c===1){const Vp=pick([7200,12000,4800]),Vs=pick([120,240,480]),Ns=pick([50,100,200]);return {q:'A transformer steps '+Vp+' V to '+Vs+' V. Its secondary has '+Ns+' turns. How many turns does the primary have?',a:Ns*Vp/Vs,unit:'turns',sol:'N_p = N_s × V_p / V_s.'}}
  const P=pick([5,10,50,100]),R=pick([2,5,10]),V=pick([69,115,230,345]);return {q:P+' MW is sent over a line of '+R+' Ω at '+V+' kV. What percentage of the power is lost in the line?',a:100*P*1e6*R/(V*1e3)**2,unit:'%',tol:.02,sol:'Loss fraction = P R / V².'}},
 keep:['Wall voltage is RMS; the peak is √2 times higher.','A transformer trades voltage for current by its turns ratio; power is conserved.','Line loss is P R / V²: double the voltage, a quarter of the loss.'],
 paper:'Walk your street and find the transformer that feeds your house (a can on a pole or a green box). Sketch the path from it to your meter and label the voltage at each stage.'});

/* ---------- EE8 ---------- */
const LED=[{n:'Red',vf:2.0},{n:'Blue',vf:3.0}],NVT=.0517;
function ledI(R,vf){const Is=.02*Math.exp(-vf/NVT);let lo=0,hi=5;for(let i=0;i<60;i++){const v=(lo+hi)/2,d=Is*(Math.exp(v/NVT)-1),r=(5-v)/R;if(d>r)hi=v;else lo=v}const v=(lo+hi)/2;return {v,i:(5-v)/R}}
EE({id:'ee8',title:'Semiconductors and the diode',sum:'How adding a pinch of impurity to silicon makes a one-way valve for current, and how to run an LED without burning it out.',gates:['ee7'],
 hook:{q:'Pure silicon is a poor conductor. Replace one atom in a million with phosphorus and its conductivity…',opts:['Barely changes','Rises by a factor of around ten thousand or more','Drops to zero'],a:1,why:'Each phosphorus atom brings one spare electron that is free to move. Pure silicon at room temperature has only about one free electron per trillion atoms, so one in a million is a huge increase. This deliberate impurity is called doping.'},
 figcap:'A p-n junction. Holes (p side) and electrons (n side) meet and cancel near the boundary, leaving a depletion zone with no free carriers. Forward voltage squeezes it shut; reverse voltage widens it.',
 fig(g){const x0=g.W*.1,x1=g.W*.9,xm=g.W*.5,y=g.H*.5,h=g.H*.5,dz=g.W*.08;g.rect(x0,y-h/2,xm-x0,h,g.li,g.fg);g.rect(xm,y-h/2,x1-xm,h,g.li,g.fg);g.rect(xm-dz,y-h/2,2*dz,h,g.sf,null);
  for(let i=0;i<18;i++){const u=(i*.618)%1,v=(i*.382)%1;g.circ(x0+10+u*(xm-dz-x0-20),y-h/2+10+v*(h-20),4,g.wa,2);g.dot(xm+dz+10+u*(x1-xm-dz-20),y-h/2+10+v*(h-20),g.ac,4)}
  g.txt('p: holes',x0+4,y-h/2-8,g.wa,'left',12);g.txt('n: free electrons',x1-4,y-h/2-8,g.ac,'right',12);g.txt('depletion zone',xm,y+h/2+16,g.fg,'center',12)},
 idea:R`<p>Silicon has four outer electrons, all locked into bonds with its neighbours, so almost none are free to carry current. It is a <b>semiconductor</b>: between a metal and an insulator, and tunable.</p>
<ul><li><b>n-type</b>: add a little phosphorus (five outer electrons). The fifth has no bond to join and roams free. Negative carriers.</li><li><b>p-type</b>: add a little boron (three outer electrons). One bond is left a gap, a <b>hole</b>, that neighbouring electrons hop into. The hole moves like a positive carrier.</li></ul>
<p>Put p and n side by side and you get a <b>p-n junction</b>, a <b>diode</b>. Near the boundary, electrons fill holes and leave a thin zone with no free carriers. Push forward (+ on p) with more than about 0.6 V for silicon and the zone collapses; current flows. Push backward and the zone widens; almost nothing flows. A one-way valve.</p>
${eq('Diode equation (Shockley)',R`I=I_S\left(e^{V/nV_T}-1\right),\qquad V_T=\frac{kT}{q}\approx25.9\ \text{mV at room temperature}`)}
<p>The exponential means the current shoots up over a few tenths of a volt, so in practice a conducting diode holds a nearly fixed voltage \(V_f\). In a <b>light-emitting diode</b>, each electron that drops into a hole gives out a photon. Bigger energy gaps give bluer light and a higher \(V_f\): about 2 V for red, 3 V for blue and white.</p>
${eq('Sizing an LED resistor',R`R=\frac{V_s-V_f}{I}`)}
<p>The same doping trick, arranged as n-p-n or with a gate over a channel, gives the transistor in the next lesson.</p>`,
 lab:{intro:'A 5 V supply drives an LED through a resistor. The curve is the LED’s current against its voltage; the straight line is what the resistor allows. The circuit settles where they cross.',
  goal:{text:'Run the blue LED at 20 mA (within 1 mA), its rated current.',ok:p=>p.c===1&&Math.abs(ledI(p.R,3).i-.02)<.001},
  controls:[{k:'c',label:'LED colour',opts:['Red (about 2 V)','Blue (about 3 V)'],val:0},{k:'R',label:'Series resistor',min:20,max:1000,step:10,val:330,unit:'Ω'}],
  draw(g,p){const L=LED[p.c],Is=.02*Math.exp(-L.vf/NVT),o=ledI(p.R,L.vf),P=g.plot(0,5,0,40);P.axes('LED voltage (V)','current (mA)');
   P.fn(v=>1000*Is*(Math.exp(v/NVT)-1),g.ac,2.5,0,L.vf+.3);P.fn(v=>1000*(5-v)/p.R,g.wa,2);g.dot(P.X(o.v),P.Y(1000*o.i),g.fg,6);
   g.seg(P.X(0),P.Y(30),P.X(5),P.Y(30),g.li,1);g.txt('30 mA: burns out',P.X(5)-4,P.Y(30)-6,g.mu,'right',11);g.txt('resistor line',P.X(4.6),P.Y(1000*(5-4.6)/p.R)-8,g.wa,'right',11)},
  read(p){const o=ledI(p.R,LED[p.c].vf);return [['LED current',sig(1000*o.i,3)+' mA'],['LED voltage',o.v.toFixed(2)+' V'],['Status',o.i>.03?'burns out':o.i<.002?'barely lit':'lit']]}},
 worked:{q:'A red LED (Vf = 2.1 V) should run at 15 mA from a 9 V battery. What resistor do you need, and what current do you get with the nearest standard value, 470 Ω?',steps:[
  R`${eq('Exact resistor',R`R=\frac{9-2.1}{0.015}=\frac{6.9}{0.015}=460\ \Omega`)}`,
  R`${eq('With 470 Ω',R`I=\frac{6.9}{470}=0.0147\ \text{A}=14.7\ \text{mA}`)}<p>Always round the resistor <i>up</i>: a little dimmer is fine; a little over the rating shortens the LED’s life.</p>`]},
 gen(){const Vs=pick([3.3,5,9,12]),c=pick([{n:'red',v:2},{n:'green',v:2.2},{n:'blue',v:3}]),I=pick([5,10,15,20]);if(Vs<=c.v+.2)return this.gen();return {q:'A '+c.n+' LED with Vf = '+c.v+' V must run at '+I+' mA from '+Vs+' V. What series resistance is needed, in ohms?',a:(Vs-c.v)/(I/1000),unit:'Ω',tol:.02,sol:'R = (Vs − Vf)/I = '+sig(Vs-c.v,3)+' / '+(I/1000)+'.'}},
 keep:['Doping makes n-type (free electrons) and p-type (holes) silicon.','A p-n junction conducts one way, past about 0.6 V for silicon.','An LED needs a series resistor: R = (Vs − Vf)/I.'],
 paper:'Draw the silicon bond grid (each atom with four bonds). Replace one atom with phosphorus and one with boron, and mark the spare electron and the hole.'});

/* ---------- EE9 ---------- */
const MK=10,MVT=1,RL=1;
const idMos=(vgs,vds)=>{const ov=vgs-MVT;if(ov<=0)return 0;return vds<ov?MK*(ov*vds-vds*vds/2):MK/2*ov*ov};
function vOut(vin){let lo=0,hi=5;for(let i=0;i<60;i++){const v=(lo+hi)/2;if(idMos(vin,v)>(5-v)/RL)hi=v;else lo=v}return (lo+hi)/2}
EE({id:'ee9',title:'The transistor: a switch with no moving parts',sum:'A voltage on the gate opens or closes a channel in the silicon. Add one resistor and you have built a NOT gate, the first piece of a computer.',gates:['ee8'],
 links:[['../code-lab/#/c/h0-switches','Code Lab: Switches, where the electrons go'],['../code-lab/#/c/h0-gates','Code Lab: Logic gates']],
 hook:{q:'A relay is a switch flipped by an electromagnet; early computers used thousands. What did the transistor change most?',opts:['It made switches cheaper to paint','It switches with no moving parts: billions of times faster, smaller and longer-lived','It made switches able to carry more power'],a:1,why:'A relay’s metal contact takes milliseconds to move and wears out. A transistor switches by moving charge in silicon, in picoseconds today, and never wears out. That, and the ability to print billions on one chip, is the whole story of modern computing.'},
 figcap:'An n-channel MOSFET in cross-section. The gate sits on a thin glass layer over p-type silicon. Enough positive gate voltage pulls electrons up into a thin channel joining source and drain: the switch closes.',
 fig(g){const x0=g.W*.1,x1=g.W*.9,yS=g.H*.45,yB=g.H*.88;g.rect(x0,yS,x1-x0,yB-yS,g.li,g.fg);g.txt('p-type silicon',x0+8,yB-8,g.mu,'left',12);
  const w=(x1-x0)*.22;g.rect(x0+20,yS,w,(yB-yS)*.4,g.ac,g.fg);g.rect(x1-20-w,yS,w,(yB-yS)*.4,g.ac,g.fg);g.txt('n source',x0+20+w/2,yS+22,g.fg,'center',12);g.txt('n drain',x1-20-w/2,yS+22,g.fg,'center',12);
  g.rect(x0+20+w,yS-8,(x1-x0)-40-2*w,8,g.sf,g.fg);g.rect(x0+20+w,yS-34,(x1-x0)-40-2*w,24,g.wa,g.fg);g.txt('gate',g.W/2,yS-17,g.fg,'center',12);g.txt('oxide',x1-20-w-4,yS-12,g.mu,'right',10);
  g.c.globalAlpha=.6;g.rect(x0+20+w,yS,(x1-x0)-40-2*w,6,g.ac);g.c.globalAlpha=1;g.txt('channel forms here',g.W/2,yS+20,g.ac,'center',11)},
 idea:R`<p>The <b>MOSFET</b> (metal-oxide-semiconductor field-effect transistor) is the switch in every modern chip. It has three terminals: <b>source</b>, <b>drain</b> and <b>gate</b>. The gate is insulated by a thin layer of glass, so no current flows into it; its voltage only <i>attracts</i> charge.</p>
<p>In an n-channel MOSFET, a gate voltage above the <b>threshold</b> \(V_{th}\) pulls enough electrons under the gate to form a channel between source and drain. Below threshold: off. Well above: on, like a small resistor. A simple model of the drain current:</p>
${eq('Square-law MOSFET model',R`I_D=\begin{cases}0 & V_{GS}<V_{th}\\ \frac{k}{2}(V_{GS}-V_{th})^{2} & \text{saturation}\\ k\left[(V_{GS}-V_{th})V_{DS}-\tfrac12V_{DS}^{2}\right] & \text{fully on (triode)}\end{cases}`)}
<p>Now wire a resistor from 5 V to the drain and take the output there. Input low: the transistor is off, no current flows, the output sits at 5 V. Input high: the transistor conducts and pulls the output close to 0 V. <b>High in, low out. That is a NOT gate</b>, the inverter.</p>
${eq('Output of the resistor-load inverter',R`V_\text{out}=5-I_D\,R_L`)}
<p>The 6502 used exactly this design: n-channel transistors with a resistor-like load, called NMOS. Modern chips replace the resistor with a second, opposite transistor (CMOS) so no current flows when idle. That is the first lesson of the computer engineering unit.</p>`,
 lab:{intro:'An n-channel MOSFET (threshold 1 V) with a 1 kΩ load resistor from 5 V. Slide the input voltage. Teal is the transfer curve, output against input; the dot is where you are.',
  goal:{text:'Find an input that gives a solid logic 1 at the output (above 4.5 V) and one that gives a solid 0 (below 0.5 V).',ok:(p,S)=>{const v=vOut(p.vin);if(v>4.5)S.hi=1;if(v<.5)S.lo=1;return !!(S.hi&&S.lo)}},
  controls:[{k:'vin',label:'Input (gate) voltage',min:0,max:5,step:.05,val:.5,unit:'V'}],
  draw(g,p){const P=g.plot(0,5,0,5.4);P.axes('input V','output V');g.c.globalAlpha=.25;g.rect(P.X(0),P.Y(5.4),P.X(5)-P.X(0),P.Y(4.5)-P.Y(5.4),g.gd);g.rect(P.X(0),P.Y(.5),P.X(5)-P.X(0),P.Y(0)-P.Y(.5),g.gd);g.c.globalAlpha=1;
   g.txt('solid 1',P.X(5)-4,P.Y(4.6)+12,g.mu,'right',11);g.txt('solid 0',P.X(5)-4,P.Y(.5)-4,g.mu,'right',11);P.fn(vOut,g.ac);const v=vOut(p.vin);g.dot(P.X(p.vin),P.Y(v),g.wa,7)},
  read(p){const v=vOut(p.vin);return [['Output',v.toFixed(2)+' V'],['Current',sig((5-v)/RL,3)+' mA'],['Logic out',v>4.5?'1':v<.5?'0':'undefined']]}},
 worked:{q:'For the lab’s transistor (k = 10 mA/V², threshold 1 V, 1 kΩ load, 5 V supply), find the output when the input is 1.5 V.',steps:[
  R`<p>Guess saturation first (output still high) and check afterwards.</p>${eq('Drain current',R`I_D=\frac{10}{2}(1.5-1)^{2}=5(0.25)=1.25\ \text{mA}`)}`,
  R`${eq('Output',R`V_\text{out}=5-(1.25\ \text{mA})(1\ \text{k}\Omega)=3.75\ \text{V}`)}<p>Check: saturation needs \(V_{DS}>V_{GS}-V_{th}\), and 3.75 > 0.5. The guess holds. An input of 1.5 V gives 3.75 V out: neither a clean 1 nor a clean 0. Digital logic avoids this middle zone by design.</p>`]},
 gen(){const vin=pick([1.1,1.2,1.3,1.4,1.5,1.6]);return {q:'Same inverter as the lab (k = 10 mA/V², Vth = 1 V, 1 kΩ load, 5 V). The input is '+vin+' V and the transistor is in saturation. What is the output voltage?',a:5-5*(vin-1)**2,unit:'V',tol:.01,sol:'I_D = 5 × ('+vin+' − 1)² mA, then V_out = 5 − I_D × 1 kΩ.'}},
 keep:['A MOSFET is a voltage-controlled switch: gate above threshold, channel on.','Transistor plus pull-up resistor = NOT gate (the NMOS inverter, as in the 6502).','Logic keeps inputs at the ends of the transfer curve, away from the undefined middle.'],
 paper:'Draw the inverter: 5 V, resistor, output node, transistor, ground. Mark the current path when the input is 1 and when it is 0, and write the output beside each.'});

/* ---------- EE10 ---------- */
const errRate=(L,s)=>2*(1-1/L)*Qtail(5/(L-1)/(2*s));
EE({id:'ee10',title:'Why two levels: noise and the digital idea',sum:'Every wire is noisy. Using only two voltages, far apart, lets a computer copy a number a trillion times without a single slip.',gates:['ee9','m10'],
 links:[['../code-lab/#/c/h0-bits','Code Lab: Bits and binary']],
 hook:{q:'You could send more information per wire by using 10 voltage levels instead of 2 (decimal instead of binary). Why do almost all computers use 2?',opts:['Binary was invented first','With only two levels far apart, noise almost never flips a value','Ten levels need ten wires'],a:1,why:'More levels squeeze them closer together, so a little noise is enough to read one level as its neighbour. Two levels, all the way at each end, leave the widest safety margin. Some fast links now use 4 levels, but only where the extra speed is worth the extra care.'},
 figcap:'The same 0 to 5 V wire used with 2 levels and with 4. Noise blurs each level into a band. With 4 levels the bands sit closer together, so it takes less noise to cross a decision line.',
 fig(g){const draw=(x,w,L)=>{for(let i=0;i<L;i++){const y=g.H-30-(g.H-60)*i/(L-1);g.c.globalAlpha=.3;g.rect(x,y-10,w,20,g.ac);g.c.globalAlpha=1;g.seg(x,y,x+w,y,g.ac,2)}for(let i=0;i<L-1;i++){const y=g.H-30-(g.H-60)*(i+.5)/(L-1);g.seg(x,y,x+w,y,g.wa,1.5)}g.txt(L+' levels',x+w/2,16,g.fg,'center',13)};
  draw(g.W*.08,g.W*.36,2);draw(g.W*.56,g.W*.36,4)},
 idea:R`<p>An <b>analog</b> signal uses every voltage on a wire to mean something: 2.37 V means 2.37 of something. Any noise, from heat, from neighbouring wires, from the power supply, changes the value, and copies of copies get worse.</p>
<p>A <b>digital</b> signal only cares which side of a line the voltage is on. Pick \(L\) levels spread over the supply range. Their spacing is \(d=V_\text{range}/(L-1)\). A receiver reads the nearest level, so an error needs noise of more than \(d/2\).</p>
${eq('Bits per symbol and level spacing',R`b=\log_2 L\qquad d=\frac{V_\text{range}}{L-1}`)}
<p>Electrical noise is roughly a bell curve with spread \(\sigma\). The chance it exceeds \(d/2\) falls off extremely fast as the margin grows:</p>
${eq('Symbol error rate (L levels, Gaussian noise)',R`P_e\approx2\left(1-\tfrac1L\right)Q\!\left(\frac{d}{2\sigma}\right)`)}
<p>With two levels the margin is half the whole supply, and errors become vanishingly rare. Each gate also <b>restores</b> the signal: its steep transfer curve (last lesson) pushes a slightly-off input back to a clean 0 or 1, so noise never accumulates. That is why a computer can copy a number billions of times and get it exactly right, and why the next unit can treat wires as pure 1s and 0s.</p>`,
 lab:{intro:'Send symbols over a 0 to 5 V wire with noise. Each dot is one received sample; orange lines are the receiver’s decision lines.',
  goal:{text:'At 0.20 V of noise, use the most levels you can while keeping errors below 1 in 1,000.',ok:p=>Math.abs(p.s-.2)<.001&&p.L===1},
  controls:[{k:'L',label:'Levels',opts:['2','4','8','16'],val:2},{k:'s',label:'Noise σ',min:.02,max:1,step:.02,val:.1,unit:'V'}],
  draw(g,p){const L=[2,4,8,16][p.L],y=v=>g.H-24-(g.H-48)*v/5;for(let i=0;i<L;i++){const v=5*i/(L-1);g.seg(10,y(v),g.W-10,y(v),g.ac,1.5)}for(let i=0;i<L-1;i++){const v=5*(i+.5)/(L-1);g.seg(10,y(v),g.W-10,y(v),g.wa,1)}
   let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};const gauss=()=>Math.sqrt(-2*Math.log(rnd()+1e-12))*Math.cos(2*Math.PI*rnd());
   for(let k=0;k<160;k++){const lv=Math.floor(rnd()*L),v=5*lv/(L-1)+p.s*gauss(),got=clamp(Math.round(v/5*(L-1)),0,L-1);g.dot(14+(g.W-28)*k/160,clamp(y(v),4,g.H-4),got===lv?g.fg:g.wa,got===lv?2.5:4.5)}},
  read(p){const L=[2,4,8,16][p.L],e=errRate(L,p.s);return [['Bits per symbol',Math.log2(L)],['Level spacing',sig(5/(L-1),3)+' V'],['Error rate',e<1e-12?'below 1 in a trillion':e<1e-3?sig(e,2):sig(100*e,3)+' %']]}},
 worked:{q:'A chip promises its outputs are at least 4.4 V for a 1 and at most 0.4 V for a 0. Its inputs read anything above 3.5 V as 1 and anything below 1.5 V as 0. How much noise can a wire between two such chips add before a bit can flip?',steps:[
  R`<p>The <b>noise margin</b> is the gap between the worst output and the input threshold, on each side.</p>${eq('High side',R`NM_H=V_{OH}-V_{IH}=4.4-3.5=0.9\ \text{V}`)}`,
  R`${eq('Low side',R`NM_L=V_{IL}-V_{OL}=1.5-0.4=1.1\ \text{V}`)}<p>The smaller one, 0.9 V, is the guarantee. Any noise below it can never flip a bit, whatever happens.</p>`]},
 gen(){const c=ri(0,1);if(c){const L=pick([2,4,8,16,32,256]);return {q:'How many bits does one symbol carry if the wire uses '+L+' levels?',a:Math.log2(L),unit:'bits',abs:0,sol:'b = log₂ '+L+'.'}}
  const V=pick([1.2,3.3,5]),L=pick([2,4,8]);return {q:'A '+V+' V range is split into '+L+' evenly spaced levels. How far apart are neighbouring levels, in volts?',a:V/(L-1),unit:'V',tol:.01,sol:'d = '+V+' / ('+L+' − 1).'}},
 keep:['Digital means reading only which side of a line the voltage is on.','Fewer levels, wider margins: errors fall off extremely fast with margin.','Each gate restores clean levels, so noise does not pile up.'],
 paper:'Whisper a 6-digit number down a line of people, then do it with only “yes” and “no” per digit in binary. Which survives? Write down why in one sentence.'});
})();
