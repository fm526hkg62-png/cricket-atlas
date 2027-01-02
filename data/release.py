#!/usr/bin/env python3
"""Builds a release of the ground views for the live atlas: one commit on top of main.
python3 data/release.py [commit of branch ground, else origin/ground]

Eight threads push to `ground`, so at any moment it holds grounds and tours that nobody has audited. The release takes:
- the page (index.html, css, js, vendor, fonts) from `ground`;
- the records (matches, tests, tours, scores, weather, photographs) from `main`, as they are live;
- surveys, spots, match days, relief, shapes, descriptions and journeys only of the grounds and tours in data/released.json;
- heights and time zones of every ground: of the released ones as they are, of the others as last audited (`air` in data/released.json names that commit);
- the usual temperature and damp of the air only of the released grounds and of the grounds on those tours;
- descriptions that passed ahead of their ground's survey, under `texts` there;
- a file named under `held` in data/released.json from the commit given there, where a newer one waits for its audit;
- the scripts and notes in data/ and the README as they are.
It prints the commit, which no branch holds until it is pushed, each under a name of its own so that nothing is forced:
git push origin <commit>:refs/heads/release-<number>"""
import csv, io, json, os, shutil, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
git = lambda *a, **k: subprocess.run(['git', '-C', str(k.pop('at', ROOT)), *a], check=True, capture_output=True, **k).stdout
text = lambda *a, **k: git(*a, **k).decode().strip()
FROM = text('rev-parse', sys.argv[1] if len(sys.argv) > 1 else 'origin/ground'); MAIN = text('rev-parse', 'origin/main')

def tree(ref, path, out):
    subprocess.run(f'git -C "{ROOT}" archive {ref} {path} | tar -x -C "{out}"', shell=True, check=True)

work = Path(tempfile.mkdtemp()); new, live = work / 'new', work / 'live'; new.mkdir(); live.mkdir()
tree(FROM, '.', new); tree(MAIN, '.', live)
go = json.loads((new / 'data/released.json').read_text()); grounds, tours = set(go['grounds']), set(go['tours'])
G, L = new / 'site', live / 'site'
was = json.loads((G / 'data/descriptions.json').read_text()); air = list(csv.DictReader(open(G / 'data/air.csv', newline='')))
missing = [i for i in grounds if not (G / f'data/surveys/{i}.json').exists() or not (G / f'data/spots/{i}.json').exists()] + [t for t in tours if not (G / f'data/journeys/{t}.json').exists()]
if missing: sys.exit(f'STOP: no files for {missing}')

# A released file that was written again since its audit stays as audited until the new one has passed.
for f, commit in go['held'].items(): (new / f).write_bytes(git('show', f'{commit}:{f}'))

# The records, as they are live.
for f in (L / 'data').iterdir():
    if f.is_file(): shutil.copy(f, G / 'data' / f.name)
for f in (live / 'data').rglob('*'):
    if f.is_file(): (new / f.relative_to(live)).parent.mkdir(parents=True, exist_ok=True); shutil.copy(f, new / f.relative_to(live))
shutil.rmtree(G / 'img/photos'); shutil.copytree(L / 'img/photos', G / 'img/photos')

# What belongs to one ground or one tour.
for folder in ['surveys', 'spots', 'days', 'relief']:
    for f in (G / 'data' / folder).iterdir():
        if f.stem not in grounds: f.unlink()
for f in (G / 'data/journeys').iterdir():
    if f.stem not in tours: f.unlink()
used = {p['file'] for i in grounds for s in json.loads((G / f'data/spots/{i}.json').read_text())['spots'] if (p := s.get('photo'))}
used |= {f.replace('.jpg', '-small.jpg') for f in used}
for f in (G / 'img/spots').iterdir():
    if f.name not in used: f.unlink()
gone = sorted(f for f in used if not (G / 'img/spots' / f).exists())
if gone: sys.exit(f'STOP: photographs not there: {gone}')

