/* Dust Log (inside the Stardust tab): six specks, a guess for each, and something at home to find. Words are in dust-log-data.js.
   Saved in S.sci.stars.log: found {speck: 1}, guess {speck: place}, done, and seen (the day he last answered), so that after a
   few days the log opens with one question about a speck he has already found. Nothing here moves. */
function dlState(){const s=sciState('stars');if(!s.log||typeof s.log!=='object')s.log={};const L=s.log;L.found=L.found||{};L.guess=L.guess||{};return L;}
const dlDay=()=>{const d=new Date();return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);};
const dlFrom=k=>DUST_LOG.from.find(f=>f[0]===k)[1];
function startDustLog(body){
  const D=DUST_LOG,L=dlState(),have=()=>D.specks.filter(s=>L.found[s.id]);let open=null;
  const orb=(s,big)=>el('span',{class:'dl-orb'+(big?' big':''),style:`background:${s.color}`,'aria-hidden':'true'},s.sign),facts=(...a)=>el('div',{class:'factbox','aria-live':'polite'},a.map(x=>typeof x==='string'?el('p',{},x):x));
  const keep=()=>{L.seen=dlDay();save();};
  const places=(pick)=>el('div',{class:'bb-choices'},D.from.map(([k,t])=>el('button',{class:'btn alt',type:'button',onclick:()=>{SFX.tap();pick(k);}},t)));
  function draw(){
    body.textContent='';const n=have().length,ending=n===6&&!L.done,panel=el('div',{class:'dl-panel'});
    body.append(el('div',{class:'prompt'},ending?D.lastAsk:D.title(n)),
      el('div',{class:'dl-cards'},D.specks.map(s=>{const got=L.found[s.id];
        return el('button',{class:'dl-card'+(got?' got':''),type:'button','aria-pressed':String(!ending&&open===s.id),onclick:()=>{SFX.tap();if(ending)return last(s);open=s.id;draw();}},orb(s),el('b',{},s.name),ending?null:el('span',{},got?D.foundTag:'?'));})),panel);
    const s=D.specks.find(q=>q.id===open);
    if(ending)return;
    if(!s){panel.append(L.done?facts(D.lastWhy,D.tell):el('p',{class:'sd-about'},D.pick));return;}
    if(!L.guess[s.id]){panel.append(el('div',{class:'dl-ask'},orb(s,true),el('div',{class:'prompt'},D.ask(s.name))),places(k=>{L.guess[s.id]=k;keep();say('hero',D.go);draw();}));return say('hero',D.askHost);}
    panel.append(facts(D.guess(dlFrom(L.guess[s.id])),el('p',{},el('b',{},dlFrom(s.from)+'. '),s.story)),facts(el('p',{},el('b',{},D.home),s.find)));
    if(!L.found[s.id])panel.append(el('div',{},el('button',{class:'btn teal',type:'button',onclick:()=>{L.found[s.id]=1;keep();SFX.ok();if(have().length===6){open=null;say('hero',D.lastHost);}else say('cheer',D.cheer);draw();}},D.found)));
  }
  function last(s){if(s.from!=='bang'){SFX.no();return say('enc',D.lastNo(s.name));}
    L.done=1;keep();SFX.win();award(2);$('#starCount').textContent=S.stars;open=null;draw();say('cheer',D.lastCheer);}
  /* a few days later: one question first, a different speck each time */
  function recall(){const all=have(),s=all[(L.turn||0)%all.length],box=el('div',{class:'dl-panel'});say('hero',D.backHost);
    body.append(el('div',{class:'prompt'},D.back),el('div',{class:'dl-ask'},orb(s,true),el('div',{class:'prompt'},D.ask(s.name))),box);
    box.append(places(k=>{L.turn=(L.turn||0)+1;keep();const yes=k===s.from;if(yes)SFX.ok();say(yes?'cheer':'enc',yes?D.backYes:D.backNo);box.textContent='';
      box.append(facts(D.guess(dlFrom(k)),el('p',{},el('b',{},dlFrom(s.from)+'. '),s.story)),el('div',{},el('button',{class:'btn teal',type:'button',onclick:()=>{SFX.tap();say('hero',D.host);draw();}},D.on)));}));}
  if(have().length&&L.seen!=null&&dlDay()-L.seen>=D.days)return recall();
  say('hero',have().length===6&&!L.done?D.lastHost:D.host);draw();
}
