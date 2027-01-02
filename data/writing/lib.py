"""Shared by every script here: paths, the atlas's data, Wikidata's query service, Wikipedia's dump, Commons, map tiles.
Everything fetched is kept in ~/work/writing (set WRITING to put it elsewhere), never in the repository."""
import bz2, csv, html, json, math, os, re, signal, sqlite3, subprocess, sys, time, urllib.parse
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE, DRAFTS = os.path.join(ROOT, 'site'), os.path.join(ROOT, 'data/writing/grounds')
WORK = os.environ.get('WRITING') or os.path.expanduser('~/work/writing')
FACTS = '/mnt/project-files/atlas/builder-notes/e/writer/facts/'
AGENT = 'ResearchFetcher/1.0'
signal.signal(signal.SIGPIPE, signal.SIG_DFL)      # so that '| head' ends a script quietly
for d in ('', 'tiles', 'raw', 'thumbs', 'dump'): os.makedirs(os.path.join(WORK, d), exist_ok=True)

def rows(name): return list(csv.DictReader(open(os.path.join(SITE, 'data', name), encoding='utf-8')))
def load(path, other=None):
    return json.load(open(path, encoding='utf-8')) if os.path.exists(path) else other
def draft(i): return load(os.path.join(DRAFTS, i + '.json'))
def survey(i): return load(os.path.join(SITE, 'data/surveys', i + '.json'))
def drafted(): return sorted(f[:-5] for f in os.listdir(DRAFTS) if f.endswith('.json'))
def ids(args):
    """ground ids as given; @file reads them from a file, one a line; 'all' is every ground that has a draft"""
    out = []
    for a in args: out += drafted() if a == 'all' else open(a[1:]).read().split() if a[0] == '@' else [a]
    known = {g['id'] for g in rows('grounds.csv')}
    wrong = [i for i in out if i not in known]
    if wrong: sys.exit('no such ground: ' + ' '.join(wrong))
    return out

def sparql(q):
    for n in range(4):
        r = subprocess.run(['curl', '-sS', '-m', '58', '-A', AGENT, '-H', 'Accept: application/sparql-results+json', '--data-urlencode', 'query=' + q, 'https://query.wikidata.org/sparql'], capture_output=True, text=True).stdout
        try: return [{k: v['value'] for k, v in b.items()} for b in json.loads(r)['results']['bindings']]
        except Exception: time.sleep(4 * (n + 1))
    print('the query service gave no answer', file=sys.stderr); return []

# ---- Wikimedia Commons, through Wikidata's query service (its own interface refuses this machine)
EXT = 'Artist LicenseShortName DateTimeOriginal ImageDescription'.split()
OUT = {'url': 'imageinfo/ii/@url', 'thumb': 'imageinfo/ii/@thumburl', 'w': 'imageinfo/ii/@width', 'h': 'imageinfo/ii/@height', 'page': 'imageinfo/ii/@descriptionurl', **{k: f'imageinfo/ii/extmetadata/{k}/@value' for k in EXT}}
def clean(s): return re.sub(r'\s+', ' ', re.sub('<[^>]+>', ' ', html.unescape(re.sub(r'<style.*?</style>', '', s or '', flags=re.S)))).strip()
def commons(generator, n=40):
    q = ('SELECT * WHERE { SERVICE wikibase:mwapi { bd:serviceParam wikibase:endpoint "commons.wikimedia.org"; wikibase:api "Generator"; ' + generator
         + ' mwapi:prop "imageinfo"; mwapi:iiprop "url|size|mime|extmetadata"; mwapi:iiurlwidth "500" . ?t wikibase:apiOutput mwapi:title. '
         + ' '.join(f'?{k} wikibase:apiOutput "{p}" .' for k, p in OUT.items()) + ' } } LIMIT %d' % n)
    R = []
    for b in sparql(q):
        if 'url' in b: R.append(dict(title=b['t'][5:], w=int(b['w']), h=int(b['h']), url=b['url'].split('?')[0], thumb=b.get('thumb', '').split('?')[0], page=b.get('page', ''), author=clean(b.get('Artist')), licence=clean(b.get('LicenseShortName')), date=clean(b.get('DateTimeOriginal')), about=clean(b.get('ImageDescription'))[:160]))
    return R
