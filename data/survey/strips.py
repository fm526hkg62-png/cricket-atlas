"""Measure the direction of the strips on a square. The picture inside a circle on the square is summed along every
direction in turn; the sums differ most from line to line when the direction runs along the strips.
usage: strips.py <lon> <lat> <zoom> <radius in metres> <bearing read by eye>"""
import sys
import numpy as np
from scipy.ndimage import gaussian_filter
from aerial import View

def strips(lon, lat, z, radius, eye, reach=20):
    v = View(lon, lat, z, radius + 14, up=1); m = v.mpp
    a = np.asarray(v.im).astype(float); h = a.shape[0]
    y, x = np.mgrid[0:h, 0:h]; e, n = (x - h / 2 + .5) * m, (h / 2 - y - .5) * m
    inside = e ** 2 + n ** 2 < radius ** 2
    chans = [c - gaussian_filter(c, 3 / m) for c in (a[:, :, 0], a[:, :, 1], a[:, :, 0] - a[:, :, 1])]
    best = []
    for c in chans:
        out = []
        for b in np.arange(eye - reach, eye + reach + .01, .5):
            t = np.radians(b); off = e * np.cos(t) - n * np.sin(t)      # distance to the side of the line
            k = np.floor((off[inside] + radius) / max(.4, m)).astype(int)
            s = np.bincount(k, c[inside]); w = np.bincount(k); ok = w > 20
            out.append(((s[ok] / w[ok]) ** 2 * w[ok]).sum() / w[ok].sum())
        out = np.array(out); i = int(out.argmax())
        if 0 < i < len(out) - 1:
            p = out[i - 1:i + 2]; d = (p[0] - p[2]) / (2 * (p[0] - 2 * p[1] + p[2]) or 1) * .5
        else: d = 0
        best.append((round(float(eye - reach + i * .5 + d) % 180, 1), round(float(out.max() / np.median(out)), 1)))
    return best                                                          # (bearing, how far it stands out) for red, green, red less green

if __name__ == '__main__':
    lon, lat, z, r, eye = map(float, sys.argv[1:6]); print(strips(lon, lat, int(z), r, eye))
