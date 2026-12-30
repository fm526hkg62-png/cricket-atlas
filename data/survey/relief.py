"""site/data/relief/<id>.json: the broad lie of the land round a surveyed ground outside England and New Zealand, from Copernicus DEM GLO-30.
usage: relief.py [ids]            writes the files
       relief.py look <out> [ids] draws the lines over the aerial, to be looked at: no line may draw a hill that is not there
The survey counts buildings and trees as ground; smooth() takes most of that away.
Needs rasterio, contourpy and scipy."""
import json, math, os, sys
import numpy as np
from scipy.ndimage import gaussian_filter, percentile_filter
from shapely.geometry import LineString, Point, Polygon
from geo import CACHE, ROOT, SURVEYS, load, per_degree, to_ll, to_m
OUT = os.path.join(ROOT, 'site/data/relief'); HALF, EDGE, STEP = 1500, 2100, 25
SMALL = 1200   # a closed line shorter than this is left out: buildings and trees make such rings, and a real knoll so small is not the broad lie of the land
FLAT = {'eden-gardens-kolkata': 'the land lies within a few metres of level; what lines there were followed trees and blocks of houses'}   # looked at: no lines
SKIP = ('England', 'New Zealand')

def grid(i):
    """Copernicus heights every 25 m round the ground, row 0 the southernmost"""
    p = os.path.join(CACHE, 'cop', i + '-wide.npy')
    if os.path.exists(p): return np.load(p)
    import rasterio
    from rasterio.windows import from_bounds
    from rasterio.enums import Resampling
    lon, lat = load(i)['centre']; a, b = per_degree(lat); w, e, s, n = lon - EDGE / b, lon + EDGE / b, lat - EDGE / a, lat + EDGE / a; N = 2 * EDGE // STEP; out = np.full((N, N), np.nan)
    for la in {math.floor(s), math.floor(n)}:
        for lo in {math.floor(w), math.floor(e)}:
            f = f"Copernicus_DSM_COG_10_{'N' if la >= 0 else 'S'}{abs(la):02d}_00_{'E' if lo >= 0 else 'W'}{abs(lo):03d}_00_DEM"
            try: d = rasterio.open(f'https://copernicus-dem-30m.s3.amazonaws.com/{f}/{f}.tif')
            except rasterio.errors.RasterioIOError: continue   # a sheet of nothing but sea does not exist
            with d: v = d.read(1, window=from_bounds(w, s, e, n, d.transform), out_shape=(N, N), boundless=True, fill_value=np.nan, resampling=Resampling.bilinear).astype(float)[::-1]
            out = np.where(np.isnan(out), v, out)
    np.save(p, out); return out

def smooth(z):
    """the land under the buildings: at each point a low value (the 20th in a hundred) of how far the heights within 100 m stand off the broad slope, put back on that slope.
    Tested on nine English cities against laser heights smoothed alike: 1.2 to 2.5 m out as a rule and 1 m high on the whole, but 5 m high among the towers of London."""
    z = np.nan_to_num(z); k = 100 // STEP; y, x = np.mgrid[-k:k + 1, -k:k + 1]; disc = np.hypot(x, y) <= k
    slope = gaussian_filter(percentile_filter(z, 40, footprint=disc), 250 / STEP); return slope + gaussian_filter(percentile_filter(z - slope, 20, footprint=disc), 60 / STEP)

def make(i):
    from contourpy import contour_generator
    s = load(i); c = s['centre']; z = smooth(grid(i)); ax = -EDGE + STEP / 2 + STEP * np.arange(z.shape[0]); X, Y = np.meshgrid(ax, ax); inside = np.hypot(X, Y) <= HALF
    lo, hi = z[inside].min(), z[inside].max(); levels = lambda q: [h for h in np.arange(math.ceil(lo / q) * q, hi, q) if h > 0]
    q = next(q for q in (5, 10, 20, 50) if len(levels(q)) <= 12)
    field = Polygon([to_m(p, c) for p in s['boundary']['ring']]) if s['boundary'] else Point(0, 0).buffer(80); disc = Point(0, 0).buffer(HALF, 64); g = contour_generator(ax, ax, z); L = []
    for h in [] if i in FLAT else levels(q):
        for line in g.lines(h):
            if np.allclose(line[0], line[-1]) and LineString(line).length < SMALL: continue
            m = LineString(line).simplify(4).intersection(disc).difference(field)
            for part in getattr(m, 'geoms', [m]):
                if part.geom_type == 'LineString' and part.length > 300: L.append({'h': int(h), 'coordinates': [to_ll(e, n, c) for e, n in part.coords]})
    return {'source': 'Copernicus DEM GLO-30', 'interval': q, 'smoothed_m': 200, 'lines': L}, z, (lo, hi)

if __name__ == '__main__':
    look = sys.argv[1:2] == ['look']; ids = sys.argv[3 if look else 1:]
    from terrain import country
    land = country(); ids = ids or [x[:-5] for x in sorted(os.listdir(SURVEYS)) if land[x[:-5]] not in SKIP]; os.makedirs(OUT, exist_ok=True)
    for i in ids:
        r, z, (lo, hi) = make(i); m = z.shape[0] // 2
        if look:
            from PIL import ImageDraw, ImageFont
            from aerial import View
            c = load(i)['centre']; v = View(c[0], c[1], 14, HALF); v = View(c[0], c[1], 14, HALF, up=1100 / v.im.size[0]); d = ImageDraw.Draw(v.im); f = ImageFont.load_default(17)
            for l in r['lines']:
                p = [v.px(q) for q in l['coordinates']]; d.line(p, fill='#ffe066', width=2); d.text(p[len(p) // 2], str(l['h']), fill='#ffffff', font=f, anchor='mm', stroke_width=2, stroke_fill='black')
            v.im.save(os.path.join(sys.argv[2], i + '.jpg'), quality=85)
        else: json.dump(r, open(os.path.join(OUT, i + '.json'), 'w'), separators=(',', ':'))
        print(i, 'every', r['interval'], 'm,', len({l['h'] for l in r['lines']}), 'heights,', len(r['lines']), 'lines, land', round(lo, 1), 'to', round(hi, 1), ', at the ground', round(z[m, m], 1))
