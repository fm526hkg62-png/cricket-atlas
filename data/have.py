#!/usr/bin/env python3
"""Lists for the page what is on file, so that it never asks for a file that is not there:
site/js/have.js          which grounds have a survey, spots, match-day wind and relief lines, and which tours have a journey
site/data/landmarks.json the cards of the landmark tours at the head of the Tours list, those whose journey is on file
Run after any of those files is added: python3 data/have.py. For another copy of the site: python3 data/have.py <its folder>"""
import csv, json, sys
from pathlib import Path
SITE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / 'site'
DATA = SITE / 'data'
# The twelve tours researched leg by leg, named by the planning thread on 2 January 2027.
LANDMARKS = ['england-in-australia-1932-33', 'england-in-west-indies-1929-30', 'england-in-south-africa-1995-96', 'australia-in-england-1948', 'australia-in-england-1882', 'england-in-australia-1876-77',
             'england-in-south-africa-1938-39', 'west-indies-in-england-1950', 'west-indies-in-australia-1960-61', 'england-in-new-zealand-1929-30', 'india-in-england-1932', 'england-in-india-1933-34']

kinds, grounds = [('SURVEYS', 'surveys', 'json', 's'), ('SPOTS', 'spots', 'json', 'p'), ('DAYS', 'days', 'csv', 'd'), ('RELIEF', 'relief', 'json', 'r')], {}
for name, folder, end, letter in kinds:
    ids = sorted(p.stem for p in (DATA / folder).glob('*.' + end)) if (DATA / folder).is_dir() else []
    for i in ids: grounds[i] = grounds.get(i, '') + letter
    print(name, len(ids))
journeys = sorted(p.stem for p in (DATA / 'journeys').glob('*.json'))
print('JOURNEYS', len(journeys))
line = lambda items: '{' + ', '.join(f"'{k}':'{v}'" for k, v in sorted(items.items())) + '}'
out = ['// Which grounds and tours have a file of each kind, so that the page never asks for one that is not there. Written by data/have.py.',
       '// s: survey, p: spots, d: wind of the match days, r: relief lines.',
       f'const grounds = {line(grounds)};', 'const having = letter => new Set(Object.keys(grounds).filter(id => grounds[id].includes(letter)));']
out += [f"export const {name} = having('{letter}');" for name, _, _, letter in kinds]
out += [f"export const {name} = {str((DATA / path).exists()).lower()};" for name, path in [('KEY', 'reading-key.json'), ('WICKETS', 'wickets.json')]]
out.append(f"export const JOURNEYS = new Set('{' '.join(journeys)}'.split(' '));")
(SITE / 'js/have.js').write_text('\n'.join(out) + '\n')

# Each landmark tour with the line for its card (the ship, the miles and the ways of travel, the longest first) and the outlines of its first seven surveyed fields.
ground = {r['id']: r['ground_id'] for n in ['matches.csv', 'internationals.csv'] for r in csv.DictReader(open(DATA / n, newline='', encoding='utf-8'))}
ground |= {f"{r['tour_id']}-T{r['no']}": r['ground_id'] for r in csv.DictReader(open(DATA / 'tests.csv', newline='', encoding='utf-8'))}
shapes, cards = json.loads((DATA / 'shapes.json').read_text()), []
for t in [x for x in LANDMARKS if x in journeys]:
    j, by = json.loads((DATA / f'journeys/{t}.json').read_text()), {}
    for l in j['legs']:
        for x in l.get('parts') or [l]: by[x['mode']] = by.get(x['mode'], 0) + x['miles']
    ways = sorted(by, key=lambda m: -by[m]); ways = ways[0] if len(ways) == 1 else ', '.join(ways[:-1]) + ' and ' + ways[-1]
    ship = (j.get('voyage_out') or {}).get('ship', '')
    stops = dict.fromkeys(ground[m] for l in j['legs'] for m in (l['from'], l['to']))
    cards.append({'id': t, 'line': (f"Out in the {ship[4:] if ship.lower().startswith('the ') else ship}, then " if ship else '') + f"{round(sum(by.values())):,} miles by {ways}", 'prints': [shapes[g] for g in stops if g in shapes][:7]})
(DATA / 'landmarks.json').write_text(json.dumps(cards, ensure_ascii=False, separators=(',', ':')) + '\n')
print('landmark tours', len(cards), 'of', len(LANDMARKS))
