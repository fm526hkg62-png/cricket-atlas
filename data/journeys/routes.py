"""The route of a leg, once usual.py has said the way: the railway lines open on that day, the ships between two ports, the main roads, the nearest airports.
Railways: rail_*.py. Sea lanes: sea.py. Airports: airports.py. Places: towns.json (Wikidata). Roads: Natural Earth 1:10m, public domain, fetched once into ~/work/ne."""
import heapq, importlib, json, math, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from sea import LANES
from airports import AIR
from roads_more import ROADS
T = json.load(open(os.path.join(HERE, 'towns.json'), encoding='utf-8'))
NE = os.path.expanduser('~/work/ne/roads.geojson')
def hav(a, b):
    f = math.radians; h = math.sin(f(b[1] - a[1]) / 2) ** 2 + math.cos(f(a[1])) * math.cos(f(b[1])) * math.sin(f(b[0] - a[0]) / 2) ** 2
    return 7917.5 * math.asin(min(1, math.sqrt(h)))
def miles(p): return sum(hav(a, b) for a, b in zip(p, p[1:]))
# ---- what a town was called, and is called on the page
TITLE = {'Gqeberha': 'Port Elizabeth', 'Nxuba': 'Cradock', 'Qonce': "King William's Town", 'Makhanda, South Africa': 'Grahamstown', 'Uitenhage': 'Uitenhage', 'Mafikeng': 'Mafeking', 'Harare': 'Salisbury', 'Prayagraj': 'Allahabad', 'Mumbai': 'Bombay', 'Kolkata': 'Calcutta', 'Chennai': 'Madras', 'Bengaluru': 'Bangalore', 'Varanasi': 'Benares', 'Vadodara': 'Baroda', 'Pune': 'Poona', 'Kanpur': 'Cawnpore', 'Kingston upon Hull': 'Hull', 'Mysore': 'Mysore', 'Royal Tunbridge Wells': 'Tunbridge Wells'}
def called(title, date=''):
    if title == 'Harare' and date >= '1982-04-18': return 'Harare'
    return TITLE.get(title, title.split(',')[0].split(' (')[0].replace(' railway station', ''))
# ---- the railway and the sea
def add(net, a, b, w, kind, path): net.setdefault(a, []).append((b, w, kind, path)); net.setdefault(b, []).append((a, w, kind, path[::-1]))
RAIL = {'uk': 'rail_uk', 'aus': 'rail_aus', 'nz': 'rail_nz', 'sa': 'rail_sa', 'zim': 'rail_sa', 'India': 'rail_asia', 'Pakistan': 'rail_asia'}
_nets = {}
def surface(country, date):
    """the network of railways and ships open on a day"""
    L = importlib.import_module(RAIL[country]).LINES if country in RAIL else []
    opened = tuple(i for i, l in enumerate(L) if not (len(l) > 3 and l[3].get('end', 9999) <= int(date[:4])) and (str(l[0]) if len(str(l[0])) > 4 else f'{l[0]}-12-31' if str(l[0]) == date[:4] else f'{l[0]}-01-01') <= date)
    if (country, opened) not in _nets:
        net = {}
        for i in opened:
            t = L[i][2].split('|'); slow = L[i][3].get('slow', 1) if len(L[i]) > 3 else 1
            for a, b in zip(t, t[1:]): add(net, a, b, hav(T[a], T[b]) * slow, 'rail', [T[a], T[b]])
        if country == 'aus' and '1881-02-03' <= date < '1883-06-14': add(net, 'Wodonga', 'Albury', 10, 'road', [T['Wodonga'], T['Albury']])      # the railways stood on either side of the Murray
        if country != 'uk':
            for a, b, p in LANES:
                add(net, ('port', a), ('port', b), miles(p) * (1.8 if country in ('sa', 'zim') else 1.5) + 25, 'sea', p)
                for e, q in ((a, p[0]), (b, p[-1])):
                    if e in net and not any(x[0] == ('port', e) for x in net[e]): add(net, e, ('port', e), hav(T[e], q) + 1, 'rail', [T[e], q])
        _nets[country, opened] = net
    return _nets[country, opened]
