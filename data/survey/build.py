"""Makes again, from files that belong to one ground each, every file that several lanes share. Run by push.sh after each rebase; takes a few seconds and fetches nothing.
  site/data/surveys/<id>.json   its `wind` and `air`, from data/weather/<id>.json, its `sea`, from sea.json, and the sentence for a field without a boundary
  site/data/shapes.json         every boundary in metres round its pitch, turned so that the pitch line runs up the page
  site/data/air.csv             height (the survey's, else heights.json), time zone (zones.json) and climate (data/weather/<id>.json)
Nothing in these may be typed or merged by hand. Needs nothing beyond Python."""
import csv, json, math, os
import drawings
from geo import HERE, ROOT, SURVEYS, load, to_m
DATA = os.path.join(ROOT, 'site/data'); WEATHER = os.path.join(ROOT, 'data/weather')
NO_EDGE = 'No boundary can be drawn here, so the fall of the field is not given.'   # where laser heights exist and only the edge of the field is missing
GONE = 'The field is gone, so its slope can no longer be measured.'
def edge(s, h, g):
    """the sentence for a fall that is not given, where it does not depend on a look at the heights"""
    if g.get('slope_why'): s['slope'], s['slope_note'] = None, g['slope_why']
    elif s['field'] == 'lost': s['slope'], s['slope_note'] = None, GONE
    elif not s['boundary'] and not s['slope'] and source(h) != 'copernicus': s['slope_note'] = NO_EDGE
def source(h): return h['source'] if h['source'] in ('terrain', 'copernicus', 'ga') else 'linz'
SEA = json.load(open(os.path.join(HERE, 'sea.json')))
def dump(p, d):
    new = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    if not os.path.exists(p) or open(p, encoding='utf-8').read() != new: open(p, 'w', encoding='utf-8').write(new)
def weather(i):
    p = os.path.join(WEATHER, i + '.json'); return json.load(open(p)) if os.path.exists(p) else {}

def shape(s):
    p = s['pitch']; b = p['bearing'] if p else 0; c = p['centre'] if p else s['centre']; t = math.radians(b); r = [to_m(q, c) for q in s['boundary']['ring'][:-1]]
    r = [[round(e * math.cos(t) - n * math.sin(t), 1), round(e * math.sin(t) + n * math.cos(t), 1)] for e, n in r]
    if len(r) > 48: r = [r[round(k * len(r) / 40)] for k in range(40)]
    return {'ring': r + [r[0]], 'pitch': bool(p), 'bearing': p['bearing'] if p else None}

def build():
    shapes = {}; tall = {}; n = 0; H = json.load(open(os.path.join(HERE, 'heights.json')))
    for x in sorted(os.listdir(SURVEYS)):
        i = x[:-5]; s = load(i); w = weather(i); s['wind'], s['air'], s['sea'] = w.get('wind'), w.get('air'), SEA[i]; edge(s, H[i], drawings.read(i)); n += bool(w); dump(os.path.join(SURVEYS, x), s)
        if s['boundary']: shapes[i] = shape(s)
        tall[i] = s['height']
    dump(os.path.join(DATA, 'shapes.json'), shapes)
    Z = json.load(open(os.path.join(HERE, 'zones.json'))); rows = []
    for g in csv.DictReader(open(os.path.join(DATA, 'grounds.csv'), encoding='utf-8')):
        i = g['id']; w = weather(i); c = w.get('climate', {}); h, note = tall.get(i, H[i]['height']), H[i].get('note', ''); eye = drawings.read(i).get('height')
        if eye: note = eye[1] if eye[0] is None else ''
        rows.append([i, '' if h is None else round(h), Z[i], w.get('years', '')] + [c.get(k, {}).get(str(m), '') for k in ('tmax', 'tmin', 'dew') for m in range(1, 13)] + [note, '' if h is None else source(H[i])])
    with open(os.path.join(DATA, 'air.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, lineterminator='\n'); w.writerow(['ground_id', 'height', 'tz', 'years'] + [f'{k}_{m}' for k in ('tmax', 'tmin', 'dew') for m in range(1, 13)] + ['height_note', 'height_from']); w.writerows(rows)
    print(len(shapes) and len(tall), 'surveys,', n, 'of them with weather;', len(shapes), 'shapes;', len(rows), 'grounds in air.csv,', sum(bool(r[3]) for r in rows), 'with climate')

if __name__ == '__main__': build()
