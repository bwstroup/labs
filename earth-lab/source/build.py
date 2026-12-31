"""Build Earth Lab: inlines the crew, content and the Skyship map into one page.
Run from anywhere:  python3 earth-lab/source/build.py   ->  earth-lab/index.html, then python3 tools/sync_versions.py for the version stamp.
Pictures are separate files in earth-lab/art/ (how they were made: source/art3d/). The fact checks below run on every build."""
import re, os, json, subprocess
HERE = ROOT = os.path.dirname(os.path.abspath(__file__)); APP = os.path.dirname(HERE)
rd = lambda p: open(p, encoding='utf-8').read()

svg = rd(os.path.join(HERE, 'shipmap.svg'))   # Playground picture with tappable rooms and pins on top
assert sorted(re.findall(r'data-n="(\d)"', svg)) == list('012345678'), 'ship pins'
mapcss = ''

tpl = rd(os.path.join(HERE, 'app.tpl.html'))
crew = rd(os.path.join(ROOT, 'earthkids.js'))
content = rd(os.path.join(HERE, 'content.js'))
photos_js = 'window.EARTH_IMG={};'  # Earth Lab has no photos yet

out = tpl
for k, v in {'MAPCSS': mapcss, 'MAP_SVG': svg, 'CREW_JS': crew, 'CONTENT_JS': content, 'PHOTOS_JS': photos_js}.items():
    assert out.count('{{%s}}' % k) == 1, k
    out = out.replace('{{%s}}' % k, v)
assert '{{' not in out.replace('${{', ''), 'unreplaced token'
assert '</script' not in content.lower() and '</script' not in crew.lower()

