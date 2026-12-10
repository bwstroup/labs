'use strict';
/* Stage 2: chemical engineering deep dive. One lesson per core course of the degree, eight lessons and a capstone:
   material balances with recycle, energy balances, phase equilibrium, flow and heat exchange, separations,
   reaction engineering, process control, safety and cost, then a whole small flowsheet balanced end to end.
   Stage 3 turns each of these into a full sequence. Examples are general, not tied to any one employer's plant. */
(function(){
const CH=l=>{l.u='chem';LESSONS.push(l)};

/* ---------- shared: recycle loop with purge (CH1 and the capstone) ---------- */
const XI0=.02; // inert fraction in the fresh feed
function loop(X,p,FA){ // FA = fresh A, kmol/h. Separator removes all B; unreacted A and all inerts go back, a fraction p is purged.
 const Ain=FA/(1-(1-p)*(1-X)),I=FA*XI0/(1-XI0)/p,B=X*Ain,unA=(1-X)*Ain;
 return {Ain,I,B,unA,recA:(1-p)*unA,recI:(1-p)*I,purA:p*unA,purI:p*I,yield:B/FA,xin:I/(Ain+I)}}

/* ---------- CH1 ---------- */
CH({id:'ch1',title:'Material balances: recycle and purge',sum:'Why plants send unreacted feed round again, and why every recycle loop needs a small leak to stop impurities piling up.',gates:['s4','s8'],
 hook:{q:'A reactor converts only 25% of its feed per pass. The unreacted feed is separated and sent back, round and round. Overall, how much of the fresh feed becomes product?',opts:['25%','About 50%','Nearly 100%'],a:2,why:'With a perfect separator and no losses, the only way out for the reactant is to react, so in the long run all of it does. The price is a big loop: the reactor has to handle four times the fresh feed.'},
 figcap:'A reactor with recycle. Fresh feed mixes with the recycle, the reactor converts part of it, a separator takes the product off, and the rest goes back. A small purge bleeds off part of the recycle so inert impurities cannot build up.',
 fig(g){const y=g.H*.42,bx=(x,w,l,c)=>{g.rect(x,y-20,w,40,c||g.sf,g.fg);g.txt(l,x+w/2,y+5,g.fg,'center',12)},W=g.W;
  g.arrow(W*.02,y,W*.12,y,g.fg,2.5);g.txt('fresh feed',W*.02,y-10,g.mu,'left',11);g.circ(W*.15,y,14,g.fg,2);g.txt('+',W*.15,y+5,g.fg,'center',14);g.arrow(W*.15+14,y,W*.25,y,g.fg,2.5);bx(W*.25,W*.17,'reactor',g.li);
  g.arrow(W*.42,y,W*.52,y,g.fg,2.5);bx(W*.52,W*.17,'separator',g.li);g.arrow(W*.69,y,W*.82,y,g.ac,2.5);g.txt('product',W*.83,y+4,g.ac,'left',12);
  const yr=g.H*.82;g.seg(W*.605,y+20,W*.605,yr,g.wa,2.5);g.seg(W*.605,yr,W*.15,yr,g.wa,2.5);g.arrow(W*.15,yr,W*.15,y+15,g.wa,2.5);g.txt('recycle',W*.38,yr-8,g.wa,'center',12);
  g.arrow(W*.45,yr,W*.45,g.H-4,g.wa,2);g.txt('purge',W*.45+6,g.H-8,g.wa,'left',11)},
 idea:R`<p>Every chemical engineering calculation starts the way the survey lesson did: draw a boundary and count. For a steady process nothing accumulates, so what goes in must come out or be made or used up by reaction.</p>
${eq('General balance on a species',R`\text{in}-\text{out}+\text{generated}-\text{consumed}=\text{accumulation}=0\ \text{(steady)}`)}
<p>Reactors rarely convert everything in one pass, because the last few per cent take the longest (the conversion curves in the Chemical primer). So plants <b>recycle</b>: separate the unreacted feed and send it back. Draw the boundary around the whole plant and the recycle disappears from the balance; draw it around the reactor and the recycle is a stream like any other. Solving a flowsheet means choosing boundaries cleverly.</p>
<p>Recycle has a catch. Anything that enters and cannot leave, such as an inert impurity in the feed, piles up until the loop is mostly inert. A <b>purge</b> removes a fraction \(p\) of the recycle. At steady state, the purge must remove exactly what the feed brings in:</p>
${eq('Inert balance around the whole plant',R`F\,x_{I,0}=p\,I_\text{loop}\quad\Rightarrow\quad I_\text{loop}=\frac{F\,x_{I,0}}{p}`)}
<p>The purge also throws away some reactant. With single-pass conversion \(X\), a balance on the reactant gives the overall yield:</p>
${eq('Overall yield with recycle and purge',R`\text{yield}=\frac{X}{X+p\,(1-X)}`)}
<p>Small purge: little reactant lost, but inerts crowd the reactor. Large purge: clean loop, wasted feed. Choosing \(p\) is a trade-off, and so is \(X\): high single-pass conversion needs a bigger reactor but a smaller recycle.</p>`,
 lab:{intro:'98 kmol/h of fresh reactant arrives with 2% inert gas. Set the reactor’s single-pass conversion and the fraction of the recycle that is purged. Stream widths follow the flows.',
  goal:{text:'Get an overall yield of at least 95% while keeping inerts below 10% of the reactor feed.',ok:p=>{const s=loop(p.X,p.p,98);return s.yield>=.95&&s.xin<.10}},
  controls:[{k:'X',label:'Single-pass conversion',min:.1,max:.95,step:.05,val:.5,fmt:v=>Math.round(v*100)+' %'},{k:'p',label:'Purge fraction',min:.01,max:.5,step:.01,val:.05,fmt:v=>Math.round(v*100)+' %'}],
  draw(g,p){const s=loop(p.X,p.p,98),W=g.W,y=g.H*.38,yr=g.H*.78,sc=v=>clamp(v/40,1,16);
   g.seg(W*.04,y,W*.2,y,g.fg,sc(100));g.seg(W*.2,y,W*.42,y,g.fg,sc(s.Ain+s.I));g.rect(W*.26,y-22,W*.12,44,g.li,g.fg);g.txt('reactor',W*.32,y+4,g.fg,'center',12);
   g.seg(W*.42,y,W*.56,y,g.fg,sc(s.Ain+s.I));g.rect(W*.5,y-22,W*.12,44,g.li,g.fg);g.txt('separator',W*.56,y+4,g.fg,'center',11);g.seg(W*.62,y,W*.96,y,g.ac,sc(s.B));g.txt('product '+sig(s.B,3),W*.95,y-12,g.ac,'right',12);
   g.seg(W*.56,y+22,W*.56,yr,g.wa,sc(s.unA+s.I));g.seg(W*.56,yr,W*.2,yr,g.wa,sc(s.recA+s.recI));g.seg(W*.2,yr,W*.2,y,g.wa,sc(s.recA+s.recI));g.txt('recycle '+sig(s.recA+s.recI,3),W*.38,yr-12,g.wa,'center',12);
   g.seg(W*.46,yr,W*.46,g.H-6,g.wa,sc(s.purA+s.purI));g.txt('purge '+sig(s.purA+s.purI,3),W*.48,g.H-8,g.wa,'left',11);g.txt('fresh 100',W*.04,y-12,g.fg,'left',12);g.txt('kmol/h',W*.96,g.H-8,g.mu,'right',11)},
  read(p){const s=loop(p.X,p.p,98);return [['Overall yield',(100*s.yield).toFixed(1)+' %'],['Inerts at reactor',(100*s.xin).toFixed(1)+' %'],['Reactor feed',sig(s.Ain+s.I,3)+' kmol/h']]}},
 worked:{q:'A reactor converts 25% of A per pass. All unreacted A is recycled and there are no impurities, so no purge. For 100 kmol/h of fresh A, what are the reactor feed and the recycle?',steps:[
  R`<p>Boundary around the whole plant: A can only leave as product, so all 100 kmol/h react.</p>${eq('Overall',R`\text{product}=100\ \text{kmol/h}`)}`,
  R`<p>Boundary around the reactor: 25% of the reactor feed \(R_f\) reacts, and that must equal 100.</p>${eq('Reactor',R`0.25\,R_f=100\quad\Rightarrow\quad R_f=400\ \text{kmol/h}\qquad\text{recycle}=400-100=300\ \text{kmol/h}`)}<p>The reactor and separator must be sized for four times the fresh feed. That is the cost of low conversion per pass.</p>`]},
 gen(){const c=ri(0,1);if(c){const X=pick([.2,.25,.4,.5,.8]),F=pick([50,100,200]);return {q:'No purge, perfect separator. Single-pass conversion '+X*100+'%, fresh feed '+F+' kmol/h. What is the flow into the reactor?',a:F/X,unit:'kmol/h',sol:'All fresh A reacts overall, so X × reactor feed = '+F+'.'}}
  const X=pick([.2,.3,.5,.7,.9]),p=pick([.01,.02,.05,.1,.2]);return {q:'Single-pass conversion '+X*100+'%, purge fraction '+p*100+'% of the recycle. What overall yield of the fresh reactant do you get, in per cent?',a:100*X/(X+p*(1-X)),unit:'%',tol:.005,sol:'yield = X / (X + p(1 − X)).'}},
 keep:['Steady state: in − out + generated − consumed = 0, for any boundary you draw.','Recycle turns low single-pass conversion into high overall yield, at the cost of a bigger loop.','Anything that cannot leave must be purged: purge × loop inerts = feed inerts.'],
 paper:'Draw the recycle loop. Put a dashed boundary around the whole plant and another around the reactor. Write one balance for each and check they agree.'});

/* ---------- CH2 ---------- */
const DH=100,RCP=4.0; // kJ/mol released, kJ/(L·K)
CH({id:'ch2',title:'Energy balances: heat of reaction and runaway',sum:'Where a reaction’s heat goes, how hot an uncooled reactor gets, and why concentration is a safety setting.',gates:['ch1','s5'],
 hook:{q:'An exothermic reaction runs in water with no cooling. You double the starting concentration of the reactant. The temperature rise…',opts:['Stays the same','Doubles','Quadruples'],a:1,why:'Twice the reactant releases twice the heat into roughly the same mass of water, so the adiabatic temperature rise doubles. Faster reaction at the higher temperature makes it feel worse, but the energy balance itself is linear in concentration.'},
 figcap:'An energy balance on a reactor. Heat released by reaction either leaves through cooling or warms the contents. With no cooling (adiabatic), all of it goes into temperature.',
 fig(g){const cx=g.W*.42,cy=g.H*.5,w=g.W*.26,h=g.H*.56;g.rect(cx-w/2,cy-h/2,w,h,g.li,g.fg);g.txt('reacting mixture',cx,cy+4,g.fg,'center',12);
  g.arrow(cx-w/2-g.W*.16,cy-h/4,cx-w/2,cy-h/4,g.fg,2.5);g.txt('feed at T₀',cx-w/2-g.W*.16,cy-h/4-8,g.mu,'left',11);g.arrow(cx+w/2,cy+h/4,cx+w/2+g.W*.16,cy+h/4,g.fg,2.5);g.txt('out at T',cx+w/2+g.W*.16,cy+h/4-8,g.mu,'right',11);
  g.arrow(cx,cy-h/2+6,cx,cy-h/2-26,g.wa,3);g.txt('heat released: −ΔH × moles reacted',cx+8,cy-h/2-14,g.wa,'left',11);g.arrow(cx+w/2,cy-h/4,cx+w/2+g.W*.12,cy-h/4,g.ac,2.5);g.txt('cooling Q',cx+w/2+g.W*.12,cy-h/4-8,g.ac,'right',11)},
 idea:R`<p>Energy is conserved just like mass. For a steady flowing process the energy balance is written in <b>enthalpy</b> \(H\), which bundles internal energy with the work of pushing fluid in and out:</p>
${eq('Steady-flow energy balance (ignoring kinetic and potential energy)',R`\sum_\text{out}\dot n\,h-\sum_\text{in}\dot n\,h=\dot Q-\dot W_s`)}
<p>A reaction has a <b>heat of reaction</b> \(\Delta H_r\): negative for exothermic reactions, which release heat. Your biochemistry background knows this as the enthalpy term in \(\Delta G=\Delta H-T\Delta S\); here we care about where those joules physically go.</p>
<p>If the reactor has no cooling, all the heat warms the mixture. For a liquid with reactant concentration \(C_{A0}\) and heat capacity per volume \(\rho c_p\), converting a fraction \(X\):</p>
${eq('Adiabatic temperature rise',R`\Delta T_\text{ad}=\frac{(-\Delta H_r)\,C_{A0}\,X}{\rho\,c_p}`)}
<p>This is the number every process safety review asks for first. If the cooling fails, the batch will heat by \(\Delta T_\text{ad}\). Since reaction rates roughly double every 10 °C, a hotter batch reacts faster and releases heat faster still: <b>thermal runaway</b>. The simplest defences are in this equation: dilute the feed (lower \(C_{A0}\)), start colder, or add the reactant slowly so it is consumed as it arrives.</p>`,
 lab:{intro:'An uncooled reactor runs a reaction releasing 100 kJ/mol in a water-like solvent (ρcp = 4.0 kJ/(L·K)). Below 120 °C at the outlet the reaction does not finish; above 150 °C the solvent boils. More concentration means more product per litre.',
  goal:{text:'Run at the highest feed concentration that keeps the outlet between 120 °C and 150 °C.',ok:p=>{const T=p.T0+DH*p.C/RCP;return Math.abs(p.C-5)<.001&&T>=120&&T<=150}},
  controls:[{k:'T0',label:'Feed temperature',min:10,max:100,step:5,val:60,unit:'°C'},{k:'C',label:'Feed concentration',min:.25,max:6,step:.25,val:1,unit:'mol/L'}],
  draw(g,p){const P=g.plot(0,1,0,200);P.axes('conversion X','temperature (°C)');g.c.globalAlpha=.25;g.rect(P.X(0),P.Y(150),P.X(1)-P.X(0),P.Y(120)-P.Y(150),g.gd);g.c.globalAlpha=1;
   g.txt('finishes, does not boil',P.X(.02),P.Y(150)+14,g.mu,'left',11);g.seg(P.X(0),P.Y(150),P.X(1),P.Y(150),g.wa,1.5);g.txt('boils',P.X(1)-4,P.Y(150)-6,g.wa,'right',11);
   P.fn(x=>Math.min(p.T0+DH*p.C*x/RCP,210),g.ac);const T=p.T0+DH*p.C/RCP;g.dot(P.X(1),P.Y(Math.min(T,200)),T>150||T<120?g.wa:g.gd,7)},
  read(p){const T=p.T0+DH*p.C/RCP;return [['ΔT adiabatic',sig(DH*p.C/RCP,3)+' K'],['Outlet',sig(T,3)+' °C'],['Status',T>150?'boils':T<120?'does not finish':'in range']]}},
 worked:{q:'A 2.0 mol/L reactant releases 50 kJ/mol in water (ρcp = 4.18 kJ/(L·K)). What is the adiabatic temperature rise at full conversion? If the batch starts at 80 °C, does it reach 100 °C?',steps:[
  R`${eq('Rise',R`\Delta T_\text{ad}=\frac{(50)(2.0)(1)}{4.18}=23.9\ \text{K}`)}`,
  R`<p>80 + 23.9 = 103.9 °C. Yes: with no cooling the water boils. Halving the concentration would cap it at 92 °C. That is why recipes add reactive ingredients slowly.</p>`]},
 gen(){const H=pick([20,50,80,120]),C=pick([.5,1,2,3]),X=pick([.5,.8,1]),cp=pick([3.5,4,4.18]);return {q:'A reaction releases '+H+' kJ/mol. Feed concentration '+C+' mol/L, conversion '+X*100+'%, ρcp = '+cp+' kJ/(L·K). What is the adiabatic temperature rise?',a:H*C*X/cp,unit:'K',sol:'ΔT = (−ΔH) C X / ρcp.'}},
 keep:['Energy balances count enthalpy in and out, plus heat and shaft work.','ΔT_ad = (−ΔH) C X / ρcp: the first safety number for any exothermic step.','Dilution, colder feed and slow addition all lower the worst case.'],
 paper:'Pick a reaction from your own chemistry background with a known ΔH. Work out its adiabatic rise at 1 mol/L in water and decide whether it needs a cooling plan.'});

/* ---------- CH3 ---------- */
const ANT={b:[6.90565,1211.033,220.79],t:[6.95464,1344.8,219.482]};
const Ps=(c,T)=>10**(c[0]-c[1]/(T+c[2])); // mmHg, °C
const solveT=f=>{let lo=40,hi=160;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(f(m)>0)hi=m;else lo=m}return (lo+hi)/2};
const Tbub=x=>solveT(T=>x*Ps(ANT.b,T)+(1-x)*Ps(ANT.t,T)-760),Tdew=y=>solveT(T=>1/760-(y/Ps(ANT.b,T)+(1-y)/Ps(ANT.t,T)));
const xAt=T=>(760-Ps(ANT.t,T))/(Ps(ANT.b,T)-Ps(ANT.t,T)),yAt=T=>xAt(T)*Ps(ANT.b,T)/760;
function phase(z,T){const tb=Tbub(z),td=Tdew(z);if(T<tb)return {ph:'all liquid',x:z,y:null,v:0};if(T>td)return {ph:'all vapour',x:null,y:z,v:1};const x=xAt(T),y=yAt(T);return {ph:'two phases',x,y,v:y-x>1e-9?(z-x)/(y-x):0}}
CH({id:'ch3',title:'Phase equilibrium: when a mixture boils',sum:'Why a mixture boils over a range of temperatures, and why its vapour is richer in the lighter liquid. The idea under every distillation column.',gates:['ch2'],
 hook:{q:'A 50/50 mix of benzene (boils at 80 °C) and toluene (boils at 111 °C) is heated. When it first starts to boil, the vapour bubbles are…',opts:['50/50, like the liquid','Richer in benzene','Richer in toluene'],a:1,why:'Benzene is more volatile: at any temperature it has the higher vapour pressure, so it makes up more of the vapour. Here the first bubbles are about 71% benzene. Separate that vapour, condense it, boil it again, and it gets purer each time. That is distillation.'},
 figcap:'A T-x-y diagram for benzene and toluene at 1 atm. Below the lower curve (bubble points) the mixture is all liquid; above the upper curve (dew points) it is all vapour; between them it splits into a liquid and a vapour of different compositions.',
 fig(g){const P=g.plot(0,1,75,115);P.axes('mole fraction benzene','T (°C)');P.fn(Tbub,g.ac);P.fn(Tdew,g.wa);g.txt('bubble curve',P.X(.55),P.Y(Tbub(.55))+16,g.ac,'left',11);g.txt('dew curve',P.X(.45),P.Y(Tdew(.45))-8,g.wa,'left',11);
  const T=95,x=xAt(T),y=yAt(T);g.seg(P.X(x),P.Y(T),P.X(y),P.Y(T),g.fg,1.5);g.dot(P.X(x),P.Y(T),g.ac,5);g.dot(P.X(y),P.Y(T),g.wa,5);g.txt('liquid',P.X(x)-4,P.Y(T)-6,g.ac,'right',11);g.txt('vapour',P.X(y)+4,P.Y(T)-6,g.wa,'left',11)},
 idea:R`<p>Each pure liquid has a <b>vapour pressure</b> \(P^{sat}(T)\) that rises steeply with temperature; it boils when that pressure reaches the surroundings’ pressure. Engineers fit it with the Antoine equation:</p>
${eq('Antoine equation (P in mmHg, T in °C)',R`\log_{10}P^{sat}=A-\frac{B}{T+C}`)}
<p>For a mixture of similar molecules, <b>Raoult’s law</b> says each one contributes its vapour pressure in proportion to its share of the liquid. The vapour composition follows from each partial pressure over the total:</p>
${eq("Raoult's law",R`y_i\,P=x_i\,P_i^{sat}(T)\qquad \sum_i x_i\,P_i^{sat}(T)=P\ \text{at the bubble point}`)}
<p>The ratio of the two vapour pressures is the <b>relative volatility</b> \(\alpha\). The larger it is, the more the vapour is enriched and the easier the separation. For benzene and toluene \(\alpha\approx2.4\).</p>
${eq('Relative volatility',R`\alpha=\frac{P_1^{sat}}{P_2^{sat}}\qquad y=\frac{\alpha\,x}{1+(\alpha-1)\,x}`)}
<p>Between the bubble and dew curves a mixture splits into two phases. A horizontal line at that temperature (a <b>tie line</b>) gives the liquid and vapour compositions, and the <b>lever rule</b> gives how much of each:</p>
${eq('Lever rule: fraction vaporised',R`\frac{V}{F}=\frac{z-x}{y-x}`)}
<p>Real mixtures often bend away from Raoult’s law (ethanol and water form an azeotrope that distillation alone cannot pass). That is the thermodynamics sequence of Stage 3.</p>`,
 lab:{intro:'Benzene and toluene at 1 atm. Set the overall composition and the temperature; the dot shows where you are. In the two-phase zone the tie line shows the liquid and vapour that coexist.',
  goal:{text:'Find the temperature at which a 40% benzene liquid first starts to boil (within 0.3 °C), and read the vapour composition there.',ok:p=>Math.abs(p.z-.4)<.001&&Math.abs(p.T-Tbub(.4))<=.3},
  controls:[{k:'z',label:'Overall benzene fraction',min:0,max:1,step:.05,val:.7,fmt:v=>v.toFixed(2)},{k:'T',label:'Temperature',min:75,max:115,step:.5,val:105,unit:'°C'}],
  draw(g,p){const P=g.plot(0,1,75,115);P.axes('mole fraction benzene','T (°C)');P.fn(Tbub,g.ac);P.fn(Tdew,g.wa);const s=phase(p.z,p.T);
   if(s.ph==='two phases'){g.seg(P.X(s.x),P.Y(p.T),P.X(s.y),P.Y(p.T),g.fg,2);g.dot(P.X(s.x),P.Y(p.T),g.ac,6);g.dot(P.X(s.y),P.Y(p.T),g.wa,6)}g.dot(P.X(p.z),P.Y(p.T),g.fg,7);g.txt(s.ph,P.X(p.z)+(p.z>.6?-10:10),P.Y(p.T)-10,g.fg,p.z>.6?'right':'left',12)},
  read(p){const s=phase(p.z,p.T);return [['Phase',s.ph],['Liquid x',s.x==null?'none':s.x.toFixed(3)],['Vapour y',s.y==null?'none':s.y.toFixed(3)],['Bubble point',Tbub(p.z).toFixed(1)+' °C'],['Fraction vapour',(100*s.v).toFixed(0)+' %']]}},
 worked:{q:'At 95 °C benzene’s vapour pressure is 1176 mmHg and toluene’s is 477 mmHg. A liquid with 40% benzene sits at 95 °C. What total pressure makes it boil, and what is the first vapour’s composition?',steps:[
  R`${eq('Bubble pressure',R`P=x_bP_b^{sat}+x_tP_t^{sat}=(0.40)(1176)+(0.60)(477)=470+286=757\ \text{mmHg}`)}<p>Almost exactly 1 atm (760 mmHg), so 95 °C is close to this liquid’s normal bubble point.</p>`,
  R`${eq('Vapour',R`y_b=\frac{x_bP_b^{sat}}{P}=\frac{470}{757}=0.62`)}<p>40% benzene in the liquid gives 62% in the first vapour.</p>`]},
 gen(){const c=ri(0,1);if(c){const a=pick([1.5,2,2.4,3,4]),x=pick([.1,.2,.3,.5,.7]);return {q:'Relative volatility α = '+a+'. A liquid has x = '+x+' of the lighter component. What is the vapour fraction y in equilibrium with it?',a:a*x/(1+(a-1)*x),unit:'',tol:.01,sol:'y = αx / (1 + (α − 1)x).'}}
  const Pb=pick([900,1000,1176,1300]),Pt=pick([380,420,477,520]),x=pick([.2,.3,.4,.5,.6]);return {q:'Raoult’s law: P_b^sat = '+Pb+' mmHg, P_t^sat = '+Pt+' mmHg, liquid x_b = '+x+'. What total pressure (mmHg) is the bubble point at this temperature?',a:x*Pb+(1-x)*Pt,unit:'mmHg',tol:.005,sol:'P = x_b P_b + (1 − x_b) P_t.'}},
 keep:['Raoult: each component’s partial pressure is x × P^sat.','The vapour is richer in the more volatile component; α measures by how much.','Between bubble and dew curves: tie line for compositions, lever rule for amounts.'],
 paper:'Sketch a T-x-y diagram from memory. Mark a 30% feed, heat it until half is vapour, and show the tie line and the lever arms.'});

/* ---------- CH4 ---------- */
const HX={Ch:2,Cc:4,Th:150,Tc:20,U:.5}; // kW/K, kW/K, °C, °C, kW/(m²·K)
function hx(A,counter){const Cmin=HX.Ch,Cr=HX.Ch/HX.Cc,N=HX.U*A/Cmin,eps=counter?(1-Math.exp(-N*(1-Cr)))/(1-Cr*Math.exp(-N*(1-Cr))):(1-Math.exp(-N*(1+Cr)))/(1+Cr),q=eps*Cmin*(HX.Th-HX.Tc);return {eps,q,tho:HX.Th-q/HX.Ch,tco:HX.Tc+q/HX.Cc}}
const AMIN=(()=>{let lo=0,hi=100;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(hx(m,1).tho>60)lo=m;else hi=m}return Math.ceil(hi/.5-1e-9)*.5})();
CH({id:'ch4',title:'Moving fluids and heat: pipes, pumps and exchangers',sum:'What it costs to push a liquid through a pipe, and how a heat exchanger moves heat from one stream to another. Why the two streams should run in opposite directions.',gates:['ch3','me8'],
 hook:{q:'Hot oil at 150 °C must be cooled by water at 20 °C in a tube-in-tube exchanger. Which arrangement can cool the oil further?',opts:['Both fluids flowing the same way (co-flow)','Fluids flowing in opposite directions (counter-flow)','It makes no difference'],a:1,why:'In co-flow both streams head towards a common temperature, and the oil can never get colder than the water’s exit. In counter-flow the oil leaves where the cold water enters, so it can approach 20 °C. Counter-flow also needs less area for the same job.'},
 figcap:'Temperatures along a counter-flow exchanger. The hot stream (orange) cools from left to right; the cold stream (teal) enters on the right and warms as it flows left. The gap between them stays fairly even.',
 fig(g){const P=g.plot(0,1,0,160);P.axes('position along exchanger','T (°C)');const r=hx(16,1);P.fn(x=>HX.Th-(HX.Th-r.tho)*x,g.wa);P.fn(x=>r.tco-(r.tco-HX.Tc)*x,g.ac);g.txt('hot in 150',P.X(0)+4,P.Y(150)-6,g.wa,'left',11);g.txt('cold in 20',P.X(1)-4,P.Y(20)-6,g.ac,'right',11)},
 idea:R`<p><b>Pipes and pumps.</b> Friction in a pipe costs pressure. The Darcy–Weisbach equation gives the drop over length \(L\) for a fluid of density \(\rho\) moving at speed \(v\) in a pipe of diameter \(D\); the friction factor \(f\) is about 0.02 for turbulent flow in clean steel.</p>
${eq('Pressure drop and pump power',R`\Delta P=f\,\frac{L}{D}\,\frac{\rho v^{2}}{2}\qquad P_\text{pump}=\frac{Q\,\Delta P}{\eta}`)}
<p>At a fixed flow \(Q\), speed goes as \(1/D^{2}\), so pressure drop goes as \(1/D^{5}\). Halving the pipe diameter costs 32 times the pumping power. Plants choose an <b>economic diameter</b> where pipe cost (rising with \(D\)) and pumping cost (falling fast) balance.</p>
<p><b>Heat exchangers.</b> Heat flows from hot to cold through a wall. The overall coefficient \(U\) sums the resistances of both films and the wall; the area \(A\) is what you buy. Because the temperature gap changes along the exchanger, the right average is the <b>log-mean temperature difference</b>:</p>
${eq('Exchanger design equation',R`\dot Q=U\,A\,\Delta T_\text{lm}\qquad \Delta T_\text{lm}=\frac{\Delta T_1-\Delta T_2}{\ln(\Delta T_1/\Delta T_2)}`)}
<p>\(\Delta T_1\) and \(\Delta T_2\) are the gaps at the two ends. Each stream’s own balance, \(\dot Q=\dot m\,c_p\,\Delta T\), ties its inlet and outlet. When outlets are unknown, engineers use the <b>effectiveness</b> \(\varepsilon\), the fraction of the largest possible heat transfer that the exchanger achieves, which depends only on \(\text{NTU}=UA/C_\text{min}\) and the flow arrangement.</p>`,
 lab:{intro:'Oil (2 kW/K) at 150 °C is cooled by water (4 kW/K) at 20 °C, with U = 0.5 kW/(m²·K). Choose the arrangement and the area. Orange is the oil, teal the water.',
  goal:{text:'Cool the oil to 60 °C or below with the smallest area that does it.',ok:p=>p.m===1&&hx(p.A,1).tho<=60&&Math.abs(p.A-AMIN)<.01},
  controls:[{k:'m',label:'Arrangement',opts:['Co-flow','Counter-flow'],val:0},{k:'A',label:'Area',min:1,max:40,step:.5,val:8,unit:'m²'}],
  draw(g,p){const P=g.plot(0,1,0,160);P.axes('position along exchanger (oil enters at left)','T (°C)');const n=80,dx=1/n,UA=HX.U*p.A,r=hx(p.A,p.m);let th=HX.Th,tc=p.m?r.tco:HX.Tc;const H=[[0,th]],C=[[0,tc]];
   for(let i=0;i<n;i++){const q=UA*dx*(th-tc);th-=q/HX.Ch;tc+=(p.m?-1:1)*q/HX.Cc;H.push([(i+1)*dx,th]);C.push([(i+1)*dx,tc])}
   g.poly(H.map(([x,y])=>[P.X(x),P.Y(y)]),g.wa,2.5);g.poly(C.map(([x,y])=>[P.X(x),P.Y(y)]),g.ac,2.5);g.seg(P.X(0),P.Y(60),P.X(1),P.Y(60),g.mu,1);g.txt('target 60 °C',P.X(1)-4,P.Y(60)-5,g.mu,'right',11);
   g.arrow(P.X(.05),P.Y(155),P.X(.2),P.Y(155),g.wa,2);g.arrow(p.m?P.X(.2):P.X(.05),P.Y(8),p.m?P.X(.05):P.X(.2),P.Y(8),g.ac,2)},
  read(p){const r=hx(p.A,p.m);return [['Oil out',r.tho.toFixed(1)+' °C'],['Water out',r.tco.toFixed(1)+' °C'],['Heat moved',r.q.toFixed(0)+' kW'],['Effectiveness',(100*r.eps).toFixed(0)+' %']]}},
 worked:{q:'Water at 2 m/s flows through 100 m of 50 mm pipe (ρ = 1000 kg/m³, f = 0.02). What is the pressure drop, and the pump power at 75% efficiency?',steps:[
  R`${eq('Pressure drop',R`\Delta P=0.02\cdot\frac{100}{0.050}\cdot\frac{(1000)(2)^{2}}{2}=0.02\cdot2000\cdot2000=80\,000\ \text{Pa}=0.8\ \text{bar}`)}`,
  R`${eq('Flow and power',R`Q=\frac{\pi(0.050)^{2}}{4}(2)=3.93\times10^{-3}\ \text{m}^3/\text{s}\qquad P=\frac{(3.93\times10^{-3})(80\,000)}{0.75}=419\ \text{W}`)}`]},
 gen(){const c=ri(0,1);if(c){const d1=pick([40,60,80,100]),d2=pick([10,20,30]);if(d1===d2)return this.gen();return {q:'A counter-flow exchanger has temperature gaps of '+d1+' K at one end and '+d2+' K at the other. What is the log-mean temperature difference?',a:(d1-d2)/Math.log(d1/d2),unit:'K',tol:.01,sol:'ΔT_lm = (ΔT₁ − ΔT₂)/ln(ΔT₁/ΔT₂).'}}
  const k=pick([2,3,4]);return {q:'At the same flow, a pipe’s diameter is cut by a factor of '+k+'. By what factor does the pumping power rise (turbulent flow, constant f)?',a:k**5,unit:'×',tol:.001,sol:'ΔP ∝ 1/D⁵, so power rises by '+k+'⁵.'}},
 keep:['ΔP = f (L/D) ρv²/2; at fixed flow it goes as 1/D⁵.','Q = U A ΔT_lm; each stream obeys Q = ṁ cp ΔT.','Counter-flow beats co-flow: more heat for the same area.'],
 paper:'Sketch temperature against length for co-flow and counter-flow side by side, with the same inlets. Mark where the gap is smallest in each.'});

