/* The globe: pictures, the Esri key, the plain map, the pin and the line. It knows nothing about cases.
   The picture and key rules come from briefs/atlas-lab-build-note.md, sections 2 and 3. */
const VENDOR = new URL('../shared/vendor/maplibre/', import.meta.url).href, RELEASE = '?v=6.23.1';
const ESRI_HOST = 'ibasemaps-api.arcgis.com';
const ESRI = `https://${ESRI_HOST}/arcgis/rest/services/World_Imagery/MapServer`;
export const TEXT = {
  noKey: 'Showing the free pictures. A grown-up can add the Esri key for sharper ones.',
  refused: "The Esri key didn't work. It may have run out or been copied wrong. Showing the free pictures.",
  other: "Esri's pictures aren't loading right now. Showing the free pictures.",
  offline: 'No internet, so this is a plain map. You can keep playing. For the pictures, check the Wi-Fi, then tap Try again.',
  freeDown: "The pictures aren't loading right now, so this is a plain map. You can keep playing. Wait a minute, then tap Try again."
};
/* MapLibre asks for pictures one level deeper than its own zoom, because these are 256-pixel tiles. */
const PICTURES = {
  esri: {tiles: [`${ESRI}/tile/{z}/{y}/{x}`], maxzoom: 19},
  // EOX 2016: whole Earth, CC BY 4.0. 2017 is blank outside Europe and North Africa; 2018 and later are not free for commercial use.
  world: {tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'], maxzoom: 14},
  us: {tiles: ['https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}'], maxzoom: 16, minzoom: 9, bounds: [-125, 24.4, -66.9, 49.4]}
};
const SETS = {esri: ['esri'], free: ['world', 'us'], plain: []};
const CREDITS = {
  free: 'EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016), CC BY 4.0 · USGS The National Map',
  plain: 'Plain map: Natural Earth'
};

/* ---------- The key: kept only in this browser, never shown, never printed ---------- */
const KEY = 'atlas-lab.esri-key.v1', ENDS = 'atlas-lab.esri-key-ends.v1';
const read = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
const write = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); return true; } catch { return false; } };
let key = read(KEY), kept = true;
export const esriKey = {
  get saved() { return !!key; },
  get kept() { return kept; },
  get lastFour() { return key.slice(-4); },
  get ends() { return read(ENDS); },
  set ends(v) { write(ENDS, v); },
  save(v) { key = v; kept = write(KEY, v); },
  remove() { key = ''; write(KEY, ''); write(ENDS, ''); }
};
/* Adds the key to Esri requests only, so it is never part of the map style. */
function addKey(url) {
  const u = new URL(url, location.href);
  if (u.hostname === ESRI_HOST && key) u.searchParams.set('token', key);
  return {url: u.href};
}
async function online() {
  if (!navigator.onLine) return false;
  try {
    await fetch(`cases/index.json?ping=${Date.now()}`, {method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(6000)});
    return true;
  } catch { return false; }
}
/* Esri answers a bad key with status 200 and the error in the body, so the body is what counts.
   Errors are dropped on purpose: their text can hold the address, and so the key. */
let esriCredits = '';
async function askEsri() {
  try {
    const res = await fetch(addKey(`${ESRI}?f=json`).url, {cache: 'no-store', signal: AbortSignal.timeout(10000)});
    if ([498, 499].includes(res.status)) return 'refused';
    const body = await res.json();
    if (body.error) return [498, 499].includes(Number(body.error.code)) ? 'refused' : 'other';
    if (!res.ok || !body.tileInfo) return 'other';
    esriCredits = ['Powered by Esri', body.copyrightText].filter(Boolean).join(' · ');
    return 'ok';
  } catch { return await online() ? 'other' : 'offline'; }
}

/* ---------- Distance and direction ---------- */
const rad = d => d * Math.PI / 180;
export function miles(a, b) {
  const s = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.min(1, Math.sqrt(s)));
}
export function heading(a, b) {
  const d = rad(b.lon - a.lon), y = Math.sin(d) * Math.cos(rad(b.lat));
  const x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(d);
  return ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][Math.round(((Math.atan2(y, x) * 180 / Math.PI + 360) % 360) / 45) % 8];
}

/* ---------- The globe ---------- */
const INK = '#1D2924', PAPER = '#F6F7F3', GLOW = '#F4A259'; // these, and the plain map's sea and land below, are the day values in design/tokens.json
const points = list => ({type: 'FeatureCollection', features: list});
const point = (lon, lat, p) => ({type: 'Feature', properties: p, geometry: {type: 'Point', coordinates: [lon, lat]}});
const line = (c, p = {}) => ({type: 'Feature', properties: p, geometry: {type: 'LineString', coordinates: c}});

