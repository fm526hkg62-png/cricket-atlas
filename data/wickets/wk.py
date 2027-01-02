"""Shared reading of the Cricsheet files. WK_RAW names the folder that holds tests/ and mdms/ (unpacked JSON)."""
import glob, json, os
RAW = os.environ.get('WK_RAW', '/tmp/cs/j')
HERE = os.path.dirname(os.path.abspath(__file__))
# Dismissals credited to the bowler.
BOWLER = {'bowled', 'caught', 'caught and bowled', 'lbw', 'stumped', 'hit wicket'}

def matches():
    """Yield (file number, kind, info, [bowler id of every wicket credited to a bowler])."""
    for folder, kind in (('tests', 'test'), ('mdms', 'first_class')):
        for path in sorted(glob.glob(f'{RAW}/{folder}/*.json')):
            with open(path, encoding='utf-8') as f:
                d = json.load(f)
            info = d['info']
            if info['gender'] != 'male':
                continue
            people = info['registry']['people']
            out = []
            for inn in d.get('innings', []):
                if inn.get('super_over'):
                    continue
                for over in inn.get('overs', []):
                    for ball in over['deliveries']:
                        for w in ball.get('wickets', []):
                            if w['kind'] in BOWLER:
                                out.append(people[ball['bowler']])
            yield os.path.basename(path)[:-5], kind, info, out
