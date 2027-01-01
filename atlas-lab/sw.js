/* Keeps Atlas Lab's own files on the iPad, so a case still opens and plays with the internet off.
   The newest file always wins when there is internet. Only files on this website are kept:
   Esri does not allow its pictures to be stored, so no other website's requests are touched here. */
const STORE = 'atlas-lab-v2';
const FILES = ['./', 'atlas.css', 'app.js', 'globe.js', 'places.json', 'map/world.json', 'map/usa.json', 'cases/index.json', 'cases/01-the-whole-hole.json',
  'images/host-side.webp', 'images/host-surprised.webp', 'images/host-happy.webp', 'images/host-grumpy.webp', 'images/mammoth-cave-broadway.jpg', 'images/visitor-center-area-map.png',
  '../shared/engine/v1/tokens.css', '../shared/vendor/maplibre/maplibre-gl.css', '../shared/vendor/maplibre/maplibre-gl.mjs', '../shared/vendor/maplibre/maplibre-gl-worker.mjs'].map(f => new URL(f, location.href).href);
addEventListener('install', e => e.waitUntil(caches.open(STORE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'no-cache'})))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('atlas-lab-') && k !== STORE).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url), name = u.origin + u.pathname;
  if (e.request.method !== 'GET' || !FILES.includes(name)) return;
  e.respondWith((async () => {
    const store = await caches.open(STORE);
    try {
      const res = await fetch(e.request, {signal: AbortSignal.timeout(8000)});
      if (!res.ok) throw 0;
      e.waitUntil(store.put(name, res.clone()));
      return res;
    } catch { return await store.match(name) || Response.error(); }
  })());
});
