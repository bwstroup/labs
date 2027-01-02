/* Specks v1: clouds of specks, drawn by the graphics chip (WebGL2), with a plain canvas version when there is no chip.
   Load ../shared/specks/v1/specks.js with a script tag; it defines window.Specks. No libraries. A page that can't load
   files from here (a Claude artifact) carries a copy: see tools/specks/inline.py.
   Lifted from Stardust in Orbit Lab (December 2026). README.md says which of the four ways to use; PLAYBOOK.md how to add a preset.

     Specks.effect(box, 'fire')      a preset that runs by itself: fire, snow, dust (presets.js)
     Specks.morph(box, {shapes})     one set of specks that rearranges from shape to shape
     Specks.live({max})              the app says where every speck is, every frame (the Existence Model)
     Specks.chip(canvas, {...})      the bare drawing set-up, for an app with its own shaders (Stardust, Big Bang)

   Scene sizes: 2 tall, with 0,0 in the middle and up as plus; the width follows the box. Specks.live uses plain pixels instead.
   Everything made on the graphics chip is counted in Specks.stats and given back by stop() or free(). */
(function () {
'use strict';
const stats = { made: 0, freed: 0, draws: 0 };
const DPR = 1.5, SLOW = 20; // sharpest the chip draws; slowest a frame may be (ms, averaged over a second) before there are fewer specks

/* ---------- small helpers ---------- */
function random(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const rgb = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16) / 255);
const css = (c, a) => `rgba(${c.map(v => Math.round(v * 255)).join(',')},${a == null ? 1 : a})`;
const mix = (a, b, u) => a + (b - a) * u, mix3 = (a, b, u) => a.map((v, k) => mix(v, b[k], u));
const calmDevice = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ratio = most => Math.min(most, window.devicePixelRatio || 1);

/* ---------- the graphics chip ---------- */
/* Sets up one buffer of numbers and one pair of shaders, and frees it all again. Gives null when there is no WebGL2.
   attribs: how many numbers each shader input takes, in order (they fill the buffer without gaps). each: one set of numbers
   per drawn copy instead of per point. clear: see-through background. onLost: called if the iPad takes the chip away. */
function chip(canvas, { vert, frag, P, names, attribs = [3, 3, 3, 3], each = false, clear = false, depth = true, dpr = DPR }, onLost) {
  const gl = canvas.getContext('webgl2', { alpha: clear, antialias: false, depth, stencil: false, powerPreference: 'low-power' }); if (!gl) return null;
  const made = [], keep = (o, del) => { if (!o) throw new Error('Specks: no graphics memory'); stats.made++; made.push([o, del]); return o; };
  stats.made++; // the context itself
  const lost = e => { e.preventDefault(); onLost(); }; canvas.addEventListener('webglcontextlost', lost);
  let open = true;
  const free = () => { if (!open) return; open = false; canvas.removeEventListener('webglcontextlost', lost);
    for (const [o, del] of made) { gl[del](o); stats.freed++; } made.length = 0;
    const x = gl.getExtension('WEBGL_lose_context'); if (x && !gl.isContextLost()) x.loseContext(); canvas.width = canvas.height = 1; stats.freed++; };
  try {
    const prog = keep(gl.createProgram(), 'deleteProgram');
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
      const sh = keep(gl.createShader(type), 'deleteShader'); gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error('Specks shader: ' + gl.getShaderInfoLog(sh)); gl.attachShader(prog, sh); }
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('Specks program: ' + gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const vao = keep(gl.createVertexArray(), 'deleteVertexArray'); gl.bindVertexArray(vao);
    const buf = keep(gl.createBuffer(), 'deleteBuffer'); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, P, gl.DYNAMIC_DRAW);
    const stride = attribs.reduce((a, b) => a + b, 0) * 4; let at = 0;
    attribs.forEach((n, k) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, n, gl.FLOAT, false, stride, at); at += n * 4; if (each) gl.vertexAttribDivisor(k, 1); });
    const U = {}; for (const n of names) U[n] = gl.getUniformLocation(prog, n);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (depth) { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); }
    return { gl, U, free, keep,
      size(w, h) { const r = ratio(dpr), W = Math.max(1, Math.round(w * r)), H = Math.max(1, Math.round(h * r)); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } gl.viewport(0, 0, W, H); } };
  } catch (e) { console.warn(e.message); free(); return null; }
}

/* ---------- a picture that looks after itself ---------- */
/* Puts a canvas over the box and redraws it only when it should: not while the page is hidden, the box is scrolled away or
   nothing moves. Steps down to fewer specks on a slow iPad, and swaps to the plain version if there is no chip. */
