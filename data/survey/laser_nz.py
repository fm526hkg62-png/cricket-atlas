"""The height of every New Zealand ground from the 1 m laser surveys (Toitu Te Whenua Land Information New Zealand, CC BY 4.0): the middle value within 60 m of the pin.
usage: laser_nz.py [ids]   adds to laser_nz.json {id: [height, survey, its folder]}; a ground already there is not fetched again. Needs rasterio and pyproj."""
import csv, json, os, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np, rasterio
from rasterio.windows import from_bounds
from laser import B, T
from geo import CACHE, HERE, ROOT
OUT = os.path.join(HERE, 'laser_nz.json')

def get(u):
    for k in range(5):
        try: return json.load(urllib.request.urlopen(u, timeout=30))
        except Exception: time.sleep(1 + k)
    raise IOError(u)

def kept(name, make):
    p = os.path.join(CACHE, name)
    if not os.path.exists(p): json.dump(make(), open(p, 'w'))
    return json.load(open(p))

def many(f, x):
    with ThreadPoolExecutor(12) as ex: return list(ex.map(f, x))

def surveys():
    L = [l['href'][2:] for l in get(B + 'catalog.json')['links'] if l['rel'] == 'child' and '/dem_1m/2193/' in l['href']]
    return [(h, c['title'], c['extent']['spatial']['bbox'], [l['href'][2:] for l in c['links'] if l['rel'] == 'item']) for h, c in zip(L, many(lambda h: get(B + h), L))]

def one(g):
    lon, lat = float(g['lon']), float(g['lat']); near = lambda b: b[0] <= lon <= b[2] and b[1] <= lat <= b[3]; e, n = T.transform(lon, lat)
    for h, title, boxes, items in sorted((s for s in kept('linz-list.json', surveys) if any(map(near, s[2]))), key=lambda s: len(s[3])):   # the smallest survey first
        base = B + h.rsplit('/', 1)[0] + '/'
        for name, b in kept('linz-' + h.replace('/', '_'), lambda: many(lambda x: (x, get(base + x)['bbox']), items)):
            if near(b):
                with rasterio.open(base + name[:-5] + '.tiff') as d: a = d.read(1, window=from_bounds(e - 60, n - 60, e + 60, n + 60, d.transform)).astype(float); a[a == d.nodata] = np.nan
                r, c = np.mgrid[0:a.shape[0], 0:a.shape[1]]; a = a[np.hypot(r - 59.5, c - 59.5) <= 60] if a.shape == (120, 120) else a
                if np.isfinite(a).mean() > .6: return g['id'], [round(float(np.nanmedian(a)), 1), title + ', Land Information New Zealand, CC BY 4.0', h.replace('dem_1m/2193/collection.json', '')]
    return g['id'], None

if __name__ == '__main__':
    have = json.load(open(OUT)) if os.path.exists(OUT) else {}
    kept('linz-list.json', surveys)
    for g in csv.DictReader(open(os.path.join(ROOT, 'site/data/grounds.csv'), encoding='utf-8')):
        if g['country'] != 'New Zealand' or g['id'] in have or sys.argv[1:] and g['id'] not in sys.argv: continue
        i, v = one(g); print(i, v, flush=True)
        if v: have[i] = v; json.dump(dict(sorted(have.items())), open(OUT, 'w'), indent=0, ensure_ascii=False)