/* ---------- CH5 ---------- */
const AL=2.5,XD=.95,XB=.05,ZF=.5;
const eqx=y=>y/(AL-(AL-1)*y),eqy=x=>AL*x/(1+(AL-1)*x);
function mccabe(Rr){const yq=Rr/(Rr+1)*ZF+XD/(Rr+1);if(yq>=eqy(ZF)-1e-9)return {n:Infinity,pts:[],yq};
 const rect=x=>Rr/(Rr+1)*x+XD/(Rr+1),strip=x=>XB+(yq-XB)/(ZF-XB)*(x-XB),pts=[[XD,XD]];let x=XD,y=XD,n=0;
 while(n<60){const xn=eqx(y);pts.push([xn,y]);n++;if(xn<=XB)break;y=xn>ZF?rect(xn):strip(xn);pts.push([xn,y]);x=xn}return {n,pts,yq,feed:null}}
const RMIN=(()=>{const ys=eqy(ZF),s=(XD-ys)/(XD-ZF);return s/(1-s)})();
const RBEST=(()=>{for(let r=.5;r<=6.0001;r+=.1){const R=+r.toFixed(1);if(mccabe(R).n<=12)return R}return null})();
CH({id:'ch5',title:'Separations: mass transfer and distillation',sum:'How molecules move between phases, and how a distillation column stacks many boil-and-condense steps. The trade-off between a taller column and a bigger energy bill.',gates:['ch3','ch4'],
 hook:{q:'You want purer product from an existing distillation column, and cannot add trays. What can you change?',opts:['Nothing: purity is fixed by the column height','Send more of the condensed top product back down the column (raise the reflux)','Run the reboiler colder'],a:1,why:'Returning more liquid (reflux) makes each tray do more separating work, so purity rises. The price is energy: every extra kilogram of reflux has to be boiled again in the reboiler. Reflux ratio against number of trays is the central trade-off in distillation.'},
 figcap:'A distillation column. Vapour rises from the reboiler, liquid falls from the condenser, and they meet on each tray. Light components gather at the top, heavy ones at the bottom.',
 fig(g){const cx=g.W*.4,w=g.W*.12,y0=g.H*.14,y1=g.H*.86;g.rect(cx-w/2,y0,w,y1-y0,g.li,g.fg);for(let i=1;i<8;i++){const y=y0+(y1-y0)*i/8;g.seg(cx-w/2,y,cx+w/2-10,y,g.fg,1.5)}
  g.arrow(g.W*.14,(y0+y1)/2,cx-w/2,(y0+y1)/2,g.fg,2.5);g.txt('feed',g.W*.14,(y0+y1)/2-8,g.mu,'left',11);g.arrow(cx+w/2,y0+10,g.W*.75,y0+10,g.ac,2.5);g.txt('light product (distillate)',g.W*.76,y0+14,g.ac,'left',11);
  g.arrow(cx+w/2,y1-10,g.W*.75,y1-10,g.wa,2.5);g.txt('heavy product (bottoms)',g.W*.76,y1-6,g.wa,'left',11);g.txt('condenser + reflux',cx,y0-8,g.mu,'center',11);g.txt('reboiler',cx,y1+16,g.mu,'center',11)},
 idea:R`<p>Separations take most of the energy in a chemical plant. They rest on <b>mass transfer</b>: molecules moving from where they are concentrated to where they are not. In a still fluid that is diffusion, described by Fick’s law; in a moving fluid, a mass-transfer coefficient \(k\) lumps diffusion and mixing together.</p>
${eq("Fick's law and the mass-transfer coefficient",R`J=-D\,\frac{dC}{dx}\qquad N=k\,a\,(C^{*}-C)`)}
<p>The driving force is always the distance from equilibrium \(C^{*}\). Absorbers (gas into liquid), extractors (liquid into liquid) and dryers all work this way. You met the same idea as diffusion across membranes in biology.</p>
<p>A <b>distillation column</b> uses the vapour enrichment from the phase equilibrium lesson again and again. Each tray brings a rising vapour and a falling liquid close to equilibrium. The <b>McCabe–Thiele</b> method draws this on a y–x diagram: the equilibrium curve, plus straight <b>operating lines</b> from mass balances above and below the feed. Stepping between them counts the trays.</p>
${eq('Rectifying operating line (reflux ratio R = liquid returned / distillate)',R`y=\frac{R}{R+1}\,x+\frac{x_D}{R+1}`)}
<p>Two limits frame every design. At <b>total reflux</b> the column needs the fewest trays (the Fenske equation). At <b>minimum reflux</b> the operating line touches the equilibrium curve and the column would need infinitely many. Real columns run at about 1.2 to 1.5 times the minimum: energy against height.</p>
${eq('Fenske: fewest stages at total reflux',R`N_\text{min}=\frac{\ln\!\left[\frac{x_D}{1-x_D}\cdot\frac{1-x_B}{x_B}\right]}{\ln\alpha}`)}`,
 lab:{intro:'A column splits a 50/50 feed (α = 2.5, fed as boiling liquid) into 95% top and 5% bottom products. Set the reflux ratio and the McCabe–Thiele steps count the stages needed.',
  goal:{text:'You can afford 12 stages. Find the lowest reflux ratio (least energy) that reaches the purities in 12 or fewer.',ok:p=>Math.abs(p.R-RBEST)<.001},
  controls:[{k:'R',label:'Reflux ratio R',min:.5,max:6,step:.1,val:4,fmt:v=>v.toFixed(1)}],
  draw(g,p){const P=g.plot(0,1,0,1,{l:34});P.axes('x (liquid)','y (vapour)',{xt:[0,.25,.5,.75,1],yt:[0,.25,.5,.75,1]});P.fn(x=>x,g.li,1.5);P.fn(eqy,g.fg,2);const m=mccabe(p.R);
   g.seg(P.X(XD),P.Y(XD),P.X(ZF),P.Y(m.yq),g.ac,2);g.seg(P.X(ZF),P.Y(m.yq),P.X(XB),P.Y(XB),g.ac,2);g.seg(P.X(ZF),P.Y(ZF),P.X(ZF),P.Y(Math.min(m.yq,1)),g.mu,1);
   if(m.pts.length)g.poly(m.pts.map(([x,y])=>[P.X(x),P.Y(y)]),g.wa,1.8);g.txt(m.n===Infinity?'pinched: below minimum reflux':m.n+' stages',P.X(.97),P.Y(.08),m.n===Infinity?g.wa:g.fg,'right',13)},
  read(p){const m=mccabe(p.R);return [['Stages',m.n===Infinity?'infinite':m.n],['Minimum R',RMIN.toFixed(2)],['R / R min',(p.R/RMIN).toFixed(2)]]}},
 worked:{q:'For the lab’s separation (95% top, 5% bottom, α = 2.5), how many stages are needed at total reflux?',steps:[
  R`${eq('Fenske',R`N_\text{min}=\frac{\ln\!\left[\frac{0.95}{0.05}\cdot\frac{0.95}{0.05}\right]}{\ln2.5}=\frac{\ln361}{0.916}=\frac{5.889}{0.916}=6.43`)}`,
  R`<p>So at least 7 stages, even with infinite energy. At the lab’s minimum reflux, R = ${sig(RMIN,3)}, you would need infinitely many. Design sits in between: try R = 1.3 × R<sub>min</sub> in the lab and count.</p>`]},
 gen(){const c=ri(0,1);if(c){const a=pick([1.5,2,2.5,3,4]),xd=pick([.9,.95,.99]),xb=pick([.01,.05,.1]);return {q:'Fenske: α = '+a+', top purity '+xd+', bottom light-component fraction '+xb+'. What is the minimum number of stages (not rounded)?',a:Math.log(xd/(1-xd)*(1-xb)/xb)/Math.log(a),unit:'stages',tol:.01,sol:'N_min = ln[(x_D/(1−x_D))((1−x_B)/x_B)] / ln α.'}}
  const R=pick([1,1.5,2,3,4]),xd=pick([.9,.95,.98]),x=pick([.6,.7,.8]);return {q:'Rectifying section with R = '+R+' and x_D = '+xd+'. What vapour y rises to meet liquid x = '+x+'?',a:R/(R+1)*x+xd/(R+1),unit:'',tol:.005,sol:'y = R/(R+1) x + x_D/(R+1).'}},
 keep:['Mass transfer is driven by the distance from equilibrium.','A column steps between the equilibrium curve and the operating lines: each step is a stage.','Total reflux gives the fewest stages; minimum reflux needs infinitely many; design at 1.2 to 1.5 × R_min.'],
 paper:'Draw a y–x diagram with an equilibrium curve. Add the operating line for R = 2 with x_D = 0.9 and step off stages from the top by hand.'});

