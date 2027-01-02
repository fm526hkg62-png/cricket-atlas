"""Check the surveys against the contract. usage: check.py [ids or lots, such as b1-2]   all surveys without one; weather that is still to come is counted and is no fault"""
import csv, json, math, os, sys
from shapely.geometry import LineString, Point, Polygon
from geo import ROOT, SURVEYS, load, to_m
from measure import measures
from lots import chosen
from drawings import drawn, skipped
D = os.path.join(ROOT, 'site/data'); bad = []; dry = []
KINDS = set('trees hedge pavilion stand building scoreboard sightscreen marquee floodlight wall bank railway road water church other'.split())
TOP = ['id', 'centre', 'field', 'field_note', 'pitch', 'pitch_note', 'boundary', 'measures', 'features', 'height', 'slope', 'slope_note', 'wind', 'air', 'sea', 'enclosed', 'drawn_level']
def no(ok, *what):
    if not ok: bad.append(' '.join(map(str, what)))
def points(g): return [g['coordinates']] if g['type'] == 'Point' else g['coordinates'][0] if g['type'] == 'Polygon' else g['coordinates']
G = {r['id']: r for r in csv.DictReader(open(D + '/grounds.csv', encoding='utf-8'))}; rows = []; shapes = json.load(open(D + '/shapes.json'))
have = {x[:-5] for x in os.listdir(SURVEYS)}; ids = chosen(sys.argv[1:]) or sorted(have | set(drawn())); DONE, K = set(drawn()), set(skipped())
for i in ids:
    if i in K: no(i not in have, i, 'is left out but has a survey'); continue
    no(i in DONE, i, 'no file in grounds/'); no(i in have, i, 'not surveyed')
    if i not in have: continue
    s = load(i); p, b = s['pitch'], s['boundary']; pin = [float(G[i]['lon']), float(G[i]['lat'])]
    no(sorted(s) == sorted(TOP), i, 'fields', set(s) ^ set(TOP)); no(s['id'] == i, i, 'id'); no(s['field'] in ('present', 'altered', 'lost'), i, 'field')
    no(bool(s['field_note']) == (s['field'] != 'present'), i, 'field_note'); no(bool(s['pitch_note']) == (p is None), i, 'pitch_note')
    no(math.hypot(*to_m(s['centre'], pin)) < 40, i, 'centre far from pin')
    if p:
        no(0 <= p['bearing'] <= 180, i, 'bearing'); no(0 < p['within'] <= 45, i, 'within'); no(p['basis'] in ('aerial', 'photo', 'plan', 'ends', 'source'), i, 'basis')
        no(p['basis'] == 'aerial' or (p['source'].startswith('http') and p['note']), i, 'source of pitch'); no(not p['ends'] or p['ends_source'].startswith('http'), i, 'source of ends')
        for e in p['ends']: no(min(abs(e['towards'] - p['bearing']) % 180, 180 - abs(e['towards'] - p['bearing']) % 180) < .01 and 0 <= e['towards'] < 360, i, 'end', e)
        no(len({e['towards'] for e in p['ends']}) in (0, 2), i, 'two ends')
    no(not (b and s['field'] == 'lost'), i, 'boundary of a lost field'); no((i in shapes) == bool(b), i, 'shape')
    if b:
        r = b['ring']; poly = Polygon([to_m(q, pin) for q in r]); no(r[0] == r[-1] and 24 <= len(r) - 1 <= 60, i, 'ring', len(r)); no(poly.is_valid, i, 'ring crosses itself'); no(8000 < poly.area < 32000, i, 'area'); no(poly.area < 26000 or b['note'], i, 'a field over 26,000 square metres needs a ring_note that says what was followed')
        if p: no(poly.contains(Point(to_m(p['centre'], pin))), i, 'pitch outside')
        sh = Polygon(shapes[i]['ring']); no(abs(sh.area / poly.area - 1) < .01 and shapes[i]['pitch'] == bool(p), i, 'shape differs')
    no(s['measures'] == json.loads(json.dumps(measures(s))), i, 'measures')
    for f in s['features']:
        no(f['height_basis'] not in ('source', 'measured') or f.get('height_source'), i, f['id'], 'height without its source')
        no(f['kind'] in KINDS, i, f['kind']); no(f['basis'] == 'aerial', i, f['id']); no(all(math.hypot(*to_m(q, pin)) < 480 for q in points(f['shape'])), i, f['id'], 'far')
        no(bool(f['height']) == bool(f['height_basis']), i, f['id'], 'height'); no(f['height'] is None or f['height'] in (2, 4, 5, 6, 8, 9, 18, 20, 25, 30, 55) or f['height_basis'] in ('source', 'measured', 'counted'), i, f['id'], f['height'])
        no(bool(f['name']) == bool(f['name_source']), i, f['id'], 'name without a source, or a source without a name'); no(f['kind'] not in ('pavilion', 'stand', 'scoreboard', 'church') or f['name'], i, f['id'], f['kind'], 'without a name')
        no(not f['name'] or f['name_source'].startswith(('https://', 'Esri World Topo Map: ', 'OpenStreetMap: ', 'Ordnance Survey ')), i, f['id'], 'name_source', f['name_source'])
        g = f['shape']; no(g['type'] != 'Polygon' or g['coordinates'][0][0] == g['coordinates'][0][-1], i, f['id'], 'open')
    no(bool(s['slope']) != bool(s['slope_note']), i, 'slope_note'); no(s['height'] is None or -5 < s['height'] < 2500, i, 'height')
    if s['slope']: no(s['slope']['roughness'] <= .25 or s['slope']['basis'] == 'source', i, 'roughness')
    w = s['wind']
    if w:
        no(all(len(w['months'][str(m)]['hours'][str(h)]) == 3 and 0 <= w['months'][str(m)]['hours'][str(h)][0] < 360 and 0 <= w['months'][str(m)]['hours'][str(h)][2] <= 1 for m in map(int, w['months']) for h in range(9, 20)) and sorted(w['months']) == sorted(s['air']['months']), i, 'wind')
        o = s['air']; no(o['years'] == w['years'] and o['grid_km'] == w['grid_km'] in (9, 25), i, 'air')
        for m in map(int, w['months']):
            for h in range(9, 20): c = o['months'][str(m)]['hours'][str(h)]; no(len(c) == 3 and -20 < c[0] < 45 and 0 < c[1] <= 100 and 0 <= c[2] <= 100, i, 'air', m, h)
    else: dry.append(i); no(s['air'] is None, i, 'air without wind')
    no(s['sea'] is None or 0 <= s['sea']['bearing'] < 360 and 0 < s['sea']['km'] <= 40, i, 'sea'); no(s['enclosed'] in (True, False) and s['drawn_level'] in (15, 16, 17, 18, 19), i, 'enclosed or level')
    q = os.path.join(D, 'days', i + '.csv'); n = 0
    if os.path.exists(q):
        for r in csv.reader(open(q)): n += 1; no(len(r) == 57, i, 'days', r[:2])
    rows.append([i, s['field'], f"{p['basis']} {p['bearing']} ±{p['within']}" if p else '-', b['basis'] if b else '-', len(s['features']), f"{s['slope']['fall_per_100m']} m to {s['slope']['towards']:.0f}" if s['slope'] else '-', 'wind' if w else '-', max(0, n - 1)])