function stage(box, o) {
  let canvas, view = null, g = null, raf = 0, prev = 0, time = o.start || 0, step = 0, sum = 0, frames = 0, before = 0, settled = false, off = false, seen = true, dirty = true, w = 1, h = 1;
  let calm = o.calm == null ? calmDevice() : !!o.calm;
  if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
  const fresh = () => { if (canvas) canvas.remove(); canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; box.append(canvas); };
  const plain = () => { if (off) return; if (view) { view.free(); view = null; } fresh(); g = canvas.getContext('2d'); fit(); };
  const moving = () => !calm && o.moving();
  const wake = () => { if (!raf && !off && seen && !document.hidden) raf = requestAnimationFrame(frame); };
  const fit = () => { if (off) return; w = box.clientWidth || 1; h = box.clientHeight || 1;
    if (view) view.size(w, h); else { const r = ratio(DPR); canvas.width = Math.max(1, Math.round(w * r)); canvas.height = Math.max(1, Math.round(h * r)); } dirty = true; wake(); };
  /* fewer specks if frames come slowly. If that doesn't help, the specks were not the reason (a low-battery iPad draws 30 times a second whatever you do), so they come back */
  const pace = ms => { sum += ms; frames++; if (sum < 1000) return; const avg = sum / frames; sum = frames = 0; if (settled || g) return;
    if (before && avg > before * .9) { step--; settled = true; } else if (avg > SLOW && step < 2) { before = avg; step++; } else settled = before > 0; };
  function frame(now) {
    raf = 0; if (off) return; if (!box.isConnected) return me.stop();
    const run = moving(), ms = prev ? now - prev : 0; prev = run ? now : 0;
    if (run) { const dt = Math.min(.1, ms / 1000); time = (time + dt * (o.speed ? o.speed() : 1)) % 3600; if (o.tick) o.tick(dt); if (ms) pace(ms); dirty = true; }
    if (dirty) { dirty = false; if (g) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); } o.paint({ view, g, W: canvas.width, H: canvas.height, aspect: w / h, time, share: 1 / (1 << step) }); stats.draws++; }
    if (moving()) wake(); else prev = 0;
  }
  const shown = () => { prev = 0; if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else wake(); };
  const resized = new ResizeObserver(fit), scrolled = new IntersectionObserver(es => { if (!box.isConnected) return me.stop(); seen = es[es.length - 1].isIntersecting; prev = 0; if (seen) wake(); });
  const me = { paint() { dirty = true; wake(); }, calm(c) { calm = !!c; me.paint(); }, isCalm: () => calm,
    state: () => ({ mode: g ? 'plain' : 'chip', time, step, running: !!raf, canvas, aspect: w / h }),
    at(t) { time = t; me.paint(); },
    stop() { if (off) return; off = true; cancelAnimationFrame(raf); raf = 0; resized.disconnect(); scrolled.disconnect(); document.removeEventListener('visibilitychange', shown); if (view) view.free(); view = null; canvas.remove(); } };
  fresh(); view = chip(canvas, { ...o.chip, clear: true, depth: false }, plain); if (view) { if (o.setup) o.setup(view); } else plain();
  resized.observe(box); scrolled.observe(box); document.addEventListener('visibilitychange', shown); fit();
  return me;
}

/* ---------- 1. effects: fire, snow, dust ---------- */
/* No speck is remembered. Where speck i is at a given time is worked out from i and the time alone, so nothing piles up and
   any moment can be drawn again. Each speck lives, ends and starts over somewhere new: `turn` counts its lives.
   The same formula is written twice, in the shader and in at(), which draws the plain version and checks the shader. */
