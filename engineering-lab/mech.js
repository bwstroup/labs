'use strict';
/* Stage 2: mechanical engineering deep dive. Statics, dynamics, rotation, materials, torsion, thermo, fluids, heat transfer, vibration, fatigue. */
(function(){
const D=Math.PI/180,gr=9.81,ME=l=>{l.u='mech';LESSONS.push(l)};

/* ---------- ME1 ---------- */
ME({id:'me1',title:'Statics: trusses and the method of joints',sum:'Follow a load through a pin-jointed frame, member by member, and see which bars pull and which push.',gates:['m3','s6'],
 hook:{q:'A triangular roof truss carries a load at its peak. If you rebuild it flatter (lower peak, same span, same load), the force in the sloping members…',opts:['Goes down','Stays the same','Goes up'],a:2,why:'Only the vertical part of each rafter force holds up the load. A flatter rafter has a smaller vertical part per newton, so it needs more force to do the same job. A nearly flat truss needs enormous forces.'},
 figcap:'A simple truss. The sloping members push (compression, C), the bottom tie pulls (tension, T). Each support carries half the load.',
 fig(g){const x0=g.W*.18,x1=g.W*.82,yb=g.H*.72,xa=g.W/2,ya=g.H*.3;g.seg(x0,yb,xa,ya,g.wa,5);g.seg(x1,yb,xa,ya,g.wa,5);g.seg(x0,yb,x1,yb,g.ac,5);[[x0,yb],[x1,yb],[xa,ya]].forEach(q=>g.dot(q[0],q[1],g.fg,6));g.arrow(xa,ya-48,xa,ya-8,g.fg,3.5);g.txt('P',xa+8,ya-30,g.fg,'left',16);
  g.arrow(x0,yb+44,x0,yb+10,g.fg,3);g.arrow(x1,yb+44,x1,yb+10,g.fg,3);g.txt('P/2',x0+8,yb+38,g.fg,'left',13);g.txt('P/2',x1-8,yb+38,g.fg,'right',13);g.txt('C',(x0+xa)/2-16,(yb+ya)/2,g.wa,'center',15);g.txt('C',(x1+xa)/2+16,(yb+ya)/2,g.wa,'center',15);g.txt('T',xa,yb-8,g.ac,'center',15);
  g.c.strokeStyle=g.mu;g.c.lineWidth=1.5;g.c.beginPath();g.c.arc(x0,yb,30,-Math.atan2(yb-ya,xa-x0),0);g.c.stroke();g.txt('θ',x0+36,yb-8,g.mu,'left',14)},
 idea:R`<p>A <b>truss</b> is a frame of straight members joined at pins and loaded only at the joints. Under those conditions every member is a <b>two-force member</b>: it carries a single force along its own axis, either tension (pulling its ends together) or compression (pushing them apart). That makes trusses easy to analyse and efficient with material.</p>
<p>The <b>method of joints</b>: first find the support reactions from whole-body equilibrium, then isolate one pin at a time and apply</p>
${eq('Equilibrium of each pin',R`\sum F_x=0\qquad\sum F_y=0`)}
<p>For the triangle in the picture, start at the peak. The two rafters are symmetric, and their vertical components together must carry \(P\):</p>
${eq('Peak joint',R`2\,F\sin\theta=P\quad\Rightarrow\quad F=\frac{P}{2\sin\theta}\ \ \text{(compression)}`)}
<p>Then go to a support. The rafter pushes outward along the ground, and the tie must hold it in:</p>
${eq('Support joint',R`T=F\cos\theta=\frac{P}{2\tan\theta}\ \ \text{(tension)}`)}
<p>Larger trusses are solved the same way, joint after joint. Tension members can be slender rods or cables. Compression members must be stockier, because a slender bar in compression buckles sideways long before the material crushes.</p>`,
 lab:{intro:'A 4 m span truss with a load at the peak. Line thickness shows force. Orange members are in compression, teal in tension.',
  goal:{text:'Carrying 12 kN, find the lowest truss that keeps the rafter force at or under 10 kN.',ok:(p,S)=>p.P===12&&S.F<=10.001&&p.h<=1.6},
  controls:[{k:'h',label:'Peak height',min:.4,max:4,step:.1,val:.8,unit:'m'},{k:'P',label:'Load P',min:2,max:30,step:1,val:12,unit:'kN'}],
  draw(g,p,S){const th=Math.atan2(p.h,2);S.F=p.P/(2*Math.sin(th));S.T=p.P/(2*Math.tan(th));S.th=th/D;const u=Math.min((g.W-60)/4,(g.H-90)/4),x0=g.W/2-2*u,x1=g.W/2+2*u,yb=g.H-34,xa=g.W/2,ya=yb-p.h*u,w=f=>clamp(2+f*.45,2,22);
   g.seg(x0,yb,xa,ya,g.wa,w(S.F));g.seg(x1,yb,xa,ya,g.wa,w(S.F));g.seg(x0,yb,x1,yb,g.ac,w(S.T));[[x0,yb],[x1,yb],[xa,ya]].forEach(q=>g.dot(q[0],q[1],g.fg,6));g.arrow(xa,ya-40,xa,ya-8,g.fg,3);g.txt(p.P+' kN',xa+8,ya-24,g.fg,'left',12);
   [x0,x1].forEach(q=>g.poly([[q,yb+4],[q-10,yb+22],[q+10,yb+22],[q,yb+4]],g.fg,2));g.txt(S.F.toFixed(1)+' kN',(x0+xa)/2-10,(yb+ya)/2-8,g.wa,'right',12);g.txt(S.T.toFixed(1)+' kN',xa,yb+18,g.ac,'center',12)},
  read:(p,S)=>[['Rafter angle θ',S.th.toFixed(1)+'°'],['Rafter (compression)',S.F.toFixed(1)+' kN'],['Tie (tension)',S.T.toFixed(1)+' kN']]},
 worked:{q:'A triangular truss spans 6 m and is 2 m high, with 9 kN at the peak. Find the force in each rafter and in the tie.',steps:[
  R`<p>Geometry first. Half the span is 3 m.</p>${eq('Angle',R`\theta=\tan^{-1}\frac{2}{3}=33.7^\circ\qquad\sin\theta=0.555\qquad\cos\theta=0.832`)}`,
  R`${eq('Peak joint, vertical',R`F=\frac{9}{2(0.555)}=8.11\ \text{kN compression}`)}`,
  R`${eq('Support joint, horizontal',R`T=8.11(0.832)=6.75\ \text{kN tension}`)}<p>Check the support vertically: \(8.11\sin33.7^\circ=4.5\) kN, which is the reaction \(P/2\).</p>`]},
 gen(){const a=pick([2,3,4,5]),h=pick([1,1.5,2,3]),P=ri(4,40);return {q:'A symmetric triangular truss has a span of '+2*a+' m and a height of '+h+' m, with '+P+' kN at the peak. Find the compression in each rafter.',a:P*Math.hypot(a,h)/(2*h),unit:'kN',sol:R`\(\sin\theta=${h}/\sqrt{${a}^2+${h}^2}=${sig(h/Math.hypot(a,h))}\), then \(P/(2\sin\theta)\).`}},
 keep:['Truss members carry only axial force: tension or compression.','Solve reactions first, then one pin at a time with ΣFx = 0 and ΣFy = 0.','Flat angles mean large forces. Compression members must also resist buckling.'],
 paper:'Draw a truss with a peak load and one extra vertical post from the peak down to the middle of the tie. Isolate the bottom-middle joint with the Pencil and show that the post carries zero force.'});

/* ---------- ME2 ---------- */
ME({id:'me2',title:'Dynamics: Newton, energy and projectiles',sum:'From F = ma to the path of a thrown object, and the energy shortcut that avoids tracking time.',gates:['m5','m3'],
 hook:{q:'Ignoring air resistance, which launch angle throws a ball furthest over level ground?',opts:['30°','45°','60°'],a:1,why:'Range depends on sin 2θ, which peaks at 45°. Angles equally far either side of 45°, such as 30° and 60°, give the same range by different paths.'},
 figcap:'A projectile. Horizontal velocity stays constant, vertical velocity changes at g. Together they trace a parabola with range R and peak height H.',
 fig(g){const P=g.plot(0,10,0,3.6),f=x=>x*(10-x)*.13;P.axes('x','y',{xt:[],yt:[]});P.fn(f,g.ac,3);g.arrow(P.X(0),P.Y(0),P.X(1.6),P.Y(f(1.6)*1.55),g.fg,3);g.txt('v₀',P.X(1.7),P.Y(2.2),g.fg,'left',15);g.arrow(P.X(0),P.Y(0),P.X(1.6),P.Y(0),g.wa,2.5);g.txt('v₀ cos θ',P.X(1.7),P.Y(.12),g.wa,'left',12);
  g.seg(P.X(5),P.Y(0),P.X(5),P.Y(f(5)),g.mu,1.5);g.txt('H',P.X(5)+6,P.Y(1.5),g.mu,'left',14);g.txt('R',P.X(9.2),P.Y(.25),g.mu,'left',14);g.dot(P.X(7),P.Y(f(7)),g.fg,6);g.arrow(P.X(7),P.Y(f(7)),P.X(7),P.Y(f(7)-.9),g.wa,2.5);g.txt('g',P.X(7)+6,P.Y(f(7)-.7),g.wa,'left',14)},
 idea:R`<p>Dynamics is statics with the right-hand side switched on. When forces do not balance, the body accelerates:</p>
${eq("Newton's second law",R`\sum\mathbf{F}=m\,\mathbf{a}`)}
<p>With constant acceleration, integrating twice gives the kinematic equations:</p>
${eq('Constant acceleration',R`v=v_0+at\qquad x=x_0+v_0t+\tfrac12at^{2}\qquad v^{2}=v_0^{2}+2a\,\Delta x`)}
<p>A projectile is two independent motions sharing one clock: steady horizontal travel, and vertical free fall.</p>
${eq('Projectile launched at speed v₀ and angle θ',R`x=v_0\cos\theta\;t\qquad y=v_0\sin\theta\;t-\tfrac12gt^{2}`)}
${eq('Range and peak height on level ground',R`R=\frac{v_0^{2}\sin2\theta}{g}\qquad H=\frac{\left(v_0\sin\theta\right)^{2}}{2g}`)}
<p>Often you do not care about time, only speeds and positions. Then <b>work and energy</b> is the faster tool: the net work done on a body equals its change in kinetic energy.</p>
${eq('Work–energy principle',R`W_\text{net}=\tfrac12mv_2^{2}-\tfrac12mv_1^{2}`)}
<p>And when you care about collisions and impacts, use <b>impulse and momentum</b>: \(\int F\,dt=m\,\Delta v\).</p>`,
 lab:{anim:true,intro:'Launch a ball with no air resistance. The flag marks 40 m. Two different angles will reach any range short of the maximum: a flat shot and a lofted one.',
  goal:{text:'Land within 0.5 m of the flag using a lofted shot: launch angle of 50° or more.',ok:(p,S)=>p.th>=50&&Math.abs(S.R-40)<=.5},
  controls:[{k:'v',label:'Launch speed',min:5,max:30,step:.5,val:15,unit:'m/s'},{k:'th',label:'Launch angle',min:5,max:85,step:1,val:30,unit:'°'}],
  draw(g,p,S,t){const P=g.plot(0,95,0,48),vx=p.v*Math.cos(p.th*D),vy=p.v*Math.sin(p.th*D),T=2*vy/gr;S.R=vx*T;S.H=vy*vy/2/gr;S.T=T;P.axes('x (m)','y (m)');g.seg(P.X(40),P.Y(0),P.X(40),P.Y(7),g.fg,2);g.poly([[P.X(40),P.Y(7)],[P.X(44),P.Y(5.8)],[P.X(40),P.Y(4.6)]],null,0,g.wa);
   P.fn(x=>x*vy/vx-.5*gr*(x/vx)**2,g.ac,2.5,0,S.R);const tt=(t*1.2)%(T+.6),tc=Math.min(tt,T);g.dot(P.X(vx*tc),P.Y(vy*tc-.5*gr*tc*tc),g.fg,6)},
  read:(p,S)=>[['Range',S.R.toFixed(1)+' m'],['Peak height',S.H.toFixed(1)+' m'],['Flight time',S.T.toFixed(2)+' s']]},
 worked:{q:'A ball is launched at 25 m/s, 40° above horizontal, over level ground. Find the flight time, peak height and range.',steps:[
  R`${eq('Components',R`v_x=25\cos40^\circ=19.15\ \text{m/s}\qquad v_y=25\sin40^\circ=16.07\ \text{m/s}`)}`,
  R`<p>It lands when \(y\) returns to zero.</p>${eq('Flight time and height',R`t=\frac{2v_y}{g}=\frac{2(16.07)}{9.81}=3.28\ \text{s}\qquad H=\frac{16.07^{2}}{2(9.81)}=13.2\ \text{m}`)}`,
  R`${eq('Range',R`R=v_x\,t=19.15(3.28)=62.7\ \text{m}`)}<p>The range formula gives the same: \(25^2\sin80^\circ/9.81=62.7\) m.</p>`]},
 gen(){const v=ri(8,40),th=ri(3,15)*5;return {q:'A projectile leaves the ground at '+v+' m/s and '+th+'° above horizontal. Find its range on level ground. (g = 9.81 m/s², no drag)',a:v*v*Math.sin(2*th*D)/gr,unit:'m',sol:R`\(R=${v}^2\sin(${2*th}^\circ)/9.81\).`}},
 keep:['ΣF = ma. With balanced forces it reduces to statics.','A projectile is constant horizontal velocity plus vertical free fall.','Energy methods skip time; momentum methods handle impacts.'],
 paper:'Roll a marble off a table edge at a measured speed (time it over a marked 30 cm). Predict where it lands from the table height, mark the spot, then test.'});

/* ---------- ME3 ---------- */
ME({id:'me3',title:'Rotation, gears and power transmission',sum:'Torque, speed and power on a shaft, and how a gear pair trades one for the other.',gates:['s6','s5'],
 hook:{q:'An ideal gear reducer makes the output shaft turn four times slower than the input. What happens to torque?',opts:['Output torque is 4× smaller','Unchanged','Output torque is 4× larger'],a:2,why:'Power is torque times speed and an ideal gearbox passes all of it through. If speed drops by four, torque must rise by four.'},
 figcap:'A gear pair. The teeth force both rims to move at the same speed, so the larger gear turns slower, in the opposite direction, with more torque.',
 fig(g){const y=g.H/2,r1=g.H*.2,r2=g.H*.38,x1=g.W*.3,x2=x1+r1+r2;[[x1,r1,g.ac],[x2,r2,g.wa]].forEach(q=>{g.circ(q[0],y,q[1],q[2],4);g.dot(q[0],y,g.fg,4);for(let i=0;i<Math.round(q[1]/4);i++){const a=i*2*Math.PI/Math.round(q[1]/4);g.seg(q[0]+q[1]*Math.cos(a),y+q[1]*Math.sin(a),q[0]+(q[1]+6)*Math.cos(a),y+(q[1]+6)*Math.sin(a),q[2],3)}});
  g.txt('N₁ teeth',x1,y-r1-14,g.ac,'center',13);g.txt('ω₁, T₁',x1,y+r1+24,g.ac,'center',13);g.txt('N₂ teeth',x2,y-r2-12,g.wa,'center',13);g.txt('ω₂, T₂',x2,y+5+18,g.wa,'center',13)},
 idea:R`<p>Everything in straight-line dynamics has a rotational twin: angle for position, angular velocity \(\omega\) for velocity, torque \(T\) for force, and moment of inertia \(I\) for mass.</p>
${eq('Rotational dynamics',R`T=I\,\alpha\qquad E_k=\tfrac12I\,\omega^{2}\qquad P=T\,\omega`)}
<p>Shaft speeds are usually quoted in revolutions per minute. Convert before using any formula:</p>
${eq('rpm to rad/s',R`\omega=\frac{2\pi\,n}{60}`)}
<p>Where two gears mesh, the rims share one speed, so the tooth counts fix the speed ratio. An ideal pair passes power straight through, so torque changes by the inverse:</p>
${eq('Gear pair',R`\frac{\omega_1}{\omega_2}=\frac{N_2}{N_1}\qquad\frac{T_2}{T_1}=\frac{N_2}{N_1}`)}
<p>This is why motors, which like to spin fast with modest torque, are nearly always followed by a reducer. Real gear stages lose 1 to 3% each to friction. Belts, chains and screw drives follow the same power bookkeeping.</p>`,
 lab:{anim:true,intro:'A motor turns the teal gear at 1200 rpm. Choose tooth counts and motor power, and watch what arrives at the orange output gear.',
  goal:{text:'Deliver 300 rpm at the output with at least 400 N·m of torque.',ok:(p,S)=>Math.abs(S.n2-300)<.01&&S.T2>=400},
  controls:[{k:'n1',label:'Input gear teeth',min:10,max:40,step:1,val:20},{k:'n2',label:'Output gear teeth',min:10,max:120,step:1,val:40},{k:'P',label:'Motor power',min:1,max:20,step:.5,val:5,unit:'kW'}],
  draw(g,p,S,t){const w=2*Math.PI*1200/60;S.T1=p.P*1000/w;S.n2=1200*p.n1/p.n2;S.T2=S.T1*p.n2/p.n1;const s=Math.min((g.W-40)/(2*(p.n1+p.n2)),(g.H-30)/(2*Math.max(p.n1,p.n2))),r1=p.n1*s,r2=p.n2*s,y=g.H/2,x1=20+r1,x2=x1+r1+r2,a1=t*2.5;
   [[x1,r1,p.n1,a1,g.ac],[x2,r2,p.n2,-a1*p.n1/p.n2+Math.PI/p.n2+Math.PI,g.wa]].forEach(q=>{g.circ(q[0],y,q[1],q[4],3);for(let i=0;i<q[2];i++){const a=q[3]+i*2*Math.PI/q[2];g.seg(q[0]+(q[1]-3)*Math.cos(a),y+(q[1]-3)*Math.sin(a),q[0]+(q[1]+3)*Math.cos(a),y+(q[1]+3)*Math.sin(a),q[4],2)}g.seg(q[0],y,q[0]+q[1]*.8*Math.cos(q[3]),y+q[1]*.8*Math.sin(q[3]),g.fg,2);g.dot(q[0],y,g.fg,4)})},
  read:(p,S)=>[['Ratio',(p.n2/p.n1).toFixed(2)+' : 1'],['Output speed',S.n2.toFixed(0)+' rpm'],['Torque in → out',S.T1.toFixed(0)+' → '+S.T2.toFixed(0)+' N·m']]},
 worked:{q:'A 7.5 kW motor runs at 1750 rpm into a 5:1 reducer. Find the motor torque, and the output speed and torque (ideal gearbox).',steps:[
  R`${eq('Motor shaft',R`\omega=\frac{2\pi(1750)}{60}=183.3\ \text{rad/s}\qquad T=\frac{P}{\omega}=\frac{7500}{183.3}=40.9\ \text{N·m}`)}`,
  R`${eq('Output shaft',R`n_2=\frac{1750}{5}=350\ \text{rpm}\qquad T_2=5(40.9)=205\ \text{N·m}`)}<p>Check: \(205\times(2\pi\cdot350/60)=7500\) W. Power is unchanged.</p>`]},
 gen(){const P=pick([.75,1.5,2.2,4,5.5,7.5,11,15]),n=pick([720,960,1450,1750,2900,3500]);return {q:'A motor delivers '+P+' kW at '+n+' rpm. What torque is on its shaft?',a:P*1000/(2*Math.PI*n/60),unit:'N·m',sol:R`\(\omega=2\pi(${n})/60=${sig(2*Math.PI*n/60,4)}\) rad/s, then \(T=P/\omega\).`}},
 keep:['P = Tω, with ω in rad/s (rpm × 2π/60).','Speed ratio = inverse tooth ratio; torque ratio = tooth ratio.','A gearbox trades speed for torque. It never adds power.'],
 paper:'Count the teeth on the front and rear sprockets of a bicycle in two different gears. Compute both ratios and predict how many wheel turns one pedal turn gives, then check.'});

/* ---------- ME4 ---------- */
const MAT=[['Steel',200,250],['Aluminium',69,276],['Titanium',114,880]];
ME({id:'me4',title:'Mechanics of materials: stress, strain and stiffness',sum:'How much a loaded bar stretches, when it yields, and why stiffness often governs before strength does.',gates:['s6'],
 hook:{q:'A steel bar and an aluminium bar of identical size carry the same tensile load, well below yield. Which stretches more?',opts:['Steel','Aluminium, about three times as much','They stretch the same'],a:1,why:'Stretch depends on stiffness, Young\'s modulus E. Aluminium has roughly one third the modulus of steel (69 against 200 GPa), so it stretches about three times as far, even where its strength is similar.'},
 figcap:'A tensile test curve for a ductile metal. The straight part has slope E. Past the yield point the bar deforms permanently; unloading follows a line parallel to the elastic slope.',
 fig(g){const P=g.plot(0,10,0,6),f=x=>x<1.5?x*2.4:3.6+1.5*(1-Math.exp(-(x-1.5)*.6))-(x>7?.12*(x-7)**2:0);P.axes('strain ε','stress σ',{xt:[],yt:[]});P.fn(f,g.ac,3,0,9.3);g.dot(P.X(1.5),P.Y(3.6),g.wa,5);g.txt('yield',P.X(1.7),P.Y(3.3),g.wa,'left',13);g.dot(P.X(7),P.Y(f(7)),g.fg,5);g.txt('ultimate',P.X(7),P.Y(f(7))-10,g.fg,'center',13);g.txt('fracture',P.X(9.3),P.Y(f(9.3))+18,g.mu,'right',12);
  g.txt('slope = E',P.X(.9),P.Y(1.2),g.ac,'left',13);g.seg(P.X(4.2),P.Y(f(4.2)),P.X(4.2-f(4.2)/2.4),P.Y(0),g.mu,1.5);g.txt('unload',P.X(3.6),P.Y(1.6),g.mu,'left',11);g.txt('elastic',P.X(.1),P.Y(5.5),g.mu,'left',11);g.txt('plastic',P.X(4.5),P.Y(5.6),g.mu,'left',11)},
 idea:R`<p>Mechanics of materials asks what happens <i>inside</i> a part once you know the forces on it. Start with a straight bar pulled along its axis.</p>
${eq('Normal stress and strain',R`\sigma=\frac{P}{A}\qquad\varepsilon=\frac{\delta}{L}`)}
<p>A tensile test plots one against the other. Up to the <b>yield strength</b> \(S_y\) the material is elastic: stress is proportional to strain and the bar springs back when unloaded.</p>
${eq("Hooke's law and the stretch of a bar",R`\sigma=E\,\varepsilon\qquad\Rightarrow\qquad\delta=\frac{P\,L}{A\,E}`)}
<p>Beyond yield the bar takes a permanent set. The curve keeps rising to the <b>ultimate strength</b>, then the bar necks and breaks. Ductile metals give a long plastic region and plenty of warning; brittle materials such as cast iron or glass break with almost none.</p>
<p>A design must pass two separate checks:</p>
<ul><li><b>Strength</b>: stress stays below yield with a factor of safety, \(\text{FS}=S_y/\sigma\).</li><li><b>Stiffness</b>: deflection stays within what the machine can tolerate.</li></ul>
<p>They are governed by different properties (\(S_y\) and \(E\)). Heat treatment and alloying change strength a great deal but barely touch \(E\), so a part that is too flexible is fixed by geometry or a different material family, not a stronger grade.</p>
<p>Shear has the same structure: \(\tau=V/A\), \(\gamma\) for shear strain, \(\tau=G\gamma\).</p>`,
 lab:{intro:'A 1 m round bar in tension. Choose a material, a diameter and a load. The dot shows where you sit on the stress–strain line; the flat part is yield.',
  goal:{text:'In aluminium, carry 50 kN with a factor of safety of at least 2 and no more than 1.0 mm of stretch, using a bar no thicker than 32 mm. Which requirement decides the size?',ok:(p,S)=>p.mat===1&&p.P===50&&S.fs>=2&&S.dl<=1&&p.d<=32},
  controls:[{k:'mat',label:'Material',opts:MAT.map(m=>m[0]),val:0},{k:'d',label:'Diameter',min:5,max:50,step:.5,val:15,unit:'mm'},{k:'P',label:'Load',min:5,max:200,step:5,val:50,unit:'kN'}],
  draw(g,p,S){const m=MAT[p.mat],A=Math.PI*p.d*p.d/4,s=p.P*1000/A;S.s=s;S.fs=m[2]/s;S.dl=s/(m[1]*1000)*1000;const P=g.plot(0,.9,0,1000);P.axes('strain (%)','stress (MPa)');MAT.forEach((q,i)=>{const ey=q[2]/(q[1]*10);g.poly([[P.X(0),P.Y(0)],[P.X(ey),P.Y(q[2])],[P.X(.9),P.Y(q[2]*1.04)]],i===p.mat?g.ac:g.li,i===p.mat?3:1.5);});
   g.txt(m[0]+': yield '+m[2]+' MPa',P.X(.88),P.Y(m[2]*1.04)-5,g.ac,'right',12);const e=Math.min(s/(m[1]*10),.9),ys=Math.min(s,m[2]);g.dot(P.X(e),P.Y(s>m[2]?m[2]:s),s>m[2]?g.wa:g.fg,6);if(s>m[2])g.txt('yielded',P.X(e)-8,P.Y(ys)+16,g.wa,'right',12)},
  read:(p,S)=>[['Stress',S.s.toFixed(0)+' MPa'],['Stretch over 1 m',S.fs<1?'yielded':S.dl.toFixed(2)+' mm'],['Factor of safety',S.fs.toFixed(2)]]},
 worked:{q:'A steel rod 20 mm in diameter and 2 m long carries 60 kN in tension (E = 200 GPa, yield 250 MPa). Find the stress, the stretch and the factor of safety.',steps:[
  R`${eq('Area and stress',R`A=\frac{\pi(20)^{2}}{4}=314\ \text{mm}^{2}\qquad\sigma=\frac{60\,000}{314}=191\ \text{MPa}`)}`,
  R`<p>Work in N and mm so that MPa appears directly. \(E=200\,000\) MPa.</p>${eq('Stretch',R`\delta=\frac{PL}{AE}=\frac{(60\,000)(2000)}{(314)(200\,000)}=1.91\ \text{mm}`)}`,
  R`${eq('Factor of safety',R`\text{FS}=\frac{250}{191}=1.31`)}<p>It will not yield, but 1.3 is thin for most machinery. A 25 mm rod would give 122 MPa and FS = 2.0.</p>`]},
 gen(){const m=pick(MAT),P=ri(2,20)*5,L=pick([.5,1,1.5,2,3]),d=pick([10,12,16,20,25,30]);return {q:'A '+m[0].toLowerCase()+' bar (E = '+m[1]+' GPa) is '+d+' mm in diameter and '+L+' m long. How much does it stretch under '+P+' kN? Answer in mm.',a:P*1000*L*1000/(Math.PI*d*d/4*m[1]*1000),unit:'mm',tol:.03,sol:R`\(A=${sig(Math.PI*d*d/4,4)}\) mm², then \(PL/(AE)\) with everything in N, mm and MPa.`}},
 keep:['σ = P/A, ε = δ/L, and in the elastic range σ = Eε.','Strength (Sy) and stiffness (E) are separate checks with separate properties.','Stronger alloys of the same metal are no stiffer.'],
 paper:'Hang increasing weights from a rubber band and from a length of fishing line of similar size. Plot load against stretch for each on the grid and compare the slopes and linearity.'});

/* ---------- ME5 ---------- */
ME({id:'me5',title:'Torsion and shaft design',sum:'How a shaft carries torque as shear stress, and why diameter is by far the strongest lever.',gates:['me3','me4'],
 hook:{q:'You double the diameter of a solid shaft. By what factor does its torque capacity rise?',opts:['2×','4×','8×'],a:2,why:'Shear stress for a given torque falls with diameter cubed, so capacity rises with d³. Twice the diameter carries eight times the torque for four times the material.'},
 figcap:'Torsion of a round shaft. Shear stress is zero at the centre and rises in proportion to radius, reaching its maximum at the surface.',
 fig(g){const cx=g.W*.28,cy=g.H*.5,r=g.H*.36;g.circ(cx,cy,r,g.fg,3);g.dot(cx,cy,g.fg,3);g.poly([[cx,cy],[cx+r,cy],[cx+r,cy-r*.8]],g.wa,2,g.li);for(let i=1;i<=4;i++)g.arrow(cx+r*i/4,cy,cx+r*i/4,cy-r*.8*i/4,g.wa,2);g.txt('τ max at surface',cx+r+8,cy-r*.7,g.wa,'left',13);g.txt('τ = 0 at centre',cx-8,cy+18,g.mu,'right',11);
  const x0=g.W*.62,x1=g.W*.94,h=g.H*.2;g.rect(x0,cy-h,x1-x0,2*h,g.li,g.fg);for(let i=-1;i<=1;i++)g.seg(x0,cy+i*h*.6,x1,cy+i*h*.6-h*.5,g.ac,2);g.txt('T',x1-4,cy-h-8,g.fg,'right',15);g.txt('a straight line twists into a helix',(x0+x1)/2,cy+h+18,g.mu,'center',11)},
 idea:R`<p>A shaft transmitting power is twisted by the torque it carries. Each cross-section rotates slightly relative to its neighbour, which shears the material. For a round shaft the shear strain, and so the stress, grows linearly from zero on the axis to a maximum at the outer surface.</p>
${eq('Torsion formula',R`\tau=\frac{T\,r}{J}\qquad J=\frac{\pi d^{4}}{32}\ \text{(solid round shaft)}`)}
${eq('Maximum shear stress, solid shaft',R`\tau_\text{max}=\frac{16\,T}{\pi\,d^{3}}`)}
<p>\(J\) is the polar second moment of area: the torsional counterpart of \(I\) in bending. Because the centre of a solid shaft is lightly stressed, hollow shafts carry nearly the same torque for much less weight.</p>
${eq('Angle of twist over length L',R`\phi=\frac{T\,L}{G\,J}`)}
<p>\(G\) is the shear modulus, about 80 GPa for steel. As with bars, there are two checks: stress against an allowable value, and twist against what the machine can tolerate. Design usually starts from the power and speed:</p>
${eq('Torque from power',R`T=\frac{P}{\omega}=\frac{60\,P}{2\pi\,n}`)}
<p>Slow shafts carry big torques, which is why the low-speed side of any gearbox has the fat shaft.</p>`,
 lab:{intro:'A 1 m solid steel shaft. Set the power and speed it must transmit and choose a diameter from stock sizes. The stripes show the twist, exaggerated.',
  goal:{text:'Transmit 30 kW at 600 rpm with shear stress at or under 40 MPa, using the smallest stock diameter that works.',ok:(p,S)=>p.P===30&&p.n===600&&S.tau<=40&&p.d<=40},
  controls:[{k:'d',label:'Diameter',min:10,max:80,step:5,val:25,unit:'mm'},{k:'P',label:'Power',min:5,max:100,step:5,val:30,unit:'kW'},{k:'n',label:'Speed',min:100,max:3000,step:100,val:600,unit:'rpm'}],
  draw(g,p,S){const T=p.P*1000/(2*Math.PI*p.n/60),d=p.d/1000;S.T=T;S.tau=16*T/(Math.PI*d**3)/1e6;S.ph=T*1/(80e9*Math.PI*d**4/32)/D;const x0=g.W*.08,x1=g.W*.92,cy=g.H/2,h=g.H*.07+p.d*g.H*.004,bad=S.tau>40,sl=clamp(S.ph*6,0,2*h*3);
   g.rect(x0,cy-h,x1-x0,2*h,g.li,g.fg);g.c.save();g.c.beginPath();g.c.rect(x0,cy-h,x1-x0,2*h);g.c.clip();for(let i=-6;i<=6;i++)g.seg(x0,cy+i*h/3,x1,cy+i*h/3-sl,bad?g.wa:g.ac,2);g.c.restore();g.rect(x0-10,cy-h-12,10,2*h+24,g.mu);g.txt('fixed end',x0,cy+h+28,g.mu,'left',11);g.txt('T = '+T.toFixed(0)+' N·m',x1,cy-h-10,g.fg,'right',13);g.txt(bad?'over 40 MPa':'within 40 MPa',x1,cy+h+28,bad?g.wa:g.gd,'right',12)},
  read:(p,S)=>[['Torque',S.T.toFixed(0)+' N·m'],['Max shear stress',S.tau.toFixed(1)+' MPa'],['Twist over 1 m',S.ph.toFixed(2)+'°']]},
 worked:{q:'A solid 40 mm steel shaft carries 500 N·m. Find the maximum shear stress, and the twist over a 1.5 m length (G = 80 GPa).',steps:[
  R`${eq('Shear stress',R`\tau=\frac{16(500)}{\pi(0.040)^{3}}=39.8\times10^{6}\ \text{Pa}=39.8\ \text{MPa}`)}`,
  R`${eq('Polar second moment',R`J=\frac{\pi(0.040)^{4}}{32}=2.51\times10^{-7}\ \text{m}^{4}`)}${eq('Twist',R`\phi=\frac{(500)(1.5)}{(80\times10^{9})(2.51\times10^{-7})}=0.0373\ \text{rad}=2.14^\circ`)}`]},
 gen(){const T=pick([50,120,200,350,500,800,1200]),d=pick([20,25,30,40,50,60]);return {q:'A solid round shaft '+d+' mm in diameter carries a torque of '+T+' N·m. Find the maximum shear stress in MPa.',a:16*T/(Math.PI*(d/1000)**3)/1e6,unit:'MPa',sol:R`\(16T/(\pi d^3)\) with \(d=${d/1000}\) m, then divide by \(10^6\).`}},
 keep:['τmax = 16T / (πd³): capacity goes with diameter cubed.','Twist φ = TL / (GJ), and J goes with diameter to the fourth.','Get torque from power and speed first: T = P/ω.'],
 paper:'Draw a straight line along a foam pool noodle or a rubber eraser and twist it. Sketch what the line becomes, and mark where on the cross-section the material is working hardest.'});

/* ---------- ME6 ---------- */
ME({id:'me6',title:'Thermodynamics: work, heat and engine cycles',sum:'Read work off a pressure–volume diagram and see what limits the efficiency of an engine.',gates:['s5','m6'],
 hook:{q:'Diesel engines are generally more efficient than petrol engines. What is the main reason?',opts:['Diesel fuel holds far more energy','They run at a much higher compression ratio','They run cooler'],a:1,why:'Ideal cycle efficiency rises with compression ratio. Petrol engines are limited to roughly 8–12 by knock; diesels compress air alone and run at 15–22.'},
 figcap:'A pressure–volume diagram of an engine cycle. Work done by the gas in each stroke is the area under that curve, so the net work per cycle is the area enclosed by the loop.',
 fig(g){const P=g.plot(0,1.1,0,1.1),a=v=>.08/v**1.4,b=v=>.26/v**1.4,lo=.2,hi=1;g.c.fillStyle=g.li;g.c.beginPath();g.c.moveTo(P.X(lo),P.Y(a(lo)));for(let i=0;i<=40;i++){const v=lo+(hi-lo)*i/40;g.c.lineTo(P.X(v),P.Y(Math.min(b(v),1.08)))}for(let i=40;i>=0;i--){const v=lo+(hi-lo)*i/40;g.c.lineTo(P.X(v),P.Y(a(v)))}g.c.fill();
  P.axes('volume V','pressure P',{xt:[],yt:[]});P.fn(a,g.ac,2.5,lo,hi);P.fn(v=>Math.min(b(v),1.08),g.wa,2.5,lo,hi);g.seg(P.X(lo),P.Y(a(lo)),P.X(lo),P.Y(1.08),g.fg,2.5);g.seg(P.X(hi),P.Y(a(hi)),P.X(hi),P.Y(b(hi)),g.fg,2.5);
  g.txt('1',P.X(hi)+4,P.Y(a(hi))+4,g.fg,'left',13);g.txt('2',P.X(lo)-12,P.Y(a(lo)),g.fg,'left',13);g.txt('3',P.X(lo)-12,P.Y(1.02),g.fg,'left',13);g.txt('4',P.X(hi)+4,P.Y(b(hi)),g.fg,'left',13);g.txt('net work',P.X(.42),P.Y(.36),g.fg,'left',14);g.txt('compress',P.X(.55),P.Y(.08),g.ac,'left',11);g.txt('expand',P.X(.62),P.Y(.56),g.wa,'left',11);g.txt('heat in',P.X(lo)+6,P.Y(.75),g.mu,'left',11)},
 idea:R`<p>Thermodynamics is energy bookkeeping for systems that exchange heat and work. For a fixed mass of gas in a cylinder:</p>
${eq('First law for a closed system',R`\Delta U=Q-W`)}
<p>\(Q\) is heat added, \(W\) is work done by the gas, \(U\) is internal energy. When the piston moves, the work is pressure times the change in volume, so on a P–V diagram it is literally the area under the path:</p>
${eq('Boundary work',R`W=\int_{V_1}^{V_2}P\,dV`)}
${eq('Ideal gas, and a fast (adiabatic) compression',R`PV=mRT\qquad PV^{\gamma}=\text{constant}\quad(\gamma\approx1.4\text{ for air})`)}
<p>An engine runs a <b>cycle</b>: compress cold gas (costs a little work), add heat, expand hot gas (returns more work), reject heat. The enclosed loop area is what you keep.</p>
${eq('Thermal efficiency',R`\eta=\frac{W_\text{net}}{Q_\text{in}}`)}
<p>For the idealized petrol-engine (Otto) cycle the result depends only on the <b>compression ratio</b> \(r=V_\text{max}/V_\text{min}\):</p>
${eq('Otto cycle efficiency',R`\eta=1-\frac{1}{r^{\gamma-1}}`)}
<p>The <b>second law</b> says no engine can convert all its heat to work; some must be rejected to a colder sink. The Carnot limit \(1-T_c/T_h\) is the ceiling for any cycle between two temperatures. Real engines reach roughly half to two-thirds of their ideal-cycle figure.</p>`,
 lab:{intro:'An ideal Otto cycle on air, starting from 300 K and 1 bar. Change the compression ratio and the heat added per kilogram and watch the loop.',
  goal:{text:'Reach 60% thermal efficiency with the lowest compression ratio that does it.',ok:(p,S)=>S.eta>=.6&&p.r<=10.1},
  controls:[{k:'r',label:'Compression ratio r',min:4,max:14,step:.1,val:6},{k:'q',label:'Heat added',min:500,max:2500,step:100,val:1500,unit:'kJ/kg'}],
  draw(g,p,S){const T2=300*p.r**.4,T3=T2+p.q/.718,P2=p.r**1.4,P3=P2*T3/T2,lo=1/p.r;S.eta=1-p.r**-.4;S.T3=T3;S.P3=P3;const Pm=Math.max(60,Math.ceil(P3*1.12/20)*20),P=g.plot(0,1.08,0,Pm),a=v=>1/v**1.4,b=v=>P3*(lo/v)**1.4,cl=y=>Math.min(y,Pm);
   g.c.fillStyle=g.li;g.c.beginPath();g.c.moveTo(P.X(lo),P.Y(cl(a(lo))));for(let i=0;i<=40;i++){const v=lo+(1-lo)*i/40;g.c.lineTo(P.X(v),P.Y(cl(b(v))))}for(let i=40;i>=0;i--){const v=lo+(1-lo)*i/40;g.c.lineTo(P.X(v),P.Y(cl(a(v))))}g.c.fill();
   P.axes('V / Vmax','P (bar)');P.fn(v=>cl(a(v)),g.ac,2.5,lo,1);P.fn(v=>cl(b(v)),g.wa,2.5,lo,1);g.seg(P.X(lo),P.Y(cl(a(lo))),P.X(lo),P.Y(cl(P3)),g.fg,2.5);g.seg(P.X(1),P.Y(1),P.X(1),P.Y(b(1)),g.fg,2.5)},
  read:(p,S)=>[['Efficiency',(100*S.eta).toFixed(1)+' %'],['Net work',(S.eta*p.q).toFixed(0)+' kJ/kg'],['Peak T, P',S.T3.toFixed(0)+' K, '+S.P3.toFixed(0)+' bar']]},
 worked:{q:'An ideal Otto cycle has compression ratio 8 and receives 1800 kJ/kg of heat. Find the efficiency, the net work and the heat rejected.',steps:[
  R`${eq('Efficiency',R`\eta=1-\frac{1}{8^{0.4}}=1-0.435=0.565`)}`,
  R`${eq('Net work and rejected heat',R`w=0.565(1800)=1017\ \text{kJ/kg}\qquad q_\text{out}=1800-1017=783\ \text{kJ/kg}`)}<p>Even this ideal engine throws away 43% of its heat. That is the second law at work, not a design flaw.</p>`]},
 gen(){const r=pick([6,7,8,9,10,11,12,15,18]);return {q:'Find the ideal Otto cycle efficiency, in percent, for a compression ratio of '+r+' (γ = 1.4).',a:100*(1-r**-.4),unit:'%',abs:.4,sol:R`\(1-${r}^{-0.4}\).`}},
 keep:['First law: ΔU = Q − W. Work is the area under the P–V path.','Net work per cycle is the area inside the loop; η = W/Q.','Higher compression ratio, higher ideal efficiency. Carnot caps everything.'],
 paper:'Sketch the P–V loop of a bicycle pump stroke when you pump fast (it gets hot) and when you pump slowly (it stays cool). Which path lies higher, and which costs more work?'});

/* ---------- ME7 ---------- */
ME({id:'me7',title:'Fluid mechanics: continuity and Bernoulli',sum:'Why fluid speeds up in a narrow passage and its pressure falls, and how that measures flow.',gates:['s4','s2'],
 hook:{q:'Water flows steadily through a pipe that narrows and then widens again. In the narrow section the pressure is…',opts:['Higher than upstream','The same','Lower than upstream'],a:2,why:'The same flow must pass a smaller area, so it speeds up. The extra kinetic energy comes out of the pressure. This is the Bernoulli effect, and it is how venturi flow meters work.'},
 figcap:'A venturi. Mass conservation fixes the speeds (A₁v₁ = A₂v₂); energy conservation then fixes the pressures. Fast and narrow means low pressure.',
 fig(g){const cy=g.H*.58,x0=g.W*.06,x1=g.W*.94,R1=g.H*.2,R2=g.H*.08,xs=[x0,g.W*.3,g.W*.44,g.W*.56,g.W*.78,x1],rs=[R1,R1,R2,R2,R1,R1];g.poly(xs.map((x,i)=>[x,cy-rs[i]]),g.fg,3);g.poly(xs.map((x,i)=>[x,cy+rs[i]]),g.fg,3);g.arrow(x0+10,cy,x0+50,cy,g.ac,3);g.arrow(g.W*.42,cy,g.W*.58,cy,g.ac,3);g.txt('v₁, p₁',x0+12,cy+R1+18,g.fg,'left',14);g.txt('v₂, p₂',g.W*.5,cy+R1+18,g.fg,'center',14);
  [[g.W*.2,R1,g.H*.34],[g.W*.5,R2,g.H*.09]].forEach(q=>{const top=cy-q[1],lv=cy-R1-q[2];g.seg(q[0]-6,top,q[0]-6,cy-R1-g.H*.38,g.fg,2);g.seg(q[0]+6,top,q[0]+6,cy-R1-g.H*.38,g.fg,2);g.rect(q[0]-5,lv,10,top-lv,g.ac)});g.txt('high p',g.W*.2+12,g.H*.12,g.mu,'left',11);g.txt('low p',g.W*.5+12,g.H*.3,g.mu,'left',11)},
 idea:R`<p>Fluid mechanics applies the same conservation laws to matter that flows. For steady flow of a liquid (constant density), mass conservation between any two sections of a pipe is the <b>continuity equation</b>:</p>
${eq('Continuity',R`Q=A_1v_1=A_2v_2`)}
<p>Halve the diameter and the area drops fourfold, so the speed goes up fourfold. Energy conservation along the flow, neglecting friction, gives <b>Bernoulli's equation</b>:</p>
${eq("Bernoulli's equation",R`p+\tfrac12\rho v^{2}+\rho g z=\text{constant along a streamline}`)}
<p>The three terms are pressure energy, kinetic energy and potential energy, each per unit volume. If the flow speeds up at the same height, pressure must fall:</p>
${eq('Pressure drop in a horizontal contraction',R`p_1-p_2=\tfrac12\rho\left(v_2^{2}-v_1^{2}\right)`)}
<p>That drop is easy to measure, which makes a venturi a flow meter. If the throat pressure falls to the liquid's vapour pressure the liquid boils locally (<b>cavitation</b>), which erodes pumps and valves.</p>
<p>Real pipes add friction. The loss is expressed as a head and depends on the Reynolds number and pipe roughness through the friction factor \(f\):</p>
${eq('Darcy–Weisbach head loss',R`h_f=f\,\frac{L}{D}\,\frac{v^{2}}{2g}`)}`,
 lab:{anim:true,intro:'Water flows through a 100 mm pipe with a venturi throat. Inlet pressure is 50 kPa gauge. The columns show pressure at the inlet and the throat; the dots show speed.',
  goal:{text:'At 10 L/s, size the throat so the pressure drop is 20 kPa (within 0.6 kPa).',ok:(p,S)=>p.Q===10&&Math.abs(S.dp-20)<.6},
  controls:[{k:'d',label:'Throat diameter',min:20,max:100,step:.5,val:70,unit:'mm'},{k:'Q',label:'Flow rate',min:2,max:20,step:.5,val:10,unit:'L/s'}],
  draw(g,p,S,t){const A1=Math.PI*.1**2/4,A2=Math.PI*(p.d/1000)**2/4,v1=p.Q/1000/A1,v2=p.Q/1000/A2;S.v1=v1;S.v2=v2;S.dp=.5*1000*(v2*v2-v1*v1)/1000;S.p2=50-S.dp;const cy=g.H*.7,x0=g.W*.04,x1=g.W*.96,R1=g.H*.15,R2=R1*p.d/100,xs=[x0,g.W*.28,g.W*.42,g.W*.58,g.W*.76,x1],rs=[R1,R1,R2,R2,R1,R1];
   g.poly(xs.map((x,i)=>[x,cy-rs[i]]).concat(xs.map((x,i)=>[x,cy+rs[i]]).reverse()),null,0,g.li);g.poly(xs.map((x,i)=>[x,cy-rs[i]]),g.fg,3);g.poly(xs.map((x,i)=>[x,cy+rs[i]]),g.fg,3);
   const col=(x,top,pr)=>{const hh=clamp(pr/50,0,1.25)*g.H*.36;g.seg(x-7,top,x-7,cy-R1-g.H*.48,g.fg,2);g.seg(x+7,top,x+7,cy-R1-g.H*.48,g.fg,2);g.rect(x-6,cy-R1-hh,12,hh+top-(cy-R1),pr<-95?g.wa:g.ac);g.txt(pr.toFixed(0)+' kPa',x+12,cy-R1-hh+4,g.fg,'left',12)};col(g.W*.16,cy-R1,50);col(g.W*.5,cy-R2,S.p2);
   const L=x1-x0;for(let i=0;i<9;i++){let s=((t*.12*Math.sqrt(v1)+i/9)%1);const x=x0+L*s;let r=R1;for(let j=0;j<5;j++)if(x>=xs[j]&&x<=xs[j+1])r=rs[j]+(rs[j+1]-rs[j])*(x-xs[j])/(xs[j+1]-xs[j]);g.dot(x,cy+(i%3-1)*r*.5,g.fg,3)}
   if(S.p2<-95)g.txt('cavitation',g.W*.5,cy+R1+20,g.wa,'center',13)},
  read:(p,S)=>[['v inlet → throat',S.v1.toFixed(2)+' → '+S.v2.toFixed(2)+' m/s'],['Pressure drop',S.dp.toFixed(1)+' kPa'],['Throat pressure',S.p2<-95?'vapour forms':S.p2.toFixed(1)+' kPa']]},
 worked:{q:'Water flows at 8 L/s through a 100 mm pipe into a 50 mm venturi throat. Find both velocities and the pressure drop.',steps:[
  R`${eq('Continuity',R`v_1=\frac{0.008}{\pi(0.10)^{2}/4}=1.02\ \text{m/s}\qquad v_2=v_1\left(\frac{100}{50}\right)^{2}=4.07\ \text{m/s}`)}`,
  R`${eq('Bernoulli',R`p_1-p_2=\tfrac12(1000)\left(4.07^{2}-1.02^{2}\right)=7780\ \text{Pa}=7.8\ \text{kPa}`)}<p>Measure 7.8 kPa across this venturi and you know the flow is 8 L/s. The drop scales with flow squared.</p>`]},
 gen(){const v=pick([.5,1,1.5,2,3]),d1=pick([50,80,100,150,200]),d2=d1*pick([.4,.5,.6,.75]);return {q:'Water moves at '+v+' m/s in a '+d1+' mm pipe that narrows to '+d2+' mm. What is the speed in the narrow section?',a:v*(d1/d2)**2,unit:'m/s',sol:R`\(v_2=v_1(D_1/D_2)^2=${v}\times${sig((d1/d2)**2,4)}\).`}},
 keep:['Continuity: Q = Av. Narrow means fast.','Bernoulli: pressure + kinetic + potential energy is constant without friction.','Friction adds a head loss that grows with v² and L/D.'],
 paper:'Hold two sheets of paper a few centimetres apart and blow between them. Sketch what happens and explain it with Bernoulli. Then predict what a spoon does when you dangle its back in a stream from the tap.'});

/* ---------- ME8 ---------- */
ME({id:'me8',title:'Heat transfer: conduction and thermal resistance',sum:'Treat heat flow like electric current: temperature difference drives it, resistances in series oppose it.',gates:['s7','s5'],
 hook:{q:'A wall has a layer of insulation. You double that layer\'s thickness. Heat conducted through that layer, for the same temperature difference across it…',opts:['Halves','Drops to a quarter','Stays the same'],a:0,why:'Conduction is inversely proportional to thickness. Doubling the path halves the flow. The whole-wall saving is a little less than half, because the other layers and surface films have not changed.'},
 figcap:'Conduction through a slab. Temperature falls in a straight line across each layer, and the heat flux is the conductivity times the slope.',
 fig(g){const x0=g.W*.34,x1=g.W*.62,y0=g.H*.1,y1=g.H*.86;g.rect(x0,y0,x1-x0,y1-y0,g.li,g.fg);g.seg(x0,y0+26,x1,y1-40,g.wa,3);g.dot(x0,y0+26,g.wa,5);g.dot(x1,y1-40,g.wa,5);g.txt('T₁ (hot)',x0-8,y0+30,g.wa,'right',14);g.txt('T₂ (cold)',x1+8,y1-36,g.wa,'left',14);g.arrow(g.W*.1,g.H*.55,x0-8,g.H*.55,g.ac,4);g.arrow(x1+8,g.H*.3,g.W*.9,g.H*.3,g.ac,4);g.txt('q',g.W*.12,g.H*.5,g.ac,'left',16);
  g.seg(x0,y1+10,x1,y1+10,g.mu,1.5);g.txt('L',(x0+x1)/2,y1+24,g.mu,'center',13);g.txt('conductivity k',(x0+x1)/2,y0+16,g.fg,'center',12)},
 idea:R`<p>Heat moves from hot to cold by three mechanisms.</p>
${eq('Conduction through a solid (Fourier)',R`q=k\,A\,\frac{T_1-T_2}{L}`)}
${eq('Convection to a moving fluid (Newton)',R`q=h\,A\left(T_s-T_\infty\right)`)}
${eq('Radiation from a surface',R`q=\varepsilon\,\sigma\,A\left(T_s^{4}-T_\text{sur}^{4}\right)`)}
<p>\(k\) is thermal conductivity (W/m·K): about 400 for copper, 50 for steel, 0.7 for brick, 0.04 for insulation. \(h\) is the convection coefficient, which depends on the flow. Radiation uses absolute temperatures.</p>
<p>Conduction and convection are both "flow = driving force ÷ resistance", exactly like Ohm's law. Per square metre of wall:</p>
${eq('Thermal resistances',R`R_\text{cond}=\frac{L}{k}\qquad R_\text{conv}=\frac{1}{h}\qquad q''=\frac{T_\text{in}-T_\text{out}}{\sum R}`)}
<p>Layers in series add, like series resistors. The temperature drop across each layer is in proportion to its resistance, so the insulation, having most of the resistance, takes most of the drop. The inverse of the total resistance is the <b>U-value</b> used in building and heat-exchanger design.</p>`,
 lab:{intro:'A wall in cross-section: inside air at 20 °C, 100 mm of brick, a layer of insulation, outside air. The orange line is the temperature through the wall.',
  goal:{text:'With −10 °C outside, cut the heat loss to 10 W/m² or less using no more than 115 mm of insulation.',ok:(p,S)=>p.To===-10&&S.q<=10&&p.t<=.115},
  controls:[{k:'t',label:'Insulation thickness',min:0,max:.2,step:.005,val:.02,unit:'mm',fmt:v=>(v*1000).toFixed(0)},{k:'To',label:'Outside temperature',min:-30,max:10,step:1,val:-10,unit:'°C'}],
  draw(g,p,S){const Rs=[1/8,.1/.7,p.t/.04,1/25],Rt=Rs.reduce((a,b)=>a+b),q=(20-p.To)/Rt;S.q=q;S.U=1/Rt;const Ts=[20];Rs.forEach(r=>Ts.push(Ts[Ts.length-1]-q*r));S.Ti=Ts[1];
   const ppm=g.W*1.5,xw=g.W*.24,xb=xw+.1*ppm,xi=xb+p.t*ppm,Y=T=>g.H*.12+(20-T)/50*g.H*.76;g.rect(xw,8,xb-xw,g.H-16,g.li,g.fg);if(p.t>0)g.rect(xb,8,xi-xb,g.H-16,g.ac,g.fg);g.txt('brick',(xw+xb)/2,g.H-14,g.fg,'center',11);if(p.t>.03)g.txt('insulation',(xb+xi)/2,g.H-14,g.sf,'center',11);
   g.txt('inside 20 °C',8,Y(20)-8,g.mu,'left',11);g.txt('outside '+p.To+' °C',g.W-8,Y(p.To)+16,g.mu,'right',11);g.poly([[8,Y(20)],[xw-26,Y(20)],[xw,Y(Ts[1])],[xb,Y(Ts[2])],[xi,Y(Ts[3])],[xi+22,Y(p.To)],[g.W-8,Y(p.To)]],g.wa,3);[[xw,Ts[1]],[xb,Ts[2]],[xi,Ts[3]]].forEach(a=>g.dot(a[0],Y(a[1]),g.wa,4))},
  read:(p,S)=>[['Heat loss',S.q.toFixed(1)+' W/m²'],['Inner wall surface',S.Ti.toFixed(1)+' °C'],['U-value',S.U.toFixed(2)+' W/m²K']]},
 worked:{q:'A wall is 100 mm of brick (k = 0.7) plus 50 mm of insulation (k = 0.04), with film coefficients of 8 W/m²K inside and 25 outside. Inside is 20 °C, outside −10 °C. Find the heat loss per square metre.',steps:[
  R`${eq('Four resistances in series (m²K/W)',R`\frac{1}{8}+\frac{0.10}{0.7}+\frac{0.05}{0.04}+\frac{1}{25}=0.125+0.143+1.250+0.040=1.558`)}`,
  R`${eq('Heat flux',R`q''=\frac{20-(-10)}{1.558}=19.3\ \text{W/m}^{2}`)}<p>The insulation is 80% of the total resistance, so it takes 80% of the 30° drop. Without it the loss would be \(30/0.308=97\) W/m².</p>`]},
 gen(){const k=pick([.04,.15,.7,1.4,16,50]),L=pick([.02,.05,.1,.2,.3]),dT=ri(2,12)*5;return {q:'A slab '+L*1000+' mm thick with conductivity '+k+' W/m·K has '+dT+' °C across it. Find the heat flux in W/m².',a:k*dT/L,unit:'W/m²',sol:R`\(q''=k\,\Delta T/L=${k}\times${dT}/${L}\).`}},
 keep:['Three modes: conduction (kAΔT/L), convection (hAΔT), radiation (T⁴).','Thermal resistances in series add, exactly like resistors.','The biggest resistance takes the biggest temperature drop.'],
 paper:'Sketch the temperature profile through a double-glazed window: glass, air gap, glass, with a film on each side. Which layer has the steepest drop, and why is the gap the valuable part?'});

/* ---------- ME9 ---------- */
const Mag=(r,z)=>1/Math.sqrt((1-r*r)**2+(2*z*r)**2);
ME({id:'me9',title:'Vibration: forcing and resonance',sum:'What happens when a machine is shaken near its natural frequency, and how to keep it away from trouble.',gates:['m8'],
 hook:{q:'Soldiers are told to break step when crossing a light footbridge. Why?',opts:['To spread their weight','Marching in time could match the bridge\'s natural frequency and build up large motion','To reduce noise'],a:1,why:'A small push repeated at a structure\'s natural frequency adds energy every cycle. With little damping the motion grows far beyond what any single push would cause. That is resonance.'},
 figcap:'Response of a mass–spring–damper to steady shaking. Amplitude peaks when the forcing frequency is near the natural frequency; less damping means a taller, sharper peak.',
 fig(g){const P=g.plot(0,3,0,5.5);P.axes('frequency ratio r = ω / ωn','amplification',{xt:[0,1,1.414,2,3],fx:u=>u===1.414?'√2':String(u)});g.seg(P.X(1),P.Y(0),P.X(1),P.Y(5.5),g.li,1.5);g.seg(P.X(0),P.Y(1),P.X(3),P.Y(1),g.li,1.5);[[.1,g.wa],[.3,g.ac],[.7,g.mu]].forEach(q=>{P.fn(r=>Mag(r,q[0]),q[1],2.5);});g.txt('ζ = 0.1',P.X(1.08),P.Y(4.8),g.wa,'left',12);g.txt('ζ = 0.3',P.X(1.12),P.Y(1.9),g.ac,'left',12);g.txt('ζ = 0.7',P.X(.3),P.Y(.55),g.mu,'left',12);g.txt('isolation region',P.X(2.95),P.Y(.9),g.fg,'right',11)},
 idea:R`<p>The math refresher covered how a mass on a spring behaves when released. Machines add a twist: something keeps pushing, at a steady frequency, from an unbalanced rotor, a firing engine or a passing gear tooth.</p>
${eq('Forced, damped oscillator',R`m\,\ddot x+c\,\dot x+k\,x=F_0\sin\omega t`)}
<p>After a short start-up the mass settles into vibrating at the forcing frequency. How big that vibration is, compared with the static deflection \(F_0/k\), depends on just two numbers: the damping ratio \(\zeta\) and the <b>frequency ratio</b> \(r=\omega/\omega_n\).</p>
${eq('Amplification factor',R`M=\frac{X}{F_0/k}=\frac{1}{\sqrt{\left(1-r^{2}\right)^{2}+\left(2\zeta r\right)^{2}}}`)}
<ul><li>\(r\ll1\): slow forcing, the mass just follows. \(M\approx1\).</li><li>\(r\approx1\): <b>resonance</b>. \(M\approx1/(2\zeta)\), which is 10 for a typical lightly damped structure.</li><li>\(r>\sqrt2\): the mass cannot keep up. \(M<1\) and falls as \(1/r^{2}\).</li></ul>
<p>Design responses follow directly. Move the natural frequency away from the running speed (change \(k\) or \(m\)); add damping if you must pass through resonance; and to isolate a machine from its foundation, use soft mounts so that it runs well above \(r=\sqrt2\).</p>`,
 lab:{anim:true,intro:'The grey platform shakes with a fixed amplitude. Change how fast it shakes relative to the natural frequency, and how much damping there is. The mass moves at the amplified size.',
  goal:{text:'With damping ratio 0.10, find the frequency ratio where the amplification reaches its resonance value of 5.',ok:p=>Math.abs(p.z-.1)<.001&&Mag(p.r,p.z)>=4.9},
  controls:[{k:'r',label:'Frequency ratio r',min:.1,max:3,step:.05,val:.5},{k:'z',label:'Damping ratio ζ',min:.05,max:1,step:.05,val:.3}],
  draw(g,p,S,t){const M=Mag(p.r,p.z),ph=Math.atan2(2*p.z*p.r,1-p.r*p.r),w=2.2+p.r*2.2,cx=44,by=g.H-26,u=7,yb=by-u*Math.sin(w*t),ym=g.H*.42-clamp(M,0,6)*u*Math.sin(w*t-ph);g.rect(cx-30,yb,60,8,g.mu);const pts=[[cx,yb]];for(let i=1;i<=10;i++)pts.push([cx+(i%2?9:-9),yb+(ym+16-yb)*i/11]);pts.push([cx,ym+16]);g.poly(pts,g.fg,2);g.rect(cx-20,ym-16,40,32,g.ac);
   const P=g.plot(0,3,0,6,{x:84,w:g.W-84,l:28});P.axes('r','amplification');g.seg(P.X(0),P.Y(1),P.X(3),P.Y(1),g.li,1.5);P.fn(r=>Math.min(Mag(r,p.z),6),g.wa);g.dot(P.X(p.r),P.Y(Math.min(M,6)),g.fg,6)},
  read:p=>{const M=Mag(p.r,p.z);return [['Amplification',M.toFixed(2)+' ×'],['Region',p.r<.8?'below resonance':p.r<=1.25?'near resonance':p.r<1.414?'above resonance':'isolation'],['Peak ≈ 1/(2ζ)',(1/(2*p.z)).toFixed(1)+' ×']]}},
 worked:{q:'A 100 kg machine sits on mounts with total stiffness 400 000 N/m and damping ratio 0.1. It runs at 1500 rpm. Find the natural frequency, the frequency ratio and the amplification.',steps:[
  R`${eq('Natural frequency',R`f_n=\frac{1}{2\pi}\sqrt{\frac{400\,000}{100}}=10.1\ \text{Hz}`)}<p>Running speed is \(1500/60=25\) Hz, so \(r=25/10.1=2.48\).</p>`,
  R`${eq('Amplification',R`M=\frac{1}{\sqrt{(1-2.48^{2})^{2}+(2\cdot0.1\cdot2.48)^{2}}}=\frac{1}{\sqrt{26.6+0.25}}=0.19`)}<p>Well into the isolation region: the mounts pass on under a fifth of the static effect. The danger is run-up and run-down, when the machine passes through 10 Hz.</p>`]},
 gen(){const r=pick([.3,.5,.8,1,1.2,1.5,2,2.5,3]),z=pick([.05,.1,.2,.3,.5]);return {q:'A system with damping ratio '+z+' is forced at a frequency ratio of '+r+'. Find the amplification factor.',a:Mag(r,z),tol:.03,sol:R`\(1/\sqrt{(1-${r}^2)^2+(2\cdot${z}\cdot${r})^2}\).`}},
 keep:['Response depends on r = ω/ωn and ζ.','At resonance the amplification is about 1/(2ζ).','Run machines well away from r = 1; isolate by running above r = √2.'],
 paper:'Hold a ruler flat over a table edge and pluck it. Shorten the overhang and note how the pitch changes. Then sketch how you would mount a washing machine so that its spin speed sits in the isolation region.'});

/* ---------- ME10 ---------- */
const fb=-Math.log10(1.8)/3,fa=540*540/300,KT=[1,1.5,2.5],life=s=>s<=300?Infinity:(s/fa)**(1/fb);
ME({id:'me10',title:'Machine design: fatigue and stress concentration',sum:'Why parts break under repeated loads far below their strength, and how notches make it worse.',gates:['me4','m1'],
 hook:{q:'Bend a paperclip once and it survives. Bend it back and forth a few dozen times and it snaps. What is this failure called?',opts:['Yielding','Fatigue','Creep'],a:1,why:'Fatigue is failure under repeated loading. Each cycle grows a microscopic crack a little further until the remaining section can no longer carry the load. Most mechanical failures in service are fatigue failures.'},
 figcap:'An S–N curve for steel on log axes. Higher stress amplitude means fewer cycles to failure. Below the endurance limit, steel survives indefinitely.',
 fig(g){const P=g.plot(3,7.6,200,620);P.axes('cycles to failure N','stress amplitude (MPa)',{xt:[3,4,5,6,7],fx:u=>'10^'+u});g.poly([[P.X(3),P.Y(540)],[P.X(6),P.Y(300)],[P.X(7.6),P.Y(300)]],g.ac,3);g.dot(P.X(6),P.Y(300),g.wa,5);g.txt('endurance limit ≈ half the tensile strength',P.X(7.55),P.Y(300)+18,g.wa,'right',12);g.txt('finite life',P.X(4.2),P.Y(500),g.fg,'left',13);g.txt('infinite life',P.X(6.4),P.Y(330),g.fg,'left',13)},
 idea:R`<p>The static checks so far assume a load applied once. Machine parts see millions of cycles: a shaft turning under a bending load reverses its surface stress every revolution. Under such loading, cracks start at the surface and creep inward at stresses well below yield.</p>
<p>Fatigue strength is found by test and plotted as stress amplitude against cycles to failure, the <b>S–N curve</b>. On log axes it is close to a straight line, a power law of the kind from the first math lesson:</p>
${eq('Finite-life region',R`S=a\,N^{\,b}\qquad\Longleftrightarrow\qquad N=\left(\frac{S}{a}\right)^{1/b}`)}
<p>Steels show a knee at about a million cycles. Below that stress, the <b>endurance limit</b> \(S_e\) (roughly half the tensile strength for a polished specimen), life is effectively unlimited. Aluminium has no such floor.</p>
<p>Cracks start where stress is locally raised: holes, shoulders, keyways, threads, scratches. The <b>stress concentration factor</b> \(K_t\) multiplies the nominal stress there:</p>
${eq('Local stress at a notch',R`\sigma_\text{local}=K_t\,\sigma_\text{nominal}`)}
<p>A steady mean stress on top of the alternating part uses up some of the margin. The Goodman line combines the two:</p>
${eq('Goodman criterion',R`\frac{\sigma_a}{S_e}+\frac{\sigma_m}{S_{ut}}=\frac{1}{n}`)}
<p>Good fatigue design is mostly geometry and finish: generous fillet radii, smooth surfaces, no sharp corners in highly stressed zones.</p>`,
 lab:{intro:'A steel part with 600 MPa tensile strength under fully reversed loading. Set the nominal stress amplitude and the severity of any notch. The dot shows its life on the S–N curve.',
  goal:{text:'For a smooth part, find the stress amplitude that gives a life of 100 000 cycles (within 10%).',ok:(p,S)=>p.kt===0&&S.N>=9e4&&S.N<=1.1e5},
  controls:[{k:'kt',label:'Geometry',opts:['Smooth (Kt 1)','Fillet (Kt 1.5)','Sharp notch (Kt 2.5)'],val:0},{k:'s',label:'Nominal stress amplitude',min:100,max:600,step:1,val:450,unit:'MPa'}],
  draw(g,p,S){const sl=p.s*KT[p.kt];S.sl=sl;S.N=life(sl);const P=g.plot(3,7.6,200,620);P.axes('cycles to failure','local stress (MPa)',{xt:[3,4,5,6,7],fx:u=>'10^'+u});g.poly([[P.X(3),P.Y(540)],[P.X(6),P.Y(300)],[P.X(7.6),P.Y(300)]],g.ac,3);
   const ln=isFinite(S.N)?clamp(Math.log10(S.N),3,7.6):7.4,ys=clamp(sl,200,620);g.seg(P.X(3),P.Y(ys),P.X(ln),P.Y(ys),g.mu,1.5);if(isFinite(S.N))g.seg(P.X(ln),P.Y(ys),P.X(ln),P.Y(200),g.mu,1.5);g.dot(P.X(ln),P.Y(isFinite(S.N)?clamp(sl,300,540):ys),sl>540?g.wa:g.fg,6);if(sl>540)g.txt('fails within about 1000 cycles',P.X(3.1),P.Y(600),g.wa,'left',12)},
  read:(p,S)=>[['Local stress',S.sl.toFixed(0)+' MPa'],['Life',!isFinite(S.N)?'unlimited':S.N<1000?'< 1000 cycles':sig(S.N,3)+' cycles'],['At 10 cycles/s',!isFinite(S.N)?'—':S.N/36000<48?(S.N/36000).toFixed(1)+' hours':(S.N/864000).toFixed(1)+' days']]},
 worked:{q:'For this steel the finite-life line runs from 540 MPa at 10³ cycles to 300 MPa at 10⁶. Estimate the life of a smooth part at a stress amplitude of 400 MPa.',steps:[
  R`<p>Fit \(S=aN^b\) through the two points.</p>${eq('Slope and coefficient',R`b=\frac{\log(300/540)}{\log(10^{6}/10^{3})}=-0.0851\qquad a=\frac{540}{(10^{3})^{b}}=972\ \text{MPa}`)}`,
  R`${eq('Life at 400 MPa',R`N=\left(\frac{400}{972}\right)^{1/(-0.0851)}=\left(2.43\right)^{11.75}\approx34\,000\ \text{cycles}`)}<p>The exponent near 12 is the lesson: a 10% cut in stress roughly triples the life.</p>`]},
 gen(){const sa=pick([80,100,120,150,180]),sm=pick([50,100,150,200]),se=pick([250,300,350]),su=pick([600,700,800]);return {q:'A part sees an alternating stress of '+sa+' MPa on a mean stress of '+sm+' MPa. Endurance limit is '+se+' MPa, tensile strength '+su+' MPa. Find the Goodman factor of safety.',a:1/(sa/se+sm/su),tol:.03,sol:R`\(1/n=${sa}/${se}+${sm}/${su}=${sig(sa/se+sm/su)}\).`}},
 keep:['Repeated loads break parts well below yield. Check fatigue, not only static strength.','Steel has an endurance limit near half its tensile strength; life is a steep power law above it.','Notches multiply local stress. Radii and surface finish are fatigue design.'],
 paper:'Sketch a stepped shaft with a sharp internal corner at the step, then redraw it with a generous fillet. With the Pencil, draw how the "flow lines" of stress crowd at the sharp corner and relax around the fillet.'});
})();