# --- checkable facts, by script (write the Cycles checks with content.js)
chk = subprocess.run(['node', '-e', r'''
globalThis.window=globalThis; require(process.argv[1]); require(process.argv[2]);
const E=window.EARTH, Z=E.cycles, bad=[];
E.zones.forEach(z=>{ if(!window.EarthCrew.CREW[z.guide]) bad.push('guide '+z.id); });
if(E.zones.length!==8) bad.push('zone count');
E.zones.forEach(z=>{ if(!!z.open!==!!E[z.id]) bad.push('open vs content '+z.id); });
// station ids must be unique across zones, except the shared quiz and mission
const sids={}; E.zones.filter(z=>z.open).forEach(z=>E[z.id].stations.forEach(s=>{ if(s.id!=='quiz'&&s.id!=='mission'){ if(sids[s.id]) bad.push('dup station '+s.id); sids[s.id]=1; } }));
if(E.levels.length!==3) bad.push('levels');
const ids=Z.stations.map(s=>s.id); if(ids.join()!=='loop,carbon,roots,sort,quiz,mission') bad.push('stations '+ids);
if(new Set(Z.stations.map(s=>s.badge)).size!==6) bad.push('badges');
if(Z.hello.length!==3) bad.push('hello');
// water loop: 3 journeys, real stops, no repeats, closing stop real
const NODES=['ocean','cloud','rain','snow','ground','tree','river'];
if(Z.loop.journeys.length!==3) bad.push('journeys');
Z.loop.journeys.forEach((j,i)=>{ const at=j.stops.map(s=>s.at);
  if(at.some(a=>!NODES.includes(a)||!Z.loop.names[a])) bad.push('loop stop L'+(i+1));
  if(new Set(at).size!==at.length) bad.push('loop repeat L'+(i+1));
  if(at.length<4) bad.push('loop short L'+(i+1));
  if(!NODES.includes(j.close)||!j.back) bad.push('loop close L'+(i+1)); });
// carbon: each step's answer is the next step's start; answer never among the wrong ones
Z.carbon.trips.forEach((t,i)=>{ t.forEach((s,k)=>{ const all=[s.at,s.a,...s.w];
  if(all.some(x=>!Z.carbon.names[x])) bad.push('carbon name L'+(i+1)+' '+k);
  if(s.w.length!==2||s.w.includes(s.a)||new Set(s.w).size!==2) bad.push('carbon opts L'+(i+1)+' '+k);
  if(k+1<t.length&&t[k+1].at!==s.a) bad.push('carbon chain L'+(i+1)+' '+k); });
  if(t[0].at!=='air') bad.push('carbon start L'+(i+1)); });
if(Z.carbon.done.length!==3) bad.push('carbon done');
// roots: every spot has 3 slots; at least 4 shown per level
Z.roots.spots.forEach(s=>{ if(s.say.length!==3) bad.push('roots say '+s.id); });
[0,1,2].forEach(L=>{ if(Z.roots.spots.filter(s=>s.say[L]).length<4) bad.push('roots L'+(L+1)); });
// sort: valid bins, decks big enough
const bins=new Set(Z.sort.bins.map(b=>b.id)); Z.sort.cards.forEach(c=>{ if(!bins.has(c.a)||!c.why||![1,2,3].includes(c.lv)) bad.push('sort '+c.t); });
if(new Set(Z.sort.cards.map(c=>c.t)).size!==Z.sort.cards.length) bad.push('sort dup');
if(Z.sort.cards.filter(c=>c.lv===1).length<6) bad.push('sort L1');
if(Z.sort.cards.filter(c=>c.lv<=2).length<10) bad.push('sort L2');
if(Z.sort.cards.filter(c=>c.lv===3).length<5) bad.push('sort L3');
// quiz: 8 per level, answer not among wrong ones, no duplicate options
Z.quiz.forEach((lv,i)=>{ if(lv.length!==8) bad.push('quiz len '+i); lv.forEach(q=>{ if(q.w.includes(q.a)||new Set(q.w).size!==q.w.length||!q.why) bad.push('quiz '+q.q); }); });
// mission: safety line first at every level
Z.mission.steps.forEach((s,i)=>{ if(!/Don’t open it or drink it/.test(s[0])||!/one week/.test(s[0])) bad.push('mission safety L'+(i+1)); });
// ===== Zone 2: Weather and Climate
const X=E.weather;
if(X.stations.map(s=>s.id).join()!=='wvc,blanket,curve,stripes,quiz,mission') bad.push('wx stations');
if(new Set(X.stations.map(s=>s.badge)).size!==6||X.hello.length!==3) bad.push('wx badges/hello');
const allBadges=E.zones.filter(z=>z.open).flatMap(z=>E[z.id].stations.map(s=>s.badge)); if(new Set(allBadges).size!==allBadges.length) bad.push('badge names repeat across zones');
const wb=new Set(X.wvc.bins.map(b=>b.id)); X.wvc.cards.forEach(c=>{ if(!wb.has(c.a)||!c.why) bad.push('wvc '+c.t); });
if(X.wvc.cards.filter(c=>c.lv===1).length<6||X.wvc.cards.filter(c=>c.lv<=2).length<10||X.wvc.cards.filter(c=>c.lv===3).length<4) bad.push('wvc decks');
if(X.blanket.settings.length!==3||X.blanket.settings.some(s=>s.say.length!==3)||X.blanket.check.length!==3) bad.push('blanket');
// CO2 data: 1959..2025 every year, rising every year, matches the stated numbers
const d=X.curve.data; if(d.length!==67||d[0][0]!==1959||d[66][0]!==2025) bad.push('co2 years');
d.forEach((p,i)=>{ if(i&&(p[0]!==d[i-1][0]+1||p[1]<=d[i-1][1])) bad.push('co2 order '+p[0]); });
const co2=y=>d.find(p=>p[0]===y)[1];
if(Math.round(co2(1959))!==316||Math.round(co2(2025))!==427) bad.push('co2 ends');
if(d.find(p=>p[1]>400)[0]!==2015) bad.push('co2 first over 400');
if(Math.round(co2(2025)-co2(1959))!==111) bad.push('co2 rise 111');
if((co2(1969)-co2(1959))/10>=1) bad.push('1960s rate');
const r=(co2(2025)-co2(2015))/10; if(r<2.3||r>2.8) bad.push('last decade rate '+r);
if(Math.abs(co2(2025)/280-1.5)>0.08) bad.push('half again');
X.curve.tasks.forEach((t,i)=>t.forEach(q=>{ if(q.mark!=null&&!d.find(p=>p[0]===q.mark)) bad.push('mark '+q.mark); }));
// Cincinnati decades
const D=X.stripes.decades.map(x=>({...x,avg:Math.round((x.hi+x.lo)/2*10)/10})), by=k=>D.find(x=>x.d===k);
if(D.length!==7) bad.push('decades');
const warm=D.reduce((a,b)=>b.avg>a.avg?b:a); if(warm.d!=='2010s') bad.push('warmest');
const cool=Math.min(...D.map(x=>x.avg)); if(D.filter(x=>x.avg===cool).map(x=>x.d).join()!=='1960s,1970s') bad.push('coolest');
if(by('1960s').freeze!==112||by('2010s').freeze!==99) bad.push('freeze');
if(Math.abs((by('2010s').lo-by('1960s').lo)-2.9)>0.05||Math.abs((by('2010s').hi-by('1960s').hi)-1.5)>0.05) bad.push('lows vs highs');
if(Math.round(by('2010s').avg-by('1960s').avg)!==2) bad.push('2F');
// tasks and quiz: answer not among wrong ones
[...X.curve.tasks.flat(),...X.stripes.tasks.flat(),...X.blanket.check].forEach(q=>{ if(q.w.includes(q.a)||q.w.length!==2) bad.push('task '+q.q); });
X.quiz.forEach((lv,i)=>{ if(lv.length!==8) bad.push('wx quiz len '+i); lv.forEach(q=>{ if(q.w.includes(q.a)||new Set(q.w).size!==q.w.length||!q.why) bad.push('wx quiz '+q.q); }); });
X.mission.steps.forEach((s,i)=>{ if(!/thunder/.test(s[0])||!/mosquitoes/.test(s[0])||!/freeze/.test(s[0])) bad.push('wx mission safety L'+(i+1)); });
if(!/^https:\/\/forecast\.weather\.gov\//.test(X.mission.grownups.url)) bad.push('grownups link');
// ===== Zone 3: Soil
const O=E.soil;
if(O.stations.map(s=>s.id).join()!=='core,spoon,grains,clock,quiz,mission') bad.push('soil stations');
if(new Set(O.stations.map(s=>s.badge)).size!==6||O.hello.length!==3) bad.push('soil badges/hello');
if(O.core.layers.map(l=>l.letter).join('')!=='OABCR') bad.push('horizon order');
O.core.layers.forEach(l=>{ if(l.say.length!==3) bad.push('core say '+l.id); });
[0,1,2].forEach(L=>{ if(O.core.layers.filter(l=>l.say[L]).length<4) bad.push('core L'+(L+1)); if(O.spoon.spots.filter(s=>s.say[L]).length<6) bad.push('spoon L'+(L+1)); });
O.spoon.spots.forEach(s=>{ if(s.say.length!==3) bad.push('spoon say '+s.id); if(!O.spoon.zooms.some(z=>z.z===s.z)) bad.push('spoon zoom '+s.id); });
if(O.spoon.zooms.map(z=>z.z).join()!=='10,100,1000') bad.push('spoon zooms');
[0,1,2].forEach(L=>O.spoon.zooms.forEach(z=>{ if(!O.spoon.spots.some(s=>s.z===z.z&&s.say[L])) bad.push('spoon empty zoom '+z.z+' L'+(L+1)); }));
if(/soap/i.test(JSON.stringify(O.mission))) bad.push('soil jar: no liquid soap (it foams)');
if(/more (microbes|of them) than there are/.test(JSON.stringify(O))) bad.push('teaspoon claim: NRCS says 100 million to 1 billion bacteria');
const gb=new Set(O.grains.bins.map(b=>b.id)); O.grains.cards.forEach(c=>{ if(!gb.has(c.a)||!c.why||![1,2,3].includes(c.lv)) bad.push('grains '+c.t); });
if(O.grains.cards.filter(c=>c.lv===1).length<6||O.grains.cards.filter(c=>c.lv<=2).length<10||O.grains.cards.filter(c=>c.lv===3).length<5) bad.push('grains decks');
['sand','silt','clay'].forEach(b=>{ if(!O.grains.cards.some(c=>c.lv===1&&c.a===b)) bad.push('grains L1 missing '+b); });
if(O.clock.stages.length!==7||O.clock.stages.some(s=>s.say.length!==3)) bad.push('clock');
[...O.core.tasks.flat(),...O.clock.tasks.flat()].forEach(q=>{ if(q.w.includes(q.a)||q.w.length!==2) bad.push('soil task '+q.q); });
O.quiz.forEach((lv,i)=>{ if(lv.length!==8) bad.push('soil quiz len '+i); lv.forEach(q=>{ if(q.w.includes(q.a)||new Set(q.w).size!==q.w.length||!q.why) bad.push('soil quiz '+q.q); }); });
O.mission.steps.forEach((s,i)=>{ if(!/plastic jar/.test(s[0])||!/grown-up says/.test(s[0])||!/Wash your hands/.test(s[0])) bad.push('soil mission safety L'+(i+1)); });

// ===== Zone 4: Food and Farming
const F=E.farming;
if(F.stations.map(s=>s.id).join()!=='flyover,pollen,land,ways,quiz,mission') bad.push('farm stations');
if(new Set(F.stations.map(s=>s.badge)).size!==6||F.hello.length!==3) bad.push('farm badges/hello');
F.flyover.spots.forEach(s=>{ if(s.say.length!==3) bad.push('flyover say '+s.id); });
[0,1,2].forEach(L=>{ if(F.flyover.spots.filter(s=>s.say[L]).length<6) bad.push('flyover L'+(L+1)); });
// bee delivery: the goal is open; every round has exactly the right number of working trees (one), and Jonagold never works
F.pollen.rounds.forEach((rs,i)=>{ if(rs.length!==3) bad.push('pollen rounds L'+(i+1)); rs.forEach((r,k)=>{ const [kind,state]=r.trees[r.g];
  const ok=r.trees.filter(([t,s],j)=>j!==r.g&&s==='open'&&t!==kind&&t!=='Jonagold').length; if(state!=='open'||ok!==1) bad.push('pollen L'+(i+1)+' round '+(k+1)+' has '+ok+' answers'); }); });
// land: numbers as published, stated sums hold, no near-ties to put in order
const LF=F.land.foods, m=id=>LF.find(f=>f.id===id).m2;
if(LF.map(f=>f.id+f.m2).join()!=='tofu2.2,beans7.3,chicken7.1,pork10.7,milk27.1,cheese39.8,beef163.6') bad.push('land numbers');
if(Math.round(m('beef')/m('chicken'))!==23) bad.push('beef 23 times');
[1,2,3].forEach(L=>{ const v=LF.filter(f=>f.lv.includes(L)).map(f=>f.m2).sort((a,b)=>a-b); if(v.length<4) bad.push('land L'+L); v.forEach((x,i)=>{ if(i&&x/v[i-1]<1.3) bad.push('land near-tie L'+L); }); });
const fb=new Set(F.ways.bins.map(b=>b.id)); F.ways.cards.forEach(c=>{ if(!fb.has(c.a)||!c.why||![1,2,3].includes(c.lv)) bad.push('ways '+c.t); });
if(F.ways.cards.filter(c=>c.lv===1).length<6||F.ways.cards.filter(c=>c.lv<=2).length<10||F.ways.cards.filter(c=>c.lv===3).length<5) bad.push('ways decks');
F.ways.bins.forEach(b=>{ if(!F.ways.cards.some(c=>c.lv===1&&c.a===b.id)) bad.push('ways L1 missing '+b.id); });
if(F.ways.found.length!==3||F.ways.found.some(x=>x.length!==3)) bad.push('ways found');
if(F.ways.cards.some(c=>/test|proof|study|studies/i.test(c.t))) bad.push('ways: keep what was tested out of the sort');
[F.flyover,F.pollen,F.land,F.ways].forEach(x=>{ if(x.tasks.length!==3||x.done.length!==3) bad.push('farm tasks/done'); x.tasks.flat().forEach(q=>{ if(q.w.includes(q.a)||q.w.length!==2||!q.why) bad.push('farm task '+q.q); }); });
F.quiz.forEach((lv,i)=>{ if(lv.length!==8) bad.push('farm quiz len '+i); lv.forEach(q=>{ if(q.w.includes(q.a)||q.w.length!==2||new Set(q.w).size!==2||!q.why) bad.push('farm quiz '+q.q); }); if(!/^Look back/.test(lv[7].q)) bad.push('farm quiz look back '+i); });
F.mission.steps.forEach((s,i)=>{ if(!/with a grown-up/.test(s[0])||!/raw-meat packages/.test(s[0])||!/Wash your hands before you start and again after/.test(s[0])) bad.push('farm mission safety L'+(i+1)); });

// ===== Zone 5: Energy
const N=E.energy;
if(N.stations.map(s=>s.id).join()!=='grid,swap,fuels,watts,quiz,mission') bad.push('energy stations');
if(new Set(N.stations.map(s=>s.badge)).size!==6||N.hello.length!==3) bad.push('energy badges/hello');
N.grid.spots.forEach(s=>{ if(s.say.length!==3) bad.push('grid say '+s.id); });
const mx=n=>N.grid.mix.find(m=>m.name.startsWith(n)).pct;
if(N.grid.mix.map(m=>m.pct).join()!=='41,18,17,11,7,6'||mx('Nat')+mx('Coal')!==58||mx('Wind')+mx('Solar')+mx('Hydro')!==24) bad.push('US mix');
// swap: try every way to swap; each level can be won, needs thought, and coal must go
const W5=N.swap, K5=W5.kinds, sum5=g=>g.reduce((n,k)=>n+K5[k].c,0);
if(W5.start.length!==10||sum5(W5.start)!==36) bad.push('swap start');
if(['coal','gas','nuke','wind'].map(k=>K5[k].c).join()!=='8,5,0,0'||Math.round(820/100)!==8||Math.round(490/100)!==5) bad.push('carbon points');
if(Math.round(820/11)!==75) bad.push('75 times');
W5.rules.forEach((R,i)=>{ let win=0, tried=0, few=99; const go=(g,at,n)=>{ tried++;
  if(sum5(g)<=R.goal&&g.filter(k=>K5[k].steady).length>=R.steady&&g.filter(k=>k==='hydro').length<=R.hydro){ win++; few=Math.min(few,n); if(g.filter(k=>k==='coal').length>1) bad.push('swap L'+(i+1)+' winnable without touching coal'); }
  if(n===R.swaps) return; for(let a=at;a<10;a++) R.add.forEach(k=>{ if(k!==g[a]){ const h=g.slice(); h[a]=k; go(h,a+1,n+1); } }); };
  go(W5.start,0,0); if(!win||win/tried>.5) bad.push('swap L'+(i+1)+' wins '+win+' of '+tried); if(R.steady&&!(10-W5.start.filter(k=>!K5[k].steady).length-R.swaps<R.steady)) bad.push('swap L'+(i+1)+' steady rule can never bite'); if(few<3) bad.push('swap L'+(i+1)+' too quick'); });
const nb=new Set(N.fuels.bins.map(b=>b.id)); N.fuels.cards.forEach(c=>{ if(!nb.has(c.a)||!c.why||![1,2,3].includes(c.lv)) bad.push('fuels '+c.t); });
[1,2,3].forEach(L=>N.fuels.bins.forEach(b=>{ if(!N.fuels.cards.some(c=>c.lv===L&&c.a===b.id)) bad.push('fuels L'+L+' missing '+b.id); }));
if(N.fuels.found.length!==3||N.fuels.found.some(x=>x.length!==3||x.some(t=>!/^Good: .* Tricky: /.test(t)))) bad.push('fuels found');
// watts: no near-ties to put in order; level 3 really is watts x hours
N.watts.sets.forEach((s,i)=>{ const v=s.list.map(([id,h])=>N.watts.items.find(x=>x.id===id).w*(h||1)).sort((a,b)=>a-b); v.forEach((x,k)=>{ if(k&&x/v[k-1]<1.19) bad.push('watts near-tie L'+(i+1)); }); });
if(1-9/60<.75) bad.push('LED 75% less');
[N.grid,N.swap,N.fuels,N.watts].forEach(x=>{ if(x.tasks.length!==3||x.done.length!==3) bad.push('energy tasks/done'); x.tasks.flat().forEach(q=>{ if(q.w.includes(q.a)||q.w.length!==2||!q.why) bad.push('energy task '+q.q); }); });
N.quiz.forEach((lv,i)=>{ if(lv.length!==8) bad.push('energy quiz len '+i); lv.forEach(q=>{ if(q.w.includes(q.a)||new Set(q.w).size!==q.w.length||!q.why) bad.push('energy quiz '+q.q); }); });
N.mission.steps.forEach((s,i)=>{ if(!/Only the grown-up unplugs/.test(s[0])||!/medical/.test(s[0])) bad.push('energy mission safety L'+(i+1)); });

// ===== Zone 6: Water
const H2=E.water;
if(H2.stations.map(s=>s.id).join()!=='tap,clean,cups,drip,quiz,mission') bad.push('water stations');
if(new Set(H2.stations.map(s=>s.badge)).size!==6||H2.hello.length!==3) bad.push('water badges/hello');
if(H2.tap.stops.map(s=>s.id).join()!=='source,plant,tower,home,waste,river') bad.push('tap order');
H2.tap.stops.forEach((s,i)=>{ if(s.say.length!==3||s.find.length!==3||(i&&s.find.some(x=>!x))||!H2.tap.no[s.id]) bad.push('tap stop '+s.id); });
Object.entries(H2.clean.jobs).forEach(([id,J])=>{ if(J.order.some(t=>!J.show.includes(t))||J.show.some(t=>!J.order.includes(t)||!H2.clean.tools[t])) bad.push('clean tools '+id); if(H2.clean.yes[id].length!==J.order.length) bad.push('clean words '+id); if(J.order[0]!=='screen'||J.order[J.order.length-1]!=='kill') bad.push('clean order '+id); });
if(!/Never drink from a river/.test(H2.clean.safe)) bad.push('clean safety');
const cp=id=>H2.cups.rounds.find(r=>r.id===id).n; if(cp('salt')!==97||cp('ice')+cp('ground')+cp('top')!==100||Math.round(68.7)!==cp('ice')||Math.round(30.1)!==cp('ground')) bad.push('cups');
H2.cups.rounds.forEach(r=>r.lv.forEach(L=>{ if(!r.why[L-1]) bad.push('cups why '+r.id+L); }));
H2.drip.jobs.forEach(J=>{ const need=J.steps.reduce((n,s)=>n+s[1]*s[2],0)*2/60, all=J.steps.reduce((n,s)=>n+s[1],0)*2/60, slack=(J.goal-need)*60/2/J.speed;   // slack: real seconds of slow tapping allowed
  if(all<=J.goal||slack<1.2) bad.push('drip '+J.id+' slack '+slack.toFixed(2)); });
if(110*2/60<3.5||110*2/60>4||4*2*30<200) bad.push('teeth savings');
if(180*52!==9360||(10-6)*2.5!==10||1.6*5!==8||Math.round(300*.3)!==90) bad.push('water sums');
[H2.tap,H2.clean,H2.cups,H2.drip].forEach(x=>{ if(x.tasks.length!==3||x.done.length!==3) bad.push('water tasks/done'); x.tasks.flat().forEach(q=>{ if(q.w.includes(q.a)||q.w.length!==2||!q.why) bad.push('water task '+q.q); }); });
H2.quiz.forEach((lv,i)=>{ if(lv.length!==8) bad.push('water quiz len '+i); lv.forEach(q=>{ if(q.w.includes(q.a)||new Set(q.w).size!==q.w.length||!q.why) bad.push('water quiz '+q.q); }); });
H2.mission.steps.forEach((s,i)=>{ if(!/cold water only/.test(s[0])||!/wipe up spills/.test(s[0])) bad.push('water mission safety L'+(i+1)); });

// ===== Zone 7: Waste and Recycling (runs the app's own game rules)
const tpl=require('fs').readFileSync(process.argv[3],'utf8');
const T7=E.waste;
if(T7.stations.map(s=>s.id).join()!=='bins,line,compost,dig,patrol,quiz,mission') bad.push('waste stations');
if(new Set(T7.stations.map(s=>s.badge)).size!==7||T7.hello.length!==3) bad.push('waste badges/hello');
T7.bins.cards.forEach(c=>{ const b=T7.bins.bins.find(b=>b.id===c.a); if(!b||(b.lv||1)>c.lv||!c.why) bad.push('bin card '+c.t); });
if(new Set(T7.bins.cards.map(c=>c.t)).size!==T7.bins.cards.length||[1,2,3].some(l=>T7.bins.cards.filter(c=>c.lv===l).length<6)) bad.push('bin cards');
{ const src=tpl.slice(tpl.indexOf('function runLine'),tpl.indexOf('STATIONS.line =')), runLine=new Function(src+';return runLine')();
  const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms(a.filter((_,k)=>k!==i)).map(p=>[x,...p]));
  T7.line.levels.forEach((V,i)=>{ const all=perms(V.use), ok=all.filter(p=>!runLine(p,V.load).bad), why=new Set(all.map(p=>runLine(p,V.load).bad).filter(Boolean));
    if(!ok.length||ok.length>all.length/2) bad.push('line L'+(i+1)+' '+ok.length+'/'+all.length); if(ok.some(p=>runLine(p,V.load).left.join()!=='glass')) bad.push('line leftovers L'+(i+1)); why.forEach(w=>{ if(!T7.line.oops[w]) bad.push('line reason '+w); }); }); }
{ const src=tpl.slice(tpl.indexOf('const compostCheck'),tpl.indexOf('STATIONS.compost =')), chk=new Function(src+';return compostCheck')();
  T7.compost.scoops.forEach((N,i)=>{ let ok=0; for(let b=0;b<=N;b++) if(!chk({browns:b,greens:N-b,water:'damp',turn:'week'},i+1)) ok++; if(ok<1||ok>2) bad.push('compost L'+(i+1)+' '+ok); }); }
{ const D=T7.patrol,P=D.places; D.levels.forEach((V,i)=>{ let best=0,n=0,win=0; const go=(k,left,h)=>{ if(k===P.length-1){ h[k]=left; const got=P.map((p,j)=>Math.min(p.max,p.rate*h[j])), sum=got.reduce((a,b)=>a+b,0), ok=!V.need||P.every((p,j)=>!V.need[p.id]||got[j]>=V.need[p.id]); n++; if(ok){ best=Math.max(best,sum); if(sum>=V.goal) win++; } return; } for(let x=0;x<=left;x++) go(k+1,left-x,[...h,x]); }; go(0,V.hours,[]);
    if(!win||best!==V.goal||win>3) bad.push(`patrol L${i+1}: best ${best}, goal ${V.goal}, ${win}/${n} win`); }); }
if(T7.dig.spots.length!==6||T7.dig.spots.some(s=>s.say.length!==3)||T7.dig.mix.some((m,i,a)=>i&&m[1]>a[i-1][1])||T7.dig.mix.reduce((n,m)=>n+m[1],0)>=100||T7.dig.mix[0][1]-T7.dig.mix[1][1]!==6||24+18+12!==54) bad.push('dig');
[T7.line,T7.compost,T7.dig,T7.patrol].forEach(x=>{ if(x.tasks.length!==3||x.done.length!==3) bad.push('waste tasks/done'); x.tasks.flat().forEach(q=>{ if(q.w.includes(q.a)||q.w.length!==2||!q.why) bad.push('waste task '+q.q); }); });
T7.quiz.forEach((lv,i)=>{ if(lv.length!==8) bad.push('waste quiz len '+i); lv.forEach(q=>{ if(q.w.includes(q.a)||new Set(q.w).size!==q.w.length||!q.why) bad.push('waste quiz '+q.q); }); });
T7.mission.steps.forEach((s,i)=>{ if(!/wear gloves/.test(s[0])||!/Skip bathroom trash, medicine, batteries, cleaning bottles, spray cans, broken glass and meat/.test(s[0])||!/[Ww]ash your hands with soap/.test(s.join())) bad.push('waste mission safety L'+(i+1)); });

// ===== Zone 8: Conservation
const C8=E.conservation;
if(E.zones.some(z=>!z.open)||E.zones.length!==8) bad.push('a deck is still shut');
if(C8.stations.map(s=>s.id).join()!=='eagle,shield,rescue,helper,quiz,mission') bad.push('conservation stations');
{ const ids=E.zones.flatMap(z=>E[z.id].stations.map(s=>s.id)).filter(x=>x!=='quiz'&&x!=='mission'), bd=E.zones.flatMap(z=>E[z.id].stations.map(s=>s.badge)); if(new Set(ids).size!==ids.length) bad.push('station id used twice'); if(new Set(bd).size!==bd.length) bad.push('badge used twice'); }
if(C8.eagle.times.join()!=='2,5,10'||C8.eagle.nests.map(n=>n[1]).join()!=='4,184,964'||964-4!==960||184/4!==46||10**3!==1000||2066-1987!==79||1987-1974!==13||(6+9+12)/3!==9) bad.push('conservation sums');
C8.eagle.times.forEach(N=>[1,2,3].forEach(k=>{ const a=N**k, w=k===1?[1,N+2]:k===2?[N*2===a?a+2:N*2,a+N*2]:[N*3,N*N]; if(w.includes(a)||w[0]===w[1]) bad.push('eagle choices '+N+' '+k); }));
[1,2,3].forEach(l=>{ const y=C8.shield.events.filter(e=>e.lv.includes(l)).map(e=>+e.y.match(/\d{4}/)[0]); if(y.length<4||y.some((v,i)=>i&&v<=y[i-1])) bad.push('shield order L'+l); });
{ const src=tpl.slice(tpl.indexOf('function riverBack'),tpl.indexOf('const riverSvg')), rb=new Function(src+';return riverBack')();
  C8.rescue.levels.forEach((V,i)=>{ const F=C8.rescue.fixes.filter(f=>f.lv.includes(i+1)), win=[]; for(let m=1;m<1<<F.length;m++){ const p=F.filter((_,k)=>m>>k&1); if(V.coins?p.reduce((n,f)=>n+f.cost,0)>V.coins:p.length!==V.pick) continue; const b=rb(p.map(f=>f.id)); if(V.want.every(a=>b[a])) win.push(p); else { const a=V.want.find(a=>!b[a]); if(!C8.rescue.no[b.why(a)]) bad.push('rescue reason '+b.why(a)); } }
    if(win.length!==1) bad.push('rescue L'+(i+1)+' has '+win.length+' answers'); }); }
C8.helper.cards.forEach(c=>{ if(!C8.helper.bins.some(b=>b.id===c.a)||!c.why) bad.push('helper '+c.t); }); if(new Set(C8.helper.cards.map(c=>c.t)).size!==C8.helper.cards.length) bad.push('helper twice');
[C8.eagle,C8.shield,C8.rescue].forEach(x=>{ if(x.tasks.length!==3||x.done.length!==3) bad.push('conservation tasks/done'); x.tasks.flat().forEach(q=>{ if(q.w.includes(q.a)||q.w.length!==2||!q.why) bad.push('conservation task '+q.q); }); });
C8.quiz.forEach((lv,i)=>{ if(lv.length!==8) bad.push('conservation quiz len '+i); lv.forEach(q=>{ if(q.w.includes(q.a)||new Set(q.w).size!==q.w.length||!q.why) bad.push('conservation quiz '+q.q); }); });
C8.mission.steps.forEach((s,i)=>{ if(!/with a grown-up\. Stay where they can see you/.test(s[0])) bad.push('conservation mission safety L'+(i+1)); });

if(Z.mission.steps.length!==3) bad.push('mission levels');
console.log(JSON.stringify(bad));
''', os.path.join(HERE, 'content.js'), os.path.join(ROOT, 'earthkids.js'), os.path.join(HERE, 'app.tpl.html')], capture_output=True, text=True)
assert chk.returncode == 0, chk.stderr
bad = json.loads(chk.stdout); assert not bad, bad

for f in set(re.findall(r'art/[a-z0-9-]+\.(?:jpg|webp)', out)) | {f'art/clock-{i}.jpg' for i in range(1, 8)} | {f'art/obj-{o}.webp' for o in 'eagle nest fish seedling ozone recycle compost trash bottle box faucet tank brush well turbine solar dam plant tower plug coal barn bee land sprout bulb clipboard tree-open tree-buds tree-fallen tree-apples air leaf you rabbit fossil engine ocean'.split()} | {f'art/zoom-{o}.webp' for o in 'open closed gone microbes'.split()} | {'art/energy.jpg', 'art/tapwater.jpg', 'art/landfill.jpg', 'art/river.jpg', 'art/river-fly.webp', 'art/river-heron.webp', 'art/river-eggs.webp', 'art/soil-core.jpg', 'art/soil-core-4.jpg', 'art/spoon-10.jpg', 'art/spoon-100.jpg', 'art/spoon-1000.jpg'}: assert os.path.exists(os.path.join(APP, f)), f
open(os.path.join(APP, 'index.html'), 'w', encoding='utf-8').write(out)
print('ok', len(out) // 1024, 'KB')
