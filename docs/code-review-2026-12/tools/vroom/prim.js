const L=require('fs').readFileSync('/home/user/word-lab/vroom-garage/index.html','utf8').split('\n');
const E=eval(L.slice(494,677).join('\n').replace(/^const E=/,'').replace(/;\s*$/,''));
const t=g=>[g.p.length/3,g.i.length/3];
console.log('rbox m=3',t(E.rbox(1,1,1)),'rbox m=1',t(E.rbox(1,1,1,.04,1)),'cyl',t(E.cyl(.1,1)),'rod',t(E.rod([0,0,0],[1,0,0],.05)),'sphere',t(E.sphere(1,1,1)),'lathe40x14',t(E.lathe(Array.from({length:14},(_, k)=>[1,k]),40)));
const g=E.loft([[-2,.3,1,.9],[0,.3,1,.9],[2,.3,1,.9]]);console.log('loft 4m',t(g));
// knob count for grader wheel
const R=.62,W=.42,N=Math.round(2*Math.PI*R/(W*.34));console.log('grader knobs/wheel',2*N,'tris',2*N*t(E.rbox(1,1,1))[1],'x6 wheels',6*2*N*t(E.rbox(1,1,1))[1]);
