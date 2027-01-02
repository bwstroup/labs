"""Makes world.json and usa.json, the plain map shown when no pictures can load, and the state lines and names.
Source: Natural Earth (public domain), https://www.naturalearthdata.com. Needs: pip install pyshp shapely
Usage: python3 build_map.py FOLDER, where FOLDER holds the unzipped Natural Earth downloads."""
import json, sys, pathlib, shapefile
from shapely.geometry import shape, mapping
src, here = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent
def rows(name):
    with shapefile.Reader(str(src / name / name), encoding='utf-8') as r:
        for s in r.iterShapeRecords():
            if s.shape.shapeType == 0: continue
            yield shape(s.shape.__geo_interface__), {k.lower(): v for k, v in s.record.as_dict().items()}
def rnd(c, n): return [rnd(x, n) for x in c] if isinstance(c[0], (list, tuple)) else [round(c[0], n), round(c[1], n)]
def feat(g, n, tol, **p):
    g = mapping(g.simplify(tol)); return {'type': 'Feature', 'properties': p, 'geometry': {'type': g['type'], 'coordinates': rnd(g['coordinates'], n)}}
def save(name, fs): 
    f = here / name; f.write_text(json.dumps({'type': 'FeatureCollection', 'features': fs}, separators=(',', ':'), ensure_ascii=False)); print(name, len(fs), f.stat().st_size)
world = [feat(g, 2, .06, kind='land') for g, p in rows('ne_50m_land') if g.area > .02]
world += [feat(g, 2, .04, kind='lake') for g, p in rows('ne_50m_lakes') if g.area > .15]
save('world.json', world)
usa = []
for g, p in rows('ne_50m_admin_1_states_provinces_lakes'):
    if p['adm0_a3'] != 'USA': continue
    usa.append(feat(g, 3, .012, kind='state'))
    usa.append({'type': 'Feature', 'properties': {'kind': 'state-name', 'name': p['name']}, 'geometry': {'type': 'Point', 'coordinates': [round(p['longitude'], 2), round(p['latitude'], 2)]}})
want = {'Ohio', 'Mississippi', 'Green', 'Cumberland', 'Tennessee', 'Missouri', 'Wabash', 'Kentucky'}
for n in ('ne_10m_rivers_lake_centerlines', 'ne_10m_rivers_north_america'):
    for g, p in rows(n):
        x, y = g.centroid.x, g.centroid.y
        if p.get('name') in want and -113 < x < -77 and 28 < y < 49 and not (p['name'] == 'Green' and x < -95):
            usa.append(feat(g, 3, .012, kind='river', name=p['name'] + ' River'))
save('usa.json', usa)
