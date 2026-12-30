"""Nearest sea shore of each surveyed ground, for the breeze: writes cache-free results to sea.json (draw.py puts them in the surveys).
Which grounds lie near a sea: Natural Earth's 1:10 million coast. That coast can be 2 km out, so where it runs within 45 km the
shore is measured on Esri's World Topo Map (zoom 13 or 14): the water joined to a point in the open sea, with every
channel narrower than 400 m closed first, so that a river, a harbour basin or a lake is not taken for the sea.
usage: sea.py [out folder for check pictures]"""
import json, math, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from geo import CACHE, HERE, load, tile, to_ll, to_m, bearing, untile
T = os.path.join(CACHE, 'topo'); os.makedirs(T, exist_ok=True)
# a point in the open sea for each ground whose coast lies within 45 km (lat, lon), and the zoom
SEED = {'arundel-castle-arundel': (50.77, -0.55, 13), 'melbourne-cricket-ground-melbourne': (-37.90, 144.93, 13), 'waca-ground-perth': (-31.96, 115.70, 13),
        'north-marine-road-ground-scarborough': (54.300, -0.385, 14), 'st-lawrence-ground-canterbury': (51.39, 1.09, 13),
        'pukekura-park-new-plymouth': (-39.035, 174.07, 14), 'jarrett-park-montego-bay': (18.480, -77.935, 14)}
FAR = ['lords-london', 'eastern-oval-ballarat', 'eden-gardens-kolkata', 'boland-park-paarl', 'city-oval-pietermaritzburg', 'palam-a-stadium-delhi',
       'back-creek-ground-bendigo', 'old-wanderers-johannesburg', 'bramall-lane-sheffield']

def get(q):
    z, x, y = q; p = os.path.join(T, f'{z}_{x}_{y}.jpg')
    if not os.path.exists(p) or os.path.getsize(p) < 300:
        subprocess.run(['curl', '-sf', '-m', '30', '--retry', '3', '-o', p, f'https://services.arcgisonline.com/arcgis/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}'], check=True)
    return np.asarray(Image.open(p).convert('RGB')).astype(int)

def shore(i, out=None):
    la, lo, z = SEED[i]; c = load(i)['centre']; mpp = 40075016.686 * math.cos(math.radians(c[1])) / 2 ** z / 256
    cx, cy = tile(c[1], c[0], z); sx, sy = tile(la, lo, z); r = math.hypot(sx - cx, sy - cy) + .3
    x0, x1, y0, y1 = int(cx - r), int(cx + r), int(cy - r), int(cy + r); Q = [(z, x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
    with ThreadPoolExecutor(8) as ex: A = list(ex.map(get, Q))
    n = x1 - x0 + 1; im = np.vstack([np.hstack(A[k * n:k * n + n]) for k in range(y1 - y0 + 1)])
    w = (im[:, :, 2] > 215) & (im[:, :, 2] - im[:, :, 0] > 35) & (im[:, :, 1] - im[:, :, 0] > 12)
    w = nd.binary_closing(w, iterations=4)            # labels and ferry lines printed on the water
    k = round(200 / mpp); disk = np.hypot(*np.mgrid[-k:k + 1, -k:k + 1]) <= k
    lab, _ = nd.label(nd.binary_opening(np.pad(w, k, mode='edge'), disk)[k:-k, k:-k]); s = lab[int((sy - y0) * 256), int((sx - x0) * 256)]; assert s, (i, 'the seed is not water')
    sea = nd.binary_dilation(lab == s, iterations=3) & w; yy, xx = np.nonzero(sea); px, py = (cx - x0) * 256, (cy - y0) * 256
    d = np.hypot(xx - px, yy - py); j = d.argmin(); lat, lon = untile(x0 + xx[j] / 256, y0 + yy[j] / 256, z); e, m = to_m([lon, lat], c)
    if out:
        p = Image.fromarray(im.astype('uint8')); g = np.array(p); g[sea] = g[sea] // 2 + [0, 0, 100]; p = Image.fromarray(g.astype('uint8')); dr = ImageDraw.Draw(p)
        dr.line([px, py, xx[j], yy[j]], fill='red', width=4); p.thumbnail((700, 700)); p.save(os.path.join(out, 'sea-' + i + '.png'))
    return {'bearing': round(bearing(e, m)) % 360, 'km': round(math.hypot(e, m) / 1000, 1)}

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else None
    r = {i: shore(i, out) for i in SEED}; r = {i: v if v['km'] <= 40 else None for i, v in r.items()} | {i: None for i in FAR}
    json.dump(r, open(os.path.join(HERE, 'sea.json'), 'w'), indent=0); print(*r.items(), sep='\n')