/* ---------- CH6 ---------- */
const RG=8.314e-3,E1=50,E2=80,K1R=.5,K2R=.1,TR=350;
const kA=(k,E,T)=>k*Math.exp(-E/RG*(1/T-1/TR));
const Bt=(T,t)=>{const k1=kA(K1R,E1,T),k2=kA(K2R,E2,T);return Math.abs(k1-k2)<1e-9?k1*t*Math.exp(-k1*t):k1/(k2-k1)*(Math.exp(-k1*t)-Math.exp(-k2*t))};
CH({id:'ch6',title:'Reaction engineering: the product in the middle',sum:'When the product you want can itself react away, there is a best time and a best temperature. Your enzyme kinetics, scaled up to a reactor.',gates:['ch2','s8','m7'],
 hook:{q:'In A → B → C you want B. You leave the reactor running twice as long. The amount of B…',opts:['Doubles','Rises, then falls after a peak','Always falls'],a:1,why:'At first A turns into B faster than B turns into C, so B builds up. Once most of A is gone, B’s own decay wins and it falls. There is a best residence time, and running past it destroys the product you wanted.'},
 figcap:'Concentrations in a series reaction A → B → C (k₁ = 0.5, k₂ = 0.1 per minute). The wanted product B peaks and then declines as it turns into C.',
 fig(g){const P=g.plot(0,20,0,1);P.axes('time (min)','fraction of A fed');P.fn(t=>Math.exp(-.5*t),g.mu);P.fn(t=>Bt(TR,t),g.ac);P.fn(t=>1-Math.exp(-.5*t)-Bt(TR,t),g.wa);const tm=Math.log(.1/.5)/(.1-.5);g.dot(P.X(tm),P.Y(Bt(TR,tm)),g.ac,5);
  g.txt('A',P.X(1.5),P.Y(Math.exp(-.75))-6,g.mu,'left',12);g.txt('B',P.X(tm),P.Y(Bt(TR,tm))-10,g.ac,'center',12);g.txt('C',P.X(18),P.Y(1-Math.exp(-9)-Bt(TR,18))+16,g.wa,'right',12)},
 idea:R`<p>The Chemical primer handled one reaction. Real chemistry rarely stops where you want it. In a <b>series reaction</b> the wanted product B reacts on to an unwanted C. For first-order steps:</p>
${eq('Series reaction in a batch or plug-flow reactor',R`A\xrightarrow{k_1}B\xrightarrow{k_2}C\qquad \frac{C_B}{C_{A0}}=\frac{k_1}{k_2-k_1}\left(e^{-k_1t}-e^{-k_2t}\right)`)}
<p>Setting the derivative to zero gives the best time and the most B you can get. Note that the peak height depends only on the <i>ratio</i> of the rate constants:</p>
${eq('Best time and best yield',R`t^{*}=\frac{\ln(k_2/k_1)}{k_2-k_1}\qquad \frac{C_{B,\max}}{C_{A0}}=\left(\frac{k_1}{k_2}\right)^{k_2/(k_2-k_1)}`)}
<p>Temperature changes that ratio. By the <b>Arrhenius</b> law each rate constant grows with temperature, faster for a larger activation energy:</p>
${eq('Arrhenius',R`k=k_0\,e^{-E_a/RT}`)}
<p>If the unwanted step has the higher activation energy, heating speeds it up more, so cooler runs give more B but need longer. Time is reactor volume, and volume is money: that is the trade-off in the lab. For an enzyme, Michaelis–Menten kinetics behave like a first-order step at low substrate, so a biocatalyst followed by product degradation is exactly this problem.</p>`,
 lab:{intro:'A → B → C with E₁ = 50 kJ/mol for the wanted step and E₂ = 80 kJ/mol for the unwanted one (at 350 K: k₁ = 0.5, k₂ = 0.1 per minute). Set the temperature and the residence time.',
  goal:{text:'Get a B yield of at least 72% with a residence time of 15 minutes or less.',ok:p=>Bt(p.T,p.t)>=.72&&p.t<=15},
  controls:[{k:'T',label:'Temperature',min:310,max:400,step:5,val:370,unit:'K'},{k:'t',label:'Residence time',min:.5,max:30,step:.5,val:3,unit:'min'}],
  draw(g,p){const P=g.plot(0,30,0,1);P.axes('time (min)','B yield');P.fn(t=>Bt(p.T,t),g.ac);g.seg(P.X(0),P.Y(.72),P.X(30),P.Y(.72),g.mu,1);g.txt('72%',P.X(30)-4,P.Y(.72)-5,g.mu,'right',11);g.seg(P.X(15),P.Y(0),P.X(15),P.Y(1),g.mu,1);g.txt('15 min',P.X(15)+4,P.Y(.95),g.mu,'left',11);
   g.dot(P.X(p.t),P.Y(Bt(p.T,p.t)),g.wa,7)},
  read(p){const k1=kA(K1R,E1,p.T),k2=kA(K2R,E2,p.T),tm=Math.log(k2/k1)/(k2-k1);return [['k₁, k₂ (1/min)',sig(k1,2)+', '+sig(k2,2)],['B yield now',(100*Bt(p.T,p.t)).toFixed(1)+' %'],['Best time here',sig(tm,3)+' min'],['Best yield here',(100*Bt(p.T,tm)).toFixed(1)+' %']]}},
 worked:{q:'With k₁ = 0.5 and k₂ = 0.1 per minute, when should you stop the reactor, and what fraction of A becomes B?',steps:[
  R`${eq('Best time',R`t^{*}=\frac{\ln(0.1/0.5)}{0.1-0.5}=\frac{-1.609}{-0.4}=4.02\ \text{min}`)}`,
  R`${eq('Best yield',R`\left(\frac{0.5}{0.1}\right)^{0.1/(0.1-0.5)}=5^{-0.25}=0.669`)}<p>At most 67% of A ends up as B. To do better you must change the ratio k₁/k₂: a cooler reactor, a more selective catalyst, or removing B as it forms.</p>`]},
 gen(){const c=ri(0,1),k1=pick([.2,.5,1,2]),k2=pick([.05,.1,.2]);if(k1===k2)return this.gen();if(c)return {q:'A → B → C with k₁ = '+k1+' and k₂ = '+k2+' per minute. At what time is B at its maximum (minutes)?',a:Math.log(k2/k1)/(k2-k1),unit:'min',tol:.01,sol:'t* = ln(k₂/k₁)/(k₂ − k₁).'};
  const E=pick([40,50,60,80]),dT=pick([10,20]);return {q:'A reaction has E_a = '+E+' kJ/mol. By what factor does k rise from 300 K to '+(300+dT)+' K?',a:Math.exp(E/RG*(1/300-1/(300+dT))),unit:'×',tol:.01,sol:'k₂/k₁ = exp[(E_a/R)(1/T₁ − 1/T₂)] with R = 8.314 J/(mol·K).'}},
 keep:['In series reactions the wanted middle product has a best time; running longer destroys it.','The best yield depends only on k₁/k₂.','Temperature shifts k₁/k₂ through the activation energies: cooler favours the lower-Ea step.'],
 paper:'Sketch A, B and C against time for k₁ ≫ k₂ and for k₁ ≈ k₂. Explain in one line why the second is a hard product to make.'});