const LAYER = { count: 1000, life: [2, 4], from: [0, 0, .5, .1], wide: false, bell: false, go: [0, 1, 0, 0], peak: 0, pinch: 0, sway: [0, 1], swayGrows: false, size: [8, 8], variety: .3, fade: [.1, .3], colors: ['#FFFFFF'], each: false, glow: 1, light: 0, soft: 1, twinkle: 0 };
const mash = x => { x = Math.imul(x ^ x >>> 16, 0x7feb352d); x = Math.imul(x ^ x >>> 15, 0x846ca68b); return (x ^ x >>> 16) >>> 0; };
const draw1 = (i, turn, k) => mash(mash(Math.imul(i, 16) + k) + Math.imul(turn, 0x9E3779B1) | 0) / 4294967296;
const four = c => [0, 1, 2, 3].map(k => { const p = k / 3 * (c.length - 1), i = Math.min(c.length - 1, Math.floor(p)), j = Math.min(c.length - 1, i + 1); return mix3(rgb(c[i]), rgb(c[j]), p - i); });
const layerOf = q => { const L = { ...LAYER, ...q }; L.ramp = four(L.colors); return L; };
function at(L, i, time, aspect) {
  if (!L.ramp) L = layerOf(L);
  const a = time / mix(L.life[0], L.life[1], draw1(i, 0, 15)) + draw1(i, 0, 14), turn = Math.floor(a), age = a - turn, r = k => draw1(i, turn, k), W = L.wide ? aspect : 1;
  const sx = L.bell ? r(0) + r(1) - 1 : r(0) * 2 - 1, sy = r(2) * 2 - 1, wave = 6.28318 * (L.sway[1] * time * (.6 + .8 * r(5)) + r(6));
  const x = L.from[0] * W + sx * L.from[2] * W * (1 - L.pinch * age) + (L.go[0] + L.go[2] * (r(3) * 2 - 1)) * age + L.sway[0] * Math.sin(wave) * (L.swayGrows ? age : 1);
  const y = L.from[1] + sy * L.from[3] + (L.go[1] + L.go[3] * (r(4) * 2 - 1)) * (1 - L.peak * Math.abs(sx)) * age;
  const smooth = (p, q, v) => ease((v - p) / Math.max(1e-4, q - p)), c = (L.each ? r(7) : age) * 3, k = Math.min(2, Math.floor(c));
  return { x, y, age, size: mix(L.size[0], L.size[1], age) * (1 + L.variety * (r(8) * 2 - 1)), color: mix3(L.ramp[k], L.ramp[k + 1], c - k),
    alpha: L.glow * smooth(0, L.fade[0], age) * (1 - smooth(1 - L.fade[1], 1, age)) * (1 - L.twinkle * (.5 + .5 * Math.sin(wave * 2))) };
}
const FX_VERT = `#version 300 es
precision highp float;precision highp int;
layout(location=0) in float aOne;
uniform float uTime,uAspect,uPx,uPeak,uPinch,uVariety,uGlow,uTwinkle,uWide,uBell,uGrows,uEach;uniform vec2 uLife,uSway,uSize,uFade;uniform vec4 uFrom,uGo;uniform vec3 uRamp[4];
out vec4 vCol;
uint mash(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;return x^(x>>16);}
float r(int turn,int k){return float(mash(mash(uint(gl_VertexID)*16u+uint(k))+uint(turn)*0x9E3779B1u))/4294967296.;}
void main(){
  float a=uTime/mix(uLife.x,uLife.y,r(0,15))+r(0,14);int n=int(floor(a));float age=a-floor(a),W=uWide>.5?uAspect:1.;
  float sx=uBell>.5?r(n,0)+r(n,1)-1.:r(n,0)*2.-1.,sy=r(n,2)*2.-1.,wave=6.28318*(uSway.y*uTime*(.6+.8*r(n,5))+r(n,6));
  float x=uFrom.x*W+sx*uFrom.z*W*(1.-uPinch*age)+(uGo.x+uGo.z*(r(n,3)*2.-1.))*age+uSway.x*sin(wave)*(uGrows>.5?age:1.);
  float y=uFrom.y+sy*uFrom.w+(uGo.y+uGo.w*(r(n,4)*2.-1.))*(1.-uPeak*abs(sx))*age;
  float c=(uEach>.5?r(n,7):age)*3.;int k=min(2,int(floor(c)));
  float alpha=uGlow*smoothstep(0.,max(1e-4,uFade.x),age)*(1.-smoothstep(1.-max(1e-4,uFade.y),1.,age))*(1.-uTwinkle*(.5+.5*sin(wave*2.)));
  vCol=vec4(mix(uRamp[k],uRamp[k+1],c-float(k)),alpha);
  gl_Position=vec4(x/uAspect*aOne,y,0.,1.);gl_PointSize=mix(uSize.x,uSize.y,age)*(1.+uVariety*(r(n,8)*2.-1.))*uPx;
}`;
const FX_FRAG = `#version 300 es
precision highp float;
in vec4 vCol;out vec4 o;uniform float uSoft,uLight;
void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a=vCol.a*mix(1.-smoothstep(.75,1.,r),1.-r*r,uSoft);o=vec4(vCol.rgb*a,a*(1.-uLight));}`;
const FX_NAMES = ['uTime', 'uAspect', 'uPx', 'uPeak', 'uPinch', 'uVariety', 'uGlow', 'uTwinkle', 'uWide', 'uBell', 'uGrows', 'uEach', 'uLife', 'uSway', 'uSize', 'uFade', 'uFrom', 'uGo', 'uRamp', 'uSoft', 'uLight'];
const PLAIN = 160; // dots in each layer of the plain version
/* preset: a name from presets.js, or {layers:[...]}. amount: 0 to 1, how many of its specks. speed: 1 is normal. calm: true holds it still
   (left out, it follows the device's Reduce Motion setting). */
