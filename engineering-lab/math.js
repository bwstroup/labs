'use strict';
/* Unit 1: engineering math refresher. Each lesson: hook, fig (picture beside the equations), idea, lab, worked, gen, keep, paper. */
(function(){
const D=Math.PI/180, cosd=a=>Math.cos(a*D), sind=a=>Math.sin(a*D);
const M=l=>{l.u='math';LESSONS.push(l)};

/* ---------- M1 ---------- */
const m1x=[1,2,3,5,8],m1y=m1x.map((x,i)=>3*x**1.5*[1.03,.97,1.02,.99,1.01][i]);
M({id:'m1',title:'Exponentials, logs and power laws',sum:'Why engineers plot on log paper: curves become straight lines and the slope is the exponent.',
 hook:{q:'Drag on a car is measured at several speeds. Plotted on log-log axes the points fall on a straight line of slope 2. What does that tell you?',opts:['Drag is proportional to speed','Drag is proportional to speed squared','Drag doubles every 2 m/s'],a:1,why:'A straight line on log-log axes means a power law, and its slope is the exponent. Slope 2 means drag grows with the square of speed.'},
 figcap:'The same power law drawn twice. Left: linear axes, a curve. Right: log-log axes, a straight line whose slope is the exponent n.',
 fig(g){const h=g.W/2,P=g.plot(0,4,0,16,{w:h}),Q=g.plot(-.3,.7,-.6,1.4,{x:h,w:h});P.axes('x','y');P.fn(x=>x*x);g.txt('y = x²',P.X(2.2),P.Y(9),g.ac,'left',13);
  Q.axes('log x','log y',{xt:[0,.301,.602],fx:u=>sig(10**u,1),yt:[0,.602,1.204],fy:u=>sig(10**u,2)});Q.fn(u=>2*u);
  g.seg(Q.X(0),Q.Y(0),Q.X(.301),Q.Y(0),g.wa,2);g.seg(Q.X(.301),Q.Y(0),Q.X(.301),Q.Y(.602),g.wa,2);g.txt('run 1',Q.X(.15),Q.Y(0)+14,g.wa,'center');g.txt('rise 2',Q.X(.301)+5,Q.Y(.3),g.wa)},
 idea:R`<p>Two families of curves cover a large share of engineering behavior. <b>Exponentials</b> describe anything whose rate of change is proportional to how much is there: cooling, radioactive decay, first-order reactions, capacitor discharge. <b>Power laws</b> describe scaling: area with length squared, drag with speed squared, pump power with speed cubed.</p>
${eq('Exponential: straight on semi-log axes',R`y=A\,e^{kx}\quad\Longrightarrow\quad \ln y=\ln A+k\,x`)}
${eq('Power law: straight on log-log axes',R`y=a\,x^{n}\quad\Longrightarrow\quad \log y=\log a+n\,\log x`)}
<p>Taking logs turns multiplication into addition and exponents into slopes. That is the picture above: the bend in the left panel becomes a ruler-straight line on the right, and you can read \(n\) off as rise over run.</p>
${eq('Exponent from two measurements',R`n=\frac{\log\left(y_2/y_1\right)}{\log\left(x_2/x_1\right)}`)}
<p>Three log rules do nearly all the work: \(\log(ab)=\log a+\log b\), \(\log(a/b)=\log a-\log b\), and \(\log(a^n)=n\log a\).</p>`,
 lab:{intro:'Five measured points follow some power law \\(y=a\\,x^{n}\\). Fit the curve to the points by eye, first on linear axes, then on log-log.',
  goal:{text:'Find the law behind the data: get n within 0.05 and a within 0.2. Notice how much easier it is on log-log axes.',ok:p=>Math.abs(p.n-1.5)<=.051&&Math.abs(p.a-3)<=.21},
  controls:[{k:'ax',label:'Axes',opts:['Linear','Log-log'],val:0},{k:'a',label:'Coefficient a',min:.5,max:6,step:.1,val:1},{k:'n',label:'Exponent n',min:.5,max:3,step:.05,val:1}],
  draw(g,p){const f=x=>p.a*x**p.n;if(p.ax){const P=g.plot(-.1,1,-.4,2.2);P.axes('x','y',{xt:[0,.301,.699,1],fx:u=>sig(10**u,1),yt:[0,1,2],fy:u=>sig(10**u,1)});P.fn(u=>Math.log10(f(10**u)));m1x.forEach((x,i)=>g.dot(P.X(Math.log10(x)),P.Y(Math.log10(m1y[i])),g.wa,5))}
   else{const P=g.plot(0,9,0,80);P.axes('x','y');P.fn(f);m1x.forEach((x,i)=>g.dot(P.X(x),P.Y(m1y[i]),g.wa,5))}},
  read(p){const e=Math.sqrt(m1x.reduce((s,x,i)=>s+(Math.log10(p.a*x**p.n)-Math.log10(m1y[i]))**2,0)/5);return [['Your law','y = '+p.a+' x^'+p.n],['Slope on log-log',p.n],['Misfit (log units)',e.toFixed(3)]]}},
 worked:{q:'A fan draws 2.0 kW at 600 rpm and 16.0 kW at 1200 rpm. If power follows a power law in speed, what is the exponent, and what power is needed at 900 rpm?',steps:[
  R`<p>Use the two-point formula. Speed ratio is 2, power ratio is 8.</p>${eq('Exponent',R`n=\frac{\log 8}{\log 2}=3`)}<p>This is the fan affinity law: power goes as speed cubed.</p>`,
  R`<p>Scale from the known point at 600 rpm.</p>${eq('Power at 900 rpm',R`P=2.0\left(\frac{900}{600}\right)^{3}=2.0\times3.375=6.75\ \text{kW}`)}`]},
 gen(){const n=pick([.5,1,1.5,2,3]),r=pick([2,3,4,10]),x1=pick([2,5,10]),y1=pick([3,4,6,12]),y2=y1*r**n;return {q:R`A quantity follows \(y=a\,x^{n}\). You measure \(y=${sig(y1)}\) at \(x=${x1}\) and \(y=${sig(y2,4)}\) at \(x=${x1*r}\). Find \(n\).`,a:n,abs:.03,sol:R`\(n=\log(${sig(y2/y1,4)})/\log(${r})=${n}\).`}},
 keep:['Straight on semi-log means exponential. Straight on log-log means power law.','The slope of a log-log line is the exponent.','Logs turn products into sums and powers into multipliers.'],
 paper:'Draw log-log axes on the scratch pad or on paper (two decades each way). Plot the area of a square against its side for sides 1, 2, 5 and 10, then the volume of a cube. Measure both slopes with a ruler.'});

/* ---------- M2 ---------- */
M({id:'m2',title:'Trigonometry and the unit circle',sum:'Sine and cosine as the two shadows of a rotating arm, and how to split any force into components.',
 hook:{q:'A 10 m ladder leans against a wall, making 60° with the ground. How high up the wall does it reach?',opts:['5.0 m','7.1 m','8.7 m'],a:2,why:'Height is the side opposite the angle: 10 sin 60° = 8.66 m. The foot sits 10 cos 60° = 5 m from the wall.'},
 figcap:'A right triangle with hypotenuse r. The side next to the angle is r cos θ, the side across from it is r sin θ.',
 fig(g){const x0=g.W*.2,y0=g.H*.82,L=Math.min(g.W*.55,g.H*1.1),a=35*D,x1=x0+L*Math.cos(a),y1=y0-L*Math.sin(a);g.poly([[x0,y0],[x1,y0],[x1,y1],[x0,y0]],g.fg,2);g.seg(x0,y0,x1,y1,g.ac,3);g.rect(x1-12,y0-12,12,12,null,g.mu);
  g.c.strokeStyle=g.wa;g.c.lineWidth=2;g.c.beginPath();g.c.arc(x0,y0,34,-a,0);g.c.stroke();g.txt('θ',x0+42,y0-8,g.wa,'left',15);g.txt('r',(x0+x1)/2-14,(y0+y1)/2-8,g.ac,'left',15);g.txt('r cos θ',(x0+x1)/2,y0+18,g.fg,'center',14);g.txt('r sin θ',x1+8,(y0+y1)/2,g.fg,'left',14)},
 idea:R`<p>Put a point on a circle of radius 1 and turn it through an angle \(\theta\) measured counter-clockwise from the positive x-axis. Its x-coordinate is \(\cos\theta\) and its y-coordinate is \(\sin\theta\). Everything else in trigonometry follows from that picture.</p>
${eq('Definitions on a right triangle',R`\sin\theta=\frac{\text{opposite}}{\text{hypotenuse}}\qquad\cos\theta=\frac{\text{adjacent}}{\text{hypotenuse}}\qquad\tan\theta=\frac{\sin\theta}{\cos\theta}`)}
${eq('Pythagoras on the unit circle',R`\sin^{2}\theta+\cos^{2}\theta=1`)}
<p>Engineers use this constantly to <b>resolve</b> a slanted quantity into perpendicular parts. A force \(F\) at angle \(\theta\) above horizontal is the same as two forces acting together:</p>
${eq('Components',R`F_x=F\cos\theta\qquad F_y=F\sin\theta`)}
<p>Angles in calculus and in rotating machinery are measured in radians: one full turn is \(2\pi\) rad, so \(180^\circ=\pi\) rad. As the point goes round at steady speed, its height traces a sine wave, which is why AC voltage, vibration and sound are all written with sines.</p>`,
 lab:{intro:'Drag the point around the circle, or use the slider. The teal bar is cos θ, the orange bar is sin θ, and the wave on the right is sin θ unrolled.',
  goal:{text:'Find the angle in the second quadrant (between 90° and 180°) where sin θ = 0.5.',ok:p=>Math.abs(p.th-150)<=1},
  controls:[{k:'th',label:'Angle θ',min:0,max:360,step:1,val:40,unit:'°'}],
  drag(p,S,x,y){if(x>S.cx+S.r+20)return null;let a=Math.atan2(S.cy-y,x-S.cx)/D;if(a<0)a+=360;return {th:a}},
  draw(g,p,S){const r=Math.min(g.H*.38,g.W*.2),cx=r+24,cy=g.H/2;S.cx=cx;S.cy=cy;S.r=r;const c=cosd(p.th),s=sind(p.th),px=cx+r*c,py=cy-r*s;
   g.seg(cx-r-8,cy,cx+r+8,cy,g.li,1);g.seg(cx,cy-r-8,cx,cy+r+8,g.li,1);g.circ(cx,cy,r,g.mu,1.5);g.seg(cx,cy,px,py,g.fg,2);g.seg(cx,cy,px,cy,g.ac,4);g.seg(px,cy,px,py,g.wa,4);g.dot(px,py,g.fg,7);
   const x0=cx+r+30,w=g.W-x0-10;g.seg(x0,cy,x0+w,cy,g.li,1);g.c.strokeStyle=g.mu;g.c.lineWidth=2;g.c.beginPath();for(let i=0;i<=120;i++){const a=i*3;const X=x0+w*a/360,Y=cy-r*sind(a);i?g.c.lineTo(X,Y):g.c.moveTo(X,Y)}g.c.stroke();
   const mx=x0+w*p.th/360;g.seg(mx,cy,mx,py,g.wa,4);g.dot(mx,py,g.wa,5);g.seg(px,py,mx,py,g.li,1);g.txt('0°',x0,cy+14);g.txt('360°',x0+w,cy+14,g.mu,'right')},
  read:p=>[['cos θ',cosd(p.th).toFixed(3)],['sin θ',sind(p.th).toFixed(3)],['θ in radians',(p.th*D).toFixed(3)]]},
 worked:{q:'A cable pulls on a bracket with 500 N at 35° above horizontal. Find the horizontal and vertical components.',steps:[
  R`<p>Sketch the force as the hypotenuse of a right triangle with the angle at the bracket. Horizontal is adjacent to the angle, so it takes the cosine.</p>${eq('Horizontal',R`F_x=500\cos35^\circ=409.6\ \text{N}`)}`,
  R`${eq('Vertical',R`F_y=500\sin35^\circ=286.8\ \text{N}`)}<p>Check with Pythagoras: \(\sqrt{409.6^{2}+286.8^{2}}=500\) N.</p>`]},
 gen(){const F=ri(5,90)*10,a=ri(2,16)*5,h=ri(0,1);return {q:R`A force of ${F} N acts at ${a}° above the horizontal. Find its ${h?'horizontal':'vertical'} component.`,a:h?F*cosd(a):F*sind(a),unit:'N',sol:R`\(F_${h?'x':'y'}=${F}\,${h?R`\cos`:R`\sin`} ${a}^\circ\).`}},
 keep:['cos goes with the side next to the angle, sin with the side across from it.','Any slanted vector is two perpendicular components: F cos θ and F sin θ.','A point going round a circle draws a sine wave.'],
 paper:'With the Pencil, draw a circle 10 grid squares in radius. Mark 30°, 45° and 60° with a protractor or by eye, read off the x and y coordinates in squares, divide by 10, and compare with your calculator.'});

/* ---------- M3 ---------- */
M({id:'m3',title:'Vectors and equilibrium',sum:'Add forces head to tail, find the resultant, and see what it takes for everything to balance.',gates:['m2'],
 hook:{q:'Two ropes each pull with 100 N on a ring, at right angles to each other. How big is the combined pull?',opts:['100 N','141 N','200 N'],a:1,why:'The two forces are the legs of a right triangle and the resultant is the hypotenuse: √(100² + 100²) = 141 N. Forces only add to 200 N if they point the same way.'},
 figcap:'Vector addition: slide B so its tail sits on the head of A. The resultant R runs from the start to the finish. Its components are the sums of the components.',
 fig(g){const ox=g.W*.15,oy=g.H*.85,s=Math.min(g.W/8,g.H/5.2),A=[4,1],B=[1.5,3],ax=ox+A[0]*s,ay=oy-A[1]*s,rx=ax+B[0]*s,ry=ay-B[1]*s;
  g.seg(ox,oy,rx,oy,g.li,1.5);g.seg(rx,oy,rx,ry,g.li,1.5);g.arrow(ox,oy,ax,ay,g.ac,3);g.arrow(ax,ay,rx,ry,g.wa,3);g.arrow(ox,oy,rx,ry,g.fg,3);
  g.txt('A',(ox+ax)/2,(oy+ay)/2+18,g.ac,'center',15);g.txt('B',(ax+rx)/2+12,(ay+ry)/2,g.wa,'left',15);g.txt('R = A + B',(ox+rx)/2-16,(oy+ry)/2-12,g.fg,'right',15);g.txt('Rx = Ax + Bx',(ox+rx)/2,oy+16,g.mu,'center');g.txt('Ry',rx+6,(oy+ry)/2,g.mu)},
 idea:R`<p>A vector has a size and a direction: force, velocity, electric field. You cannot add two of them like plain numbers unless they point along the same line. The reliable method is the one in the picture: break each into x and y components, add the components, then rebuild.</p>
${eq('Resultant of several forces',R`R_x=\sum F_x\qquad R_y=\sum F_y\qquad |R|=\sqrt{R_x^{2}+R_y^{2}}\qquad \theta=\operatorname{atan2}(R_y,R_x)`)}
<p>A body at rest (or moving at constant velocity) is in <b>equilibrium</b>: the resultant of all forces on it is zero. Graphically, the arrows drawn head to tail close back on the starting point.</p>
${eq('Equilibrium of a particle',R`\sum F_x=0\qquad\sum F_y=0`)}
<p>The <b>dot product</b> measures how much one vector points along another, and it is how work is defined.</p>
${eq('Dot product',R`\mathbf{A}\cdot\mathbf{B}=|A|\,|B|\cos\theta=A_xB_x+A_yB_y`)}`,
 lab:{intro:'Two forces act on a ring at the origin. The orange arrow is drawn from the head of the teal one, so the dark arrow is their resultant.',
  goal:{text:'Make the resultant 100 N pointing straight up (90°), within 3 N and 3°.',ok:(p,S)=>Math.abs(S.R-100)<=3&&Math.abs(S.a-90)<=3},
  controls:[{k:'f1',label:'Force 1 size',min:0,max:150,step:1,val:80,unit:'N'},{k:'a1',label:'Force 1 angle',min:0,max:360,step:1,val:0,unit:'°'},{k:'f2',label:'Force 2 size',min:0,max:150,step:1,val:60,unit:'N'},{k:'a2',label:'Force 2 angle',min:0,max:360,step:1,val:45,unit:'°'}],
  draw(g,p,S){const ox=g.W/2,oy=g.H/2,s=Math.min(g.W,g.H)/2/310*0.98*1.0;const k=Math.min(g.W,g.H)/2/300;g.seg(10,oy,g.W-10,oy,g.li,1);g.seg(ox,8,ox,g.H-8,g.li,1);g.circ(ox,oy,100*k,g.li,1);g.txt('100 N',ox+100*k+4,oy-4,g.mu,'left',11);
   const x1=p.f1*cosd(p.a1),y1=p.f1*sind(p.a1),x2=p.f2*cosd(p.a2),y2=p.f2*sind(p.a2),rx=x1+x2,ry=y1+y2;S.R=Math.hypot(rx,ry);S.a=(Math.atan2(ry,rx)/D+360)%360;S.rx=rx;S.ry=ry;
   g.arrow(ox,oy,ox+x1*k,oy-y1*k,g.ac,3);g.arrow(ox+x1*k,oy-y1*k,ox+rx*k,oy-ry*k,g.wa,3);g.arrow(ox,oy,ox+rx*k,oy-ry*k,g.fg,3.5);g.dot(ox,oy,g.fg,5)},
  read:(p,S)=>[['Rx, Ry',S.rx.toFixed(1)+', '+S.ry.toFixed(1)+' N'],['Resultant',S.R.toFixed(1)+' N'],['Direction',S.a.toFixed(1)+'°']]},
 worked:{q:'Forces of 300 N at 20° and 200 N at 110° act on a pin. Find the size and direction of the resultant.',steps:[
  R`${eq('x components',R`R_x=300\cos20^\circ+200\cos110^\circ=281.9-68.4=213.5\ \text{N}`)}${eq('y components',R`R_y=300\sin20^\circ+200\sin110^\circ=102.6+187.9=290.5\ \text{N}`)}`,
  R`${eq('Rebuild',R`|R|=\sqrt{213.5^{2}+290.5^{2}}=360.6\ \text{N}\qquad\theta=\tan^{-1}\frac{290.5}{213.5}=53.7^\circ`)}<p>Sanity check: the two forces are 90° apart, so the size should equal \(\sqrt{300^2+200^2}=360.6\) N. It does.</p>`]},
 gen(){const f1=ri(5,40)*10,f2=ri(5,40)*10,a1=ri(0,8)*10,a2=a1+ri(3,15)*10,rx=f1*cosd(a1)+f2*cosd(a2),ry=f1*sind(a1)+f2*sind(a2);return {q:R`Forces of ${f1} N at ${a1}° and ${f2} N at ${a2}° act on a point. Find the magnitude of the resultant.`,a:Math.hypot(rx,ry),unit:'N',sol:R`\(R_x=${rx.toFixed(1)}\), \(R_y=${ry.toFixed(1)}\) N, then \(\sqrt{R_x^2+R_y^2}\).`}},
 keep:['Never add magnitudes of vectors that point in different directions. Add components.','Equilibrium means the head-to-tail polygon closes.','Dot product = how much of one vector lies along the other.'],
 paper:'Draw a free-body diagram of a 20 kg traffic light hanging from two cables at 30° and 45° to the horizontal. Draw the three force arrows head to tail to scale on the grid and measure the cable tensions.'});

/* ---------- M4 ---------- */
M({id:'m4',title:'Complex numbers and phasors',sum:'A number with a size and an angle. The standard language of AC circuits, vibration and control.',gates:['m2','m1'],
 hook:{q:'Picture the number 3 as an arrow along the positive x-axis. What does multiplying it by i do to the arrow?',opts:['Stretches it','Rotates it 90° counter-clockwise','Flips it to −3'],a:1,why:'Multiplying by i is a quarter turn. Do it twice and you have turned 180°, which is multiplying by −1. That is all i² = −1 means geometrically.'},
 figcap:'The complex plane. z = a + bi is a point (or arrow) with horizontal part a, vertical part b, length r and angle θ.',
 fig(g){const ox=g.W*.3,oy=g.H*.78,s=Math.min(g.W/7,g.H/5),zx=ox+4*s*.8,zy=oy-3*s*.8;g.seg(ox-40,oy,g.W-20,oy,g.mu,1.5);g.seg(ox,g.H-8,ox,10,g.mu,1.5);g.txt('real',g.W-22,oy+15,g.mu,'right');g.txt('imaginary',ox+6,18);
  g.seg(zx,oy,zx,zy,g.wa,2);g.seg(ox,oy,zx,oy,g.ac,3);g.arrow(ox,oy,zx,zy,g.fg,3);g.dot(zx,zy,g.fg,5);g.txt('z = a + bi',zx+8,zy-6,g.fg,'left',14);g.txt('a = r cos θ',(ox+zx)/2,oy+16,g.ac,'center',13);g.txt('b = r sin θ',zx+8,(oy+zy)/2+4,g.wa,'left',13);g.txt('r',(ox+zx)/2-10,(oy+zy)/2-8,g.fg,'left',15);
  g.c.strokeStyle=g.mu;g.c.beginPath();g.c.arc(ox,oy,30,-Math.atan2(3,4),0);g.c.stroke();g.txt('θ',ox+36,oy-8,g.mu,'left',14)},
 idea:R`<p>A complex number \(z=a+bi\) is a point on a plane: \(a\) across, \(b\) up. Described instead by its length \(r\) and angle \(\theta\), it is the same triangle you met in trigonometry.</p>
${eq("Two descriptions, joined by Euler's formula",R`z=a+bi=r\left(\cos\theta+i\sin\theta\right)=r\,e^{i\theta}`)}
${eq('Converting',R`r=\sqrt{a^{2}+b^{2}}\qquad\theta=\operatorname{atan2}(b,a)`)}
<p>Addition works in the \(a+bi\) form (add the parts). Multiplication is easiest in the \(r,\theta\) form: <b>multiply the lengths, add the angles</b>.</p>
${eq('Multiplication',R`r_1e^{i\theta_1}\cdot r_2e^{i\theta_2}=r_1r_2\,e^{i(\theta_1+\theta_2)}`)}
<p>Now let the arrow spin at a steady rate \(\omega\). Its shadow on the real axis is a cosine wave. An arrow used this way is a <b>phasor</b>: its length is the wave's amplitude and its starting angle is the phase.</p>
${eq('A sinusoid as a spinning arrow',R`A\cos(\omega t+\varphi)=\operatorname{Re}\!\left[A\,e^{i\varphi}\,e^{i\omega t}\right]`)}
<p>This trick turns the calculus of sinusoids into algebra, which is why electrical engineers write impedances as complex numbers.</p>`,
 lab:{anim:true,intro:'The dark arrow spins. Its horizontal shadow, plotted against time, is the orange wave. The grey wave is a reference with amplitude 1 and phase 0.',
  goal:{text:'Make a wave with amplitude 2 that lags the reference by a quarter cycle (phase −90°).',ok:p=>Math.abs(p.A-2)<.05&&Math.abs(p.ph+90)<1},
  controls:[{k:'A',label:'Amplitude A',min:.5,max:3,step:.1,val:1},{k:'ph',label:'Phase φ',min:-180,max:180,step:5,val:30,unit:'°'},{k:'f',label:'Frequency',min:.1,max:1,step:.05,val:.25,unit:'Hz'}],
  draw(g,p,S,t){const r=Math.min(g.H*.13,g.W*.065),cx=3*r+18,cy=g.H/2,w=2*Math.PI*p.f,a=w*t+p.ph*D;g.seg(cx-3*r-6,cy,cx+3*r+6,cy,g.li,1);g.seg(cx,cy-3*r-6,cx,cy+3*r+6,g.li,1);g.circ(cx,cy,r,g.li,1);
   g.arrow(cx,cy,cx+r*Math.cos(w*t),cy-r*Math.sin(w*t),g.mu,2);const px=cx+p.A*r*Math.cos(a),py=cy-p.A*r*Math.sin(a);g.arrow(cx,cy,px,py,g.fg,3);g.seg(px,py,px,cy,g.li,1);g.seg(cx,cy,px,cy,g.wa,4);
   const x0=cx+3*r+26,W=g.W-x0-8,span=4;g.seg(x0,cy,x0+W,cy,g.li,1);[[1,0,g.mu,1.5],[p.A,p.ph*D,g.wa,2.5]].forEach(q=>{g.c.strokeStyle=q[2];g.c.lineWidth=q[3];g.c.beginPath();for(let i=0;i<=100;i++){const tt=t-span*i/100,X=x0+W*i/100,Y=cy-q[0]*r*Math.cos(w*tt+q[1]);i?g.c.lineTo(X,Y):g.c.moveTo(X,Y)}g.c.stroke()});
   g.txt('now',x0,cy+3*r+2);g.txt('4 s ago',x0+W,cy+3*r+2,g.mu,'right')},
  read:p=>[['Polar form',p.A+' ∠ '+p.ph+'°'],['a + bi',(p.A*cosd(p.ph)).toFixed(2)+(sind(p.ph)<0?' − ':' + ')+Math.abs(p.A*sind(p.ph)).toFixed(2)+'i'],['Timing',p.ph===0?'in step':(p.ph>0?'leads':'lags')+' by '+Math.abs(p.ph)+'°']]},
 worked:{q:'Write z = 3 + 4i in polar form, then multiply it by w = 1 + i.',steps:[
  R`${eq('Polar form of z',R`r=\sqrt{3^{2}+4^{2}}=5\qquad\theta=\tan^{-1}\tfrac{4}{3}=53.13^\circ`)}`,
  R`<p>Multiply out, using \(i^2=-1\).</p>${eq('Rectangular',R`(3+4i)(1+i)=3+3i+4i+4i^{2}=-1+7i`)}`,
  R`<p>Check with lengths and angles. \(w\) has length \(\sqrt2\) and angle 45°.</p>${eq('Polar',R`5\sqrt2=7.07\qquad53.13^\circ+45^\circ=98.13^\circ`)}<p>And \(|-1+7i|=\sqrt{50}=7.07\) with the angle in the second quadrant. Both routes agree.</p>`]},
 gen(){const a=ri(1,9),b=ri(1,9),m=ri(0,1);return m?{q:R`Find the angle, in degrees, of \(z=${a}+${b}i\).`,a:Math.atan2(b,a)/D,unit:'°',abs:.5,sol:R`\(\theta=\tan^{-1}(${b}/${a})\).`}:{q:R`Find the magnitude of \(z=${a}+${b}i\).`,a:Math.hypot(a,b),sol:R`\(r=\sqrt{${a}^2+${b}^2}\).`}},
 keep:['a + bi and r∠θ are the same point described two ways.','To multiply: multiply lengths, add angles. Multiplying by i is a quarter turn.','A phasor is a snapshot of a spinning arrow: length = amplitude, angle = phase.'],
 paper:'On the scratch pad, plot 1, i, −1 and −i. Then plot (1 + i), square it by multiplying lengths and adding angles, and confirm by algebra that you land on 2i.'});

/* ---------- M5 ---------- */
const f5=x=>.25*x**3-1.5*x+1,d5=x=>.75*x*x-1.5;
M({id:'m5',title:'Derivatives: rates of change',sum:'The slope of a curve at a point, built by shrinking a secant line until it becomes the tangent.',gates:['m1'],
 hook:{q:'A car\'s position is x(t) = t² metres. How fast is it going at t = 3 s?',opts:['3 m/s','6 m/s','9 m/s'],a:1,why:'Speed is the slope of the position curve. The derivative of t² is 2t, which is 6 m/s at t = 3. The 9 is how far it has gone, not how fast.'},
 figcap:'The derivative at a point is the slope of the tangent line there: rise over run on an infinitely small triangle.',
 fig(g){const P=g.plot(0,4,0,9),f=x=>.5*x*x,x0=2.4,m=x0;P.axes('x','f(x)');P.fn(f);P.fn(x=>f(x0)+m*(x-x0),g.wa,2,1,3.8);g.dot(P.X(x0),P.Y(f(x0)),g.fg,5);
  g.seg(P.X(x0),P.Y(f(x0)),P.X(3.4),P.Y(f(x0)),g.mu,1.5);g.seg(P.X(3.4),P.Y(f(x0)),P.X(3.4),P.Y(f(x0)+m),g.mu,1.5);g.txt('run dx',P.X(2.9),P.Y(f(x0))+14,g.mu,'center');g.txt('rise df',P.X(3.4)+4,P.Y(f(x0)+m/2),g.mu);g.txt('slope = df/dx',P.X(1.0),P.Y(6.5),g.wa,'left',14)},
 idea:R`<p>Average speed is distance over time between two moments. Slide the second moment toward the first and the average settles on a single value: the instantaneous rate. On a graph, the line through two points (a secant) swings into the tangent.</p>
${eq('Definition',R`\frac{df}{dx}=\lim_{h\to0}\frac{f(x+h)-f(x)}{h}`)}
<p>You rarely take that limit by hand. Four rules cover most engineering functions:</p>
${eq('Power, product and chain rules',R`\frac{d}{dx}x^{n}=n\,x^{n-1}\qquad(uv)'=u'v+uv'\qquad\frac{d}{dx}f\!\left(g(x)\right)=f'(g)\,g'(x)`)}
${eq('Exponentials and sinusoids',R`\frac{d}{dx}e^{kx}=k\,e^{kx}\qquad\frac{d}{dx}\sin x=\cos x\qquad\frac{d}{dx}\cos x=-\sin x`)}
<p>Every discipline has its own named derivatives: velocity \(v=dx/dt\), current \(i=dq/dt\), reaction rate \(r=-dC/dt\), power \(P=dE/dt\). And wherever a smooth curve peaks or bottoms out, its slope is zero, which is how designs are optimized: set \(df/dx=0\) and solve.</p>`,
 lab:{intro:'The orange line cuts the curve at x₀ and x₀ + h. Shrink h and watch it turn into the tangent. The readout compares its slope with the true derivative.',
  goal:{text:'At x₀ = 2, shrink h until the secant slope is within 0.05 of the true slope.',ok:p=>Math.abs(p.x0-2)<.051&&Math.abs((f5(p.x0+p.h)-f5(p.x0))/p.h-d5(p.x0))<.05},
  controls:[{k:'x0',label:'Point x₀',min:-2.5,max:2.5,step:.05,val:1},{k:'h',label:'Gap h',min:.01,max:2,step:.01,val:1.5}],
  draw(g,p){const P=g.plot(-3,4.6,-4,9);P.axes('x','f(x)');P.fn(f5);const m=(f5(p.x0+p.h)-f5(p.x0))/p.h;P.fn(x=>f5(p.x0)+d5(p.x0)*(x-p.x0),g.mu,1.5);P.fn(x=>f5(p.x0)+m*(x-p.x0),g.wa,2.5);g.dot(P.X(p.x0),P.Y(f5(p.x0)),g.fg,5);g.dot(P.X(p.x0+p.h),P.Y(f5(p.x0+p.h)),g.wa,5);g.txt('f(x) = x³/4 − 1.5x + 1',P.X(-2.9),P.Y(8),g.ac,'left',12)},
  read(p){const m=(f5(p.x0+p.h)-f5(p.x0))/p.h;return [['Secant slope',m.toFixed(3)],['True slope',d5(p.x0).toFixed(3)],['Error',(m-d5(p.x0)).toFixed(3)]]}},
 worked:{q:'The hourly cost of running a pipeline is C(x) = 2x + 50/x, where x is the pipe diameter in suitable units (bigger pipe costs more to buy, less to pump through). Which diameter is cheapest?',steps:[
  R`<p>Write \(50/x\) as \(50x^{-1}\) and differentiate with the power rule.</p>${eq('Slope of the cost curve',R`\frac{dC}{dx}=2-\frac{50}{x^{2}}`)}`,
  R`<p>The minimum is where the slope is zero.</p>${eq('Optimum',R`2=\frac{50}{x^{2}}\;\Rightarrow\;x=5\qquad C(5)=10+10=20`)}<p>At the optimum the two cost terms are equal, a pattern that recurs in many trade-offs.</p>`]},
 gen(){const a=ri(1,5),n=ri(2,4),b=ri(-6,6),c=ri(1,3);return {q:R`Find the slope of \(f(x)=${a}x^{${n}}${b<0?'-':'+'}${Math.abs(b)}x\) at \(x=${c}\).`,a:a*n*c**(n-1)+b,abs:.01,sol:R`\(f'(x)=${a*n}x^{${n-1}}${b<0?'-':'+'}${Math.abs(b)}\), evaluated at ${c}.`}},
 keep:['Derivative = slope of the tangent = instantaneous rate.','Power rule: bring the exponent down, reduce it by one.','At a smooth maximum or minimum the derivative is zero.'],
 paper:'Sketch any wavy curve on the scratch pad. Directly underneath, sketch its derivative by eye: mark where the slope is zero, where it is steepest, and where it is negative.'});

/* ---------- M6 ---------- */
const q6=t=>.3*t*t+1;
M({id:'m6',title:'Integrals: adding up a rate',sum:'Area under a curve as a pile of thin strips, and why it undoes the derivative.',gates:['m5'],
 hook:{q:'Water runs into a tank at 2 L/min for 5 minutes, then at 4 L/min for 5 more. How much was added?',opts:['20 L','30 L','40 L'],a:1,why:'Rate times time for each stretch, then add: 2×5 + 4×5 = 30 L. That sum of rate × time strips is exactly what an integral is.'},
 figcap:'The integral is the area under the rate curve. Each thin strip has height f(t) and width dt, so its area is the small amount f(t)·dt.',
 fig(g){const P=g.plot(0,6,0,6),f=t=>1+.12*t*t+.4*Math.sin(t);g.c.fillStyle=g.li;g.c.beginPath();g.c.moveTo(P.X(1),P.Y(0));for(let i=0;i<=60;i++){const t=1+4*i/60;g.c.lineTo(P.X(t),P.Y(f(t)))}g.c.lineTo(P.X(5),P.Y(0));g.c.fill();
  g.rect(P.X(3),P.Y(f(3.15)),P.X(3.3)-P.X(3),P.Y(0)-P.Y(f(3.15)),g.wa);P.axes('t','rate f(t)');P.fn(f);g.txt('f(t)',P.X(3.15),P.Y(f(3.15))-8,g.wa,'center',13);g.txt('dt',P.X(3.15),P.Y(0)-6,g.sf,'center',11);g.txt('a',P.X(1),P.Y(0)-4,g.fg,'center',13);g.txt('b',P.X(5),P.Y(0)-4,g.fg,'center',13);g.txt('area = total amount',P.X(.2),P.Y(5.2),g.fg,'left',13)},
 idea:R`<p>If you know how fast something is changing, the total change is the sum of rate × time over many short intervals. Make the intervals vanishingly thin and the sum becomes an integral: the exact area under the rate curve.</p>
${eq('Integral as a limit of strips',R`\int_a^b f(t)\,dt=\lim_{N\to\infty}\sum_{i=1}^{N}f(t_i)\,\Delta t`)}
<p>The <b>fundamental theorem of calculus</b> says you do not have to add strips. If \(F\) is any function whose derivative is \(f\), then:</p>
${eq('Fundamental theorem',R`\int_a^b f(t)\,dt=F(b)-F(a)\qquad\text{where }F'=f`)}
${eq('The power rule run backwards',R`\int t^{n}\,dt=\frac{t^{n+1}}{n+1}+C\qquad\int e^{kt}\,dt=\frac{e^{kt}}{k}+C`)}
<p>Engineering totals are integrals of rates: volume from flow, energy from power, impulse from force, charge from current. The area under a plasma concentration curve (AUC) is the same idea. When no formula exists, you go back to strips. The trapezoid and midpoint rules are the workhorses.</p>`,
 lab:{intro:'Flow into a tank is q(t) = 0.3t² + 1 L/min. Estimate the volume delivered by adding up strips, and compare three ways of choosing each strip\'s height.',
  goal:{text:'With T = 6 min, get the error under 1% using 10 strips or fewer.',ok:(p,S)=>p.T===6&&p.N<=10&&Math.abs(S.err)<1},
  controls:[{k:'me',label:'Strip height taken from',opts:['Left edge','Midpoint','Trapezoid'],val:0},{k:'N',label:'Number of strips',min:1,max:60,step:1,val:4},{k:'T',label:'End time T',min:1,max:10,step:.5,val:6,unit:'min'}],
  draw(g,p,S){const P=g.plot(0,10,0,32),h=p.T/p.N;let s=0;for(let i=0;i<p.N;i++){const a=i*h,b=a+h,ya=q6(a),yb=q6(b);if(p.me===2){s+=(ya+yb)/2*h;g.poly([[P.X(a),P.Y(0)],[P.X(a),P.Y(ya)],[P.X(b),P.Y(yb)],[P.X(b),P.Y(0)]],g.wa,1,g.li)}else{const y=p.me?q6(a+h/2):ya;s+=y*h;g.rect(P.X(a),P.Y(y),P.X(b)-P.X(a),P.Y(0)-P.Y(y),g.li,g.wa)}}
   const ex=.1*p.T**3+p.T;S.s=s;S.ex=ex;S.err=100*(s-ex)/ex;P.axes('t (min)','q (L/min)');P.fn(q6)},
  read:(p,S)=>[['Strip sum',S.s.toFixed(2)+' L'],['Exact',S.ex.toFixed(2)+' L'],['Error',S.err.toFixed(2)+' %']]},
 worked:{q:'A spring has stiffness k = 200 N/m. How much work does it take to stretch it from rest by 0.10 m?',steps:[
  R`<p>The force is not constant: it grows as \(F=kx\). Work is force integrated over distance. On an F–x graph that is the area of a triangle.</p>${eq('Set up',R`W=\int_0^{0.10}k\,x\,dx`)}`,
  R`${eq('Integrate',R`W=\tfrac12k\,x^{2}\Big|_0^{0.10}=\tfrac12(200)(0.10)^{2}=1.0\ \text{J}`)}<p>Triangle check: base 0.10 m, height 20 N, area ½ × 0.10 × 20 = 1.0 J.</p>`]},
 gen(){const a=ri(1,6),b=ri(1,9),T=ri(2,8);return {q:R`Flow into a tank is \(q(t)=${a}t+${b}\) L/min. How much enters between \(t=0\) and \(t=${T}\) min?`,a:a*T*T/2+b*T,unit:'L',sol:R`\(\int_0^{${T}}(${a}t+${b})\,dt=\tfrac{${a}}{2}(${T})^2+${b}(${T})\). It is also a trapezoid area.`}},
 keep:['Integral = area under the rate curve = total accumulated.','To integrate, find a function whose derivative is the integrand.','No formula? Add strips. Midpoint and trapezoid beat left-edge by a wide margin.'],
 paper:'Sketch a rate curve that rises, plateaus and falls. Count grid squares under it to estimate the integral, then sketch the running total above it and note where the total rises fastest.'});

/* ---------- M7 ---------- */
M({id:'m7',title:'First-order differential equations',sum:'One equation, one time constant, and it describes cooling, mixing, charging and decay alike.',gates:['m5','m1'],
 hook:{q:'Coffee at 90 °C sits in a 20 °C room. After one "time constant", how much of the 70° gap to room temperature has closed?',opts:['About half','About 63%','About 90%'],a:1,why:'Every first-order process covers 63.2% of the remaining gap in one time constant (1 − 1/e). After three it is 95% done, after five it is 99%.'},
 figcap:'First-order approach to a final value. After one time constant τ the gap has closed 63%, after 2τ 86%, after 3τ 95%.',
 fig(g){const P=g.plot(0,5,0,1.1);P.axes('time / τ','fraction of change',{xt:[0,1,2,3,4,5]});g.seg(P.X(0),P.Y(1),P.X(5),P.Y(1),g.mu,1);P.fn(t=>1-Math.exp(-t));[[1,'63%'],[2,'86%'],[3,'95%']].forEach(a=>{const y=1-Math.exp(-a[0]);g.seg(P.X(a[0]),P.Y(0),P.X(a[0]),P.Y(y),g.wa,1.5);g.dot(P.X(a[0]),P.Y(y),g.wa,5);g.txt(a[1],P.X(a[0])+6,P.Y(y)+14,g.wa,'left',13)});g.seg(P.X(0),P.Y(0),P.X(1),P.Y(1),g.mu,1.5);g.txt('initial slope hits the target at t = τ',P.X(1.1),P.Y(1)+ -6,g.mu,'left',11)},
 idea:R`<p>A differential equation states how fast something changes in terms of where it is now. The simplest useful one says: <b>the rate of change is proportional to the distance from the final value</b>.</p>
${eq('First-order linear equation',R`\tau\,\frac{dy}{dt}=y_\infty-y`)}
${eq('Its solution',R`y(t)=y_\infty+\left(y_0-y_\infty\right)e^{-t/\tau}`)}
<p>The single parameter \(\tau\), the <b>time constant</b>, sets the pace. The same equation appears with a different \(\tau\) in each field:</p>
<ul><li>Cooling object: \(\tau=mc_p/(hA)\)</li><li>RC circuit: \(\tau=RC\)</li><li>Stirred tank washing out: \(\tau=V/Q\)</li><li>First-order reaction or elimination: \(\tau=1/k\), half-life \(=\tau\ln2\)</li></ul>
<p>When an equation cannot be solved on paper, step it forward numerically. <b>Euler's method</b> uses the current slope to predict the next point:</p>
${eq("Euler's method",R`y_{n+1}=y_n+\Delta t\cdot\frac{dy}{dt}\bigg|_{n}`)}
<p>Small steps track the true curve. Large ones drift, and past \(\Delta t=2\tau\) the method blows up.</p>`,
 lab:{intro:'Coffee starts at 90 °C in a 20 °C room. The teal curve is the exact solution, the orange dots are Euler steps. Push the Euler step past 2τ and see what happens.',
  goal:{text:'Choose τ so the coffee is at 60 °C (within 0.5°) exactly 10 minutes in.',ok:p=>Math.abs(20+70*Math.exp(-10/p.tau)-60)<.5},
  controls:[{k:'tau',label:'Time constant τ',min:2,max:30,step:.1,val:8,unit:'min'},{k:'dt',label:'Euler step Δt',min:.5,max:20,step:.5,val:4,unit:'min'}],
  draw(g,p,S){const P=g.plot(0,40,0,100),f=t=>20+70*Math.exp(-t/p.tau);P.axes('t (min)','T (°C)');g.seg(P.X(0),P.Y(20),P.X(40),P.Y(20),g.mu,1);g.seg(P.X(10),P.Y(0),P.X(10),P.Y(100),g.li,1.5);g.seg(P.X(0),P.Y(60),P.X(40),P.Y(60),g.li,1.5);P.fn(f);
   let y=90,t=0,pts=[[P.X(0),P.Y(90)]],worst=0;while(t<40-1e-9){y+=p.dt*(20-y)/p.tau;t+=p.dt;worst=Math.max(worst,Math.abs(y-f(t)));pts.push([P.X(Math.min(t,40)),clamp(P.Y(y),-20,g.H+20)])}S.w=worst;g.poly(pts,g.wa,1.5);pts.forEach(q=>g.dot(q[0],q[1],g.wa,3.5));g.dot(P.X(10),P.Y(f(10)),g.fg,5)},
  read:(p,S)=>[['Exact T at 10 min',(20+70*Math.exp(-10/p.tau)).toFixed(1)+' °C'],['T at t = τ',(20+70/Math.E).toFixed(1)+' °C'],['Worst Euler error',S.w>999?'unstable':S.w.toFixed(1)+' °C']]},
 worked:{q:'A 100 µF capacitor charges through a 10 kΩ resistor. What is the time constant, and how long until it reaches 95% of the supply voltage?',steps:[
  R`${eq('Time constant',R`\tau=RC=(10\times10^{3}\ \Omega)(100\times10^{-6}\ \text{F})=1.0\ \text{s}`)}`,
  R`<p>Charging from zero: \(V/V_s=1-e^{-t/\tau}\). Set that to 0.95.</p>${eq('Solve for t',R`e^{-t/\tau}=0.05\;\Rightarrow\;t=-\tau\ln0.05=3.0\ \text{s}`)}<p>The rule of thumb "three time constants for 95%" comes from exactly this.</p>`]},
 gen(){const T0=ri(6,10)*10,Ta=ri(1,5)*5,tau=ri(4,20),t=ri(2,25);return {q:R`An object at ${T0} °C is placed in ${Ta} °C surroundings and cools with time constant ${tau} min. What is its temperature after ${t} min?`,a:Ta+(T0-Ta)*Math.exp(-t/tau),unit:'°C',abs:.3,sol:R`\(T=${Ta}+(${T0}-${Ta})e^{-${t}/${tau}}\).`}},
 keep:['Rate proportional to the remaining gap gives an exponential approach.','One time constant closes 63% of the gap. Three closes 95%.','τ = RC = V/Q = 1/k = mc/(hA): the same equation in every field.'],
 paper:'Do this for real: heat a mug of water, record its temperature every 2 minutes for 20 minutes, and plot ln(T − T_room) against time. The slope of the straight line is −1/τ.'});

/* ---------- M8 ---------- */
function x8(t,m,k,c){const w=Math.sqrt(k/m),z=c/(2*Math.sqrt(k*m));if(Math.abs(z-1)<1e-4)return Math.exp(-w*t)*(1+w*t);if(z<1){const wd=w*Math.sqrt(1-z*z);return Math.exp(-z*w*t)*(Math.cos(wd*t)+z*w/wd*Math.sin(wd*t))}const q=Math.sqrt(z*z-1),s1=-w*(z-q),s2=-w*(z+q);return (s2*Math.exp(s1*t)-s1*Math.exp(s2*t))/(s2-s1)}
M({id:'m8',title:'Second-order systems and oscillation',sum:'Mass, spring and damper: natural frequency, damping ratio, and the three ways a system can settle.',gates:['m7','m4'],
 hook:{q:'A car with worn-out shock absorbers hits a bump. What does the body do?',opts:['Returns smoothly without overshoot','Bounces up and down several times','Stays displaced'],a:1,why:'With little damping the spring and mass trade energy back and forth, so the car oscillates. Good dampers are tuned close to critical damping so it settles in about one motion.'},
 figcap:'The three characters of a second-order system released from the same displacement: underdamped (rings), critically damped (fastest without overshoot), overdamped (sluggish).',
 fig(g){const P=g.plot(0,6,-.7,1.1);P.axes('time','x');g.seg(P.X(0),P.Y(0),P.X(6),P.Y(0),g.mu,1);P.fn(t=>x8(t,1,10,.9),g.wa);P.fn(t=>x8(t,1,10,2*Math.sqrt(10)),g.ac,3);P.fn(t=>x8(t,1,10,18),g.mu);g.txt('ζ < 1 underdamped',P.X(1.5),P.Y(.62),g.wa,'left',12);g.txt('ζ = 1 critical',P.X(.55),P.Y(-.3),g.ac,'left',12);g.txt('ζ > 1 overdamped',P.X(2.8),P.Y(.3),g.mu,'left',12)},
 idea:R`<p>Add inertia to a first-order system and it can overshoot. The standard model is a mass \(m\) on a spring of stiffness \(k\) with a damper \(c\). Newton's second law gives:</p>
${eq('Mass, spring, damper',R`m\,\ddot x+c\,\dot x+k\,x=F(t)`)}
<p>Two numbers summarize its behavior. The <b>natural frequency</b> is how fast it would oscillate with no damping. The <b>damping ratio</b> compares the actual damping with the amount that just prevents oscillation.</p>
${eq('The two key parameters',R`\omega_n=\sqrt{\frac{k}{m}}\qquad\zeta=\frac{c}{2\sqrt{k\,m}}`)}
<ul><li>\(\zeta<1\): underdamped. Rings at \(\omega_d=\omega_n\sqrt{1-\zeta^{2}}\) inside a decaying envelope \(e^{-\zeta\omega_nt}\).</li><li>\(\zeta=1\): critically damped. Fastest return with no overshoot.</li><li>\(\zeta>1\): overdamped. No overshoot, but slow.</li></ul>
<p>The same equation governs an RLC circuit (L plays mass, R the damper, 1/C the spring), a building swaying in wind, and a control loop. Learn it once.</p>`,
 lab:{anim:true,intro:'The block is pulled down one unit and released, over and over. Change the mass, spring and damper and watch both the motion and its trace.',
  goal:{text:'Tune the damper so the system is critically damped: ζ between 0.97 and 1.03.',ok:p=>Math.abs(p.c/(2*Math.sqrt(p.k*p.m))-1)<=.03},
  controls:[{k:'m',label:'Mass m',min:.5,max:5,step:.1,val:1,unit:'kg'},{k:'k',label:'Spring k',min:5,max:100,step:1,val:40,unit:'N/m'},{k:'c',label:'Damper c',min:0,max:40,step:.2,val:1.2,unit:'N·s/m'}],
  draw(g,p,S,t){const tt=t%7,x=x8(tt,p.m,p.k,p.c),cx=44,top=14,mid=g.H*.52,A=g.H*.26,by=mid+x*A;g.rect(cx-30,top-6,60,6,g.mu);const pts=[[cx,top]];for(let i=1;i<=12;i++)pts.push([cx+(i%2?10:-10),top+(by-18-top)*i/13]);pts.push([cx,by-18]);g.poly(pts,g.fg,2);g.rect(cx-22,by-18,44,36,g.ac);g.seg(cx-34,mid,cx+34,mid,g.li,1);
   const P=g.plot(0,7,-1.1,1.1,{x:84,w:g.W-84,l:30});P.axes('t (s)','x');g.seg(P.X(0),P.Y(0),P.X(7),P.Y(0),g.mu,1);P.fn(u=>-x8(u,p.m,p.k,p.c),g.wa);g.dot(P.X(tt),P.Y(-x),g.fg,5)},
  read(p){const w=Math.sqrt(p.k/p.m),z=p.c/(2*Math.sqrt(p.k*p.m));return [['Natural freq.',(w/2/Math.PI).toFixed(2)+' Hz'],['Damping ratio ζ',z.toFixed(2)],['Character',Math.abs(z-1)<=.03?'critical':z<1?'underdamped':'overdamped']]}},
 worked:{q:'One corner of a car carries 250 kg on a spring of stiffness 20 000 N/m. Find the natural frequency in Hz and the damper value for critical damping.',steps:[
  R`${eq('Natural frequency',R`\omega_n=\sqrt{\frac{20\,000}{250}}=8.94\ \text{rad/s}\qquad f_n=\frac{\omega_n}{2\pi}=1.42\ \text{Hz}`)}`,
  R`<p>Critical damping is \(\zeta=1\).</p>${eq('Critical damper',R`c_c=2\sqrt{k\,m}=2\sqrt{(20\,000)(250)}=4472\ \text{N·s/m}`)}<p>Real cars run at roughly a quarter to a half of this for ride comfort.</p>`]},
 gen(){const m=pick([.5,1,2,5,10,50]),k=pick([50,200,800,2000,5000]);return {q:R`A ${m} kg mass sits on a spring of stiffness ${k} N/m. Find the natural frequency in Hz.`,a:Math.sqrt(k/m)/2/Math.PI,unit:'Hz',sol:R`\(f_n=\frac{1}{2\pi}\sqrt{${k}/${m}}\).`}},
 keep:['ωn = √(k/m): stiffer is faster, heavier is slower.','ζ = c / 2√(km) decides ring, critical or sluggish.','Mass–spring–damper and RLC are the same equation.'],
 paper:'Hang a weight on a rubber band or a spring, time 10 bounces, and compute the natural frequency. Then double the mass and predict the new period before you measure it (it should grow by √2).'});

/* ---------- M9 ---------- */
M({id:'m9',title:'Linear algebra: systems and matrices',sum:'Simultaneous equations as intersecting lines, and a matrix as a machine that stretches, shears and rotates space.',gates:['m3'],
 hook:{q:'Two linear equations in x and y plot as two lines. If the lines are parallel and distinct, how many solutions does the system have?',opts:['None','Exactly one','Infinitely many'],a:0,why:'A solution is a point on both lines. Parallel lines never meet, so there is none. Algebraically, the determinant of the coefficient matrix is zero.'},
 figcap:'Each equation is a line. The solution of the pair is the one point lying on both: here 2x + y = 5 and x − y = 1 meet at (2, 1).',
 fig(g){const P=g.plot(-1,5,-2,6);P.axes('x','y');g.seg(P.X(-1),P.Y(0),P.X(5),P.Y(0),g.mu,1);g.seg(P.X(0),P.Y(-2),P.X(0),P.Y(6),g.mu,1);P.fn(x=>5-2*x,g.ac,2.5,-.5,3.5);P.fn(x=>x-1,g.wa,2.5);g.dot(P.X(2),P.Y(1),g.fg,6);g.txt('(2, 1)',P.X(2)+8,P.Y(1)+4,g.fg,'left',14);g.txt('2x + y = 5',P.X(.2),P.Y(5.2),g.ac,'left',13);g.txt('x − y = 1',P.X(3.6),P.Y(3.6),g.wa,'left',13)},
 idea:R`<p>Engineering models produce many equations in many unknowns: every joint of a truss, every node of a circuit, every unit of a plant gives a balance. When the equations are linear they pack into one line:</p>
${eq('A linear system',R`\begin{aligned}2x+y&=5\\x-y&=1\end{aligned}\qquad\Longleftrightarrow\qquad\begin{bmatrix}2&1\\1&-1\end{bmatrix}\begin{bmatrix}x\\y\end{bmatrix}=\begin{bmatrix}5\\1\end{bmatrix}\qquad\text{or}\quad A\mathbf{x}=\mathbf{b}`)}
<p>Geometrically each equation is a line (a plane in 3-D) and the solution is where they meet. You solve by <b>elimination</b>: combine equations to remove one unknown at a time. Computers do the same thing on thousands of unknowns.</p>
<p>A matrix is also a <b>transformation</b>. It sends every point \((x,y)\) to a new point, and its two columns are simply where the unit vectors land.</p>
${eq('A matrix acting on a point',R`\begin{bmatrix}a&b\\c&d\end{bmatrix}\begin{bmatrix}x\\y\end{bmatrix}=\begin{bmatrix}ax+by\\cx+dy\end{bmatrix}`)}
${eq('Determinant',R`\det A=ad-bc`)}
<p>The determinant is the factor by which the matrix scales area. If it is zero the plane is squashed onto a line, information is lost, and \(A\mathbf{x}=\mathbf{b}\) has no unique solution.</p>`,
 lab:{intro:'The grey square and flag are the originals. The teal shape is what the matrix [a b; c d] does to them. The teal and orange arrows are the two columns of the matrix.',
  goal:{text:'Build the matrix that rotates everything 90° counter-clockwise without changing its size.',ok:p=>Math.abs(p.a)<.06&&Math.abs(p.b+1)<.06&&Math.abs(p.c-1)<.06&&Math.abs(p.d)<.06},
  controls:[{k:'a',label:'a (top left)',min:-2,max:2,step:.1,val:1.5},{k:'b',label:'b (top right)',min:-2,max:2,step:.1,val:.5},{k:'c',label:'c (bottom left)',min:-2,max:2,step:.1,val:0},{k:'d',label:'d (bottom right)',min:-2,max:2,step:.1,val:1}],
  draw(g,p){const ox=g.W/2,oy=g.H/2,s=Math.min(g.W,g.H)/6.4,T=(x,y)=>[ox+(p.a*x+p.b*y)*s,oy-(p.c*x+p.d*y)*s],I=(x,y)=>[ox+x*s,oy-y*s];for(let i=-6;i<=6;i++){g.seg(ox+i*s,0,ox+i*s,g.H,g.li,.6);g.seg(0,oy+i*s,g.W,oy+i*s,g.li,.6)}g.seg(0,oy,g.W,oy,g.mu,1);g.seg(ox,0,ox,g.H,g.mu,1);
   const sq=[[0,0],[1,0],[1,1],[0,1],[0,0]],fl=[[.3,.2],[.3,.85],[.75,.7],[.3,.55]];g.poly(sq.map(q=>I(q[0],q[1])),g.mu,1.5);g.poly(fl.map(q=>I(q[0],q[1])),g.mu,1.5);g.poly(sq.map(q=>T(q[0],q[1])),g.ac,2.5,g.li);g.poly(fl.map(q=>T(q[0],q[1])),g.fg,2);
   const e1=T(1,0),e2=T(0,1);g.arrow(ox,oy,e1[0],e1[1],g.ac,3);g.arrow(ox,oy,e2[0],e2[1],g.wa,3)},
  read(p){const d=p.a*p.d-p.b*p.c;return [['Determinant',d.toFixed(2)],['Area scale','× '+Math.abs(d).toFixed(2)],['Orientation',Math.abs(d)<.005?'collapsed':d<0?'mirrored':'kept']]}},
 worked:{q:'Solve 2x + y = 5 and x − y = 1 by elimination, then check with the picture.',steps:[
  R`<p>Add the two equations. The \(y\) terms cancel.</p>${eq('Eliminate y',R`(2x+y)+(x-y)=5+1\;\Rightarrow\;3x=6\;\Rightarrow\;x=2`)}`,
  R`${eq('Back-substitute',R`2-y=1\;\Rightarrow\;y=1`)}<p>The determinant is \((2)(-1)-(1)(1)=-3\), not zero, so the solution is unique. It matches the crossing point (2, 1) in the figure.</p>`]},
 gen(){let a,b,c,d;do{a=ri(1,5);b=ri(-4,4);c=ri(-4,4);d=ri(1,5)}while(a*d-b*c===0||b===0||c===0);const x=ri(-4,6),y=ri(-4,6),sg=v=>(v<0?'-':'+')+' '+Math.abs(v);return {q:R`Solve for \(x\): \(\;${a}x ${sg(b)}y=${a*x+b*y}\;\) and \(\;${c}x ${sg(d)}y=${c*x+d*y}\).`,a:x,abs:.01,sol:R`Eliminate \(y\). The solution is \(x=${x},\ y=${y}\).`}},
 keep:['Ax = b: every linear model in engineering has this shape.','Columns of a matrix are where the unit vectors land.','Determinant = area scale. Zero determinant means no unique solution.'],
 paper:'On the grid, draw the lines x + 2y = 8 and 3x − y = 3 with the Pencil and read off the crossing point. Then solve by elimination and compare.'});

/* ---------- M10 ---------- */
const pdf=(x,m,s)=>Math.exp(-.5*((x-m)/s)**2)/(s*Math.sqrt(2*Math.PI));
M({id:'m10',title:'Probability and statistics for engineers',sum:'The normal curve, standard deviation, and process capability: how variation decides whether a design works.',gates:['m6'],
 hook:{q:'A filling process is normally distributed with mean 100 and standard deviation 2. The spec is 94 to 106. Roughly what fraction falls outside?',opts:['About 5%','About 0.3%','About 32%'],a:1,why:'The limits sit exactly 3 standard deviations either side of the mean, and 99.73% of a normal distribution lies within ±3σ. That leaves 0.27%, or 2700 parts per million.'},
 figcap:'The normal distribution. About 68% of values fall within one standard deviation of the mean, 95% within two, 99.7% within three.',
 fig(g){const P=g.plot(-3.6,3.6,0,.44);[[3,g.li],[2,g.mu],[1,g.ac]].forEach(b=>{g.c.fillStyle=b[1];g.c.globalAlpha=b[0]===1?.55:.35;g.c.beginPath();g.c.moveTo(P.X(-b[0]),P.Y(0));for(let i=0;i<=60;i++){const x=-b[0]+2*b[0]*i/60;g.c.lineTo(P.X(x),P.Y(pdf(x,0,1)))}g.c.lineTo(P.X(b[0]),P.Y(0));g.c.fill();g.c.globalAlpha=1});
  P.axes('',' ',{xt:[-3,-2,-1,0,1,2,3],fx:u=>u===0?'μ':(u>0?'+':'−')+Math.abs(u)+'σ',yt:[]});P.fn(x=>pdf(x,0,1),g.fg,2.5);g.txt('68%',P.X(0),P.Y(.2),g.fg,'center',14);g.txt('95%',P.X(1.5),P.Y(.035),g.fg,'center',12);g.txt('99.7%',P.X(2.6),P.Y(.06),g.fg,'center',11)},
 idea:R`<p>No two parts, batches or measurements are identical. Statistics is how engineers describe that variation and design around it. Two numbers summarize most data sets:</p>
${eq('Mean and standard deviation of a sample',R`\bar x=\frac{1}{n}\sum x_i\qquad s=\sqrt{\frac{\sum\left(x_i-\bar x\right)^{2}}{n-1}}`)}
<p>When many small independent effects add up, the result follows the bell-shaped <b>normal distribution</b>. Distances from the mean are measured in standard deviations, the <b>z-score</b>:</p>
${eq('z-score',R`z=\frac{x-\mu}{\sigma}`)}
<p>An average of \(n\) readings is steadier than one reading. Its spread shrinks with the square root of \(n\):</p>
${eq('Standard error of a mean',R`\sigma_{\bar x}=\frac{\sigma}{\sqrt n}`)}
<p><b>Process capability</b> compares the natural spread of a process with the width of the specification.</p>
${eq('Capability indices',R`C_p=\frac{\text{USL}-\text{LSL}}{6\sigma}\qquad C_{pk}=\frac{\min\left(\text{USL}-\mu,\ \mu-\text{LSL}\right)}{3\sigma}`)}
<p>\(C_p\) asks whether the process could fit. \(C_{pk}\) asks whether it does, given where it is centred. A common target is \(C_{pk}\ge1.33\).</p>`,
 lab:{intro:'Specification limits are fixed at 94 and 106. Move the process mean and tighten or loosen its spread. The orange tails are out-of-spec product.',
  goal:{text:'Make the process capable: reach Cpk of 1.33 or better.',ok:p=>Math.min(106-p.mu,p.mu-94)/(3*p.sd)>=1.33},
  controls:[{k:'mu',label:'Process mean μ',min:95,max:105,step:.1,val:102.4},{k:'sd',label:'Standard deviation σ',min:.5,max:4,step:.05,val:2.5}],
  draw(g,p){const P=g.plot(88,112,0,.85);[[88,94],[106,112]].forEach(r=>{g.c.fillStyle=g.wa;g.c.beginPath();g.c.moveTo(P.X(r[0]),P.Y(0));for(let i=0;i<=40;i++){const x=r[0]+(r[1]-r[0])*i/40;g.c.lineTo(P.X(x),P.Y(pdf(x,p.mu,p.sd)))}g.c.lineTo(P.X(r[1]),P.Y(0));g.c.fill()});
   P.axes('measured value','',{yt:[]});P.fn(x=>pdf(x,p.mu,p.sd),g.ac,2.5);[94,106].forEach(x=>g.seg(P.X(x),P.Y(0),P.X(x),P.Y(.85),g.fg,2));g.txt('LSL',P.X(94)-4,P.Y(.8),g.fg,'right');g.txt('USL',P.X(106)+4,P.Y(.8),g.fg);g.seg(P.X(p.mu),P.Y(0),P.X(p.mu),P.Y(pdf(p.mu,p.mu,p.sd)),g.mu,1.5)},
  read(p){const out=Qtail((106-p.mu)/p.sd)+Qtail((p.mu-94)/p.sd),ppm=out*1e6;return [['Cp',(12/(6*p.sd)).toFixed(2)],['Cpk',(Math.min(106-p.mu,p.mu-94)/(3*p.sd)).toFixed(2)],['Out of spec',ppm<1?'< 1 ppm':ppm<1000?ppm.toFixed(0)+' ppm':(out*100).toFixed(2)+' %']]}},
 worked:{q:'A tablet weight has σ = 2.0 mg. You weigh 25 tablets and get a mean of 250.6 mg. Give the standard error and an approximate 95% interval for the true mean.',steps:[
  R`${eq('Standard error',R`\sigma_{\bar x}=\frac{2.0}{\sqrt{25}}=0.40\ \text{mg}`)}`,
  R`<p>About 95% of a normal distribution lies within 1.96 standard errors.</p>${eq('95% interval',R`250.6\pm1.96(0.40)=250.6\pm0.8\ \text{mg}`)}<p>To halve that interval you would need four times as many tablets.</p>`]},
 gen(){const lsl=pick([90,95,48,9.5]),w=pick([2,4,6,10])*(lsl<20?.1:1),usl=lsl+w,mu=lsl+w*pick([.4,.5,.55,.6,.7]),sd=w/pick([4,5,6,8,10]);return {q:R`Spec limits are ${sig(lsl,4)} and ${sig(usl,4)}. The process runs at mean ${sig(mu,5)} with standard deviation ${sig(sd,3)}. Find \(C_{pk}\).`,a:Math.min(usl-mu,mu-lsl)/(3*sd),abs:.02,sol:R`Nearest limit is ${sig(Math.min(usl-mu,mu-lsl),3)} away, divided by \(3\sigma=${sig(3*sd,3)}\).`}},
 keep:['Measure distance from the mean in standard deviations.','Averages tighten as 1/√n: four times the data halves the uncertainty.','Cpk rewards both small spread and good centring.'],
 paper:'Measure something 20 times (the mass of 20 coins, or 20 timings of a pendulum). Draw a dot plot on the grid, mark the mean and ±1 standard deviation, and count how many points fall inside.'});
})();
