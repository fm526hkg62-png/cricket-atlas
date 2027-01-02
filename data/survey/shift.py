"""Is the aerial picture at the shallower levels the same photograph, in the same place, as at the deepest? Outlines drawn on one level stand beside the field on another when it is not.
usage: shift.py <ids or lots>     how many metres east and north each level lies from the deepest one (sharp under about 8: another photograph, no answer)
The survey is drawn on the level the page shows when it opens on the ground; write level= in the ground's file when that is not 19."""
import csv, os, sys
import numpy as np
from PIL import Image, ImageFilter
from aerial import View, where
from geo import ROOT, SURVEYS, load
from lots import chosen
TOP = {g['id']: int(g['imagery_max_zoom']) for g in csv.DictReader(open(os.path.join(ROOT, 'site/data/grounds.csv'), encoding='utf-8'))}; N, HALF = 512, 128
def edges(im):
    a = np.asarray(im.convert('L').resize((N, N), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.5)), float); y, x = np.gradient(a); return np.hypot(x, y)
def corr(a, b):
    w = np.hanning(N)[:, None] * np.hanning(N); A, B = (np.fft.fft2((q - q.mean()) * w) for q in (a, b)); R = A * B.conj(); c = np.fft.ifft2(R / (abs(R) + 1e-6)).real
    y, x = (v if v < N / 2 else v - N for v in np.unravel_index(c.argmax(), c.shape)); return -x * 2 * HALF / N, y * 2 * HALF / N, c.max() / c.std()
for i in chosen(sys.argv[1:]):
    lon, lat = load(i)['centre'] if os.path.exists(os.path.join(SURVEYS, i + '.json')) else where(i); V = {}
    for z in range(17, TOP[i] + 1):
        v = View(lon, lat, z, HALF + 4); x, y = v.px((lon, lat)); r = HALF / v.mpp; V[z] = edges(v.im.transform((N, N), Image.AFFINE, (2 * r / N, 0, x - r, 0, 2 * r / N, y - r), Image.BICUBIC))
    print(i, 'deepest', TOP[i], *['| %d: E %+.1f N %+.1f m (sharp %.0f)' % (z, *corr(V[TOP[i]], V[z])) for z in range(17, TOP[i])])
