/* Shared card engine: a drawing pad for Apple Pencil missions.
   MMPad.mount(el, key) makes a pad whose strokes are saved on this device under `key`.
   Once the Pencil has touched the pad, finger touches are ignored (so a resting palm does not draw). */
(function () {
  function mount(el, key) {
    el.innerHTML = `<div class="pad"><canvas aria-label="Drawing pad. Draw with Apple Pencil."></canvas></div>
      <div class="padbar"><button type="button" data-a="undo">Undo last stroke</button><button type="button" data-a="clear">Clear the pad</button><span class="padnote">Saved on this iPad.</span></div>`;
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
    el.querySelector('.padbar').addEventListener('click', e => {
      const a = e.target.dataset.a;
      if (a === 'undo') strokes.pop();
      if (a === 'clear') { if (!strokes.length || !confirm('Clear everything on this pad?')) return; strokes = []; }
      save(); redraw();
    });
    new ResizeObserver(size).observe(box);
    size();
  }
  window.MMPad = { mount };
})();
