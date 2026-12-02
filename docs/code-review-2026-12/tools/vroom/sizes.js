const fs=require('fs');const L=fs.readFileSync('/home/user/word-lab/vroom-garage/index.html','utf8').split('\n');
const by=(a,b)=>L.slice(a-1,b).join('\n').length;
const sec=[['head+css',1,379],['html',380,492],['engine E',494,677],['VM preamble/mats/tex/helpers',679,766],['vehicle builders B',767,1535],['catalog+build',1536,1611],['app UI misc',1612,1799],['showroom',1800,1843],['match/park/count/order/puzzle',1844,1953],['rescue/call',1954,2169],['fire',2170,2237],['letters',2238,2342]];
let tot=0;for(const [n,a,b] of sec){const s=by(a,b);tot+=s;console.log(n.padEnd(32),a+'-'+b,String(s).padStart(7))}console.log('total',tot);
// per builder
const txt=L.slice(766,1535).join('\n');
const re=/^B\.(\w+)\s*=/gm;let m,idx=[];while((m=re.exec(txt)))idx.push([m[1],m.index]);
const rows=idx.map(([n,i],k)=>[n,(k+1<idx.length?idx[k+1][1]:txt.length)-i]);
const helperBytes=txt.length-rows.reduce((a,r)=>a+r[1],0);
rows.sort((a,b)=>b[1]-a[1]);console.log('builders',rows.length,'sum',rows.reduce((a,r)=>a+r[1],0),'non-B in section (approx, includes helpers following builders)',helperBytes);
console.log(rows.map(r=>r.join(':')).join('  '));
// count numeric literals in builders
const nums=(txt.match(/-?\d*\.\d+|\b\d+\b/g)||[]).length;console.log('numeric literals in builders section',nums);
// helper call counts
for(const f of ['box(','P(','loft(','wheel(','rod(','cyl(','cylZ(','cylX(','sides(','decal(','roofDecal(','lightbar(','sphere(','lathe(','arch(','paint(','M(','tex.','tracks(','convCab(','sedan(','wing(','spray(','anchor(','.update='])console.log(f.padEnd(10),txt.split(f).length-1);
