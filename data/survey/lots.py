"""The lots of the roll-out: lots.json {lot: {lane, ids}}. usage: lots.py             every lot and how far it has come
       lots.py <lot>      its grounds, one a line, with the matches there, the survey's state and the level of the aerial
       lots.py make       deals the lots anew (done once, on 2 January 2027; do not do it again)
A lot mixes the famous and the obscure: the grounds of a lane are ranked by the number of their matches and dealt out like cards."""
import collections, csv, json, os, sys
from drawings import drawn, skipped
from geo import HERE, ROOT, SURVEYS
F = os.path.join(HERE, 'lots.json'); rd = lambda f: list(csv.DictReader(open(os.path.join(ROOT, 'site/data', f), encoding='utf-8')))
LANES = [('A', 'b1', ('England', 'Wales', 'Ireland', 'Northern Ireland'), 6), ('B', 'b2', ('Australia',), 6), ('C', 'b3', ('South Africa', 'Zimbabwe'), 3), ('B', 'b3nz', ('New Zealand',), 1),
         ('C', 'b5', ('India', 'Pakistan', 'Sri Lanka', 'Bangladesh', 'United Arab Emirates'), 5), ('A', 'b4', None, 1)]
def chosen(words):
    """ground ids, from ids and the names of lots"""
    L = json.load(open(F)) if os.path.exists(F) else {}; return [i for w in words for i in (L[w]['ids'] if w in L else [w])]

def matches(): return collections.Counter(m['ground_id'] for f in ('matches.csv', 'internationals.csv', 'tests.csv') for m in rd(f))

if __name__ == '__main__':
    N = matches(); G = {g['id']: g for g in rd('grounds.csv')}
    if sys.argv[1:] == ['make']:
        L = {}; done = set(drawn()); named = {c for l in LANES for c in l[2] or ()}
        for lane, batch, lands, n in LANES:
            ids = sorted((i for i, g in G.items() if i not in done and (g['country'] in lands if lands else g['country'] not in named)), key=lambda i: (-N[i], i))
            for k in range(n): L[f'{batch}-{k + 1}' if n > 1 else batch] = {'lane': lane, 'ids': ids[k::n]}
        json.dump(L, open(F, 'w'), indent=0); sys.exit()
    L = json.load(open(F)); D, K = set(drawn()), set(skipped())
    if sys.argv[1:]:
        for i in L[sys.argv[1]]['ids']: print(f"{i:<52}{N[i]:>4} matches  {'surveyed' if i in D else 'left out' if i in K else 'to do':<9} level {G[i]['imagery_max_zoom']:<3} {G[i]['name_original'] or G[i]['name_current']}, {G[i]['town']}, {G[i]['country']}")
    else:
        for k, v in L.items(): print(k, 'lane', v['lane'], len(v['ids']), 'grounds,', sum(i in D for i in v['ids']), 'surveyed,', sum(i in K for i in v['ids']), 'left out; most matches:', ', '.join(v['ids'][:3]), '; fewest:', ', '.join(v['ids'][-2:]))