function effect(box, preset, { amount = 1, speed = 1, calm } = {}) {
  const find = p => { const q = typeof p === 'string' ? api.presets[p] : p; if (!q || !q.layers) throw new Error('Specks: no preset called ' + p); return q.layers.map(layerOf); };
  const layers = find(preset); if (layers.some(L => L.count > 20000)) throw new Error('Specks: at most 20,000 specks in a layer');
  const S = stage(box, { calm, start: 20, moving: () => speed > 0, speed: () => speed,
    chip: { vert: FX_VERT, frag: FX_FRAG, P: new Float32Array(20000).fill(1), names: FX_NAMES, attribs: [1] },
    paint({ view, g, W, H, aspect, time, share }) {
      if (view) { const { gl, U } = view; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(U.uTime, time); gl.uniform1f(U.uAspect, aspect); gl.uniform1f(U.uPx, H / 560 * Math.pow(1 / share, .25));
        for (const L of layers) { const one = (n, v) => gl.uniform1f(U[n], +v);
          one('uPeak', L.peak); one('uPinch', L.pinch); one('uVariety', L.variety); one('uTwinkle', L.twinkle); one('uWide', L.wide); one('uBell', L.bell); one('uGrows', L.swayGrows); one('uEach', L.each); one('uSoft', L.soft); one('uLight', L.light);
          one('uGlow', Math.min(1, L.glow * Math.sqrt(1 / share)));
          gl.uniform2fv(U.uLife, L.life); gl.uniform2fv(U.uSway, L.sway); gl.uniform2fv(U.uSize, L.size); gl.uniform2fv(U.uFade, L.fade); gl.uniform4fv(U.uFrom, L.from); gl.uniform4fv(U.uGo, L.go); gl.uniform3fv(U.uRamp, L.ramp.flat());
          gl.drawArrays(gl.POINTS, 0, Math.round(L.count * amount * share)); } }
      else for (const L of layers) { const all = L.count * amount, n = Math.round(Math.min(PLAIN, all)), few = Math.sqrt(all / Math.max(1, n)); g.globalCompositeOperation = L.light > .5 ? 'lighter' : 'source-over';
        for (let i = 0; i < n; i++) { const p = at(L, i, time, aspect); g.fillStyle = css(p.color, Math.min(1, p.alpha * few * .6)); g.beginPath(); g.arc((p.x / aspect + 1) / 2 * W, (1 - p.y) / 2 * H, p.size / 2 * H / 560 * Math.min(1.5, few) * (L.soft ? .7 : 1), 0, 7); g.fill(); } } } });
  return { stop: S.stop, state: S.state, calm: S.calm, at: S.at, amount(a) { amount = Math.max(0, Math.min(1, a)); S.paint(); }, speed(s) { speed = Math.max(0, s); S.paint(); } };
}

