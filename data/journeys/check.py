"""check.py   every journey file against the contract and the atlas's stops. BAD must be empty; LOOK is for the eye."""
import sys; sys.dont_write_bytecode = True
from build import *
NAMES = ['The voyage out', 'Before the first Test', 'Between the Tests', 'After the last Test', 'The voyage home']
RULES = set(__import__('re').findall(r'^(\d+)\.', open(os.path.join(HERE, 'rules.md'), encoding='utf-8').read(), 8)); bad, look, C = [], [], collections.Counter()
A = all_stops(); TT = [r['id'] for r in R('tours.csv')]
for t in TT:
    f = OUT + t + '.json'
    if not os.path.exists(f): bad.append((t, 'no file')); continue
    j = json.load(open(f, encoding='utf-8')); S = A[t]; I = {s[2]: s for s in S}
    want = [(a[2], b[2]) for a, b in zip(S, S[1:]) if a[3] != b[3]]
    if [(l['from'], l['to']) for l in j['legs']] != want: bad.append((t, 'legs are not the stops')); continue
    for l in j['legs']:
        k = (l['from'], l['to']); a, b = pin(I[k[0]][3]), pin(I[k[1]][3]); P = l.get('parts') or [l]; d = hav(a, b); C[l['basis'], '+'.join(p['mode'] for p in P)] += 1
        if l['basis'] == 'usual' and l['rule'] not in RULES: bad.append((k, 'rule', l['rule']))
        if l['basis'] == 'record' and not l['sources']: bad.append((k, 'no source'))
        if abs(sum(p['miles'] for p in P) - l['miles']) > 1: bad.append((k, 'miles are not the sum'))
        if P[0]['path'] and hav(P[0]['path'][0], a) > .1 or P[-1]['path'] and hav(P[-1]['path'][-1], b) > .1: bad.append((k, 'ends'))
        for p, q in zip(P, P[1:]):
            if p['path'] and q['path'] and hav(p['path'][-1], q['path'][0]) > .1: bad.append((k, 'a gap between parts'))
            if not p['to']: bad.append((k, 'a part goes nowhere'))
        for p in P:
            if p['mode'] == 'air':
                if l.get('basis') == 'usual' and p['path']: bad.append((k, 'a flight with a path'))
            elif not p['path'] or abs(miles(p['path']) - p['miles']) > 2: bad.append((k, 'path and miles', p['mode'], p['miles']))
            if p['mode'] == 'road' and len(P) > 1 and p['miles'] > 130: look.append((k, 'a long road beside another way', p['miles']))
        if d > 15 and l['miles'] > d * 2: look.append((k, 'far round', round(d), l['miles'], [(p['mode'], p.get('to'), p['miles']) for p in P]))
        for p in P:
            if p['mode'] == 'road' and len(p['path']) == 2 and p['miles'] > 25: look.append((k, 'a straight road', p['miles']))
        if l['mode'] == 'road' and l['miles'] > 320: look.append((k, 'a long road', l['miles']))
    for c in j['chapters']:
        if c['name'] not in NAMES or c['from'] and c['from'] not in I or c['to'] and c['to'] not in I: bad.append((t, c['name']))
print(C.most_common()); print('LOOK', len(look)); [print('  ', *x) for x in look]; print('BAD', len(bad)); [print('  ', *x) for x in bad[:40]]
