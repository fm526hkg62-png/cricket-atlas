"""Hourly wind, temperature, dew point, humidity and cloud from Open-Meteo's archive. Answers are kept raw and nothing is fetched twice. Only the weather lane runs this.
usage: wind_fetch.py plan            what is left to fetch, batch by batch, in weighted calls
       wind_fetch.py fetch <cap> [batches or ids]   cap = weighted calls allowed in this run (6,000 a day; 4,000 in an hour is kept to by itself)
A request of up to 14 days counts as one call, a longer one as days/14. Two economies, tested on ten grounds (README, "Weather"):
  months of cricket   the usual wind is fetched for the months in which the atlas has a match at the ground, with one month before and one after, 2020 to 2024
  one grid point      a one-day call (points) says which point of the 9 km grid a ground is answered from. Grounds on one point share one record, fetched for the one with most matches
                      in the months of them all; wind, cloud and humidity are the same to the last digit, and the temperature is put right for the height (air.py)
Order inside a batch: points, usual wind, match days since 1940 in spells of 14 days at most, the latest first."""
import collections, csv, datetime as dt, json, os, sys, time, urllib.error, urllib.request
from geo import HERE, ROOT
R = os.path.join(ROOT, 'site/data/'); C = os.environ.get('ATLAS_WEATHER', '/home/user/w/wx') + '/'; U = C + 'usual/'; POINTS = os.path.join(HERE, 'points.json'); os.makedirs(U, exist_ok=True)
rd = lambda f: list(csv.DictReader(open(R + f, encoding='utf-8'))); D = dt.date.fromisoformat; DAY = dt.timedelta(1); YEARS = range(2020, 2025); ONE = '2024-07-01'
ROWS = {g['id']: g for g in rd('grounds.csv')}; G = {i: (float(g['lat']), float(g['lon'])) for i, g in ROWS.items()}
LANDS = {'b1': ('England', 'Wales', 'Ireland', 'Northern Ireland'), 'b2': ('Australia',), 'b3': ('New Zealand', 'South Africa', 'Zimbabwe'), 'b5': ('India', 'Pakistan', 'Sri Lanka', 'Bangladesh', 'United Arab Emirates')}
ORDER = ('b1', 'b2', 'b3', 'b4', 'b5')
def batch(i): return next((b for b, c in LANDS.items() if ROWS[i]['country'] in c), 'b4')
GAMES = collections.defaultdict(list)
for m in rd('matches.csv') + rd('internationals.csv') + rd('tests.csv'): GAMES[m['ground_id']].append((m['start_date'], m['end_date'] or m['start_date']))
def days(i): return sorted({(D(a) + k * DAY).isoformat() for a, b in GAMES[i] for k in range((D(b) - D(a)).days + 1)})
def months(i):
    """the months with cricket at a ground, and one on either side"""
    return {(m - 1 + k) % 12 + 1 for m in {int(d[5:7]) for d in days(i)} for k in (-1, 0, 1)}
def weight(a, b): return max(1, ((D(b) - D(a)).days + 1) / 14)
def full(i): return f'{C}{i}_2020-01-01_2024-12-31.json'
def points(): return json.load(open(POINTS)) if os.path.exists(POINTS) else {}
HELD = None
def held(i, again=False):
    """[(first day, last day, file)] of the answers for usual months that are held for a ground"""
    global HELD
    if HELD is None or again:
        HELD = collections.defaultdict(list)
        for f in sorted(os.listdir(U)):
            q = f[:-5].split('_')
            if f.endswith('.json') and len(q) == 3: HELD[q[0]].append((q[1], q[2], U + f))
    return HELD[i]
def covered(i):
    """the months held for a ground in all five years, each with a day to spare on either side"""
    return {m for m in range(1, 13) if all(any(x <= a and b <= y for x, y, _ in held(i)) for a, b in runs({m}))}
def groups():
    """{grid point: [grounds, the one that is fetched first]}: a ground with a full record, then one whose months are held already, then the one with most matches.
    So a match or a ground added later does not change whose record is used"""
    o = collections.defaultdict(list)
    for i, p in points().items(): o[tuple(p[:2])].append(i)
    return {p: sorted(v, key=lambda i: (not os.path.exists(full(i)), -len(held(i)), -len(GAMES[i]), i)) for p, v in o.items()}
