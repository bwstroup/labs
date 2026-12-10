/* Sound Atlas app code. Content lives in content/*.json and modules/<id>/; this file only draws it.
   Saves: store.js. Version stamp: window.APP_VERSION, set in index.html by tools/sync_versions.py. */

/* ================= content (filled from content/*.json at start) ================= */
let U13,LANGS,L,ORDER,FAMILIES,MATRIX,SOUNDS,DRILLS,UNITS,STRATS,SENTS,THINK,HANZI,TRACE,SECTIONS,CREDITS;
const CORE_PAGES=["atlas","sounds","units","scripts"];

/* ================= modules =================
   A module is a self-contained add-on with its own tab and data, listed in content/app.json "modules".
   It calls SA.register({id, tab:{glyph,label}, sections:[[anchor,label]], content, page(data,api), wire(data,api),
   atlas:{card, matrix}}). Remove its name from app.json and the app runs without it. */
const MODULES=[];
window.SA={register(m){MODULES.push(m)}};

/* ================= helpers ================= */
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const IC={
 say:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5v14l12-7z"/></svg>',
 mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
 pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l4-1 11-11-3-3L5 16z"/></svg>'
};
const glossFmt=g=>esc(g).replace(/\b[A-Z][A-Z0-9]*\b/g,m=>`<span class="sc">${m.toLowerCase()}</span>`);
const tag=id=>`<span class="lt${L[id].ctl?" ctl":""}" title="${esc(L[id].name)}">${id.toUpperCase()}</span>`;
const store=window.SAStore;
let toastT;
function toast(msg){let t=$("#toast");if(!t){t=document.createElement("div");t.id="toast";t.className="toast";t.setAttribute("role","status");document.body.appendChild(t)}t.textContent=msg;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,5000)}

/* ================= audio ================= */
const hasTTS="speechSynthesis" in window;
const VOICE_NAMES={zh:"Chinese",hi:"Hindi",ar:"Arabic",fr:"French",cs:"Czech",fi:"Finnish",en:"English"};
function voicesFor(id){
  if(!hasTTS)return[];
  try{
    const vs=speechSynthesis.getVoices();
    let m=vs.filter(v=>v.lang&&v.lang.toLowerCase().replace("_","-").startsWith(id));
    if(id==="zh")m=m.filter(v=>!/hk|yue/i.test(v.lang));
    if(id==="en"){const us=m.filter(v=>/en-(us|gb)/i.test(v.lang.replace("_","-")));if(us.length)m=us}
    // avoid novelty voices on Apple devices
    m=m.filter(v=>!/Bells|Bubbles|Boing|Cellos|Wobble|Whisper|Zarvox|Trinoids|Organ|Bahh|Albert|Hysterical|Jester|Superstar|Bad News|Good News|Deranged|Pipe|Junior|Ralph|Fred|Kathy|Grandma|Grandpa|Rocko|Shelley|Flo|Eddy|Reed|Sandy/i.test(v.name));
    return m;
  }catch(e){return[]}
}
if(hasTTS){try{speechSynthesis.getVoices();speechSynthesis.addEventListener("voiceschanged",()=>{})}catch(e){}}
function audioSessionPlayback(){try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}}
const LANGTAG={zh:"zh-CN",hi:"hi-IN",ar:"ar-SA",fr:"fr-FR",cs:"cs-CZ",fi:"fi-FI",en:"en-US"};
function speak(text,id,vi){
  if(!text)return;
  if(id==="zu"){toast("There is no phone voice for Zulu. Open the sound's card for links to recordings.");return}
  if(!hasTTS){toast("Audio isn't available in this browser.");return}
  audioSessionPlayback();
  try{
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);u.lang=LANGTAG[id]||id;u.rate=.8;
    const vs=voicesFor(id);
    if(vs.length)u.voice=vs[(vi||0)%vs.length];
    else if(speechSynthesis.getVoices().length){toast(`No ${VOICE_NAMES[id]} voice found. On iPhone, add one in Settings › Accessibility › Spoken Content › Voices › ${VOICE_NAMES[id]}.`)}
    speechSynthesis.speak(u);
  }catch(e){toast("Audio couldn't play here.")}
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-say]");if(b){e.stopPropagation();speak(b.dataset.say,b.dataset.l)}});

/* ================= pages ================= */
function buildSections(){SECTIONS={atlas:[["a-langs","Your eight"],["a-fams","Families"],["a-matrix","Side by side"],["a-spectrum","Word building"]],
 sounds:[["s-train","Ear trainer"],...ORDER.map(id=>["s-"+id,L[id].name])],
 units:unitSections(),
 scripts:[["c-hanzi","Hanzi"],["c-deva","Devanagari"],["c-arabic","Arabic"],["c-latin","Latin accents"]]};
 MODULES.forEach(m=>SECTIONS[m.id]=m.sections);}