/* Names are drawn as small pictures, so they need no font server and work with the internet off. */
function nameImage(map, text, small) {
  const id = (small ? 's:' : 'n:') + text;
  if (map.hasImage(id)) return id;
  const c = document.createElement('canvas'), size = small ? 14 : 17, g = c.getContext('2d'), font = `700 ${size * 2}px "Atkinson Hyperlegible",system-ui,sans-serif`;
  g.font = font;
  c.width = Math.ceil(g.measureText(text).width) + 16; c.height = size * 2 + 20;
  g.font = font; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = INK; g.fillStyle = PAPER;
  g.strokeText(text, 8, c.height / 2); g.fillText(text, 8, c.height / 2);
  map.addImage(id, g.getImageData(0, 0, c.width, c.height), {pixelRatio: 2});
  return id;
}
function gridData() {
  const f = [];
  for (let lon = -180; lon < 180; lon += 5) f.push(line(Array.from({length: 69}, (_, i) => [lon, -85 + i * 2.5]), {major: lon % 10 === 0}));
  for (let lat = -80; lat <= 80; lat += 5) f.push(line(Array.from({length: 145}, (_, i) => [-180 + i * 2.5, lat]), {major: lat % 10 === 0}));
  return points(f);
}

export async function makeGlobe({box, onMessage, onCredit, onTap}) {
  const [{Map: GlobeMap, Marker, ScaleControl, setWorkerUrl}, world, usa, places] = await Promise.all([
    import(`${VENDOR}maplibre-gl.mjs${RELEASE}`),
    ...['map/world.json', 'map/usa.json', 'places.json'].map(u => fetch(u).then(r => r.json())),
    Promise.race([document.fonts.load('700 17px "Atkinson Hyperlegible"').catch(() => {}), new Promise(r => setTimeout(r, 2500))])
  ]);
  // The saved copy of a worker file outside this folder can't be opened as a worker directly, so with no internet it is read first.
  const worker = `${VENDOR}maplibre-gl-worker.mjs${RELEASE}`;
  setWorkerUrl(await online() ? worker : URL.createObjectURL(await fetch(worker).then(r => r.blob())));
  const lat = 25, r = box.getBoundingClientRect(), none = points([]);
  const kind = k => ['==', ['get', 'kind'], k], overlay = {'line-color': PAPER, 'line-width': 1.5, 'line-opacity': .85};
  const whole = Math.log2(Math.min(r.width, r.height) * 1.14 * Math.PI / 512 * Math.cos(rad(lat))); // the whole Earth just fits
  const map = new GlobeMap({
    container: box,
    style: {version: 8, projection: {type: 'globe'},
      sources: {world: {type: 'geojson', data: world}, usa: {type: 'geojson', data: usa}, grid: {type: 'geojson', data: gridData()},
        names: {type: 'geojson', data: none}, gridnames: {type: 'geojson', data: none}, trace: {type: 'geojson', data: none}},
      layers: [
        // The plain map sits under the pictures, so a missing picture never leaves a hole.
        {id: 'sea', type: 'background', paint: {'background-color': '#CBD3CC'}},
        {id: 'land', type: 'fill', source: 'world', filter: kind('land'), paint: {'fill-color': '#2F5D4B'}},
        {id: 'lakes', type: 'fill', source: 'world', filter: kind('lake'), paint: {'fill-color': '#CBD3CC'}},
        {id: 'rivers', type: 'line', source: 'usa', filter: kind('river'), minzoom: 2.5, paint: {'line-color': '#CBD3CC', 'line-width': 3}},
        {id: 'states', type: 'line', source: 'usa', filter: kind('state'), paint: overlay},
        {id: 'grid10', type: 'line', source: 'grid', filter: ['get', 'major'], paint: overlay},
        {id: 'grid5', type: 'line', source: 'grid', filter: ['!', ['get', 'major']], minzoom: 2.5, paint: overlay},
        {id: 'trace-edge', type: 'line', source: 'trace', layout: {'line-cap': 'round'}, paint: {'line-color': INK, 'line-width': 8}},
        {id: 'trace', type: 'line', source: 'trace', layout: {'line-cap': 'round'}, paint: {'line-color': GLOW, 'line-width': 4}},
        {id: 'gridnames', type: 'symbol', source: 'gridnames', layout: {'icon-image': ['get', 'icon'], 'icon-padding': 12}},
        {id: 'statenames', type: 'symbol', source: 'names', filter: kind('state-name'), minzoom: 3.5, layout: {'icon-image': ['get', 'icon']}},
        {id: 'dots', type: 'circle', source: 'names', filter: ['==', ['get', 'dot'], true], paint: {'circle-radius': 6, 'circle-color': PAPER, 'circle-stroke-color': INK, 'circle-stroke-width': 2}},
        {id: 'cities', type: 'symbol', source: 'names', filter: kind('place'), minzoom: 3.5, layout: {'icon-image': ['get', 'icon'], 'icon-allow-overlap': true,
          'icon-anchor': ['case', ['get', 'dot'], 'left', 'center'], 'icon-offset': ['case', ['get', 'dot'], ['literal', [8, 0]], ['literal', [0, 0]]]}}
      ]},
    center: [-40, lat],
    zoom: whole,
    minZoom: -1, maxZoom: 20, attributionControl: false, dragRotate: false, touchPitch: false, transformRequest: addKey
  });
  map.touchZoomRotate.disableRotation();
  map.keyboard.disableRotation();
  map.addControl(new ScaleControl({maxWidth: 140, unit: 'imperial'}), 'top-left');
  map.getCanvas().setAttribute('aria-label', 'Globe. Drag to turn it, pinch to go closer, tap to drop your pin.');
  await new Promise(ok => map.once('load', ok));

  /* Which pictures are on the globe */
  let showing = 'plain', run = 0, failed = 0, looking = false, marks = {};
  const see = (id, on) => map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none');
  function drawLines() {
    const plain = showing === 'plain';
    see('states', plain || !!marks.states); see('rivers', plain || !!marks.riverLines);
    for (const id of ['grid10', 'grid5', 'gridnames']) see(id, !!marks.grid);
  }
  function show(set) {
    for (const id of Object.keys(PICTURES)) if (map.getSource('p-' + id)) { map.removeLayer('p-' + id); map.removeSource('p-' + id); }
    for (const id of SETS[set]) {
      map.addSource('p-' + id, {type: 'raster', tileSize: 256, ...PICTURES[id]});
      map.addLayer({id: 'p-' + id, type: 'raster', source: 'p-' + id, paint: {'raster-fade-duration': 0}}, 'rivers');
    }
    showing = set; failed = 0;
    onCredit(set === 'esri' ? esriCredits : CREDITS[set]);
    drawLines();
    box.dataset.pictures = set;
  }
  /* Decides the pictures from scratch: on opening, Save, Check key, Remove key, Try again, and when the internet returns. */
  async function begin() {
    const mine = ++run, answer = key ? await askEsri() : await online() ? 'noKey' : 'offline';
    if (mine !== run) return null;
    show(answer === 'ok' ? 'esri' : answer === 'offline' ? 'plain' : 'free');
    onMessage(answer === 'ok' ? '' : TEXT[answer], answer === 'offline');
    return answer;
  }
  /* Three pictures failing in one view counts as "failing". One check, then the switch; no more tries after that. */
  map.on('movestart', () => { failed = 0; });
  map.on('error', async e => { // handled here so that MapLibre does not print the failed address, which holds the key
    if (!e.sourceId?.startsWith('p-') || ++failed < 3 || looking) return;
    looking = true;
    const mine = run, was = showing, answer = was === 'esri' ? await askEsri() : await online() ? 'online' : 'offline';
    looking = false;
    if (mine !== run || was !== showing) return;
    if (answer === 'offline') { show('plain'); onMessage(TEXT.offline, true); }
    else if (was === 'esri') { show('free'); onMessage(answer === 'refused' ? TEXT.refused : TEXT.other, false); }
    else if (e.sourceId === 'p-world') { show('plain'); onMessage(TEXT.freeDown, true); }
  });
  addEventListener('offline', () => { run++; show('plain'); onMessage(TEXT.offline, true); });
  addEventListener('online', begin);

  /* Pin */
  let pin = null, pinOn = false;
  const at = p => ({lat: p.lat, lon: ((p.lng + 540) % 360) - 180});
  function setPin(p) {
    if (!p) { pin?.remove(); pin = null; return; }
    if (!pin) {
      const el = document.createElement('div');
      el.innerHTML = '<svg role="img" aria-label="Your pin" width="40" height="52" viewBox="0 0 40 52"><path d="M20 51 L6 25 A16 16 0 1 1 34 25 Z" fill="#F4A259" stroke="#1D2924" stroke-width="2"/><circle cx="20" cy="18" r="6" fill="#1D2924"/></svg>';
      el.className = 'pin';
      pin = new Marker({element: el, anchor: 'bottom', draggable: true}).setLngLat([p.lon, p.lat]).addTo(map);
      pin.on('dragend', () => onTap(at(pin.getLngLat())));
    } else pin.setLngLat([p.lon, p.lat]);
    pin.setDraggable(pinOn);
  }
  map.on('click', e => { if (pinOn) { const p = at(e.lngLat.wrap()); setPin(p); onTap(p); } });

  /* The line, drawn with a finger from one place to another */
  let job = null;
  const draw = c => map.getSource('trace').setData(c ? points([line(c)]) : none);
  const near = (e, p) => { const q = map.project([p.lon, p.lat]); return Math.hypot(q.x - e.point.x, q.y - e.point.y) < 44; };
  const start = e => { if (job && !job.done && (!e.points || e.points.length === 1)) { job.on = near(e, job.from); if (job.on) job.path = [[job.from.lon, job.from.lat]]; else job.say('start'); } };
  const go = e => { if (!job?.on) return; job.path.push([e.lngLat.lng, e.lngLat.lat]); draw(job.path); };
  const stop = e => { if (!job?.on) return; job.on = false; if (e.type !== 'touchcancel' && near(e, job.to)) finishLine(); else { draw(null); job.say('end'); } };
  const finishLine = () => { const j = job; j.done = true; draw([[j.from.lon, j.from.lat], [j.to.lon, j.to.lat]]); map.dragPan.enable(); j.say('done'); };
  map.on('mousedown', start); map.on('touchstart', start); map.on('mousemove', go); map.on('touchmove', go);
  map.on('mouseup', stop); map.on('touchend', stop); map.on('touchcancel', stop);

  return {
    begin, setPin, finishLine, whole, map,
    get plain() { return showing === 'plain'; },
    /* marks: {states, stateNames, riverLines, grid, cities:[names], rivers:[names], spots:[{name,lat,lon,dot}]} */
    setMarks(m = {}) {
      marks = m;
      const named = [...(m.cities || []), ...(m.rivers || [])].map(n => places.find(p => p.name === n)).map(p => ({...p, dot: !p.river}));
      const f = [...named, ...(m.spots || [])].map(p => point(p.lon, p.lat, {kind: 'place', dot: !!p.dot, icon: nameImage(map, p.name)}));
      if (m.stateNames) for (const s of usa.features) if (s.properties.kind === 'state-name') f.push(point(...s.geometry.coordinates, {kind: 'state-name', icon: nameImage(map, s.properties.name, true)}));
      map.getSource('names').setData(points(f));
      if (m.grid && !map.hasImage('s:0°')) {
        const g = [];
        for (let a = -80; a <= 80; a += 5) for (let o = -177.5; o < 180; o += 10) g.push(point(o, a, {icon: nameImage(map, a ? `${Math.abs(a)}°${a > 0 ? 'N' : 'S'}` : '0°', true)}));
        for (let o = -180; o < 180; o += 5) for (let a = -72.5; a < 80; a += 10) g.push(point(o, a, {icon: nameImage(map, o ? `${Math.abs(o)}°${o === -180 ? '' : o > 0 ? 'E' : 'W'}` : '0°', true)}));
        map.getSource('gridnames').setData(points(g));
      }
      drawLines();
    },
    allowPin(on) { pinOn = on; pin?.setDraggable(on); },
    trace(from, to, say) { draw(null); map.dragPan.disable(); job = {from, to, say}; },
    endTrace(keep) { job = null; map.dragPan.enable(); if (!keep) draw(null); },
    /* Flies so that the spot lands in the part of the frame the card does not cover. */
    go(view, padding, slow = 1600) {
      const v = {center: [view.lon, view.lat], zoom: view.zoom, padding};
      map.stop();
      matchMedia('(prefers-reduced-motion: reduce)').matches ? map.jumpTo(v) : map.flyTo({...v, duration: slow, essential: true});
    },
    fit(a, b, padding) {
      const c = map.cameraForBounds([[Math.min(a.lon, b.lon), Math.min(a.lat, b.lat)], [Math.max(a.lon, b.lon), Math.max(a.lat, b.lat)]], {padding: 70});
      const el = map.getContainer(), share = Math.min((el.clientWidth - padding.left - padding.right) / el.clientWidth, (el.clientHeight - padding.top - padding.bottom) / el.clientHeight);
      this.go({lat: (a.lat + b.lat) / 2, lon: (a.lon + b.lon) / 2, zoom: Math.min(7, (c?.zoom ?? 6) + Math.log2(share))}, padding);
    }
  };
}
