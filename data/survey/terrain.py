"""Heights and slopes from the open terrain tiles (Mapzen terrain tiles on AWS, zoom 15).
usage: terrain.py [ids]      heights and slopes into the survey files
       terrain.py table [ids]   the test figures, printed only
       terrain.py shade <id> <out.png>   the heights round a ground as a shaded picture, to see how fine the data is"""
import csv, math, os, subprocess, sys, json
import numpy as np
from PIL import Image
from shapely.geometry import Point, Polygon
import drawings
from build import GONE, NO_EDGE
from geo import CACHE, HERE, ROOT, SURVEYS, load, tile, to_ll, to_m, bearing
Z = 15; D = os.path.join(CACHE, 'terrain'); os.makedirs(D, exist_ok=True); MEM = {}
# A slope is written only from laser heights: England's in the open tiles, New Zealand's (laser.py), Australia's where its laser model covers the ground (laser_au.py),
# and only where the shaded picture (terrain.py shade) was looked at and shows what the aerial shows too, such as the castle mound at Arundel or the streets at
# Scarborough. The surveyor then writes fine=True in the ground's file.
LAND = {r['id']: r['country'] for r in csv.DictReader(open(os.path.join(ROOT, 'site/data/grounds.csv'), encoding='utf-8'))}
HIGH = json.load(open(os.path.join(HERE, 'heights.json')))

