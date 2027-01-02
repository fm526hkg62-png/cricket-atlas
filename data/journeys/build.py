"""build.py [words]   writes site/data/journeys/<tour>.json for every tour (or those whose id holds the words), every leg by the usual way of its time.
Tours with legs on record are written by hand in landmarks.py and are left alone here."""
import collections, csv, json, os, sys
from routes import *
import usual
SITE = os.path.join(HERE, '../../site/data/'); OUT = os.path.join(SITE, 'journeys/')
RECORD = set(open(os.path.join(HERE, 'landmarks.txt')).read().split())
R = lambda f: list(csv.DictReader(open(SITE + f, encoding='utf-8')))
G = {g['id']: g for g in R('grounds.csv')}
def pin(i): return [round(float(G[i]['lon']), 5), round(float(G[i]['lat']), 5)]
def all_stops():
    """the stops of every tour in the page's order (stopsOf in site/js/trip.js): by first day; on one day tour games, then internationals, then the Test, each in the order of its file"""
    S = collections.defaultdict(list)
    for r in R('matches.csv'): S[r['tour_id']].append((r['start_date'], r['end_date'], r['id'], r['ground_id'], 'w'))
    for r in R('internationals.csv'): S[r['tour_id']].append((r['start_date'], r['end_date'], r['id'], r['ground_id'], 'i'))
    for r in R('tests.csv'): S[r['tour_id']].append((r['start_date'], r['end_date'], r['tour_id'] + '-T' + r['no'], r['ground_id'], 'T'))
    return {t: sorted(s, key=lambda x: (x[0], x[4] == 'T')) for t, s in S.items()}
APART = 'Two English sides toured that season. These two games belong to different sides, so nobody made this journey.'
SIDE = {r['id']: 'Shrewsbury' if 'Shrewsbury' in r['team_a'] + r['team_b'] else 'Vernon' if 'Vernon' in r['team_a'] + r['team_b'] else '' for r in R('matches.csv') if r['tour_id'] == 'england-in-australia-1887-88'}
def name(x, date):
    if x in ('A', 'B', ''): return ''
    return called(x[1] if isinstance(x, tuple) else x, date)
NET = {'England': 'uk', 'Wales': 'uk', 'Ireland': 'uk', 'Northern Ireland': 'uk', 'Scotland': 'uk', 'Australia': 'aus', 'New Zealand': 'nz', 'South Africa': 'sa', 'Zimbabwe': 'sa', 'India': 'India', 'Pakistan': 'India', 'Bangladesh': 'India'}
def leg(ga, gb, date):
    """{mode, miles, path or parts, rule} of one leg"""
    a, b = pin(ga), pin(gb); A, B = G[ga], G[gb]; d = hav(a, b); mode, rule = usual.usual(date, A, B); net = NET.get(A['country'], 'wi'); parts = None
    if mode == 'air':
        parts = by_air(a, b, date, net, False, (A['town'], B['town']))
        if not parts and len(by_road(a, b, date, net)) > 2: mode, rule = 'road', 22
        elif not parts: parts = by_air(a, b, date, net, True, (A['town'], B['town']))
    elif mode in ('rail', 'sea'):
        parts = by_land_and_sea(a, b, net, date)
        far = sum(miles(p[3]) for p in parts) / d if parts else 9
        if not parts or mode == 'rail' and (d < 45 and far > 2.2 or d < 100 and far > 3) and miles(by_road(a, b, date, net)) < far * d * .7: mode, rule, parts = 'road', 23, None
    elif rule == 12:
        parts = by_land_and_sea(a, b, 'sa', date, 500)
        if parts and d < 100 and sum(miles(p[3]) for p in parts) > 3 * d: parts = None
    if mode == 'road' and not parts: parts = [('road', '', '', by_road(a, b, date, net))]
    out = []
    for m, n, to, p in parts:
        p = [[round(x, 4), round(y, 4)] for x, y in p]
        if m == 'road' and net in ('uk', 'aus', 'nz', 'sa', 'India') and len(p) == 2: p = [[round(x, 4), round(y, 4)] for x, y in by_road(p[0], p[1], date, net)]
        if m == 'sea': p = [[round(x, 4), round(y, 4)] for x, y in curve(p)]
        if n == 'A' or p is parts[0][3]: p[0] = a
        out.append(dict(mode=m, to=name(to, date), miles=round(miles(p)) or 1, path=p))
    out[0]['path'][0] = a; out[-1]['path'][-1] = b
    for p in out:
        if p['mode'] == 'air': p['path'] = None
    by = collections.Counter()
    for p in out: by[p['mode']] += p['miles']
    o = dict(mode=by.most_common(1)[0][0], basis='usual', miles=sum(p['miles'] for p in out))
    if len(out) == 1: o['path'] = out[0]['path']
    else: o['path'] = None; o['parts'] = out
    o['rule'] = str(rule); return o
def curve(p, step=60):
    o = [p[0]]
    for a, b in zip(p, p[1:]):
        d = hav(a, b); n = max(1, math.ceil(d / step)); f = math.radians; w = d / 3958.75
        for i in range(1, n):
            t = i / n; x = [0, 0, 0]
            for (lo, la), k in ((a, math.sin((1 - t) * w) / math.sin(w)), (b, math.sin(t * w) / math.sin(w))): x[0] += k * math.cos(f(la)) * math.cos(f(lo)); x[1] += k * math.cos(f(la)) * math.sin(f(lo)); x[2] += k * math.sin(f(la))
            o.append([math.degrees(math.atan2(x[1], x[0])), math.degrees(math.atan2(x[2], math.hypot(x[0], x[1])))])
        o.append(b)
    return o
def chapters(S):
    T_ = [i for i, s in enumerate(S) if s[4] == 'T']; out = []
    if not T_: return out
    def c(n, i, j):
        if i <= j: out.append({'name': n, 'from': S[i][2], 'to': S[j][2], 'text': '', 'sources': []})
    f, l = T_[0], T_[-1]
    if f: c('Before the first Test', 0, f)
    if l > f: c('Between the Tests', f + 1, l)
    c('After the last Test', l + 1, len(S) - 1)
    return out
if __name__ == '__main__':
    A = all_stops(); os.makedirs(OUT, exist_ok=True); n = 0
    for t in [r['id'] for r in R('tours.csv')]:
        if t in RECORD or sys.argv[1:] and not any(w in t for w in sys.argv[1:]): continue
        S = A[t]; L = []
        for a, b in zip(S, S[1:]):
            if a[3] != b[3]: L.append({'from': a[2], 'to': b[2], **leg(a[3], b[3], b[0]), 'note': APART if t == 'england-in-australia-1887-88' and SIDE.get(a[2]) and SIDE.get(b[2]) and SIDE[a[2]] != SIDE[b[2]] else '', 'sources': []})
        json.dump({'tour': t, 'voyage_out': None, 'voyage_home': None, 'legs': L, 'chapters': chapters(S)}, open(OUT + t + '.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); n += 1
    print(n, 'tours written')