/* ---------- CH7 ---------- */
const TAUP=5,THETA=1,KP=1,SP=10,DT=.02,TEND=40;
function sim(Kc,tI){const nd=Math.round(THETA/DT),buf=new Array(nd).fill(0);let T=0,I=0,mx=0,last=0;const out=[];
 for(let i=0;i<=TEND/DT;i++){const t=i*DT,e=SP-T;I+=e*DT;const u=Kc*(e+I/tI);buf.push(u);const ud=buf.shift();T+=DT*(KP*ud-T)/TAUP;if(T>mx)mx=T;if(Math.abs(T-SP)>.2)last=t;if(i%10===0)out.push([t,T])}
 return {out,os:Math.max(0,(mx-SP)/SP*100),settle:last,final:T}}
CH({id:'ch7',title:'Process control: tuning a feedback loop',sum:'A controller measures, compares and corrects, but a delay in the loop can turn eager correction into oscillation. Tuning a PI controller on a heated tank.',gates:['s10','m8'],
 hook:{q:'You turn a shower’s hot tap, but the water takes a few seconds to arrive. If you keep turning until it feels right, what happens?',opts:['It settles exactly','You overshoot to too hot, then too cold, and swing back and forth','Nothing changes'],a:1,why:'By the time you feel the change, you have already turned too far. A delay (dead time) in a feedback loop makes an aggressive controller oscillate. Every plant controller is tuned around this.'},
 figcap:'A temperature feedback loop. The sensor reading is compared with the setpoint; the controller adjusts the heater; the tank responds slowly, and only after a delay.',
 fig(g){const y=g.H*.42,W=g.W,b=(x,l,c)=>{g.rect(x,y-18,W*.16,36,c||g.sf,g.fg);g.txt(l,x+W*.08,y+4,g.fg,'center',12)};g.circ(W*.12,y,13,g.fg,2);g.txt('−',W*.12,y+5,g.fg,'center',14);g.arrow(W*.02,y,W*.12-13,y,g.fg,2);g.txt('setpoint',W*.02,y-10,g.mu,'left',11);
  g.arrow(W*.12+13,y,W*.22,y,g.fg,2);b(W*.22,'controller',g.li);g.arrow(W*.38,y,W*.46,y,g.fg,2);b(W*.46,'heater + tank');g.arrow(W*.62,y,W*.7,y,g.fg,2);b(W*.7,'dead time');g.arrow(W*.86,y,W*.97,y,g.fg,2);g.txt('T',W*.97,y-8,g.fg,'right',12);
  const yb=g.H*.84;g.seg(W*.92,y,W*.92,yb,g.ac,2);g.seg(W*.92,yb,W*.12,yb,g.ac,2);g.arrow(W*.12,yb,W*.12,y+13,g.ac,2);g.txt('measured temperature',W*.5,yb-8,g.ac,'center',11)},
 idea:R`<p>A feedback controller compares a measurement with its <b>setpoint</b> and acts on the error \(e=\text{SP}-\text{PV}\). The workhorse, found in almost every loop of every plant, is the <b>PID</b> controller:</p>
${eq('PID control law',R`u(t)=K_c\left[e(t)+\frac{1}{\tau_I}\int_0^t e\,dt+\tau_D\frac{de}{dt}\right]`)}
<p>The <b>proportional</b> term reacts to the error now. Alone, it leaves a permanent <b>offset</b>, because some error is needed to keep the heater on. The <b>integral</b> term adds up past error and keeps pushing until the offset is gone. The <b>derivative</b> term reacts to the trend; it is often left out because it amplifies sensor noise.</p>
${eq('Offset of proportional-only control (steady state)',R`e_\infty=\frac{\Delta\text{SP}}{1+K_cK_p}`)}
<p>Many processes behave like a first-order lag with a delay, which is the first-order ODE from the math unit plus a pure time shift \(\theta\):</p>
${eq('First order plus dead time',R`\tau_p\,\frac{dT}{dt}=K_p\,u(t-\theta)-T`)}
<p>Turn the gain up and the loop responds faster, but the delayed measurement means the controller keeps pushing after it should stop. Too much and the loop oscillates, the second-order behaviour from the math unit. Tuning picks \(K_c\) and \(\tau_I\) for a fast response with little overshoot.</p>`,
 lab:{intro:'A heated tank (time constant 5 min, dead time 1 min) has its setpoint raised by 10 °C at time zero. Tune the PI controller. The curve is the tank temperature.',
  goal:{text:'Settle within ±0.2 °C in 10 minutes or less, with no more than 5% overshoot.',ok:p=>{const s=sim(p.Kc,p.tI);return s.settle<=10&&s.os<=5}},
  controls:[{k:'Kc',label:'Controller gain Kc',min:.2,max:5,step:.1,val:4,fmt:v=>v.toFixed(1)},{k:'tI',label:'Integral time τI',min:.5,max:15,step:.5,val:2,unit:'min'}],
  draw(g,p){const s=sim(p.Kc,p.tI),P=g.plot(0,TEND,0,20);P.axes('time (min)','temperature rise (°C)');g.c.globalAlpha=.25;g.rect(P.X(0),P.Y(10.5),P.X(TEND)-P.X(0),P.Y(9.5)-P.Y(10.5),g.gd);g.c.globalAlpha=1;
   g.seg(P.X(0),P.Y(10),P.X(TEND),P.Y(10),g.mu,1);g.txt('setpoint',P.X(TEND)-4,P.Y(10)-6,g.mu,'right',11);g.seg(P.X(10),P.Y(0),P.X(10),P.Y(20),g.mu,1);g.txt('10 min',P.X(10)+4,P.Y(19),g.mu,'left',11);
   g.poly(s.out.map(([t,T])=>[P.X(t),P.Y(clamp(T,-5,25))]),g.ac,2.5)},
  read(p){const s=sim(p.Kc,p.tI);return [['Overshoot',s.os.toFixed(1)+' %'],['Settling time',s.settle>=TEND-.1?'not settled':s.settle.toFixed(1)+' min'],['Kc × Kp',(p.Kc*KP).toFixed(1)]]}},
 worked:{q:'A proportional-only controller with Kc = 4 controls a process with gain Kp = 1. The setpoint rises by 10 °C. Where does the temperature settle? What Kc would cut the offset to 0.5 °C?',steps:[
  R`${eq('Offset',R`e_\infty=\frac{10}{1+(4)(1)}=2\ \text{°C}\quad\Rightarrow\quad T\to8\ \text{°C above the start}`)}`,
  R`${eq('Gain for 0.5 °C',R`\frac{10}{1+K_c}=0.5\quad\Rightarrow\quad K_c=19`)}<p>A gain of 19 with a dead time would oscillate wildly. Adding integral action removes the offset with a modest gain instead.</p>`]},
 gen(){const c=ri(0,1);if(c){const d=pick([5,10,20]),Kc=pick([1,2,3,4,9]),Kp=pick([.5,1,2]);return {q:'P-only control: setpoint step '+d+' °C, Kc = '+Kc+', process gain Kp = '+Kp+'. What is the steady offset (°C)?',a:d/(1+Kc*Kp),unit:'°C',tol:.01,sol:'e∞ = ΔSP/(1 + Kc Kp).'}}
  const q=pick([['Which term removes steady-state offset?',['Proportional','Integral','Derivative'],1,'Integral action keeps adding error until it is zero.'],['Which term is most sensitive to sensor noise?',['Proportional','Integral','Derivative'],2,'Derivative acts on the rate of change, and noise changes fast.'],['Raising Kc in a loop with dead time usually…',['Slows the response and removes overshoot','Speeds the response but adds overshoot and, eventually, oscillation','Has no effect on overshoot'],1,'More gain, more aggressive correction on stale information.']]);return {q:q[0],opts:q[1],a:q[2],sol:q[3]}},
 keep:['P reacts to now, I to the past (removes offset), D to the trend.','Dead time is what makes aggressive loops oscillate.','Tune for fast settling with little overshoot; never just “turn the gain up”.'],
 paper:'Next time you use a shower, turn the tap once, wait for the change, then correct. Count how many corrections it takes, and write which PID term your waiting imitates.'});