def search(words, n=30):
    return commons('mwapi:generator "search"; mwapi:gsrsearch "%s"; mwapi:gsrnamespace "6"; mwapi:gsrlimit "%d";' % (words.replace('\\', '').replace('"', '\\"'), n), n)
def near(lat, lon, metres=500, n=60):
    return commons('mwapi:generator "geosearch"; mwapi:ggscoord "%s|%s"; mwapi:ggsradius "%d"; mwapi:ggsnamespace "6"; mwapi:ggslimit "%d";' % (lat, lon, metres, n), n)
META = os.path.join(WORK, 'photos.json')
def photo(title):
    """the record of one picture, by its exact title (without File:)"""
    M = load(META, {})
    if title not in M:
        w = ' '.join(re.findall(r"[\w'’]+", re.sub(r'\.\w{3,4}$', '', title)))
        for s in ('intitle:"%s"' % w, w):
            hit = [r for r in search(s, 20) if r['title'] == title]
            if hit: M = load(META, {}); M[title] = hit[0]; json.dump(M, open(META, 'w'), ensure_ascii=False); break
    return M.get(title)
def thumb(r):
    p = os.path.join(WORK, 'thumbs', re.sub(r'\W+', '_', r['title'])[-90:] + '.jpg')
    if not os.path.exists(p): subprocess.run(['curl', '-sS', '-L', '-m', '30', '-A', AGENT, '-o', p, r['thumb'] or r['url']])
    return p

# ---- English Wikipedia, from the dump of 1 December 2026, by parts of the file (no page of the allowance)
DUMP = 'https://dumps.wikimedia.org/enwiki/20261201/enwiki-20261201-pages-articles-multistream'
D = os.path.join(WORK, 'dump/')
db = sqlite3.connect(D + 'pages.db', timeout=60); db.execute('create table if not exists p(title text primary key, redirect text, text text)')
def norm(t):
    t = re.sub(r' +', ' ', html.unescape(urllib.parse.unquote(t)).replace('_', ' ').split('#')[0].strip()); return t[:1].upper() + t[1:]
def have(t): return db.execute('select redirect, text from p where title=?', (t,)).fetchone()
def fetch(titles):
    todo = {norm(t) for t in titles}
    for _ in range(4):
        need = {t for t in todo if not have(t)}
        if not need: break
        if not os.path.exists(D + 'idx.txt'): sys.exit('run data/writing/start.sh first')
        open(D + 'need.txt', 'w').write('\n'.join(need | {html.escape(t, quote=False) for t in need}) + '\n')
        r = subprocess.run(['awk', '-F:', 'NR==FNR{w[$0]=1;next}{t=$0;sub(/^[0-9]+:[0-9]+:/,"",t);if(t in w)print $1"\t"t}', D + 'need.txt', D + 'idx.txt'], capture_output=True, text=True).stdout
        off = {}
        for l in r.splitlines(): o, t = l.split('\t', 1); off.setdefault(int(o), []).append(html.unescape(t))
        for t in need - {t for v in off.values() for t in v}: db.execute('insert or replace into p values(?,?,?)', (t, None, None))
        a = [int(l) for l in open(D + 'offsets.txt')]; end = dict(zip(a, a[1:]))
        def get(o):
            for n in range(4):
                q = subprocess.run(['curl', '-sSf', '-A', AGENT, '-r', f'{o}-{end[o] - 1}', DUMP + '.xml.bz2'], capture_output=True)
                try: return o, bz2.decompress(q.stdout).decode()
                except Exception: time.sleep(3 * (n + 1))
            print('FAIL', o, file=sys.stderr); return o, ''
        with ThreadPoolExecutor(3) as ex:
            for o, x in ex.map(get, sorted(off)):
                for pg in re.findall(r'<page>.*?</page>', x, re.S):
                    t = html.unescape(re.search(r'<title>(.*?)</title>', pg)[1])
                    if t in off[o]:
                        rd, tx = re.search(r'<redirect title="(.*?)"', pg), re.search(r'<text[^>]*>(.*?)</text>', pg, re.S)
                        db.execute('insert or replace into p values(?,?,?)', (t, html.unescape(rd[1]) if rd else None, html.unescape(tx[1]) if tx else ''))
        db.commit(); todo |= {norm(have(t)[0]) for t in list(todo) if have(t) and have(t)[0]}
    db.commit()
