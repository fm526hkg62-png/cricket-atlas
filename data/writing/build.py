"""build.py <ids>         from the drafts in data/writing/grounds/: the spots file, the photographs and the description of these grounds
build.py --photos <ids>   the same, and makes every photograph again (needed when only a crop has changed)
build.py --descriptions   puts the descriptions of ALL drafts into descriptions.json again (sync.sh does this after a clash)"""
import io, sys
from lib import *
P = SITE + '/data/descriptions.json'
def descriptions(I):
    raw = open(P, encoding='utf-8').read(); d = json.loads(raw)
    for i in I:
        x = (draft(i) or {}).get('description')
        if x and x.get('text'): d[i] = {'text': x['text'], 'sources': x['sources']}
    open(P, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + ('\n' if raw.endswith('\n') else ''))
    subprocess.run([sys.executable, ROOT + '/data/texts.py'], check=True)
def licence(r): return {'CC0': 'CC0 (public domain)', 'No restrictions': 'No known copyright restrictions'}.get(r['licence'], r['licence'])
def licence_url(n):
    m = re.match(r'CC BY(-SA)? (\d\.\d)(?: (\w+))?$', n.strip())
    if m: return f"https://creativecommons.org/licenses/by{'-sa' if m[1] else ''}/{m[2]}/" + (m[3] + '/' if m[3] else '')
    return 'https://creativecommons.org/publicdomain/zero/1.0/' if n.startswith('CC0') else ''
def original(r):
    """the picture at 1280 px where it is that big. Commons answers 429 when asked too fast"""
    p = os.path.join(WORK, 'raw', re.sub(r'\W+', '_', r['title'])[-120:])
    if os.path.exists(p): return p
    U = [re.sub(r'/\d+px-', '/%dpx-' % z, r['thumb']) for z in (1280, 960) if z < r['w'] and r['thumb']] or [re.sub(r'/\d+px-', '/500px-', r['thumb']) if r['w'] > 500 and r['thumb'] else r['url']]
    for n in range(5):
        c = subprocess.run(['curl', '-sS', '-L', '-m', '40', '-A', AGENT, '-o', p + '.part', '-w', '%{http_code} %{content_type}', U[0 if n < 3 else n % len(U)]], capture_output=True, text=True).stdout
        if c.startswith('200 image'): os.replace(p + '.part', p); return p
        time.sleep(2 + 3 * n)
    sys.exit(f"{r['title']}: {c}")
def image(r, cut, key):
    from PIL import Image, ImageOps, ImageCms
    Image.MAX_IMAGE_PIXELS = None
    im = Image.open(original(r)); icc = im.info.get('icc_profile'); im = ImageOps.exif_transpose(im)
    if icc:
        try: im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile('sRGB'), outputMode='RGB')
        except Exception: pass
    im = im.convert('RGB')
    if cut: w, h = im.size; im = im.crop((int(cut[0] * w), int(cut[1] * h), int(cut[2] * w), int(cut[3] * h)))
    b = im.copy(); b.thumbnail((1200, 1200), Image.LANCZOS); b.save(f'{SITE}/img/spots/{key}.jpg', quality=82, optimize=True, progressive=True)
    im.thumbnail((480, 480), Image.LANCZOS); im.save(f'{SITE}/img/spots/{key}-small.jpg', quality=78, optimize=True, progressive=True)
def snap(at, f):
    """on to the surveyor's shape, where the spot names one"""
    from shapely.geometry import shape, Point
    from shapely.ops import nearest_points
    s = shape(f['shape']); s = s if s.is_valid else s.buffer(0); p = Point(at); a = .00004
    if s.geom_type in ('Polygon', 'MultiPolygon'):
        t = s if s.buffer(-a).is_empty else s.buffer(-a)
        if t.distance(p) > 2e-6: p = nearest_points(t, p)[0]
    elif s.distance(p) > a + 2e-6: p = nearest_points(s, p)[0]
    return [round(p.x, 6), round(p.y, 6)]
def build(i, G):
    d = draft(i); pin = (float(G[i]['lat']), float(G[i]['lon'])); s = survey(i) or sys.exit(i + ': no survey yet'); F = {f['id']: f for f in s['features']}; L, keep = [], set()
    old = {s['photo']['file']: s['photo']['source_url'] for s in (load(f'{SITE}/data/spots/{i}.json') or {'spots': []})['spots'] if s['photo']}
    for x in d['spots']:
        la, lo = map(float, x['ll'].split(',')); at = [round(lo, 6), round(la, 6)]
        if x.get('feature'): at = snap(at, F[x['feature']]) if x['feature'] in F else sys.exit(f"{i}: {x['name']}: the survey has no {x['feature']}")
        L.append((way(pin, (at[1], at[0]))[1], at, x))
    O = []
    for n, (_, at, x) in enumerate(sorted(L, key=lambda q: q[0]), 1):
        o = dict(n=n, kind=x['kind'], name=x['name'], at=at, feature=x.get('feature'), text=x['text'], basis=x['basis'], sources=[], gone=x.get('gone', False), photo=None); q = x.get('photo')
        if q:
            r = photo(q['title']) or sys.exit(f"{i}: Commons has no picture titled {q['title']}"); k = f'{i}-{n}'
            if REDO or old.get(k + '.jpg') != r['page'] or not os.path.exists(f'{SITE}/img/spots/{k}-small.jpg'): image(r, q.get('crop'), k)
            keep |= {k + '.jpg', k + '-small.jpg'}
            o['photo'] = dict(file=k + '.jpg', caption=q['caption'], author=q.get('author') or r['author'], licence=licence(r), licence_url=licence_url(r['licence']), source_url=r['page'])
        for y in x['sources']:
            y = o['photo']['source_url'] if y == 'photo' and o['photo'] else y
            if y not in o['sources']: o['sources'].append(y)
        O.append(o)
    for f in os.listdir(SITE + '/img/spots'):
        if re.fullmatch(re.escape(i) + r'-\d+(-small)?\.jpg', f) and f not in keep: os.remove(SITE + '/img/spots/' + f)
    json.dump({'spots': O, 'notes': d.get('notes', [])}, open(f'{SITE}/data/spots/{i}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(i, len(O), 'spots,', len(keep) // 2, 'photographs,', len(d.get('notes', [])), 'notes')
REDO = '--photos' in sys.argv; sys.argv = [a for a in sys.argv if a != '--photos']
if sys.argv[1:] == ['--descriptions']: descriptions(drafted())
else:
    I = ids(sys.argv[1:]); G = {g['id']: g for g in rows('grounds.csv')}
    for i in I: build(i, G)
    descriptions(I)