/* ---------- 2. morph: one cloud, several shapes ---------- */
/* A shape is a function (i, n, random) giving speck i's [x, y, z], where z (-1 to 1) makes it a little larger or smaller. */
const shapes = {
  cloud(i, n, r) { const b = () => (r() + r() + r() + r() - 2) / 2; return [b() * 1.5, b(), b()]; },
  ball(i, n, r) { const z = r() * 2 - 1, a = r() * 6.28318, s = Math.sqrt(1 - z * z) * Math.cbrt(r()) * .6; return [Math.cos(a) * s, Math.sin(a) * s, z]; },
  ring(i, n, r) { const a = r() * 6.28318, d = .7 + (r() + r() - 1) * .08; return [Math.cos(a) * d, Math.sin(a) * d, r() * 2 - 1]; },
  spiral(i, n, r) { const u = Math.sqrt(r()), a = u * 7 + (r() < .5 ? 0 : 3.14159) + (r() + r() - 1) * .7; return [Math.cos(a) * u * .85, Math.sin(a) * u * .6, r() * 2 - 1]; }
};
const MO_VERT = `#version 300 es
precision highp float;
layout(location=0) in vec3 a0;layout(location=1) in vec3 a1;layout(location=2) in vec3 a2;layout(location=3) in vec3 a3;
uniform float uT,uAspect,uPx,uGlow,uSize;uniform vec3 uCol;out vec4 vCol;
float e(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
void main(){vec3 p=mix(mix(mix(a0,a1,e(uT)),a2,e(uT-1.)),a3,e(uT-2.));gl_Position=vec4(p.x/uAspect,p.y,0.,1.);gl_PointSize=uSize*(1.+.35*p.z)*uPx;vCol=vec4(uCol,uGlow*(.75+.5*fract(float(gl_VertexID)*.618)));}`;
const MO_FRAG = `#version 300 es
precision highp float;
in vec4 vCol;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a=min(1.,vCol.a)*(1.-r*r);o=vec4(vCol.rgb*a,a*.75);}`;
/* shapes: 2 to 4 names or functions. colors: one for each. ms: how long one change takes. go(k) moves to shape k; set(t) is for a slider. */
function morph(box, { shapes: list, colors, count = 12000, size = 6, glow = .5, ms = 700, seed = 1, calm }) {
  const n = list.length; if (n < 2 || n > 4) throw new Error('Specks: a morph has 2 to 4 shapes');
  const P = new Float32Array(count * 12), made = list.map((s, k) => [typeof s === 'string' ? shapes[s] : s, random(seed + k * 97)]), C = list.map((_, k) => rgb((colors || ['#FFFFFF'])[Math.min(k, (colors || [0]).length - 1)]));
  for (let i = 0; i < count; i++) for (let k = 0; k < 4; k++) { if (k < n) P.set(made[k][0](i, count, made[k][1]), i * 12 + k * 3); else P.copyWithin(i * 12 + k * 3, i * 12 + (n - 1) * 3, i * 12 + n * 3); }
  let t = 0, to = null, from = 0, gone = 0;
  const place = (i, v = t) => { const k = Math.min(2, Math.floor(v)), u = ease(v - k), a = i * 12 + k * 3; return [mix(P[a], P[a + 3], u), mix(P[a + 1], P[a + 4], u)]; };
  const S = stage(box, { calm, moving: () => to !== null, tick(dt) { gone += dt * 1000; const u = Math.min(1, gone / (ms * Math.max(1, Math.abs(to - from)))); t = mix(from, to, u); if (u >= 1) { t = to; to = null; } },
    chip: { vert: MO_VERT, frag: MO_FRAG, P, names: ['uT', 'uAspect', 'uPx', 'uGlow', 'uSize', 'uCol'] },
    paint({ view, g, W, H, aspect, share }) { const k = Math.min(n - 2, Math.floor(t)), col = mix3(C[k], C[k + 1], ease(t - k));
      if (view) { const { gl, U } = view; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(U.uT, t); gl.uniform1f(U.uAspect, aspect); gl.uniform1f(U.uPx, H / 560 * Math.pow(1 / share, .25)); gl.uniform1f(U.uGlow, glow * Math.sqrt(1 / share)); gl.uniform1f(U.uSize, size); gl.uniform3fv(U.uCol, col); gl.drawArrays(gl.POINTS, 0, Math.round(count * share)); }
      else { g.fillStyle = css(col); for (let i = 0; i < Math.min(400, count); i++) { const p = place(i); g.beginPath(); g.arc((p[0] / aspect + 1) / 2 * W, (1 - p[1]) / 2 * H, H / 140, 0, 7); g.fill(); } } } });
  const set = v => { to = null; t = Math.max(0, Math.min(n - 1, v)); S.paint(); };
  return { stop: S.stop, calm: S.calm, place, set, state: () => ({ ...S.state(), t }), go(k) { k = Math.max(0, Math.min(n - 1, Math.round(k))); if (S.isCalm()) return set(k); from = t; to = k; gone = 0; S.paint(); } };
}

/* ---------- 3. live: the app places every speck ---------- */
/* Fill data with 8 numbers a speck: x, y and radius in pixels, how solid (0 to 1), red, green, blue (0 to 1), and which
   picture (-1 is a plain round dot). Then draw(n) gives back a canvas to lay into the app's own picture, in the order the
   specks were written. If the chip is missing or taken away the plain version carries on from the next draw; canvas changes
   then, so always use what draw() returns. */
