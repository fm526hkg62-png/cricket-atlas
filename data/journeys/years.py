"""years.py   writes lines.md: every railway line of the rail_*.py files with its year and the sentence of its Wikipedia article (dump of 1 December 2026) that gives it."""
import importlib, re, sys; sys.dont_write_bytecode = True
import os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '../writing')]
from lib import article, plain, fetch
M = [('England and Wales', 'rail_uk', 1880), ('Australia', 'rail_aus', 1876), ('New Zealand', 'rail_nz', 1929), ('South Africa and Rhodesia', 'rail_sa', 1888), ('India and Pakistan', 'rail_asia', 1933)]
L = {m: importlib.import_module(m).LINES for _, m, _ in M}; A = sorted({a for l in L.values() for x in l for a in x[1].split('|')}); fetch(A)
T = {a: re.split(r'(?<=[.!?])\s+|\n', plain(article(a)[1]).split('==References')[0]) for a in A}
o = ['# The railway lines behind the usual way of travel', '', 'Made by `years.py`; do not edit. Each line with the year from which the routes use it, and the sentence of its Wikipedia article that gives the year. "No sentence found" means that the year is the writer\'s own knowledge. That matters only for a line that opened after the first tour that could have used it; those are marked **check**.']; n = [0, 0, 0]
for name, m, first in M:
    o += ['', f'## {name} (first leg by rail: {first})', '', '| From | To | Year | Source |', '| --- | --- | --- | --- |']
    for y, a, t, *_ in L[m]:
        t = t.split('|'); best = (0, '')
        for x in a.split('|'):
            for s in T[x]:
                if str(y)[:4] in s and re.search(r'open|complet|inaugur|exten|reach|arriv|connect|link|driven|traffic', s):
                    k = 1 + 2 * sum(w.split(',')[0] in s for w in t) + sum(w.split(',')[0] in x for w in t) + bool(re.search('open|reach|complet', s)) - s.startswith('Category')
                    if k > best[0]: best = (k, f'{x}: "{s.strip()[:260]}"'.replace('|', '/'))
        n[0] += 1; late = int(str(y)[:4]) > first
        if not best[0]: n[1] += 1; n[2] += late
        o.append(f"| {t[0].split(',')[0]} | {t[-1].split(',')[0]} | {y} | {best[1] or ('**check** ' if late else '') + 'No sentence found in ' + a.replace('|', '; ')} |")
open(os.path.join(HERE, 'lines.md'), 'w').write('\n'.join(o) + '\n'); print('lines, without a sentence, of those opened late:', n)
