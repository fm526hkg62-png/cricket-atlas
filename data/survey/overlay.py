"""Draw a finished survey over the clean aerial picture. usage: overlay.py <out folder> [ids]"""
import math, os, sys
from PIL import ImageDraw, ImageFont
from aerial import View
from geo import SURVEYS, load, to_ll, to_m
COL = {'trees': '#7CFC00', 'hedge': '#7CFC00', 'pavilion': '#ff8c00', 'stand': '#ffd400', 'building': '#ff69b4', 'sightscreen': '#ffffff', 'marquee': '#ff00ff',
       'railway': '#00e5ff', 'road': '#c0c0c0', 'water': '#3fa9ff', 'church': '#ff0000', 'bank': '#b8ff9a', 'floodlight': '#ffff99'}
def overlay(i, out, zoom=None, half=None, size=1800):
    s = load(i); z = zoom or (18 if i in ('eastern-oval-ballarat', 'back-creek-ground-bendigo') else 19); c = s['centre']
    reach = [max(map(abs, to_m(q, c))) for q in (s['boundary'] or {'ring': []})['ring']]
    h = half or (max(reach) * 1.45 if reach else 130)
    v = View(c[0], c[1], z, h, up=1); v = View(c[0], c[1], z, h, up=size / v.im.size[0]); d = ImageDraw.Draw(v.im); f = ImageFont.load_default(20)
    for x in s['features']:
        g = x['shape']; col = COL.get(x['kind'], '#ffffff'); t = x['id'] + ' ' + x['kind'] + (f" {x['height']}m" if x['height'] else '')
        p = [v.px(q) for q in ([g['coordinates']] if g['type'] == 'Point' else g['coordinates'][0] if g['type'] == 'Polygon' else g['coordinates'])]
        if len(p) == 1: d.ellipse([p[0][0] - 9, p[0][1] - 9, p[0][0] + 9, p[0][1] + 9], outline=col, width=3)
        else: d.line(p, fill=col, width=3)
        n = len(p) - (g['type'] == 'Polygon') or 1; a, b = sum(q[0] for q in p[:n]) / n, sum(q[1] for q in p[:n]) / n
        d.text((a, b), t, fill=col, font=f, stroke_width=2, stroke_fill='black')
    if s['boundary']: d.line([v.px(q) for q in s['boundary']['ring']], fill='#ff2020', width=2)
    if s['pitch']:
        c = s['pitch']['centre']; b = math.radians(s['pitch']['bearing']); u = (math.sin(b), math.cos(b)); w = (u[1], -u[0])
        box = [v.px(to_ll(u[0] * k * 10.06 + w[0] * j * 1.525, u[1] * k * 10.06 + w[1] * j * 1.525, c)) for k, j in ((1, 1), (1, -1), (-1, -1), (-1, 1), (1, 1))]
        d.line(box, fill='#ffff00', width=2)
        for e in s['pitch']['ends']:
            t = math.radians(e['towards']); q = v.px(to_ll(math.sin(t) * 30, math.cos(t) * 30, c)); d.line([v.px(c), q], fill='#ffff00', width=1)
            d.text(q, e['name'], fill='#ffff00', font=f, stroke_width=2, stroke_fill='black')
    v.im.save(os.path.join(out, i + '.jpg'), quality=85)
if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for i in sys.argv[2:] or [x[:-5] for x in sorted(os.listdir(SURVEYS))]: overlay(i, sys.argv[1])
