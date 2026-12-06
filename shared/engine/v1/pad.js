/* Shared card engine: a drawing pad for Apple Pencil missions.
   MMPad.mount(el, key) makes a pad whose strokes are saved on this device under `key`.
   Once the Pencil has touched the pad, finger touches are ignored (so a resting palm does not draw).
   1.2.0, label the diagram: MMPad.mount(el, key, {figure:{src, alt, aspect}, labels:[{text, x, y}], tolerance})
     The blank figure sits under the drawing. Label chips are dragged (finger or Pencil) onto it;
     "Check my labels" marks each chip in place or not yet. x and y are fractions of the figure's width and height. */
(function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function mount(el, key, opt = {}) {
    const fig = opt.figure, labels = opt.labels || [];
    el.innerHTML = `<div class="pad${fig ? ' haspic' : ''}"${fig && fig.aspect ? ` style="aspect-ratio:${+fig.aspect};--asp:${+fig.aspect}"` : ''}>${fig ? `<img class="padpic" src="${esc(fig.src)}" alt="${esc(fig.alt || '')}">` : ''}<canvas aria-label="Drawing pad. Draw with Apple Pencil."></canvas></div>${labels.length ? `<div class="bank" aria-label="Labels to place. Drag each onto the figure.">${labels.map((l, i) => `<button type="button" class="plabel" data-i="${i}">${esc(l.text)}</button>`).join('')}</div><p class="labstat" aria-live="polite">Drag each label onto the figure, then check.</p>
      ` : ''}
      <div class="padbar"><button type="button" data-a="undo">Undo last stroke</button><button type="button" data-a="clear">Clear the pad</button>${labels.length ? '<button type="button" data-a="check">Check my labels</button>' : ''}<span class="padnote">Saved on this iPad.</span></div>`;
    const cv = el.querySelector('canvas'), box = el.querySelector('.pad');
    const ctx = cv.getContext('2d');
    let strokes = [];
    try { strokes = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { strokes = []; }
    let cur = null, penSeen = false, W = 0, H = 0;
    const ink = () => getComputedStyle(el).getPropertyValue('--ink').trim() || '#2E2A26';

    function size() {
      const r = box.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      redraw();
    }
    function seg(s, i) {
      const a = s.p[i - 1], b = s.p[i];
      ctx.lineWidth = 1 + 2.6 * (b[2] ?? 0.5);
      ctx.beginPath(); ctx.moveTo(a[0] * W, a[1] * W); ctx.lineTo(b[0] * W, b[1] * W); ctx.stroke();
    }
    function redraw() {
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = ink(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const s of strokes) for (let i = 1; i < s.p.length; i++) seg(s, i);
    }
    const save = () => { try { localStorage.setItem(key, JSON.stringify(strokes)); } catch (e) {} };
    const pos = e => {
      const r = cv.getBoundingClientRect();
      const p = e.pointerType === 'pen' ? (e.pressure || 0.5) : 0.5;
      return [+((e.clientX - r.left) / W).toFixed(4), +((e.clientY - r.top) / W).toFixed(4), +p.toFixed(2)];
    };
    cv.addEventListener('pointerdown', e => {
      if (e.pointerType === 'pen') penSeen = true;
      if (e.pointerType === 'touch' && penSeen) return;
      cv.setPointerCapture(e.pointerId);
      cur = { p: [pos(e)] }; strokes.push(cur); e.preventDefault();
    });
    cv.addEventListener('pointermove', e => {
      if (!cur) return;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      for (const ev of evs.length ? evs : [e]) { cur.p.push(pos(ev)); ctx.strokeStyle = ink(); seg(cur, cur.p.length - 1); }
    });
    const end = () => { if (cur) { if (cur.p.length === 1) cur.p.push(cur.p[0]); cur = null; save(); redraw(); } };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    /* Label chips: placed[i] = [x, y] as fractions of the pad, or absent while in the bank. */
    const bank = el.querySelector('.bank'), stat = el.querySelector('.labstat');
    let placed = {};
    try { placed = JSON.parse(localStorage.getItem(key + '-labels') || '{}'); } catch (e) { placed = {}; }
    const saveLabels = () => { try { localStorage.setItem(key + '-labels', JSON.stringify(placed)); } catch (e) {} };
    function put(chip) {
      const i = chip.dataset.i, p = placed[i];
      chip.classList.remove('good', 'notyet');
      if (p) { if (chip.parentNode !== box) box.appendChild(chip); chip.style.left = (p[0] * 100) + '%'; chip.style.top = (p[1] * 100) + '%'; chip.classList.add('placed'); }
      else { if (chip.parentNode !== bank) bank.appendChild(chip); chip.style.left = chip.style.top = ''; chip.classList.remove('placed'); }
    }
    if (bank) {
      const chips = [...bank.querySelectorAll('.plabel')];
      chips.forEach(put);
      chips.forEach(chip => {
        let dragging = false;
        const follow = e => {
          const r = box.getBoundingClientRect();
          chip.style.left = ((e.clientX - r.left) / r.width * 100) + '%';
          chip.style.top = ((e.clientY - r.top) / r.height * 100) + '%';
        };
        chip.addEventListener('pointerdown', e => {
          e.preventDefault();
          // Move the chip onto the figure first: moving it later would drop the finger's hold on it.
          if (chip.parentNode !== box) { box.appendChild(chip); chip.classList.add('placed'); follow(e); }
          dragging = true; chip.setPointerCapture(e.pointerId);
        });
        chip.addEventListener('pointermove', e => { if (dragging) follow(e); });
        const drop = e => {
          if (!dragging) return; dragging = false;
          const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          if (chip.parentNode === box && x >= 0 && x <= 1 && y >= 0 && y <= 1) placed[chip.dataset.i] = [+x.toFixed(4), +y.toFixed(4)];
          else delete placed[chip.dataset.i];
          saveLabels(); put(chip);
          stat.textContent = `${Object.keys(placed).length} of ${labels.length} labels placed.`;
        };
        chip.addEventListener('pointerup', drop); chip.addEventListener('pointercancel', drop);
      });
    }
    function check() {
      const tol = opt.tolerance || 0.08, r = box.getBoundingClientRect(), hw = r.height / (r.width || 1);
      let good = 0;
      el.querySelectorAll('.plabel').forEach(chip => {
        const l = labels[chip.dataset.i], p = placed[chip.dataset.i];
        const ok = !!p && Math.hypot(p[0] - l.x, (p[1] - l.y) * hw) <= tol;
        if (ok) good++;
        chip.classList.toggle('good', ok); chip.classList.toggle('notyet', !!p && !ok);
      });
      stat.textContent = good === labels.length ? `All ${labels.length} labels are in place.`
        : `${good} of ${labels.length} labels are in place. Labels marked with a circle are not there yet; labels still in the row have not been placed.`;
      if (opt.onCheck) opt.onCheck(good, labels.length);
    }
    el.querySelector('.padbar').addEventListener('click', e => {
      const a = e.target.dataset.a;
      if (a === 'check') return check();
      if (a === 'undo') strokes.pop();
      if (a === 'clear') {
        if ((!strokes.length && !Object.keys(placed).length) || !confirm('Clear everything on this pad?')) return;
        strokes = []; placed = {}; saveLabels(); el.querySelectorAll('.plabel').forEach(put);
        if (stat) stat.textContent = 'Drag each label onto the figure, then check.';
      }
      save(); redraw();
    });
    new ResizeObserver(size).observe(box);
    size();
  }
  window.MMPad = { mount };
})();
