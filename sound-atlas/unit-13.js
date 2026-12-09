/* Unit 13 · Building a language. Content: content/unit-13.json (loaded by app.js as U13).
   Uses app.js helpers ($, esc, IC, speak, openSheet, toast, store) at call time, so this file loads before app.js. */

/* ---------- Morse sound: one tone, timed in dot units (80 ms = about 15 words a minute) ---------- */
const MORSE_UNIT = 0.08, MORSE_HZ = 600;
let morseCtx = null;
function morseStop() { if (morseCtx) { try { morseCtx.close(); } catch (e) {} morseCtx = null; } }
function morseOf(text, table) {
  return String(text || "").toUpperCase().split(/\s+/).filter(Boolean)
    .map(w => [...w].map(ch => table[ch]).filter(Boolean).join(" ")).filter(Boolean).join(" / ");
}
function morsePlay(code) {
  morseStop();
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) { toast("Sound isn't available in this browser."); return; }
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
  const ctx = morseCtx = new AC(), osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.frequency.value = MORSE_HZ; gain.gain.value = 0; osc.connect(gain).connect(ctx.destination);
  let t = ctx.currentTime + 0.1;
  const tone = units => { gain.gain.setTargetAtTime(0.25, t, 0.004); t += units * MORSE_UNIT; gain.gain.setTargetAtTime(0, t, 0.004); };
  for (const ch of code) {
    if (ch === ".") { tone(1); t += MORSE_UNIT; }
    else if (ch === "-") { tone(3); t += MORSE_UNIT; }
    else if (ch === " ") t += 2 * MORSE_UNIT;      /* letter gap: 3 units in all */
    else if (ch === "/") t += 2 * MORSE_UNIT;      /* word gap: with the spaces around it, 7 units */
  }
  osc.start(); osc.stop(t + 0.05);
  osc.onended = () => { if (morseCtx === ctx) morseStop(); };
}
const morseShow = code => code.replace(/\./g, "·").replace(/-/g, "–");

/* ---------- page ---------- */
const U13_SECTIONS = [["u13", "Unit 13"], ["u13-l0", "0 Atoms"], ["u13-primes", "65 primes"], ["u13-l1", "1 Alive"], ["u13-safety", "Safety codes"], ["u13-l2", "2 Safe"], ["u13-l3", "3 Belong"], ["u13-l4", "4 Do"], ["u13-l5", "5 Know"], ["u13-l6", "6 Meaning"]];

function u13Level(l) {
  return `<article class="lvl" id="u13-l${l.n}">
    <div class="lvl-h"><span class="lvl-n">${l.n}</span><span><b>${esc(l.name)}</b><span class="note">${esc(l.maslow)}</span></span></div>
    <p class="lvl-does">${esc(l.does)}</p>
    <div class="wordchips">${l.words.map(w => `<span>${esc(w)}</span>`).join("")}</div>
    ${l.facts.map(f => `<p class="lvl-fact">${esc(f)}</p>`).join("")}
    <p class="lvl-sh"><b>Our shorthand:</b> ${esc(l.shorthand)}</p>
  </article>`;
}

