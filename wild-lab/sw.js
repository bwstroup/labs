/* Keeps the "What Plant Is This?" station and its photos on the device, so it works on a trail without a signal.
   It is set up the first time the station opens (plantid.js), not when Wild Lab opens. Other stations' photos are not saved.
   The version in this file's address comes from BATON.md, so each release saves a complete fresh set and then removes the old one. */
const V = new URL(location.href).searchParams.get('v') || 'dev';
const PREFIX = 'wildlab-plantid-', CACHE = PREFIX + V;
const FILES = ['plant-data.js', 'plant-photos.js', 'plantid.js', 'plantid.css'].map(f => `${f}?v=${V}`);
importScripts(FILES[0], FILES[1]);
const PAGE = './';
const PHOTOS = [...new Set([
  ...self.WILD_PLANTS.plants.flatMap(p => p.photos), ...self.WILD_PLANTS.safety.map(s => s.photo),
  ...self.WILD_PLANTS.questions.flatMap(q => q.opts.map(o => o.photo).filter(Boolean)),
])].map(id => `img/${id}.webp`);
const FONTS = 'https://fonts.googleapis.com/css2?family=Young+Serif&family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&display=swap';
const isFont = u => u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';

async function saveFonts(cache) {   // nice to have: without them the station uses the device's own fonts
  const css = await fetch(FONTS, { mode: 'cors' }); if (!css.ok) return;
  await cache.put(FONTS, css.clone());
  const files = [...new Set((await css.text()).match(/https:\/\/fonts\.gstatic\.com\/[^)'"]+/g) || [])];
  await Promise.allSettled(files.map(f => cache.add(f)));
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll([PAGE, ...FILES, ...PHOTOS, 'apple-touch-icon.png', 'plant-icon.png'].map(u => new Request(u, { cache: 'reload' })));
  await saveFonts(cache).catch(() => {});
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

/* The page: the network first, so a new version shows up at once; the saved copy if there is no answer in 4 seconds. */
async function page(req) {
  const saved = await caches.match(PAGE, { cacheName: CACHE });
  const net = fetch(req).then(r => (r.ok || !saved ? r : saved));
  if (!saved) return net;
  return Promise.race([net.catch(() => saved), new Promise(res => setTimeout(() => res(saved), 4000))]);
}
self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url); if (req.method !== 'GET') return;
  const scope = new URL(self.registration.scope);
  if (req.mode === 'navigate') { if (u.pathname === scope.pathname || u.pathname === scope.pathname + 'index.html') e.respondWith(page(req)); return; }
  if (isFont(u) || (u.origin === location.origin && u.pathname.startsWith(scope.pathname)))
    e.respondWith(caches.match(req.url, { cacheName: CACHE }).then(hit => hit || fetch(req).catch(async err => {
      const near = await caches.match(req.url, { cacheName: CACHE, ignoreSearch: true }); if (near) return near; throw err;   // same file, other version stamp
    })));
});
