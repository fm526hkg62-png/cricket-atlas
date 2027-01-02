"""The way to the nearest sea shore from every ground, for the breeze: writes sea.json {id: {bearing, km}, or null where no sea lies within 40 km}; draw.py puts it in the surveys.
Natural Earth's 1:10 million ocean says which grounds lie near a sea. Its coast can be 2 km out, so where it runs within 43 km the shore is measured on Esri's World Topo Map:
the water that is joined to that ocean. Only the open sea counts: water at least 6 km wide, with the coves within 1.2 km of it that are more than 400 m wide, so that no river, lagoon, harbour or head of an estuary is taken for the sea.
usage: sea.py [out folder for check pictures] [ids]   needs the ocean file (ATLAS_CACHE/ocean.geojson, fetched once). All 694 were done on 2 January 2027: nobody need run it again unless a pin moves."""
import csv, json, math, os, subprocess, sys
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
import numpy as np, shapely
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from shapely.affinity import affine_transform
from shapely.geometry import Point, shape
from geo import CACHE, HERE, ROOT, SURVEYS, load, per_degree, tile, to_ll, to_m, bearing, untile
WIDE = 3000
RIVER = ('bangabandhu-national-stadium-dhaka', 'bashundhara-sports-city-dhaka', 'khan-shaheb-osman-ali-stadium-fatullah', 'sher-e-bangla-national-cricket-stadium-mirpur',
         # the map hides what the aerial shows: a mudflat in the Mahi's mouth, a lagoon behind sandbanks
         'reliance-stadium-vadodara', 'sheikh-zayed-cricket-stadium-abu-dhabi', 'tolerance-oval-abu-dhabi')   # Natural Earth draws the lower Meghna as sea