def runs(ms):
    """[(first day, last day)] of the spells of chosen months in 2020 to 2024, a day wider on each side, so that no first or last hour is lost to the clock"""
    o = []
    for y in YEARS:
        for m in range(1, 13):
            if m in ms:
                a, b = dt.date(y, m, 1), dt.date(y + m // 12, m % 12 + 1, 1) - DAY
                if o and a - o[-1][1] == DAY: o[-1][1] = b
                else: o.append([a, b])
    return [((a - DAY).isoformat(), (b + DAY).isoformat()) for a, b in o]
def spells(i):
    last = (dt.date.today() - 2 * DAY).isoformat(); ds = [d for d in days(i) if '1940-01-01' <= d <= last]; o = []; k = 0
    while k < len(ds):
        j = k
        while j + 1 < len(ds) and (D(ds[j + 1]) - D(ds[k])).days < 14: j += 1
        o.append((ds[k], ds[j])); k = j + 1
    return o
def plan(want=()):
    """[(batch, kind, ground, first day, last day, file)]"""
    P = []; known = points(); held('', True); K = groups()
    for b in ORDER:
        I = [i for i in G if batch(i) == b and (not want or b in want or i in want)]
        P += [(b, 'points', i, ONE, ONE, f'{U}{i}_point.json') for i in I if i not in known]
        for p, v in K.items():
            if os.path.exists(full(v[0])) or not any(i in I for i in v): continue
            P += [(b, 'usual', v[0], x, y, f'{U}{v[0]}_{x}_{y}.json') for x, y in runs(set().union(*(months(i) for i in v)) - covered(v[0]))]
        P += sorted(((b, 'days', i, x, y, f'{C}{i}_{x}_{y}.json') for i in I for x, y in spells(i)), key=lambda q: q[4], reverse=True)
    o = []; seen = set()
    for p in P:
        if p[5] not in seen and not os.path.exists(p[5]): seen.add(p[5]); o.append(p)
    return o

def table():
    T = collections.defaultdict(lambda: [0, 0.])
    for p in plan(): T[p[0], p[1]][0] += 1; T[p[0], p[1]][1] += weight(p[3], p[4])
    for b in ORDER: print(b, {k: (n, round(w)) for (c, k), (n, w) in T.items() if c == b}, 'calls', round(sum(w for (c, k), (n, w) in T.items() if c == b)))
    print('all', round(sum(w for n, w in T.values())))

def ask(p, hour):
    q = weight(p[3], p[4]); bad = 0
    while sum(x for t, x in hour if t > time.time() - 3600) + q > 3900: time.sleep(20)          # 4,000 an hour at most
    la, lo = G[p[2]]
    u = f'https://archive-api.open-meteo.com/v1/archive?latitude={la}&longitude={lo}&start_date={p[3]}&end_date={p[4]}&hourly=wind_speed_10m,wind_direction_10m,temperature_2m,dew_point_2m,relative_humidity_2m,cloud_cover&timezone=auto'
    while True:
        try:
            r = json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'ResearchFetcher/1.0'}), timeout=120)); json.dump(r, open(p[5] + '.part', 'w')); os.replace(p[5] + '.part', p[5]); hour.append((time.time(), q)); return q, r
        except urllib.error.HTTPError as e: m = e.read()[:200]; print(time.strftime('%T'), e.code, m, p[:5], flush=True); stop = b'aily' in m; wait = 65 if b'inute' in m or b'concurrent' in m else 900
        except Exception as e: print(time.strftime('%T'), repr(e)[:150], p[:5], flush=True); stop = False; wait = 20
        bad += 1
        if stop or bad > 6: return None, None
        time.sleep(wait)

def fetch(cap, want=()):
    used = 0; hour = []; known = points(); done = collections.Counter()
    while True:
        P = plan(want); first = [p for p in P if p[1] == 'points' and p[0] == P[0][0]] or [p for p in P if p[0] == P[0][0]]   # the plan is made again once a batch's points are known
        if not first: break
        for p in first:
            if used + weight(p[3], p[4]) > cap: print('cap reached'); break
            q, r = ask(p, hour)
            if q is None: print('stopped by the service'); break
            used += q; done[p[1]] += 1
            if p[1] == 'points': known[p[2]] = [r['latitude'], r['longitude'], r['elevation']]; json.dump(dict(sorted(known.items())), open(POINTS, 'w'), indent=0)
            time.sleep(max(1, q * .13))          # 600 weighted calls a minute at most: stay well below
        else: continue
        break
    print(time.strftime('%F %T'), 'used', round(used), dict(done)); return used

if __name__ == '__main__':
    if sys.argv[1] == 'plan': table()
    else: fetch(float(sys.argv[2]), sys.argv[3:])
