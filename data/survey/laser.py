"""Heights from New Zealand's laser surveys (Toitu Te Whenua Land Information New Zealand, CC BY 4.0): cut out the square round a ground.
usage: laser.py <id>          cache/laser-<id>-dem.npy, -dsm.npy (dsm holds trees and roofs) and a shaded picture, 150 m each way
       laser.py <id> banks    the banks beside the field in steps, and how high the trees stand above the field, for grounds/<id>.py, which names the sides in `banks`
Needs rasterio and pyproj. The sheet that holds the ground is found from the survey's own list."""
import json, math, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np, rasterio
import drawings
from rasterio.windows import from_bounds
from pyproj import Transformer
from shapely.geometry import Point, Polygon
from aerial import CACHE, where
from geo import load, tag, to_ll, to_m
B = 'https://nz-elevation.s3-ap-southeast-2.amazonaws.com/'
SURVEY = {i: (v[2], v[1]) for i, v in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'laser_nz.json'))).items()}   # made by laser_nz.py
HALF = 150
T = Transformer.from_crs(4326, 2193, always_xy=True)
def get(u): return json.load(urllib.request.urlopen(u, timeout=60))

def sheet(i):
    """the sheet of the survey that covers the pin"""
    lon, lat = where(i); base = B + SURVEY[i][0] + 'dem_1m/2193/'; names = [l['href'][2:] for l in get(base + 'collection.json')['links'] if l['rel'] == 'item']
    with ThreadPoolExecutor(16) as ex: boxes = list(ex.map(lambda n: (n, get(base + n)['bbox']), names))
    return next(n for n, b in boxes if b[0] <= lon <= b[2] and b[1] <= lat <= b[3])[:-5]

def cut(i, half, kind='dem'):
    path = os.path.join(CACHE, f'laser-{tag(i)}-{kind}.npy')
    if os.path.exists(path): return np.load(path)
    e, n = T.transform(*where(i))
    with rasterio.open(f"{B}{SURVEY[i][0]}{kind}_1m/2193/{sheet(i)}.tiff") as d:
        a = d.read(1, window=from_bounds(e - half, n - half, e + half, n + half, d.transform), boundless=True, fill_value=np.nan).astype(float)
        if d.nodata is not None: a[a == d.nodata] = np.nan
    np.save(path, a); return a

def at(a, i, lon, lat):
    """height at a point, read between the four nearest cells (cells are 1 m, row 0 is the northernmost)"""
    e0, n0 = T.transform(*where(i)); e, n = T.transform(lon, lat); h = a.shape[0] / 2; x, y = e - e0 + h - .5, n0 - n + h - .5
    c, r = int(x), int(y); u, v = x - c, y - r
    return a[r, c] * (1 - u) * (1 - v) + a[r, c + 1] * u * (1 - v) + a[r + 1, c] * (1 - u) * v + a[r + 1, c + 1] * u * v

def level(a, i):
    """height of the field: the middle value inside the boundary drawn in by 5 m"""
    pin = where(i); P = Polygon([to_m(q, pin) for q in load(i)['boundary']['ring']]).buffer(-5)
    return float(np.median([at(a, i, *to_ll(e, n, pin)) for e in range(-90, 91, 3) for n in range(-90, 91, 3) if P.contains(Point(e, n))]))

STEPS = {3: 4.5, 6: 8, 10: 12, 14: 15.5, 17: 18}   # ground at least so high above the field: drawn at the height in the middle of the step

def banks(i, a, b):
    from affine import Affine
    from rasterio.features import shapes
    from shapely.geometry import LineString, shape
    pin = where(i); lv = level(a, i); print('field', round(lv, 2)); P = Polygon([to_m(q, pin) for q in load(i)['boundary']['ring']]); near = P.buffer(32).difference(P.buffer(.5))
    e0, n0 = T.transform(*pin); e1, n1 = T.transform(pin[0], pin[1] + .001); g = math.atan2(e1 - e0, n1 - n0)   # the grid's north is a little off true north
    turn = lambda x, y: (x * math.cos(g) - y * math.sin(g), x * math.sin(g) + y * math.cos(g)); h = a - lv
    for side, t0, t1 in drawings.read(i)['banks']:
        cone = Polygon([(0, 0)] + [(300 * math.sin(math.radians(t)), 300 * math.cos(math.radians(t))) for t in np.linspace(t0, t1, 30)])
        for lo, height in STEPS.items():
            for geo, v in shapes((h >= lo).astype('uint8'), mask=h >= lo, transform=Affine(1, 0, -HALF, 0, -1, HALF)):
                q = Polygon([turn(*p) for p in shape(geo).exterior.coords]).buffer(0).intersection(near).intersection(cone).buffer(-1).buffer(1)
                for r in getattr(q, 'geoms', [q]):
                    if r.area >= 100: print(f"    f('bank', m({','.join(f'({x:.0f},{y:.0f})' for x, y in r.simplify(1).exterior.coords[:-1])}), {height}, hb='measured'),   # {side}, {r.area:.0f} m2")
    for f in load(i)['features']:
        if f['kind'] != 'trees' or f['shape']['type'] != 'LineString': continue
        L = LineString([to_m(q, pin) for q in f['shape']['coordinates']]); o = []
        for d in np.arange(0, L.length, 4):
            p = L.interpolate(d); o.append(max(float(at(b, i, *to_ll(p.x + x, p.y + y, pin))) - lv for x in range(-6, 7, 2) for y in range(-6, 7, 2)))
        print(f['id'], 'tops above the field, middle', round(np.median(o)), 'from', round(min(o)), 'to', round(max(o)))

if __name__ == '__main__':
    from PIL import Image
    i = sys.argv[1]; a = cut(i, HALF); b = cut(i, HALF, 'dsm')
    if 'banks' in sys.argv: banks(i, a, b); sys.exit()
    print(a.shape, np.nanmin(a), np.nanmax(a), np.isnan(a).sum(), np.nanmax(b - a))
    gy, gx = np.gradient(a); sh = np.clip(128 + 90 * (gx + gy) / np.sqrt(1 + gx * gx + gy * gy), 0, 255).astype('uint8')
    Image.fromarray(sh).resize((1200, 1200)).save(os.path.join(CACHE, f'laser-{i}.png'))