def where(n): return T[n] if isinstance(n, str) else next((p[0] if a == n[1] else p[-1]) for a, b, p in LANES if n[1] in (a, b))
def dijkstra(net, start, goal, extra):
    """start and goal are free points; extra gives their links into the net"""
    best, back, q, k = {start: 0}, {}, [(0, 0, start)], 0
    while q:
        d, _, n = heapq.heappop(q)
        if n == goal:
            out = []
            while n != start: n, e = back[n]; out.append(e)
            return d, out[::-1]
        if d > best.get(n, 9e9): continue
        for m, w, kind, path in list(net.get(n, ())) + extra.get(n, []):
            if d + w < best.get(m, 9e9): best[m] = d + w; back[m] = (n, (kind, path, n, m)); k += 1; heapq.heappush(q, (d + w, k, m))
    return None
def by_land_and_sea(a, b, country, date, reach=90):
    """parts of a journey by the railways and ships of the day: [(mode, from title, to title, path)], or None"""
    net = surface(country, date); ex = {'A': [], 'B': []}
    for end, p in (('A', a), ('B', b)):
        near = sorted((hav(p, where(n)), str(n), n) for n in net)[:12 if reach < 200 else 25]
        for d, _, n in near:
            if d > reach or d > near[0][0] * 2 + 6: continue
            if d <= 12: w, kind = d * 1.3, 'link'
            else: w, kind = d * 4, 'road'
            if end == 'A': ex['A'].append((n, w, kind, [p, where(n)]))
            else: ex.setdefault(n, []).append(('B', w, kind, [where(n), p]))
    r = dijkstra(net, 'A', 'B', ex)
    if not r: return None
    parts = []
    for kind, path, n, m in r[1]:
        mode = kind
        if parts and (parts[-1][0] == mode or mode == 'link' or parts[-1][0] == 'link' and mode != 'sea'):
            if parts[-1][0] == 'link': parts[-1][0] = mode
            parts[-1][2] = m; parts[-1][3] += path[1:]
        else: parts.append([mode, n, m, list(path)])
    # a first or last mile from ground to quay goes with the ship's town
    out = []
    for p in parts:
        if p[0] == 'link': p[0] = 'road'
        if out and p[0] == 'rail' and miles(p[3]) < 12 and out[-1][0] == 'sea' and p is parts[-1]: p[0] = 'road'
        out.append(p)
    if len(out) > 1 and out[0][0] in ('rail', 'road') and miles(out[0][3]) < 14 and out[1][0] == 'sea': out[1][3] = out[0][3] + out[1][3][1:]; out = out[1:]
    if len(out) > 1 and out[-1][0] in ('rail', 'road') and miles(out[-1][3]) < 14 and out[-2][0] == 'sea': out[-2][3] += out[-1][3][1:]; out[-2][2] = out[-1][2]; out = out[:-1]
    return [(p[0], p[1], p[2], p[3]) for p in out]