def article(t):
    """(title, wikitext) after redirects, or (None, '')"""
    fetch([t]); t = norm(t)
    for _ in range(4):
        h = have(t)
        if not h: break
        if h[0]: t = norm(h[0]); continue
        return (t, h[1]) if h[1] is not None else (None, '')
    return None, ''
def plain(t):
    t = re.sub(r'<!--.*?-->|<ref[^>]*/>|<ref.*?</ref>', '', t, flags=re.S)
    def brace(m):
        p = m[0][2:-2].split('|'); return p[1] + ' ' + p[2] if len(p) > 2 and p[0].lower().startswith(('convert', 'cvt')) else ''
    for _ in range(6): t = re.sub(r'\{\{[^{}]*\}\}', brace, t)
    t = re.sub(r'\{\|.*?\|\}', '', t, flags=re.S); t = re.sub(r'\[\[(?:File|Image):[^\[\]]*(?:\[\[[^\]]*\]\][^\[\]]*)*\]\]', '', t)
    return re.sub(r"'{2,}", '', re.sub(r'\[\[(?:[^|\]]*\|)?([^\]]*)\]\]', r'\1', t)).replace('&nbsp;', ' ')
def sentences(t): return [s.strip() for s in re.split(r'(?<=[.!?])\s+|\n', t) if len(s.strip()) > 25]

# ---- maps: Esri's aerial picture and its topographic map, each tile fetched once and kept
KEY = re.search(r"key: '([^']+)'", open(os.path.join(SITE, 'config.js')).read())[1]
def tile(layer, z, x, y):
    from PIL import Image
    p = os.path.join(WORK, 'tiles', f'{layer}_{z}_{x}_{y}.jpg')
    for old in (os.path.expanduser(f'~/work/tilecache/{"w" if layer == "World_Imagery" else "t"}{z}_{x}_{y}.jpg'),):
        if not os.path.exists(p) and os.path.exists(old): p = old
    if not os.path.exists(p) or os.path.getsize(p) < 500:
        u = f'https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}?token={KEY}' if layer == 'World_Imagery' else f'https://services.arcgisonline.com/arcgis/rest/services/{layer}/MapServer/tile/{z}/{y}/{x}'
        subprocess.run(['curl', '-sS', '-m', '40', '--retry', '2', '-e', 'https://fm526hkg62-png.github.io/', '-o', p, u])
    try: return Image.open(p).convert('RGB')
    except Exception: return Image.new('RGB', (256, 256))
def px(la, lo, z): n = 2 ** z * 256; return (lo + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n
def crop(layer, la, lo, z, s):
    from PIL import Image
    X, Y = px(la, lo, z); x0, y0 = int(X - s / 2), int(Y - s / 2); im = Image.new('RGB', (s, s))
    T = [(x, y) for x in range(x0 // 256, (x0 + s) // 256 + 1) for y in range(y0 // 256, (y0 + s) // 256 + 1)]
    with ThreadPoolExecutor(6) as ex:
        for (x, y), t in zip(T, ex.map(lambda q: tile(layer, z, *q), T)): im.paste(t, (x * 256 - x0, y * 256 - y0))
    return im, x0, y0
def way(a, b):
    """metres and compass bearing from a to b, both (lat, lon)"""
    dx = (b[1] - a[1]) * 111320 * math.cos(math.radians(a[0])); dy = (b[0] - a[0]) * 110950
    return math.hypot(dx, dy), math.degrees(math.atan2(dx, dy)) % 360
