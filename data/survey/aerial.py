"""Stitch the aerial picture round a point. Tiles come off the project's free allowance, so each is fetched once and kept.
usage: aerial.py <ground id or lat,lon> <zoom> <half width in metres> <out.jpg> [plain]"""
import csv, io, math, os, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
from geo import ROOT, CACHE, tile, untile, to_m, to_ll
KEY = re.search(r"key: '([^']+)'", open(os.path.join(ROOT, 'site', 'config.js')).read()).group(1)
TILES = os.path.join(CACHE, 'aerial'); os.makedirs(TILES, exist_ok=True)

def fetch(z, x, y):
    p = os.path.join(TILES, f'{z}_{x}_{y}.jpg')
    if not os.path.exists(p) or os.path.getsize(p) < 500:
        subprocess.run(['curl', '-s', '-m', '40', '--retry', '2', '-o', p, '-e', 'https://fm526hkg62-png.github.io/',
                        f'https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}?token={KEY}'])
        with open(os.path.join(CACHE, 'aerial-count.txt'), 'a') as f: f.write(f'{z}_{x}_{y}\n')
    return Image.open(p).convert('RGB')

class View:
    """A square picture, half metres each way from the point, at one zoom, enlarged by up."""
    def __init__(self, lon, lat, z, half, up=1):
        self.o, self.z, self.up = (lon, lat), z, up
        self.mpp = 40075016.686 * math.cos(math.radians(lat)) / 2 ** z / 256
        r = half / self.mpp / 256
        self.x, self.y = tile(lat, lon, z)
        self.l, self.t = self.x - r, self.y - r
        x0, x1, y0, y1 = int(self.l), int(self.x + r), int(self.t), int(self.y + r)
        im = Image.new('RGB', ((x1 - x0 + 1) * 256, (y1 - y0 + 1) * 256))
        for i in range(x0, x1 + 1):
            for j in range(y0, y1 + 1):
                try: im.paste(fetch(z, i, j), ((i - x0) * 256, (j - y0) * 256))
                except Exception as e: print('no tile', z, i, j, e)
        a, b, s = round((self.l - x0) * 256), round((self.t - y0) * 256), round(r * 512)
        self.l, self.t = x0 + a / 256, y0 + b / 256
        self.im = im.crop((a, b, a + s, b + s)).resize((round(s * up), round(s * up)), Image.LANCZOS)
    def px(self, pt):
        x, y = tile(pt[1], pt[0], self.z)
        return (x - self.l) * 256 * self.up, (y - self.t) * 256 * self.up
    def grid(self, step=20):
        """dotted grid labelled in metres east and north of the point"""
        d = ImageDraw.Draw(self.im, 'RGBA'); w = self.im.size[0]
        f = ImageFont.load_default(13); half = int(w / 2 * self.mpp / self.up // step * step)
        for m in range(-half, half + 1, step):
            col = (255, 255, 0, 150) if m % (step * 5) == 0 else (255, 255, 255, 80)
            x = self.px(to_ll(m, 0, self.o))[0]; y = self.px(to_ll(0, m, self.o))[1]
            d.line([x, 0, x, w], fill=col, width=1); d.line([0, y, w, y], fill=col, width=1)
            for a in (0, w - 14): d.text((x + 2, a), str(m), fill='yellow', font=f)
            for a in (0, w - 30): d.text((a, y + 1), str(m), fill='cyan', font=f)
        return self

def where(a):
    if ',' in a:
        la, lo = map(float, a.split(',')); return lo, la
    g = {r['id']: r for r in csv.DictReader(open(os.path.join(ROOT, 'site/data/grounds.csv'), encoding='utf-8'))}[a]
    return float(g['lon']), float(g['lat'])

if __name__ == '__main__':
    lon, lat = where(sys.argv[1]); z, half = int(sys.argv[2]), float(sys.argv[3])
    mpp = 40075016.686 * math.cos(math.radians(lat)) / 2 ** z / 256
    v = View(lon, lat, z, half, up=min(4, 1500 / (2 * half / mpp)))
    if 'plain' not in sys.argv: v.grid(10 if half <= 60 else 20 if half <= 200 else 50)
    v.im.save(sys.argv[4], quality=90); print(sys.argv[4], v.im.size, f'{v.mpp / v.up:.3f} m a pixel')
