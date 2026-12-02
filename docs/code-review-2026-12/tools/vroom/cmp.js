const fs=require('fs');const get=(f)=>fs.readFileSync(f,'utf8');
const vg=get('/home/user/word-lab/vroom-garage/index.html').split('\n').slice(493,677).join('\n');
for(const a of ['build-lab','dino-world','gizmo-lab']){const t=get(`/home/user/word-lab/${a}/index.html`);
 // count engine function lines from vroom found verbatim in other file
 const lines=vg.split('\n').filter(l=>l.trim().length>30);const hit=lines.filter(l=>t.includes(l.trim())).length;console.log(a,'vroom engine lines found verbatim:',hit,'/',lines.length)}
