"""After grounds.csv has changed: everything made for all grounds at once is made again for the pins that moved, and ids that are gone are taken out. The tools lane runs it.
usage: moved.py        needs what heights.py, sea.py, laser_au.py and laser_nz.py need, and timezonefinder
pins.json holds the positions everything was made for; moved.json the grounds that have moved since (geo.tag names their caches anew)."""
import csv, json, os, subprocess, sys
import drawings
from geo import HERE, ROOT, SURVEYS
J = lambda n: json.load(open(os.path.join(HERE, n))) if os.path.exists(os.path.join(HERE, n)) else {}
def put(n, d, sort=True): json.dump(dict(sorted(d.items())) if sort else d, open(os.path.join(HERE, n), 'w', encoding='utf-8'), indent=0, ensure_ascii=False)
def run(*a): print('--', *a[:3], flush=True); subprocess.run([sys.executable, os.path.join(HERE, a[0]), *a[1:]], check=True)
G = {g['id']: g for g in csv.DictReader(open(os.path.join(ROOT, 'site/data/grounds.csv'), encoding='utf-8'))}; now = {i: [g['lat'], g['lon']] for i, g in G.items()}; old = J('pins.json')
gone = set(old) - set(now); new = set(now) - set(old); far = {i for i in now if i in old and list(map(float, now[i])) != list(map(float, old[i]))}; todo = sorted(new | far)
print('gone', *sorted(gone)); print('new', *sorted(new)); print('moved', *sorted(far))
for i in sorted(far):
    if i in drawings.drawn() and 'pin' not in drawings.read(i): drawings.stamp(i, [float(old[i][1]), float(old[i][0])])
M = J('moved.json'); M.update({i: ','.join(now[i]) for i in far}); put('moved.json', {i: v for i, v in M.items() if i in now})
for n in ('sea.json', 'laser_au.json', 'laser_nz.json', 'points.json', 'zones.json'): put(n, {i: v for i, v in J(n).items() if i not in gone | far})
L = J('lots.json')
for v in L.values(): v['ids'] = [i for i in v['ids'] if i not in gone]
put('lots.json', L, False); lost = new - {i for v in L.values() for i in v['ids']}
if lost: print('in no lot yet:', *sorted(lost))
if todo:
    from timezonefinder import TimezoneFinder
    T = TimezoneFinder(); Z = J('zones.json'); Z.update({i: T.timezone_at(lng=float(now[i][1]), lat=float(now[i][0])) for i in todo}); put('zones.json', {i: Z[i] for i in G}, False)
    au, nz = ([i for i in todo if G[i]['country'] == c] for c in ('Australia', 'New Zealand'))
    if au: run('laser_au.py', *au)
    if nz: run('laser_nz.py', *nz)
    run('sea.py', *todo)
before = J('heights.json')
if todo: run('heights.py', *todo)
else: put('heights.json', {i: v for i, v in before.items() if i in now}, False)
after = J('heights.json')
for i in sorted(after):
    if i in todo or before[i]['height'] != after[i]['height']: print(i, 'height', before.get(i, {}).get('height'), '->', after[i]['height'], '| sea', J('sea.json')[i], '| surveyed' if i in drawings.drawn() else '', '| HAS WEATHER of the old place' if os.path.exists(os.path.join(ROOT, 'data/weather', i + '.json')) else '')
put('pins.json', now, False)
