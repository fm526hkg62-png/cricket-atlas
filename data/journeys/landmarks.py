"""landmarks.py [words]   writes site/data/journeys/<tour>.json for the tours researched leg by leg: tours/<tour id>.py.
Such a file holds
  LEGS      {('02', '03'): rec('rail', 'Derby', note='...', src=[...])}  the legs on record, by the last part of the two stops' ids; every other leg takes the usual way (build.py)
  OUT, HOME voyage(ship, [ports], depart, arrive, calls=[(port, date)], text, sources) or None
  CHAPTERS  [(name, first stop, last stop, text, [sources])]
rec(mode, *via): one way all along, by the towns of `via`, each a name of towns.json. rec(parts=[(mode, 'Town where it ends', [towns on the way]), ...]): several ways; the last ends at the ground, its town ''. By sea, where `via` names two or more ports of ocean.py, the way is the lane between them. A fourth item names the railway map (of routes.py) of another country than the leg's; '' draws straight from town to town.
The three tours of the pilot were written before this script and are not made by it."""
import importlib.util, sys; sys.dont_write_bytecode = True
from build import *
import ocean
def rec(mode='', *via, parts=None, note='', src=()): return dict(parts=parts or [(mode, '', list(via))], note=note, src=list(src))
def unwrap(p):
    o = [list(p[0])]
    for x, y in p[1:]: o.append([round(x + round((o[-1][0] - x) / 360) * 360, 4), round(y, 4)])
    return o
def sail(ports): return unwrap(curve(unwrap(ocean.way(ports)), 90))
def place(n):
    n = {'Barbados': 'Bridgetown'}.get(n, n); return list(ocean.at(n)) if any(n in l[:2] for l in ocean.LANES) else list(ocean.ABROAD.get(n) or T[n])
def voyage(ship, ports, depart='', arrive='', calls=(), text='', src=(), parts=None):
    """parts: [(mode, ship, [ports or towns], railway map, 'usual')] where the passage changes ship or goes by train; without a railway map (the last two items may be left out) the line goes straight from town to town; 'usual' marks a stretch no record describes"""
    shown = lambda n: {'Gqeberha': 'Port Elizabeth'}.get(n, n.split(',')[0])
    o = dict(ship=ship, **{'from': ports[0], 'to': ports[-1]}, depart=depart, arrive=arrive, calls=[dict(port=shown(p), at=place(p), date=d) for p, d in calls])
    if parts:
        out = []; end = None
        for m, s, w, *more in parts:
            q = [place(x) for x in w]; net, usual = (list(more) + ['', ''])[:2]
            p = sail(w) if m == 'sea' else route(m, [end or q[0]] + q[1:], net, '1999-01-01') if net else q
            p = unwrap(p)
            if end: k = round((end[0] - p[0][0]) / 360) * 360; p = [end] + [[round(x + k, 4), y] for x, y in p[1:]]
            end = p[-1]; out.append(dict(mode=m, **({'ship': s} if s else {}), **({'basis': 'usual'} if usual else {}), to=shown(w[-1]), path=p, miles=round(miles(p))))
        o['parts'] = out; o['path'] = [c for i, p in enumerate(out) for c in p['path'][1 if i else 0:]]; o['miles'] = sum(p['miles'] for p in out)
    else: o['path'] = sail(ports); o['miles'] = round(miles(o['path']))
    for c in o['calls']:                                                          # the same side of the 180th meridian as the line
        x = min((q for q in o['path']), key=lambda q: abs((q[0] - c['at'][0] + 180) % 360 - 180) + abs(q[1] - c['at'][1]))[0]; c['at'] = [round(c['at'][0] + round((x - c['at'][0]) / 360) * 360, 3), c['at'][1]]
    o.update(text=text, sources=list(src)); return o
def route(mode, points, net, date):
    """the way through the points, by the railways, ships or roads of the day"""
    p = [points[0]]
    for a, b in zip(points, points[1:]):
        if mode in ('rail', 'sea'):
            q = by_land_and_sea(a, b, net, date); q = [c for x in q for c in x[3]] if q else [a, b]
        else: q = by_road(a, b, date, net)
        if mode == 'sea': q = curve(q)
        p += [list(c) for c in q[1:]]
    p = [[round(x, 4), round(y, 4)] for x, y in p]; p[0], p[-1] = list(points[0]), list(points[-1]); return [c for i, c in enumerate(p) if not i or c != p[i - 1]]
def record(ga, gb, date, r):
    a, b = pin(ga), pin(gb); net = NET.get(G[ga]['country'], 'wi'); out = []; at = a
    for i, (mode, to, via, *more) in enumerate(r['parts']):
        last = i == len(r['parts']) - 1; lane = mode == 'sea' and len(via) > 1 and all(any(v in l[:2] for l in ocean.LANES) for v in via); end = b if last else list(ocean.at(via[-1])) if lane else place(to)
        if mode == 'air': out.append(dict(mode=mode, to=called(to, date) if to else '', miles=round(hav(at, end)), path=None))
        elif lane:
            p = sail(via); p[0] = list(at) if hav(at, p[0]) < 12 else p[0]
            if last: p.append(list(b))
            end = p[-1]; out.append(dict(mode=mode, to=called(to, date) if to else '', miles=round(miles(p)), path=p))
        else: q = [at] + [place(v) for v in via] + [end]; p = [list(c) for c in q] if more == [''] else route(mode, q, more[0] if more else net, date); out.append(dict(mode=mode, to=called(to, date) if to else '', miles=round(miles(p)), path=p))
        at = end
    by = collections.Counter()
    for p in out: by[p['mode']] += p['miles']
    o = dict(mode=by.most_common(1)[0][0], basis='record', miles=sum(p['miles'] for p in out))
    if len(out) == 1: o['path'] = out[0]['path']
    else: o['path'] = None; o['parts'] = out
    o.update(rule='', note=r['note'], sources=r['src']); assert r['src'], (ga, gb, 'no source'); return o
def write(t):
    s = importlib.util.spec_from_file_location('tour', os.path.join(HERE, 'tours', t + '.py')); m = importlib.util.module_from_spec(s)
    m.__dict__.update(rec=rec, voyage=voyage); s.loader.exec_module(m); S = all_stops()[t]; full = lambda k: t + '-' + k if k else ''; L = []; D = dict(m.LEGS)
    for a, b in zip(S, S[1:]):
        if a[3] == b[3]: continue
        r = D.pop((a[2][len(t) + 1:], b[2][len(t) + 1:]), None)
        L.append({'from': a[2], 'to': b[2], **(record(a[3], b[3], b[0], r) if r else {**leg(a[3], b[3], b[0]), 'note': '', 'sources': []})})
    assert not D, ('no such legs', D.keys())
    C = [{'name': n, 'from': full(f), 'to': full(e), 'text': x, 'sources': list(q)} for n, f, e, x, q in m.CHAPTERS]
    json.dump({'tour': t, 'voyage_out': m.OUT, 'voyage_home': m.HOME, 'legs': L, 'chapters': C}, open(OUT + t + '.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(t, 'legs', len(L), 'on record', sum(l['basis'] == 'record' for l in L), 'miles', sum(l['miles'] for l in L), 'out', m.OUT and m.OUT['miles'], 'home', m.HOME and m.HOME['miles'])
if __name__ == '__main__':
    for f in sorted(os.listdir(os.path.join(HERE, 'tours'))):
        if f.endswith('.py') and (not sys.argv[1:] or any(w in f for w in sys.argv[1:])): write(f[:-3])