const LV_VERT = `#version 300 es
precision highp float;
layout(location=0) in vec4 aAt;layout(location=1) in vec4 aCol;uniform vec2 uBox;uniform float uDpr;
out vec2 vAt;flat out vec4 vCol;flat out float vR,vPic;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float pad=aCol.w<0.?1./uDpr:0.;vAt=q*(aAt.z+pad);vR=aAt.z;vPic=aCol.w;vCol=vec4(aCol.rgb,aAt.w);vec2 p=(aAt.xy+vAt)/uBox*2.-1.;gl_Position=vec4(p.x,-p.y,0.,1.);}`;
const LV_FRAG = `#version 300 es
precision highp float;
in vec2 vAt;flat in vec4 vCol;flat in float vR,vPic;uniform float uDpr,uTiles;uniform sampler2D uPics;out vec4 o;
void main(){vec2 uv=vAt/vR*.5+.5;vec4 pic=texture(uPics,vec2((clamp(uv.x,.002,.998)+max(vPic,0.))/uTiles,uv.y));
  if(vPic>=0.){o=pic*vCol.a;return;}
  float a=clamp((vR-length(vAt))*uDpr+.5,0.,1.)*min(1.,vR*uDpr*2.)*vCol.a;o=vec4(vCol.rgb*a,a);}`;
function live({ max, dpr = 3, onLost }) {
  const data = new Float32Array(max * 8), dots = new Map(); let canvas = document.createElement('canvas'), view = null, g = null, tex = null, w = 1, h = 1, r = 1, tiles = 1, art = null, off = false;
  const plain = () => { if (off) return; if (view) { view.free(); view = null; } canvas = document.createElement('canvas'); g = canvas.getContext('2d'); size(w, h); if (onLost) onLost(); };
  function size(W, H) { w = W; h = H; r = ratio(dpr); if (view) view.size(w, h); else { const a = Math.max(1, Math.round(w * r)), b = Math.max(1, Math.round(h * r)); if (canvas.width !== a || canvas.height !== b) { canvas.width = a; canvas.height = b; } } }
  /* pictures for specks seen close up: one canvas holding `n` square tiles side by side */
  function pics(c, n) { art = c; tiles = n; if (!view) return; const { gl, U } = view; gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.uniform1f(U.uTiles, n); }
  const dot = (a, b, c) => { const k = (Math.round(a * 255) << 16) + (Math.round(b * 255) << 8) + Math.round(c * 255); let s = dots.get(k); if (!s) { if (dots.size > 256) dots.clear(); s = document.createElement('canvas'); s.width = s.height = 32; const q = s.getContext('2d'); q.fillStyle = css([a, b, c]); q.beginPath(); q.arc(16, 16, 15.5, 0, 7); q.fill(); dots.set(k, s); } return s; };
  function draw(n) { n = Math.min(n, max); stats.draws++;
    if (view) { const { gl, U } = view; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(U.uBox, w, h); gl.uniform1f(U.uDpr, r); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 8); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); return canvas; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.setTransform(r, 0, 0, r, 0, 0);
    for (let k = 0; k < n * 8; k += 8) { const x = data[k], y = data[k + 1], e = data[k + 2], t = data[k + 7]; if (!(data[k + 3] > 0)) continue; g.globalAlpha = Math.min(1, data[k + 3]);
      if (t < 0) g.drawImage(dot(data[k + 4], data[k + 5], data[k + 6]), x - e, y - e, 2 * e, 2 * e); else if (art) { const s = art.height; g.drawImage(art, t * s, 0, s, s, x - e, y - e, 2 * e, 2 * e); } }
    g.globalAlpha = 1; return canvas; }
  view = chip(canvas, { vert: LV_VERT, frag: LV_FRAG, P: data, names: ['uBox', 'uDpr', 'uTiles', 'uPics'], attribs: [4, 4], each: true, clear: true, depth: false, dpr }, plain);
  if (view) { const { gl, U } = view; tex = view.keep(gl.createTexture(), 'deleteTexture'); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.generateMipmap(gl.TEXTURE_2D); gl.uniform1f(U.uTiles, 1); gl.uniform1i(U.uPics, 0); }
  else { canvas = document.createElement('canvas'); g = canvas.getContext('2d'); }
  return { data, size, pics, draw, mode: () => view ? 'chip' : 'plain', canvas: () => canvas, free() { off = true; if (view) view.free(); view = null; } };
}

const api = window.Specks = { VERSION: '1.0.0', stats, DPR, SLOW, random, ease, rgb, chip, effect, at, LAYER, shapes, morph, live, presets: {} };
})();
