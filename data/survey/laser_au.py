"""Heights from Australia's 5 m laser model (Geoscience Australia, Digital Elevation Model of Australia derived from LiDAR, 5 metre grid, CC BY 4.0).
It covers the coast, the Murray-Darling flood plains and many towns; where it has nothing the answer holds zeros.
usage: laser_au.py [ids]   the square of 150 m each way round every Australian ground, kept in cache/laser-au/, and laser_au.json {id: [share covered, middle height within 60 m]}"""
import csv, json, math, os, sys, time, urllib.request
import numpy as np
from geo import CACHE, HERE, ROOT, per_degree, tag
B = 'https://services.ga.gov.au/gis/services/DEM_LiDAR_5m_2025/MapServer/WCSServer'; D = os.path.join(CACHE, 'laser-au'); OUT = os.path.join(HERE, 'laser_au.json'); HALF = 150; N = 60
SOURCE = 'Digital Elevation Model of Australia derived from LiDAR, 5 m grid, Geoscience Australia, CC BY 4.0'
PIN = {r['id']: (float(r['lon']), float(r['lat'])) for r in csv.DictReader(open(os.path.join(ROOT, 'site/data/grounds.csv'), encoding='utf-8')) if r['country'] == 'Australia'}
KNOWN = json.load(open(OUT)) if os.path.exists(OUT) else {}

def covered(i): return KNOWN.get(i, [0])[0] > .9

def cut(i):
    """heights on a square of 60 by 60 cells of 5 m round the pin, row 0 the northernmost; blank where the survey has nothing. Needs rasterio"""
    p = os.path.join(D, tag(i) + '.npy')
    if not os.path.exists(p):
        os.makedirs(D, exist_ok=True); lon, lat = PIN[i]; a, b = per_degree(lat); y, x = HALF / a, HALF / b
        u = f'{B}?SERVICE=WCS&VERSION=1.0.0&REQUEST=GetCoverage&COVERAGE=1&CRS=EPSG:4283&BBOX={lon - x},{lat - y},{lon + x},{lat + y}&WIDTH={N}&HEIGHT={N}&FORMAT=GeoTIFF'
        for k in range(4):
            try: d = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'ResearchFetcher/1.0'}), timeout=60).read(); assert d[:2] in (b'II', b'MM'), d[:200]; break
            except Exception:
                if k == 3: raise
                time.sleep(3)
        from rasterio.io import MemoryFile
        with MemoryFile(d) as f, f.open() as r: np.save(p, r.read(1).astype(float))
        time.sleep(.5)
    v = np.load(p); return np.where((v == 0) | (v < -100) | (v > 3000), np.nan, v)

def at(v, i, lon, lat):
    """height at a point, between the four nearest cells"""
    a, b = per_degree(PIN[i][1]); s = 2 * HALF / N; x, y = ((lon - PIN[i][0]) * b + HALF) / s - .5, (HALF - (lat - PIN[i][1]) * a) / s - .5
    x, y = min(max(x, 0), N - 1.001), min(max(y, 0), N - 1.001); c, r = int(x), int(y); x -= c; y -= r
    return v[r, c] * (1 - x) * (1 - y) + v[r, c + 1] * x * (1 - y) + v[r + 1, c] * (1 - x) * y + v[r + 1, c + 1] * x * y

def middle(v):
    y, x = np.mgrid[0:N, 0:N]; k = np.hypot(x - (N - 1) / 2, y - (N - 1) / 2) * 2 * HALF / N <= 60
    return float(np.nanmedian(v[k])) if np.isfinite(v[k]).any() else None

if __name__ == '__main__':
    for i in sys.argv[1:] or sorted(PIN):
        if i in KNOWN and not sys.argv[1:]: continue
        v = cut(i); h = middle(v) if np.isfinite(v).mean() > .9 else None; KNOWN[i] = [round(float(np.isfinite(v).mean()), 2), h and round(h, 1)]; print(i, KNOWN[i], flush=True)
        json.dump(dict(sorted(KNOWN.items())), open(OUT, 'w'), indent=0)