R = {x[:-5]: json.load(open(os.path.join(D, 'relief', x))) for x in sorted(os.listdir(os.path.join(D, 'relief')))}
for i, r in R.items():
    if i not in ids: continue
    s = load(i); c = s['centre']; no(list(r) == ['source', 'interval', 'smoothed_m', 'lines'] and r['interval'] in (5, 10, 20, 50) and r['smoothed_m'] == 200 and len({l['h'] for l in r['lines']}) <= 12, i, 'relief'); field = Polygon(s['boundary']['ring']).buffer(-1e-5) if s['boundary'] else Point(c).buffer(.0007)
    for l in r['lines']: no(l['h'] % r['interval'] == 0 and all(math.hypot(*to_m(q, c)) < 1502 for q in l['coordinates']) and not LineString(l['coordinates']).intersects(field), i, 'relief line', l['h'])
A = list(csv.DictReader(open(D + '/air.csv'))); no({a['ground_id'] for a in A} == set(G), 'air.csv grounds'); no(all(a['tz'] and bool(a['height']) != bool(a['height_note']) for a in A), 'air.csv blanks')
L = {i for i in ids if i in have and G[i]['country'] not in ('England', 'New Zealand')}; no(L <= set(R), 'no relief lines', *sorted(L - set(R)))
for a in A:
    if a['years']: no(all(float(a[f'tmin_{m}']) < float(a[f'tmax_{m}']) and float(a[f'dew_{m}']) < float(a[f'tmax_{m}']) for m in range(1, 13) if a[f'tmin_{m}']), a['ground_id'], 'climate')
for r in rows: print(' | '.join(map(str, r)))
print(len(ids), 'grounds looked at;', len(dry), 'still wait for their weather;', len(bad), 'faults'); print('\n'.join(bad)); sys.exit(bool(bad))