function u13Page(U) {
  const S = U.safety, lv = n => U.levels.find(l => l.n === n);
  const ladder = `<div class="ladder" aria-label="The seven levels, lowest first">${U.levels.slice().reverse().map(l => `<a class="rung${l.n === 4 ? " here" : ""}" href="#u13-l${l.n}" style="--w:${100 - l.n * 8}%"><b>${l.n}</b> ${esc(l.name)}</a>`).join("")}</div>`;
  return `<h2 id="u13">Unit 13 · ${esc(U.title)}</h2>
  <p class="lede">${esc(U.lede)}</p>
  ${ladder}
  <p class="note">Tap a level to jump to it. Level 4 is where our shorthand lives today.</p>

  ${u13Level(lv(0))}
  <h3 id="u13-primes">The 65 semantic primes</h3>
  <p class="lede">Meanings every language studied has its own word for. Tap one for what it means and why it made the list.</p>
  ${U.primes.groups.map(g => `<div class="pgroup"><p class="pgroup-h">${esc(g.group)}</p><div class="primes">${g.items.map(([p], k) => `<button class="prime" data-prime="${esc(g.group)}|${k}">${esc(p)}</button>`).join("")}</div></div>`).join("")}
  <p class="credit">${esc(U.primes.source)}</p>

  ${u13Level(lv(1))}
  <h3 id="u13-safety">Safety codes</h3>
  <p class="lede">${esc(S.lede)}</p>
  <p class="pgroup-h">Distress signals</p>
  <div class="codes">${S.distress.map(([k, v]) => `<div class="coderow"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join("")}</div>

  <p class="pgroup-h">Spelling alphabet: Alfa, Bravo, Charlie</p>
  <p class="note">${esc(S.spellingNote)}</p>
  <div class="decoder"><input id="u13-spell" type="text" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" placeholder="Type a name, e.g. Bryan" aria-label="Text to spell"></div>
  <p class="spellout" id="u13-spell-out" aria-live="polite"></p>
  <div class="actions"><button class="act" id="u13-spell-say">${IC.say}Say it</button></div>
  <div class="natogrid">${S.spelling.map(([c, w]) => `<button class="cell" data-say="${esc(w)}" data-l="en"><span class="c">${esc(c)}</span><span class="r">${esc(w)}</span></button>`).join("")}</div>

  <p class="pgroup-h">Morse code</p>
  <p class="note">${esc(S.morseNote)}</p>
  <div class="decoder"><input id="u13-morse" type="text" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" placeholder="SOS" aria-label="Text to send in Morse"></div>
  <p class="morseout" id="u13-morse-out" aria-live="polite"></p>
  <div class="actions"><button class="act primary" id="u13-morse-play">${IC.play}Play</button><button class="act" id="u13-morse-stop">Stop</button></div>
  <div class="natogrid">${S.spelling.map(([c]) => [c, S.morse[c]]).map(([c, m]) => `<button class="cell" data-morse="${esc(c)}"><span class="c">${esc(c)}</span><span class="r morse">${esc(morseShow(m))}</span></button>`).join("")}</div>

  <p class="pgroup-h">Radio procedure words</p>
  <div class="codes">${S.prowords.map(([k, v]) => `<div class="coderow"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join("")}</div>
  <p class="note">${esc(S.prowordsNote)}</p>

  ${[2, 3, 4, 5, 6].map(n => u13Level(lv(n))).join("")}
  <div class="tip"><b>Next:</b> each proposed shorthand family gets its own base shape in our alphabet, added one level at a time.</div>`;
}

function u13Wire(U) {
  const S = U.safety;
  document.querySelectorAll("[data-prime]").forEach(b => b.onclick = () => {
    const [g, k] = b.dataset.prime.split("|"), grp = U.primes.groups.find(x => x.group === g), [p, note] = grp.items[+k];
    openSheet(`<div class="bigs">${esc(p)}</div><p class="sub">${esc(grp.group)}</p><p>${esc(note)}</p>`);
  });
  const spell = $("#u13-spell"), sOut = $("#u13-spell-out"), map = Object.fromEntries(S.spelling);
  const spelled = () => [...spell.value.toUpperCase()].map(c => c === " " ? "·" : map[c]).filter(Boolean);
  spell.addEventListener("input", () => sOut.textContent = spelled().join(" "));
  $("#u13-spell-say").onclick = () => { const w = spelled().filter(x => x !== "·"); if (w.length) speak(w.join(", "), "en"); else toast("Type something to spell first."); };
  const mIn = $("#u13-morse"), mOut = $("#u13-morse-out");
  const code = () => morseOf(mIn.value || "SOS", S.morse);
  const showM = () => mOut.textContent = morseShow(code());
  mIn.addEventListener("input", showM); showM();
  $("#u13-morse-play").onclick = () => morsePlay(code());
  $("#u13-morse-stop").onclick = morseStop;
  document.querySelectorAll("[data-morse]").forEach(b => b.onclick = () => morsePlay(S.morse[b.dataset.morse]));
}

if (typeof module === "object" && module.exports) module.exports = { morseOf };