function atlasPage(){
  return `<h2 id="a-langs">Your eight</h2>
  <p class="lede">Seven study languages from six families, plus English as the control.</p>
  <div class="langs">${ORDER.map(id=>{const l=L[id];return `<div class="lcard${l.ctl?" ctl":""}"><div class="nat" lang="${id}">${esc(l.nat)}</div><b>${esc(l.name)} ${tag(id)}</b><span class="fam">${esc(l.fam)}</span><span class="why">${esc(l.why)}</span></div>`}).join("")}</div>
  ${MODULES.filter(m=>m.atlas).map(m=>{const c=m.atlas.card;return `<button class="lcard mod" data-go="${m.id}"><div class="nat">${esc(c.nat)}</div><b>${esc(c.name)} <span class="lt mod">${esc(c.tag)}</span></b><span class="fam">${esc(c.fam)}</span><span class="why">${esc(c.why)}</span></button>`}).join("")}

  <h2 id="a-fams">The big families</h2>
  <p class="lede">About 7,000 living languages fall into roughly 142 families, plus isolates with no known relatives. Ethnologue counts the six largest as holding two-thirds of all languages and five-sixths of the world's people.</p>
  <div class="fams">${FAMILIES.map(f=>`<div class="fam-row"><div class="fh"><b>${esc(f.n)}</b>${f.big?'<span class="big">Top six</span>':""}${f.ours.length?`<span class="ours">${f.ours.map(tag).join("")}</span>`:""}</div><p>${esc(f.p)}</p><p><i style="font-style:normal">Includes ${esc(f.ex)}.</i></p></div>`).join("")}</div>

  <h2 id="a-matrix">Side by side</h2>
  <p class="lede">The same features across all eight. Scroll sideways; English is the shaded control column.</p>
  <div class="matrix-wrap"><table class="matrix"><thead><tr><th>Feature</th>${ORDER.map(id=>`<th>${esc(L[id].name)}</th>`).join("")}${MODULES.filter(m=>m.atlas).map(m=>`<th class="mod">${esc(m.atlas.card.name)}</th>`).join("")}</tr></thead>
  <tbody>${MATRIX.map(([f,row])=>`<tr><th>${esc(f)}</th>${ORDER.map(id=>`<td class="${id==="en"?"ctl":""}${f==="Signature sound"?" ipa":""}">${esc(row[id])}</td>`).join("")}${MODULES.filter(m=>m.atlas).map(m=>`<td class="mod">${esc(m.atlas.matrix[f]||"")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>

  <h2 id="a-spectrum">How words are built</h2>
  <p class="lede">A spectrum, not boxes. Isolating languages keep one meaning per word; agglutinative ones chain clear pieces; fusional ones pack several meanings into one ending.</p>
  <div class="spectrum">${spectrumSVG()}</div>
  <div class="tip"><b>Example:</b> Finnish <span class="scr">talo-i-ssa-mme</span> is house-PL-in-our, “in our houses”, four clean pieces. Czech <span class="scr">rybu</span> packs feminine, singular and object into one -u.</div>
  ${creditLine("atlas")}`;
}
function spectrumSVG(){
  const pts=[["zh",8],["en",22],["fr",62],["hi",58],["cs",70],["ar",86],["fi",38],["zu",34]];
  const W=340,y0=56;const x=p=>16+p/100*(W-32);
  const rows={zh:0,en:1,hi:1,fr:0,cs:1,ar:0,fi:0,zu:1};
  return `<svg viewBox="0 0 ${W} 120" role="img" aria-label="Spectrum from isolating to fusional with the eight languages placed along it">
   <line x1="16" y1="${y0}" x2="${W-16}" y2="${y0}" stroke="var(--line)" stroke-width="2"/>
   ${[["Isolating",0],["Agglutinative",36],["Fusional",68]].map(([t,p],i)=>`<text x="${x(p)}" y="${y0+40}" fill="var(--muted)" font-size="10.5" font-family="var(--f-body)" text-anchor="${i===0?"start":"middle"}">${t}</text>`).join("")}
   <text x="${W-16}" y="${y0+54}" fill="var(--muted)" font-size="9.5" font-family="var(--f-body)" text-anchor="end">Arabic adds root and pattern →</text>
   ${pts.map(([id,p])=>{const up=rows[id]===0;const cy=up?y0-22:y0+16;return `<line x1="${x(p)}" y1="${y0}" x2="${x(p)}" y2="${up?cy+6:cy-8}" stroke="${id==="en"?"var(--muted)":"var(--accent)"}" stroke-width="1"/><circle cx="${x(p)}" cy="${y0}" r="3.5" fill="${id==="en"?"var(--muted)":"var(--accent)"}"/><text x="${x(p)}" y="${cy}" fill="var(--ink)" font-size="11" font-weight="700" font-family="var(--f-body)" text-anchor="middle">${id.toUpperCase()}</text>`}).join("")}
  </svg>`;
}

/* ---------- sounds ---------- */
const TR={lang:store.get("tlang","zh"),set:0,cur:null,round:0,answered:false,tries:0,hits:0};
function soundsPage(){
  return `<h2 id="s-train">Ear trainer</h2>
  <p class="lede">Hear one word, pick which it was. Each round rotates through every voice your phone has for that language. Hearing many voices is what retrains the ear.</p>
  <div class="trainer">
    <div class="seg" id="tr-langs">${ORDER.filter(id=>DRILLS[id]).map(id=>`<button data-tl="${id}" aria-pressed="${id===TR.lang}">${esc(L[id].name)}</button>`).join("")}</div>
    <div class="seg" id="tr-sets"></div>
    <div class="choices" id="tr-choices"></div>
    <div class="trow"><button class="act primary" id="tr-play">${IC.play}Play</button><button class="act" id="tr-next">Next word</button></div>
    <p class="pstat" id="tr-res"></p>
    <p class="score" id="tr-score"></p>
  </div>
  <div class="tip"><b>Zulu</b> isn't in the trainer: phones have no Zulu voice. Its click cards link to real recordings.</div>
  ${ORDER.map(id=>`<h2 id="s-${id}">${esc(L[id].name)} ${tag(id)}</h2>
   <div class="sgrid">${SOUNDS[id].map((s,k)=>`<button class="scard" data-snd="${id}:${k}"><span class="i">${esc(s.big||s.i)}</span><span class="n q">${esc(s.n)}</span>${s.rec?'<span class="badge">Recording</span>':""}</button>`).join("")}</div>`).join("")}
  ${creditLine("sounds")}`;
}
function trSets(){
  $("#tr-sets").innerHTML=DRILLS[TR.lang].map((d,k)=>`<button data-ts="${k}" aria-pressed="${k===TR.set}">${esc(d.t)}</button>`).join("");
}
function trNew(){
  const items=DRILLS[TR.lang][TR.set].it;
  let n;do{n=Math.floor(Math.random()*items.length)}while(items.length>1&&TR.cur!=null&&n===TR.cur&&Math.random()<.6);
  TR.cur=n;TR.answered=false;
  $("#tr-choices").innerHTML=items.map((w,k)=>`<button class="choice" data-ch="${k}"><span class="w" lang="${TR.lang}">${esc(w[0])}</span><span class="r">${esc(w[1])}</span><span class="g q">${esc(w[2])}</span></button>`).join("");
  $("#tr-choices").style.gridTemplateColumns=items.length===3?"repeat(3,minmax(0,1fr))":"";
  $("#tr-res").textContent="Tap Play, then choose.";$("#tr-res").className="pstat";
}
function trPlay(){
  const items=DRILLS[TR.lang][TR.set].it;if(TR.cur==null)trNew();
  const vs=voicesFor(TR.lang);
  speak(items[TR.cur][0],TR.lang,TR.round);
  if(vs.length>1)$("#tr-res").textContent=`Voice ${TR.round%vs.length+1} of ${vs.length}: ${vs[TR.round%vs.length].name}`;
}
function trAnswer(k){
  if(TR.answered)return;TR.answered=true;TR.tries++;
  const items=DRILLS[TR.lang][TR.set].it;const ok=k===TR.cur;if(ok)TR.hits++;
  document.querySelectorAll("#tr-choices .choice").forEach((b,i)=>{if(i===TR.cur)b.classList.add("right");else if(i===k)b.classList.add("wrong");b.classList.add("shown")});
  $("#tr-res").textContent=ok?"Right.":`It was ${items[TR.cur][0]} (${items[TR.cur][1]}). Tap any word to hear it.`;
  $("#tr-res").className="pstat "+(ok?"ok":"bad");
  $("#tr-score").textContent=`${TR.hits} of ${TR.tries} right this session`;
  const log=store.get("drills",{});const key=TR.lang+":"+DRILLS[TR.lang][TR.set].t;log[key]=log[key]||[0,0];log[key][0]+=ok?1:0;log[key][1]++;store.set("drills",log);
  TR.round++;
}
function wireSounds(){
  trSets();trNew();
  $("#tr-langs").onclick=e=>{const b=e.target.closest("[data-tl]");if(!b)return;TR.lang=b.dataset.tl;TR.set=0;TR.cur=null;store.set("tlang",TR.lang);
    document.querySelectorAll("#tr-langs button").forEach(x=>x.setAttribute("aria-pressed",x===b));trSets();trNew()};
  $("#tr-sets").onclick=e=>{const b=e.target.closest("[data-ts]");if(!b)return;TR.set=+b.dataset.ts;TR.cur=null;trSets();trNew()};
  $("#tr-play").onclick=trPlay;
  $("#tr-next").onclick=()=>{trNew();trPlay()};
  $("#tr-choices").onclick=e=>{const b=e.target.closest("[data-ch]");if(!b)return;const k=+b.dataset.ch;
    if(!TR.answered)trAnswer(k);else speak(DRILLS[TR.lang][TR.set].it[k][0],TR.lang,TR.round)};
  document.querySelectorAll("[data-snd]").forEach(b=>b.onclick=()=>{const [id,k]=b.dataset.snd.split(":");openSound(id,+k)});
}
function openSound(id,k){
  const s=SOUNDS[id][k];
  openSheet(`<div class="big">${esc(s.big||s.i)}</div><p class="mean">${esc(s.n)}</p><p class="sub">${esc(L[id].name)}${s.big?` · <span class="ipa">${esc(s.i)}</span>`:""}</p>
   <p>${esc(s.what)}</p>
   <div class="exs">${s.ex.map(x=>`<div class="ex">${id!=="zu"?`<button class="say" data-say="${esc(x[0])}" data-l="${id}" aria-label="Play ${esc(x[0])}">${IC.say}</button>`:""}<span class="w" lang="${id}">${esc(x[0])}</span><span class="r">${esc(x[1])}</span><span class="g">${esc(x[2])}</span></div>`).join("")}</div>
   <p class="note">${s.rec?"Your phone has no voice for this. ":""}Recordings of this sound from several speakers: <a href="https://en.wikipedia.org/wiki/${esc(s.w)}" target="_blank" rel="noopener">Wikipedia: ${esc(s.w.replace(/_/g," "))}</a>.</p>`);
}

/* ---------- units ---------- */
const UNIT1_SECTIONS=[["u-1","Unit 1"],["u-strat","Four strategies"],["u-sents","The sentence"],["u-think","Language and thought"],["u-plan","All units"]];
const curUnit=()=>store.get("unit",1)===13&&U13?13:1;
function unitSections(){return curUnit()===13?U13_SECTIONS.concat([["u-plan","All units"]]):UNIT1_SECTIONS}
function unitPicker(){return `<div class="seg" id="u-pick" style="margin-top:14px">${[[1,"Unit 1 · Who did what to whom"],[13,"Unit 13 · Building a language"]].map(([n,t])=>`<button data-unit="${n}" aria-pressed="${curUnit()===n}">${esc(t)}</button>`).join("")}</div>`}
function unitsPage(){
  return unitPicker()+(curUnit()===13?u13Page(U13)+roadmap():unit1Page());
}
function roadmap(){
  return `<h2 id="u-plan">All units</h2>
  <p class="lede">One concept at a time, always across all eight. Later units open as we build them.</p>
  <div class="roadmap">${UNITS.map(([t,s],k)=>{const n=k+1,open=n===1||(n===13&&U13);return `<${open?'button':'div'} class="rm${open?" open":""}"${open?` data-unit="${n}"`:""}><span class="no">${n}</span><span><b>${esc(t)}</b><span>${esc(s)}</span></span><span class="st">${open?"Open":"Soon"}</span></${open?'button':'div'}>`}).join("")}</div>`;
}
function unit1Page(){
  return `<h2 id="u-1">Unit 1 · Who did what to whom</h2>
  <p class="lede">Every language needs a way to say who acted and who was acted on. One sentence, eight answers.</p>
  <h3 id="u-strat">Four strategies</h3>
  <div class="strategies">${STRATS.map(s=>`<div class="strat"><b>${esc(s.t)}</b><p>${esc(s.p)}</p>${s.l.map(tag).join(" ")}</div>`).join("")}</div>
  <h3 id="u-sents">The boy ate the fish</h3>
  <div class="sents">${SENTS.map((s,k)=>{const l=L[s.l];return `<article class="sent${l.ctl?" ctl":""}" data-sent="${k}">
    <div class="sent-h">${tag(s.l)}<b>${esc(l.name)}</b><button class="say" data-say="${esc(s.say)}" data-l="${s.l}" aria-label="Play sentence">${IC.say}</button></div>
    <div class="gloss" ${s.rtl?'dir="rtl"':""} lang="${s.l}">${s.g.map(([w,r,g])=>`<span class="gw"><span class="w">${esc(w)}</span>${r?`<span class="r">${esc(r)}</span>`:""}<span class="g q">${glossFmt(g)}</span></span>`).join("")}</div>
    ${s.lit?`<p class="lit q">${esc(s.lit)}</p>`:""}
    <p class="how">${esc(s.how)}</p>
    <div class="swap"><b>Swap test:</b> <span class="scr" lang="${s.l}" ${s.rtl?'dir="rtl"':""}>${esc(s.swap[0])}</span> ${esc(s.swap[1])}</div>
    ${s.l!=="zu"&&s.l!=="en"?`<div class="tools"><button class="act" data-speak="${k}">${IC.mic}Say it</button></div>`:""}
  </article>`}).join("")}</div>
  <p class="note" style="margin-top:8px">Gloss labels: DEF definite, PST past, PFV completed (perfective), ERG doer marker, OBL oblique, NOM subject case, ACC object case, F feminine, M masculine, CL noun class, SC subject agreement.</p>

  <h2 id="u-think">Language and thought</h2>
  <p class="lede">The old claim that language decides what you can think has been rejected. What holds up is subtler: grammar decides what you must keep track of.</p>
  <div class="think">${THINK.map(t=>`<div class="tcard"><b>${esc(t.t)}</b><p>${t.h}</p></div>`).join("")}</div>

  ${roadmap()}`;
}
const KB={zh:"Chinese, Simplified › Pinyin",hi:"Hindi › Devanagari",ar:"Arabic",fr:"French (France)",cs:"Czech",fi:"Finnish"};
function norm(s){return (s||"").normalize("NFC").toLowerCase().replace(/[ً-ْـ]/g,"").replace(/[أإآ]/g,"ا").replace(/[\s.,!?;:。，！？،؟।"'«»“”‘’\-]/g,"")}
function openSpeak(k){
  const s=SENTS[k];let tries=0,hits=0,tried=false,hit=false;
  openSheet(`<p class="sub" style="margin-top:4px">Speaking check · ${esc(L[s.l].name)}</p>
   <div class="bigs" lang="${s.l}" ${s.rtl?'dir="rtl"':""}>${esc(s.say)}</div>
   <p class="sub">The boy ate the fish.</p>
   <div class="speak">
    <div class="actions"><button class="act primary" id="sk-listen">${IC.say}Listen</button></div>
    <label for="sk-in" class="note" style="display:block">Tap the box, then the microphone on your ${esc(L[s.l].name)} keyboard, and say the sentence. Your phone's dictation is the listener: it checks clarity, not accent.</label>
    <input id="sk-in" type="text" lang="${s.l}" ${s.rtl?'dir="rtl"':""} autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Dictation appears here">
    <p class="pstat" id="sk-res"></p><p class="score" id="sk-score"></p>
    <details><summary>First time? Add the keyboard</summary><ol>
     <li>Settings › General › Keyboard › Keyboards › Add New Keyboard › ${esc(KB[s.l])}.</li>
     <li>In the same Keyboard screen, make sure Enable Dictation is on.</li>
     <li>Here, tap the globe key to switch to that keyboard, then tap its microphone.</li></ol></details>
   </div>`);
  $("#sk-listen").onclick=()=>speak(s.say,s.l);
  const inp=$("#sk-in");
  const check=final=>{const v=inp.value;if(!v.trim())return;const said=norm(v),t=norm(s.say);
    const ok=said===t||said.includes(t)||(said.length>=t.length*.85&&t.includes(said));
    if(ok){if(!tried){tries++;tried=true}if(!hit){hits++;hit=true}$("#sk-res").textContent=`Understood: your phone heard “${v.trim()}”.`;$("#sk-res").className="pstat ok"}
    else if(final){if(!tried){tries++;tried=true}$("#sk-res").textContent=`It heard “${v.trim()}”. Listen once more, then try a little slower.`;$("#sk-res").className="pstat bad"}
    $("#sk-score").textContent=tries?`${hits} of ${tries} understood`:"";
    if(final&&tried){const log=store.get("speak",{});log[s.l]=log[s.l]||[0,0];log[s.l][0]+=hit?1:0;log[s.l][1]++;store.set("speak",log)}};
  inp.addEventListener("input",()=>check(false));inp.addEventListener("change",()=>check(true));
}
function wireUnits(){
  document.querySelectorAll("[data-speak]").forEach(b=>b.onclick=()=>openSpeak(+b.dataset.speak));
  document.querySelectorAll("#p-units [data-unit]").forEach(b=>b.onclick=()=>{store.set("unit",+b.dataset.unit);built.units=0;SECTIONS.units=unitSections();show("units")});
  if(curUnit()===13)u13Wire(U13);
}

/* ---------- scripts ---------- */
function scriptsPage(){
  const tcell=(lang,w,k)=>`<button class="cell" data-trace="${lang}:${k}"><span class="c" lang="${lang}">${esc(w[0])}</span><span class="r">${esc(w[1])}</span></button>`;
  return `<h2 id="c-hanzi">Hanzi 汉字</h2>
  <p class="lede">Simplified characters, the ones used in mainland China. Watch the stroke order, then write each stroke yourself. The first nine are graded stroke by stroke.</p>
  <div class="hgrid">${HANZI.map((h,k)=>`<button class="cell" data-hz="${k}"><span class="c" lang="zh">${esc(h.c)}</span><span class="r">${esc(h.r)}</span></button>`).join("")}</div>
  <div class="tip"><b>Compare:</b> Japanese writes fish as 魚, the traditional form. Simplified 鱼 keeps the same outline with a single stroke for the four dots at the bottom.</div>

  <h2 id="c-deva">Devanagari देवनागरी</h2>
  <p class="lede">An abugida: each consonant carries a built-in a, and other vowels attach as marks. ${esc(TRACE.hi.tip)}</p>
  <div class="hgrid">${TRACE.hi.it.map((w,k)=>tcell("hi",w,k)).join("")}</div>

  <h2 id="c-arabic">Arabic العربية</h2>
  <p class="lede">An abjad: letters are consonants, and short vowels are optional marks. Most letters join to their neighbors and change shape by position. ${esc(TRACE.ar.tip)}</p>
  <div class="hgrid">${TRACE.ar.it.map((w,k)=>tcell("ar",w,k)).join("")}</div>

  <h2 id="c-latin">Latin, with accents</h2>
  <p class="lede">Czech, French and Finnish use the same alphabet as English and add marks for sounds English spells with extra letters.</p>
  <div class="dia">
   <div class="drow"><div class="marks">č ř š ž ě · á ů</div><p><b>Czech.</b> The háček (little hook) turns c into č, the sound of ch. The čárka (á) marks a long vowel. This system is traditionally credited to the reformer Jan Hus in the early 1400s, and other alphabets later borrowed it.</p></div>
   <div class="drow"><div class="marks">é è ê ç</div><p><b>French.</b> Accents mostly record history. The circumflex in forêt (forest) marks a lost s, the one English kept in forest.</p></div>
   <div class="drow"><div class="marks">ä ö · aa kk</div><p><b>Finnish.</b> ä and ö are separate letters, not accented a and o. Doubled letters spell long sounds, so spelling matches speech almost perfectly.</p></div>
  </div>
  ${creditLine("scripts")}`;
}
function wireScripts(){
  document.querySelectorAll("[data-hz]").forEach(b=>b.onclick=()=>openHanzi(+b.dataset.hz));
  document.querySelectorAll("[data-trace]").forEach(b=>b.onclick=()=>{const [l,k]=b.dataset.trace.split(":");openTrace(l,TRACE[l].it[+k])});
}

/* stroke viewer + practice (graded) */
const NS="http://www.w3.org/2000/svg";
const reduceMotion=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
function resample(pts,N){
  const d=[0];for(let i=1;i<pts.length;i++)d.push(d[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));
  const L=d[d.length-1]||1,out=[];let j=0;
  for(let q=0;q<N;q++){const t=L*q/(N-1);while(j<d.length-2&&d[j+1]<t)j++;const seg=(d[j+1]-d[j])||1,f=Math.min(1,Math.max(0,(t-d[j])/seg));const a=pts[j],b=pts[j+1]||a;out.push({x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f})}
  return {pts:out,len:L};
}
function openHanzi(k){
  const h=HANZI[k];
  if(h.trace){openTrace("zh",[h.c,h.r,h.g]);return}
  openSheet(`<div class="bigs" lang="zh">${esc(h.c)}</div><p class="mean">${esc(h.g)}</p><p class="sub"><span class="ipa">${esc(h.r)}</span> · ${h.s.length} stroke${h.s.length>1?"s":""}</p>
   <div class="stage" id="stage"></div>
   <div class="actions"><button class="act" id="hz-anim">${IC.play}Show order</button><button class="act primary" id="hz-pen">${IC.pen}Write it</button><button class="act" data-say="${esc(h.c)}" data-l="zh">${IC.say}Hear</button></div>
   <p class="pstat" id="hz-st">Tap Show order, then Write it.</p>`);
  const st=$("#stage");
  st.innerHTML=`<svg viewBox="0 0 109 109"><g class="guide"><line x1="54.5" y1="2" x2="54.5" y2="107"/><line x1="2" y1="54.5" x2="107" y2="54.5"/></g><g class="layer ghost"></g><g class="layer hint"></g><g class="layer inkl"></g><g class="layer userl"><path d=""/></g><g class="nums"></g></svg>`;
  const svg=st.querySelector("svg"),G=c=>svg.querySelector("."+c);
  const mk=(cls,d)=>{const p=document.createElementNS(NS,"path");p.setAttribute("d",d);G(cls).appendChild(p);return p};
  const ghosts=h.s.map(d=>mk("ghost",d));
  const setSt=(t,c)=>{const e=$("#hz-st");e.textContent=t;e.className="pstat"+(c?" "+c:"")};
  const numbers=()=>{G("nums").innerHTML="";h.s.forEach((d,i)=>{const p=ghosts[i].getPointAtLength(0);const t=document.createElementNS(NS,"text");t.setAttribute("x",p.x-7);t.setAttribute("y",p.y-3);t.textContent=i+1;G("nums").appendChild(t)})};
  let mode="idle",i=0,miss=0,total=0,pts=[],drawing=false,animRun=0;
  const clearL=c=>G(c).innerHTML="";
  async function anim(){
    const run=++animRun;mode="anim";clearL("inkl");clearL("hint");G("userl").firstChild.setAttribute("d","");st.classList.remove("drawing");numbers();setSt("Watch the order.");
    for(const d of h.s){if(run!==animRun)return;const p=mk("inkl",d),len=p.getTotalLength();
      if(reduceMotion()){continue}
      p.style.strokeDasharray=len;p.style.strokeDashoffset=len;p.getBoundingClientRect();p.style.transition="stroke-dashoffset .55s ease";p.style.strokeDashoffset=0;
      await new Promise(r=>setTimeout(r,650))}
    if(run===animRun){mode="idle";setSt("Now tap Write it.")}
  }
  function startPractice(){animRun++;mode="practice";i=0;miss=0;total=0;clearL("inkl");clearL("hint");G("nums").innerHTML="";st.classList.add("drawing");setSt(`Draw stroke 1 of ${h.s.length}`)}
  const toLocal=e=>{const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const m=svg.getScreenCTM();return m?pt.matrixTransform(m.inverse()):{x:0,y:0}};
  const userPath=G("userl").firstChild;
  svg.addEventListener("pointerdown",e=>{if(mode!=="practice")return;e.preventDefault();drawing=true;pts=[toLocal(e)];try{svg.setPointerCapture(e.pointerId)}catch(_){}});
  svg.addEventListener("pointermove",e=>{if(!drawing)return;e.preventDefault();pts.push(toLocal(e));userPath.setAttribute("d","M"+pts.map(p=>p.x.toFixed(1)+" "+p.y.toFixed(1)).join(" L"))});
  const end=()=>{if(!drawing)return;drawing=false;grade()};
  svg.addEventListener("pointerup",end);svg.addEventListener("pointercancel",end);
  function grade(){
    if(pts.length<2){userPath.setAttribute("d","");return}
    const el=ghosts[i],Lg=el.getTotalLength(),e=[];for(let q=0;q<14;q++){const p=el.getPointAtLength(Lg*q/13);e.push({x:p.x,y:p.y})}
    const u=resample(pts,14);let avg=0;for(let q=0;q<14;q++)avg+=Math.hypot(u.pts[q].x-e[q].x,u.pts[q].y-e[q].y);avg/=14;
    const sd=Math.hypot(u.pts[0].x-e[0].x,u.pts[0].y-e[0].y),tol=Math.max(13,Math.min(18,Lg*.25));
    userPath.setAttribute("d","");
    if(avg<=tol&&sd<=tol*1.7){mk("inkl",h.s[i]);clearL("hint");i++;miss=0;
      if(i>=h.s.length){setSt(total?`Done, with ${total} ${total===1?"redo":"redos"}. Try once more for a clean run.`:"Perfect. Every stroke in order.","ok");numbers();mode="done";st.classList.remove("drawing");
        const log=store.get("hanzi",{});log[h.c]=(log[h.c]||0)+(total?0:1);store.set("hanzi",log)}
      else setSt(`Good. Draw stroke ${i+1} of ${h.s.length}`,"ok")}
    else{miss++;total++;if(miss>=2){clearL("hint");mk("hint",h.s[i]);setSt(`Follow the highlighted stroke ${i+1}, from its start.`,"bad")}else setSt(`Not quite. Try stroke ${i+1} again${sd>tol*1.7?", starting from its beginning":""}.`,"bad")}
  }
  $("#hz-anim").onclick=anim;$("#hz-pen").onclick=startPractice;
  anim();
}
function openTrace(lang,w){
  const rtl=lang==="ar";const long=[...w[0]].length>2;
  openSheet(`<div class="bigs" lang="${lang}" ${rtl?'dir="rtl"':""}>${esc(w[0])}</div><p class="mean">${esc(w[2])}</p><p class="sub"><span class="ipa">${esc(w[1])}</span></p>
   <div class="stage" id="stage" style="${long?"aspect-ratio:2/1;width:100%":""}"></div>
   <div class="actions"><button class="act" id="tr-clear">Clear</button><button class="act" data-say="${esc(w[0])}" data-l="${lang}">${IC.say}Hear</button></div>
   <p class="note" style="text-align:center">${esc((TRACE[lang]||{tip:"Trace over the outline. 鱼 has 8 strokes: the top (2), the box with its cross (5), then the long bottom line (1)."}).tip)}</p>`);
  const st=$("#stage"),W=long?218:109,H=109,fs=long?(lang==="ar"?62:46):74;
  st.classList.add("drawing");
  st.innerHTML=`<svg viewBox="0 0 ${W} ${H}"><g class="trace"><text x="${W/2}" y="${H/2}" font-size="${fs}" text-anchor="middle" dominant-baseline="central" ${rtl?'direction="rtl"':""}>${esc(w[0])}</text><g class="ink"></g></g></svg>`;
  const svg=st.querySelector("svg"),ink=svg.querySelector(".ink");let cur=null,pts=[];
  const toLocal=e=>{const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const m=svg.getScreenCTM();return m?pt.matrixTransform(m.inverse()):{x:0,y:0}};
  svg.addEventListener("pointerdown",e=>{e.preventDefault();pts=[toLocal(e)];cur=document.createElementNS(NS,"path");ink.appendChild(cur);try{svg.setPointerCapture(e.pointerId)}catch(_){}});
  svg.addEventListener("pointermove",e=>{if(!cur)return;e.preventDefault();pts.push(toLocal(e));cur.setAttribute("d","M"+pts.map(p=>p.x.toFixed(1)+" "+p.y.toFixed(1)).join(" L"))});
  const end=()=>{cur=null};svg.addEventListener("pointerup",end);svg.addEventListener("pointercancel",end);
  $("#tr-clear").onclick=()=>ink.innerHTML="";
}

/* ================= shell ================= */
function openSheet(html){
  const sh=$("#sheet");sh.innerHTML=`<div class="grab"></div>${html}<button class="close" id="sclose">Close</button>`;
  sh.hidden=false;$("#scrim").hidden=false;sh.scrollTop=0;$("#sclose").onclick=closeSheet;
}
function closeSheet(){try{speechSynthesis.cancel()}catch(e){}$("#sheet").hidden=true;$("#scrim").hidden=true;$("#sheet").innerHTML=""}
$("#scrim").onclick=closeSheet;
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("#sheet").hidden)closeSheet()});

function creditLine(page){return CREDITS.filter(c=>c.page===page).map(c=>`<p class="credit">${esc(c.text)}</p>`).join("")}

/* About and grown-ups: version, credits, reset */
function openAbout(){
  const v=window.APP_VERSION||{};
  openSheet(`<p class="mean" style="margin-top:6px">Sound Atlas</p><p class="sub">Version ${esc(v.version||"?")} · ${esc(v.date||"?")}</p>
   <p>Seven languages compared one idea at a time, with English as the control${MODULES.length?`, plus ${MODULES.map(m=>esc(m.tab.label)).join(", ")}`:""}.</p>
   <h3>Credits</h3>${CREDITS.map(c=>`<p class="note">${esc(c.text)}${c.url?` <a href="${esc(c.url)}" target="_blank" rel="noopener">Source</a>`:""}</p>`).join("")}
   <h3>Grown-ups</h3><p class="note">Saved here: ${esc(store.summary().join(", ")||"nothing yet")}.</p>
   <div class="actions"><button class="act" id="reset1">Reset saved progress</button></div><p class="pstat" id="reset-st"></p>`);
  $("#reset1").onclick=e=>{const b=e.currentTarget;if(b.dataset.armed){store.reset();$("#reset-st").textContent="Saved progress cleared.";b.disabled=true}
    else{b.dataset.armed=1;b.textContent="Tap again to clear scores and settings"}};
}

const built={};
function show(p){
  document.querySelectorAll(".page").forEach(s=>s.hidden=s.id!=="p-"+p);
  document.querySelectorAll("nav.tabs button").forEach(b=>b.setAttribute("aria-selected",b.dataset.p===p));
  if(!built[p]){const el=$("#p-"+p);
    const m=MODULES.find(x=>x.id===p);
    el.innerHTML=m?m.page(m.data,API):p==="atlas"?atlasPage():p==="sounds"?soundsPage():p==="units"?unitsPage():scriptsPage();
    if(m&&m.wire)m.wire(m.data,API);if(p==="atlas")wireAtlas();if(p==="sounds")wireSounds();if(p==="units")wireUnits();if(p==="scripts")wireScripts();built[p]=1}
  $("#chips").innerHTML=SECTIONS[p].map(([id,t])=>`<a href="#${id}">${esc(t)}</a>`).join("");
  store.set("page",p);window.scrollTo(0,0);
}
function wireAtlas(){document.querySelectorAll("#p-atlas [data-go]").forEach(b=>b.onclick=()=>show(b.dataset.go))}
/* what a module may use from the app */
const API={$,esc,store,speak,toast,openSheet,closeSheet,show,IC,tag};

document.querySelector("nav.tabs").onclick=e=>{const b=e.target.closest("button");if(b)show(b.dataset.p)};
$("#chips").onclick=e=>{const a=e.target.closest("a");if(!a)return;e.preventDefault();const t=document.getElementById(a.getAttribute("href").slice(1));if(t)t.scrollIntoView({behavior:reduceMotion()?"auto":"smooth"})};
$("#quiz").onclick=e=>{const on=document.body.classList.toggle("quiz");e.currentTarget.setAttribute("aria-pressed",on);document.querySelectorAll(".shown").forEach(x=>x.classList.remove("shown"))};
$("#about").onclick=openAbout;
document.addEventListener("click",e=>{if(!document.body.classList.contains("quiz"))return;const q=e.target.closest(".q");if(q){q.classList.add("shown")}});

/* ================= start ================= */
const getJSON=u=>fetch(u,{cache:"no-cache"}).then(r=>{if(!r.ok)throw new Error(u+" "+r.status);return r.json()});
const loadScript=src=>new Promise((ok,bad)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>bad(new Error(src));document.head.appendChild(s)});
async function boot(){
  const [app,snd,u1,scr,cred,u13]=await Promise.all(["content/app.json","content/sounds.json","content/unit-1.json","content/scripts.json","credits.json","content/unit-13.json"].map(getJSON));
  LANGS=app.languages;L=Object.fromEntries(LANGS.map(l=>[l.id,l]));ORDER=app.order;
  FAMILIES=app.families.map(f=>({n:f.name,big:f.top6,ex:f.examples,p:f.about,ours:f.ours}));
  MATRIX=app.matrix.map(r=>[r.feature,r.values]);
  SOUNDS=snd.sounds;DRILLS=snd.drills;
  UNITS=u1.units.map(u=>[u.title,u.about]);STRATS=u1.strategies;SENTS=u1.sentences;THINK=u1.think;
  HANZI=scr.hanzi;TRACE=scr.trace;CREDITS=cred.credits;U13=u13;
  for(const id of app.modules||[]){
    try{await loadScript(`modules/${id}/module.js`);const m=MODULES.find(x=>x.id===id);if(m&&m.content)m.data=await getJSON(`modules/${id}/${m.content}`)}
    catch(e){console.warn("Module not loaded:",id,e);const k=MODULES.findIndex(x=>x.id===id);if(k>=0)MODULES.splice(k,1)}
  }
  MODULES.forEach(m=>{if(m.data&&m.data.credits)CREDITS=CREDITS.concat(m.data.credits)});
  buildSections();
  const tabs=document.querySelector("nav.tabs");
  MODULES.forEach(m=>{tabs.insertAdjacentHTML("beforeend",`<button role="tab" data-p="${m.id}" aria-selected="false"><span class="t">${esc(m.tab.glyph)}</span><span class="s">${esc(m.tab.label)}</span></button>`);
    document.querySelector("main").insertAdjacentHTML("beforeend",`<section class="page" id="p-${m.id}" hidden></section>`)});
  tabs.style.gridTemplateColumns=`repeat(${CORE_PAGES.length+MODULES.length},1fr)`;
  const pages=CORE_PAGES.concat(MODULES.map(m=>m.id));
  const h=(location.hash||"").slice(1),s=store.get("page","atlas");
  show(pages.includes(h)?h:pages.includes(s)?s:"atlas");
}
boot().catch(e=>{console.error(e);$("#p-atlas").hidden=false;$("#p-atlas").innerHTML=`<h2>Sound Atlas could not load</h2><p class="lede">Part of its content did not arrive (${esc(e.message)}). Check the connection and reload.</p>`});
