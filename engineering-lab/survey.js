'use strict';
/* Unit 2: survey of engineering. Shared principles first (S1-S5), then a primer on each big discipline (S6-S10), then design and risk (S11). */
(function(){
const S_=l=>{l.u='survey';LESSONS.push(l)};
const pdf=(x,m,s)=>Math.exp(-.5*((x-m)/s)**2)/(s*Math.sqrt(2*Math.PI));

/* ---------- S1 ---------- */
const SORT=[['Size the pump and piping that circulate coolant through an engine','Mechanical'],['Scale a reaction from a lab flask to a 2,000 L reactor','Chemical'],['Design the foundation for a ten-storey building on clay','Civil'],['Design the circuit that charges a phone battery safely','Electrical'],['Design the instruction pipeline of a processor','Computer'],['Lay out a packaging line to cut changeover time','Industrial'],['Choose the number of trays in a distillation column','Chemical'],['Time the traffic signals along a busy corridor','Civil'],['Design the gearbox of a wind turbine','Mechanical'],['Design the antenna and filters of a radio','Electrical'],['Write the firmware for a pump controller','Computer'],['Set stock levels and staffing for a warehouse','Industrial']];
const DISC=['Civil','Mechanical','Electrical','Chemical','Computer','Industrial'];
S_({id:'s1',title:'The family of engineering disciplines',sum:'What engineers actually do, the big four branches, and how the newer ones grew out of them.',
 hook:{q:'Where does the "civil" in civil engineering come from?',opts:['It deals with cities','It meant "not military"','It was named after a person'],a:1,why:'Until the 1700s nearly all engineers built fortifications and siege works. "Civil" engineer was coined for those who built roads, bridges, canals and harbours for the public instead.'},
 idea:R`<p>Science asks how nature works. Engineering uses those answers to make something that does a job, within limits of cost, time, safety and materials. Every engineering problem is a design problem with constraints and trade-offs, and there is rarely one right answer.</p>
<p><b>The big four</b> split by the kind of thing being moved or transformed:</p>
<ul><li><b>Civil</b>: structures and earth. Bridges, buildings, roads, dams, water supply. Core science: statics and soil and fluid mechanics.</li>
<li><b>Mechanical</b>: forces, motion and heat. Engines, machines, robots, HVAC. Core science: mechanics and thermodynamics.</li>
<li><b>Electrical</b>: charge, fields and signals. Power grids, electronics, communications. Core science: electromagnetism.</li>
<li><b>Chemical</b>: changing what matter is, at scale. Fuels, polymers, pharmaceuticals, food. Core science: chemistry joined to transport and thermodynamics.</li></ul>
<p><b>Branches that grew from them</b>: computer (from electrical), aerospace (from mechanical), materials (from metallurgy and chemistry), industrial and systems (how people, machines and flows work together), biomedical, environmental, petroleum and nuclear.</p>
<p>All of them share one toolkit, which is what this unit teaches: careful measurement, conservation balances, energy accounting, feedback, and managing risk.</p>`,
 lab:{intro:'Twelve real engineering jobs. Send each to the discipline that would normally lead it.',goal:{text:''},
  custom(root,done){let i=0,right=0;const order=SORT.slice().sort(()=>Math.random()-.5);
   const show=()=>{if(i>=order.length){root.innerHTML='<div class="fb"><b class="ok">'+right+' of 12</b> led by the discipline you picked. Real projects need several at once: the reactor scale-up also needs mechanical (vessel and agitator), electrical (drives, instruments) and civil (the building).</div>';done();return}
    root.innerHTML='<span class="ey">Job '+(i+1)+' of 12</span><div class="sortcard">'+order[i][0]+'</div><div class="grid2">'+DISC.map(d=>'<button class="opt" data-d="'+d+'">'+d+'</button>').join('')+'</div><div id="sfb"></div>';
    root.querySelector('.grid2').onclick=e=>{const b=e.target.closest('.opt');if(!b)return;const ok=b.dataset.d===order[i][1];if(ok)right++;root.querySelectorAll('.opt').forEach(o=>{o.disabled=true;if(o.dataset.d===order[i][1])o.classList.add('right');else if(o===b)o.classList.add('wrong')});
     root.querySelector('#sfb').innerHTML='<button class="btn accent" style="margin-top:12px" id="snx">'+(i<11?'Next job':'See score')+'</button>';root.querySelector('#snx').onclick=()=>{i++;show()}}};show()}},
 worked:{q:'A company wants to make a new tablet product. Which disciplines touch it between the chemistry lab and the pharmacy shelf?',steps:[
  R`<p><b>Chemical</b> engineers design the reaction, crystallization, filtration and drying steps and scale them up. <b>Mechanical</b> engineers design or specify the vessels, mills, presses and HVAC.</p>`,
  R`<p><b>Electrical and computer</b> engineers handle power, instruments, control systems and data integrity. <b>Civil</b> engineers deliver the building and utilities. <b>Industrial</b> engineers lay out the flow of materials and people, and <b>materials</b> engineers choose contact surfaces and packaging.</p>`,
  R`<p>The point: a discipline is a centre of gravity, not a wall. A good engineer in any branch can read the others' drawings.</p>`]},
 gen(){const Q=[['Which branch is built mainly on electromagnetism?','Electrical'],['Which branch is mainly about transforming the composition of matter at scale?','Chemical'],['Which branch is built mainly on statics and the mechanics of soil and water?','Civil'],['Which branch is built mainly on mechanics and thermodynamics of machines?','Mechanical'],['Which branch optimizes systems of people, machines, materials and information?','Industrial'],['Which branch designs digital hardware and the software closest to it?','Computer']],x=pick(Q);return {q:x[0],opts:DISC,a:DISC.indexOf(x[1]),sol:'It is '+x[1].toLowerCase()+' engineering.'}},
 keep:['Engineering is design under constraints: cost, time, safety, materials.','Civil, mechanical, electrical and chemical are the roots. The rest branch from them.','All disciplines share the same core toolkit.'],
 paper:'Pick one object within reach. On the scratch pad, sketch it and label every part with the discipline that most likely designed it.'});

/* ---------- S2 ---------- */
const CONV=[['psi','kPa',6.895],['ft','m',.3048],['lb','kg',.4536],['US gal','L',3.785],['hp','kW',.7457],['in','mm',25.4],['BTU','kJ',1.055],['mph','m/s',.44704]];
S_({id:'s2',title:'Units, dimensions and dimensional analysis',sum:'Carry units through every line, and use dimensions alone to predict the form of a formula.',
 hook:{q:'NASA\'s Mars Climate Orbiter was lost in 1999. What went wrong?',opts:['A fuel leak','One team\'s software used pound-force seconds, the other expected newton seconds','A solar flare'],a:1,why:'Thruster impulse data was supplied in US customary units while the navigation software assumed SI. The 4.45× mismatch put the spacecraft too deep into the atmosphere.'},
 idea:R`<p>A number without a unit is not an engineering quantity. The SI system builds everything from seven base units; in mechanics three do most of the work: mass (kg), length (m), time (s).</p>
${eq('Derived units you will use daily',R`\text{N}=\frac{\text{kg·m}}{\text{s}^{2}}\qquad\text{Pa}=\frac{\text{N}}{\text{m}^{2}}\qquad\text{J}=\text{N·m}\qquad\text{W}=\frac{\text{J}}{\text{s}}`)}
<p><b>Converting</b> is multiplying by 1 written cleverly, so that unwanted units cancel:</p>
${eq('Unit conversion as multiplying by one',R`60\ \frac{\text{mi}}{\text{h}}\times\frac{1609\ \text{m}}{1\ \text{mi}}\times\frac{1\ \text{h}}{3600\ \text{s}}=26.8\ \frac{\text{m}}{\text{s}}`)}
<p><b>Dimensional homogeneity</b>: every term in a valid equation has the same dimensions. That is a free error check, and it is strong enough to predict formulas. If a pendulum's period can only depend on its length \(L\), mass \(m\) and gravity \(g\), there is only one combination with the dimension of time.</p>
<p><b>Dimensionless groups</b> collect variables into pure numbers that classify behavior regardless of scale:</p>
${eq('Reynolds number',R`\text{Re}=\frac{\rho\,v\,D}{\mu}=\frac{\text{inertia}}{\text{viscosity}}`)}
<p>Pipe flow below about Re = 2300 is smooth (laminar); well above it is turbulent, whether the pipe carries water, oil or air.</p>`,
 lab:{anim:true,intro:'Guess the pendulum formula from dimensions alone. Suppose the period is proportional to mᵃ Lᵇ gᶜ. Mass has dimension M, length L, and g is L/T². Choose exponents so only T¹ is left.',
  goal:{text:'Make the result have dimensions of time only: M⁰ L⁰ T¹. The pendulum swings when you have it.',ok:p=>p.a===0&&p.b===.5&&p.c===-.5},
  controls:[{k:'a',label:'a: exponent on mass',min:-1,max:1,step:.5,val:1},{k:'b',label:'b: exponent on length',min:-1,max:1,step:.5,val:1},{k:'c',label:'c: exponent on g',min:-1,max:1,step:.5,val:0}],
  draw(g,p,S,t){const e=[p.a,p.b+p.c,-2*p.c],want=[0,0,1],nm=['M','L','T'],bw=Math.min(54,g.W*.11),x0=g.W*.42,mid=g.H*.5,u=g.H*.16;g.seg(x0-10,mid,x0+3*bw*1.5,mid,g.mu,1.5);
   nm.forEach((n,i)=>{const x=x0+i*bw*1.5,ok=Math.abs(e[i]-want[i])<1e-9;g.rect(x,mid-Math.max(0,e[i])*u,bw,Math.abs(e[i])*u,ok?g.gd:g.wa);g.seg(x-4,mid-want[i]*u,x+bw+4,mid-want[i]*u,g.fg,3);g.txt(n,x+bw/2,g.H-10,g.fg,'center',15);g.txt(String(e[i]),x+bw/2,mid-e[i]*u+(e[i]<0?16:-6),g.fg,'center',13)});g.txt('exponent (bar) vs target (line)',x0,14,g.mu,'left',11);
   const ok=p.a===0&&p.b===.5&&p.c===-.5,px=g.W*.18,py=18,L=g.H*.62,a=ok?.5*Math.cos(t*2.6):0,bx=px+L*Math.sin(a),by=py+L*Math.cos(a);g.rect(px-26,py-5,52,5,g.mu);g.seg(px,py,bx,by,g.fg,2);g.dot(bx,by,ok?g.gd:g.mu,13)},
  read:p=>[['Dimensions','M^'+p.a+' L^'+(p.b+p.c)+' T^'+(-2*p.c)],['Formula','T ∝ m^'+p.a+' L^'+p.b+' g^'+p.c],['Verdict',p.a===0&&p.b===.5&&p.c===-.5?'T ∝ √(L/g)':'not a time yet']]},
 worked:{q:'Water (density 1000 kg/m³, viscosity 0.001 Pa·s) flows at 2 m/s in a 25 mm pipe. Is the flow laminar or turbulent?',steps:[
  R`<p>Put everything in base SI first: \(D=0.025\) m.</p>${eq('Reynolds number',R`\text{Re}=\frac{(1000)(2)(0.025)}{0.001}=50\,000`)}`,
  R`<p>Check the units: \(\frac{\text{kg}}{\text{m}^3}\cdot\frac{\text{m}}{\text{s}}\cdot\text{m}\div\frac{\text{kg}}{\text{m·s}}\) cancels completely. 50 000 is far above 2300, so the flow is turbulent.</p>`]},
 gen(){const c=pick(CONV),v=pick([2,5,12,30,75,150,400]);return {q:'Convert '+v+' '+c[0]+' to '+c[1]+'. (1 '+c[0]+' = '+c[2]+' '+c[1]+')',a:v*c[2],unit:c[1],sol:v+' × '+c[2]+'.'}},
 keep:['Write the unit on every number and cancel units like algebra.','Every term in an equation must share the same dimensions.','Dimensionless groups like Re let small tests predict large equipment.'],
 paper:'Use dimensions to guess how the speed of a wave on deep water depends on wavelength and g (density turns out not to matter). Write the dimensions of each on the scratch pad and balance the exponents.'});

/* ---------- S3 ---------- */
const Z=[];(function(){let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<200;i++)Z.push(Math.sqrt(-2*Math.log(r()))*Math.cos(6.2832*r()))})();
S_({id:'s3',title:'Measurement: accuracy, precision and uncertainty',sum:'Two different ways a measurement can be wrong, and how errors combine through a calculation.',gates:['m10'],
 hook:{q:'A balance reads 5 g too heavy every single time, with almost no scatter. It is…',opts:['Accurate but not precise','Precise but not accurate','Neither'],a:1,why:'Precision is repeatability; accuracy is closeness to the truth. A consistent offset is a systematic error (bias). Calibration removes it. Averaging does not.'},
 idea:R`<p>Every measurement is an estimate with two kinds of error mixed in.</p>
<ul><li><b>Systematic error (bias)</b> pushes every reading the same way: a mis-zeroed scale, a thermometer in the wrong spot. It limits <b>accuracy</b>. You fix it by calibration against a standard.</li>
<li><b>Random error</b> scatters readings about their mean. It limits <b>precision</b>. You reduce it by averaging, at the rate \(1/\sqrt n\).</li></ul>
<p>Report a result as value ± uncertainty, with significant figures that match: 2.50 ± 0.03, not 2.5037 ± 0.03.</p>
<p>When measured quantities are combined, their uncertainties combine too. For independent errors the rule is to add in quadrature, like the sides of a right triangle:</p>
${eq('Sums and differences: absolute uncertainties',R`z=x\pm y\quad\Rightarrow\quad u_z=\sqrt{u_x^{2}+u_y^{2}}`)}
${eq('Products and quotients: relative uncertainties',R`z=xy\ \text{or}\ \frac{x}{y}\quad\Rightarrow\quad\frac{u_z}{z}=\sqrt{\left(\frac{u_x}{x}\right)^{2}+\left(\frac{u_y}{y}\right)^{2}}`)}
<p>The largest contributor dominates. Improving a small one barely helps, which tells you where to spend money on better instruments.</p>`,
 lab:{intro:'Each dot is one reading; the bullseye is the true value. Bias shifts the whole cloud, spread widens it. The ring shows the mean of all readings.',
  goal:{text:'Build an instrument that is precise but not accurate: spread 0.5 or less with bias of at least 2.',ok:p=>p.sd<=.5&&p.b>=2},
  controls:[{k:'b',label:'Bias (systematic)',min:0,max:3,step:.1,val:.5},{k:'sd',label:'Spread (random)',min:.1,max:2.5,step:.1,val:1.5},{k:'n',label:'Number of readings',min:4,max:100,step:1,val:20}],
  draw(g,p,S){const cx=g.W/2,cy=g.H/2,u=Math.min(g.W,g.H)/11;[4,3,2,1].forEach(r=>g.circ(cx,cy,r*u,g.li,1.5));g.seg(cx-4.5*u,cy,cx+4.5*u,cy,g.li,1);g.seg(cx,cy-4.5*u,cx,cy+4.5*u,g.li,1);g.dot(cx,cy,g.fg,4);
   let mx=0,my=0;for(let i=0;i<p.n;i++){const x=p.b*.8+Z[2*i]*p.sd,y=p.b*.6+Z[2*i+1]*p.sd;mx+=x;my+=y;g.dot(cx+x*u,cy-y*u,g.ac,3.5)}mx/=p.n;my/=p.n;S.off=Math.hypot(mx,my);g.circ(cx+mx*u,cy-my*u,8,g.wa,3)},
  read:(p,S)=>[['Mean is off by',S.off.toFixed(2)],['Scatter (σ)',p.sd.toFixed(1)],['Std. error of mean',(p.sd/Math.sqrt(p.n)).toFixed(2)]]},
 worked:{q:'A sample has mass 25.00 ± 0.05 g and volume 10.0 ± 0.1 mL. Report its density with uncertainty.',steps:[
  R`${eq('Best value',R`\rho=\frac{25.00}{10.0}=2.50\ \text{g/mL}`)}<p>Relative uncertainties: mass 0.05/25.00 = 0.2%, volume 0.1/10.0 = 1.0%.</p>`,
  R`${eq('Combine in quadrature',R`\frac{u_\rho}{\rho}=\sqrt{0.2^{2}+1.0^{2}}\,\%=1.02\,\%\quad\Rightarrow\quad u_\rho=0.026\ \text{g/mL}`)}<p>Report \(2.50\pm0.03\) g/mL. The volume measurement is what limits you; a better balance would change nothing.</p>`]},
 gen(){const a=pick([.2,.5,1,1.5,2,3]),b=pick([.3,.5,1,2,4]);return {q:R`Two measured quantities with relative uncertainties of ${a}% and ${b}% are multiplied together. What is the relative uncertainty of the product, in percent?`,a:Math.hypot(a,b),unit:'%',tol:.03,sol:R`\(\sqrt{${a}^2+${b}^2}\).`}},
 keep:['Accuracy = closeness to truth (bias). Precision = repeatability (scatter).','Averaging beats random error, never bias. Calibration beats bias.','Independent uncertainties add in quadrature; the biggest one dominates.'],
 paper:'Measure the thickness of one sheet of paper with a ruler: first directly, then by measuring a stack of 100 and dividing. Estimate the uncertainty of each method.'});

/* ---------- S4 ---------- */
S_({id:'s4',title:'Conservation and balances: the master tool',sum:'Draw a boundary, count what crosses it. The one idea behind circuit laws, statics, material balances and budgets.',gates:['m7'],
 hook:{q:'A tank receives 10 L/min and drains 8 L/min. How does its contents change over 30 minutes?',opts:['Up 60 L','Up 300 L','No change'],a:0,why:'Accumulation = in − out = 2 L/min. Over 30 minutes that is 60 L. You just did a material balance.'},
 figcap:'A balance: draw a boundary around the system, then account for everything that crosses it or is created or destroyed inside.',
 fig(g){const x=g.W*.3,y=g.H*.22,w=g.W*.4,h=g.H*.5;g.c.setLineDash([]);g.rect(x,y,w,h,g.li,g.fg);g.txt('system',x+w/2,y+h/2-12,g.fg,'center',15);g.txt('Generation − Consumption',x+w/2,y+h/2+6,g.mu,'center',12);g.txt('= Accumulation',x+w/2,y+h/2+24,g.wa,'center',14);
  g.arrow(x-g.W*.2,y+h/2,x-4,y+h/2,g.ac,4);g.txt('In',x-g.W*.12,y+h/2-10,g.ac,'center',15);g.arrow(x+w+4,y+h/2,x+w+g.W*.2,y+h/2,g.ac,4);g.txt('Out',x+w+g.W*.12,y+h/2-10,g.ac,'center',15);g.txt('boundary',x+4,y-6,g.mu,'left',11)},
 idea:R`<p>Mass, energy, momentum and electric charge are conserved: they are not created or destroyed, only moved and converted. So for any region you draw a line around, the books must balance.</p>
${eq('The general balance',R`\text{In}-\text{Out}+\text{Generation}-\text{Consumption}=\text{Accumulation}`)}
<p>Generation and consumption apply to things that are not themselves conserved, like one chemical species in a reactor. For total mass or energy they are zero. At <b>steady state</b> nothing builds up, so accumulation is zero and In = Out.</p>
<p>Each discipline's founding laws are this statement applied to its own currency:</p>
<ul><li>Electrical: charge at a node. Currents in = currents out (Kirchhoff).</li><li>Mechanical and civil: momentum. For a body at rest, forces sum to zero.</li><li>Chemical: mass of each species around a reactor or a column.</li><li>Fluids: mass flow in a pipe, \(\rho_1v_1A_1=\rho_2v_2A_2\).</li></ul>
${eq('A tank as a differential equation',R`A\,\frac{dh}{dt}=Q_\text{in}-Q_\text{out}`)}
<p>The method never changes: sketch the system, draw the boundary, label every stream, write the balance, solve.</p>`,
 lab:{anim:true,intro:'A live tank, 2 m² in area. Inflow is yours to set. Outflow runs through a valve at the bottom and rises with the square root of the level, so the tank finds its own steady state.',
  goal:{text:'Hold the level steady at 4.0 m (within 0.1 m).',ok:(p,S)=>Math.abs(S.h-4)<.1&&Math.abs(p.q-p.k*Math.sqrt(S.h))<.05},
  controls:[{k:'q',label:'Inflow',min:0,max:10,step:.1,val:3,unit:'m³/min'},{k:'k',label:'Outlet valve opening',min:.5,max:5,step:.1,val:3}],
  step(p,S,dt){if(S.h==null)S.h=1;S.h=clamp(S.h+2*dt*(p.q-p.k*Math.sqrt(S.h))/2,0,8)},
  draw(g,p,S,t){const h=S.h==null?1:S.h,x=g.W*.3,w=g.W*.36,y0=g.H-26,sc=(g.H-60)/8,out=p.k*Math.sqrt(h);g.rect(x,y0-h*sc,w,h*sc,g.ac);g.seg(x,y0-8*sc,x,y0,g.fg,3);g.seg(x+w,y0-8*sc,x+w,y0,g.fg,3);g.seg(x,y0,x+w,y0,g.fg,3);
   g.seg(x-12,y0-4*sc,x+w+12,y0-4*sc,g.wa,2);g.txt('target 4 m',x+w+16,y0-4*sc+4,g.wa,'left',11);for(let i=0;i<=8;i+=2)g.txt(i+' m',x-8,y0-i*sc+4,g.mu,'right',11);
   g.arrow(x-g.W*.2,20,x+10,20,g.fg,1+p.q*.5);g.txt('in '+p.q.toFixed(1),x-g.W*.2,38,g.mu,'left',11);g.arrow(x+w,y0-6,x+w+g.W*.2,y0-6,g.fg,1+out*.5);g.txt('out '+out.toFixed(1),x+w+g.W*.2,y0+14,g.mu,'right',11);
   if(p.q>0)for(let i=0;i<3;i++){const yy=24+((t*90+i*30)%Math.max(10,(y0-h*sc-24)));g.dot(x+14,yy,g.ac,2+p.q*.25)}},
  read:(p,S)=>{const h=S.h==null?1:S.h,o=p.k*Math.sqrt(h);return [['Level',h.toFixed(2)+' m'],['In − Out',(p.q-o).toFixed(2)+' m³/min'],['Steady level',Math.min((p.q/p.k)**2,99).toFixed(2)+' m']]}},
 worked:{q:'100 kg/h of brine at 10% salt is mixed with 50 kg/h at 40% salt. What are the flow and composition leaving the mixer at steady state?',steps:[
  R`<p>Sketch a box with two arrows in and one out. Total mass balance first.</p>${eq('Total mass',R`100+50=150\ \text{kg/h out}`)}`,
  R`<p>Now a balance on salt alone. Nothing is generated or consumed.</p>${eq('Salt',R`(0.10)(100)+(0.40)(50)=10+20=30\ \text{kg/h}`)}${eq('Outlet composition',R`x=\frac{30}{150}=0.20=20\%`)}`]},
 gen(){const a=ri(2,20)*10,b=ri(2,20)*10,xa=ri(1,8)*5,xb=xa+ri(2,10)*5;return {q:'A stream of '+a+' kg/h containing '+xa+'% solute mixes with '+b+' kg/h containing '+xb+'% solute. What is the solute percentage of the mixed stream?',a:(a*xa+b*xb)/(a+b),unit:'%',sol:'Solute in: '+sig(a*xa/100,4)+' + '+sig(b*xb/100,4)+' kg/h, divided by '+(a+b)+' kg/h total.'}},
 keep:['In − Out + Generation − Consumption = Accumulation.','Steady state means accumulation is zero.','Always draw the boundary and label the streams before writing equations.'],
 paper:'Draw a balance boundary around your household for water for one day. Label every stream in and out with a rough estimate in litres. Do the books close?'});

/* ---------- S5 ---------- */
S_({id:'s5',title:'Energy, work, power and efficiency',sum:'Energy accounting across a chain of conversions, and why losses multiply.',gates:['m6','s4'],
 hook:{q:'Of the electrical energy going into an old-style incandescent bulb, roughly how much comes out as visible light?',opts:['About 5% or less','About 40%','About 90%'],a:0,why:'Nearly all of it leaves as heat. That is why LED lamps give the same light for a fraction of the power.'},
 idea:R`<p><b>Work</b> is force acting through a distance. <b>Energy</b> is the capacity to do work, and it comes in interchangeable forms: kinetic, potential, thermal, chemical, electrical. <b>Power</b> is the rate at which energy is transferred.</p>
${eq('Work, energy forms and power',R`W=F\,d\qquad E_k=\tfrac12mv^{2}\qquad E_p=mgh\qquad P=\frac{dE}{dt}`)}
<p>The <b>first law of thermodynamics</b> is the energy balance: energy in equals energy out plus what is stored. Nothing is lost, but at every conversion some becomes low-grade heat that is no longer useful.</p>
${eq('Efficiency of one stage, and of a chain',R`\eta=\frac{\text{useful output}}{\text{input}}\qquad\eta_\text{overall}=\eta_1\,\eta_2\,\eta_3\cdots`)}
<p>Efficiencies multiply, so a long chain of fairly good stages can be poor overall. Heat engines face an extra ceiling set by temperatures alone, the <b>second law</b>:</p>
${eq('Carnot limit (temperatures in kelvin)',R`\eta_\text{max}=1-\frac{T_\text{cold}}{T_\text{hot}}`)}
<p>Handy unit: 1 kWh = 3.6 MJ. A watt is one joule per second.</p>`,
 lab:{intro:'Follow 100 units of fuel energy through a power plant, the grid, an electric motor and a pump. Teal is what survives each stage, orange is what is lost as heat.',
  goal:{text:'Get at least 40 units of useful pumping from 100 units of fuel. Which stage is worth improving first?',ok:p=>p.a*p.b*p.c*p.d/1e6>=40},
  controls:[{k:'a',label:'Power plant',min:30,max:60,step:1,val:38,unit:'%'},{k:'b',label:'Transmission',min:88,max:97,step:1,val:93,unit:'%'},{k:'c',label:'Motor',min:70,max:96,step:1,val:85,unit:'%'},{k:'d',label:'Pump',min:50,max:85,step:1,val:65,unit:'%'}],
  draw(g,p){const st=[['Fuel',100]];let e=100;[['Plant',p.a],['Grid',p.b],['Motor',p.c],['Pump',p.d]].forEach(s=>{e*=s[1]/100;st.push([s[0],e])});const x0=58,W=g.W-x0-44,rh=(g.H-20)/5;
   st.forEach((s,i)=>{const y=10+i*rh,prev=i?st[i-1][1]:100;g.txt(s[0],x0-8,y+rh*.55,g.fg,'right',12);if(i)g.rect(x0,y+4,W*prev/100,rh-10,g.wa);g.rect(x0,y+4,W*s[1]/100,rh-10,g.ac);g.txt(s[1].toFixed(1),x0+W*Math.max(s[1],prev)/100+6,y+rh*.55,g.fg,'left',12)})},
  read(p){const o=p.a*p.b*p.c*p.d/1e6,l=[100-p.a,p.a*(100-p.b)/100,p.a*p.b*(100-p.c)/1e4,p.a*p.b*p.c*(100-p.d)/1e6],n=['plant','grid','motor','pump'];return [['Useful output',o.toFixed(1)+' units'],['Overall efficiency',o.toFixed(1)+' %'],['Biggest loss',n[l.indexOf(Math.max(...l))]]]}},
 worked:{q:'A pump must lift 10 L/s of water through 20 m. What hydraulic power is that, and what electrical power does it draw if the pump is 70% efficient?',steps:[
  R`<p>Each second, 10 kg of water gains potential energy \(mgh\).</p>${eq('Hydraulic power',R`P=\rho\,g\,Q\,h=(1000)(9.81)(0.010)(20)=1962\ \text{W}`)}`,
  R`${eq('Input power',R`P_\text{in}=\frac{1962}{0.70}=2803\ \text{W}\approx2.8\ \text{kW}`)}<p>The missing 0.84 kW warms the water and the pump.</p>`]},
 gen(){const Q=ri(2,40),h=ri(5,60),e=ri(11,17)*5;return {q:'A pump lifts '+Q+' L/s of water through '+h+' m at '+e+'% efficiency. What input power does it need, in kW? (g = 9.81 m/s²)',a:1000*9.81*Q/1000*h/(e/100)/1000,unit:'kW',sol:R`\(\rho gQh=${sig(9.81*Q*h,4)}\) W, divided by ${e/100}.`}},
 keep:['Power is energy per time: 1 W = 1 J/s, 1 kWh = 3.6 MJ.','Efficiencies in series multiply.','Fix the biggest loss first; heat engines are capped by the Carnot limit.'],
 paper:'Read the nameplate on a kettle (watts). Time how long it takes to boil a measured litre from tap temperature and compute its efficiency using 4.18 kJ/(kg·°C).'});

/* ---------- S6 ---------- */
S_({id:'s6',title:'Mechanical primer: forces, moments and stress',sum:'Why a longer wrench works, how to balance a beam, and what stress means inside a part.',gates:['m3'],
 hook:{q:'A bolt will not budge. You slip a pipe over the wrench handle to make it twice as long and push just as hard. What changes?',opts:['Nothing','The turning effect doubles','The force on your hand halves'],a:1,why:'Turning effect (moment, or torque) is force times perpendicular distance from the pivot. Double the arm, double the moment.'},
 figcap:'A moment is a force times its perpendicular distance from the pivot. The same force further out turns harder.',
 fig(g){const px=g.W*.22,py=g.H*.62,L=g.W*.52;g.circ(px,py,16,g.fg,3);g.dot(px,py,g.fg,4);g.rect(px+14,py-7,L,14,g.li,g.fg);g.arrow(px+L,py-80,px+L,py-10,g.wa,4);g.txt('F',px+L+8,py-50,g.wa,'left',16);g.seg(px,py+34,px+L,py+34,g.mu,1.5);g.seg(px,py+28,px,py+40,g.mu,1.5);g.seg(px+L,py+28,px+L,py+40,g.mu,1.5);g.txt('d',px+L/2,py+52,g.mu,'center',15);
  g.c.strokeStyle=g.ac;g.c.lineWidth=3;g.c.beginPath();g.c.arc(px,py,34,.3,2.4);g.c.stroke();g.txt('M = F × d',px-20,py-40,g.ac,'left',16)},
 idea:R`<p>Mechanical engineering starts with <b>statics</b>: the study of bodies that are not accelerating. A force can do two things to a body: push it along, or turn it. The turning effect is the <b>moment</b>.</p>
${eq('Moment of a force',R`M=F\,d_\perp`)}
<p>For a rigid body to sit still, both effects must cancel. These two conditions, applied to a carefully drawn <b>free-body diagram</b>, solve an enormous range of problems.</p>
${eq('Equilibrium of a rigid body',R`\sum F=0\qquad\sum M=0`)}
<p>Inside the part, the load is carried as <b>stress</b>, force per unit area, and the part deforms by <b>strain</b>, change in length per unit length. For most materials at moderate loads the two are proportional:</p>
${eq("Stress, strain and Hooke's law",R`\sigma=\frac{F}{A}\qquad\varepsilon=\frac{\Delta L}{L}\qquad\sigma=E\,\varepsilon`)}
<p>\(E\) is Young's modulus, about 200 GPa for steel. A part fails when stress passes the material's strength, so designers keep a <b>factor of safety</b> between the two.</p>
<p>The rest of the mechanical curriculum builds out from here: dynamics, mechanics of materials, thermodynamics, fluid mechanics, heat transfer, machine design, vibration and control.</p>`,
 lab:{anim:true,intro:'A 60 kg load sits 2.0 m left of the pivot. Place your own mass on the right to balance it. The beam tips toward whichever side has the larger moment.',
  goal:{text:'Balance the beam using exactly 40 kg.',ok:p=>p.m===40&&Math.abs(p.m*p.d-120)<.5},
  controls:[{k:'m',label:'Your mass',min:10,max:100,step:5,val:60,unit:'kg'},{k:'d',label:'Distance from pivot',min:.5,max:4,step:.1,val:1,unit:'m'}],
  step(p,S,dt){const tg=clamp((p.m*p.d-120)/120,-1,1)*.22;S.a=(S.a||0)+(tg-(S.a||0))*Math.min(1,dt*5)},
  draw(g,p,S){const cx=g.W/2,cy=g.H*.62,u=Math.min(g.W/9.5,60),a=S.a||0,co=Math.cos(a),si=Math.sin(a),P=(d,up)=>[cx+d*u*co+up*si,cy+d*u*si-up*co];g.poly([[cx,cy],[cx-22,cy+44],[cx+22,cy+44]],g.fg,2,g.li);g.seg(20,cy+44,g.W-20,cy+44,g.mu,2);
   const l=P(-4.2,0),r=P(4.2,0);g.seg(l[0],l[1],r[0],r[1],g.fg,6);const box=(d,m,col)=>{const s=14+Math.sqrt(m)*3,b=P(d,3),t=P(d,3+s);g.c.save();g.c.translate(b[0],b[1]);g.c.rotate(a);g.c.fillStyle=col;g.c.fillRect(-s/2,-s,s,s);g.c.restore();g.txt(m+' kg',t[0],t[1]-6,g.fg,'center',12)};box(-2,60,g.mu);box(p.d,p.m,g.ac);
   for(let i=-4;i<=4;i++){const q=P(i,-3);g.txt(String(Math.abs(i)),q[0],q[1]+12,g.mu,'center',10)}},
  read:p=>[['Left moment','60 × 2.0 = 120 kg·m'],['Right moment',(p.m*p.d).toFixed(0)+' kg·m'],['Net',Math.abs(p.m*p.d-120)<.5?'balanced':(p.m*p.d>120?'tips right':'tips left')]]},
 worked:{q:'A 10 mm diameter steel rod carries a 10 kN tensile load. The steel yields at 250 MPa. Find the stress and the factor of safety against yielding.',steps:[
  R`${eq('Cross-section area',R`A=\frac{\pi d^{2}}{4}=\frac{\pi(10)^{2}}{4}=78.5\ \text{mm}^{2}`)}`,
  R`<p>Newtons per square millimetre are megapascals.</p>${eq('Stress',R`\sigma=\frac{10\,000\ \text{N}}{78.5\ \text{mm}^{2}}=127\ \text{MPa}`)}${eq('Factor of safety',R`\text{FS}=\frac{250}{127}=1.96`)}`]},
 gen(){const F=ri(2,40),d=pick([6,8,10,12,16,20,25]);return {q:'A round rod '+d+' mm in diameter carries a tensile load of '+F+' kN. What is the stress in MPa?',a:F*1000/(Math.PI*d*d/4),unit:'MPa',sol:R`\(A=\pi(${d})^2/4=${sig(Math.PI*d*d/4,4)}\) mm², then \(F/A\).`}},
 keep:['Moment = force × perpendicular distance.','Rigid-body equilibrium: forces sum to zero and moments sum to zero.','Stress is force over area; compare it with strength to get a factor of safety.'],
 paper:'Balance a ruler on a pencil. Put two coins on one side and find where one coin on the other side balances them. Sketch the free-body diagram and check the moments.'});

/* ---------- S7 ---------- */
S_({id:'s7',title:'Electrical primer: voltage, current and resistance',sum:"Ohm's law, Kirchhoff's two balances, and the voltage divider that hides inside almost every circuit.",gates:['s4'],
 hook:{q:'Two identical bulbs are wired in series across a battery. Compared with one bulb alone on the same battery, each of the two is…',opts:['Brighter','Just as bright','Dimmer'],a:2,why:'In series the bulbs share the battery voltage, so each sees half. The current also halves, so each bulb gets roughly a quarter of the power.'},
 idea:R`<p>Three quantities describe a simple circuit. <b>Voltage</b> \(V\) is the push (energy per unit charge). <b>Current</b> \(I\) is the flow (charge per second). <b>Resistance</b> \(R\) is how hard the path opposes flow. The water analogy holds well: pressure, flow rate, and a narrow pipe.</p>
${eq("Ohm's law and electrical power",R`V=I\,R\qquad P=V\,I=I^{2}R=\frac{V^{2}}{R}`)}
<p>Circuits are solved with two balances you already know from the last lesson:</p>
<ul><li><b>Kirchhoff's current law</b>: charge is conserved, so currents into a junction equal currents out.</li><li><b>Kirchhoff's voltage law</b>: energy is conserved, so voltage rises and drops around any closed loop sum to zero.</li></ul>
${eq('Resistors combined',R`R_\text{series}=R_1+R_2\qquad\frac{1}{R_\text{parallel}}=\frac{1}{R_1}+\frac{1}{R_2}`)}
${eq('Voltage divider',R`V_\text{out}=V_s\,\frac{R_2}{R_1+R_2}`)}
<p>From here the electrical curriculum adds capacitors and inductors (which bring in time and the differential equations from the math unit), then signals and systems, electromagnetics, electronics, digital logic, power and communications.</p>`,
 lab:{anim:true,intro:'A 12 V source drives two resistors in series. The output is taken across R2. Dots show current: faster dots, more current.',
  goal:{text:'Get 5.0 V at the output while keeping the current below 2 mA.',ok:p=>Math.abs(12*p.r2/(p.r1+p.r2)-5)<.05&&12/(p.r1+p.r2)<2},
  controls:[{k:'r1',label:'R1',min:.1,max:10,step:.1,val:1,unit:'kΩ'},{k:'r2',label:'R2',min:.1,max:10,step:.1,val:1,unit:'kΩ'}],
  draw(g,p,S,t){const x1=g.W*.14,x2=g.W*.7,y1=30,y2=g.H-30,I=12/(p.r1+p.r2),vo=12*p.r2/(p.r1+p.r2),ym=(y1+y2)/2;g.poly([[x1,y1],[x2,y1],[x2,y2],[x1,y2],[x1,y1]],g.fg,2);
   g.rect(x1-9,ym-22,18,44,g.li,g.fg);g.txt('12 V',x1+16,ym+4,g.fg,'left',13);const res=(x,y,w,h,l)=>{g.rect(x,y,w,h,g.ac,g.fg);g.txt(l,x+w/2,y-6,g.fg,'center',12)};res((x1+x2)/2-34,y1-10,68,20,'R1  '+p.r1+' kΩ');g.rect(x2-10,ym-30,20,60,g.wa,g.fg);g.txt('R2  '+p.r2+' kΩ',x2+16,ym-12,g.fg,'left',12);
   g.txt('Vout = '+vo.toFixed(2)+' V',x2+16,ym+10,g.wa,'left',13);const per=2*(x2-x1)+2*(y2-y1),sp=clamp(I*14,1,400);for(let i=0;i<10;i++){let s=(t*sp+i*per/10)%per,x,y;if(s<x2-x1){x=x1+s;y=y1}else if((s-=x2-x1)<y2-y1){x=x2;y=y1+s}else if((s-=y2-y1)<x2-x1){x=x2-s;y=y2}else{s-=x2-x1;x=x1;y=y2-s}g.dot(x,y,g.fg,3)}},
  read(p){const I=12/(p.r1+p.r2);return [['Current',I.toFixed(2)+' mA'],['Vout',(12*p.r2/(p.r1+p.r2)).toFixed(2)+' V'],['Total power',(12*I).toFixed(1)+' mW']]}},
 worked:{q:'Resistors of 100 Ω and 150 Ω are connected in parallel across 12 V. Find the equivalent resistance, total current and total power.',steps:[
  R`${eq('Parallel combination',R`R=\frac{(100)(150)}{100+150}=60\ \Omega`)}<p>A parallel pair is always less than the smaller resistor: you have added a second path.</p>`,
  R`${eq('Current and power',R`I=\frac{12}{60}=0.20\ \text{A}\qquad P=(12)(0.20)=2.4\ \text{W}`)}<p>Check by branches: 12/100 + 12/150 = 0.12 + 0.08 = 0.20 A.</p>`]},
 gen(){const r1=pick([10,22,47,100,220,470]),r2=pick([15,33,68,150,330,680]),par=ri(0,1),V=pick([5,9,12,24]);return par?{q:'Find the equivalent resistance of '+r1+' Ω and '+r2+' Ω in parallel.',a:r1*r2/(r1+r2),unit:'Ω',sol:'Product over sum: '+r1+' × '+r2+' / '+(r1+r2)+'.'}:{q:'A divider has R1 = '+r1+' Ω on top and R2 = '+r2+' Ω on the bottom across '+V+' V. What is the voltage across R2?',a:V*r2/(r1+r2),unit:'V',sol:V+' × '+r2+' / ('+r1+' + '+r2+').'}},
 keep:['V = IR and P = VI.','Kirchhoff: charge balance at nodes, energy balance around loops.','Series resistors divide voltage; parallel resistors divide current.'],
 paper:'Sketch the circuit of a torch with two cells, a switch and a bulb. Then redraw it with two bulbs in parallel and predict which arrangement drains the cells faster.'});

/* ---------- S8 ---------- */
S_({id:'s8',title:'Chemical primer: reactors and conversion',sum:'A mole balance on two ideal reactors, and why the way you mix changes how much you make.',gates:['s4','m7'],
 hook:{q:'The same first-order reaction is run in two reactors of equal volume and flow: a well-stirred tank and a long tube with no back-mixing. Which converts more?',opts:['The stirred tank','The tube','They are identical'],a:1,why:'In a stirred tank the feed is instantly diluted to the low outlet concentration, so the whole tank reacts slowly. In the tube, concentration starts high and falls along the length, so the average rate is higher.'},
 figcap:'Two ideal reactors. A stirred tank (CSTR) is uniform at the outlet concentration. A plug-flow reactor (PFR) has concentration falling along its length.',
 fig(g){const y=g.H*.5,x=g.W*.08,tw=g.W*.24,th=g.H*.5;g.rect(x+30,y-th/2,tw,th,g.li,g.fg);g.rect(x+30,y-th/2+th*.25,tw,th*.75,g.ac);g.arrow(x,y-th/2+10,x+30,y-th/2+10,g.fg,2.5);g.arrow(x+30+tw,y+th/2-10,x+60+tw,y+th/2-10,g.fg,2.5);g.seg(x+30+tw/2,y-th/2-14,x+30+tw/2,y+th*.2,g.fg,2);g.seg(x+30+tw/2-16,y+th*.2,x+30+tw/2+16,y+th*.2,g.fg,3);g.txt('CSTR',x+30+tw/2,y+th/2+18,g.fg,'center',14);
  const px=g.W*.52,pw=g.W*.36,ph=34;for(let i=0;i<24;i++){g.c.globalAlpha=1-.8*i/24;g.rect(px+pw*i/24,y-ph/2,pw/24+1,ph,g.ac)}g.c.globalAlpha=1;g.rect(px,y-ph/2,pw,ph,null,g.fg);g.arrow(px-30,y,px,y,g.fg,2.5);g.arrow(px+pw,y,px+pw+30,y,g.fg,2.5);g.txt('PFR',px+pw/2,y+th/2+18,g.fg,'center',14);g.txt('high C',px+4,y-ph/2-6,g.mu,'left',11);g.txt('low C',px+pw-4,y-ph/2-6,g.mu,'right',11)},
 idea:R`<p>Chemical engineering combines four tools: <b>balances</b> (what goes where), <b>thermodynamics</b> (how far things can go), <b>transport</b> (how fast heat, mass and momentum move), and <b>kinetics</b> (how fast reactions run). Plants are assembled from <b>unit operations</b>, such as reactors, heat exchangers, distillation columns, filters and dryers, each analysed with those four tools.</p>
<p>A reactor shows the method. Take a first-order reaction A → B with rate \(r=kC_A\), and define the <b>residence time</b> \(\tau=V/Q\), the average time fluid spends inside.</p>
<p>For a stirred tank at steady state, a mole balance on A over the whole tank gives:</p>
${eq('CSTR: in − out − consumed = 0',R`Q\,C_{A0}-Q\,C_A-k\,C_A\,V=0\quad\Rightarrow\quad X=\frac{k\tau}{1+k\tau}`)}
<p>For a tube, the balance is written on a thin slice and integrated along the length. It is the first-order differential equation from the math unit, with distance standing in for time:</p>
${eq('PFR',R`\frac{dC_A}{d\tau}=-k\,C_A\quad\Rightarrow\quad X=1-e^{-k\tau}`)}
<p>\(X\) is conversion, the fraction of A reacted. The product \(k\tau\) is dimensionless (the Damköhler number): reaction speed compared with flow-through speed. If you have worked with enzyme kinetics, this is the low-substrate limit of Michaelis–Menten, where the rate is first order in substrate.</p>`,
 lab:{intro:'Conversion against residence time for the two ideal reactors. Teal is the tube (PFR), orange is the stirred tank (CSTR). The dots mark your current operating point.',
  goal:{text:'With k = 0.50 per minute, find the residence time where the CSTR reaches 90% conversion. Note what the PFR needs for the same job.',ok:p=>Math.abs(p.k-.5)<.001&&Math.abs(p.k*p.tau/(1+p.k*p.tau)-.9)<.004},
  controls:[{k:'k',label:'Rate constant k',min:.05,max:2,step:.05,val:.2,unit:'1/min'},{k:'tau',label:'Residence time τ',min:.5,max:20,step:.1,val:5,unit:'min'}],
  draw(g,p){const P=g.plot(0,20,0,1.05);P.axes('τ (min)','conversion X');g.seg(P.X(0),P.Y(.9),P.X(20),P.Y(.9),g.li,1.5);P.fn(t=>1-Math.exp(-p.k*t),g.ac);P.fn(t=>p.k*t/(1+p.k*t),g.wa);g.seg(P.X(p.tau),P.Y(0),P.X(p.tau),P.Y(1.05),g.mu,1);g.dot(P.X(p.tau),P.Y(1-Math.exp(-p.k*p.tau)),g.ac,5);g.dot(P.X(p.tau),P.Y(p.k*p.tau/(1+p.k*p.tau)),g.wa,5);g.txt('PFR',P.X(19.5),P.Y(1-Math.exp(-p.k*20))-6,g.ac,'right',12);g.txt('CSTR',P.X(19.5),P.Y(p.k*20/(1+p.k*20))+14,g.wa,'right',12)},
  read(p){const d=p.k*p.tau;return [['X in PFR',(100*(1-Math.exp(-d))).toFixed(1)+' %'],['X in CSTR',(100*d/(1+d)).toFixed(1)+' %'],['kτ',d.toFixed(2)]]}},
 worked:{q:'A first-order reaction with k = 0.20 per minute must reach 80% conversion at a feed rate of 100 L/min. What volume is needed as a CSTR, and as a PFR?',steps:[
  R`<p>Rearrange the CSTR result for \(\tau\).</p>${eq('CSTR',R`\tau=\frac{X}{k(1-X)}=\frac{0.8}{(0.20)(0.2)}=20\ \text{min}\quad\Rightarrow\quad V=Q\tau=2000\ \text{L}`)}`,
  R`${eq('PFR',R`\tau=\frac{-\ln(1-X)}{k}=\frac{-\ln0.2}{0.20}=8.05\ \text{min}\quad\Rightarrow\quad V=805\ \text{L}`)}<p>The tube does the job in 40% of the volume. The tank's advantages are elsewhere: easy temperature control, solids handling, simplicity.</p>`]},
 gen(){const k=pick([.05,.1,.2,.4,.5,1]),tau=pick([1,2,4,5,8,10,15]),c=ri(0,1);return {q:'A first-order reaction with k = '+k+' per minute runs in a '+(c?'CSTR':'PFR')+' with residence time '+tau+' min. What is the conversion, in percent?',a:100*(c?k*tau/(1+k*tau):1-Math.exp(-k*tau)),unit:'%',abs:.6,sol:c?R`\(X=k\tau/(1+k\tau)\) with \(k\tau=${sig(k*tau)}\).`:R`\(X=1-e^{-k\tau}\) with \(k\tau=${sig(k*tau)}\).`}},
 keep:['ChemE = balances + thermodynamics + transport + kinetics, applied to unit operations.','Residence time τ = V/Q; the group kτ sets conversion.','For positive-order reactions, plug flow beats a stirred tank of the same size.'],
 paper:'Sketch concentration against position along a PFR, then against time in a batch flask with the same k. Explain to yourself why the two curves are the same shape.'});

/* ---------- S9 ---------- */
const bE=11e9,bL=6,bI=h=>.1*(h/1000)**3/12;
function bDef(x,P,a,I){const b=bL-a;return x<=a?P*b*x*(bL*bL-b*b-x*x)/(6*bL*bE*I):P*a*(bL-x)*(bL*bL-a*a-(bL-x)**2)/(6*bL*bE*I)}
S_({id:'s9',title:'Civil primer: beams and loads',sum:'How a load travels through a beam to its supports, and why depth matters far more than width.',gates:['s6'],
 hook:{q:'You cross a creek on a plank resting on both banks. Where does the plank sag most when you stand on it?',opts:['Near either bank','At mid-span','The same everywhere'],a:1,why:'Bending moment, and with it deflection, is greatest when the load is furthest from both supports. Near a bank almost all your weight goes straight into that support.'},
 figcap:'A simply supported beam with one point load. The supports push back with reactions that depend on where the load sits; the bending moment peaks under the load.',
 fig(g){const x0=g.W*.12,x1=g.W*.88,y=g.H*.3,a=.35,xp=x0+(x1-x0)*a;g.rect(x0,y,x1-x0,12,g.li,g.fg);[[x0],[x1]].forEach(q=>g.poly([[q[0],y+12],[q[0]-12,y+32],[q[0]+12,y+32],[q[0],y+12]],g.fg,2));g.arrow(xp,y-44,xp,y-2,g.wa,4);g.txt('P',xp+8,y-26,g.wa,'left',15);g.arrow(x0,y+62,x0,y+36,g.ac,3);g.arrow(x1,y+62,x1,y+36,g.ac,3);g.txt('R_A = P·b/L',x0-6,y+78,g.ac,'left',12);g.txt('R_B = P·a/L',x1+6,y+78,g.ac,'right',12);
  const yb=g.H-14,hh=g.H*.2;g.poly([[x0,yb],[xp,yb-hh],[x1,yb],[x0,yb]],g.fg,2,g.li);g.txt('M max = P·a·b/L',xp+10,yb-hh+4,g.fg,'left',12);g.txt('a',(x0+xp)/2,y-6,g.mu,'center',13);g.txt('b',(xp+x1)/2,y-6,g.mu,'center',13)},
 idea:R`<p>Civil engineers design things that must stand still for a century: buildings, bridges, dams, pipelines. Structural analysis follows a fixed path from load to safety check.</p>
<p><b>1. Reactions.</b> Treat the beam as a rigid body and apply equilibrium. For a point load \(P\) at distance \(a\) from the left support and \(b\) from the right, on a span \(L\):</p>
${eq('Support reactions',R`R_A=\frac{P\,b}{L}\qquad R_B=\frac{P\,a}{L}`)}
<p><b>2. Internal forces.</b> Cut the beam anywhere and the cut face must carry a shear force and a <b>bending moment</b>. The moment is largest under the load:</p>
${eq('Maximum bending moment',R`M_\text{max}=\frac{P\,a\,b}{L}`)}
<p><b>3. Stress and deflection.</b> Bending stretches the bottom fibres and squeezes the top ones. How well a cross-section resists depends on its <b>second moment of area</b> \(I\).</p>
${eq('Bending stress, rectangular section, mid-span deflection',R`\sigma=\frac{M\,y}{I}\qquad I=\frac{b\,h^{3}}{12}\qquad\delta_\text{mid}=\frac{P\,L^{3}}{48\,E\,I}`)}
<p>Depth \(h\) enters cubed. Doubling the depth of a joist makes it eight times stiffer; doubling its width only twice. That is why joists stand on edge.</p>
<p>Codes limit deflection as well as stress: floors are commonly held to span/360. The wider civil curriculum adds soil mechanics, hydraulics, transportation and construction.</p>`,
 lab:{intro:'A 6 m timber beam, 100 mm wide, carries a point load. Move the load, change its size, and change the beam depth. Deflection is drawn exaggerated.',
  goal:{text:'Carry 10 kN at mid-span within the span/360 limit (16.7 mm) using a beam no deeper than 330 mm.',ok:(p,S)=>p.P===10&&Math.abs(p.a-3)<.05&&p.h<=330&&S.d<=16.67},
  controls:[{k:'a',label:'Load position',min:.5,max:5.5,step:.1,val:2,unit:'m'},{k:'P',label:'Load',min:1,max:20,step:1,val:10,unit:'kN'},{k:'h',label:'Beam depth',min:100,max:400,step:5,val:200,unit:'mm'}],
  draw(g,p,S){const x0=g.W*.1,x1=g.W*.9,y=g.H*.26,X=x=>x0+(x1-x0)*x/bL,I=bI(p.h),th=4+p.h/28,raw=[];let d=0;for(let i=0;i<=60;i++){const x=bL*i/60,v=bDef(x,p.P*1000,p.a,I);d=Math.max(d,v);raw.push([X(x),v])}S.d=d*1000;const k=Math.min(10*(x1-x0)/bL,g.H*.3/Math.max(d,1e-9)),pts=raw.map(q=>[q[0],y+q[1]*k]);
   g.seg(x0,y,x1,y,g.li,1);g.c.lineCap='round';g.poly(pts,S.d>16.67?g.wa:g.ac,th);g.c.lineCap='butt';[x0,x1].forEach(q=>g.poly([[q,y+th/2],[q-11,y+th/2+20],[q+11,y+th/2+20],[q,y+th/2]],g.fg,2));g.arrow(X(p.a),y-46,X(p.a),y-th/2-3,g.fg,3);g.txt(p.P+' kN',X(p.a)+8,y-30,g.fg,'left',12);
   const yb=g.H-8,mm=p.P*p.a*(bL-p.a)/bL,hh=mm/30*g.H*.2;g.poly([[x0,yb],[X(p.a),yb-hh],[x1,yb],[x0,yb]],g.mu,1.5,g.li);g.txt('bending moment, peak '+mm.toFixed(1)+' kN·m',x0,yb-g.H*.2-6,g.mu,'left',11)},
  read:(p,S)=>[['Reactions A, B',(p.P*(bL-p.a)/bL).toFixed(1)+', '+(p.P*p.a/bL).toFixed(1)+' kN'],['Max deflection',S.d.toFixed(1)+' mm'],['Limit span/360',S.d<=16.67?'OK':'exceeded']]},
 worked:{q:'A 12 kN load sits 2 m from the left support of a 6 m simply supported beam. Find both reactions and the maximum bending moment.',steps:[
  R`<p>Take moments about the left support A so that \(R_A\) drops out.</p>${eq('Moments about A',R`R_B(6)-12(2)=0\quad\Rightarrow\quad R_B=4\ \text{kN}`)}${eq('Vertical forces',R`R_A=12-4=8\ \text{kN}`)}<p>The nearer support takes the larger share.</p>`,
  R`<p>Cut the beam just left of the load. The only force to the left is \(R_A\), acting 2 m away.</p>${eq('Maximum moment',R`M_\text{max}=R_A\,a=(8)(2)=16\ \text{kN·m}`)}`]},
 gen(){const L=pick([4,5,6,8,10]),a=ri(1,L-1),P=ri(2,30),m=ri(0,1);return m?{q:'A '+P+' kN point load sits '+a+' m from the left end of a '+L+' m simply supported beam. Find the maximum bending moment.',a:P*a*(L-a)/L,unit:'kN·m',sol:R`\(Pab/L=${P}\cdot${a}\cdot${L-a}/${L}\).`}:{q:'A '+P+' kN point load sits '+a+' m from the left end of a '+L+' m simply supported beam. Find the reaction at the left support.',a:P*(L-a)/L,unit:'kN',sol:R`\(R_A=Pb/L=${P}\cdot${L-a}/${L}\).`}},
 keep:['Loads → reactions → internal moment → stress and deflection.','The nearer support carries more of the load.','Stiffness goes with depth cubed: I = bh³/12.'],
 paper:'Hold a ruler flat between two books and press the middle. Turn it on edge and press again. Then sketch the shear and moment diagrams for a load at one-third span.'});

/* ---------- S10 ---------- */
function ctl(kp,ki){const dt=.02,ys=[];let x1=0,x2=0,x3=0,I=0;for(let i=0;i<=2000;i++){const t=i*dt,e=1-x3,u=kp*e+ki*I,d=t>=20?-.3:0;I+=e*dt;x1+=dt*(-x1+u+d)/3;x2+=dt*(x1-x2)/1;x3+=dt*(x2-x3)/.5;if(!isFinite(x3)||Math.abs(x3)>50){x3=Math.sign(x3)*50}if(i%10===0)ys.push(x3)}return ys}
S_({id:'s10',title:'Systems primer: feedback and control',sum:'Measure, compare, correct. How a control loop holds a setpoint, and what goes wrong with too much gain.',gates:['m7','m8'],
 hook:{q:'Cruise control keeps a car at 100 km/h up and down hills. How?',opts:['It holds the throttle at a fixed position','It measures speed and adjusts the throttle to cancel the error','It predicts hills from a map'],a:1,why:'That is feedback: measure the output, compare with the setpoint, act on the difference. A fixed throttle (open loop) would slow on every climb.'},
 figcap:'A feedback loop. The controller acts on the error between setpoint and measurement; the result is measured and fed back.',
 fig(g){const y=g.H*.4,bx=(x,l)=>{g.rect(x,y-22,g.W*.2,44,g.li,g.fg);g.txt(l,x+g.W*.1,y+5,g.fg,'center',13)},sx=g.W*.14,c1=g.W*.25,c2=g.W*.58,ex=g.W*.92,yb=g.H*.82;g.circ(sx,y,12,g.fg,2);g.txt('−',sx-4,y+26,g.fg,'left',15);g.txt('+',sx-24,y-8,g.fg,'left',13);g.arrow(8,y,sx-12,y,g.fg,2);g.txt('setpoint',8,y-28,g.mu,'left',11);g.arrow(sx+12,y,c1,y,g.fg,2);g.txt('error',sx+14,y-8,g.wa,'left',11);bx(c1,'Controller');g.arrow(c1+g.W*.2,y,c2,y,g.fg,2);bx(c2,'Process');g.arrow(c2+g.W*.2,y,ex,y,g.fg,2);g.txt('output',ex,y-10,g.mu,'right',11);
  const tx=c2+g.W*.26;g.seg(tx,y,tx,yb,g.ac,2);g.seg(tx,yb,sx,yb,g.ac,2);g.arrow(sx,yb,sx,y+12,g.ac,2);g.txt('measurement fed back',(tx+sx)/2,yb-8,g.ac,'center',12)},
 idea:R`<p>Almost nothing engineered runs untended. A <b>control system</b> holds a variable (temperature, speed, level, pH, voltage) at a setpoint despite disturbances, by closing a loop: measure, compare, correct.</p>
${eq('Error',R`e(t)=\text{setpoint}-\text{measurement}`)}
<p>The most common controller combines responses to the present error and to its accumulated past:</p>
${eq('Proportional + integral (PI) control',R`u(t)=K_p\,e(t)+K_i\int_0^{t}e\,dt`)}
<ul><li><b>Proportional</b> action pushes harder the bigger the error. On its own it always leaves a small steady error, the <b>offset</b>, because zero error would mean zero push.</li><li><b>Integral</b> action keeps adding to the output while any error remains, so it removes the offset.</li></ul>
${eq('Offset with proportional-only control (process gain K)',R`\text{offset}=\frac{1}{1+K_p\,K}`)}
<p>The catch: real processes have lags, so the measurement tells you about the past. Push too hard on stale news and the loop overshoots, oscillates, or goes unstable. Tuning is the trade-off between speed and stability. The same theory serves chemical plants, aircraft, amplifiers and robots.</p>`,
 lab:{intro:'A heater loop with three lags, asked to step from 0 to 1. At t = 20 s a disturbance hits (a door opens). Tune the two gains.',
  goal:{text:'Reach the setpoint with under 10% overshoot, and be back within 2% of it both before the disturbance and by the end.',ok:(p,S)=>S.os<10&&S.e1<.02&&S.e2<.02},
  controls:[{k:'kp',label:'Proportional gain Kp',min:0,max:20,step:.1,val:1},{k:'ki',label:'Integral gain Ki',min:0,max:2,step:.02,val:0}],
  draw(g,p,S){const ys=ctl(p.kp,p.ki),P=g.plot(0,40,0,2);P.axes('t (s)','output');g.seg(P.X(0),P.Y(1),P.X(40),P.Y(1),g.fg,1.5);g.seg(P.X(20),P.Y(0),P.X(20),P.Y(2),g.li,1.5);g.txt('disturbance',P.X(20)+4,P.Y(1.9),g.mu,'left',11);g.txt('setpoint',P.X(39.5),P.Y(1)-5,g.fg,'right',11);
   g.poly(ys.map((y,i)=>[P.X(i*.2),clamp(P.Y(y),-10,g.H+10)]),g.ac,2.5);S.os=Math.max(0,100*(Math.max(...ys.slice(0,100))-1));S.e1=Math.abs(1-ys[99]);S.e2=Math.abs(1-ys[200]);S.un=Math.max(...ys.map(Math.abs))>20},
  read:(p,S)=>[['Overshoot',S.un?'unstable':S.os.toFixed(1)+' %'],['Error at 20 s',S.un?'—':(100*S.e1).toFixed(1)+' %'],['Error at 40 s',S.un?'—':(100*S.e2).toFixed(1)+' %']]},
 worked:{q:'A process with gain K = 1 is run under proportional-only control with Kp = 4. The setpoint is stepped to 1. Where does the output settle, and what is the offset?',steps:[
  R`<p>At steady state the output equals process gain times controller output: \(y=K\,K_p\,(1-y)\).</p>${eq('Solve for y',R`y=\frac{K_pK}{1+K_pK}=\frac{4}{5}=0.80`)}`,
  R`${eq('Offset',R`1-0.80=0.20=\frac{1}{1+K_pK}`)}<p>Raising \(K_p\) shrinks the offset but never removes it, and eventually costs stability. Integral action removes it outright.</p>`]},
 gen(){const kp=pick([1,2,3,4,5,8,9]),K=pick([.5,1,2]);return {q:'A process with steady-state gain K = '+K+' is under proportional-only control with Kp = '+kp+'. What is the steady-state offset as a percentage of a setpoint step?',a:100/(1+kp*K),unit:'%',tol:.03,sol:R`\(100/(1+${kp}\times${K})\).`}},
 keep:['Feedback = measure, compare with setpoint, act on the error.','P alone leaves an offset; I removes it.','More gain is faster until lag makes the loop oscillate.'],
 paper:'Draw the block diagram for your home heating: setpoint, thermostat, furnace, house, sensor. Mark the disturbances (outside temperature, doors) and where each enters the loop.'});

/* ---------- S11 ---------- */
S_({id:'s11',title:'Design, risk and the factor of safety',sum:'Why a safety factor alone does not guarantee safety, and how reducing variation buys reliability.',gates:['m10','s6'],
 hook:{q:'A bracket is designed with an average strength twice the average load. Is it certain never to fail?',opts:['Yes, a factor of 2 guarantees it','No, it depends on how much load and strength vary','Only if it is made of steel'],a:1,why:'Loads and strengths are distributions, not single numbers. Failure happens in the region where an unusually high load meets an unusually weak part. Wide distributions overlap even with a large average margin.'},
 idea:R`<p>Design is a loop: define the need, set requirements, generate concepts, analyse, build, test, and go round again. At each pass the engineer trades performance against cost, weight, schedule and risk. Risk is where the statistics from the math unit meet the mechanics from this one.</p>
${eq('Factor of safety',R`\text{FS}=\frac{\text{mean strength}}{\text{mean load}}`)}
<p>A factor of safety is a ratio of averages. What matters for failure is the <b>margin</b>, strength minus load, and how uncertain that margin is. If both are roughly normal and independent, the margin is normal too:</p>
${eq('Reliability index',R`\beta=\frac{\mu_S-\mu_L}{\sqrt{\sigma_S^{2}+\sigma_L^{2}}}\qquad P_\text{fail}=\Phi(-\beta)`)}
<p>\(\beta\) is the margin measured in its own standard deviations. \(\beta=3\) gives about 1 failure in 740; \(\beta=4.75\) about 1 in a million.</p>
<p>Two routes raise \(\beta\): add material (raise the mean strength), or <b>reduce variation</b> in the material, the process and the load. The second is usually cheaper and lighter, and it is the engineering argument for quality control.</p>
<p>Tools such as FMEA apply the same thinking qualitatively: list how each element can fail, rate severity, occurrence and detection, and work on the worst first. And because engineered things can hurt people, the profession carries a duty of care that outranks cost and schedule.</p>`,
 lab:{intro:'Mean load is fixed at 100. The grey curve is load, the teal curve is strength. Failures come from the overlap region.',
  goal:{text:'Get the failure probability below 1 in a million without exceeding a safety factor of 2.0.',ok:p=>p.fs<=2&&(p.fs*100-100)/Math.hypot(p.ss,p.sl)>=4.754},
  controls:[{k:'fs',label:'Factor of safety',min:1,max:3,step:.05,val:1.5},{k:'sl',label:'Load variation σ',min:2,max:30,step:1,val:20},{k:'ss',label:'Strength variation σ',min:2,max:40,step:1,val:25}],
  draw(g,p){const ms=p.fs*100,ym=Math.max(pdf(100,100,p.sl),pdf(ms,ms,p.ss))*1.15,P=g.plot(0,400,0,ym);g.c.fillStyle=g.wa;g.c.beginPath();g.c.moveTo(P.X(0),P.Y(0));for(let i=0;i<=200;i++){const x=2*i;g.c.lineTo(P.X(x),P.Y(Math.min(pdf(x,100,p.sl),pdf(x,ms,p.ss))))}g.c.lineTo(P.X(400),P.Y(0));g.c.fill();
   P.axes('load or strength','',{yt:[]});P.fn(x=>pdf(x,100,p.sl),g.mu,2.5);P.fn(x=>pdf(x,ms,p.ss),g.ac,2.5);g.txt('load',P.X(100),P.Y(pdf(100,100,p.sl))-5,g.mu,'center',12);g.txt('strength',P.X(ms),P.Y(pdf(ms,ms,p.ss))-5,g.ac,'center',12)},
  read(p){const b=(p.fs*100-100)/Math.hypot(p.ss,p.sl),pf=Qtail(b);return [['Reliability index β',b.toFixed(2)],['P(failure)',pf>=.5?'50 %':pf>1e-3?(pf*100).toFixed(2)+' %':'1 in '+sig(1/pf,2)],['Mean strength',(p.fs*100).toFixed(0)]]}},
 worked:{q:'Load on a part averages 100 with σ = 10. Strength averages 160 with σ = 15. Find the factor of safety and the reliability index.',steps:[
  R`${eq('Factor of safety',R`\text{FS}=\frac{160}{100}=1.6`)}`,
  R`${eq('Reliability index',R`\beta=\frac{160-100}{\sqrt{15^{2}+10^{2}}}=\frac{60}{18.0}=3.33`)}<p>That is roughly 1 failure in 2300. Halving both standard deviations doubles \(\beta\) to 6.7 with no extra material.</p>`]},
 gen(){const ml=pick([50,100,200]),fs=pick([1.4,1.5,1.8,2,2.5]),sl=ml*pick([.05,.1,.15]),ss=ml*fs*pick([.05,.08,.1]);return {q:'Load: mean '+ml+', σ = '+sig(sl)+'. Strength: mean '+sig(ml*fs)+', σ = '+sig(ss)+'. Find the reliability index β.',a:(ml*fs-ml)/Math.hypot(sl,ss),tol:.03,sol:R`Margin ${sig(ml*fs-ml)} divided by \(\sqrt{${sig(ss)}^2+${sig(sl)}^2}=${sig(Math.hypot(sl,ss))}\).`}},
 keep:['A factor of safety compares averages; failure lives in the tails.','β = margin ÷ its standard deviation.','Cutting variation raises reliability without adding material.'],
 paper:'Pick a simple product you own that has failed (a zip, a hinge, a charger cable). Sketch it and write three failure modes with a cause and an effect for each, FMEA style.'});
})();