# wide waters behind narrows that Natural Earth counts as ocean: Te Waihora (Lake Ellesmere), the south of the Great Sandy Strait, the backwaters of Kochi, Strangford Lough
INLAND = ((172.5, -43.8), (153.0, -25.7), (76.3, 9.9), (-5.6, 54.5))
T = os.path.join(CACHE, 'topo'); os.makedirs(T, exist_ok=True); OCEAN = None
def ocean():
    global OCEAN
    if OCEAN is None:
        p = os.path.join(CACHE, 'ocean.geojson')
        if not os.path.exists(p): subprocess.run(['curl', '-sfL', '-m', '300', '-o', p, 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_ocean.geojson'], check=True)
        OCEAN = shapely.make_valid(shapely.union_all([shape(f['geometry']) for f in json.load(open(p))['features']])); shapely.prepare(OCEAN)
    return OCEAN

def near(c, r=65e3):
    """the ocean round a point, in metres from it"""
    a, b = per_degree(c[1]); return shapely.make_valid(affine_transform(shapely.clip_by_rect(ocean(), c[0] - r / b, c[1] - r / a, c[0] + r / b, c[1] + r / a), [b, 0, 0, a, -c[0] * b, -c[1] * a]))

def get(q):
    z, x, y = q; p = os.path.join(T, f'{z}_{x}_{y}.jpg')
    if not os.path.exists(p) or os.path.getsize(p) < 300:
        o = f'{p}.{os.getpid()}'; subprocess.run(['curl', '-sf', '-m', '30', '--retry', '3', '-o', o, f'https://services.arcgisonline.com/arcgis/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}'], check=True); os.replace(o, p)   # several processes ask for the same tile
    return np.asarray(Image.open(p).convert('RGB')).astype(int)

def frame(c, d):
    """zoom and the tiles of the square that reaches 7 km past the ocean's nearest point"""
    z = 13 if d < 5e3 else 12 if d < 14e3 else 11; mpp = 40075016.686 * math.cos(math.radians(c[1])) / 2 ** z / 256; r = (d + 7e3) / mpp / 256; x, y = tile(c[1], c[0], z)
    return z, mpp, x, y, int(x - r), int(x + r), int(y - r), int(y + r)

def shore(i, c, out=None):
    if i in RIVER: return None
    o = near(c).buffer(-WIDE).buffer(WIDE)
    o = shapely.union_all([q for q in getattr(o, 'geoms', [o]) if q.area > 1e9 or not any(q.distance(Point(*to_m(p, c))) < 2e3 for p in INLAND)]); d = o.distance(Point(0, 0)) if not o.is_empty else 1e9
    while d <= 43e3:
        v = look(i, c, o, d, out)
        if 'fault' in v or v['km'] * 1000 <= d + 7e3: return v
        d = v['km'] * 1000     # the nearest shore lies outside the picture's sure reach: a larger picture

def look(i, c, o, d, out):
    z, mpp, cx, cy, x0, x1, y0, y1 = frame(c, d); Q = [(z, x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
    with ThreadPoolExecutor(6) as ex: A = list(ex.map(get, Q))
    n = x1 - x0 + 1; im = np.vstack([np.hstack(A[k * n:k * n + n]) for k in range(y1 - y0 + 1)]); px, py = (cx - x0) * 256, (cy - y0) * 256
    def mask(g):
        """a shape in metres, painted on the picture"""
        p = Image.new('1', (im.shape[1], im.shape[0])); dr = ImageDraw.Draw(p)
        for q in getattr(g, 'geoms', [g]):
            if q.geom_type != 'Polygon' or q.is_empty: continue
            dr.polygon([(px + x / mpp, py - y / mpp) for x, y in q.exterior.coords], fill=1)
            for h in q.interiors: dr.polygon([(px + x / mpp, py - y / mpp) for x, y in h.coords], fill=0)
        return np.array(p)
    w = (im[:, :, 2] > 215) & (im[:, :, 2] - im[:, :, 0] > 35) & (im[:, :, 1] - im[:, :, 0] > 12)
    w = nd.binary_closing(np.pad(w, 4, mode='edge'), iterations=4)[4:-4, 4:-4]            # labels and ferry lines printed on the water
    gap = lambda m, r: nd.distance_transform_edt(m) > r / mpp      # what lies farther than r from the edge of a shape
    k = 2 * round(WIDE / mpp); big = np.pad(w, k, mode='edge'); core = gap(big, WIDE); openw = nd.distance_transform_edt(~core) <= (WIDE + 1200) / mpp if core.any() else core
    narrow = nd.distance_transform_edt(~gap(big, 200)) <= 200 / mpp
    lab, _ = nd.label((openw & big & narrow)[k:-k, k:-k])
    for deep in (2500, 1500, 800, 300, 0):
        m = mask(o.buffer(-deep)) & (lab > 0); hit = np.bincount(lab[m], minlength=2); hit[0] = 0
        if hit.max() > 40: break
    else: return {'fault': 'no water where the ocean should be', 'km': round(d / 1000, 1)}
    sea = nd.binary_dilation(np.isin(lab, np.nonzero(hit > 40)[0]), iterations=3) & w & mask(o.buffer(6000)); yy, xx = np.nonzero(sea)
    e = np.hypot(xx - px, yy - py); j = e.argmin(); lat, lon = untile(x0 + xx[j] / 256, y0 + yy[j] / 256, z); e, m = to_m([lon, lat], c); km = math.hypot(e, m) / 1000
    if out:
        g = im.astype('uint8'); g[sea] = g[sea] // 2 + np.array([0, 0, 100], 'uint8'); p = Image.fromarray(g); ImageDraw.Draw(p).line([px, py, xx[j], yy[j]], fill='red', width=5); p.thumbnail((600, 600)); p.save(os.path.join(out, f'sea-{i}.png'))
    return {'bearing': round(bearing(e, m)) % 360, 'km': round(km, 1), 'coast': round(d / 1000, 1)}

def place(g):
    return load(g['id'])['centre'] if os.path.exists(os.path.join(SURVEYS, g['id'] + '.json')) else [float(g['lon']), float(g['lat'])]
def one(a):
    try: return a[0], shore(*a)
    except Exception as e: return a[0], {'fault': repr(e)}

if __name__ == '__main__':
    a = sys.argv[1:]; out = a.pop(0) if a and os.path.isdir(a[0]) else None; F = os.path.join(HERE, 'sea.json'); S = json.load(open(F)) if os.path.exists(F) else {}
    G = [g for g in csv.DictReader(open(os.path.join(ROOT, 'site/data/grounds.csv'), encoding='utf-8')) if (g['id'] in a if a else g['id'] not in S)]; ocean()
    with ProcessPoolExecutor(4) as ex: R = dict(ex.map(one, [(g['id'], place(g), out) for g in G]))
    for i, v in R.items():
        if v and 'fault' in v: print('LOOK', i, v); continue
        if v and abs(v['km'] - v['coast']) > 3: print('LOOK', i, v, 'far from the coast of Natural Earth')
        S[i] = None if v is None or v['km'] > 40 else {k: v[k] for k in ('bearing', 'km')}
    json.dump(dict(sorted(S.items())), open(F, 'w'), indent=0); print(len(S), 'grounds,', sum(v is not None for v in S.values()), 'within 40 km of a sea')
