"""table.py <ids>   the table of a handoff: old text, new text, every named thing and where its name comes from; then spots without a photograph and the notes"""
import sys
from lib import *
I = ids(sys.argv[1:]); OLD = json.loads(subprocess.run(['git', '-C', ROOT, 'show', 'origin/main:site/data/descriptions.json'], capture_output=True, text=True).stdout)
print('| Ground | Old text | New text | Named things and where the names come from |\n| --- | --- | --- | --- |')
for i in I: d = draft(i)['description']; print('| ' + ' | '.join([i, OLD.get(i, {}).get('text', ''), d['text'], '<br>'.join(f'{a}: {b}' for a, b in d['names'])]) + ' |')
S = {i: load(f'{SITE}/data/spots/{i}.json') for i in I}
print('\nSpots:', sum(len(s['spots']) for s in S.values()), '| photographs:', sum(bool(x['photo']) for s in S.values() for x in s['spots']), '| no photograph at any spot:', ', '.join(i for i, s in S.items() if not any(x['photo'] for x in s['spots'])) or 'none')
print('\n| Ground | Note | Text | Sources |\n| --- | --- | --- | --- |')
for i, s in S.items():
    for n in s['notes']: print(f"| {i} | {n['about']} {n.get('kind', '')} {n.get('year', '')} | {n['text']} | {' '.join(n['sources'])} |")
