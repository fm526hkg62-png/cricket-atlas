"""Work out the measures of every survey from its ring and pitch. usage: measure.py [ids]"""
import json, os, sys
from shapely.geometry import Polygon
from geo import SURVEYS, load, to_m
from terrain import reach
import numpy as np

def measures(s):
    if not s['boundary']: return None
    ring = s['boundary']['ring']; p = s['pitch']; c = p['centre'] if p else s['centre']
    # shortest and longest reach over every degree
    d = [reach(ring, c, b) for b in range(360)]; o = {'straight': None, 'square': None}
    if p:
        b = p['bearing']; r = lambda x: round(reach(ring, c, x % 360), 1)
        o = {'straight': [r(b), r(b + 180)], 'square': [r(b + 90), r(b + 270)]}
    o.update(longest=round(max(d), 1), shortest=round(min(d), 1), area=round(Polygon([to_m(q, c) for q in ring]).area))
    return o

if __name__ == '__main__':
    for x in [i + '.json' for i in sys.argv[1:]] or sorted(os.listdir(SURVEYS)):
        s = load(x[:-5]); s['measures'] = json.loads(json.dumps(measures(s))); print(x[:-5], s['measures'])
        json.dump(s, open(os.path.join(SURVEYS, x), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
