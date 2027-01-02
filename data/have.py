#!/usr/bin/env python3
"""Lists the grounds and tours that have a survey, spots, match-day wind or a journey, for site/js/have.js. Run after any of those files is added: python3 data/have.py. For another copy of the site: python3 data/have.py <its folder>"""
import json, sys
from pathlib import Path
SITE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / 'site'
kinds = [('SURVEYS', 'surveys', 'json'), ('SPOTS', 'spots', 'json'), ('DAYS', 'days', 'csv'), ('RELIEF', 'relief', 'json')]
out = ['// Which grounds and tours have a file of each kind, so that the page never asks for one that is not there. Written by data/have.py.']
for name, folder, end in kinds:
    ids = sorted(p.stem for p in (SITE / 'data' / folder).glob('*.' + end))
    out.append(f"export const {name} = new Set({json.dumps(ids)});")
    print(name, len(ids))
for name, path in [('KEY', 'reading-key.json'), ('WICKETS', 'wickets.json')]:
    out.append(f"export const {name} = {str((SITE / 'data' / path).exists()).lower()};")
# Each journey with the line for its card: the ship, the miles and the ways of travel, the longest first.
lines = {}
for p in sorted((SITE / 'data/journeys').glob('*.json')):
    j, by = json.loads(p.read_text()), {}
    for l in j['legs']:
        for x in l.get('parts') or [l]:
            by[x['mode']] = by.get(x['mode'], 0) + x['miles']
    ways = sorted(by, key=lambda m: -by[m]); ways = ways[0] if len(ways) == 1 else ', '.join(ways[:-1]) + ' and ' + ways[-1]
    ship = (j.get('voyage_out') or {}).get('ship', '')
    lines[p.stem] = (f"Out in the {ship[4:] if ship.lower().startswith('the ') else ship}, then " if ship else '') + f"{round(sum(by.values())):,} miles by {ways}"
out.append(f"export const JOURNEYS = new Map(Object.entries({json.dumps(lines, ensure_ascii=False)}));")
print('JOURNEYS', len(lines))
(SITE / 'js/have.js').write_text('\n'.join(out) + '\n')
