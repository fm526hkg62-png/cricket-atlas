"""changes.py [commit]   what the journeys on disk say otherwise than at the commit (HEAD): legs whose way, length or ends changed; LENGTH marks a leg longer or shorter by more than two miles and a tenth. After pins have moved: git pull, build.py, landmarks.py, check.py, then this for the handoff."""
import json, subprocess, sys
C = sys.argv[1] if sys.argv[1:] else 'HEAD'; P = 'site/data/journeys/'
T = subprocess.run(['git', 'diff', '--name-only', C, '--', P], capture_output=True, text=True).stdout.split(); n = 0
for f in T:
    a = {(l['from'], l['to']): l for l in json.loads(subprocess.run(['git', 'show', f'{C}:{f}'], capture_output=True, text=True).stdout or '{"legs":[]}')['legs']}
    b = {(l['from'], l['to']): l for l in json.load(open(f))['legs']}; t = f.split('/')[-1][:-5]; o = []
    for k in {**a, **b}:
        x, y = a.get(k), b.get(k)
        if x == y: continue
        n += 1; w = lambda l: f"{'+'.join(p['mode'] for p in l['parts']) if l.get('parts') else l['mode']} {l['miles']}" if l else 'none'; o.append(f"{k[0][len(t)+1:]}-{k[1][len(t)+1:]}: {w(x)} > {w(y)}" + (' WAY CHANGED' if x and y and w(x).split()[0] != w(y).split()[0] else ' **LENGTH**' if x and y and abs(x['miles'] - y['miles']) > max(2, .1 * x['miles']) else ''))
    print('|', t, '|', '; '.join(o) or 'voyage or texts only', '|')
print(len(T), 'tours', n, 'legs')
