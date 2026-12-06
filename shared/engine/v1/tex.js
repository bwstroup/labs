/* Shared card engine: equations with KaTeX (1.2.0).
   KaTeX lives in shared/vendor/katex/ (MIT licence there). It is loaded the first time a screen needs it, never from a CDN.
   MMTex.render(el, tex, fallback)  draws one equation into el; shows `fallback` (or the TeX source) until KaTeX has loaded.
   MMTex.renderAll(root)            draws every element with data-tex inside root. */
(function () {
  const here = (document.currentScript && document.currentScript.src) || location.href;
  const VENDOR = new URL('../../vendor/katex/', here).href;
  let state = 'idle'; // idle | loading | ready | failed
  const waiting = new Set();

  function load() {
    if (state !== 'idle') return;
    state = 'loading';
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = VENDOR + 'katex.min.css';
    document.head.appendChild(css);
    const s = document.createElement('script');
    s.src = VENDOR + 'katex.min.js';
    s.onload = () => { state = 'ready'; for (const el of waiting) if (el.isConnected) draw(el); waiting.clear(); };
    s.onerror = () => { state = 'failed'; };
    document.head.appendChild(s);
  }

  function draw(el) {
    try {
      window.katex.render(el.dataset.tex, el, { throwOnError: false, displayMode: true, output: 'htmlAndMathml' });
      el.classList.add('tex-on');
    } catch (e) { el.textContent = el.dataset.tex; }
  }

  function render(el, tex, fallback) {
    el.dataset.tex = tex;
    if (state === 'ready') return draw(el);
    if (fallback) el.innerHTML = fallback; else el.textContent = tex;
    waiting.add(el);
    load();
  }

  function renderAll(root) {
    root.querySelectorAll('[data-tex]').forEach(el => render(el, el.dataset.tex, el.innerHTML || ''));
  }

  window.MMTex = { render, renderAll, get ready() { return state === 'ready'; } };
})();
