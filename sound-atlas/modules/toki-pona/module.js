/* Toki Pona module for Sound Atlas.
   Self-contained: all words and lessons live in toki-pona.json; Sound Atlas loads it because
   content/app.json lists "toki-pona" under modules. gloss() is a plain function so tests/check.js can run it in Node. */
(function () {
  "use strict";

  /* Word-by-word reading of a Toki Pona sentence. Capitalized words are names. */
  function gloss(line, data) {
    const dict = Object.fromEntries(data.words.map(w => [w.word, w]));
    return String(line || "").split(/[^A-Za-z]+/).filter(Boolean).map(t => {
      if (/^[A-Z]/.test(t)) return { text: t, name: true };
      const w = dict[t.toLowerCase()];
      return w ? { text: t, word: w } : { text: t, unknown: true };
    });
  }
  /* Is this spelled like a Toki Pona word? (14 letters, (C)V(n) syllables, no ji ti wo wu, no nn or nm) */
  function wellFormed(word) {
    const w = String(word).toLowerCase();
    if (!/^(?:[jklmnpstw]?[aeiou]n?)+$/.test(w)) return false;
    if (/ji|ti|wo|wu/.test(w)) return false;
    if (/n[nm]/.test(w)) return false;
    return true;
  }

  if (typeof module === "object" && module.exports) { module.exports = { gloss, wellFormed }; return; }

  const SET_LABEL = { pu: "pu", syn: "pu synonym", ku: "ku suli" };
  let quiz = null;

  function page(d, A) {
    const { esc } = A;
    const groups = [...new Set(d.words.map(w => w.group))];
    const count = s => d.words.filter(w => w.set === s).length;
    return `<h2 id="tp-what">Toki Pona</h2>
    ${d.about.map(p => `<p class="lede">${esc(p)}</p>`).join("")}
    <div class="tip"><b>Count:</b> ${count("pu")} words in pu, plus ${count("syn")} synonyms, plus ${count("ku")} more from ku suli = ${d.words.length} words.</div>

    <h2 id="tp-sounds">Sounds and spelling</h2>
    <div class="grammar"><p class="code" style="font-size:20px;margin:0 0 6px">${esc(d.sounds.letters)}</p><p style="margin:0 0 6px">${esc(d.sounds.text)}</p>
     <ul style="margin:0;padding-left:20px">${d.sounds.rules.map(r => `<li>${esc(r)}</li>`).join("")}</ul></div>

    <h2 id="tp-grammar">Grammar in 12 lessons</h2>
    <p class="lede">The whole grammar fits on one page. Tap an example to see it word by word.</p>
    <div class="sents">${d.grammar.map(g => `<article class="sent" id="tp-g-${esc(g.id)}"><div class="sent-h"><b>${esc(g.title)}</b></div>
      <p class="how" style="color:var(--ink);font-size:14px">${esc(g.text)}</p>
      <div class="ex-list">${g.examples.map(([tp, en]) => `<button class="ex-row tp-ex" data-tp="${esc(tp)}"><span class="code">${esc(tp)}</span><p class="q">${esc(en)}</p></button>`).join("")}</div></article>`).join("")}</div>

    <h2 id="tp-reader">Reader</h2>
    <p class="lede">Type or paste Toki Pona to see each word's meaning. Capitalized words are names.</p>
    <div class="decoder"><input id="tp-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="mi wile sona e toki pona" aria-label="Toki Pona sentence"></div>
    <div class="tp-gloss" id="tp-out" aria-live="polite"></div>

    <h2 id="tp-dict">Dictionary</h2>
    <div class="decoder"><input id="tp-find" type="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Search Toki Pona or English" aria-label="Search the dictionary"></div>
    <div class="seg" id="tp-groups" style="margin-top:8px"><button data-g="" aria-pressed="true">All ${d.words.length}</button>${groups.map(g => `<button data-g="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join("")}</div>
    <div class="cheat" id="tp-list" style="margin-top:8px"></div>

    <h2 id="tp-quiz">Quiz</h2>
    <p class="lede">Pick the meaning. Words you miss come back sooner.</p>
    <div class="trainer"><p class="mean code" id="tpq-q" style="text-align:center;margin:0;font-size:26px"></p><div class="choices" id="tpq-c"></div>
     <div class="trow"><button class="act primary" id="tpq-next">Next</button></div><p class="pstat" id="tpq-r"></p><p class="score" id="tpq-s"></p></div>

    <h2 id="tp-writing">Writing it</h2>
    ${d.writing.map(p => `<p class="lede">${esc(p)}</p>`).join("")}
    ${d.credits.map(c => `<p class="credit">${esc(c.text)}</p>`).join("")}`;
  }

  function wire(d, A) {
    const { $, esc, store } = A;
    const glossHTML = line => gloss(line, d).map(t => `<span class="gw"><span class="w code">${esc(t.text)}</span><span class="g">${t.name ? "name" : t.unknown ? "?" : esc(t.word.gloss.split(/[;:(]/)[0])}</span></span>`).join("");
    const out = $("#tp-out"), inp = $("#tp-in");
    const read = () => out.innerHTML = `<div class="gloss">${glossHTML(inp.value || inp.placeholder)}</div>`;
    inp.addEventListener("input", read); read();
    document.querySelectorAll(".tp-ex").forEach(b => b.onclick = () => { inp.value = b.dataset.tp; read(); b.classList.add("shown"); inp.scrollIntoView({ behavior: "smooth", block: "center" }); });

    let group = "";
    const list = $("#tp-list"), find = $("#tp-find");
    const draw = () => {
      const q = find.value.trim().toLowerCase();
      const rows = d.words.filter(w => (!group || w.group === group) && (!q || w.word.includes(q) || w.gloss.toLowerCase().includes(q)));
      list.innerHTML = rows.length ? rows.map(w => `<div class="row" style="cursor:default"><span class="code">${esc(w.word)}</span><span>${esc(w.gloss)}${w.set !== "pu" ? ` <span class="lt">${esc(SET_LABEL[w.set])}</span>` : ""}</span></div>`).join("") : `<div class="row" style="cursor:default"><span></span><span class="note">No match.</span></div>`;
    };
    find.addEventListener("input", draw);
    $("#tp-groups").onclick = e => { const b = e.target.closest("[data-g]"); if (!b) return; group = b.dataset.g; document.querySelectorAll("#tp-groups button").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); };
    draw();

    /* quiz: weighted toward words missed before */
    const sc = store.get("tokipona", { right: 0, tries: 0, miss: {} });
    const showScore = () => $("#tpq-s").textContent = sc.tries ? `${sc.right} of ${sc.tries} right so far` : "";
    const pick = () => { const pool = d.words.flatMap(w => Array(1 + Math.min(3, sc.miss[w.word] || 0)).fill(w)); return pool[Math.floor(Math.random() * pool.length)]; };
    const short = w => w.gloss.split(/[;:(]/)[0].trim();
    const next = () => {
      const ans = pick(), others = d.words.filter(w => w !== ans && short(w) !== short(ans)).sort(() => Math.random() - .5).slice(0, 3);
      const opts = others.concat(ans).sort(() => Math.random() - .5);
      quiz = { ans, done: false };
      $("#tpq-q").textContent = ans.word;
      $("#tpq-c").innerHTML = opts.map(w => `<button class="choice" data-q="${esc(w.word)}"><span class="g" style="font-size:14px;color:var(--ink)">${esc(short(w))}</span></button>`).join("");
      $("#tpq-r").textContent = ""; $("#tpq-r").className = "pstat";
    };
    $("#tpq-c").onclick = e => {
      const b = e.target.closest("[data-q]"); if (!b || quiz.done) return; quiz.done = true;
      const ok = b.dataset.q === quiz.ans.word; sc.tries++;
      if (ok) { sc.right++; if (sc.miss[quiz.ans.word]) sc.miss[quiz.ans.word]--; } else sc.miss[quiz.ans.word] = (sc.miss[quiz.ans.word] || 0) + 1;
      store.set("tokipona", sc);
      document.querySelectorAll("#tpq-c .choice").forEach(c => { if (c.dataset.q === quiz.ans.word) c.classList.add("right"); else if (c === b) c.classList.add("wrong"); });
      $("#tpq-r").textContent = ok ? "Right." : `${quiz.ans.word}: ${quiz.ans.gloss}`; $("#tpq-r").className = "pstat " + (ok ? "ok" : "bad");
      showScore();
    };
    $("#tpq-next").onclick = next;
    next(); showScore();
  }

  window.SA.register({
    id: "toki-pona",
    tab: { glyph: "tp", label: "Toki Pona" },
    sections: [["tp-what", "What it is"], ["tp-sounds", "Sounds"], ["tp-grammar", "Grammar"], ["tp-reader", "Reader"], ["tp-dict", "Dictionary"], ["tp-quiz", "Quiz"], ["tp-writing", "Writing"]],
    content: "toki-pona.json",
    page, wire,
    get atlas() { return this.data && this.data.atlas; }
  });
})();