# ---- the roads
_grid, _road, _comp, _of, _at, _more = {}, {}, {}, {}, {}, set()
COST = {'Major Highway': 1, 'Beltway': 1, 'Bypass': 1, 'Secondary Highway': 1.12, 'Road': 1.25, 'Unknown': 1.25}
BRIDGES = [((-2.75, 51.55, -2.61, 51.625), 1966), ((-0.60, 53.60, -0.30, 53.78), 1981)]      # the Severn and the Humber, closed to the road before
BOX = [(-11, 49.8, 2, 59), (113, -44, 154, -10), (166, -47.5, 179, -34), (16, -35, 41, -15), (66, 5, 97, 37), (-62.5, 5, -56, 12), (-79, 17.5, -76, 18.7), (51, 22, 57, 26.5), (-82, 24, -80, 27)]
STEP = .01
def roads():
    """Natural Earth's roads do not always meet where they should, so they are laid on a grid of a hundredth of a degree: lines that share a cell, or lie in neighbouring cells, join"""
    if _road: return
    if not os.path.exists(NE):
        os.makedirs(os.path.dirname(NE), exist_ok=True)
        subprocess.run(['curl', '-sSf', '-A', 'ResearchFetcher/1.0', '-o', NE, 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_roads.geojson'], check=True)
    cell = lambda p: (round(p[0] / STEP), round(p[1] / STEP))
    for f in json.load(open(NE))['features']:
        t, g = f['properties']['type'], f['geometry']
        if t not in COST or not g: continue
        for l in [g['coordinates']] if g['type'] == 'LineString' else g['coordinates']:
            x, y = l[0][:2]
            if not any(x0 < x < x1 and y0 < y < y1 for x0, y0, x1, y1 in BOX): continue
            last = None
            for p, q in zip(l, l[1:]):
                n = max(1, math.ceil(max(abs(p[0] - q[0]), abs(p[1] - q[1])) / STEP))
                for i in range(n + 1):
                    z = (p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n); c = cell(z)
                    _road.setdefault(c, {}); _at.setdefault(c, z)
                    if last is not None and c != last:
                        w = hav(_at[last], _at[c]) * COST[t]
                        if w < _road[last].get(c, 9e9): _road[last][c] = _road[c][last] = w
                    last = c
    for _, where_, r in ROADS:
        r = [near_cell(T[n]) for n in r.split('|')]
        for p, q in zip(r, r[1:]):
            n = max(1, math.ceil(max(abs(p[0] - q[0]), abs(p[1] - q[1])))); last = None
            for i in range(n + 1):
                c = (round(p[0] + (q[0] - p[0]) * i / n), round(p[1] + (q[1] - p[1]) * i / n)); _more.update({c} - set(_road)); _road.setdefault(c, {}); _at.setdefault(c, (c[0] * STEP, c[1] * STEP))
                if last is not None and c != last: _road[last][c] = _road[c][last] = hav(_at[last], _at[c])
                last = c
    for c in _road:
        for d in ((1, 0), (0, 1), (1, 1), (1, -1)):
            e = (c[0] + d[0], c[1] + d[1])
            if e in _road and e not in _road[c]: _road[c][e] = _road[e][c] = hav(_at[c], _at[e]) * 1.6
    seen = {}
    for n in _road:
        if n in seen: continue
        stack, k = [n], len(_comp); c = 0; seen[n] = k
        while stack:
            x = stack.pop(); c += 1
            for y in _road[x]:
                if y not in seen: seen[y] = k; stack.append(y)
        _comp[k] = c
    _of.update(seen)
    for n in _road: _grid.setdefault((int(_at[n][0] // .5), int(_at[n][1] // .5)), []).append(n)
def near_cell(p): return (round(p[0] / STEP), round(p[1] / STEP))
def near_road(p, big=400, around=False):
    """the nearest points of the map's roads; with `around`, the nearest in each of eight directions as well"""
    roads(); c = (int(p[0] // .5), int(p[1] // .5)); N = []
    for r in (1, 2, 3):
        N = [(hav(p, _at[n]), n) for i in range(-r, r + 1) for j in range(-r, r + 1) for n in _grid.get((c[0] + i, c[1] + j), ()) if _comp[_of[n]] >= big]
        if N: break
    N.sort()
    if around:
        W = {}
        for w, n in N:
            if w < 7: W.setdefault(int((math.degrees(math.atan2(_at[n][1] - p[1], (_at[n][0] - p[0]) * .65)) % 360) // 45), (w, n))
        return N[:6] + [x for x in W.values() if x not in N[:6] and not wet(p, _at[x[1]], .5)]
    return N[:6] + [x for x in N[6:200] if x[1] not in _more][:4] if any(n in _more for _, n in N[:6]) else N[:6]
def thin(p, tol=.009):
    if len(p) < 3: return p
    a, b = p[0], p[-1]; k = math.cos(math.radians(a[1])); dx, dy = (b[0] - a[0]) * k, b[1] - a[1]; L = math.hypot(dx, dy) or 1e-9
    d = [(abs(dy * (q[0] - a[0]) * k - dx * (q[1] - a[1])) / L if L > 1e-6 else math.hypot((q[0] - a[0]) * k, q[1] - a[1]), i) for i, q in enumerate(p)]
    m, i = max(d)
    return thin(p[:i + 1], tol)[:-1] + thin(p[i:], tol) if m > tol else [a, b]
_memo, _land = {}, []
def wet(a, b, limit=4):
    """does a straight line between two points cross more than four (or `limit`) miles of water?"""
    from shapely.geometry import shape, LineString
    from shapely.strtree import STRtree
    if not _land:
        g = [shape(f['geometry']).buffer(.015) for f in json.load(open(os.path.join(HERE, '../../site/data/land.geojson')))['features']]; _land.extend([g, STRtree(g)])
    w = LineString([a, b])
    for i in _land[1].query(w): w = w.difference(_land[0][i])
    return w.length * 60 > limit
def by_road(a, b, date, country='', around=False):
    """points along the main roads from a to b, or a straight line where the two lie close or the map has no road"""
    y = int(date[:4]); d = hav(a, b); shut = tuple(box for box, when in BRIDGES if y < when) if country == 'uk' else ()
    key = (tuple(a), tuple(b), shut, around)
    if key in _memo: return _memo[key]
    if key[:1] and (key[1], key[0], shut, around) in _memo: return _memo[key[1], key[0], shut, around][::-1]
    out = [list(a), list(b)]
    if d >= 12:
        big = 20 if country == 'wi' else 400; S, E = near_road(a, big, around), {n: w for w, n in near_road(b, big, around)}; best, back, q = {}, {}, []
        for w, n in S: best[n] = w * 1.5; heapq.heappush(q, (w * 1.5 + hav(_at[n], b), w * 1.5, n))
        done, goal = set(), None
        while q:
            f, c, n = heapq.heappop(q)
            if n == 'B': goal = c; break
            if n in done: continue
            done.add(n)
            if n in E and c + E[n] * 1.5 < best.get('B', 9e9): best['B'] = c + E[n] * 1.5; back['B'] = n; heapq.heappush(q, (best['B'], best['B'], 'B'))
            for m, w in _road[n].items():
                if m in done or any(x0 < _at[n][0] < x1 and y0 < _at[n][1] < y1 for x0, y0, x1, y1 in shut): continue
                if c + w < best.get(m, 9e9): best[m] = c + w; back[m] = n; heapq.heappush(q, (c + w + hav(_at[m], b), c + w, m))
            if len(done) > 400000: break
        if goal is not None:
            n, p = back['B'], []
            while n in back: p.append(n); n = back[n]
            p.append(n); p = thin([list(a)] + [list(_at[x]) for x in p[::-1]] + [list(b)])
            if miles(p) < d * (2.6 if country == 'uk' else 2.2) or shut or wet(a, b): out = p
    if len(out) == 2 and d >= 12 and all(-61.9 < p[0] < -60.9 and 10 < p[1] < 10.9 for p in (a, b)) and (a[1] - 10.5) * (b[1] - 10.5) < 0: out = [list(a), [-61.41, 10.516], list(b)]      # Trinidad: by Chaguanas
    if not around and d >= 12 and len(out) > 2 and miles(out) > d * 1.5:                # a long way round: the nearest road may lead off on the wrong side
        o = by_road(a, b, date, country, True)
        if len(o) > 2 and miles(o) < miles(out) - 2: out = o
    _memo[key] = out
    return out
# ---- the air
def airport(p, date):
    y = int(date[:4]); return min((hav(p, T[a]), a, t) for a, t, x, z in AIR if x <= y <= z)
def by_air(a, b, date, country='', always=False, towns=('', '')):
    """parts of a flight: the road to the nearest airport of the day where the ground is more than 20 miles from it. None: so near that the road is shorter all the way"""
    (da, xa, ta), (db, xb, tb) = airport(a, date), airport(b, date); d = hav(a, b)
    if xa == xb: return [('air', '', '', [list(a), list(b)])] if always else None
    parts = []; ra = by_road(a, T[xa], date, country) if da > 20 and ta not in towns[0] else None; rb = by_road(T[xb], b, date, country) if db > 20 and tb not in towns[1] else None
    ground = (miles(ra) if ra else 0) + (miles(rb) if rb else 0)
    if ground and d < 250 and ground > d * .4 and not always: return None
    if ra: parts.append(('road', '', ta, ra))
    parts.append(('air', ta if ra else '', tb if rb else '', [T[xa] if ra else list(a), T[xb] if rb else list(b)]))
    if rb: parts.append(('road', tb, '', rb))
    return parts
