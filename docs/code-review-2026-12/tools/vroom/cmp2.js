const fs=require('fs');const vg=fs.readFileSync('/home/user/word-lab/vroom-garage/index.html','utf8').split('\n').slice(493,677);
const t=fs.readFileSync('/home/user/word-lab/dino-world/index.html','utf8');
vg.forEach((l,i)=>{if(l.trim().length>30&&!t.includes(l.trim()))console.log(494+i,l.slice(0,160))});
const dl=t.split('\n');const s=dl.findIndex(l=>l.includes('function Renderer('));console.log('dino Renderer at line',s+1);
