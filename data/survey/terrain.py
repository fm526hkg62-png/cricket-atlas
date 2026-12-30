"""Heights and slopes from the open terrain tiles (Mapzen terrain tiles on AWS, zoom 15).
usage: terrain.py            heights and slopes into every survey file
       terrain.py table      the test figures for every survey, printed
       terrain.py shade <id> <out.png>   the heights round a ground as a shaded picture, to see how fine the data is"""
import csv, math, os, subprocess, sys, json
import numpy as np
from PIL import Image
from shapely.geometry import Point, Polygon
from geo import CACHE, HERE, ROOT, SURVEYS, load, tile, to_ll, to_m, bearing
Z = 15; D = os.path.join(CACHE, 'terrain'); os.makedirs(D, exist_ok=True); MEM = {}
# Slope is written as measured only in these countries, where the source is a fine survey
MEASURED = {'England': .1}   # and a New Zealand ground with laser heights (laser.py), looked at in its shaded picture: the terraces at Pukekura Park stand out one by one
# ... and only where the shaded picture (terrain.py shade) shows things finer than 30 m that the aerial picture shows too:
# the path and the castle mound at Arundel, the canal at Lord's, the streets at Scarborough, the roads at Canterbury.
FINE = {'arundel-castle-arundel', 'lords-london', 'north-marine-road-ground-scarborough', 'st-lawrence-ground-canterbury', 'bramall-lane-sheffield'}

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
    """the heights to use at a ground: New Zealand's laser survey where laser.py knows it, else the open tiles"""
    import laser
    if i not in laser.SURVEY: return height
    a = laser.cut(i, laser.HALF); return lambda lon, lat: laser.at(a, i, lon, lat)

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

def country():
    return {r['id']: r['country'] for r in csv.DictReader(open(os.path.join(ROOT, 'site/data/grounds.csv'), encoding='utf-8'))}

def survey(i, land):
    from laser import SURVEY as LASER
    s = load(i); c = s['centre']; high = ground(i); laser = high is not height; k, rough = fit(s, high); fall = math.hypot(k[0], k[1]); to = bearing(-k[0], -k[1])
    s['height'] = json.load(open(os.path.join(HERE, 'heights.json')))[i]['height']; s['slope'] = None
    if s['field'] == 'lost': s['slope_note'] = 'The field is built over, so its slope can no longer be measured.'
    elif land == 'New Zealand' and not laser: s['slope_note'] = 'The open height survey here is drawn from map contours and cannot show a slope within the field.'
    elif not laser and (land not in MEASURED or i not in FINE) or rough > .25: s['slope_note'] = 'The terrain survey here is too coarse to show a slope within the field.'
    else:
        q = MEASURED.get(land, .1); rnd = lambda v: round(round(abs(v) / q) * q, 1); ring = s['boundary']['ring']
        o = {'fall_per_100m': round(fall * 100, 2), 'towards': round(to, 0), 'drop_across_field': rnd(fall * (reach(ring, c, to) + reach(ring, c, (to + 180) % 360))), 'drop_end_to_end': None, 'drop_side_to_side': None}
        if s['pitch']:
            pc = s['pitch']['centre']; b = s['pitch']['bearing']
            for name, x in (('drop_end_to_end', b), ('drop_side_to_side', b + 90)):
                g = k[0] * math.sin(math.radians(x)) + k[1] * math.cos(math.radians(x)); o[name] = rnd(g * (reach(ring, pc, x) + reach(ring, pc, (x + 180) % 360)))
        s['slope'] = {**o, 'basis': 'measured', 'source': LASER[i][1] if laser else 'terrain', 'roughness': round(rough, 2)}; s['slope_note'] = ''
    return s, (i, land, detail(c), round(fall * 100, 2), round(to), round(rough, 2), s['height'])

if __name__ == '__main__':
    L = country(); ids = [x[:-5] for x in sorted(os.listdir(SURVEYS))]
    if sys.argv[1:2] == ['shade']:
        i = sys.argv[2]; c = load(i)['centre']; n = 200; g = np.array([[height(*to_ll(e * 2, m * 2, c)) for e in range(-n, n)] for m in range(n, -n, -1)])
        gy, gx = np.gradient(g, 2); sh = 1 / np.sqrt(1 + (3 * gx) ** 2 + (3 * gy) ** 2) * (1 + 3 * gx * .5 + 3 * -gy * .5); Image.fromarray((sh.clip(0, 2) * 127).astype('uint8')).resize((800, 800)).save(sys.argv[3]); sys.exit()
    for i in ids:
        s, row = survey(i, L[i]); print(*row, s['slope'] or s['slope_note'], sep='  ')
        if 'table' not in sys.argv: json.dump(s, open(os.path.join(SURVEYS, i + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
