"""Write site/data/shapes.json: every boundary in metres round its pitch, turned so that the pitch line runs up the page."""
import json, math, os
from geo import ROOT, SURVEYS, load, to_m
out = {}
for x in sorted(os.listdir(SURVEYS)):
    s = load(x[:-5])
    if not s['boundary']: continue
    p = s['pitch']; b = p['bearing'] if p else 0; c = p['centre'] if p else s['centre']; t = math.radians(b); r = [to_m(q, c) for q in s['boundary']['ring'][:-1]]
    r = [[round(e * math.cos(t) - n * math.sin(t), 1), round(e * math.sin(t) + n * math.cos(t), 1)] for e, n in r]
    if len(r) > 48: r = [r[round(k * len(r) / 40)] for k in range(40)]
    out[s['id']] = {'ring': r + [r[0]], 'pitch': bool(p), 'bearing': p['bearing'] if p else None}
json.dump(out, open(os.path.join(ROOT, 'site/data/shapes.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); print(len(out), 'shapes')