def get(x, y):
    if (x, y) not in MEM:
        p = os.path.join(D, f'{Z}_{x}_{y}.png')
        if not os.path.exists(p) or os.path.getsize(p) < 100:
            subprocess.run(['curl', '-sf', '-m', '40', '--retry', '3', '-o', p, f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png'], check=True)
        a = np.asarray(Image.open(p).convert('RGB')).astype(float); MEM[x, y] = a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768
    return MEM[x, y]

def height(lon, lat):
    """between the four nearest points"""
    x, y = tile(lat, lon, Z); x, y = x * 256 - .5, y * 256 - .5; i, j = math.floor(x), math.floor(y); u, v = x - i, y - j
    h = lambda a, b: get(a // 256, b // 256)[b % 256, a % 256]
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v

def reach(ring, c, b):
    """metres from c to the edge along the bearing"""
    t = math.radians(b); p = np.array([to_m(q, c) for q in ring]); s, r = p @ [math.sin(t), math.cos(t)], p @ [math.cos(t), -math.sin(t)]; o = []
    for k in range(len(p) - 1):
        if (r[k] <= 0) != (r[k + 1] <= 0):
            f = r[k] / (r[k] - r[k + 1]); o.append(s[k] + f * (s[k + 1] - s[k]))
    return max(o)

def ground(i):
    """(the heights to use at a ground, the laser survey they come from or None)"""
    import laser, laser_au
    if i in laser.SURVEY: a = laser.cut(i, laser.HALF); return (lambda lon, lat: laser.at(a, i, lon, lat)), laser.SURVEY[i][1]
    if LAND[i] == 'Australia' and laser_au.covered(i): v = laser_au.cut(i); return (lambda lon, lat: laser_au.at(v, i, lon, lat)), laser_au.SOURCE
    return height, 'terrain' if LAND[i] == 'England' else None

def fit(s, height=height):
    c = s['centre']; ring = s['boundary'] and s['boundary']['ring']
    area = Polygon([to_m(q, c) for q in ring]).buffer(-5) if ring else Point(0, 0).buffer(50)
    p = [(e, n, height(*to_ll(e, n, c))) for e in range(-150, 151, 5) for n in range(-150, 151, 5) if area.contains(Point(e, n))]
    p = np.array(p); A = np.c_[p[:, :2], np.ones(len(p))]; k, *_ = np.linalg.lstsq(A, p[:, 2], rcond=None)
    r = p[:, 2] - A @ k
    return k, float(np.sqrt((r ** 2).mean()))

def detail(c):
    """how much the heights within 300 m change over some 30 m, in metres: a number to go with the shaded picture"""
    from scipy.ndimage import gaussian_filter
    g = np.array([[height(*to_ll(e * 5, m * 5, c)) for e in range(-60, 61)] for m in range(60, -61, -1)]); d = g - gaussian_filter(g, 3)
    return round(float(np.percentile(abs(d), 90)), 2)

def crown(s, high):
    """how far the middle of the square stands above the edge of the field (the strip 4 to 10 m inside the boundary), in metres"""
    c = s['centre']; P = Polygon([to_m(q, c) for q in s['boundary']['ring']]); pc = to_m(s['pitch']['centre'], c) if s['pitch'] else (0, 0)
    mid = lambda g: np.median([high(*to_ll(e, n, c)) for e in range(-120, 121, 3) for n in range(-120, 121, 3) if g.contains(Point(e, n))])
    return round(float(mid(Point(*pc).buffer(12)) - mid(P.buffer(-4).difference(P.buffer(-10)))), 1)

def country(): return LAND

def survey(i):
    s = load(i); c = s['centre']; g = drawings.read(i); high, source = ground(i); k, rough = fit(s, high); fall = math.hypot(k[0], k[1]); to = bearing(-k[0], -k[1])
    s['height'] = g['height'][0] if 'height' in g else HIGH[i]['height']; s['slope'] = None
    if g.get('slope_why'): s['slope_note'] = g['slope_why']
    elif s['field'] == 'lost': s['slope_note'] = GONE
    elif LAND[i] == 'New Zealand' and not source: s['slope_note'] = 'The open height survey here is drawn from map contours and cannot show a slope within the field.'
    elif source and not s['boundary']: s['slope_note'] = NO_EDGE
    elif not source or not g.get('fine') or rough > .25: s['slope_note'] = 'The terrain survey here is too coarse to show a slope within the field.'
    else:
        rnd = lambda v: round(abs(v), 1); ring = s['boundary']['ring']
        o = {'fall_per_100m': round(fall * 100, 2), 'towards': round(to, 0), 'drop_across_field': rnd(fall * (reach(ring, c, to) + reach(ring, c, (to + 180) % 360))), 'drop_end_to_end': None, 'drop_side_to_side': None}
        if s['pitch']:
            pc = s['pitch']['centre']; b = s['pitch']['bearing']
            for name, x in (('drop_end_to_end', b), ('drop_side_to_side', b + 90)):
                q = k[0] * math.sin(math.radians(x)) + k[1] * math.cos(math.radians(x)); o[name] = rnd(q * (reach(ring, pc, x) + reach(ring, pc, (x + 180) % 360)))
        up = crown(s, high)
        if fall < .001 and up >= .3: o['crown'] = up      # level as a whole, but raised in the middle so that the rain runs off
        s['slope'] = {**o, 'basis': 'measured', 'source': source, 'roughness': round(rough, 2)}; s['slope_note'] = ''
    return s, (i, LAND[i], f'falls {fall * 100:.2f} m in 100 towards {to:.0f}, roughness {rough:.2f}', 'laser heights' if source else 'no laser heights',
               'LOOK: a steep field or a wrong pin' if source and fall > .03 else '', '' if not source or g.get('fine') or s['field'] == 'lost' else 'look at the shaded picture, then write fine=True or leave it')

if __name__ == '__main__':
    ids = [a for a in sys.argv[1:] if a not in ('table', 'shade')]
    if 'shade' in sys.argv:
        i, out = ids; c = load(i)['centre'] if os.path.exists(os.path.join(SURVEYS, i + '.json')) else [float(v) for v in next((r['lon'], r['lat']) for r in csv.DictReader(open(os.path.join(ROOT, 'site/data/grounds.csv'), encoding='utf-8')) if r['id'] == i)]
        high, source = ground(i); n = 70 if source and source != 'terrain' else 200; g = np.array([[high(*to_ll(e * 2, m * 2, c)) for e in range(-n, n)] for m in range(n, -n, -1)])
        gy, gx = np.gradient(g, 2); sh = 1 / np.sqrt(1 + (3 * gx) ** 2 + (3 * gy) ** 2) * (1 + 3 * gx * .5 + 3 * -gy * .5); Image.fromarray((np.nan_to_num(sh).clip(0, 2) * 127).astype('uint8')).resize((800, 800)).save(out); print(out, f'{4 * n} m across,', source or 'NO laser heights here'); sys.exit()
    for i in ids or [x[:-5] for x in sorted(os.listdir(SURVEYS))]:
        s, row = survey(i); print(*row, s['slope'] or s['slope_note'], sep=' | ')
        if 'table' not in sys.argv: json.dump(s, open(os.path.join(SURVEYS, i + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
