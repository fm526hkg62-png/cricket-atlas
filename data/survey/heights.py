"""The height of every ground above the sea, steadily: the middle value within 60 m of the ground, not the one value at its pin.
The source goes by country, after a test on 37 New Zealand grounds with laser heights: Copernicus is 0.3 m out as a rule and 1.8 m at most, the open tiles 4.9 m as a rule and 17.3 m at most.
  England      the open terrain tiles, which hold the Environment Agency's laser heights there
  New Zealand  laser heights (laser_nz.json, made by laser_nz.py), but Marton, where no laser survey was found: Copernicus
  Australia    Geoscience Australia's 5 m laser model where it covers the ground (laser_au.json, made by laser_au.py)
  elsewhere    Copernicus DEM GLO-30 (30 m, measured from space 2010 to 2015; stands and trees count as ground, so a stadium is looked at)
LOOKED holds what was decided by eye. usage: heights.py [ids]   writes heights.json (with ids: only these entries, the others stay as they were passed), which air.py and terrain.py read, and prints what to look at. Needs rasterio."""
import csv, json, math, os, sys
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
import numpy as np
from geo import CACHE, HERE, ROOT, SURVEYS, load, per_degree, tag
from terrain import Z, get, height
P60 = np.array([(e, n) for e in range(-60, 61, 4) for n in range(-60, 61, 4) if math.hypot(e, n) <= 60])
COP = os.path.join(CACHE, 'cop'); R = 200
# looked at in the aerial picture with the values written on it: the height taken (None: left blank) and why
LOOKED = {
    'ellis-park-stadium-johannesburg': (1705.2, 'the values within 40 m; the rest are stands'),
    'new-wanderers-stadium-johannesburg': (1617.2, 'the values within 40 m; the rest are stands'),
    'loftus-versfeld-pretoria': (1349.6, 'the values within 40 m; the rest are stands'),
    'albert-park-durban': (7.0, 'the values on the open field; the rest are trees'),
    'cardiff-arms-park-cardiff': (6.0, 'the values on the open field; the rest are stands'),
    'jawaharlal-nehru-stadium-kochi': (4.0, 'the level just outside the stadium; the east half of the field reads falsely low'),
    'moses-mabhida-stadium-durban': (4.0, 'the values on the field without those below the sea'),
    'sylhet-academy-ground-sylhet': (29.4, 'the level just outside the field, on which the survey differs by 18 m'),
    # the laser shows the mounds of the golf course that lay here, Copernicus was measured from 2010 to 2015; no level in the project papers that could be read
    'perth-stadium-perth': (None, 'The height surveys here were made before the stadium was finished, so the height of its field is not known.'),
    'town-yallourn': (None, 'The town and its oval were dug away for an open coal mine, so the height of the ground is not known.'),
    'sturge-park-plymouth-montserrat': (None, 'The volcano buried the ground in 1997, so its height in the days of play is not known.')}
# looked at and left as the middle value within 60 m: a natural slope, or a few high trees or stands that do not move it
FAIR = ['old-wanderers-johannesburg', 'narendra-modi-stadium-ahmedabad', 'alexandra-memorial-ground-umzinto', 'asylum-ground-yarra-bend', 'berea-park-pretoria', 'central-college-ground-bengaluru', 'everest-cricket-club-ground-georgetown',
        'gardens-oval-benalla', 'ian-healy-oval-brisbane', 'indira-priyadarshini-stadium-visakhapatnam', 'lower-domain-ground-hobart', 'officers-club-ground-pretoria', 'town-candelo', 'wattle-flat-castlemaine', 'woodhouse-hill-ground-leeds', 'marton-park-marton']

