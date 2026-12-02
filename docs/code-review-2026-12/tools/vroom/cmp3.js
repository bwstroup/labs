const fs=require('fs');const vg=fs.readFileSync('/home/user/word-lab/vroom-garage/index.html','utf8').split('\n');
const t=fs.readFileSync('/home/user/word-lab/dino-world/index.html','utf8');
const secs=[['engine',494,677],['VM helpers',679,766],['builders',767,1535],['catalog',1536,1611],['app',1612,2342]];
for(const [n,a,b] of secs){const L=vg.slice(a-1,b).filter(l=>l.trim().length>30);let bytes=0,hb=0;for(const l of L){bytes+=l.length;if(t.includes(l.trim()))hb+=l.length}console.log(n.padEnd(12),'lines',L.length,'verbatim in dino-world bytes',hb,'/',bytes)}
