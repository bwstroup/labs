/* Shorthand module for Sound Atlas (v0.1).
   Self-contained: its words live in shorthand.json, and Sound Atlas loads it only because
   content/app.json lists "shorthand" under modules. Remove it there and the app runs without it.
   parse() and english() are plain functions so tests/check.js can run them in Node. */
(function () {
  "use strict";

  /* ---------- the grammar ---------- */
  function entries(data) { return data.groups.flatMap(g => g.entries); }

  /* One step: command, then [number][!][.], then optional @target. Longest command wins. */
  function parseStep(step, data) {
    const s = step.trim();
    if (!s) return null;
    const byLen = entries(data).slice().sort((a, b) => b.code.length - a.code.length);
    for (const e of byLen) {
      if (!s.startsWith(e.code)) continue;
      const m = s.slice(e.code.length).match(/^(\d+)?(!)?(\.)?(?:\s*@\s*(.+))?$/);
      if (!m) continue;
      return { text: s, entry: e, n: m[1] ? +m[1] : null, urgent: !!m[2], rough: !!m[3], target: m[4] ? m[4].trim() : null };
    }
    return { text: s, entry: null };
  }
  function parse(line, data) {
    return String(line || "").split("/").map(x => parseStep(x, data)).filter(Boolean);
  }

  /* Turn one parsed step into plain English. */
  function english(step, data) {
    if (!step.entry) return null;
    const t = step.target ? (data.targets[step.target] || step.target) : step.entry.t;
    let out = step.entry.say
      .replace(/\{n:([^|}]*)\|([^}]*)\}/g, (_, one, many) => step.n == null ? one : step.n === 1 ? one : many.replace("#", step.n))
      .replace("{t}", t);
    if (step.urgent) out = "Right now: " + out.charAt(0).toLowerCase() + out.slice(1);
    if (step.rough) out += " (a rough draft is fine)";
    return out;
  }
  function translate(line, data) {
    const steps = parse(line, data);
    if (!steps.length) return "";
    return steps.map((s, i) => { const e = english(s, data); if (e == null) return null; return i ? "then " + e.charAt(0).toLowerCase() + e.slice(1) : e; })
      .map(x => x == null ? "(unknown step)" : x).join(", ");
  }

  if (typeof module === "object" && module.exports) { module.exports = { parse, english, translate, entries }; return; }

  /* ---------- the page ---------- */
  let quiz = null;
  function page(d, A) {
    const { esc } = A;
    const row = e => `<button class="row" data-sh="${esc(e.id)}"><span class="code">${esc(e.code)}</span><span>${esc(e.means)}</span></button>`;
    const chars = s => [...s].length;
    return `<h2 id="sh-what">Shorthand v${esc(d.version)}</h2>
    ${d.about.map(p => `<p class="lede">${esc(p)}</p>`).join("")}
    <div class="grammar"><p style="margin:0 0 6px"><span class="code"><span class="slot">command</span><span class="slot">3</span><span class="slot">!</span><span class="slot">.</span><span class="slot">@target</span></span> &nbsp;then <span class="code">/</span> for the next step</p>
     <ul style="margin:0;padding-left:20px">${d.rules.map(r => `<li>${esc(r)}</li>`).join("")}</ul></div>

    <div class="printable">
    <h2 id="sh-cheat">Cheat sheet</h2>
    <p class="lede">Tap a line to see it in use. Print this page for the one-page version.</p>
    <div class="cheat-grid">
     ${d.groups.map(g => `<div class="cheat"><h3>${esc(g.title)}</h3>${g.entries.map(row).join("")}</div>`).join("")}
     <div class="cheat"><h3>Endings and joins (in this order)</h3>${d.modifiers.map(m => `<div class="row" style="cursor:default"><span class="code">${esc(m.code)}</span><span>${esc(m.means)} · <span class="code">${esc(m.example)}</span></span></div>`).join("")}</div>
    </div>
    <p class="note">Short targets: ${Object.entries(d.targets).map(([k, v]) => `<span class="code">@${esc(k)}</span> ${esc(v)}`).join(" · ")}</p>
    </div>
    <div class="actions"><button class="act" id="sh-print">Print the cheat sheet</button></div>

    <h2 id="sh-decode">Decoder</h2>
    <p class="lede">Type a shorthand line to see how Claude will read it.</p>
    <div class="decoder"><input id="sh-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="fix@SA/chk/pub" aria-label="Shorthand line"><ol id="sh-out" aria-live="polite"></ol></div>

    <h2 id="sh-ex">Examples</h2>
    <p class="lede">Each one beside the sentence it replaces, with character counts. Token savings are close to the character savings, since every command is plain text.</p>
    <div class="ex-list">${d.examples.map(x => `<div class="ex-row"><span class="code">${esc(x.code)}</span> <span class="cnt">${chars(x.code)} characters</span><p>${esc(x.english)} <span class="cnt">${chars(x.english)} characters</span></p></div>`).join("")}</div>

    <h2 id="sh-quiz">Quiz</h2>
    <p class="lede">Pick the shorthand for the meaning.</p>
    <div class="trainer"><p class="mean" id="shq-q" style="text-align:center;margin:0"></p><div class="choices" id="shq-c"></div>
     <div class="trow"><button class="act primary" id="shq-next">Next</button></div><p class="pstat" id="shq-r"></p><p class="score" id="shq-s"></p></div>

    <h2 id="sh-setup">iPhone setup</h2>
    <ol class="note">${d.setup.map(s => `<li>${esc(s)}</li>`).join("")}</ol>

    <h2 id="sh-later">Coming later</h2>
    <div class="later">${esc(d.later)}</div>
    ${d.credits.map(c => `<p class="credit">${esc(c.text)}</p>`).join("")}`;
  }

  function wire(d, A) {
    const { $, esc, store, openSheet } = A;
    const all = entries(d);
    document.querySelectorAll("[data-sh]").forEach(b => b.onclick = () => {
      const e = all.find(x => x.id === b.dataset.sh);
      const sample = e.code + "@SA";
      openSheet(`<div class="bigs code">${esc(e.code)}</div><p class="mean">${esc(e.means)}</p><p class="sub">${esc(e.id)}</p>
       <div class="exs"><div class="ex"><span class="w code">${esc(e.code)}</span><span class="g">${esc(translate(e.code, d))}</span></div>
       <div class="ex"><span class="w code">${esc(sample)}</span><span class="g">${esc(translate(sample, d))}</span></div>
       <div class="ex"><span class="w code">${esc(e.code)}!</span><span class="g">${esc(translate(e.code + "!", d))}</span></div></div>`);
    });
    $("#sh-print").onclick = () => window.print();

    const inp = $("#sh-in"), out = $("#sh-out");
    const decode = () => {
      const steps = parse(inp.value, d);
      out.innerHTML = steps.map(s => { const e = english(s, d); return e == null ? `<li class="unk"><span class="code">${esc(s.text)}</span>: not a command yet. Check the cheat sheet.</li>` : `<li><span class="code">${esc(s.text)}</span>: ${esc(e)}</li>`; }).join("");
    };
    inp.addEventListener("input", decode);

    const score = store.get("shorthand", { right: 0, tries: 0 });
    const showScore = () => $("#shq-s").textContent = score.tries ? `${score.right} of ${score.tries} right so far` : "";
    const next = () => {
      const pool = all.slice().sort(() => Math.random() - .5).slice(0, 4);
      quiz = { answer: pool[Math.floor(Math.random() * pool.length)], done: false };
      $("#shq-q").textContent = quiz.answer.means;
      $("#shq-c").innerHTML = pool.map(e => `<button class="choice" data-q="${esc(e.id)}"><span class="w code">${esc(e.code)}</span></button>`).join("");
      $("#shq-r").textContent = ""; $("#shq-r").className = "pstat";
    };
    $("#shq-c").onclick = e => {
      const b = e.target.closest("[data-q]"); if (!b || quiz.done) return; quiz.done = true;
      const ok = b.dataset.q === quiz.answer.id; score.tries++; if (ok) score.right++; store.set("shorthand", score);
      document.querySelectorAll("#shq-c .choice").forEach(c => { if (c.dataset.q === quiz.answer.id) c.classList.add("right"); else if (c === b) c.classList.add("wrong"); });
      $("#shq-r").textContent = ok ? "Right." : `It's ${quiz.answer.code}.`; $("#shq-r").className = "pstat " + (ok ? "ok" : "bad");
      showScore();
    };
    $("#shq-next").onclick = next;
    next(); showScore();
  }

  window.SA.register({
    id: "shorthand",
    tab: { glyph: "/", label: "Shorthand" },
    sections: [["sh-what", "What it is"], ["sh-cheat", "Cheat sheet"], ["sh-decode", "Decoder"], ["sh-ex", "Examples"], ["sh-quiz", "Quiz"], ["sh-setup", "iPhone setup"], ["sh-later", "Coming later"]],
    content: "shorthand.json",
    page, wire,
    get atlas() { return this.data && this.data.atlas; }
  });
})();
