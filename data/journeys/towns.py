"""towns.py   fills towns.json: the position of every town named in rail_*.py, roads_more.py and airports.py, from Wikidata by its Wikipedia title. Only what is missing is asked."""
import glob, importlib, json, os, sys, urllib.parse
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '../writing')]
from lib import sparql
import airports, roads_more
P = os.path.join(HERE, 'towns.json'); T = json.load(open(P, encoding='utf-8')) if os.path.exists(P) else {}
need = {a[0] for a in airports.AIR} | {t for r in roads_more.ROADS for t in r[2].split('|')}
for f in glob.glob(HERE + '/rail_*.py'):
    for l in importlib.import_module(os.path.basename(f)[:-3]).LINES: need |= set(l[2].split('|'))
need = sorted(need - set(T))
for a in range(0, len(need), 60):
    v = ' '.join('<https://en.wikipedia.org/wiki/%s>' % urllib.parse.quote(n.replace(' ', '_'), safe='(),!*:;@') for n in need[a:a + 60])
    for b in sparql('SELECT ?a ?c WHERE { VALUES ?a { %s } ?a schema:about ?i . ?i wdt:P625 ?c }' % v):
        n = urllib.parse.unquote(b['a'].split('/wiki/')[1]).replace('_', ' '); x, y = b['c'][6:-1].split(); T.setdefault(n, [round(float(x), 4), round(float(y), 4)])
json.dump(dict(sorted(T.items())), open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(T), 'missing', [n for n in need if n not in T])