def values(lon, lat, pts):
    a, b = per_degree(lat); n = 2 ** Z * 256; x = (lon + pts[:, 0] / b + 180) / 360 * n - .5; la = np.radians(lat + pts[:, 1] / a); y = (1 - np.arcsinh(np.tan(la)) / math.pi) / 2 * n - .5
    i, j = np.floor(x).astype(int), np.floor(y).astype(int); u, v = x - i, y - j; M = {(p, q): get(p, q) for p in range(i.min() // 256, (i.max() + 1) // 256 + 1) for q in range(j.min() // 256, (j.max() + 1) // 256 + 1)}
    def h(p, q):
        o = np.empty(len(p))
        for t, m in M.items():
            k = (p // 256 == t[0]) & (q // 256 == t[1]); o[k] = m[q[k] % 256, p[k] % 256]
        return o
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v

def place(g):
    f = os.path.join(SURVEYS, g['id'] + '.json'); return load(g['id'])['centre'] if os.path.exists(f) else (float(g['lon']), float(g['lat']))

def fetch(g):
    """cut the square round the ground out of the Copernicus sheet, 200 m each way, once"""
    import rasterio
    from rasterio.windows import from_bounds
    p = os.path.join(COP, tag(g['id']) + '.npy')
    if os.path.exists(p): return
    lon, lat = place(g); la, lo = math.floor(lat), math.floor(lon); a, b = per_degree(lat)
    n = f"Copernicus_DSM_COG_10_{'N' if la >= 0 else 'S'}{abs(la):02d}_00_{'E' if lo >= 0 else 'W'}{abs(lo):03d}_00_DEM"
    with rasterio.open(f'https://copernicus-dem-30m.s3.amazonaws.com/{n}/{n}.tif') as d:
        np.save(p, d.read(1, window=from_bounds(lon - R / b, lat - R / a, lon + R / b, lat + R / a, d.transform), boundless=True).astype(float))

def cop(i, r=60):
    """the Copernicus values within r metres"""
    v = np.load(os.path.join(COP, tag(i) + '.npy')); k, m = v.shape; y, x = np.mgrid[0:k, 0:m]
    return v[np.hypot((x - (m - 1) / 2) * 2 * R / m, (y - (k - 1) / 2) * 2 * R / k) <= r]

if __name__ == '__main__':
    os.makedirs(COP, exist_ok=True); G = list(csv.DictReader(open(os.path.join(ROOT, 'site/data/grounds.csv'), encoding='utf-8'))); F = os.path.join(HERE, 'heights.json'); OLD = json.load(open(F)) if sys.argv[1:] else {}; ALL = [g['id'] for g in G]; G = [g for g in G if not sys.argv[1:] or g['id'] in sys.argv]
    with ProcessPoolExecutor(20) as ex: list(ex.map(fetch, G, chunksize=4))
    with ThreadPoolExecutor(12) as ex: tiles = dict(zip([g['id'] for g in G], ex.map(lambda g: (values(*place(g), P60), float(height(*place(g)))), G)))
    laser = json.load(open(os.path.join(HERE, 'laser_nz.json'))) | {i: [h, 'ga'] for i, (share, h) in json.load(open(os.path.join(HERE, 'laser_au.json'))).items() if h is not None}; H = {}; look = 0
    for g in G:
        i, land = g['id'], g['country']; t, pin = tiles[i]; c = cop(i); q = np.percentile(c, [0, 25, 50, 75, 100]); near = float(np.median(cop(i, 40)))
        if i in laser: v, src = laser[i][0], laser[i][1]
        elif land == 'England': v, src = float(np.median(t)), 'terrain'
        else: v, src = float(q[2]), 'copernicus'
        doubt = land == 'England' and (np.ptp(np.percentile(t, [25, 75])) > 5 or t.min() < -5) or src == 'copernicus' and (q[3] - q[1] > 4 or q[4] - q[0] > 8 or abs(near - q[2]) > 1 or q[0] < 0)
        H[i] = {'height': round(v, 1), 'source': src, 'before': round(pin, 1)}
        if i in LOOKED: H[i] = {**H[i], 'height': LOOKED[i][0], 'note' if LOOKED[i][0] is None else 'looked': LOOKED[i][1]}
        elif doubt and i not in FAIR: look += 1; print(i, land, '| Copernicus', *q.round(1), '40 m', round(near, 1), '| tiles', round(float(np.median(t)), 1), 'pin', round(pin, 1))
    H = {i: H.get(i) or OLD[i] for i in ALL}; json.dump(H, open(F, 'w'), indent=0, ensure_ascii=False)
    K = [(i, h) for i, h in H.items() if h['height'] is not None]; print('by source', {s: sum((h['source'] if h['source'] in ('terrain', 'copernicus') else 'laser') == s for _, h in K) for s in ('terrain', 'laser', 'copernicus')}, 'crossed 500 m', [(i, h['before'], h['height']) for i, h in K if (h['before'] >= 500) != (h['height'] >= 500)])
    print('still to look at', look, '; changed by more than 3 m', sum(h['height'] is not None and abs(h['height'] - h['before']) > 3 for h in H.values()), 'of', len(H))