shapes = G / 'data/shapes.json'; raw = shapes.read_text(); all_ = json.loads(raw); kept = {k: v for k, v in all_.items() if k in grounds}
if kept != all_: shapes.write_text(json.dumps(kept, ensure_ascii=False, separators=(',', ':')) + '\n')
texts = json.loads((L / 'data/descriptions.json').read_text()); alone = set(go['texts'])
texts = {k: was[k] if k in grounds | alone else texts.get(k) for k in was if k in texts or k in alone} | {k: v for k, v in texts.items() if k not in was}
if texts != was: (G / 'data/descriptions.json').write_text(json.dumps(texts, ensure_ascii=False, indent=1) + '\n')
else: (G / 'data/descriptions.json').write_bytes(git('show', f'{FROM}:site/data/descriptions.json'))
subprocess.run([sys.executable, new / 'data/texts.py', '--write', G], check=True)

on = {r['ground_id'] for n in ['matches.csv', 'tests.csv'] for r in csv.DictReader(open(G / 'data' / n, newline='')) if r['tour_id'] in tours}
head = list(air[0])
at = lambda ref, f: {r['ground_id' if 'air' in f else 'id']: r for r in csv.DictReader(io.StringIO(git('show', f'{ref}:{f}').decode()))}
old, pins, then = at(go['air'], 'site/data/air.csv'), at(MAIN, 'site/data/grounds.csv'), at(go['air'], 'site/data/grounds.csv')
# A ground whose pin has moved since was measured in the wrong place: nothing is said of its height until the new one has passed.
moved = [i for i, g in pins.items() if i in then and i not in grounds and max(abs(float(g[k]) - float(then[i][k])) for k in ['lat', 'lon']) > 0.0005]
air = [r for r in air if r['ground_id'] in pins]
for i, r in enumerate(air):
    was_ = old.get(r['ground_id'])
    if r['ground_id'] in grounds or not was_: continue
    # A height that has moved since was measured otherwise then: from Copernicus, outside England and New Zealand.
    if was_['height'] != r['height'] and not was_.get('height_from'): was_['height_from'] = 'copernicus' if was_['height'] else ''
    air[i] = {**r, **was_}
    if r['ground_id'] in moved: air[i].update({k: '' for k in head if k not in ['ground_id', 'tz']})
for r in air:
    if r['ground_id'] not in grounds | on:
        for k in head:
            if k == 'years' or k.startswith(('tmax_', 'tmin_', 'dew_')): r[k] = ''
out = io.StringIO(); w = csv.DictWriter(out, head, lineterminator='\n'); w.writeheader(); w.writerows(air); (G / 'data/air.csv').write_text(out.getvalue())
subprocess.run([sys.executable, new / 'data/have.py', G], check=True)

# One commit on top of main.
env = {**os.environ, 'GIT_INDEX_FILE': str(work / 'index'), 'GIT_WORK_TREE': str(new)}
subprocess.run(['git', '-C', str(ROOT), 'read-tree', MAIN], check=True, env=env)
subprocess.run(['git', f'--git-dir={text("rev-parse", "--absolute-git-dir")}', 'add', '-A', '-f', '.'], check=True, env=env, cwd=new)
made = subprocess.run(['git', '-C', str(ROOT), 'write-tree'], check=True, env=env, capture_output=True, text=True).stdout.strip()
say = f"""Ground views: {len(grounds)} grounds and {len(tours)} tours

Built by data/release.py from branch ground at {FROM[:7]}, on main at {MAIN[:7]}.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01Pxq9jMVYM1oMeNw3SgcAYn"""
c = text('commit-tree', made, '-p', MAIN, '-m', say)
shutil.rmtree(work)
print('moved since their heights were audited, so left blank:', moved)
print('records changed against main (should be descriptions only):', text('diff', '--name-only', '--diff-filter=MD', MAIN, c, '--', 'site/data', 'site/img').split())
last = text('for-each-ref', '--sort=-committerdate', '--count=1', '--format=%(refname)', 'refs/remotes/origin/release', 'refs/remotes/origin/release-*') or MAIN
print('files of released grounds and tours that differ from the last release handed in:', text('diff', '--name-only', last, c, '--', *[f'site/data/{d}' for d in ['surveys', 'spots', 'days', 'relief', 'journeys', 'air.csv', 'shapes.json', 'descriptions.json']], 'site/img/spots').split())
print(text('diff', '--shortstat', MAIN, c)); print(c)
