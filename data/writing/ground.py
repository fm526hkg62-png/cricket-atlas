"""ground.py <ids>   everything the atlas already holds on a ground, in one page: start here, before any search"""
import collections, sys
from lib import *
T = {t['id']: t for t in rows('tours.csv')}; G = {g['id']: g for g in rows('grounds.csv')}; TEXT = load(SITE + '/data/descriptions.json')
A = [(m['start_date'], 'warm-up', m['tour_id'], m['team_a'] + ' v ' + m['team_b'], m['ground_id'], m['result']) for m in rows('matches.csv')]
A += [(m['start_date'], 'Test', m['tour_id'], 'Test %s' % m['no'], m['ground_id'], m['result']) for m in rows('tests.csv')]
A += [(m['start_date'], m['type'], m['tour_id'], m['team_a'] + ' v ' + m['team_b'], m['ground_id'], m['result']) for m in rows('internationals.csv')]
first, last = {}, {}
for a in sorted(A): first.setdefault(a[2], a[4]); last[a[2]] = a[4]
def show(i):
    g, at = G[i], (float(G[i]['lat']), float(G[i]['lon']))
    print('\n' + '=' * 100 + f"\n{i}\n{g['name_current']}, {g['town']}, {g['country']} | once: {g['names_historic'] or '-'} | original: {g['name_original'] or '-'} | {at[0]},{at[1]} | {g['status'] or g['type']}" + (f"\nnote: {g['note']}" if g['note'] else ''))
    print('source of the pin:', g['source_url'], '| photo on the card:', g['photo_source_url'] or 'none')
    print('\nOLD TEXT:', TEXT.get(i, {}).get('text'), '\n  sources:', '; '.join(TEXT.get(i, {}).get('sources', [])))
    a = sorted(x for x in A if x[4] == i); tours = list(dict.fromkeys(x[2] for x in a))
    print(f"\nRECORDS: {len(a)} games on {len(tours)} tours:", dict(collections.Counter(x[1] for x in a)), '| sides:', dict(collections.Counter(T[t]['visitor'] for t in tours)), f"| tours that opened here: {sum(first[t] == i for t in tours)}, ended here: {sum(last[t] == i for t in tours)}")
    for x in a if len(a) < 15 else a[:7] + [None] + a[-5:]: print('  ', '...' if not x else ' | '.join((x[0], x[1], x[3], x[5], x[2])))
    s = survey(i)
    if not s: print('\nSURVEY: NOT THERE YET. Do not write this ground before the survey is pushed.')
    else:
        p = s.get('pitch') or {}
        print('\nSURVEY: field', s['field'], s.get('field_note', ''), '| pitch', p.get('bearing'), [e['name'] for e in p.get('ends', [])], '| height', s.get('height'), 'm | slope', s.get('slope') and (s['slope']['fall_per_100m'], s['slope']['towards']), '| ringed by stands' if s.get('enclosed') else '')
        for f in s['features']: print('  ', f['id'], f['kind'], '|', f['name'] or '-', '|', f.get('name_source') or '-')
    f = load(FACTS + i + '.json', {}).get('near_wikidata') or []
    print('\nNEAR (Wikidata: name, kind, miles, direction):', '; '.join(f'{x[0]} ({x[1]}) {x[2]} {x[3]}' for x in f[:30]) or 'no fact sheet')
    t = next((u for u in [g['source_url']] + TEXT.get(i, {}).get('sources', []) if 'en.wikipedia.org/wiki/' in u and '_in_' not in u), None)
    if t:
        t, x = article(t.split('/wiki/')[1]); x = plain(x); print(f'\nWIKIPEDIA: {t} ({len(x)} signs)\n' + re.sub(r'\n{2,}', '\n', x)[:5000])
    same = [d for d in drafted() if d != i and G[d]['town'] == g['town']]
    if same: print('\nOTHER GROUNDS OF THIS TOWN ALREADY WRITTEN (do not tell the same facts twice):', *same)
for i in ids(sys.argv[1:]): show(i)