/* ---------- CH8 ---------- */
const LAY=[['Alarm and operator',.1,20],['Relief valve',.01,50],['Basic trip (SIL 1)',.1,80],['High-integrity trip (SIL 2)',.01,200]],FINIT=.1,TARGET=1e-5;
const lopa=p=>{let f=FINIT,c=0;LAY.forEach((L,i)=>{if(p['l'+i]){f*=L[1];c+=L[2]}});return {f,c}};
CH({id:'ch8',title:'Safety and economics: layers of protection and payback',sum:'How plants reach risk targets of one serious event in 100,000 years with layers that each fail sometimes, and how to judge whether a plant pays for itself.',gates:['ch2','s11'],
 hook:{q:'A relief valve fails 1 time in 100 when called on. You install a second independent one. How often do both fail together?',opts:['1 in 200','1 in 100','1 in 10,000'],a:2,why:'Independent failures multiply: 0.01 × 0.01 = 0.0001. That multiplication is why plants stack several modest safeguards instead of relying on one perfect one. The catch is the word independent: two valves on the same blocked line fail together.'},
 figcap:'Layers of protection, like slices of Swiss cheese. Each layer has holes (a chance of failing on demand). An accident needs the holes in every layer to line up.',
 fig(g){const n=4,y0=g.H*.18,h=g.H*.64;for(let i=0;i<n;i++){const x=g.W*(.2+i*.17);g.rect(x,y0,g.W*.06,h,g.li,g.fg);[.2,.5,.75].forEach((f,j)=>g.c.clearRect(x+3,y0+h*((f+i*.13+j*.07)%0.9),g.W*.06-6,8))}
  g.arrow(g.W*.05,g.H*.5,g.W*.92,g.H*.5,g.wa,2.5);g.txt('hazard',g.W*.05,g.H*.5-10,g.wa,'left',12);g.txt('harm only if every layer fails',g.W*.92,g.H*.5+20,g.wa,'right',11)},
 idea:R`<p><b>Safety.</b> Process safety starts by asking what could go wrong (a hazard study such as a HAZOP), how often the <b>initiating event</b> happens, and what stands in the way. <b>Layer of protection analysis</b> (LOPA) multiplies the initiating frequency by each independent layer’s probability of failure on demand (PFD):</p>
${eq('Layer of protection analysis',R`f_\text{harm}=f_\text{initiating}\times\prod_i \text{PFD}_i`)}
<p>A safety instrumented trip is rated by its <b>safety integrity level</b>: SIL 1 means a PFD between 0.1 and 0.01, SIL 2 between 0.01 and 0.001. Companies set tolerable frequencies such as \(10^{-5}\) per year for an event that could kill. The layers must be truly independent: a sensor shared by the alarm and the trip counts once.</p>
<p><b>Economics.</b> A plant is an investment. Equipment cost grows more slowly than capacity, roughly with the <b>six-tenths rule</b>, so bigger plants are cheaper per tonne. Simple <b>payback</b> asks how many years of profit repay the capital:</p>
${eq('Six-tenths rule and payback',R`\frac{C_2}{C_1}=\left(\frac{S_2}{S_1}\right)^{0.6}\qquad \text{payback}=\frac{\text{capital cost}}{\text{annual cash flow}}`)}
<p>Stage 3 adds discounted cash flow and net present value, but the core trade-off is visible already: every safeguard costs money, and none is optional once the risk is above target.</p>`,
 lab:{intro:'An overpressure event starts about once in 10 years (0.1 per year). Choose protection layers; each shows its probability of failing on demand and its cost.',
  goal:{text:'Reach the target of 1 in 100,000 years (10⁻⁵ per year) at the lowest cost.',ok:p=>{const r=lopa(p);return r.f<=TARGET*1.0001&&r.c===150}},
  controls:LAY.map((L,i)=>({k:'l'+i,label:L[0]+' · PFD '+L[1]+' · $'+L[2]+'k',opts:['Off','On'],val:i===3?1:0})),
  draw(g,p){const r=lopa(p),P=g.plot(-7,-1,0,1,{l:20});const X=v=>P.X(Math.log10(v));g.seg(P.X(-7),g.H*.6,P.X(-1),g.H*.6,g.mu,1.5);[-7,-6,-5,-4,-3,-2,-1].forEach(e=>{g.seg(P.X(e),g.H*.6-5,P.X(e),g.H*.6+5,g.mu,1.5);g.txt('10'+['⁻⁷','⁻⁶','⁻⁵','⁻⁴','⁻³','⁻²','⁻¹'][e+7],P.X(e),g.H*.6+20,g.mu,'center',11)});
   g.c.globalAlpha=.2;g.rect(P.X(-7),g.H*.2,X(TARGET)-P.X(-7),g.H*.4,g.gd);g.c.globalAlpha=1;g.txt('tolerable',P.X(-6.9),g.H*.2+14,g.mu,'left',11);g.dot(X(r.f),g.H*.6,r.f<=TARGET*1.0001?g.gd:g.wa,9);g.txt(r.f.toExponential(0).replace('e','×10^')+' per year',clamp(X(r.f),70,g.W-70),g.H*.6-16,g.fg,'center',12);
   g.txt('events per year (log scale)',g.W/2,g.H-8,g.mu,'center',11);g.txt('cost $'+r.c+'k',g.W-12,22,g.fg,'right',14)},
  read(p){const r=lopa(p);return [['Frequency',r.f.toExponential(1)+' /yr'],['One event in',Math.round(1/r.f).toLocaleString()+' yr'],['Cost','$'+r.c+'k']]}},
 worked:{q:'A plant making 50,000 t/yr cost $40 million. What would a 200,000 t/yr plant cost by the six-tenths rule? If the larger plant earns $18 million a year in cash, what is its payback?',steps:[
  R`${eq('Scale-up',R`C_2=40\times\left(\frac{200\,000}{50\,000}\right)^{0.6}=40\times4^{0.6}=40\times2.297=91.9\ \text{million}`)}<p>Four times the capacity for 2.3 times the cost.</p>`,
  R`${eq('Payback',R`\frac{91.9}{18}=5.1\ \text{years}`)}`]},
 gen(){const c=ri(0,2);if(c===0){const f=pick([.1,1,.5]),a=pick([.1,.01]),b=pick([.1,.01]);return {q:'An initiating event happens '+f+' times per year. Two independent layers have PFDs of '+a+' and '+b+'. How many years between harmful events, on average?',a:1/(f*a*b),unit:'years',tol:.001,sol:'f = '+f+' × '+a+' × '+b+'; the average interval is 1/f.'}}
  if(c===1){const C1=pick([10,20,40]),k=pick([2,3,4,5]);return {q:'A plant costs $'+C1+' million. By the six-tenths rule, what does one with '+k+' times the capacity cost, in $ million?',a:C1*k**.6,unit:'$M',tol:.01,sol:'C₂ = C₁ × '+k+'^0.6.'}}
  const cap=pick([20,50,80,120]),cf=pick([5,8,10,15]);return {q:'A project costs $'+cap+' million and returns $'+cf+' million a year. What is the simple payback in years?',a:cap/cf,unit:'years',tol:.005,sol:'Payback = capital / annual cash flow.'}},
 keep:['LOPA: harm frequency = initiating frequency × product of independent PFDs.','Several modest independent layers can beat one excellent one, and cost less.','Cost scales with capacity to about the 0.6 power; payback = capital / annual cash.'],
 paper:'Pick one hazard at home (a pan fire, say). List the layers that stop it becoming a house fire, guess a PFD for each, and multiply.'});

