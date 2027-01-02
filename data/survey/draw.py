"""Turn grounds/<id>.py into site/data/surveys/<id>.json. Height, slope and measures already in a file are kept; build.py puts in wind and air.
usage: draw.py [ids]"""
import json, math, os, sys
import numpy as np
from drawings import drawn, read, stamp
from aerial import where
from geo import HERE, SURVEYS, bearing, to_ll, to_m
from shapely.geometry import LineString, Polygon
SEA = json.load(open(os.path.join(HERE, 'sea.json')))   # made by sea.py
os.makedirs(SURVEYS, exist_ok=True)

def points(s, half, pin):
    how, p = s if isinstance(s, tuple) and s and s[0] in ('px', 'm') else ('m', s)
    if how == 'm': return [to_ll(e, n, pin) for e, n in p]
    return [to_ll((x - 750) * half / 750, (750 - y) * half / 750, pin) for x, y in p]

def centroid(p):
    a = np.array(p); x, y = a[:, 0], a[:, 1]; X, Y = np.roll(x, -1), np.roll(y, -1); c = x * Y - X * y
    return ((x + X) * c).sum() / (3 * c.sum()), ((y + Y) * c).sum() / (3 * c.sum())

def smooth(ring, pin, n=48):
    """an even n points along a smooth curve through the points read"""
    p = np.array([to_m(q, pin) for q in ring]); L = len(p); o = []
    for i in range(L):
        a, b, c, d = (p[(i + k) % L] for k in (-1, 0, 1, 2))
        for t in np.linspace(0, 1, 12, endpoint=False):
            o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    o = np.array(o + [o[0]]); s = np.r_[0, np.cumsum(np.hypot(*np.diff(o, axis=0).T))]
    t = np.linspace(0, s[-1], n + 1)
    r = [to_ll(np.interp(q, s, o[:, 0]), np.interp(q, s, o[:, 1]), pin) for q in t]
    r[-1] = r[0]; return r

def outside(p, ring, pin):
    """the part of a building or bank that lies outside the field: a front drawn a metre over the edge is cut back to it"""
    a = Polygon([to_m(q, pin) for q in p]).buffer(0); b = a.difference(Polygon([to_m(q, pin) for q in ring]).buffer(.3))
    if b.geom_type != 'Polygon': b = max(b.geoms, key=lambda g: g.area)
    assert b.area > .85 * a.area, (p, a.area, b.area)
    return [to_ll(e, n, pin) for e, n in b.simplify(.3).exterior.coords[:-1]]

def enclosed(s):
    """do stands or buildings of 15 m or more stand behind more than half of the boundary? one look every degree, from the middle outwards, 60 m past the edge"""
    if not s['boundary']: return False
    c = s['centre']; ring = Polygon([to_m(q, c) for q in s['boundary']['ring']]); n = 0
    high = [Polygon([to_m(q, c) for q in f['shape']['coordinates'][0]]).buffer(0) for f in s['features'] if f['kind'] in ('stand', 'pavilion', 'building') and (f['height'] or 0) >= 15 and f['shape']['type'] == 'Polygon']
    for a in range(360):
        u, v = math.sin(math.radians(a)), math.cos(math.radians(a)); ray = LineString([(0, 0), (400 * u, 400 * v)]); r = ray.intersection(ring).length
        n += any(p.intersects(LineString([(r * u, r * v), ((r + 60) * u, (r + 60) * v)])) for p in high)
    return n > 180

def drawn_from(i, g, now):
    """the pin the readings were measured from. It is written into the ground's file the first time, so that the drawing stays where it is when the pin is moved later"""
    if 'pin' not in g: stamp(i, now); return now
    if (d := math.hypot(*to_m(now, g['pin']))) > 1: print(f'{i}: the pin has moved {d:.0f} m since this was read, and the drawing keeps to the old one. Is the field still the right one? If not, read it again and take the line pin= out')
    return g['pin']

def build(i):
    g = read(i); now = where(i); pin = drawn_from(i, g, now); half = g['half']; path = os.path.join(SURVEYS, i + '.json')
    old = json.load(open(path, encoding='utf-8')) if os.path.exists(path) else {}
    s = {'id': i, 'centre': [round(v, 6) for v in now], 'field': g['field'], 'field_note': g.get('field_note', ''), 'pitch': None, 'boundary': None}
    if 'ring' in g:
        ring = smooth(points(g['ring'], half, pin), pin)
        s['boundary'] = {'ring': ring, 'basis': 'aerial', 'source': 'aerial', 'note': g.get('ring_note', '')}
        s['centre'] = to_ll(*centroid([to_m(q, pin) for q in ring[:-1]]), pin)
    if 'bearing' in g:
        c = to_ll(*g['pitch_centre'], pin) if 'pitch_centre' in g else to_ll(*centroid([to_m(q, pin) for q in points(g['square'], half, pin)]), pin)
        note = g['note'] + (' ' + g['ends_note'] if g.get('ends_note') else '')
        s['pitch'] = {'centre': c, 'bearing': g['bearing'], 'within': g['within'], 'basis': g.get('basis', 'aerial'), 'source': g.get('source', 'aerial'), 'note': note,
                      'ends': [{'name': a, 'towards': float(b)} for a, b in g['ends']], 'ends_source': g.get('ends_source', '')}
    s['pitch_note'] = '' if s['pitch'] else g.get('pitch_note', '')
    s['measures'] = old.get('measures'); s['features'] = []
    for k, x in enumerate(g['features'], 1):
        p = points(x['shape'], half, pin)
        if len(p) > 2 and not x['line'] and s['boundary']: p = outside(p, s['boundary']['ring'], pin)
        geo = {'type': 'Point', 'coordinates': p[0]} if len(p) == 1 else {'type': 'LineString', 'coordinates': p} if x['line'] else {'type': 'Polygon', 'coordinates': [p + [p[0]]]}
        s['features'].append({'id': f'f{k}', 'kind': x['kind'], 'shape': geo, 'height': x['height'], 'height_basis': x['hb'] if x['height'] else '', 'basis': 'aerial', 'name': x['name'], 'name_source': x['src'], **({'height_source': x['hs']} if x['hs'] else {})})
    s['drawn_level'] = g.get('level', 19); s['sea'] = SEA[i]; s['enclosed'] = enclosed(s)
    for k in ('height', 'slope', 'slope_note', 'wind', 'air'): s[k] = old.get(k)
    json.dump(s, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__':
    for i in sys.argv[1:] or drawn(): build(i)
    print(len(sys.argv[1:] or drawn()), 'drawn')
