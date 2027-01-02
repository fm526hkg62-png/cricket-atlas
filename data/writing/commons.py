"""commons.py <id or 'words to search'> ... [--within metres] [--sheet out.jpg]
Free pictures on Wikimedia Commons: for a ground, those taken within 500 m of its pin; for words, a search. --sheet draws them all, numbered, to be looked at."""
import sys
from lib import *
a = sys.argv[1:]; sheet = a.pop(a.index('--sheet') + 1) if '--sheet' in a else None; m = int(a.pop(a.index('--within') + 1)) if '--within' in a else 500
G = {g['id']: g for g in rows('grounds.csv')}; L = []
for q in [x for x in a if x[:2] != '--']:
    R = near(G[q]['lat'], G[q]['lon'], m) if q in G else search(q); print('##', q, len(R))
    for r in R:
        if r['title'] in [x['title'] for x in L]: continue
        L.append(r); print(f"{len(L):3} {r['title']} | {r['licence']} | {r['author'][:30]} | {r['w']}x{r['h']} | {r['date'][:16]} | {r['about'][:90]}")
M = load(META, {}); M.update({r['title']: r for r in L}); json.dump(M, open(META, 'w'), ensure_ascii=False)
if sheet and L:
    from PIL import Image, ImageDraw, ImageFont
    with ThreadPoolExecutor(3) as ex: P = list(ex.map(thumb, L))
    f = ImageFont.load_default(15); W, H = 380, 300; S = Image.new('RGB', (5 * W, H * -(-len(L) // 5))); d = ImageDraw.Draw(S)
    for n, (r, p) in enumerate(zip(L, P)):
        x, y = n % 5 * W, n // 5 * H; d.text((x + 3, y + 2), f"{n + 1} {r['title'][:46]}", fill='yellow', font=f)
        try: im = Image.open(p).convert('RGB'); im.thumbnail((W - 6, H - 26)); S.paste(im, (x, y + 22))
        except Exception: d.text((x + 3, y + 60), 'did not load', fill='red', font=f)
    S.save(sheet, quality=80); print(sheet)
