"""look.py out.jpg <id>   three maps of a ground side by side: the aerial picture with the spots of its draft, the map of its streets, the map of its country"""
import sys
from lib import *
from PIL import Image, ImageDraw, ImageFont
i = ids(sys.argv[2:3])[0]; g = next(x for x in rows('grounds.csv') if x['id'] == i); c = (float(g['lat']), float(g['lon'])); s = 800; W = Image.new('RGB', (3 * s, s)); F = ImageFont.load_default(16)
for n, (layer, z) in enumerate((('World_Imagery', 18), ('World_Topo_Map', 16), ('World_Topo_Map', 13))):
    im, x0, y0 = crop(layer, *c, z, s); d = ImageDraw.Draw(im); d.line((s / 2 - 9, s / 2, s / 2 + 9, s / 2), fill='red', width=2); d.line((s / 2, s / 2 - 9, s / 2, s / 2 + 9), fill='red', width=2)
    if n < 2:
        for k, f in enumerate((draft(i) or {}).get('spots', [])):
            la, lo = map(float, f['ll'].split(',')); X, Y = px(la, lo, z); X -= x0; Y -= y0
            if 0 < X < s and 0 < Y < s: d.ellipse((X - 4, Y - 4, X + 4, Y + 4), outline='red', width=2); d.text((X + 7, Y - 9), f['name'], fill='white', font=F, stroke_width=3, stroke_fill='#b00')
            elif n == 0: d.text((5, s - 24 - 20 * k), 'outside: ' + f['name'], fill='white', font=F, stroke_width=2, stroke_fill='black')
    W.paste(im, (n * s, 0))
W.save(sys.argv[1], quality=85)
