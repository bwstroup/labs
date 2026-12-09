'use strict';
/* Stage 2: computer engineering deep dive, the second half of the electricity-to-computer track.
   CMOS gates, universal logic, binary arithmetic, the ALU and flags, flip-flops and the clock, memory and addresses,
   machine code, the 6502's registers and stack, and a capstone: a cycle-by-cycle 6502 running a real program. */
(function(){
const CE=l=>{l.u='comp';LESSONS.push(l)};
const h2=v=>(v&255).toString(16).padStart(2,'0').toUpperCase(),h4=v=>(v&0xFFFF).toString(16).padStart(4,'0').toUpperCase();
const bits8=v=>(v&255).toString(2).padStart(8,'0');

/* ---------- CE1 ---------- */
const GATES={NOT:{up:'one',dn:'one'},NAND:{up:'par',dn:'ser'},NOR:{up:'ser',dn:'par'}};
const gateOut=(k,a,b)=>k==='NOT'?1-a:k==='NAND'?1-(a&b):1-(a|b);
CE({id:'ce1',title:'CMOS: building gates from transistors',sum:'Pair every n-channel switch with an opposite p-channel one, and you get gates that use almost no power when they sit still. NOT, NAND and NOR, transistor by transistor.',gates:['ee9'],
 links:[['../code-lab/#/c/h0-gates','Code Lab: Logic gates']],
 hook:{q:'Your phone has billions of transistors. Why doesn’t it melt?',opts:['Most of them are switched off','In CMOS, current only flows for an instant while a gate switches, not while it holds a value','Phones use very low voltage, so there is no current'],a:1,why:'In a CMOS gate there is never a closed path from the supply to ground once it settles: one side is on, the other off. Power is spent only to charge and discharge wires when a value changes. That is why idle chips stay cool and why speed (switching more often) costs heat.'},
 figcap:'A CMOS inverter. The p-channel transistor (top) conducts when its input is 0 and connects the output to 5 V. The n-channel one (bottom) conducts when the input is 1 and connects the output to ground. Exactly one is on.',
 fig(g){const cx=g.W*.45,yT=18,yB=g.H-18,ym=g.H/2;g.seg(cx-80,yT,cx+80,yT,g.fg,2);g.seg(cx-80,yB,cx+80,yB,g.fg,2);g.txt('5 V',cx+86,yT+4,g.fg,'left',12);g.txt('ground',cx+86,yB+4,g.fg,'left',12);
  g.seg(cx,yT,cx,yB,g.fg,2);g.rect(cx-28,yT+18,56,30,g.wa,g.fg);g.txt('p: on if 0',cx,yT+38,g.fg,'center',11);g.rect(cx-28,yB-48,56,30,g.ac,g.fg);g.txt('n: on if 1',cx,yB-28,g.fg,'center',11);
  g.seg(cx,ym,cx+90,ym,g.fg,2);g.dot(cx+90,ym,g.fg,5);g.txt('out',cx+98,ym+4,g.fg,'left',13);g.seg(cx-90,ym,cx-44,ym,g.fg,2);g.seg(cx-44,yT+33,cx-44,yB-33,g.fg,1.5);g.seg(cx-44,yT+33,cx-28,yT+33,g.fg,1.5);g.seg(cx-44,yB-33,cx-28,yB-33,g.fg,1.5);g.txt('in',cx-96,ym+4,g.fg,'right',13)},
 idea:R`<p>The resistor-load inverter from the last unit has a flaw: when its output is 0, current flows through the resistor all the time, wasting power. With millions of gates that becomes a heater.</p>
<p><b>CMOS</b> (complementary MOS) fixes it with a second kind of transistor. A <b>p-channel</b> MOSFET is the mirror image of the n-channel one: it conducts when its gate is <i>low</i>. Each gate has two networks:</p>
<ul><li>a <b>pull-up</b> network of p-channel transistors between 5 V and the output, and</li><li>a <b>pull-down</b> network of n-channel transistors between the output and ground, wired as its exact opposite.</li></ul>
<p>Transistors <b>in series</b> conduct only if both are on (AND); <b>in parallel</b>, if either is (OR). A NAND gate puts two n-channel transistors in series below and two p-channel in parallel above: the output is pulled to 0 only when A <i>and</i> B are 1. NOR swaps the two arrangements. Four transistors each; an inverter takes two; AND is NAND plus an inverter, six.</p>
<p>Because one network is always off once the output settles, power is only used to charge the wires each time a value changes:</p>
${eq('Dynamic power of CMOS logic',R`P=\alpha\,C\,V^{2}f`)}
<p>\(C\) is the capacitance being switched, \(V\) the supply, \(f\) the clock and \(\alpha\) the fraction of it that switches each tick. The \(V^{2}\) is why chip supplies fell from 5 V to about 1 V. The 6502 predates CMOS in microprocessors: it is NMOS, with a resistor-like pull-up on every gate. Its later twin, the 65C02, is CMOS.</p>`,
 lab:{intro:'Pick a CMOS gate and set its inputs. Lit transistors are conducting. Follow the lit path: to 5 V means output 1, to ground means output 0.',
  goal:{text:'Find the only input pair that makes NAND output 0. Then find the only pair that makes NOR output 1.',ok:(p,S)=>{const k=['NOT','NAND','NOR'][p.k];if(k==='NAND'&&p.a&&p.b)S.n=1;if(k==='NOR'&&!p.a&&!p.b)S.o=1;return !!(S.n&&S.o)}},
  controls:[{k:'k',label:'Gate',opts:['NOT','NAND','NOR'],val:1},{k:'a',label:'Input A',opts:['0','1'],val:0},{k:'b',label:'Input B',opts:['0','1'],val:0}],
  draw(g,p){const k=['NOT','NAND','NOR'][p.k],G=GATES[k],A=p.a,B=k==='NOT'?p.a:p.b,cx=g.W*.42,yT=16,yB=g.H-16,ym=g.H/2,bw=Math.min(78,g.W*.2),bh=26;
   const box=(x,y,lab,on,pch)=>{g.rect(x-bw/2,y-bh/2,bw,bh,on?(pch?g.wa:g.ac):g.sf,g.fg);g.txt(lab,x,y+4,on?g.sf:g.mu,'center',11)};
   g.seg(cx-120,yT,cx+120,yT,g.fg,2);g.seg(cx-120,yB,cx+120,yB,g.fg,2);g.txt('5 V',cx-124,yT+4,g.fg,'right',12);g.txt('0 V',cx-124,yB+4,g.fg,'right',12);
   const net=(type,y0,y1,pch)=>{const on=v=>pch?v===0:v===1,ins=k==='NOT'?[A]:[A,B],names=k==='NOT'?['A']:['A','B'],lab=n=>(pch?'p ':'n ')+n;
    if(type==='one'){g.seg(cx,y0,cx,y1,g.fg,2);box(cx,(y0+y1)/2,lab('A'),on(A),pch);return on(A)}
    if(type==='par'){[-1,1].forEach((s,i)=>{const x=cx+s*bw*.7;g.seg(x,y0,x,y1,g.fg,2);g.seg(cx-bw*.7,y1,cx+bw*.7,y1,g.fg,2);g.seg(cx-bw*.7,y0,cx+bw*.7,y0,g.fg,2);box(x,(y0+y1)/2,lab(names[i]),on(ins[i]),pch)});return on(ins[0])||on(ins[1])}
    g.seg(cx,y0,cx,y1,g.fg,2);box(cx,y0+(y1-y0)*.3,lab(names[0]),on(ins[0]),pch);box(cx,y0+(y1-y0)*.72,lab(names[1]),on(ins[1]),pch);return on(ins[0])&&on(ins[1])};
   const up=net(G.up,yT,ym,true),dn=net(G.dn,ym,yB,false),out=up?1:0;
   g.seg(cx,ym,cx+130,ym,out?g.wa:g.ac,3);g.dot(cx+130,ym,out?g.wa:g.ac,8);g.txt('out = '+out,cx+142,ym+5,g.fg,'left',15);g.txt(up&&dn?'short!':up?'pulled up to 5 V':'pulled down to 0 V',cx+142,ym+24,g.mu,'left',11);
   g.txt('A = '+A+(k==='NOT'?'':'   B = '+B),cx+142,ym-18,g.mu,'left',12)},
  read(p){const k=['NOT','NAND','NOR'][p.k],B=k==='NOT'?p.a:p.b;return [['Gate',k],['Transistors',k==='NOT'?2:4],['Output',gateOut(k,p.a,B)]]}},
 worked:{q:'A chip switches 10 nF of total capacitance each clock, with α = 0.1, at 3 GHz and 1.0 V. What is its dynamic power? What if the supply is raised to 1.2 V for more speed?',steps:[
  R`${eq('At 1.0 V',R`P=(0.1)(10\times10^{-9})(1.0)^{2}(3\times10^{9})=3.0\ \text{W}`)}`,
  R`${eq('At 1.2 V',R`P=3.0\times(1.2)^{2}=3.0\times1.44=4.32\ \text{W}`)}<p>A 20% rise in voltage costs 44% more power, before any rise in clock speed. Overclockers learn this from the fans.</p>`]},
 gen(){const c=ri(0,1);if(c){const k=pick(['NAND','NOR']),a=ri(0,1),b=ri(0,1);return {q:'A CMOS '+k+' gate has A = '+a+' and B = '+b+'. What is its output?',opts:['0','1'],a:gateOut(k,a,b),sol:k==='NAND'?'NAND is 0 only when both inputs are 1.':'NOR is 1 only when both inputs are 0.'}}
  const k=pick([['an inverter (NOT)',2],['a NAND gate',4],['a NOR gate',4],['an AND gate',6],['an OR gate',6]]);return {q:'How many transistors does '+k[0]+' take in standard CMOS?',a:k[1],unit:'transistors',abs:0,sol:'NOT 2; NAND and NOR 4; AND and OR are NAND or NOR plus an inverter, 6.'}},
 keep:['p-channel conducts on 0, n-channel on 1; CMOS pairs them so one side is always off.','Series = AND, parallel = OR: NAND has n in series, p in parallel.','Power ≈ αCV²f, spent only when values change.'],
 paper:'Draw the transistor diagram of a NOR gate from memory. Check it by tracing all four input pairs and writing the truth table beside it.'});

/* ---------- CE2 ---------- */
const FN={'0000':[3,'always 0'],'0001':[2,'AND'],'0010':[3,'A and not B'],'0011':[0,'just A'],'0100':[3,'B and not A'],'0101':[0,'just B'],'0110':[4,'XOR (one or the other)'],'0111':[3,'OR'],
 '1000':[4,'NOR'],'1001':[5,'XNOR (equal)'],'1010':[1,'NOT B'],'1011':[2,'A or not B'],'1100':[1,'NOT A'],'1101':[2,'B or not A'],'1110':[1,'NAND'],'1111':[2,'always 1']};
CE({id:'ce2',title:'Universal logic: anything from NAND',sum:'There are exactly sixteen things a two-input gate can do, and NAND alone can build every one. Boolean algebra, De Morgan, and the cost of each function.',gates:['ce1'],
 hook:{q:'If you could make only one kind of gate, could you still build a whole computer?',opts:['No: you need AND, OR and NOT at least','Yes, if that one gate is NAND (or NOR)','Only with a lot of extra wiring tricks'],a:1,why:'NAND can make NOT (tie its inputs together), then AND (NAND then NOT), then OR (NOT each input, then NAND). With those three you can build any truth table, so NAND is universal. The Apollo Guidance Computer was built almost entirely from 3-input NOR gates.'},
 figcap:'XOR from four NAND gates. Trace A = 1, B = 0: the first gate gives 1, the middle pair give 0 and 1, the last gives 1.',
 fig(g){const w=Math.min(56,g.W*.13),h=34,nand=(x,y,l)=>{g.rect(x,y-h/2,w,h,g.sf,g.fg);g.circ(x+w+5,y,5,g.fg,1.5);g.txt(l,x+w/2,y+4,g.fg,'center',11)};
  const x0=g.W*.08,x1=g.W*.32,x2=g.W*.55,x3=g.W*.78,ya=g.H*.25,yb=g.H*.75,ym=g.H*.5;nand(x1,ym,'NAND');nand(x2,ya,'NAND');nand(x2,yb,'NAND');nand(x3-20,ym,'NAND');
  g.txt('A',x0,ya+4,g.fg,'left',14);g.txt('B',x0,yb+4,g.fg,'left',14);g.seg(x0+14,ya,x2,ya-8,g.ac,2);g.seg(x0+14,yb,x2,yb+8,g.ac,2);g.seg(x0+30,ya,x1,ym-8,g.ac,1.5);g.seg(x0+30,yb,x1,ym+8,g.ac,1.5);
  g.seg(x1+w+10,ym,x2,ya+8,g.wa,1.5);g.seg(x1+w+10,ym,x2,yb-8,g.wa,1.5);g.seg(x2+w+10,ya,x3-20,ym-8,g.fg,1.5);g.seg(x2+w+10,yb,x3-20,ym+8,g.fg,1.5);g.txt('A XOR B',x3+w-10,ym+4,g.fg,'left',12)},
 idea:R`<p>George Boole wrote down the algebra of true and false in 1854. Claude Shannon showed in 1937 that relay circuits obey it exactly. In Boolean algebra, AND is written as multiplication, OR as addition and NOT as a bar.</p>
${eq("De Morgan's laws",R`\overline{A\cdot B}=\overline{A}+\overline{B}\qquad \overline{A+B}=\overline{A}\cdot\overline{B}`)}
<p>A gate with two inputs has four rows in its truth table, and each row can output 0 or 1, so there are \(2^{4}=16\) possible two-input functions. With \(n\) inputs there are \(2^{2^{n}}\).</p>
${eq('How many functions',R`N=2^{\left(2^{n}\right)}\qquad n=2:\ 16\qquad n=3:\ 256`)}
<p>Any truth table can be built from AND, OR and NOT: for each row that should output 1, AND together the inputs (inverted where they are 0), then OR the rows together. That is the <b>sum of products</b>. Since NAND makes all three, NAND is <b>universal</b>:</p>
${eq('From NAND',R`\overline{A}=\text{NAND}(A,A)\qquad A\cdot B=\overline{\text{NAND}(A,B)}\qquad A+B=\text{NAND}(\overline{A},\overline{B})`)}
<p>Engineers care about the cheapest way, because each gate costs transistors, power and delay. The lab shows the fewest NAND gates that build each of the sixteen functions, found by trying every circuit.</p>`,
 lab:{intro:'Set the output column of a truth table. The lab names the function and the fewest 2-input NAND gates that can build it.',
  goal:{text:'Find the two-input function that needs the most NAND gates.',ok:p=>''+p.r0+p.r1+p.r2+p.r3==='1001'},
  controls:[{k:'r0',label:'Output when A=0, B=0',opts:['0','1'],val:0},{k:'r1',label:'Output when A=0, B=1',opts:['0','1'],val:0},{k:'r2',label:'Output when A=1, B=0',opts:['0','1'],val:0},{k:'r3',label:'Output when A=1, B=1',opts:['0','1'],val:1}],
  draw(g,p){const key=''+p.r0+p.r1+p.r2+p.r3,f=FN[key],x0=g.W*.08,cw=Math.min(54,g.W*.12),rh=Math.min(34,(g.H-40)/5),y0=14;
   ['A','B','out'].forEach((t,i)=>g.txt(t,x0+cw*i+cw/2,y0+rh*.7,g.mu,'center',13));
   [[0,0],[0,1],[1,0],[1,1]].forEach((r,j)=>{const y=y0+rh*(j+1);g.txt(''+r[0],x0+cw/2,y+rh*.7,g.fg,'center',15);g.txt(''+r[1],x0+cw*1.5,y+rh*.7,g.fg,'center',15);const o=+key[j];g.rect(x0+cw*2+6,y+3,cw-12,rh-6,o?g.ac:g.sf,g.fg);g.txt(''+o,x0+cw*2.5,y+rh*.7,o?g.sf:g.fg,'center',15)});
   const bx=x0+cw*3.6;g.txt(f[1],bx,y0+rh*1.4,g.fg,'left',16);g.txt(f[0]===0?'no gates: it is a wire':f[0]+' NAND gate'+(f[0]>1?'s':''),bx,y0+rh*2.4,g.wa,'left',14);
   for(let i=0;i<f[0];i++)g.rect(bx+i*22,y0+rh*3,16,16,g.wa,g.fg)},
  read(p){const f=FN[''+p.r0+p.r1+p.r2+p.r3];return [['Function',f[1]],['NAND gates',f[0]],['Transistors',f[0]*4]]}},
 worked:{q:'Check the four-NAND XOR in the figure for every input. Call the gates n1 = NAND(A,B), n2 = NAND(A,n1), n3 = NAND(B,n1), out = NAND(n2,n3).',steps:[
  R`<p><b>A = 0, B = 0:</b> n1 = 1; n2 = NAND(0,1) = 1; n3 = NAND(0,1) = 1; out = NAND(1,1) = 0. ✓</p><p><b>A = 1, B = 1:</b> n1 = 0; n2 = NAND(1,0) = 1; n3 = 1; out = 0. ✓</p>`,
  R`<p><b>A = 1, B = 0:</b> n1 = 1; n2 = NAND(1,1) = 0; n3 = NAND(0,1) = 1; out = NAND(0,1) = 1. ✓</p><p><b>A = 0, B = 1:</b> by symmetry n2 = 1, n3 = 0, out = 1. ✓</p><p>XOR is the sum bit of an adder, so this little circuit sits in every adder ever made.</p>`]},
 gen(){const c=ri(0,1);if(c){const n=ri(1,3);return {q:'How many different Boolean functions are there with '+n+' input'+(n>1?'s':'')+'?',a:2**(2**n),unit:'functions',abs:0,sol:'2^(2^n): 2^'+(2**n)+'.'}}
  const q=pick([['NAND(A, A) is the same as…',['A','NOT A','always 1'],1,'Both inputs equal A, so NAND gives NOT A.'],['NAND(NOT A, NOT B) is the same as…',['A AND B','A OR B','A NOR B'],1,"De Morgan: NOT(NOT A · NOT B) = A + B."],['NOT(A OR B) is the same as…',['NOT A AND NOT B','NOT A OR NOT B','A AND B'],0,"De Morgan's second law."],['NOT(A AND B) is the same as…',['NOT A AND NOT B','NOT A OR NOT B','A OR B'],1,"De Morgan's first law."]]);return {q:q[0],opts:q[1],a:q[2],sol:q[3]}},
 keep:['There are 2^(2^n) functions of n inputs: 16 for two.','NAND (or NOR) alone is universal.',"De Morgan: NOT(AB) = NOT A + NOT B, and NOT(A + B) = NOT A · NOT B."],
 paper:'Using only NAND gates, draw an OR gate (three gates) and check its truth table by tracing all four rows.'});

/* ---------- CE3 ---------- */
const addF=(a,b)=>{const ua=a&255,ub=b&255,s=ua+ub,r=s&255;return {r,s:r>127?r-256:r,C:s>255?1:0,V:((ua^r)&(ub^r)&0x80)?1:0}};
CE({id:'ce3',title:'Binary arithmetic: negative numbers and overflow',sum:'How eight wires hold −128 to 127, why subtraction is just addition, and the difference between a carry and an overflow.',gates:['ce2'],
 links:[['../code-lab/#/c/h0-adder','Code Lab: The adder, 2 + 2 = 4 in gates']],
 hook:{q:'In 8-bit signed arithmetic, what is 100 + 50?',opts:['150','−106','An error'],a:1,why:'Eight bits only reach 127 as signed numbers. 150 in binary is 10010110, and with the top bit as the sign that pattern means −106. The adder has no idea; the overflow flag is how the program finds out.'},
 figcap:'Eight bits as a wheel. Counting up past 127 (01111111) wraps to −128 (10000000). The same bit patterns are 0 to 255 if you read them unsigned.',
 fig(g){const cx=g.W/2,cy=g.H/2+4,r=Math.min(g.H*.38,g.W*.3);g.circ(cx,cy,r,g.li,10);[[0,'0'],[64,'64'],[127,'127'],[128,'−128'],[192,'−64'],[255,'−1']].forEach(([v,l])=>{const a=-Math.PI/2+2*Math.PI*v/256,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;g.dot(x,y,v<128?g.ac:g.wa,5);g.txt(l+' = '+bits8(v),x+(Math.cos(a)>=0?10:-10),y+(Math.sin(a)>0?14:-6),g.fg,Math.cos(a)>=0?'left':'right',11)});
  g.txt('overflow line',cx,cy+r+16,g.wa,'center',11);g.seg(cx-6,cy+r-8,cx+6,cy+r+8,g.wa,2.5)},
 idea:R`<p>Adding in binary works column by column, like on paper. A <b>full adder</b> (two XORs for the sum, a little AND/OR for the carry) handles one column; chain eight and the carry ripples from right to left. That is the ripple-carry adder you built in Code Lab.</p>
<p>For negative numbers, computers use <b>two’s complement</b>: the top bit is worth −128 instead of +128.</p>
${eq("Two's complement value of 8 bits",R`v=-128\,b_7+64\,b_6+32\,b_5+\dots+2\,b_1+b_0`)}
<p>To negate a number, flip every bit and add 1: 5 is 00000101, so −5 is 11111010 + 1 = 11111011. The magic is that the <i>same adder</i> now handles negatives with no extra logic, and subtraction is just adding the negation: \(A-B=A+\overline{B}+1\).</p>
<p>Two flags report trouble:</p>
<ul><li><b>Carry (C)</b>: the unsigned result passed 255. A carry out of the top column.</li><li><b>Overflow (V)</b>: the signed result left −128 to 127. It happens only when two numbers of the same sign give an answer of the other sign.</li></ul>
<p>Programmers also write bytes in <b>hexadecimal</b>: each hex digit is exactly four bits, so 10010110 is 1001 0110, written $96. The memory grid in the 6502 simulator is all hex.</p>`,
 lab:{intro:'An 8-bit adder. Slide A and B (as signed numbers). The bits, the result and both flags update as you go.',
  goal:{text:'Add two positive numbers and get a negative answer: make the overflow flag V light up.',ok:p=>p.a>0&&p.b>0&&addF(p.a,p.b).V===1},
  controls:[{k:'a',label:'A',min:-128,max:127,step:1,val:20},{k:'b',label:'B',min:-128,max:127,step:1,val:22}],
  draw(g,p){const f=addF(p.a,p.b),bw=Math.min(30,(g.W-150)/8),x0=g.W-12-8*bw,rows=[['A',p.a&255,p.a],['B',p.b&255,p.b],['A + B',f.r,f.s]],rh=Math.min(44,(g.H-50)/3.4);
   rows.forEach((r,i)=>{const y=14+i*rh+(i===2?14:0),s=bits8(r[1]);g.txt(r[0]+' = '+r[2],x0-10,y+rh*.55,g.fg,'right',13);g.txt('$'+h2(r[1]),x0-10,y+rh*.55+14,g.mu,'right',11);for(let j=0;j<8;j++){const on=s[j]==='1';g.rect(x0+j*bw+1,y,bw-2,rh-10,on?(i===2?g.wa:g.ac):g.sf,g.fg);g.txt(s[j],x0+j*bw+bw/2,y+rh*.5,on?g.sf:g.mu,'center',13)}});
   g.seg(x0-4,14+2*rh+6,g.W-10,14+2*rh+6,g.fg,2);const fy=g.H-18;[['C',f.C],['V',f.V]].forEach(([n,v],i)=>{const x=14+i*90;g.rect(x,fy-16,70,24,v?g.wa:g.sf,g.fg);g.txt(n+' = '+v,x+35,fy+1,v?g.sf:g.fg,'center',13)})},
  read(p){const f=addF(p.a,p.b);return [['True sum',p.a+p.b],['8-bit result',f.s],['Flags','C='+f.C+' V='+f.V]]}},
 worked:{q:'Work out −20 + 50 in 8-bit two’s complement, showing the bits, and say what happens to the carry and overflow flags.',steps:[
  R`<p>20 is 00010100. Flip the bits: 11101011. Add 1: <b>11101100</b> = −20. And 50 is <b>00110010</b>.</p>`,
  R`<p>Add the columns: 11101100 + 00110010 = <b>1</b> 00011110. The ninth bit falls off the end as the carry.</p><p>Result 00011110 = 30. ✓ C = 1 (an unsigned carry happened), but V = 0: a negative plus a positive can never overflow. For signed numbers the carry is simply ignored.</p>`]},
 gen(){const c=ri(0,1);if(c){const v=ri(128,255);return {q:'Read the byte $'+h2(v)+' ('+bits8(v)+') as a signed two’s-complement number. What is it in decimal?',a:v-256,unit:'',abs:0,sol:'Top bit is set, so subtract 256: '+v+' − 256.'}}
  const n=ri(1,128);return {q:'What is −'+n+' as an 8-bit two’s-complement byte, read as an unsigned number (0 to 255)?',a:256-n,unit:'',abs:0,sol:'256 − '+n+'. (Same as flipping the bits of '+n+' and adding 1.)'}},
 keep:['Two’s complement: top bit worth −128; negate by flipping bits and adding 1.','One adder does signed and unsigned; subtraction is adding the negation.','C = unsigned carry out; V = signed result has the wrong sign.'],
 paper:'Write −1, −2, −127 and −128 as 8-bit patterns. Then add −1 + 1 by hand and watch every column carry.'});

/* ---------- CE4 ---------- */
const OPS=['ADD','SUB','AND','OR','XOR'];
function alu(A,B,k){let r,C=null,V=null;if(k===0){const s=A+B;r=s&255;C=s>255?1:0;V=((A^r)&(B^r)&0x80)?1:0}else if(k===1){r=(A-B)&255;C=A>=B?1:0;V=((A^B)&(A^r)&0x80)?1:0}else r=k===2?A&B:k===3?A|B:A^B;return {r,N:r>>7&1,Z:r===0?1:0,C,V}}
CE({id:'ce4',title:'The ALU and the flags: how a computer decides',sum:'One block of logic does every calculation, chosen by a few control wires. Its flags are how a program says “if”.',gates:['ce3'],
 links:[['../code-lab/#/c/p1-decisions','Code Lab: Decisions (if)']],
 hook:{q:'A CPU has no “if” circuit. How does a program make a decision?',opts:['The compiler removes all decisions','An arithmetic result sets flag bits (zero, negative, carry), and a branch instruction jumps or not depending on a flag','The CPU asks the operating system'],a:1,why:'To test “if x == 7”, the CPU subtracts 7 from x and throws away the answer, keeping only the flags. If the zero flag is set they were equal. The next instruction, “branch if equal”, changes the program counter only when Z = 1.'},
 figcap:'An arithmetic logic unit (ALU). Two numbers in, a few control bits choose the operation, one number out, plus flag bits that describe the result.',
 fig(g){const cx=g.W/2,y0=g.H*.22,y1=g.H*.72,w0=g.W*.5,w1=g.W*.26;g.poly([[cx-w0/2,y0],[cx-w0*.08,y0],[cx,y0+16],[cx+w0*.08,y0],[cx+w0/2,y0],[cx+w1/2,y1],[cx-w1/2,y1],[cx-w0/2,y0]],g.fg,2,g.li);g.txt('ALU',cx,(y0+y1)/2+8,g.fg,'center',16);
  g.arrow(cx-w0/4,8,cx-w0/4,y0,g.ac,2.5);g.arrow(cx+w0/4,8,cx+w0/4,y0,g.ac,2.5);g.txt('A',cx-w0/4-8,20,g.ac,'right',13);g.txt('B',cx+w0/4+8,20,g.ac,'left',13);g.arrow(cx,y1,cx,g.H-6,g.wa,2.5);g.txt('result',cx+8,g.H-12,g.wa,'left',12);
  g.arrow(g.W*.08,(y0+y1)/2,cx-w0*.36,(y0+y1)/2,g.fg,2);g.txt('operation',g.W*.08,(y0+y1)/2-8,g.fg,'left',12);g.arrow(cx+w0*.36,(y0+y1)/2,g.W*.92,(y0+y1)/2,g.fg,2);g.txt('N Z C V',g.W*.92,(y0+y1)/2-8,g.fg,'right',12)},
 idea:R`<p>The <b>arithmetic logic unit</b> is the part of a CPU that calculates. Inside, an adder, AND/OR/XOR gate rows and a shifter all compute at once on the same inputs. A <b>multiplexer</b>, a switch made of gates, passes only the result that the control bits select. Those control bits come from decoding the current instruction.</p>
<p>Alongside the result the ALU sets <b>flags</b>, single bits kept in a status register (the 6502 calls it P):</p>
<ul><li><b>N</b>, negative: copy of the result’s top bit.</li><li><b>Z</b>, zero: the result was exactly 0.</li><li><b>C</b>, carry: unsigned overflow on add; on the 6502, “no borrow” on subtract.</li><li><b>V</b>, overflow: signed overflow.</li></ul>
<p>Every decision in every program comes down to this. A comparison is a subtraction whose result is thrown away; a <b>branch</b> instruction then adds an offset to the program counter only if a chosen flag is set. On the 6502, BEQ branches if Z = 1 and BCS if C = 1. Loops, if statements and the ghost-chasing logic of Pac-Man all compile into compare-and-branch pairs.</p>
${eq('Equality test by subtraction',R`A-B=0\iff A=B\qquad\Rightarrow\qquad Z=1`)}`,
 lab:{intro:'An 8-bit ALU. Choose two numbers (0 to 255) and an operation, and watch the result and the four flags. SUB works like the 6502’s: C = 1 means no borrow was needed.',
  goal:{text:'Make an ADD whose 8-bit result is exactly 0 while the carry flag is 1.',ok:p=>p.op===0&&p.A+p.B===256},
  controls:[{k:'op',label:'Operation',opts:OPS,val:0},{k:'A',label:'A',min:0,max:255,step:1,val:200},{k:'B',label:'B',min:0,max:255,step:1,val:30}],
  draw(g,p){const f=alu(p.A,p.B,p.op),bw=Math.min(28,(g.W-130)/8),x0=g.W-12-8*bw,rh=Math.min(40,(g.H-60)/3.2);
   [['A',p.A],['B',p.B],[OPS[p.op],f.r]].forEach((r,i)=>{const y=12+i*rh+(i===2?12:0),s=bits8(r[1]);g.txt(r[0]+' = '+r[1]+'  $'+h2(r[1]),x0-8,y+rh*.55,g.fg,'right',12);for(let j=0;j<8;j++){const on=s[j]==='1';g.rect(x0+j*bw+1,y,bw-2,rh-10,on?(i===2?g.wa:g.ac):g.sf,g.fg);g.txt(s[j],x0+j*bw+bw/2,y+rh*.5,on?g.sf:g.mu,'center',12)}});
   g.seg(x0-4,12+2*rh+4,g.W-10,12+2*rh+4,g.fg,2);[['N',f.N],['Z',f.Z],['C',f.C],['V',f.V]].forEach(([n,v],i)=>{const x=12+i*Math.min(76,(g.W-24)/4),y=g.H-30;g.rect(x,y,Math.min(66,(g.W-24)/4-8),24,v?g.wa:g.sf,g.fg);g.txt(n+' = '+(v==null?'–':v),x+Math.min(33,((g.W-24)/4-8)/2),y+17,v?g.sf:g.fg,'center',13)})},
  read(p){const f=alu(p.A,p.B,p.op);return [['Result',f.r+' ($'+h2(f.r)+')'],['Signed',f.r>127?f.r-256:f.r],['Flags','N'+f.N+' Z'+f.Z+' C'+(f.C==null?'–':f.C)+' V'+(f.V==null?'–':f.V)]]}},
 worked:{q:'A 6502 program adds $C8 and $38. What are the result and the N, Z and C flags? Then it subtracts $38 from $38: what happens to Z and C?',steps:[
  R`<p>$C8 = 200 and $38 = 56. The sum is 256, which needs nine bits: 1 0000 0000.</p><p>The 8-bit result is $00. So <b>Z = 1</b>, <b>C = 1</b> (the ninth bit), and <b>N = 0</b> (top bit of $00 is 0).</p>`,
  R`<p>56 − 56 = 0, so <b>Z = 1</b>. No borrow was needed, so on the 6502 <b>C = 1</b>. A following BEQ would branch: the two values were equal.</p>`]},
 gen(){const A=ri(1,255),B=ri(1,255),k=ri(2,4);return {q:'What is '+A+' '+OPS[k]+' '+B+', bit by bit, as a decimal number? ('+A+' = '+bits8(A)+', '+B+' = '+bits8(B)+')',a:alu(A,B,k).r,unit:'',abs:0,sol:'Apply '+OPS[k]+' to each column: '+bits8(alu(A,B,k).r)+'.'}},
 keep:['The ALU computes all operations and a multiplexer picks one.','Flags N, Z, C, V describe the last result.','Every “if” is compare (subtract) then branch on a flag.'],
 paper:'Write a three-line plan in plain words for “if score equals 10, jump to WIN”, using only subtract, a flag and a branch.'});

/* ---------- CE5 ---------- */
CE({id:'ce5',title:'Flip-flops and the clock: why speed has a limit',sum:'A loop of gates remembers a bit. A clock tells every flip-flop when to listen. The slowest path through the logic decides how fast that clock can tick.',gates:['ce4'],
 links:[['../code-lab/#/c/h0-memory','Code Lab: Memory and the clock']],
 hook:{q:'Why can’t a chip simply run its clock ten times faster?',opts:['The clock crystal is fixed','Signals need time to travel through each gate; if the clock ticks before the slowest path settles, wrong values get stored','Faster clocks use a different voltage'],a:1,why:'Every gate takes a little time to switch. Between ticks, the result has to ripple through the whole longest chain of gates and be ready at the next flip-flop. Tick sooner and you store a half-finished answer. Heat (from the last lesson’s αCV²f) is the other wall.'},
 figcap:'A D flip-flop samples its input D at the rising edge of the clock and holds it until the next edge, ignoring everything in between.',
 fig(g){const x0=g.W*.12,x1=g.W*.94,yC=g.H*.22,yD=g.H*.52,yQ=g.H*.82,a=10,per=(x1-x0)/4;const wave=(y,f,col)=>{const pts=[];for(let i=0;i<=200;i++){const x=x0+(x1-x0)*i/200;pts.push([x,y-(f(i/200)?a*1.6:0)])}g.poly(pts,col,2)};
  wave(yC,t=>(t*4)%1<.5,g.fg);wave(yD,t=>(t>.08&&t<.33)||(t>.6&&t<.68)||t>.85,g.ac);wave(yQ,t=>(t>=.25&&t<.5)||t>=1,g.wa);
  g.txt('clock',x0-6,yC,g.fg,'right',12);g.txt('D',x0-6,yD,g.ac,'right',12);g.txt('Q',x0-6,yQ,g.wa,'right',12);for(let k=0;k<4;k++){const x=x0+k*per;g.seg(x,yC-a*2,x,yQ+4,g.li,1)}g.txt('the blip at D between edges is ignored',x0+per*2.6,yD+18,g.mu,'center',11)},
 idea:R`<p>Wire two NOR gates so each one’s output feeds the other’s input and the pair holds its state: one bit of memory, a <b>latch</b>. Add a little gating and it becomes a <b>D flip-flop</b>: on each rising edge of the clock it copies its input D to its output Q, then holds Q steady until the next edge. Eight flip-flops side by side are an 8-bit <b>register</b>.</p>
<p>A synchronous circuit is a loop: registers feed logic, logic feeds registers, and the <b>clock</b> ticks to move everything one step at once. Between ticks the signals must settle through the longest chain of gates, the <b>critical path</b>, and arrive a little before the next edge (the <b>setup time</b>).</p>
${eq('The clock speed limit',R`T_\text{clock}\ \ge\ t_\text{critical path}+t_\text{setup}\qquad f_\text{max}=\frac{1}{T_\text{min}}`)}
<p>In a ripple-carry adder each bit’s carry waits for the bit below, about two gate delays per bit. So an \(n\)-bit adder takes about \(2n\,t_\text{gate}\). Real CPUs use <b>carry-lookahead</b> adders that compute carries in parallel, taking time that grows with \(\log n\) instead of \(n\). The 6502 ran at 1 to 2 MHz. Its limit came from the whole cycle (memory, decode and buses), not just its adder.</p>`,
 lab:{intro:'An adder sits between two registers. Choose the gate delay, the adder width and the clock. The bar shows the carry rippling; the dashed edge is the next clock tick.',
  goal:{text:'With an 8-bit adder and 10 ns gates (1970s-class logic), find the fastest whole-megahertz clock that still adds correctly.',ok:p=>p.tg===10&&p.n===1&&p.f===5},
  controls:[{k:'tg',label:'Gate delay',min:1,max:20,step:1,val:5,unit:'ns'},{k:'n',label:'Adder width',opts:['4','8','16','32','64'],val:1},{k:'f',label:'Clock',min:1,max:100,step:1,val:10,unit:'MHz'}],
  draw(g,p){const n=[4,8,16,32,64][p.n],path=2*n*p.tg+10,T=1000/p.f,span=Math.max(path,T)*1.15,X=t=>20+(g.W-40)*t/span,ok=path<=T;
   const yc=34;g.poly([[X(0),yc],[X(0),yc-18],[X(T/2),yc-18],[X(T/2),yc],[X(T),yc],[X(T),yc-18],[X(Math.min(span,T*1.5)),yc-18]],g.fg,2);g.txt('clock',X(0),yc+16,g.mu,'left',11);
   g.rect(X(0),g.H*.42,X(path-10)-X(0),22,g.ac,null);g.rect(X(path-10),g.H*.42,X(path)-X(path-10),22,g.li,g.fg);g.txt('carry ripples '+n+' bits: '+sig(path-10,3)+' ns + 10 ns setup',X(0),g.H*.42-6,g.fg,'left',12);
   g.seg(X(T),20,X(T),g.H-30,ok?g.gd:g.wa,3);g.txt('next tick at '+sig(T,3)+' ns',X(T)+(X(T)>g.W*.6?-6:6),g.H-36,ok?g.gd:g.wa,X(T)>g.W*.6?'right':'left',12);
   g.txt(ok?'Works: the answer is ready before the tick.':'Fails: the tick arrives before the answer settles.',g.W/2,g.H-10,ok?g.gd:g.wa,'center',13)},
  read(p){const n=[4,8,16,32,64][p.n],path=2*n*p.tg+10;return [['Critical path',path+' ns'],['Clock period',sig(1000/p.f,3)+' ns'],['Fastest clock',sig(1000/path,3)+' MHz']]}},
 worked:{q:'A 64-bit ripple-carry adder is built from gates with a 20 ps delay, plus 100 ps of setup and clock overhead. What is the fastest clock?',steps:[
  R`${eq('Critical path',R`t=2(64)(20\ \text{ps})+100\ \text{ps}=2560+100=2660\ \text{ps}`)}`,
  R`${eq('Maximum clock',R`f=\frac{1}{2.66\times10^{-9}\ \text{s}}=376\ \text{MHz}`)}<p>A modern 4 GHz core could not use a 64-bit ripple adder. With lookahead the carry needs about \(\log_2 64=6\) levels instead of 64, which is how 64-bit adds fit in one tick.</p>`]},
 gen(){const n=pick([4,8,16,32]),tg=pick([1,2,5,10]),o=pick([5,10,20]);return {q:'An '+n+'-bit ripple adder (2 gate delays per bit) uses '+tg+' ns gates, plus '+o+' ns of setup. What is the fastest clock, in MHz?',a:1000/(2*n*tg+o),unit:'MHz',tol:.02,sol:'Path = 2 × '+n+' × '+tg+' + '+o+' = '+(2*n*tg+o)+' ns; f = 1000 / path.'}},
 keep:['A flip-flop stores one bit and changes only on the clock edge.','Clock period must cover the slowest path plus setup time.','Ripple carry grows with n; lookahead grows with log n.'],
 paper:'Draw a clock wave and a D input that changes three times between edges. Draw Q underneath, changing only at the rising edges.'});

/* ---------- CE6 ---------- */
CE({id:'ce6',title:'Memory and addresses: finding one box among thousands',sum:'Every byte of memory has a number. A decoder turns that number, on a handful of wires, into one selected row. Sixteen wires reach 65,536 boxes.',gates:['ce5','ee5'],
 hook:{q:'The 6502 has 16 address wires. How many different bytes of memory can it point at?',opts:['16','256','65,536'],a:2,why:'Each wire is a bit, and 16 bits can count from 0 to 65,535: 2¹⁶ = 65,536 addresses, written $0000 to $FFFF. Each address holds one byte, so 64 KB.'},
 figcap:'A 2-to-4 decoder. Two address bits select exactly one of four memory rows. Each extra address wire doubles the rows it can reach.',
 fig(g){const x0=g.W*.1,x1=g.W*.45,x2=g.W*.6,y0=g.H*.15,dy=(g.H*.7)/3;g.rect(x1-40,y0-10,80,dy*3+20,g.li,g.fg);g.txt('decoder',x1,y0+dy*1.5+4,g.fg,'center',12);
  g.txt('A1 = 1',x0,y0+dy*.8,g.ac,'left',13);g.txt('A0 = 0',x0,y0+dy*2.2,g.ac,'left',13);g.arrow(x0+52,y0+dy*.8-4,x1-40,y0+dy*.8-4,g.ac,2);g.arrow(x0+52,y0+dy*2.2-4,x1-40,y0+dy*2.2-4,g.ac,2);
  for(let i=0;i<4;i++){const y=y0+i*dy,on=i===2;g.arrow(x1+40,y,x2,y,on?g.wa:g.li,2);g.rect(x2,y-10,g.W*.3,20,on?g.wa:g.sf,g.fg);g.txt('row '+i+(on?'  selected':''),x2+8,y+4,on?g.sf:g.mu,'left',12)}},
 idea:R`<p>Memory is a long row of numbered boxes. The CPU puts a box’s number, its <b>address</b>, on the <b>address bus</b>, a set of wires. A <b>decoder</b> (a block of AND gates, one per row) lights exactly one row. The byte in that row is connected to the <b>data bus</b>, where the CPU reads it or writes a new value.</p>
${eq('Address wires and capacity',R`\text{addresses}=2^{n}\qquad n=\lceil\log_2(\text{addresses})\rceil`)}
<p>The kinds of memory are different circuits behind the same idea:</p>
<ul><li><b>Registers</b>: flip-flops inside the CPU. A handful, the fastest.</li><li><b>SRAM</b>: six transistors per bit, a latch. Fast, holds its value while powered. Used for caches.</li><li><b>DRAM</b>: one transistor and one capacitor per bit (from the RC lesson). Dense and cheap, needs constant refresh. Your computer’s main memory.</li><li><b>ROM and flash</b>: keep their contents with the power off. Where the first instructions after power-on live.</li></ul>
<p>The 6502 has 16 address wires (65,536 bytes, $0000 to $FFFF) and 8 data wires. Two regions are special: <b>page zero</b>, $0000 to $00FF, which has short, fast instructions, and <b>page one</b>, $0100 to $01FF, the stack. The 512-box hex grid in Visual6502 is exactly those two pages.</p>`,
 lab:{intro:'Choose how many address wires the memory has, then pick an address. Each square is one byte; the lit one is selected. (Up to 512 boxes are drawn.)',
  goal:{text:'Use the fewest address wires that can reach $01FF, the top of the 6502’s stack page, and select that box.',ok:p=>p.n===9&&p.addr===511},
  controls:[{k:'n',label:'Address wires',min:1,max:16,step:1,val:4},{k:'addr',label:'Address',min:0,max:511,step:1,val:15,fmt:v=>'$'+h4(v)}],
  draw(g,p){const cap=2**p.n,show=Math.min(cap,512),cols=show<=16?show:32,rows=Math.ceil(show/cols),cs=Math.min((g.W-20)/cols,(g.H-56)/rows),x0=(g.W-cols*cs)/2,y0=8,ok=p.addr<cap;
   for(let i=0;i<show;i++){const x=x0+(i%cols)*cs,y=y0+Math.floor(i/cols)*cs,sel=ok&&i===p.addr;g.rect(x+.5,y+.5,cs-1,cs-1,sel?g.wa:(i<256?g.li:g.sf),null)}
   const bs=p.addr.toString(2).padStart(p.n,'0').slice(-p.n);g.txt('wires: '+bs,g.W/2,g.H-28,g.fg,'center',13);g.txt(ok?'selected $'+h4(p.addr)+' = box '+p.addr:'$'+h4(p.addr)+' is out of reach: '+p.n+' wires only count to '+(cap-1),g.W/2,g.H-10,ok?g.fg:g.wa,'center',12)},
  read(p){return [['Capacity',(2**p.n).toLocaleString()+' bytes'],['Highest address','$'+h4(2**p.n-1)],['Selected',p.addr<2**p.n?'$'+h4(p.addr):'none']]}},
 worked:{q:'A memory chip holds 8 KB (8192 bytes). How many address wires does it need? If the 6502 puts this chip at $2000, what is the last address on it?',steps:[
  R`${eq('Wires',R`2^{n}=8192\quad\Rightarrow\quad n=13`)}`,
  R`<p>8192 in hex is $2000, so the chip covers $2000 to $2000 + $1FFF = <b>$3FFF</b>. The top three address wires (A15, A14, A13 = 001) select this chip; the other 13 pick the byte inside it.</p>`]},
 gen(){const c=ri(0,2);if(c===0){const n=ri(4,20);return {q:'How many bytes can '+n+' address wires reach?',a:2**n,unit:'bytes',abs:0,sol:'2^'+n+'.'}}
  if(c===1){const n=ri(6,16),cap=2**n;return {q:'A memory has '+cap.toLocaleString()+' bytes. How many address wires does it need?',a:n,unit:'wires',abs:0,sol:'2^'+n+' = '+cap+'.'}}
  const v=ri(16,4095);return {q:'What is the address $'+h4(v)+' in decimal?',a:v,unit:'',abs:0,sol:'Each hex digit is worth 16 times the one to its right.'}},
 keep:['n address wires reach 2ⁿ bytes; the 6502’s 16 reach 64 KB.','A decoder turns the address into one selected row.','Registers, SRAM, DRAM and ROM trade speed, density and permanence.'],
 paper:'Write out the 6502’s memory map as a tall box from $0000 to $FFFF. Mark page zero, the stack page, and where you would put 8 KB of ROM at the very top.'});

/* ---------- CE7 ---------- */
const ISA=[{m:'LDA #',op:0xA9,n:1,c:2,d:'Load the number into A'},{m:'ADC #',op:0x69,n:1,c:2,d:'Add the number and the carry to A'},{m:'INX',op:0xE8,n:0,c:2,d:'X = X + 1'},{m:'DEY',op:0x88,n:0,c:2,d:'Y = Y − 1'},{m:'SEC',op:0x38,n:0,c:2,d:'Set the carry flag to 1'},
 {m:'INC zp',op:0xE6,n:1,c:5,d:'Add 1 to the byte at a page-zero address'},{m:'JMP abs',op:0x4C,n:2,c:3,d:'Jump: PC = address'},{m:'JSR abs',op:0x20,n:2,c:6,d:'Call a subroutine (push return address)'},{m:'RTS',op:0x60,n:0,c:6,d:'Return from a subroutine'}];
const asm=(i,v)=>{const I=ISA[i];return I.n===0?I.m:I.m==='LDA #'||I.m==='ADC #'?I.m.replace('#','#$'+h2(v)):I.m==='INC zp'?'INC $'+h2(v):I.m.replace('abs','$'+h4(v))};
CE({id:'ce7',title:'Machine code: fetch, decode, execute',sum:'A program is numbers in memory. The CPU fetches one, decodes which wires it should switch on, and executes. Reading the first line of the Visual6502 program.',gates:['ce6'],
 links:[['../code-lab/#/c/c0-cpu','Code Lab: The CPU, fetch, decode, execute'],['../code-lab/#/c/c0-layers','Code Lab: The layers, Python down to machine code']],
 hook:{q:'In memory you see the bytes A9 00. What are they?',opts:['The number 43,264','An instruction: load the value 0 into register A','It depends on how the CPU interprets them, which depends on where the program counter points'],a:2,why:'Memory just holds bytes. If the program counter lands on A9, the 6502 decodes it as “LDA immediate” and treats the next byte as the number to load. The same bytes could be data in another program. On the 6502 those two bytes mean LDA #$00.'},
 figcap:'The instruction cycle. The program counter (PC) points at the next instruction; the CPU fetches the opcode, decodes it, fetches any operand bytes, executes, and starts again.',
 fig(g){const cx=g.W/2,cy=g.H/2,r=Math.min(g.H*.34,g.W*.22),st=['Fetch opcode at PC','Decode','Fetch operands','Execute'];st.forEach((s,i)=>{const a=-Math.PI/2+i*Math.PI/2,x=cx+Math.cos(a)*r*1.35,y=cy+Math.sin(a)*r;g.rect(x-62,y-13,124,26,i===1?g.wa:g.ac,g.fg);g.txt(s,x,y+4,g.sf,'center',11);
  const b=a+Math.PI/4;g.arrow(cx+Math.cos(b-.25)*r*1.1,cy+Math.sin(b-.25)*r*.8,cx+Math.cos(b+.25)*r*1.1,cy+Math.sin(b+.25)*r*.8,g.mu,2)});g.txt('PC + 1',cx,cy+4,g.mu,'center',12)},
 idea:R`<p>John von Neumann’s 1945 idea: keep the program in the same memory as the data. Then a program is just bytes, and the CPU runs one loop forever:</p>
<ol><li><b>Fetch</b>: put the program counter (PC) on the address bus, read the byte (the <b>opcode</b>), add 1 to PC.</li><li><b>Decode</b>: the opcode goes into the instruction register. On the 6502 a grid of transistors called the decode PLA matches its bits against every pattern it knows and switches on the right control wires for each clock cycle.</li><li><b>Fetch operands</b>: some instructions read one or two more bytes after the opcode.</li><li><b>Execute</b>: the control wires route registers through the ALU, read or write memory, or load a new PC.</li></ol>
<p>Each step takes one or more clock cycles; on the 6502 an instruction takes 2 to 7. Humans write the opcodes as short names, <b>assembly language</b>: LDA, ADC, JMP. An <b>assembler</b> turns them into bytes. Every language above, Python included, ends here.</p>
<p>Addresses are two bytes, stored <b>low byte first</b> (“little-endian”). So JSR $0010 is 20 10 00. The first line of the program you watched in Visual6502 decodes as:</p>
${eq('a9 00 20 10 00 4c 02 00',R`\underbrace{\texttt{A9 00}}_{\text{LDA \#\$00}}\ \underbrace{\texttt{20 10 00}}_{\text{JSR \$0010}}\ \underbrace{\texttt{4C 02 00}}_{\text{JMP \$0002}}`)}`,
 lab:{intro:'An assembler for the nine instructions the Visual6502 demo program uses. Pick one and its operand; see the bytes, the clock cycles and what it does.',
  goal:{text:'Encode the instruction that adds 1 to the byte at $000F. (It is in the demo program.)',ok:p=>p.i===5&&p.v===15},
  controls:[{k:'i',label:'Instruction',opts:ISA.map(I=>I.m),val:0},{k:'v',label:'Operand (number or address)',min:0,max:255,step:1,val:0,fmt:v=>'$'+h2(v)}],
  draw(g,p){const I=ISA[p.i],bytes=[I.op].concat(I.n===1?[p.v]:I.n===2?[p.v,0]:[]),bw=Math.min(70,g.W/5),x0=(g.W-bytes.length*bw)/2;
   g.txt(asm(p.i,p.v),g.W/2,g.H*.2,g.fg,'center',20);bytes.forEach((b,i)=>{g.rect(x0+i*bw+4,g.H*.32,bw-8,44,i?g.ac:g.wa,g.fg);g.txt(h2(b),x0+i*bw+bw/2,g.H*.32+29,g.sf,'center',18);g.txt(i?(I.n===2?(i===1?'low':'high'):'operand'):'opcode',x0+i*bw+bw/2,g.H*.32+62,g.mu,'center',11)});
   const cw=Math.min(28,(g.W-40)/7);for(let k=0;k<I.c;k++)g.rect(20+k*cw,g.H-36,cw-4,16,g.fg,null);g.txt(I.c+' clock cycles',20+I.c*cw+6,g.H-23,g.fg,'left',12)},
  read(p){const I=ISA[p.i];return [['Bytes',[I.op].concat(I.n===1?[p.v]:I.n===2?[p.v,0]:[]).map(h2).join(' ')],['Cycles',I.c],['Does',I.d]]}},
 worked:{q:'Decode the second half of the demo program, at $0010: e8 88 e6 0f 38 69 02 60. What does the routine do to A, X, Y and memory each time it runs?',steps:[
  R`<p>E8 = <b>INX</b> (X + 1). 88 = <b>DEY</b> (Y − 1). E6 0F = <b>INC $0F</b> (add 1 to the byte at $000F).</p>`,
  R`<p>38 = <b>SEC</b> (carry = 1). 69 02 = <b>ADC #$02</b>: A = A + 2 + carry = A + 3. 60 = <b>RTS</b>, return.</p><p>Each call: X up 1, Y down 1, $000F up 1, A up 3. Count the cycles: 2 + 2 + 5 + 2 + 2 + 6 = 19, plus 6 for the JSR that called it.</p>`]},
 gen(){if(ri(0,1)){const I=pick(ISA);return {q:'What does the 6502 opcode $'+h2(I.op)+' do?',opts:[I.d].concat(ISA.filter(J=>J!==I).sort(()=>Math.random()-.5).slice(0,2).map(J=>J.d)).sort(),a:0,sol:'$'+h2(I.op)+' is '+I.m.replace(' #',' immediate').replace(' zp',' zero page').replace(' abs',' absolute')+'.',_fix:I.d}}
  const I=pick(ISA);return {q:'How many clock cycles does '+I.m.replace('#','#n').replace('zp','$nn').replace('abs','$nnnn')+' take on the 6502?',a:I.c,unit:'cycles',abs:0,sol:I.m+' takes '+I.c+' cycles.'}},
 keep:['Fetch, decode, execute: the PC points at the next opcode.','Assembly is names for opcodes; an assembler makes the bytes.','6502 addresses are stored low byte first.'],
 paper:'Hand-assemble: LDA #$05, ADC #$03, INC $10, RTS. Write the bytes in hex and add up the cycles.'});
/* fix the shuffled-options answer index for CE7's opcode question */
{const L=LESSONS.find(l=>l.id==='ce7'),g0=L.gen;L.gen=function(){const q=g0.call(this);if(q._fix){q.a=q.opts.indexOf(q._fix);delete q._fix}return q}}

/* ---------- CE8 ---------- */
CE({id:'ce8',title:'Inside the 6502: registers, the stack and subroutines',sum:'The six registers of the chip behind the Apple II, the Commodore 64 and the NES, and how JSR and RTS use the stack to find their way home.',gates:['ce7'],
 links:[['../code-lab/#/c/c0-garages','Code Lab: The garages, Woz, Jobs, Gates and Allen']],
 hook:{q:'A subroutine can be called from many places. How does RTS know where to return?',opts:['The address is written inside the RTS instruction','JSR saved the return address on the stack, and RTS pulls it back off','The CPU searches memory for the JSR'],a:1,why:'JSR pushes the address it came from onto the stack (page one of memory) before jumping. RTS pulls those two bytes back into the program counter. Because the stack is last-in, first-out, calls can nest: each RTS returns to the most recent JSR.'},
 figcap:'The 6502’s programmer-visible registers. A, X and Y are 8-bit working registers; S points into the stack page; PC is 16 bits; P holds the flags.',
 fig(g){const regs=[['A','accumulator: arithmetic',8],['X','index register',8],['Y','index register',8],['S','stack pointer ($01xx)',8],['PC','program counter',16],['P','flags N V - B D I Z C',8]],rh=(g.H-16)/6,bw=Math.min(14,(g.W*.55)/16);
  regs.forEach((r,i)=>{const y=8+i*rh;g.txt(r[0],16,y+rh*.62,g.fg,'left',14);for(let k=0;k<r[2];k++)g.rect(48+(16-r[2]+k)*bw,y+3,bw-2,rh-8,r[0]==='PC'?g.wa:g.ac,null);g.txt(r[1],52+16*bw,y+rh*.62,g.mu,'left',12)})},
 idea:R`<p>MOS Technology released the 6502 in 1975, designed by a small team led by Chuck Peddle and Bill Mensch. It sold for less than a sixth of the price of rivals like the Motorola 6800 and Intel 8080, and it ended up in the Apple I and II, the Commodore 64, the Atari 2600 and the Nintendo Entertainment System. It has 3,510 transistors and ran at about 1 MHz.</p>
<p>A programmer sees six registers: <b>A</b>, the accumulator, where arithmetic happens; <b>X</b> and <b>Y</b>, counters and indexes; <b>S</b>, the stack pointer; <b>PC</b>, the 16-bit program counter; and <b>P</b>, the flags N, V, B, D, I, Z, C. It has 56 instructions in 151 opcodes.</p>
<p>The <b>stack</b> lives in page one, $0100 to $01FF, and grows downward. A push writes to $0100 + S, then S goes down by 1; a pull does the reverse.</p>
${eq('JSR and RTS',R`\textbf{JSR}:\ \text{push PC}_{hi},\ \text{push PC}_{lo},\ \text{PC}\leftarrow\text{target}\qquad \textbf{RTS}:\ \text{pull PC}_{lo},\ \text{pull PC}_{hi},\ \text{PC}\leftarrow\text{PC}+1`)}
<p>One quirk: JSR pushes the address of its own <i>last</i> byte, one less than the true return point, and RTS adds the 1 back. Each call costs two stack bytes, so the 256-byte stack page limits how deeply calls can nest.</p>
<p>Inside the chip the PC, registers, ALU and two internal buses are laid out as strips of transistors you can see in the die photo. The two-phase clock (φ1 and φ2) splits each cycle into two halves, which is why Visual6502 counts <b>half-cycles</b>.</p>`,
 lab:{intro:'Subroutines calling subroutines. Each JSR pushes two bytes into the stack page (256 boxes, $0100 to $01FF). The stack pointer starts at $FF.',
  goal:{text:'Find the deepest nesting that fits in the stack page without overwriting anything.',ok:p=>p.d===128},
  controls:[{k:'d',label:'Nested calls',min:0,max:140,step:1,val:3}],
  draw(g,p){const used=2*p.d,cs=Math.min((g.W-20)/16,(g.H-50)/16),x0=(g.W-16*cs)/2;for(let i=0;i<256;i++){const a=255-i,x=x0+(a%16)*cs,y=6+Math.floor(a/16)*cs,lap=i<used-256;g.rect(x+.5,y+.5,cs-1,cs-1,lap?g.wa:i<used?g.ac:g.li,null)}
   const S=(0xFF-used)&255;g.txt('S = $'+h2(S)+(used>256?'  wrapped: '+(used-256)+' bytes overwritten':used===256?'  every byte used':''),g.W/2,g.H-12,used>256?g.wa:g.fg,'center',13)},
  read(p){const used=2*p.d;return [['Stack bytes',used],['S','$'+h2((0xFF-used)&255)],['Status',used>256?'overwritten':'fits']]}},
 worked:{q:'In the demo program, JSR $0010 sits at $0002 and S is $FD. Trace the JSR and the RTS that follows. Which address does the CPU go to after RTS?',steps:[
  R`<p>JSR is 3 bytes ($0002 to $0004). It pushes the address of its last byte, $0004: first the high byte $00 to $01FD, then the low byte $04 to $01FC. S becomes $FB, and PC = $0010.</p>`,
  R`<p>RTS pulls $04 from $01FC, then $00 from $01FD (S back to $FD), giving $0004, and adds 1: <b>PC = $0005</b>. At $0005 is 4C 02 00, JMP $0002, which loops back to the JSR. Forever.</p>`]},
 gen(){const c=ri(0,1);if(c){const n=ri(1,10),s=pick([255,253,240]);return {q:'S starts at '+s+' ($'+h2(s)+'). After '+n+' nested JSRs with no RTS, what is S in decimal?',a:s-2*n,unit:'',abs:0,sol:'Each JSR pushes 2 bytes: '+s+' − 2 × '+n+'.'}}
  const a=ri(0,40),k=ri(1,5);return {q:'A starts at '+a+'. The CPU runs SEC then ADC #$0'+k+'. What is A now, in decimal?',a:a+k+1,unit:'',abs:0,sol:'ADC adds the operand and the carry: '+a+' + '+k+' + 1.'}},
 keep:['Registers: A, X, Y (8-bit), S (stack), PC (16-bit), P (flags).','The stack is page one, growing down; JSR pushes 2 bytes, RTS pulls them.','JSR pushes return address − 1; RTS adds 1.'],
 paper:'Draw the stack page as a column. Trace JSR, JSR, RTS, RTS starting from S = $FF, writing each pushed byte and S after every step.'});

/* ---------- CE9: capstone, a cycle-by-cycle 6502 ---------- */
const DEMO=[0xa9,0x00,0x20,0x10,0x00,0x4c,0x02,0x00,0,0,0,0,0,0,0,0,0xe8,0x88,0xe6,0x0f,0x38,0x69,0x02,0x60];
const NAMES={0xA9:'LDA #',0x69:'ADC #',0xE8:'INX',0x88:'DEY',0x38:'SEC',0xE6:'INC zp',0x4C:'JMP abs',0x20:'JSR abs',0x60:'RTS',0xEA:'NOP'};
function Cpu(){const m=new Uint8Array(512);DEMO.forEach((b,i)=>m[i]=b);return {m,pc:0,a:0,x:0,y:0,s:0xFD,n:0,v:0,d:0,i:1,z:0,c:0,cyc:0,q:[],t:{},ir:null,halt:'',log:[]}}
function cpuStep(C){
 const rd=a=>C.m[a&0x1FF],wr=(a,v)=>{C.m[a&0x1FF]=v&255},nz=v=>{C.n=v>>7&1;C.z=v===0?1:0},T=C.t,rec=(a,rw,d,note,blk)=>({a,rw,d,note,blk});
 if(C.halt)return null;let r;
 if(!C.q.length){const op=rd(C.pc);r=rec(C.pc,'R',op,'Fetch opcode $'+h2(op)+(NAMES[op]?' ('+NAMES[op]+')':''),['pc','abus','mem','dbus','ir']);C.pc=(C.pc+1)&0xFFFF;C.ir=op;
  const imm=(f,blk,note)=>[()=>{const v=rd(C.pc),x=rec(C.pc,'R',v,note(v),blk);f(v);C.pc=(C.pc+1)&0xFFFF;return x}];
  const imp=(f,blk,note)=>[()=>{const x=rec(C.pc,'R',rd(C.pc),note,blk);f();return x}];
  switch(op){
   case 0xA9:C.q=imm(v=>{C.a=v;nz(v)},['pc','abus','mem','dbus','a','p'],v=>'Read operand $'+h2(v)+' into A');break;
   case 0x69:C.q=imm(v=>{const s=C.a+v+C.c;C.v=((C.a^s)&(v^s)&0x80)?1:0;C.c=s>255?1:0;C.a=s&255;nz(C.a)},['pc','abus','mem','dbus','alu','a','p'],v=>'Read $'+h2(v)+'; ALU adds it and the carry to A');break;
   case 0xE8:C.q=imp(()=>{C.x=(C.x+1)&255;nz(C.x)},['alu','x','p'],'Internal: ALU adds 1 to X');break;
   case 0x88:C.q=imp(()=>{C.y=(C.y-1)&255;nz(C.y)},['alu','y','p'],'Internal: ALU subtracts 1 from Y');break;
   case 0x38:C.q=imp(()=>{C.c=1},['p'],'Internal: set the carry flag');break;
   case 0xEA:C.q=imp(()=>{},[],'Internal: no operation');break;
   case 0xE6:C.q=[()=>{T.z=rd(C.pc);const x=rec(C.pc,'R',T.z,'Read the page-zero address $'+h2(T.z),['pc','abus','mem','dbus']);C.pc=(C.pc+1)&0xFFFF;return x},
    ()=>{T.o=rd(T.z);return rec(T.z,'R',T.o,'Read the value at $'+h4(T.z),['abus','mem','dbus'])},
    ()=>{wr(T.z,T.o);T.nv=(T.o+1)&255;return rec(T.z,'W',T.o,'Write the old value back while the ALU adds 1 (a real 6502 quirk)',['abus','mem','dbus','alu'])},
    ()=>{wr(T.z,T.nv);nz(T.nv);return rec(T.z,'W',T.nv,'Write the new value $'+h2(T.nv),['abus','mem','dbus','p'])}];break;
   case 0x4C:C.q=[()=>{T.lo=rd(C.pc);const x=rec(C.pc,'R',T.lo,'Read the low byte of the address',['pc','abus','mem','dbus']);C.pc=(C.pc+1)&0xFFFF;return x},
    ()=>{T.hi=rd(C.pc);const x=rec(C.pc,'R',T.hi,'Read the high byte; PC jumps to $'+h4(T.hi<<8|T.lo),['pc','abus','mem','dbus']);C.pc=T.hi<<8|T.lo;return x}];break;
   case 0x20:C.q=[()=>{T.lo=rd(C.pc);const x=rec(C.pc,'R',T.lo,'Read the low byte of the subroutine address',['pc','abus','mem','dbus']);C.pc=(C.pc+1)&0xFFFF;return x},
    ()=>rec(0x100+C.s,'R',rd(0x100+C.s),'Internal: point the address bus at the stack',['s','abus']),
    ()=>{const a=0x100+C.s,v=C.pc>>8;wr(a,v);C.s=(C.s-1)&255;return rec(a,'W',v,'Push the return address high byte',['pc','s','abus','mem','dbus'])},
    ()=>{const a=0x100+C.s,v=C.pc&255;wr(a,v);C.s=(C.s-1)&255;return rec(a,'W',v,'Push the return address low byte',['pc','s','abus','mem','dbus'])},
    ()=>{T.hi=rd(C.pc);const x=rec(C.pc,'R',T.hi,'Read the high byte; PC jumps to $'+h4(T.hi<<8|T.lo),['pc','abus','mem','dbus']);C.pc=T.hi<<8|T.lo;return x}];break;
   case 0x60:C.q=[()=>rec(C.pc,'R',rd(C.pc),'Internal: read and ignore the next byte',[]),
    ()=>{const x=rec(0x100+C.s,'R',rd(0x100+C.s),'Internal: point at the stack',['s','abus']);C.s=(C.s+1)&255;return x},
    ()=>{T.lo=rd(0x100+C.s);const x=rec(0x100+C.s,'R',T.lo,'Pull the low byte of the return address',['s','abus','mem','dbus','pc']);C.s=(C.s+1)&255;return x},
    ()=>{T.hi=rd(0x100+C.s);C.pc=T.hi<<8|T.lo;return rec(0x100+C.s,'R',T.hi,'Pull the high byte: PC = $'+h4(C.pc),['s','abus','mem','dbus','pc'])},
    ()=>{const x=rec(C.pc,'R',rd(C.pc),'Add 1 to PC: the true return point',['pc','abus']);C.pc=(C.pc+1)&0xFFFF;return x}];break;
   default:C.halt='Stopped: $'+h2(op)+' at $'+h4((C.pc-1)&0xFFFF)+' is not one of the 10 instructions this mini-6502 knows. Reset to continue.';C.q=[]}
 }else r=C.q.shift()();
 C.cyc++;C.log.unshift(r);C.log.length=Math.min(C.log.length,6);C.last=r;return r}
function cpuInstr(C){let r=cpuStep(C);while(r&&C.q.length)r=cpuStep(C);return r}
function sixFiveOhTwo(root,done){
 let C=Cpu(),timer=0,speed=1,hit=false;
 root.innerHTML='<div class="cpu"><svg class="chipmap" viewBox="0 0 360 214" role="img" aria-label="Block map of the 6502"></svg><div class="cpustat" aria-live="off"></div><div class="cpulog"></div><div class="mem" aria-label="Memory pages zero and one"></div>'+
  '<div class="seg cpubtns"><button data-c="cyc">Step 1 cycle</button><button data-c="ins">Step 1 instruction</button><button data-c="run">Run</button><button data-c="reset">Reset</button></div>'+
  '<div class="ctl"><label>Run speed</label><div class="seg" data-s="1"><button data-sp="0" aria-pressed="false">2 cycles/s</button><button data-sp="1" aria-pressed="true">10 cycles/s</button><button data-sp="2" aria-pressed="false">500 cycles/s</button></div></div>'+
  '<form class="poke ansrow"><label class="mnote" for="pa">Change a byte (when paused):</label><input id="pa" placeholder="address, hex" aria-label="Address in hex" autocomplete="off"><input id="pv" placeholder="value, hex" aria-label="Value in hex" autocomplete="off"><button class="btn" type="submit">Write</button></form><p class="mnote" id="pmsg"></p><p class="why" id="cdone" hidden></p></div>';
 const svg=root.querySelector('.chipmap'),stat=root.querySelector('.cpustat'),logEl=root.querySelector('.cpulog'),memEl=root.querySelector('.mem');
 const B={pc:[8,8,96,30,'PC'],s:[8,44,96,30,'S'],a:[8,80,60,30,'A'],x:[8,116,60,30,'X'],y:[72,116,60,30,'Y'],p:[72,80,60,30,'P'],ir:[124,8,110,30,'IR'],dec:[124,44,110,30,'Decode PLA'],alu:[140,80,94,66,'ALU'],mem:[262,8,90,138,'Memory']};
 function render(){const L=C.last,lit=new Set(L?L.blk:[]),val={pc:'$'+h4(C.pc),s:'$'+h2(C.s),a:'$'+h2(C.a),x:'$'+h2(C.x),y:'$'+h2(C.y),p:['N','V','-','B','D','I','Z','C'].map((f,i)=>[C.n,C.v,1,1,C.d,C.i,C.z,C.c][i]?f:f.toLowerCase()).join(''),ir:C.ir==null?'–':h2(C.ir)+' '+(NAMES[C.ir]||'?'),dec:C.ir==null?'':'cycle '+(C.q.length?'…':'done'),alu:'',mem:L?(L.rw==='W'?'write':'read')+' $'+h4(L.a):''};
  if(L&&L.rw==='R'&&lit.has('ir'))lit.add('dec');
  let s='';for(const k in B){const [x,y,w,h,n]=B[k],on=lit.has(k);s+='<g class="blk'+(on?' on':'')+(on&&k==='mem'&&L.rw==='W'?' wr':'')+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/><text x="'+(x+5)+'" y="'+(y+12)+'" class="bn">'+n+'</text><text x="'+(x+5)+'" y="'+(y+h-6)+'" class="bv">'+val[k]+'</text></g>'}
  const ab=lit.has('abus'),db=lit.has('dbus');s+='<g class="bus'+(ab?' on':'')+'"><rect x="8" y="158" width="344" height="18"/><text x="14" y="171">address bus '+(L&&ab?'$'+h4(L.a):'')+'</text></g><g class="bus'+(db?' on':'')+(db&&L.rw==='W'?' wr':'')+'"><rect x="8" y="186" width="344" height="18"/><text x="14" y="199">data bus '+(L&&db?'$'+h2(L.d)+(L.rw==='W'?' → memory':' → CPU'):'')+'</text></g>';
  svg.innerHTML=s;
  stat.textContent='PC '+h4(C.pc)+'  A '+h2(C.a)+'  X '+h2(C.x)+'  Y '+h2(C.y)+'  S '+h2(C.s)+'  cycles '+C.cyc+'  half-cycles '+2*C.cyc;
  logEl.innerHTML=C.halt?'<p class="why">'+C.halt+'</p>':C.log.map((r,i)=>'<div'+(i?'':' class="now"')+'><b>'+(C.cyc-i)+'</b> '+(r.rw==='W'?'write':'read')+' $'+h4(r.a)+' = '+h2(r.d)+' · '+r.note+'</div>').join('')||'<div>Press Step to run the first clock cycle.</div>';
  const row=(base)=>'<div class="mrow"><span class="ma">'+h4(base)+'</span>'+Array.from({length:16},(_,i)=>{const a=base+i,on=L&&(L.a&0x1FF)===a&&(lit.has('mem')||lit.has('abus'));return '<span class="mb'+(on?(L.rw==='W'?' wr':' rd'):'')+(a===C.pc?' pc':'')+'">'+h2(C.m[a])+'</span>'}).join('')+'</div>';
  memEl.innerHTML=row(0)+row(16)+'<div class="mgap">… stack page …</div>'+row(0x1F0);
  root.querySelector('[data-c="run"]').textContent=timer?'Pause':'Run';
  if(!hit&&C.m[0x0F]>=3&&!timer&&!C.q.length){hit=true;done();const d=root.querySelector('#cdone');d.hidden=false;d.textContent='Paused: $000F reads '+h2(C.m[0x0F])+'. A = $'+h2(C.a)+', X = $'+h2(C.x)+', Y = $'+h2(C.y)+'. If you expected A = $09, look at the order: INC $0F runs before ADC, so this pass has not added its 3 yet. Press Run to keep going.'}}
 const stop=()=>{clearInterval(timer);timer=0};
 const tick=()=>{if(!root.isConnected){stop();return}const n=speed===2?25:1;for(let k=0;k<n;k++){cpuStep(C);if(C.halt||C.m[0x0F]>=3&&!hit&&!C.q.length){stop();break}}render()};
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.c==='cyc'){stop();cpuStep(C);render()}else if(b.dataset.c==='ins'){stop();cpuInstr(C);render()}
  else if(b.dataset.c==='run'){if(timer)stop();else timer=setInterval(tick,[500,100,50][speed]);render()}
  else if(b.dataset.c==='reset'){stop();C=Cpu();hit=hit;render()}
  else if(b.dataset.sp){speed=+b.dataset.sp;root.querySelectorAll('[data-sp]').forEach(x=>x.setAttribute('aria-pressed',x===b));if(timer){stop();timer=setInterval(tick,[500,100,50][speed]);render()}}});
 root.querySelector('.poke').onsubmit=e=>{e.preventDefault();const msg=root.querySelector('#pmsg'),a=parseInt(root.querySelector('#pa').value.replace(/^\$/,''),16),v=parseInt(root.querySelector('#pv').value.replace(/^\$/,''),16);
  if(timer){msg.textContent='Pause first, then change the byte.';return}if(!(a>=0&&a<512)||!(v>=0&&v<256)){msg.textContent='Use a hex address from 0 to 1FF and a hex value from 0 to FF.';return}
  C.m[a]=v;msg.textContent='Wrote $'+h2(v)+' to $'+h4(a)+'.';render()};
 render()}
CE({id:'ce9',title:'Capstone: watch a 6502 think, cycle by cycle',sum:'The exact program from Visual6502, running on a block map of the chip. Step one clock cycle at a time and watch the buses, registers and memory change.',gates:['ce8'],
 links:[['http://www.visual6502.org/JSSim/','Visual6502: every one of the 3,510 transistors (opens outside)'],['../code-lab/#/c/c0-cpu','Code Lab: The CPU, fetch, decode, execute']],
 hook:{q:'One pass through the demo program’s loop (JMP, JSR, the six-instruction routine, RTS) takes how many clock cycles?',opts:['8, one per instruction','28','About 1,000'],a:1,why:'JSR 6, INX 2, DEY 2, INC 5, SEC 2, ADC 2, RTS 6 and JMP 3 add up to 28. At 1 MHz the loop runs about 35,700 times a second. In Visual6502 that is 56 half-cycles.'},
 figcap:'How Visual6502 was made: a real 6502 was opened, photographed under a microscope layer by layer, and every polygon traced into a netlist of 3,510 transistors that a browser can simulate.',
 fig(g){const x0=g.W*.06,w=g.W*.2,y=g.H*.3,h=g.H*.4,steps=['chip, lid off','photo of each layer','traced polygons','transistor netlist'];steps.forEach((s,i)=>{const x=x0+i*(w+g.W*.04);g.rect(x,y,w,h,i%2?g.li:g.sf,g.fg);
  for(let k=0;k<6;k++)g.seg(x+6,y+8+k*(h-16)/5,x+w-6,y+8+((k*3)%6)*(h-16)/5,[g.ac,g.wa,g.mu][(k+i)%3],1+(i===1?2:0));g.txt(s,x+w/2,y+h+18,g.fg,'center',11);if(i<3)g.arrow(x+w+2,y+h/2,x+w+g.W*.04-2,y+h/2,g.fg,2)})},
 idea:R`<p>In 2010 Greg James, Brian Silverman and Barry Silverman dissolved the lid off a 6502, photographed its layers under a microscope, and traced every shape into a list of 3,510 transistors and the wires between them. Their browser simulator, <b>Visual6502</b>, switches each transistor on or off, half-cycle by half-cycle. Nothing in it is a model of what the chip “should” do; it is the circuit itself.</p>
<p>This lab runs the same program one level up, as blocks instead of transistors. It does what the real chip does on each clock cycle: which address goes out on the address bus, whether the chip reads or writes, and what byte crosses the data bus.</p>
<ul><li><b>Fetch</b> cycles light PC, the address bus, memory, the data bus and IR.</li><li><b>Internal</b> cycles (INX, DEY, SEC) still put an address out and ignore the byte; the 6502 never leaves the bus idle.</li><li><b>INC $0F</b> reads the byte, writes the old value back, then writes the new one: five cycles, and that strange double write is real.</li><li><b>JSR</b> and <b>RTS</b> spend six cycles each juggling the stack.</li></ul>
${eq('Cycles in one loop of the demo program',R`\underbrace{6}_{\text{JSR}}+\underbrace{2+2+5+2+2}_{\text{INX DEY INC SEC ADC}}+\underbrace{6}_{\text{RTS}}+\underbrace{3}_{\text{JMP}}=28`)}
<p>What you have built up through this track is the whole stack: electrons drift (EE1), a gate voltage opens a channel (EE9), transistors make NAND (CE1), NAND makes an adder (CE3), flip-flops hold registers (CE5), a decoder picks memory (CE6), and a decode grid steps through cycles. Every app on your phone is this loop, billions of times a second.</p>`,
 lab:{intro:'<b>Challenge:</b> predict A, X and Y for when the byte at $000F first reaches 03, then run until it does (the lab pauses there). The block map shows the 6502: lit blocks are active this cycle, orange means a write. The memory grid shows page zero ($0000 to $001F) and the top of the stack page.',
  custom:sixFiveOhTwo},
 worked:{q:'You change the ADC operand from 02 to 04 and run three loops from reset. Where is that byte, and what will A, X, Y and $000F read?',steps:[
  R`<p>Count the routine’s bytes from $0010: E8 at $0010, 88 at $0011, E6 0F at $0012 and $0013, 38 at $0014, 69 at $0015, <b>02 at $0016</b>, 60 at $0017. So the byte to change is $0016. (Changing $0015 would overwrite the ADC opcode itself.)</p>`,
  R`<p>Now each loop adds 4 + carry = 5 to A. After three loops from reset: A = 15 = <b>$0F</b>, X = <b>$03</b>, Y = 0 − 3 = <b>$FD</b>, and $000F = <b>$03</b>. Try it with “Change a byte”: address 16, value 04.</p>`]},
 gen(){const c=ri(0,2);if(c===0){const f=pick([1,1.023,1.79,2]);return {q:'One loop of the demo program takes 28 cycles. At a '+f+' MHz clock, how many loops run per second?',a:f*1e6/28,unit:'loops/s',tol:.01,sol:f+' × 10⁶ / 28.'}}
  if(c===1){const n=ri(1,80);return {q:'From reset (A = 0), after '+n+' loops of the demo program, what is A in decimal? (Each loop adds 3; A wraps past 255.)',a:(3*n)%256,unit:'',abs:0,sol:'3 × '+n+' = '+3*n+', modulo 256.'}}
  const n=ri(1,40);return {q:'From reset (Y = 0), after '+n+' loops, what is Y in decimal? (DEY wraps from 0 to 255.)',a:(256-n)%256,unit:'',abs:0,sol:'0 − '+n+' wraps to 256 − '+n+'.'}},
 keep:['Every cycle the 6502 puts an address out and reads or writes one byte.','Instructions take 2 to 7 cycles; the demo loop is 28.','Visual6502 is the same program run at the transistor level: one level below this map.'],
 paper:'Pick one instruction from the demo (JSR is the richest). Write its cycles as a table: cycle, address bus, read or write, data bus. Then check it here with Step 1 cycle.'});
})();