/* ---------- CH9: capstone flowsheet ---------- */
const PROD=100,VAL=60,RAW=20,CR=1.2,CS=2; // kmol/h of B; $/kmol; $/kmol; $/h per (kmol/h × reactor size); $/kmol recycled
function plant(X,p){const y=X/(X+p*(1-X)),FA=PROD/y,s=loop(X,p,FA),F=FA/(1-XI0),rx=CR*(s.Ain+s.I)*(-Math.log(1-X)),sep=CS*(s.recA+s.recI),raw=RAW*F,rev=VAL*PROD;return {s,F,FA,rx,sep,raw,rev,profit:rev-raw-rx-sep}}
const PBEST=(()=>{let b=-1e9;for(let X=.1;X<=.951;X+=.05)for(let p=.01;p<=.5001;p+=.01){const v=plant(+X.toFixed(2),+p.toFixed(2)).profit;if(v>b)b=v}return b})();
CH({id:'ch9',title:'Capstone: design a small plant, end to end',sum:'One flowsheet with everything in it: a mass balance that must close, a reactor that costs more the further you push it, a recycle that costs to pump and separate, and a purge that wastes feed. Find the most profitable plant.',gates:['ch1','ch6','ch8'],
 hook:{q:'Raising a reactor’s single-pass conversion from 90% to 95% needs how much more reactor (first order, plug flow)?',opts:['About 5% more','About 30% more','About twice as much'],a:1,why:'Plug-flow volume goes as −ln(1 − X). Going from 90% to 95% takes it from ln 10 = 2.30 to ln 20 = 3.00, 30% more. The last few per cent are expensive, which is why plants recycle instead.'},
 figcap:'The capstone plant: fresh feed with 2% inerts, a reactor, a separator that takes off the product, and a recycle with a purge. Every stream must close the balance, and every unit has a cost.',
 fig(g){LESSONS.find(l=>l.id==='ch1').fig(g)},
 idea:R`<p>Every earlier lesson is a piece of this one. A real design study does the same steps:</p>
<ol><li><b>Fix the target</b>: here, 100 kmol/h of product B, sold at $60/kmol.</li><li><b>Mass balance</b> (CH1): for a chosen conversion \(X\) and purge fraction \(p\), find the fresh feed, recycle and purge. Check that the plant boundary closes: every mole of fresh A leaves as product or in the purge.</li><li><b>Size the units</b>: the reactor grows with throughput times \(-\ln(1-X)\) (plug flow, CH6), and the recycle costs separation and pumping (CH4, CH5).</li><li><b>Cost it</b> (CH8): raw material at $20/kmol, plus the running cost of reactor and recycle.</li><li><b>Optimise</b>: move the two design variables to find the best profit, then check it is safe and controllable (CH2, CH7).</li></ol>
${eq('Hourly profit',R`\Pi=60\cdot100-20\,F-c_R\,(A_\text{in}+I)\left[-\ln(1-X)\right]-c_S\,(\text{recycle flow})`)}
<p>Each term pulls a different way. Low conversion needs a big recycle; high conversion needs a big reactor. A small purge saves feed but crowds the loop with inerts, which inflate both the reactor and the recycle; a big purge throws reactant away. The optimum is in the middle, and finding it is what chemical engineers are paid for.</p>`,
 lab:{intro:'The plant must make 100 kmol/h of B. Choose the single-pass conversion and the purge fraction. The flowsheet shows every stream; the balance check confirms that what comes in goes out.',
  goal:{text:'Find a design within 1% of the best possible hourly profit.',ok:p=>plant(p.X,p.p).profit>=PBEST-Math.abs(PBEST)*.01},
  controls:[{k:'X',label:'Single-pass conversion',min:.1,max:.95,step:.05,val:.5,fmt:v=>Math.round(v*100)+' %'},{k:'p',label:'Purge fraction',min:.01,max:.5,step:.01,val:.2,fmt:v=>Math.round(v*100)+' %'}],
  draw(g,p){const P=plant(p.X,p.p),s=P.s,W=g.W,y=g.H*.3,yr=g.H*.62,sc=v=>clamp(v/40,1,14);
   g.seg(W*.03,y,W*.2,y,g.fg,sc(P.F));g.txt('fresh '+sig(P.F,3),W*.03,y-12,g.fg,'left',11);g.seg(W*.2,y,W*.5,y,g.fg,sc(s.Ain+s.I));g.rect(W*.25,y-20,W*.12,40,g.li,g.fg);g.txt('reactor',W*.31,y+4,g.fg,'center',11);
   g.rect(W*.45,y-20,W*.12,40,g.li,g.fg);g.txt('separator',W*.51,y+4,g.fg,'center',11);g.seg(W*.57,y,W*.97,y,g.ac,sc(PROD));g.txt('B '+PROD,W*.96,y-12,g.ac,'right',11);
   g.seg(W*.51,y+20,W*.51,yr,g.wa,sc(s.unA+s.I));g.seg(W*.51,yr,W*.2,yr,g.wa,sc(s.recA+s.recI));g.seg(W*.2,yr,W*.2,y,g.wa,sc(s.recA+s.recI));g.txt('recycle '+sig(s.recA+s.recI,3),W*.34,yr-10,g.wa,'center',11);
   g.seg(W*.42,yr,W*.42,yr+28,g.wa,sc(s.purA+s.purI));g.txt('purge '+sig(s.purA+s.purI,3),W*.44,yr+26,g.wa,'left',11);
   const bars=[['revenue',P.rev,g.gd],['raw feed',-P.raw,g.wa],['reactor',-P.rx,g.wa],['recycle',-P.sep,g.wa],['profit',P.profit,P.profit>=PBEST-Math.abs(PBEST)*.01?g.gd:g.ac]],x0=W*.36,yb=g.H*.8,bw=W*.11,sc2=(g.H*.16)/6000;
   bars.forEach(([l,v,c],i)=>{const x=W*.04+i*bw*1.1,h=Math.abs(v)*sc2;g.rect(x,v>=0?yb-h:yb,bw,Math.max(1,h),c,null);g.txt(l,x+bw/2,g.H-4,g.mu,'center',10)});g.seg(W*.03,yb,W*.04+5*bw*1.1,yb,g.fg,1);g.txt('$/h',W*.04+5*bw*1.1+4,yb+4,g.mu,'left',10)},
  read(p){const P=plant(p.X,p.p),s=P.s,bal=P.FA-PROD-s.purA;return [['Profit','$'+P.profit.toFixed(0)+'/h'],['Best possible','$'+PBEST.toFixed(0)+'/h'],['Fresh feed',sig(P.F,4)+' kmol/h'],['Inerts in loop',(100*s.xin).toFixed(1)+' %'],['A balance: in − out',Math.abs(bal)<1e-6?'0 (closes)':sig(bal,3)]]}},
 worked:{q:'At X = 50% and a 10% purge, how much fresh A is needed for 100 kmol/h of B, and how much A is lost in the purge? Check the plant balance closes.',steps:[
  R`${eq('Overall yield and fresh A',R`\text{yield}=\frac{0.5}{0.5+0.1(0.5)}=0.909\qquad F_A=\frac{100}{0.909}=110\ \text{kmol/h}`)}`,
  R`<p>Reactor feed of A: \(A_\text{in}=110/[1-(0.9)(0.5)]=200\) kmol/h. Half reacts (100, the product). The unreacted 100 goes to the splitter, which purges 10%: <b>10 kmol/h of A lost</b>.</p><p>Plant boundary: in 110 = out 100 as B + 10 in the purge. ✓ It closes.</p>`]},
 gen(){const c=ri(0,1);if(c){const X=pick([.3,.5,.7,.9]),p=pick([.05,.1,.2]);const y=X/(X+p*(1-X));return {q:'Single-pass conversion '+X*100+'%, purge '+p*100+'%. How much fresh A (kmol/h) is needed for 100 kmol/h of product?',a:100/y,unit:'kmol/h',tol:.005,sol:'Fresh A = 100 / yield, with yield = X / (X + p(1 − X)).'}}
  const X1=pick([.8,.9,.95]),X2=pick([.9,.95,.99]);if(X2<=X1)return this.gen();return {q:'Plug flow, first order: by what factor does the reactor volume grow when single-pass conversion rises from '+X1*100+'% to '+X2*100+'%?',a:Math.log(1-X2)/Math.log(1-X1),unit:'×',tol:.005,sol:'V ∝ −ln(1 − X).'}},
 keep:['A design study is: target, balance, size, cost, optimise, then check safety and control.','Recycle and purge set a trade-off between reactor size, loop size and lost feed.','Always check the plant boundary closes before trusting any cost.'],
 paper:'Draw this flowsheet on paper with your best design’s numbers on every stream. Circle the plant boundary and check that the moles of A balance.'});
})();
