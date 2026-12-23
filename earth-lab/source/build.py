"""Build Earth Lab: inlines the crew, content and the Skyship map into one page.
Run from earth-lab/app:  python3 build.py   ->  out/index.html
Adapted from Wild Lab's build.py (Nov 13). Batch 1: Cycles (Mei). Fact checks below run by script on every build.
  python3 build.py --map   only lift and check the ship map (writes out/map-check.html)"""
import re, os, json, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
rd = lambda p: open(p, encoding='utf-8').read()

# --- ship map: lifted from the settled look book, pins made tappable
lb = rd(os.path.join(ROOT, 'out', 'earth-lookbook.html'))
i = lb.find('<svg class="ship"'); j = lb.find('</svg>', i) + 6
assert i > 0, 'ship svg not found'
svg = lb[i:j].replace('role="img"', 'role="group"', 1)
def pin(m):
    return f'<g class="pin" data-n="{m.group(2)}" tabindex="0" role="button">{m.group(1)}{m.group(2)}</text>'
svg, n = re.subn(r'<g class="pin">(<circle[^>]*/><text class="num"[^>]*>)(\d)</text>', pin, svg)
assert n == 8, f'expected 8 numbered pins, got {n}'
svg, h = re.subn(r'<g class="pin home">', '<g class="pin home" data-n="0" tabindex="0" role="button" aria-label="Crew Quarters: your stars and badges">', svg)
assert h == 1, f'expected 1 home pin, got {h}'
nums = sorted(int(x) for x in re.findall(r'data-n="(\d)"', svg) if x != '0')
assert nums == list(range(1, 9)), nums
css_lines = [l for l in lb.splitlines() if l.startswith('.ship .')]
assert len(css_lines) > 20, len(css_lines)
pal = {}
for k in 'ab':  # A Sky Chart by day, B Night Orbit for dark mode / night episodes
    m = re.search(r'\.ship-wrap\[data-pal="%s"\]\{([^}]*)\}' % k, lb); pal[k] = m.group(1)
mapcss = '\n'.join(css_lines) + f'\n.mapbox{{{pal["a"]}}}\n' \
  f'@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]) .mapbox{{{pal["b"]}}}}}\n:root[data-theme="dark"] .mapbox{{{pal["b"]}}}'
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)

if '--map' in sys.argv or not os.path.exists(os.path.join(HERE, 'content.js')):
    page = f'<!doctype html><meta charset="utf-8"><style>{mapcss}\nbody{{margin:0}}.ship{{width:100%;height:auto}}</style><section class="mapbox">{svg}</section>'
    open(os.path.join(HERE, 'out', 'map-check.html'), 'w', encoding='utf-8').write(page)
    print('map ok: 8 pins + home,', len(css_lines), 'css lines, palettes a and b')
    if not os.path.exists(os.path.join(HERE, 'content.js')):
        print('content.js not written yet: page build waits for Cycles content')
    sys.exit(0)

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


if(Z.mission.steps.length!==3) bad.push('mission levels');
console.log(JSON.stringify(bad));
''', os.path.join(HERE, 'content.js'), os.path.join(ROOT, 'earthkids.js')], capture_output=True, text=True)
assert chk.returncode == 0, chk.stderr
bad = json.loads(chk.stdout); assert not bad, bad

open(os.path.join(HERE, 'out', 'index.html'), 'w', encoding='utf-8').write(out)
print('ok', len(out) // 1024, 'KB')
